import { rm } from "node:fs/promises";
import { prisma } from "@/lib/prisma";
import { videoPath } from "@/lib/video/storage";
import { nextStrikes, type Strikes } from "./strikes";

// Products that left their network: the scouts call recordChecks() on each run; after 3 days in a row gone the product
// is taken off the site (PAUSED, so clicks and sales history stay) and its videos are deleted from the VPS, Instagram
// and YouTube. TikTok has no delete API: those videos are listed for the admin to delete in the app.

const STRIKES_KEY = "retire:strikes";
export const TIKTOK_TODO_KEY = "retire:tiktok";

async function readJson<T>(key: string, fallback: T): Promise<T> {
  const row = await prisma.appState.findUnique({ where: { key } });
  try {
    return row ? (JSON.parse(row.value) as T) : fallback;
  } catch {
    return fallback;
  }
}
const writeJson = (key: string, v: unknown) =>
  prisma.appState.upsert({ where: { key }, create: { key, value: JSON.stringify(v) }, update: { value: JSON.stringify(v) } });

export type TikTokTodo = { title: string; publishId: string; at: string };

async function deleteInstagram(mediaId: string): Promise<boolean> {
  const { instagramConfig } = await import("@/lib/social/instagram");
  const cfg = instagramConfig();
  if (!cfg) return false;
  const r = await fetch(`https://${cfg.host}/${cfg.version}/${encodeURIComponent(mediaId)}?access_token=${encodeURIComponent(cfg.token)}`, {
    method: "DELETE",
    signal: AbortSignal.timeout(20_000),
  }).catch(() => null);
  return !!r && (r.ok || r.status === 404);
}

async function deleteYouTube(videoId: string): Promise<boolean> {
  const { youtubeConfigured, getYouTubeAccessToken } = await import("@/lib/social/youtube-token");
  if (!youtubeConfigured()) return false;
  const token = await getYouTubeAccessToken();
  const r = await fetch(`https://www.googleapis.com/youtube/v3/videos?id=${encodeURIComponent(videoId)}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(20_000),
  }).catch(() => null);
  return !!r && (r.status === 204 || r.status === 404);
}

/** Takes one product off the site and deletes its videos. Returns a pt-PT line for the task summary. */
export async function retireProduct(id: string, reason: string): Promise<string> {
  const p = await prisma.product.update({ where: { id }, data: { status: "PAUSED" }, include: { videos: true } });
  await (await import("@/lib/indexnow")).pingProduct(id).catch(() => {});
  const left: string[] = [];
  const tiktok: TikTokTodo[] = [];
  for (const v of p.videos) {
    const ig = v.instagramMediaId ? await deleteInstagram(v.instagramMediaId) : true;
    const yt = v.youtubeVideoId && v.youtubeVideoId !== "PENDING" ? await deleteYouTube(v.youtubeVideoId) : true;
    if (v.tiktokPublishId) tiktok.push({ title: p.title, publishId: v.tiktokPublishId, at: new Date().toISOString() });
    await rm(videoPath(v.id), { force: true }).catch(() => {});
    if (ig && yt) await prisma.productVideo.delete({ where: { id: v.id } });
    else {
      left.push([!ig && "Instagram", !yt && "YouTube"].filter(Boolean).join(" e "));
      await prisma.productVideo.update({
        where: { id: v.id },
        data: { fileName: null, errorMessage: `Produto retirado: apague este vídeo à mão (${left.at(-1)}).` },
      });
    }
  }
  if (tiktok.length) {
    const todo = await readJson<TikTokTodo[]>(TIKTOK_TODO_KEY, []);
    await writeJson(TIKTOK_TODO_KEY, [...todo, ...tiktok].slice(-200));
  }
  console.log("retire:", id, reason);
  return `${p.title} retirado (${reason})${left.length ? `; apagar à mão em ${[...new Set(left)].join(", ")}` : ""}${tiktok.length ? "; vídeo do TikTok para apagar na app" : ""}`;
}

/**
 * Records one check of a network's live products: `gone` looked missing today, `fine` were seen. Products gone 3 days
 * in a row are retired. Returns the summary lines of the retired ones.
 */
export async function recordChecks(gone: string[], fine: string[], reason: string): Promise<string[]> {
  const prev = await readJson<Strikes>(STRIKES_KEY, {});
  const { strikes, due } = nextStrikes(prev, gone, fine, new Date().toISOString().slice(0, 10));
  for (const id of due) delete strikes[id];
  await writeJson(STRIKES_KEY, strikes);
  const out: string[] = [];
  for (const id of due) out.push(await retireProduct(id, reason).catch((e) => `falha ao retirar ${id}: ${e instanceof Error ? e.message : e}`));
  return out;
}

/** The affiliate link no longer reaches a vendor page: an HTTP error, no answer, or the network's own error page. */
export async function linkLooksDead(url: string, networkHosts: RegExp): Promise<boolean> {
  const { publicFetch } = await import("@/lib/outreach/web");
  const r = await publicFetch(url, { maxBytes: 0, timeoutMs: 20_000, maxHops: 8 });
  if (!r) return true;
  return r.status >= 400 || networkHosts.test(new URL(r.finalUrl).hostname);
}
