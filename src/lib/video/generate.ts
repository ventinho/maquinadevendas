import { randomBytes } from "node:crypto";
import { rm } from "node:fs/promises";
import { prisma } from "@/lib/prisma";
import { priceOf, toComparable } from "@/lib/catalog";
import { NICHES, nicheSlug } from "@/lib/site";
import { renderVideo } from "./render";
import { writeVideoScript } from "./script";
import { videoPath } from "./storage";

/** Script (Sonnet, logged in AgentRun) + render (ffmpeg). The row is saved either way: RENDERED, or FAILED with the script kept. */
export async function generateProductVideo(productId: string): Promise<{ id: string; ok: boolean; message: string }> {
  const p = await prisma.product.findUnique({ where: { id: productId }, include: { tab: { select: { name: true } } } });
  if (!p) throw new Error("Este produto já não existe.");

  const run = await writeVideoScript(p); // throws a pt-PT message; the failed run is already in AgentRun
  const id = `v${randomBytes(12).toString("hex")}`;
  const meta = { script: run.script, run: { costUsd: run.costUsd, inputTokens: run.inputTokens, outputTokens: run.outputTokens } };
  const price = priceOf(p.priceLabel, toComparable(p).specs);
  // More product photos for the scenes, from the sales page; a failed fetch just leaves the main photo.
  const { fetchSalesPage, landingUrl } = await import("@/lib/page-images");
  const page = await fetchSalesPage(landingUrl(p.affiliateUrl, p.id)).catch(() => null);
  const gallery = [...new Set([p.imageUrl, ...(page?.images ?? [])].filter((u): u is string => Boolean(u)))].slice(0, 6);

  try {
    const out = await renderVideo({
      videoId: id,
      title: p.title,
      sectionName: NICHES[nicheSlug(p.niche)].name,
      imageUrl: p.imageUrl ?? gallery[0] ?? null,
      gallery,
      priceLabel: price,
      script: run.script,
    });
    await prisma.productVideo.create({
      data: { id, productId: p.id, status: "RENDERED", scriptJson: meta, caption: run.caption, fileName: out.fileName, durationSec: out.durationSec },
    });
    const audio = out.voice ? "com voz em inglês e música" : "só com música: a voz precisa de PIPER_PATH e PIPER_VOICE no .env";
    return { id, ok: true, message: `Vídeo gerado para "${p.title}" (${out.durationSec.toFixed(1).replace(".", ",")} s, ${audio}).` };
  } catch (e) {
    await rm(videoPath(id), { force: true }).catch(() => {});
    const errorMessage = (e instanceof Error ? e.message : "Falha ao compor o vídeo.").slice(0, 500);
    console.error("video: render falhou", e);
    await prisma.productVideo.create({ data: { id, productId: p.id, status: "FAILED", scriptJson: meta, caption: run.caption, errorMessage } });
    return { id, ok: false, message: errorMessage };
  }
}

export type StoredMeta = { script: { hook: string; postText?: string; scenes: { headline: string; line: string }[]; cta: string; hashtags: string[] }; run?: { costUsd: number; inputTokens: number; outputTokens: number } };
