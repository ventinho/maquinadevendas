"use server";

import { readFile } from "node:fs/promises";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-session";
import { generateCarousel, generateProductVideo } from "@/lib/video/generate";
import { VIDEO_ID } from "@/lib/video/plan";
import { videoPath } from "@/lib/video/storage";
import { captionFor } from "@/lib/video/captions";
import { publishCarousel, publishReel } from "@/lib/social/instagram";
import { instagramConfigLive } from "@/lib/social/instagram-token";
import { PRIVACY_LEVELS, publishState, publishVideo } from "@/lib/social/tiktok";
import { getTikTokAccessToken, tiktokConfigured } from "@/lib/social/tiktok-token";

export type VideoActionState = { error?: string; ok?: string };

const fail = (e: unknown): VideoActionState => ({ error: e instanceof Error ? e.message : "Ocorreu um erro inesperado." });
const refresh = () => revalidatePath("/admin/videos");
/** Placeholder id written while a publish is in flight. */
const CLAIM = "PENDING";

export async function generateVideoAction(_prev: VideoActionState, form: FormData): Promise<VideoActionState> {
  await requireAdmin();
  const productId = String(form.get("productId") ?? "");
  if (!productId) return { error: "Escolha um produto." };
  try {
    const r = await generateProductVideo(productId);
    refresh();
    return r.ok ? { ok: r.message } : { error: `O guião foi gerado, mas a composição do vídeo falhou: ${r.message}` };
  } catch (e) {
    refresh();
    return fail(e);
  }
}

/** Loads a RENDERED video; publishing needs the row, the file and (Instagram) a PUBLISHED product. */
async function loadVideo(form: FormData) {
  const id = String(form.get("videoId") ?? "");
  if (!VIDEO_ID.test(id)) throw new Error("Vídeo inválido.");
  const v = await prisma.productVideo.findUnique({ where: { id }, include: { product: { select: { id: true, niche: true, slug: true, status: true } } } });
  if (!v || v.status !== "RENDERED") throw new Error("Este vídeo já não existe ou não foi gerado com sucesso.");
  // The post links to the product page: it would 404 for a draft or paused product.
  if (v.product.status !== "PUBLISHED") throw new Error("Publique primeiro o produto no site: a legenda leva o link direto do produto, que só funciona em produtos publicados.");
  if (!process.env.PUBLIC_BASE_URL?.trim()) throw new Error("Defina PUBLIC_BASE_URL no .env: sem ele a legenda ficaria sem o link do produto.");
  return v;
}

export async function publishInstagramAction(_prev: VideoActionState, form: FormData): Promise<VideoActionState> {
  await requireAdmin();
  try {
    const cfg = await instagramConfigLive();
    if (!cfg) throw new Error("O Instagram não está configurado (INSTAGRAM_USER_ID, INSTAGRAM_ACCESS_TOKEN, PUBLIC_BASE_URL).");
    const v = await loadVideo(form);
    // Atomic claim: a double click or a second tab cannot post the same Reel twice.
    const claim = await prisma.productVideo.updateMany({ where: { id: v.id, instagramMediaId: null }, data: { instagramMediaId: CLAIM } });
    if (claim.count === 0) throw new Error("Este vídeo já foi publicado no Instagram (ou está a ser publicado).");
    let mediaId: string;
    try {
      mediaId = await publishReel(cfg, v.id, captionFor(v.scriptJson, v.product, "instagram"));
    } catch (e) {
      await prisma.productVideo.updateMany({ where: { id: v.id, instagramMediaId: CLAIM }, data: { instagramMediaId: null } });
      throw e;
    }
    await prisma.productVideo.update({ where: { id: v.id }, data: { instagramMediaId: mediaId, instagramPublishedAt: new Date() } });
    refresh();
    return { ok: "Publicado no Instagram." };
  } catch (e) {
    return fail(e);
  }
}

/** Carousel for a video made before carousels existed: same frames, no new AI call. */
export async function generateCarouselAction(_prev: VideoActionState, form: FormData): Promise<VideoActionState> {
  await requireAdmin();
  try {
    const id = String(form.get("videoId") ?? "");
    if (!VIDEO_ID.test(id)) throw new Error("Vídeo inválido.");
    const n = await generateCarousel(id);
    refresh();
    return { ok: `Carrossel gerado com ${n} imagens.` };
  } catch (e) {
    return fail(e);
  }
}

