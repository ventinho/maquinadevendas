import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { offerOf, priceOf, toComparable } from "@/lib/catalog";
import { NICHES, SITE_URL, isNicheSlug, type NicheSlug } from "@/lib/site";
import { alternates, isLocale, localePath, outboundHref, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { fmt } from "@/lib/i18n/format";
import { localizeProducts, localizeTabs } from "@/lib/i18n/content";
import { pairSlug } from "@/lib/compare";
import { JsonLd, breadcrumbs } from "@/components/portal/JsonLd";
import { PageShell } from "@/components/portal/PageShell";
import { ProductImage } from "@/components/portal/ProductImage";
import { ExternalLink } from "@/components/portal/icons";

type Props = { params: Promise<{ lang: string; niche: string; tab: string }> };

// "Best <category>" page, answer first: who each option suits, from the product data. No ranking, no winner,
// because the site never scores products (same rule as the tables). The proxy 404s categories with fewer than 2 products.
const load = cache(async (lang: string, niche: string, slug: string) => {
  if (!isLocale(lang) || !isNicheSlug(niche)) return null;
  const tab = await prisma.categoryTab.findFirst({ where: { niche: NICHES[niche].niche, slug }, select: { id: true, slug: true, name: true } });
  if (!tab) return null;
  const products = await prisma.product.findMany({ where: { tabId: tab.id, status: "PUBLISHED" }, orderBy: { title: "asc" } });
  if (products.length < 2) return null;
  const [[t], list] = await Promise.all([localizeTabs(lang, [tab]), localizeProducts(lang, products)]);
  return { tab: t, products: list };
});

export const instant = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, niche, tab } = await params;
  const d = await load(lang, niche, tab);
  if (!d) return {};
  const locale = lang as Locale;
  const t = getMessages(locale).compare;
  const path = `/${niche}/best/${tab}`;
  const title = fmt(t.bestMetaTitle, { tab: d.tab.name, count: d.products.length });
  const description = fmt(t.bestMetaDescription, { tab: d.tab.name, list: d.products.slice(0, 4).map((p) => p.title).join(", ") });
  return {
    title,
    description,
    alternates: alternates(locale, path),
    openGraph: { type: "article", url: localePath(locale, path), title, description, images: [{ url: "/og.png", width: 1200, height: 630, alt: title }] },
  };
}

export default function BestPage({ params }: Props) {
  return (
    <PageShell params={params} path={(p) => `/${p.niche}/best/${p.tab}`}>
      <Best params={params} />
    </PageShell>
  );
}

