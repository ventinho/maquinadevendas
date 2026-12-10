import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { formatDateTime, formatUsd } from "@/lib/format";
import { instagramConfig } from "@/lib/social/instagram";
import { tiktokConfigured } from "@/lib/social/tiktok-token";
import { youtubeConfigured } from "@/lib/social/youtube-token";
import { pinterestConfigured } from "@/lib/social/pinterest-token";
import type { StoredMeta } from "@/lib/video/generate";
import { captionFor, linksFor } from "@/lib/video/captions";
import { VideoCard, type VideoItem } from "@/components/admin/VideoCard";
import { VideoGenerate } from "@/components/admin/VideoGenerate";
import { AutoRefresh } from "@/components/admin/AutoRefresh";
import { activeVideoJobs, type VideoSource } from "@/lib/video/progress";
import { NICHE_LABEL, PageHead, SectionHead, STATUS_LABEL, TableSkeleton } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Vídeos" };

export default function VideosPage() {
  return (
    <>
      <PageHead title="Vídeos" />
      <p className="-mt-3 mb-8 max-w-[70ch] text-sm text-ink-soft">
        Gera um vídeo vertical em inglês (cerca de 20 s) com o que o produto faz e as suas vantagens, pronto para Instagram Reels, TikTok e YouTube Shorts.
        Os agentes publicam-no sozinhos (Instagram como Reel público, TikTok como privado); os botões abaixo publicam à mão. A legenda inclui sempre o aviso de afiliado.
      </p>
      <Suspense fallback={<TableSkeleton rows={8} />}>
        <Videos />
      </Suspense>
    </>
  );
}

async function Videos() {
  await connection();
  const [products, videos, jobs, pinned, published] = await Promise.all([
    prisma.product.findMany({
      where: { status: { in: ["PUBLISHED", "DRAFT"] } },
      orderBy: [{ niche: "asc" }, { title: "asc" }],
      select: { id: true, title: true, status: true, niche: true },
    }),
    prisma.productVideo.findMany({ orderBy: { createdAt: "desc" }, take: 30, include: { product: { select: { id: true, title: true, status: true, niche: true, slug: true } } } }),
    activeVideoJobs(),
    prisma.product.count({ where: { status: "PUBLISHED", pinterestPublishedAt: { not: null } } }),
    prisma.product.count({ where: { status: "PUBLISHED" } }),
  ]);
  const igReady = instagramConfig() !== null;
  const ttReady = tiktokConfigured();
  const ytReady = youtubeConfigured();

  const items: VideoItem[] = videos.map((v) => {
    const meta = v.scriptJson as unknown as StoredMeta;
    return {
      id: v.id,
      productTitle: v.product.title,
      productPublished: v.product.status === "PUBLISHED",
      status: v.status,
      postText: meta?.script?.postText ?? "",
      captions: { instagram: captionFor(v.scriptJson, v.product, "instagram"), tiktok: captionFor(v.scriptJson, v.product, "tiktok") },
      ...(() => { const l = linksFor(v.product); return { pageLink: l.page, trackedLink: l.tracked }; })(),
      hook: meta?.script?.hook ?? "",
      durationLabel: v.durationSec ? `${v.durationSec.toFixed(1).replace(".", ",")} s` : "—",
      costLabel: meta?.run ? formatUsd(meta.run.costUsd) : "—",
      createdLabel: formatDateTime(v.createdAt),
      errorMessage: v.errorMessage,
      instagram: v.instagramMediaId ? { id: v.instagramMediaId, at: v.instagramPublishedAt ? formatDateTime(v.instagramPublishedAt) : null } : null,
      youtube: v.youtubeVideoId ? { id: v.youtubeVideoId, at: v.youtubePublishedAt ? formatDateTime(v.youtubePublishedAt) : null } : null,
      tiktok: v.tiktokPublishId ? { id: v.tiktokPublishId, at: v.tiktokPublishedAt ? formatDateTime(v.tiktokPublishedAt) : null } : null,
    };
  });

  return (
    <>
      {!process.env.ANTHROPIC_API_KEY && (
        <p role="alert" className="mb-6 rounded-xl border border-brand bg-brand-soft px-4 py-2.5 text-sm font-semibold text-brand-darker">
          A ANTHROPIC_API_KEY não está definida no servidor, por isso o agente não pode escrever o guião.
        </p>
      )}
      <p className="mb-4 text-xs text-ink-soft">
        claude-sonnet-4-6 · cerca de 0,01 a 0,03 US$ por guião · Instagram: {igReady ? "configurado" : "não configurado"} · TikTok: {ttReady ? "configurado" : "não configurado"} · YouTube: {ytReady ? "configurado" : "não configurado"} · Pinterest: {pinterestConfigured() ? `configurado, ${pinned} de ${published} produtos com pin` : "não configurado"}
      </p>
      <VideoGenerate
        disabled={!process.env.ANTHROPIC_API_KEY}
        products={products.map((p) => ({ id: p.id, label: `${p.title} · ${NICHE_LABEL[p.niche]} · ${STATUS_LABEL[p.status].toLowerCase()}` }))}
      />
      <AutoRefresh everyMs={jobs.length ? 4000 : 20000} />
      {jobs.length > 0 && (
        <>
          <SectionHead title="Em curso" note={`${jobs.length} ${jobs.length === 1 ? "vídeo" : "vídeos"}`} />
          <ul aria-live="polite" className="flex max-w-[640px] flex-col gap-2">
            {jobs.map((j) => (
              <li key={j.productId} className="flex items-center gap-3 rounded-xl border border-rule bg-surface px-4 py-3">
                <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full bg-brand motion-safe:animate-pulse" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{j.title}</p>
                  <p className="text-[13px] text-ink-soft">{j.step}…</p>
                </div>
                <div className="shrink-0 text-right text-[12.5px] text-ink-soft">
                  <p>{SOURCE_LABEL[j.source]}</p>
                  <p className="tabular-nums">{elapsed(j.elapsedMs)}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[12.5px] text-ink-soft">Costuma demorar 2 a 4 minutos. A página atualiza sozinha.</p>
        </>
      )}
      <SectionHead title="Vídeos gerados" note={`${items.length} mais recentes`} />
      {items.length === 0 ? (
        <p className="text-sm text-ink-soft">Ainda não há vídeos.</p>
      ) : (
        items.map((v) => <VideoCard key={v.id} v={v} igReady={igReady} ttReady={ttReady} ytReady={ytReady} />)
      )}
    </>
  );
}

const SOURCE_LABEL: Record<VideoSource, string> = { manual: "Manual", publish: "Ao publicar", auto: "Agente automático" };

function elapsed(ms: number) {
  const s = Math.max(0, Math.round(ms / 1000));
  return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, "0")} s`;
}