export async function publishCarouselAction(_prev: VideoActionState, form: FormData): Promise<VideoActionState> {
  await requireAdmin();
  try {
    const cfg = await instagramConfigLive();
    if (!cfg) throw new Error("O Instagram não está configurado (INSTAGRAM_USER_ID, INSTAGRAM_ACCESS_TOKEN, PUBLIC_BASE_URL).");
    const v = await loadVideo(form);
    if (!v.carouselSlides) throw new Error("Gere primeiro o carrossel deste vídeo.");
    const claim = await prisma.productVideo.updateMany({ where: { id: v.id, instagramCarouselId: null }, data: { instagramCarouselId: CLAIM } });
    if (claim.count === 0) throw new Error("Este carrossel já foi publicado no Instagram (ou está a ser publicado).");
    let mediaId: string;
    try {
      mediaId = await publishCarousel(cfg, v.id, v.carouselSlides, captionFor(v.scriptJson, v.product, "instagram"));
    } catch (e) {
      await prisma.productVideo.updateMany({ where: { id: v.id, instagramCarouselId: CLAIM }, data: { instagramCarouselId: null } });
      throw e;
    }
    await prisma.productVideo.update({ where: { id: v.id }, data: { instagramCarouselId: mediaId, instagramCarouselAt: new Date() } });
    refresh();
    return { ok: "Carrossel publicado no Instagram." };
  } catch (e) {
    return fail(e);
  }
}

const Privacy = z.enum(PRIVACY_LEVELS);

/** Re-checks a TikTok upload that was still processing when the publish action returned. */
export async function checkTikTokAction(_prev: VideoActionState, form: FormData): Promise<VideoActionState> {
  await requireAdmin();
  try {
    const id = String(form.get("videoId") ?? "");
    if (!VIDEO_ID.test(id)) throw new Error("Vídeo inválido.");
    const v = await prisma.productVideo.findUnique({ where: { id }, select: { tiktokPublishId: true, tiktokPublishedAt: true } });
    if (!v?.tiktokPublishId || v.tiktokPublishId === CLAIM) throw new Error("Este vídeo não tem um envio para o TikTok por verificar.");
    if (v.tiktokPublishedAt) return { ok: "Já está publicado no TikTok." };
    const state = await publishState(await getTikTokAccessToken(), v.tiktokPublishId).catch(async (e) => {
      // A rejected upload frees the video so it can be sent again.
      await prisma.productVideo.update({ where: { id }, data: { tiktokPublishId: null } });
      refresh();
      throw e;
    });
    if (state !== "done") return { ok: "O TikTok ainda está a processar o vídeo. Tente daqui a alguns minutos." };
    await prisma.productVideo.update({ where: { id }, data: { tiktokPublishedAt: new Date() } });
    refresh();
    return { ok: "Publicado no TikTok." };
  } catch (e) {
    return fail(e);
  }
}

export async function publishTikTokAction(_prev: VideoActionState, form: FormData): Promise<VideoActionState> {
  await requireAdmin();
  try {
    if (!tiktokConfigured()) throw new Error("O TikTok não está configurado (TIKTOK_CLIENT_KEY, TIKTOK_CLIENT_SECRET, TIKTOK_REFRESH_TOKEN).");
    const privacy = Privacy.safeParse(form.get("privacy"));
    if (!privacy.success) throw new Error("Escolha a visibilidade da publicação.");
    const v = await loadVideo(form);
    const file = await readFile(videoPath(v.id)).catch(() => {
      throw new Error("O ficheiro de vídeo já não existe no servidor.");
    });
    const claim = await prisma.productVideo.updateMany({ where: { id: v.id, tiktokPublishId: null }, data: { tiktokPublishId: CLAIM } });
    if (claim.count === 0) throw new Error("Este vídeo já foi enviado para o TikTok (ou está a ser enviado).");
    let r: Awaited<ReturnType<typeof publishVideo>>;
    try {
      const token = await getTikTokAccessToken();
      r = await publishVideo(token, file, captionFor(v.scriptJson, v.product, "tiktok"), privacy.data);
    } catch (e) {
      await prisma.productVideo.updateMany({ where: { id: v.id, tiktokPublishId: CLAIM }, data: { tiktokPublishId: null } });
      throw e;
    }
    await prisma.productVideo.update({
      where: { id: v.id },
      data: { tiktokPublishId: r.publishId, tiktokPublishedAt: r.complete ? new Date() : null },
    });
    refresh();
    return { ok: r.complete ? "Publicado no TikTok." : "Enviado para o TikTok; a publicação ainda está em processamento." };
  } catch (e) {
    return fail(e);
  }
}
