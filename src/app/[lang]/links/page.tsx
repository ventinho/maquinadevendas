import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { BRAND, nicheSlug } from "@/lib/site";
import { alternates, isLocale, localePath, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { fmt } from "@/lib/i18n/format";
import { localizeProducts } from "@/lib/i18n/content";
import { Masthead } from "@/components/portal/Masthead";
import { Disclosure } from "@/components/portal/Disclosure";
import { ProductImage } from "@/components/portal/ProductImage";
import { Footer } from "@/components/portal/Footer";

// The "link in bio" page: products shown in the social videos, newest post first.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/[lang]/links">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getMessages(lang).links;
  // Mirrors the catalog, so it stays out of search results.
  return { title: t.title, description: fmt(t.intro, { brand: BRAND }), alternates: alternates(lang, "/links"), robots: { index: false, follow: true } };
}

export default async function LinksPage({ params }: PageProps<"/[lang]/links">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getMessages(lang).links;
  return (
    <>
      <Masthead locale={lang} path="/links" />
      <main className="flex-1 pt-2">
        <Disclosure locale={lang} />
        <div className="mx-auto max-w-[720px] px-5 pt-8 pb-20 sm:px-10">
          <h1 className="text-[clamp(2rem,5vw,2.75rem)] leading-[1.05] font-extrabold tracking-[-0.025em] text-balance">{t.title}</h1>
          <p className="mt-3 text-[16px] text-ink-soft">{fmt(t.intro, { brand: BRAND })}</p>
          <Suspense fallback={<div aria-busy="true" className="mt-8 h-64 animate-pulse rounded-2xl bg-band" />}>
            <Products locale={lang} />
          </Suspense>
        </div>
      </main>
      <Footer locale={lang} />
    </>
  );
}

async function Products({ locale }: { locale: Locale }) {
  const t = getMessages(locale).links;
  const videos = await prisma.productVideo.findMany({
    where: {
      product: { status: "PUBLISHED" },
      OR: [{ instagramPublishedAt: { not: null } }, { tiktokPublishedAt: { not: null } }],
    },
    orderBy: [{ instagramPublishedAt: { sort: "desc", nulls: "last" } }, { tiktokPublishedAt: "desc" }],
    select: {
      product: { select: { id: true, niche: true, slug: true, title: true, summary: true, bestFor: true, priceLabel: true, imageUrl: true, specsJson: true, prosJson: true, consJson: true } },
    },
  });
  const unique = [...new Map(videos.map((v) => [v.product.id, v.product])).values()];
  const products = await localizeProducts(locale, unique);

  if (products.length === 0) return <p className="mt-8 text-ink-soft">{t.empty}</p>;
  return (
    <ul className="mt-8 grid gap-3">
      {products.map((p, i) => (
        <li key={p.id}>
          <Link
            href={localePath(locale, `/${nicheSlug(p.niche)}/${p.slug}`)}
            className="glow group flex items-center gap-4 rounded-2xl border border-rule bg-surface p-3 no-underline transition-colors hover:border-brand focus-visible:border-brand"
          >
            <ProductImage src={p.imageUrl} title={p.title} eager={i < 4} className="size-24 shrink-0 rounded-xl border border-rule sm:size-32" />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold text-ink group-hover:text-brand-deep">{p.title}</span>
              <span className="mt-0.5 line-clamp-2 block text-[14px] text-ink-soft">{p.bestFor}</span>
              {p.priceLabel && <span className="mt-1 block text-[13.5px] font-semibold text-brand-deep tabular-nums">{p.priceLabel}</span>}
            </span>
            <span aria-hidden className="shrink-0 text-xl text-brand-deep transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none">→</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
