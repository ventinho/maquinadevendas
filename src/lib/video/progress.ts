import { prisma } from "@/lib/prisma";

/** One AppState row per product being rendered, so the Videos page can show work started by agents too. */
const PREFIX = "video:job:";
// A job killed mid-way (container restart) never clears its row: older rows are ignored and swept.
const STALE_MS = 15 * 60_000;

export type VideoSource = "manual" | "publish" | "auto";
export type VideoJob = { productId: string; title: string; step: string; source: VideoSource; startedAt: number };

export async function setVideoStep(job: VideoJob) {
  const value = JSON.stringify(job);
  await prisma.appState.upsert({ where: { key: PREFIX + job.productId }, create: { key: PREFIX + job.productId, value }, update: { value } }).catch(() => {});
}

export async function endVideoJob(productId: string) {
  await prisma.appState.deleteMany({ where: { key: PREFIX + productId } }).catch(() => {});
}

export async function activeVideoJobs(now = Date.now()): Promise<(VideoJob & { elapsedMs: number })[]> {
  const rows = await prisma.appState.findMany({ where: { key: { startsWith: PREFIX } } });
  const jobs = rows.flatMap((r) => {
    try {
      return [JSON.parse(r.value) as VideoJob];
    } catch {
      return [];
    }
  });
  const stale = jobs.filter((j) => now - j.startedAt > STALE_MS).map((j) => PREFIX + j.productId);
  if (stale.length) await prisma.appState.deleteMany({ where: { key: { in: stale } } }).catch(() => {});
  return jobs.filter((j) => now - j.startedAt <= STALE_MS).sort((a, b) => a.startedAt - b.startedAt).map((j) => ({ ...j, elapsedMs: now - j.startedAt }));
}
