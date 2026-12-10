import { readFile } from "node:fs/promises";
import { prisma } from "@/lib/prisma";
import type { TaskResult } from "@/lib/autopilot/tasks";
import { captionFor } from "@/lib/video/captions";
import { videoPath } from "@/lib/video/storage";
import { publishVideo } from "./tiktok";
import { getTikTokAccessToken, tiktokConfigured } from "./tiktok-token";

const CLAIM = "PENDING"; // same claim as the admin button, so the two never post one video twice
const PER_RUN = 10;
const GAP_MS = 60_000;

/**
 * Autopilot: posts the rendered videos of published products that are not on TikTok yet, as SELF_ONLY (private:
 * unaudited TikTok apps can post nothing else). Stops at the first failure, e.g. TikTok's daily cap; the next run retries.
 */
export async function publishPendingTikTok(): Promise<TaskResult> {
  if (!tiktokConfigured()) return { status: "SKIPPED", summary: "O TikTok não está configurado (TIKTOK_CLIENT_KEY, TIKTOK_CLIENT_SECRET, TIKTOK_REFRESH_TOKEN)." };
  if (!process.env.PUBLIC_BASE_URL?.trim()) return { status: "SKIPPED", summary: "Defina PUBLIC_BASE_URL: sem ele a legenda ficaria sem o link do produto." };
  // One video per product: a regenerated video never posts the product twice.
  const candidates = await prisma.productVideo.findMany({
    where: { status: "RENDERED", tiktokPublishId: null, product: { status: "PUBLISHED", videos: { none: { tiktokPublishId: { not: null } } } } },
    include: { product: { select: { id: true, niche: true, slug: true, title: true } } },
    orderBy: { createdAt: "asc" },
  });
  const videos = candidates.filter((v, i) => candidates.findIndex((x) => x.productId === v.productId) === i).slice(0, PER_RUN);
  if (!videos.length) return { status: "SKIPPED", summary: "Todos os vídeos já estão no TikTok." };

  const token = await getTikTokAccessToken();
  const done: string[] = [];
  let stopped = "";
  for (const [i, v] of videos.entries()) {
    if (i > 0) await new Promise((r) => setTimeout(r, GAP_MS));
    const file = await readFile(videoPath(v.id)).catch(() => null);
    if (!file) continue;
    const claim = await prisma.productVideo.updateMany({ where: { id: v.id, tiktokPublishId: null }, data: { tiktokPublishId: CLAIM } });
    if (claim.count === 0) continue;
    try {
      const r = await publishVideo(token, file, captionFor(v.scriptJson, v.product, "tiktok"), "SELF_ONLY");
      await prisma.productVideo.update({ where: { id: v.id }, data: { tiktokPublishId: r.publishId, tiktokPublishedAt: r.complete ? new Date() : null } });
      done.push(v.product.title);
    } catch (e) {
      await prisma.productVideo.updateMany({ where: { id: v.id, tiktokPublishId: CLAIM }, data: { tiktokPublishId: null } });
      stopped = e instanceof Error ? e.message : String(e);
      break;
    }
  }
  const left = (await prisma.productVideo.findMany({ where: { status: "RENDERED", tiktokPublishId: null, product: { status: "PUBLISHED", videos: { none: { tiktokPublishId: { not: null } } } } }, select: { productId: true }, distinct: ["productId"] })).length;
  // TikTok's daily cap is the queue working, not an error: the videos wait for the next run.
  const capped = /excesso de publicações/i.test(stopped);
  const tail = capped ? ` Limite diário do TikTok: ficam na fila e seguem na próxima execução.` : stopped ? ` Parou: ${stopped.slice(0, 200)}` : "";
  const summary = `${done.length} vídeos publicados no TikTok (privado)${left ? `, ${left} na fila` : ""}.${tail}`;
  return { status: stopped && !capped ? "FAILED" : done.length ? "SUCCESS" : "SKIPPED", summary, detail: { done } };
}
