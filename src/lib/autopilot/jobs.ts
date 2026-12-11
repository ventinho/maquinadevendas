import { prisma } from "@/lib/prisma";
import { proposeComparison } from "@/lib/agents";
import { generateProductVideo } from "@/lib/video/generate";
import { publicFetch } from "@/lib/outreach/web";
import type { TaskResult } from "./tasks";

const DAY = 86_400_000;

/** One published product without a video (and no failed attempt in the last 24 h). */
/** Up to 3 videos per run (hourly), inside 30 minutes so the scheduler's lock never runs out. */
export async function videoForMissingProduct(): Promise<TaskResult> {
  const deadline = Date.now() + 30 * 60_000;
  const done: { ok: boolean; message: string; productId: string; videoId: string }[] = [];
  while (done.length < 3 && Date.now() < deadline) {
    const p = await prisma.product.findFirst({
      where: {
        status: "PUBLISHED",
        videos: { none: { OR: [{ status: "RENDERED" }, { status: "FAILED", createdAt: { gte: new Date(Date.now() - DAY) } }] } },
      },
      orderBy: { publishedAt: "asc" },
      select: { id: true, title: true },
    });
    if (!p) break;
    const r = await generateProductVideo(p.id, "auto");
    done.push({ ok: r.ok, message: r.message, productId: p.id, videoId: r.id });
  }
  if (!done.length) return { status: "SKIPPED", summary: "Todos os produtos publicados já têm vídeo." };
  const ok = done.filter((d) => d.ok).length;
  return { status: ok ? "SUCCESS" : "FAILED", summary: done.map((d) => d.message).join(" "), detail: { videos: done } };
}

/** Video right after publishing (no API wait for the 6-hour task). Skips products that already have one. */
export async function videoOnPublish(productId: string): Promise<void> {
  const has = await prisma.productVideo.findFirst({ where: { productId, status: "RENDERED" }, select: { id: true } });
  if (has) return;
  const r = await generateProductVideo(productId, "publish").catch((e) => ({ ok: false, message: e instanceof Error ? e.message : String(e) }));
  if (!r.ok) console.error("videoOnPublish: falhou, o agente 'Vídeos em falta' tenta outra vez", r.message);
}

/** Products without a photo, or with one still on the vendor's site, get a copy on our volume (their own image, else the
 * sales page's og:image / first large image). Vendor URLs expire or block hotlinking. No API cost. */
export async function fillMissingImages(): Promise<TaskResult> {
  const ours = `${process.env.PUBLIC_BASE_URL?.trim().replace(/\/+$/, "")}/api/images/`;
  const products = await prisma.product.findMany({
    where: { status: { in: ["DRAFT", "PUBLISHED"] }, OR: [{ imageUrl: null }, { NOT: { imageUrl: { startsWith: ours } } }] },
    select: { id: true, title: true, affiliateUrl: true, imageUrl: true },
    orderBy: { updatedAt: "desc" },
    take: 15,
  });
  if (!products.length) return { status: "SKIPPED", summary: "Todas as imagens dos produtos estão guardadas no site." };
  const { fetchSalesPage, landingUrl } = await import("@/lib/page-images");
  const { keepImage } = await import("@/lib/image-store");
  const filled: string[] = [];
  const failed: string[] = [];
  for (const p of products) {
    let imageUrl = p.imageUrl && (await keepImage(p.imageUrl));
    if (!imageUrl) {
      const page = await fetchSalesPage(landingUrl(p.affiliateUrl, p.id));
      imageUrl = page?.images[0] ? await keepImage(page.images[0]) : null;
    }
    if (!imageUrl) {
      failed.push(p.title);
      continue;
    }
    await prisma.product.update({ where: { id: p.id }, data: { imageUrl } });
    filled.push(p.title);
  }
  return {
    status: "SUCCESS",
    summary: `${filled.length} de ${products.length} imagens guardadas no site.${failed.length ? ` Sem imagem legível: ${failed.join("; ")}.` : ""}`,
    detail: { filled, failed },
  };
}

export type LinkIssue = { productId: string; title: string; kind: "afiliado" | "imagem"; url: string; problem: string };

/** 403/429/503 usually mean bot protection, not a dead link: reported apart so they are not mistaken for broken offers. */
export function classify(status: number | null): "ok" | "blocked" | "broken" {
  if (status === null) return "broken";
  if (status < 400) return "ok";
  return status === 403 || status === 429 || status === 503 ? "blocked" : "broken";
}

/** The domain still resolves: a refused connection is a firewall against bots, not a dead site. */
const resolves = (url: string) => import("node:dns/promises").then((d) => d.lookup(new URL(url).hostname)).then(() => true, () => false);

/** Checks every published product's affiliate URL and image. No API cost. */
export async function auditLinks(): Promise<TaskResult> {
  const products = await prisma.product.findMany({
    where: { status: "PUBLISHED" },
    select: { id: true, title: true, affiliateUrl: true, imageUrl: true },
    take: 200,
  });
  if (!products.length) return { status: "SKIPPED", summary: "Não há produtos publicados para verificar." };
  const issues: LinkIssue[] = [];
  let checked = 0;
  const deadline = Date.now() + 30 * 60_000; // stays inside the scheduler's 45-minute lock
  for (const p of products) {
    if (Date.now() > deadline) break;
    for (const [kind, url] of [["afiliado", p.affiliateUrl], ["imagem", p.imageUrl]] as const) {
      if (!url) continue;
      checked++;
      const r = await publicFetch(url, { maxBytes: 0, timeoutMs: 15_000, maxHops: 8 });
      const c = classify(r?.status ?? null);
      if (c === "ok" && kind === "imagem" && r && !r.contentType.startsWith("image/")) {
        issues.push({ productId: p.id, title: p.title, kind, url, problem: `não devolve uma imagem (${r.contentType || "sem tipo"})` });
      } else if (c !== "ok") {
        issues.push({
          productId: p.id,
          title: p.title,
          kind,
          url,
          problem: r
            ? c === "blocked" ? `bloqueado a robôs (HTTP ${r.status}); confirme no browser` : `HTTP ${r.status}`
            : (await resolves(url))
              ? "bloqueado a robôs (o site recusa a ligação do verificador); confirme no browser"
              : "sem resposta (o domínio não existe ou não resolve)",
        });
      }
    }
  }
  const broken = issues.filter((i) => !i.problem.startsWith("bloqueado")).length;
  return {
    status: broken ? "FAILED" : "SUCCESS",
    summary: issues.length
      ? `${checked} links verificados: ${broken} com problemas e ${issues.length - broken} bloqueados a robôs.`
      : `${checked} links verificados, todos a responder.`,
    detail: { issues },
  };
}

/** Oldest published comparison (30+ days, no proposal in the last 30 days) gets a rewrite proposal. */
export async function proposeOldestComparison(): Promise<TaskResult> {
  const cutoff = new Date(Date.now() - 30 * DAY);
  const p = await prisma.product.findFirst({
    where: { status: "PUBLISHED", updatedAt: { lt: cutoff }, proposals: { none: { createdAt: { gte: cutoff } } } },
    orderBy: { updatedAt: "asc" },
    select: { id: true },
  });
  if (!p) return { status: "SKIPPED", summary: "Nenhuma comparação publicada tem mais de 30 dias sem proposta." };
  const r = await proposeComparison(p.id);
  return { status: "SUCCESS", summary: `Proposta de texto novo para "${r.title}" à espera de aprovação.`, detail: { productId: r.id } };
}
