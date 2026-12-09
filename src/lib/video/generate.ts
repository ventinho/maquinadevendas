import { randomBytes } from "node:crypto";
import { rm } from "node:fs/promises";
import { prisma } from "@/lib/prisma";
import { priceOf, toComparable } from "@/lib/catalog";
import { NICHES, nicheSlug } from "@/lib/site";
import { renderCarousel, renderVideo, type RenderInput } from "./render";
import { writeVideoScript, type VideoScript } from "./script";
import { slidePath, videoPath } from "./storage";
import { CAROUSEL } from "./plan";
import { endVideoJob, setVideoStep, type VideoSource } from "./progress";

/** Script (Sonnet, logged in AgentRun) + render (ffmpeg). The row is saved either way: RENDERED, or FAILED with the script kept. */
export async function generateProductVideo(productId: string, source: VideoSource = "manual"): Promise<{ id: string; ok: boolean; message: string }> {
  const p = await loadProduct(productId);
  if (!p) throw new Error("Este produto já não existe.");
  const job = { productId: p.id, title: p.title, source, startedAt: Date.now() };
  const step = (s: string) => setVideoStep({ ...job, step: s });
  await step("A escrever o guião");
  try {
    return await build(p, step);
  } finally {
    await endVideoJob(p.id);
  }
}

type ProductRow = NonNullable<Awaited<ReturnType<typeof loadProduct>>>;
const loadProduct = (id: string) => prisma.product.findUnique({ where: { id }, include: { tab: { select: { name: true } } } });

async function build(p: ProductRow, step: (s: string) => Promise<void>): Promise<{ id: string; ok: boolean; message: string }> {
  const run = await writeVideoScript(p); // throws a pt-PT message; the failed run is already in AgentRun
  const id = `v${randomBytes(12).toString("hex")}`;
  const meta = { script: run.script, run: { costUsd: run.costUsd, inputTokens: run.inputTokens, outputTokens: run.outputTokens } };
  await step("A recolher fotos da página de vendas");
  const input = await renderInputFor(p, id, run.script);

  await step("A compor o vídeo: imagens, voz e música");
  try {
    const out = await renderVideo(input);
    await prisma.productVideo.create({
      data: { id, productId: p.id, status: "RENDERED", scriptJson: meta, caption: run.caption, fileName: out.fileName, durationSec: out.durationSec, carouselSlides: out.slides },
    });
    const audio = out.voice ? "com voz em inglês e música" : "só com música: a voz precisa de PIPER_PATH e PIPER_VOICE no .env";
    return { id, ok: true, message: `Vídeo gerado para "${p.title}" (${out.durationSec.toFixed(1).replace(".", ",")} s, ${audio}).` };
  } catch (e) {
    await rm(videoPath(id), { force: true }).catch(() => {});
    for (let n = 1; n <= CAROUSEL.maxSlides; n++) await rm(slidePath(id, n), { force: true }).catch(() => {});
    const errorMessage = (e instanceof Error ? e.message : "Falha ao compor o vídeo.").slice(0, 500);
    console.error("video: render falhou", e);
    await prisma.productVideo.create({ data: { id, productId: p.id, status: "FAILED", scriptJson: meta, caption: run.caption, errorMessage } });
    return { id, ok: false, message: errorMessage };
  }
}

/** Frame input for a product: main photo plus up to 5 more from the sales page (a failed fetch just leaves the main photo). */
async function renderInputFor(p: ProductRow, videoId: string, script: VideoScript): Promise<RenderInput> {
  const { fetchSalesPage, landingUrl } = await import("@/lib/page-images");
  const page = await fetchSalesPage(landingUrl(p.affiliateUrl, p.id)).catch(() => null);
  const gallery = [...new Set([p.imageUrl, ...(page?.images ?? [])].filter((u): u is string => Boolean(u)))].slice(0, 6);
  return {
    videoId,
    title: p.title,
    sectionName: NICHES[nicheSlug(p.niche)].name,
    imageUrl: p.imageUrl ?? gallery[0] ?? null,
    gallery,
    priceLabel: priceOf(p.priceLabel, toComparable(p).specs),
    script,
  };
}

/** Builds the carousel of an existing video from its stored script (no new AI call). */
export async function generateCarousel(videoId: string): Promise<number> {
  const v = await prisma.productVideo.findUnique({ where: { id: videoId }, select: { status: true, scriptJson: true, productId: true } });
  if (!v || v.status !== "RENDERED") throw new Error("Este vídeo já não existe ou não foi gerado com sucesso.");
  const p = await loadProduct(v.productId);
  if (!p) throw new Error("Este produto já não existe.");
  const script = (v.scriptJson as unknown as StoredMeta).script as VideoScript;
  const slides = await renderCarousel(await renderInputFor(p, videoId, script));
  await prisma.productVideo.update({ where: { id: videoId }, data: { carouselSlides: slides } });
  return slides;
}

export type StoredMeta = { script: { hook: string; postText?: string; scenes: { headline: string; line: string }[]; cta: string; hashtags: string[] }; run?: { costUsd: number; inputTokens: number; outputTokens: number } };
