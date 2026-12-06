import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { formatDateTime, formatUsd } from "@/lib/format";
import { instagramConfig } from "@/lib/social/instagram";
import { tiktokConfigured } from "@/lib/social/tiktok-token";
import type { StoredMeta } from "@/lib/video/generate";
import { captionFor, linksFor } from "@/lib/video/captions";
import { VideoCard, type VideoItem } from "@/components/admin/VideoCard";
import { VideoGenerate } from "@/components/admin/VideoGenerate";
import { NICHE_LABEL, PageHead, SectionHead, STATUS_LABEL, TableSkeleton } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Vídeos" };

export default function VideosPage() {
  return (
    <>
      <PageHead title="Vídeos" />
      <p className="-mt-3 mb-8 max-w-[70ch] text-sm text-ink-soft">
        Gera um vídeo vertical em inglês (cerca de 20 s, sem áudio) com o que o produto faz e as suas vantagens, pronto para Instagram Reels e TikTok.
        Nada é publicado sem um clique e uma confirmação. A legenda inclui sempre o aviso de afiliado.
      </p>
      <Suspense fallback={<TableSkeleton rows={8} />}>
        <Videos />
      </Suspense>
    </>
  );
}

async function Videos() {
  await connection();
  const [products, videos] = await Promise.all([
    prisma.product.findMany({
      where: { status: { in: ["PUBLISHED", "DRAFT"] } },
      orderBy: [{ niche: "asc" }, { title: "asc" }],
      select: { id: true, title: true, status: true, niche: true },
    }),
    prisma.productVideo.findMany({ orderBy: { createdAt: "desc" }, take: 30, include: { product: { select: { id: true, title: true, status: true, niche: true, slug: true } } } }),
  ]);
  const igReady = instagramConfig() !== null;
  const ttReady = tiktokConfigured();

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
        claude-sonnet-4-6 · cerca de 0,01 a 0,03 US$ por guião · Instagram: {igReady ? "configurado" : "não configurado"} · TikTok: {ttReady ? "configurado" : "não configurado"}
      </p>
      <VideoGenerate
        disabled={!process.env.ANTHROPIC_API_KEY}
        products={products.map((p) => ({ id: p.id, label: `${p.title} · ${NICHE_LABEL[p.niche]} · ${STATUS_LABEL[p.status].toLowerCase()}` }))}
      />
      <SectionHead title="Vídeos gerados" note={`${items.length} mais recentes`} />
      {items.length === 0 ? (
        <p className="text-sm text-ink-soft">Ainda não há vídeos.</p>
      ) : (
        items.map((v) => <VideoCard key={v.id} v={v} igReady={igReady} ttReady={ttReady} />)
      )}
    </>
  );
}
