import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, cache } from "react";
import { prisma } from "@/lib/prisma";
import { isSampleProduct, offerOf, priceOf, toComparable } from "@/lib/catalog";
import { NICHES, SITE_URL, isNicheSlug, type NicheSlug } from "@/lib/site";
import { alternates, isLocale, localePath, outboundHref, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { fmt, longDate } from "@/lib/i18n/format";
import { pairSlug } from "@/lib/compare";
import { localizeProducts, localizeTabs } from "@/lib/i18n/content";
import { JsonLd, breadcrumbs } from "@/components/portal/JsonLd";
import { Faq, factsHash } from "@/lib/translate-core";
import { Masthead } from "@/components/portal/Masthead";
import { Disclosure } from "@/components/portal/Disclosure";
import { Footer } from "@/components/portal/Footer";
import { ProductImage } from "@/components/portal/ProductImage";
import { StickyOffer } from "@/components/portal/effects";
import { Check, Cross, ExternalLink, Minus, Plus } from "@/components/portal/icons";

// Shared by generateMetadata and the page within one request. Unknown slugs already got a 404 from src/proxy.ts;
// notFound() below only covers a product unpublished between the proxy check and the render.
const load = cache(async (lang: string, niche: string, slug: string) => {
  if (!isLocale(lang) || !isNicheSlug(niche)) return null;
  const p = await prisma.product.findFirst({
    where: { niche: NICHES[niche].niche, slug, status: "PUBLISHED" },
    include: { tab: { select: { id: true, slug: true, name: true } } },
  });
  if (!p) return null;
  // Freshness is judged on the English facts, before the copy is swapped for a translation.
  const faqFresh = !!p.faqJson && p.faqHash === factsHash(p);
  const [[local], [tab]] = await Promise.all([localizeProducts(lang, [p]), localizeTabs(lang, [p.tab])]);
  return { ...local, tab, faqFresh };
});

// Blocking on purpose: the locale and product come from params outside <Suspense>; the proxy already 404s unknown products.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/[lang]/[niche]/[slug]">): Promise<Metadata> {
  const { lang, niche, slug } = await params;
  const p = await load(lang, niche, slug);
  if (!p) return {};
  const locale = lang as Locale;
  const path = `/${niche}/${slug}`;
  const url = localePath(locale, path);
  const title = fmt(getMessages(locale).product.metaTitle, { title: p.title });
  // Generated share card (src/app/og); updatedAt busts the crawlers' cache when the title or price changes.
  const image = { url: `/og/${niche}/${slug}?v=${p.updatedAt.getTime()}`, width: 1200, height: 630, alt: p.title };
  return {
    title,
    description: p.summary,
    alternates: alternates(locale, path),
    openGraph: { type: "article", url, title, description: p.summary, images: [image] },
    twitter: { card: "summary_large_image", title, description: p.summary, images: [image.url] },
  };
}

// Slugs are only known at request time: params are read inside Suspense so the shell still prerenders.
export default function ProductPage({ params }: PageProps<"/[lang]/[niche]/[slug]">) {
  return (
    <>
      {/* Same height as the header, so nothing jumps while the request-time params stream in. */}
      <Suspense fallback={<div aria-hidden className="h-[104px] md:h-[63px]" />}>
        <Header params={params} />
      </Suspense>
      <main className="flex-1 pt-2">
        <Suspense fallback={null}>
          <LocaleDisclosure params={params} />
        </Suspense>
        <Suspense fallback={<div className="mx-auto mt-10 h-96 max-w-[1320px] animate-pulse rounded-3xl bg-band" />}>
          <Product params={params} />
        </Suspense>
      </main>
      <Suspense fallback={null}>
        <LocaleFooter params={params} />
      </Suspense>
    </>
  );
}

type Params = PageProps<"/[lang]/[niche]/[slug]">["params"];

async function Header({ params }: { params: Params }) {
  const { lang, niche, slug } = await params;
  return <Masthead locale={lang as Locale} current={isNicheSlug(niche) ? niche : undefined} path={`/${niche}/${slug}`} />;
}

async function LocaleDisclosure({ params }: { params: Params }) {
  return <Disclosure locale={(await params).lang as Locale} />;
}

async function LocaleFooter({ params }: { params: Params }) {
  return <Footer locale={(await params).lang as Locale} />;
}