async function Best({ params }: Props) {
  const { lang, niche: raw, tab: tabSlug } = await params;
  const d = await load(lang, raw, tabSlug);
  if (!d) notFound();
  const locale = lang as Locale;
  const niche = raw as NicheSlug;
  const m = getMessages(locale);
  const t = m.compare;
  const { tab, products } = d;
  const nicheHref = localePath(locale, `/${niche}`);
  const tableHref = `${nicheHref}?tab=${tab.slug}`;
  const url = (path: string) => `${SITE_URL}${localePath(locale, path)}`;
  const heading = fmt(t.bestHeading, { tab: tab.name });
  const pairs = products.flatMap((a, i) => products.slice(i + 1).map((b) => [a, b] as const)).slice(0, 8);

  return (
    <div className="mx-auto max-w-[1320px] px-5 pt-8 pb-20 sm:px-10">
      <JsonLd
        data={breadcrumbs([
          { name: m.nav.home, url: url("/") },
          { name: m.niches[niche].name, url: url(`/${niche}`) },
          { name: heading, url: url(`/${niche}/best/${tab.slug}`) },
        ])}
      />
      {/* No ratings or reviews: the site never invents them. */}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: heading,
          itemListOrder: "https://schema.org/ItemListOrderAscending",
          itemListElement: products.map((q, i) => {
            const offer = offerOf(q.priceLabel);
            return {
              "@type": "ListItem",
              position: i + 1,
              item: {
                "@type": "Product",
                name: q.title,
                description: q.bestFor,
                url: url(`/${niche}/${q.slug}`),
                category: tab.name,
                ...(q.imageUrl ? { image: q.imageUrl } : {}),
                ...(offer ? { offers: { "@type": "Offer", ...offer, url: url(`/${niche}/${q.slug}`) } } : {}),
              },
            };
          }),
        }}
      />

      <nav aria-label={m.nav.breadcrumb} className="text-[13.5px] text-ink-soft [&_a]:-my-2.5 [&_a]:inline-block [&_a]:py-2.5">
        <Link href={localePath(locale, "/")} className="no-underline hover:text-brand-deep hover:underline">{m.nav.home}</Link>
        <span aria-hidden className="mx-2">/</span>
        <Link href={nicheHref} className="no-underline hover:text-brand-deep hover:underline">{m.niches[niche].name}</Link>
      </nav>

      <h1 className="mt-6 text-[clamp(2rem,5vw,3.25rem)] leading-[1.05] font-extrabold tracking-[-0.025em] text-balance">{heading}</h1>
      <p className="mt-4 max-w-[62ch] text-[17px] leading-relaxed text-ink-soft">{fmt(t.bestIntro, { tab: tab.name, count: products.length })}</p>

      {/* Answer first: one line per option, the format answer engines quote. */}
      <section aria-labelledby="quick" className="mt-8 max-w-[860px] rounded-2xl border border-rule bg-surface p-5 sm:p-6">
        <h2 id="quick" className="text-lg font-extrabold tracking-[-0.01em]">{t.bestAnswer}</h2>
        <ul className="mt-3 divide-y divide-rule">
          {products.map((q) => {
            const price = priceOf(q.priceLabel, toComparable(q).specs);
            return (
              <li key={q.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3">
                <span className="text-[15px]">
                  <span className="text-ink-soft">{q.bestFor}</span>
                  <span aria-hidden className="mx-2 text-lilac">→</span>
                  <Link href={localePath(locale, `/${niche}/${q.slug}`)} className="font-bold text-ink no-underline hover:text-brand-deep hover:underline">{q.title}</Link>
                </span>
                {price && <span className="text-[14px] font-extrabold tabular-nums">{price}</span>}
              </li>
            );
          })}
        </ul>
        <Link href={tableHref} className="mt-4 inline-block text-[14px] font-bold text-brand-deep underline-offset-4 hover:underline">
          {t.bestTable} →
        </Link>
      </section>

      <ul className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {products.map((q) => {
          const price = priceOf(q.priceLabel, toComparable(q).specs);
          return (
            <li key={q.id} className="glow flex flex-col overflow-hidden rounded-2xl border border-rule bg-surface shadow-soft">
              <ProductImage src={q.imageUrl} title={q.title} className="aspect-[16/10] w-full border-b border-rule" />
              <div className="flex flex-1 flex-col p-5">
                <h2 className="text-xl leading-tight font-extrabold tracking-[-0.01em]">
                  <Link href={localePath(locale, `/${niche}/${q.slug}`)} className="no-underline hover:text-brand-deep hover:underline">{q.title}</Link>
                </h2>
                <p className="mt-2 text-[14.5px] text-ink-soft">{q.summary}</p>
                <dl className="mt-4 grid gap-3 text-[14.5px]">
                  <div>
                    <dt className="text-[12.5px] font-semibold text-brand-darker">{m.common.bestFor}</dt>
                    <dd className="font-semibold">{q.bestFor}</dd>
                  </div>
                  <div>
                    <dt className="text-[12.5px] font-semibold text-ink-soft">{m.product.price}</dt>
                    <dd className="font-extrabold tabular-nums">{price ?? "—"}</dd>
                  </div>
                </dl>
                <div className="mt-auto pt-5">
                  <a
                    href={outboundHref(q.id, locale)}
                    rel="sponsored nofollow noopener"
                    className="group inline-flex items-center gap-2 rounded-full bg-brand-deep px-4 py-2.5 text-[13px] font-bold text-white no-underline shadow-soft transition-[background-color,transform,box-shadow] duration-300 ease-[var(--ease-out-expo)] hover:-translate-y-0.5 hover:bg-brand-darker hover:shadow-lift"
                  >
                    {m.common.seeOffer}<span className="sr-only">: {q.title}</span>
                    <ExternalLink width={15} height={15} className="transition-transform duration-300 group-hover:translate-x-0.5" />
                  </a>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {pairs.length > 0 && (
        <section aria-labelledby="pairs" className="mt-12">
          <h2 id="pairs" className="text-xl font-extrabold tracking-[-0.01em]">{t.bestPairs}</h2>
          <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-[14.5px]">
            {pairs.map(([a, b]) => (
              <li key={`${a.id}-${b.id}`}>
                <Link href={localePath(locale, `/${niche}/compare/${pairSlug(a.slug, b.slug)}`)} className="font-bold text-brand-deep underline-offset-4 hover:underline">
                  {fmt(m.product.versus, { a: a.title, b: b.title })}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
