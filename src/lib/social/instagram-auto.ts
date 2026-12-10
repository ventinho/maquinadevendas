import { prisma } from "@/lib/prisma";
import type { TaskResult } from "@/lib/autopilot/tasks";
import { captionFor } from "@/lib/video/captions";
import { PublishUncertain, containerPublished, publishReel } from "./instagram";
import { instagramConfigLive } from "./instagram-token";

const CLAIM = "PENDING"; // same claim as the admin button, so the two never post one Reel twice
const UNCERTAIN = "UNCERTAIN:"; // + container id: media_publish was sent, its answer lost
const PER_RUN = 3;

/** Autopilot: posts one public Reel per published product (its oldest video). Stops at the first failure; the next run retries. */
export async function publishPendingInstagram(): Promise<TaskResult> {
  const cfg = await instagramConfigLive();
  if (!cfg) return { status: "SKIPPED", summary: "O Instagram não está configurado (INSTAGRAM_USER_ID, INSTAGRAM_ACCESS_TOKEN, PUBLIC_BASE_URL)." };

  // Settle earlier lost answers first: published -> keep, otherwise free the video for a new attempt.
  for (const v of await prisma.productVideo.findMany({ where: { instagramMediaId: { startsWith: UNCERTAIN } }, select: { id: true, instagramMediaId: true } })) {
    const containerId = v.instagramMediaId!.slice(UNCERTAIN.length);
    const live = await containerPublished(cfg, containerId).catch(() => null);
    if (live === true) await prisma.productVideo.update({ where: { id: v.id }, data: { instagramMediaId: `container:${containerId}`, instagramPublishedAt: new Date() } });
    else if (live === false) await prisma.productVideo.update({ where: { id: v.id }, data: { instagramMediaId: null } });
  }

  // A product whose video is already on Instagram (or in flight) never gets a second Reel from a regenerated video.
  const pending = { status: "RENDERED" as const, instagramMediaId: null, product: { status: "PUBLISHED" as const, videos: { none: { instagramMediaId: { not: null } } } } };
  const candidates = await prisma.productVideo.findMany({
    where: pending,
    include: { product: { select: { id: true, niche: true, slug: true, title: true } } },
    orderBy: { createdAt: "asc" },
  });
  const videos = candidates.filter((v, i) => candidates.findIndex((x) => x.productId === v.productId) === i).slice(0, PER_RUN);
  if (!videos.length) return { status: "SKIPPED", summary: "Todos os produtos já têm o vídeo no Instagram." };

  const done: string[] = [];
  let stopped = "";
  for (const v of videos) {
    const claim = await prisma.productVideo.updateMany({ where: { id: v.id, instagramMediaId: null }, data: { instagramMediaId: CLAIM } });
    if (claim.count === 0) continue;
    try {
      const mediaId = await publishReel(cfg, v.id, captionFor(v.scriptJson, v.product, "instagram"));
      await prisma.productVideo.update({ where: { id: v.id }, data: { instagramMediaId: mediaId, instagramPublishedAt: new Date() } });
      done.push(v.product.title);
    } catch (e) {
      const keep = e instanceof PublishUncertain ? `${UNCERTAIN}${e.containerId}` : null; // never post twice on a lost answer
      await prisma.productVideo.updateMany({ where: { id: v.id, instagramMediaId: CLAIM }, data: { instagramMediaId: keep } });
      stopped = e instanceof Error ? e.message : String(e);
      break;
    }
  }
  const left = (await prisma.productVideo.findMany({ where: pending, select: { productId: true }, distinct: ["productId"] })).length;
  const summary = `${done.length} Reels publicados no Instagram${left ? `, faltam ${left}` : ""}.${stopped ? ` Parou (Instagram): ${stopped.slice(0, 200)}` : ""}`;
  return { status: stopped ? "FAILED" : done.length ? "SUCCESS" : "SKIPPED", summary, detail: { done } };
}