async function Product({ params }: { params: Params }) {
  const { lang, niche: raw, slug } = await params;
  const p = await load(lang, raw, slug);
  if (!p) notFound();
  const locale = lang as Locale;
  const m = getMessages(locale);
  const t = m.product;
  const niche = raw as NicheSlug;
  const c = toComparable(p);
  const price = priceOf(p.priceLabel, c.specs);
  const nicheHref = localePath(locale, `/${niche}`);
  const comparisonHref = `${nicheHref}?tab=${p.tab.slug}`;
  const pageUrl = `${SITE_URL}${localePath(locale, `/${niche}/${p.slug}`)}`;
  const offer = offerOf(p.priceLabel);
  const peers = await prisma.product.findMany({
    where: { tabId: p.tabId, status: "PUBLISHED", id: { not: p.id } },
    orderBy: { title: "asc" },
    take: 6,
    select: { slug: true, title: true },
  });
  const faq = p.faqFresh ? (Faq.safeParse(p.faqJson).data ?? []) : [];

  return (
    <div className="mx-auto max-w-[1320px] px-5 pt-8 pb-20 sm:px-10">
      <JsonLd
        data={breadcrumbs([
          { name: m.nav.home, url: `${SITE_URL}${localePath(locale, "/")}` },
          { name: m.niches[niche].name, url: `${SITE_URL}${nicheHref}` },
          { name: p.tab.name, url: `${SITE_URL}${comparisonHref}` },
          { name: p.title, url: pageUrl },
        ])}
      />
      {/* No ratings or reviews: the site never invents them. */}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: p.title,
          description: p.summary,
          url: pageUrl,
          category: p.tab.name,
          ...(p.imageUrl ? { image: p.imageUrl } : {}),
          ...(offer ? { offers: { "@type": "Offer", ...offer, url: pageUrl } } : {}),
        }}
      />
      {faq.length > 0 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          }}
        />
      )}
      <nav aria-label={m.nav.breadcrumb} className="text-[13.5px] text-ink-soft [&_a]:-my-2.5 [&_a]:inline-block [&_a]:py-2.5">
        <Link href={localePath(locale, "/")} className="no-underline hover:text-brand-deep hover:underline">{m.nav.home}</Link>
        <span aria-hidden className="mx-2">/</span>
        <Link href={nicheHref} className="no-underline hover:text-brand-deep hover:underline">{m.niches[niche].name}</Link>
        <span aria-hidden className="mx-2">/</span>
        <Link href={comparisonHref} className="no-underline hover:text-brand-deep hover:underline">{p.tab.name}</Link>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-14">
        <div className="overflow-hidden rounded-3xl border border-rule bg-surface shadow-lift">
          <ProductImage src={p.imageUrl} title={p.title} className="aspect-[4/3] w-full" />
        </div>

        <div>
          <h1 className="text-[clamp(2.1rem,5vw,3.25rem)] leading-[1.05] font-extrabold tracking-[-0.025em] text-balance">{p.title}</h1>
          <p className="mt-4 max-w-[60ch] text-[17px] leading-relaxed text-ink-soft">{p.summary}</p>
          <p className="mt-2 text-[13px] text-ink-soft">
            <time dateTime={p.updatedAt.toISOString()}>{fmt(t.updated, { date: longDate(locale, p.updatedAt.toISOString()) })}</time>
          </p>

          <dl className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-rule bg-surface p-4 shadow-soft">
              <dt className="text-[12.5px] font-semibold text-ink-soft">{t.price}</dt>
              <dd className="mt-1 text-2xl font-extrabold tabular-nums">{price ?? t.notStated}</dd>
            </div>
            <div className="rounded-2xl border border-rule bg-band p-4">
              <dt className="text-[12.5px] font-semibold text-brand-darker">{m.common.bestFor}</dt>
              <dd className="mt-1 font-semibold">{p.bestFor}</dd>
            </div>
          </dl>

          <div id="offer-cta" className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href={outboundHref(p.id, locale)}
              rel="sponsored nofollow noopener"
              className="group inline-flex items-center gap-2 rounded-full bg-brand-deep px-6 py-3 text-[15px] font-bold text-white no-underline shadow-soft transition-[background-color,transform,box-shadow] duration-300 ease-[var(--ease-out-expo)] hover:-translate-y-0.5 hover:bg-brand-darker hover:shadow-lift"
            >
              {m.common.seeOffer}
              <ExternalLink width={16} height={16} className="transition-transform duration-300 group-hover:translate-x-0.5" />
            </a>
            <Link
              href={comparisonHref}
              className="inline-flex items-center rounded-full border border-rule bg-surface px-6 py-3 text-[15px] font-bold no-underline shadow-soft transition-colors hover:border-brand"
            >
              {fmt(t.compareOther, { tab: p.tab.name })}
            </Link>
          </div>
          {isSampleProduct(p.id) && (
            <p className="mt-4 text-[13px] font-semibold text-brand-darker">{t.sample}</p>
          )}
        </div>
      </div>

      <div className="mt-14 grid gap-10 lg:grid-cols-2">
        <section aria-labelledby="specs">
          <h2 id="specs" className="text-2xl font-extrabold tracking-[-0.02em]">{t.specs}</h2>
          <dl className="mt-4 divide-y divide-rule overflow-hidden rounded-2xl border border-rule bg-surface shadow-soft">
            {c.specOrder.map((label) => {
              const v = c.specs[label];
              return (
                <div key={label} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-4 px-5 py-3 text-[15px]">
                  <dt className="font-semibold text-ink-soft">{label}</dt>
                  <dd className="font-medium">
                    {typeof v === "boolean" ? (
                      <span className="inline-flex items-center gap-2">
                        {v ? <Check width={17} height={17} className="text-brand-deep" /> : <Cross width={16} height={16} className="text-ink-soft" />}
                        {v ? t.included : t.notIncluded}
                      </span>
                    ) : (
                      String(v)
                    )}
                  </dd>
                </div>
              );
            })}
          </dl>
        </section>

        <section aria-labelledby="tradeoffs" className="grid content-start gap-6 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <h2 id="tradeoffs" className="sr-only">{t.strengthsAndTradeoffs}</h2>
          {[
            { title: m.common.strengths, items: c.pros, Icon: Plus, tone: "text-brand-deep" },
            { title: m.common.tradeoffs, items: c.cons, Icon: Minus, tone: "text-ink-soft" },
          ].map(({ title, items, Icon, tone }) => (
            <div key={title} className="glow rounded-2xl border border-rule bg-surface p-5 shadow-soft">
              <h3 className="text-lg font-extrabold">{title}</h3>
              <ul className="mt-3 space-y-2.5">
                {items.map((item) => (
                  <li key={item} className="flex gap-2.5">
                    <Icon width={17} height={17} className={`mt-0.5 shrink-0 ${tone}`} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      </div>

      {peers.length > 0 && (
        <section aria-labelledby="compare-with" className="mt-14 max-w-[860px]">
          <h2 id="compare-with" className="text-2xl font-extrabold tracking-[-0.02em]">{fmt(t.compareWith, { tab: p.tab.name })}</h2>
          <ul className="mt-4 flex flex-wrap gap-3">
            {peers.map((q) => (
              <li key={q.slug}>
                <Link
                  href={localePath(locale, `/${niche}/compare/${pairSlug(p.slug, q.slug)}`)}
                  className="inline-flex items-center rounded-full border border-rule bg-surface px-4 py-2.5 text-[14px] font-semibold no-underline shadow-soft transition-colors hover:border-brand"
                >
                  {fmt(t.versus, { a: p.title, b: q.title })}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4">
            <Link href={localePath(locale, `/${niche}/${p.slug}/alternatives`)} className="text-[15px] font-bold text-brand-deep underline-offset-4 hover:underline">
              {fmt(t.alternatives, { title: p.title })}
            </Link>
          </p>
        </section>
      )}

      {faq.length > 0 && (
        <section aria-labelledby="faq" className="mt-14 max-w-[860px]">
          <h2 id="faq" className="text-2xl font-extrabold tracking-[-0.02em]">{t.faq}</h2>
          {/* <details>: answers stay in the HTML for search engines and FAQPage; readers open only what they need. */}
          <div className="mt-4 divide-y divide-rule overflow-hidden rounded-2xl border border-rule bg-surface shadow-soft">
            {faq.map((f, i) => (
              <details key={f.q} open={i === 0} className="group">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-band [&::-webkit-details-marker]:hidden">
                  <h3 className="text-[16px] font-bold text-ink">{f.q}</h3>
                  <Plus aria-hidden width={18} height={18} className="shrink-0 text-brand-deep transition-transform duration-300 group-open:rotate-45" />
                </summary>
                <p className="px-5 pb-4 text-[15.5px] leading-relaxed text-ink-soft">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      )}
      <StickyOffer watch="offer-cta">
        <div className="flex items-center justify-between gap-4">
          <span className="min-w-0">
            <span className="block truncate text-[13px] font-semibold text-ink-soft">{p.title}</span>
            <span className="block text-lg font-extrabold tabular-nums">{price ?? t.notStated}</span>
          </span>
          <a
            href={outboundHref(p.id, locale)}
            rel="sponsored nofollow noopener"
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-brand-deep px-5 py-2.5 text-[14px] font-bold text-white no-underline shadow-soft"
          >
            {m.common.seeOffer}
            <ExternalLink width={15} height={15} />
          </a>
        </div>
      </StickyOffer>
    </div>
  );
}
