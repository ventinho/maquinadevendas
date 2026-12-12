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

type Props = { params: Promise<{ lang: string; niche: string; slug: string }> };

// The proxy already 404s a product without tab peers; null only covers a change between that check and the render.
const load = cache(async (lang: string, niche: string, slug: string) => {
  if (!isLocale(lang) || !isNicheSlug(niche)) return null;
  const p = await prisma.product.findFirst({
    where: { niche: NICHES[niche].niche, slug, status: "PUBLISHED" },
    include: { tab: { select: { id: true, slug: true, name: true } } },
  });
  if (!p) return null;
  const peers = await prisma.product.findMany({ where: { tabId: p.tabId, status: "PUBLISHED", id: { not: p.id } }, orderBy: { title: "asc" } });
  if (peers.length === 0) return null;
  const [[base], [tab], list] = await Promise.all([localizeProducts(lang, [p]), localizeTabs(lang, [p.tab]), localizeProducts(lang, peers)]);
  return { p: base, tab, peers: list };
});

// Blocking on purpose: the proxy 404s unknown products, and params are read before anything streams.
export const instant = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, niche, slug } = await params;
  const d = await load(lang, niche, slug);
  if (!d) return {};
  const locale = lang as Locale;
  const t = getMessages(locale).compare;
  const path = `/${niche}/${slug}/alternatives`;
  const title = fmt(t.altMetaTitle, { title: d.p.title });
  const description = fmt(t.altMetaDescription, { title: d.p.title, tab: d.tab.name });
  const image = { url: `/og/${niche}/${slug}`, width: 1200, height: 630, alt: title };
  return {
    title,
    description,
    alternates: alternates(locale, path),
    openGraph: { type: "article", url: localePath(locale, path), title, description, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

export default function AlternativesPage({ params }: Props) {
  return (
    <PageShell params={params} path={(p) => `/${p.niche}/${p.slug}/alternatives`}>
      <Alternatives params={params} />
    </PageShell>
  );
}

async function Alternatives({ params }: Props) {
  const { lang, niche: raw, slug } = await params;
  const d = await load(lang, raw, slug);
  if (!d) notFound();
  const locale = lang as Locale;
  const niche = raw as NicheSlug;
  const m = getMessages(locale);
  const t = m.compare;
  const { p, tab, peers } = d;
  const nicheHref = localePath(locale, `/${niche}`);
  const tabHref = `${nicheHref}?tab=${tab.slug}`;
  const url = (path: string) => `${SITE_URL}${localePath(locale, path)}`;
  const heading = fmt(t.altHeading, { title: p.title });

  return (
    <div className="mx-auto max-w-[1320px] px-5 pt-8 pb-20 sm:px-10">
      <JsonLd
        data={breadcrumbs([
          { name: m.nav.home, url: url("/") },
          { name: m.niches[niche].name, url: url(`/${niche}`) },
          { name: tab.name, url: `${SITE_URL}${tabHref}` },
          { name: p.title, url: url(`/${niche}/${p.slug}`) },
          { name: heading, url: url(`/${niche}/${p.slug}/alternatives`) },
        ])}
      />
      {/* No ratings or reviews: the site never invents them. */}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: heading,
          itemListElement: peers.map((q, i) => {
            const offer = offerOf(q.priceLabel);
            return {
              "@type": "ListItem",
              position: i + 1,
              item: {
                "@type": "Product",
                name: q.title,
                description: q.summary,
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
        <span aria-hidden className="mx-2">/</span>
        <Link href={localePath(locale, `/${niche}/${p.slug}`)} className="no-underline hover:text-brand-deep hover:underline">{p.title}</Link>
      </nav>

      <h1 className="mt-6 text-[clamp(2rem,5vw,3.25rem)] leading-[1.05] font-extrabold tracking-[-0.025em] text-balance">{heading}</h1>
      <p className="mt-4 max-w-[62ch] text-[17px] leading-relaxed text-ink-soft">{fmt(t.altIntro, { tab: tab.name })}</p>

      <ul className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {peers.map((q) => {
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
                <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-5">
                  <a
                    href={outboundHref(q.id, locale)}
                    rel="sponsored nofollow noopener"
                    className="group inline-flex items-center gap-2 rounded-full bg-brand-deep px-4 py-2.5 text-[13px] font-bold text-white no-underline shadow-soft transition-[background-color,transform,box-shadow] duration-300 ease-[var(--ease-out-expo)] hover:-translate-y-0.5 hover:bg-brand-darker hover:shadow-lift"
                  >
                    {m.common.seeOffer}<span className="sr-only">: {q.title}</span>
                    <ExternalLink width={15} height={15} className="transition-transform duration-300 group-hover:translate-x-0.5" />
                  </a>
                  <Link
                    href={localePath(locale, `/${niche}/compare/${pairSlug(p.slug, q.slug)}`)}
                    className="text-[14px] font-bold text-brand-deep underline-offset-4 hover:underline"
                  >
                    {fmt(m.product.versus, { a: p.title, b: q.title })}
                  </Link>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
