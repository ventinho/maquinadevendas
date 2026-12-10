import { readFile } from "node:fs/promises";
import { prisma } from "@/lib/prisma";
import type { TaskResult } from "@/lib/autopilot/tasks";
import { nicheSlug } from "@/lib/site";
import { videoPath } from "@/lib/video/storage";
import { youtubeBody, youtubeDescription, youtubeLink, youtubeTitle, uploadShort } from "./youtube";
import { getYouTubeAccessToken, youtubeConfigured } from "./youtube-token";

const CLAIM = "PENDING"; // same claim as the admin button, so the two never upload one video twice
/** AppState flag: YouTube forced an upload to private (API project not audited). Set here, cleared by a public upload. */
export const LOCK_KEY = "youtube_private_lock";

type Stored = { script?: { postText?: string; hashtags?: string[] } };
type Video = { id: string; scriptJson: unknown; product: { niche: Parameters<typeof nicheSlug>[0]; slug: string; title: string } };

/** Uploads one Short. The caller has already claimed the video (youtubeVideoId = CLAIM) and releases it on error. */
export async function uploadVideoToYouTube(v: Video): Promise<{ id: string; privacy: string }> {
  const file = await readFile(videoPath(v.id)).catch(() => {
    throw new Error("O ficheiro de vídeo já não existe no servidor.");
  });
  const s = (v.scriptJson as Stored)?.script;
  const niche = nicheSlug(v.product.niche);
  const description = youtubeDescription(s?.postText ?? "", youtubeLink(process.env.PUBLIC_BASE_URL, niche, v.product.slug), s?.hashtags ?? []);
  const r = await uploadShort(await getYouTubeAccessToken(), file, youtubeBody(youtubeTitle(v.product.title), description, niche));
  await prisma.productVideo.update({ where: { id: v.id }, data: { youtubeVideoId: r.id, youtubePublishedAt: new Date() } });
  if (r.privacy === "private") await prisma.appState.upsert({ where: { key: LOCK_KEY }, create: { key: LOCK_KEY, value: r.id }, update: { value: r.id } });
  else await prisma.appState.deleteMany({ where: { key: LOCK_KEY } });
  return r;
}

const pending = { status: "RENDERED" as const, youtubeVideoId: null, product: { status: "PUBLISHED" as const, videos: { none: { youtubeVideoId: { not: null } } } } };

/** Autopilot: uploads one Short (the oldest video of a published product without one). Stops while YouTube keeps uploads private. */
export async function publishPendingYouTube(): Promise<TaskResult> {
  if (!youtubeConfigured()) return { status: "SKIPPED", summary: "O YouTube não está configurado (YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET, YOUTUBE_REFRESH_TOKEN)." };
  if (!process.env.PUBLIC_BASE_URL?.trim()) return { status: "SKIPPED", summary: "Defina PUBLIC_BASE_URL: sem ele a descrição ficaria sem o link do produto." };
  const lock = await prisma.appState.findUnique({ where: { key: LOCK_KEY } });
  if (lock) return { status: "SKIPPED", summary: "O YouTube forçou o último upload a privado (projeto da API sem auditoria): uploads parados até a auditoria passar." };

  const v = await prisma.productVideo.findFirst({
    where: pending,
    include: { product: { select: { niche: true, slug: true, title: true } } },
    orderBy: { createdAt: "asc" },
  });
  if (!v) return { status: "SKIPPED", summary: "Todos os produtos já têm o vídeo no YouTube." };
  const claim = await prisma.productVideo.updateMany({ where: { id: v.id, youtubeVideoId: null }, data: { youtubeVideoId: CLAIM } });
  if (claim.count === 0) return { status: "SKIPPED", summary: "O vídeo já estava a ser enviado." };
  try {
    const r = await uploadVideoToYouTube(v);
    if (r.privacy === "private")
      return { status: "FAILED", summary: `“${v.product.title}” foi enviado mas o YouTube deixou-o privado: o projeto da API ainda não passou a auditoria. Uploads parados.`, detail: { videoId: r.id } };
    return { status: "SUCCESS", summary: `1 Short publicado no YouTube: ${v.product.title}.`, detail: { videoId: r.id } };
  } catch (e) {
    await prisma.productVideo.updateMany({ where: { id: v.id, youtubeVideoId: CLAIM }, data: { youtubeVideoId: null } });
    return { status: "FAILED", summary: `Parou (YouTube): ${(e instanceof Error ? e.message : String(e)).slice(0, 200)}` };
  }
}
