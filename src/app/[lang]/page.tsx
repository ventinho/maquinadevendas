import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, cache } from "react";
import { prisma } from "@/lib/prisma";
import { BRAND, NICHES, SITE_URL, nicheSlug, type NicheSlug } from "@/lib/site";
import { JsonLd } from "@/components/portal/JsonLd";
import { alternates, isLocale, localePath, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { plural } from "@/lib/i18n/format";
import { localizeProducts, localizeTabs } from "@/lib/i18n/content";
import { isSampleProduct, priceOf, toComparable } from "@/lib/catalog";
import { Masthead } from "@/components/portal/Masthead";
import { Footer } from "@/components/portal/Footer";
import { Disclosure } from "@/components/portal/Disclosure";
import { PhotoBand } from "@/components/portal/PhotoBand";
import { Reveal, Spotlight } from "@/components/portal/effects";
import { ArrowRight, Check } from "@/components/portal/icons";
import {
  CountUp,
  NicheShowcase,
  OfferFinder,
  ScrollProgress,
  StickyCta,
  type NicheOption,
  type OfferItem,
} from "@/components/portal/HomeInteractive";

const SLUGS = Object.keys(NICHES) as NicheSlug[];

const loadHome = cache(async (locale: Locale) => {
  const t = getMessages(locale);
  const [englishRows, englishTabs] = await Promise.all([
    prisma.product.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ publishedAt: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }],
      take: 24,
      select: {
        id: true, slug: true, niche: true, title: true, summary: true, bestFor: true, imageUrl: true, priceLabel: true,
        specsJson: true, prosJson: true, consJson: true, tab: { select: { id: true, name: true, slug: true } },
      },
    }),
    prisma.categoryTab.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, slug: true, name: true, niche: true, _count: { select: { products: { where: { status: "PUBLISHED" } } } } },
    }),
  ]);
  const [rows, tabs] = await Promise.all([localizeProducts(locale, englishRows), localizeTabs(locale, englishTabs)]);
  const tabName = new Map(tabs.map((tab) => [tab.id, tab.name]));
  const items: OfferItem[] = rows.map((r) => {
    const c = toComparable(r);
    const slug = nicheSlug(r.niche);
    return {
      id: r.id,
      href: localePath(locale, `/${slug}/${r.slug}`),
      title: r.title,
      summary: r.summary,
      bestFor: r.bestFor,
      imageUrl: r.imageUrl,
      price: priceOf(r.priceLabel, c.specs),
      niche: slug,
      nicheName: t.niches[slug].name,
      tabSlug: r.tab.slug,
      tabName: tabName.get(r.tab.id) ?? r.tab.name,
      pros: c.pros,
      sample: isSampleProduct(r.id),
    };
  });
  const niches: NicheOption[] = SLUGS.map((slug) => ({
    slug,
    name: t.niches[slug].name,
    href: localePath(locale, `/${slug}`),
    items: items.filter((i) => i.niche === slug),
  }));
  const live = tabs.filter((t) => t._count.products > 0);
  return {
    items,
    niches,
    tabs: live,
    total: live.reduce((n, t) => n + t._count.products, 0),
  };
});

// Blocking on purpose: the locale comes from params outside <Suspense>; all six locales are prerendered.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getMessages(lang);
  return {
    title: { absolute: `${BRAND} — ${t.meta.homeOgTitle}` },
    alternates: alternates(lang, "/"),
    openGraph: { url: localePath(lang, "/"), title: t.meta.homeOgTitle, description: t.meta.siteDescription, images: [{ url: "/og.png", width: 1200, height: 630, alt: BRAND }] },
  };
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  const locale = lang as Locale; // validated by the [lang] layout
  const t = getMessages(locale);
  const headline = [
    ...t.home.headlineStart.split(" ").map((w) => ({ w, accent: false })),
    ...t.home.headlineAccent.split(" ").map((w) => ({ w, accent: true })),
  ];
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "Organization", "@id": `${SITE_URL}/#org`, name: BRAND, url: `${SITE_URL}/`, logo: `${SITE_URL}/icon-512.png` },
            {
              "@type": "WebSite",
              "@id": `${SITE_URL}/#site`,
              name: BRAND,
              url: `${SITE_URL}${localePath(locale, "/")}`,
              description: t.meta.siteDescription,
              inLanguage: locale === "pt-br" ? "pt-BR" : locale,
              publisher: { "@id": `${SITE_URL}/#org` },
            },
          ],
        }}
      />
      <ScrollProgress />
      <Masthead locale={locale} />
      <main className="flex-1">
        <div className="pt-4">
          <Disclosure locale={locale} />
        </div>

        <Spotlight className="border-b border-rule">
          <div className="mx-auto grid max-w-[1320px] items-center gap-12 px-5 pt-12 pb-16 sm:px-10 md:pt-16 md:pb-24 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <h1 className="rise max-w-[14ch] text-[clamp(2.7rem,6.4vw,5rem)] leading-[1.02] font-extrabold tracking-[-0.035em] text-balance">
                {headline.map(({ w, accent }, i) => (
                  <span key={i} style={{ "--i": i } as React.CSSProperties} className={`mr-[0.24em] ${accent ? "text-brand-deep" : ""}`}>
                    {w}
                  </span>
                ))}
              </h1>
              <p className="mt-6 max-w-[54ch] text-[18px] leading-relaxed text-ink-soft">{t.home.intro}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#offers"
                  className="group inline-flex items-center gap-2 rounded-full bg-brand-deep px-7 py-3.5 text-[16px] font-bold text-white no-underline shadow-soft transition-[background-color,transform,box-shadow] duration-300 ease-[var(--ease-out-expo)] hover:-translate-y-0.5 hover:bg-brand-darker hover:shadow-lift"
                >
                  {t.home.browseOffers}
                  <ArrowRight width={18} height={18} className="transition-transform duration-300 group-hover:translate-x-1" />
                </a>
                <Link
                  href={localePath(locale, `/${SLUGS[0]}`)}
                  className="inline-flex items-center rounded-full border border-rule bg-surface px-7 py-3.5 text-[16px] font-bold text-ink no-underline shadow-soft transition-colors duration-300 hover:border-brand"
                >
                  {t.home.compareFirst}
                </Link>
              </div>
              <Suspense fallback={<div className="mt-10 h-14" />}>
                <HeroStats locale={locale} />
              </Suspense>
            </div>
            <Suspense fallback={<div className="h-[520px] w-full max-w-[540px] animate-pulse justify-self-end rounded-3xl bg-band" />}>
              <Showcase locale={locale} />
            </Suspense>
          </div>
        </Spotlight>

        <PhotoBand locale={locale} />

        <section id="offers" aria-labelledby="offers-title" className="mx-auto max-w-[1320px] scroll-mt-20 px-5 pt-16 sm:px-10 md:pt-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="offers-title" className="max-w-[20ch] text-[clamp(1.9rem,3.8vw,2.9rem)] leading-[1.05] font-extrabold tracking-[-0.03em] text-balance">
              {t.home.offersTitle}
            </h2>
            <p className="max-w-[40ch] text-[14px] text-ink-soft">{t.home.offersNote}</p>
          </div>
          <Suspense fallback={<div className="mt-8 h-96 animate-pulse rounded-3xl bg-band" />}>
            <Offers locale={locale} />
          </Suspense>
        </section>

        <section aria-labelledby="browse" className="mx-auto max-w-[1320px] px-5 py-16 sm:px-10 md:py-24">
          <h2 id="browse" className="max-w-[22ch] text-[clamp(1.9rem,3.8vw,2.9rem)] leading-[1.05] font-extrabold tracking-[-0.03em] text-balance">
            {t.home.browseTitle}
          </h2>
          <Suspense fallback={<div className="mt-8 h-64 animate-pulse rounded-3xl bg-band" />}>
            <Sections locale={locale} />
          </Suspense>
        </section>

        <section aria-labelledby="method" className="bg-brand-darker text-white">
          <div className="mx-auto grid max-w-[1320px] gap-10 px-5 py-16 sm:px-10 md:grid-cols-[1fr_1.4fr] md:py-24">
            <Reveal>
              <h2 id="method" className="max-w-[16ch] text-[clamp(1.9rem,3.8vw,2.9rem)] leading-[1.05] font-extrabold tracking-[-0.03em] text-balance">
                {t.home.methodTitle}
              </h2>
              <p className="mt-4 max-w-[44ch] text-white/80">{t.home.methodIntro}</p>
            </Reveal>
            <ul className="divide-y divide-white/20 border-y border-white/20">
              {t.home.method.map(({ title, text }, i) => (
                <li key={title}>
                  <Reveal delay={i * 80} className="flex gap-4 py-6">
                    <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-lilac text-brand-darker">
                      <Check width={18} height={18} />
                    </span>
                    <span>
                      <span className="block text-lg font-bold">{title}</span>
                      <span className="mt-1 block max-w-[60ch] text-white/80">{text}</span>
                    </span>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="faq" className="mx-auto grid max-w-[1320px] gap-10 px-5 py-16 sm:px-10 md:grid-cols-[1fr_1.6fr] md:py-24">
          <h2 id="faq" className="max-w-[12ch] text-[clamp(1.9rem,3.8vw,2.9rem)] leading-[1.05] font-extrabold tracking-[-0.03em] text-balance">
            {t.home.faqTitle}
          </h2>
          <div className="divide-y divide-rule border-y border-rule">
            {t.home.faq.map(({ q, a }) => (
              <details key={q} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-md py-5 text-[17px] font-bold [&::-webkit-details-marker]:hidden">
                  {q}
                  <span aria-hidden className="relative size-5 shrink-0 text-brand-deep">
                    <span className="absolute top-1/2 left-0 h-0.5 w-full -translate-y-1/2 rounded bg-current" />
                    <span className="absolute top-1/2 left-0 h-0.5 w-full -translate-y-1/2 rotate-90 rounded bg-current transition-transform duration-300 ease-[var(--ease-out-expo)] group-open:rotate-0" />
                  </span>
                </summary>
                <p className="-mt-2 max-w-[62ch] pb-5 text-ink-soft">{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section aria-labelledby="cta" className="px-5 pb-16 sm:px-10 md:pb-24">
          <div className="mx-auto max-w-[1320px] rounded-3xl bg-brand-deep px-6 py-12 text-white sm:px-14 md:py-16">
            <h2 id="cta" className="max-w-[20ch] text-[clamp(1.9rem,3.8vw,2.9rem)] leading-[1.05] font-extrabold tracking-[-0.03em] text-balance">
              {t.home.ctaTitle}
            </h2>
            <p className="mt-4 max-w-[52ch] text-white/85">{t.home.ctaText}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              {SLUGS.map((slug, i) => (
                <Link
                  key={slug}
                  href={localePath(locale, `/${slug}`)}
                  className={`group inline-flex items-center gap-2 rounded-full px-6 py-3 text-[15px] font-bold no-underline transition-[background-color,transform] duration-300 ease-[var(--ease-out-expo)] hover:-translate-y-0.5 ${
                    i === 0 ? "bg-white text-brand-darker hover:bg-band" : "border border-white/50 text-white hover:bg-white/10"
                  }`}
                >
                  {t.niches[slug].name}
                  <ArrowRight width={17} height={17} className="transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer locale={locale} />
      <StickyCta label={t.homeUi.browseOffers} />
    </>
  );
}


async function HeroStats({ locale }: { locale: Locale }) {
  const { total, tabs } = await loadHome(locale);
  const t = getMessages(locale).home.stats;
  if (total === 0) return null;
  return (
    <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4 border-t border-rule pt-6">
      {[
        [t.products, total],
        [t.categories, tabs.length],
        [t.niches, SLUGS.length],
      ].map(([label, n]) => (
        <div key={label} className="flex flex-col">
          <dt className="text-[13px] font-semibold text-ink-soft">{label}</dt>
          <dd className="-order-1 text-3xl font-extrabold tracking-[-0.02em] text-brand-darker tabular-nums">
            <CountUp value={n as number} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

async function Showcase({ locale }: { locale: Locale }) {
  const { niches } = await loadHome(locale);
  // Only niches with products: an empty panel says nothing, and four tabs crowd the switcher.
  const shown = niches.filter((n) => n.items.length > 0);
  return <NicheShowcase niches={shown.length ? shown : niches} t={getMessages(locale).homeUi} />;
}

async function Offers({ locale }: { locale: Locale }) {
  const { items } = await loadHome(locale);
  const t = getMessages(locale);
  if (items.length === 0) return <p className="mt-6 text-ink-soft">{t.home.noOffers}</p>;
  return (
    <>
      {items.some((i) => i.sample) && (
        <p className="mt-4 text-[13px] font-semibold text-brand-darker">{t.home.sampleData}</p>
      )}
      <OfferFinder items={items} t={t.homeUi} />
    </>
  );
}

async function Sections({ locale }: { locale: Locale }) {
  const { tabs } = await loadHome(locale);
  const t = getMessages(locale);
  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-2">
      {SLUGS.map((slug, i) => {
        const list = tabs.filter((tab) => tab.niche === NICHES[slug].niche);
        const total = list.reduce((n, tab) => n + tab._count.products, 0);
        return (
          <Reveal key={slug} delay={i * 120}>
            <article className="group flex h-full flex-col rounded-3xl border border-rule bg-surface p-7 shadow-soft transition-[box-shadow,transform] duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:shadow-lift sm:p-9">
              <h3 className="text-2xl font-extrabold tracking-[-0.02em]">
                <Link href={localePath(locale, `/${slug}`)} className="no-underline hover:text-brand-deep">
                  {t.niches[slug].name}
                </Link>
              </h3>
              <p className="mt-3 max-w-[56ch] text-ink-soft">{t.niches[slug].scope}</p>
              {list.length > 0 ? (
                <>
                  <p className="mt-6 text-[13px] font-semibold text-ink-soft">
                    <CountUp value={total} /> {plural(locale, total, t.common.product)} · <CountUp value={list.length} />{" "}
                    {plural(locale, list.length, t.common.category)}
                  </p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {list.map((tab) => (
                      <li key={tab.slug}>
                        <Link
                          href={localePath(locale, `/${slug}?tab=${tab.slug}`)}
                          className="inline-flex items-center gap-2 rounded-full border border-rule bg-paper px-3.5 py-2.5 text-sm font-semibold no-underline transition-colors duration-200 hover:border-brand hover:bg-brand-soft hover:text-brand-darker"
                        >
                          {tab.name}
                          <span className="text-xs text-ink-soft tabular-nums">{tab._count.products}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="mt-6 text-sm text-ink-soft">{t.home.comingSoon}</p>
              )}
              <Link
                href={localePath(locale, `/${slug}`)}
                className="mt-8 inline-flex min-h-11 items-center gap-2 self-start font-bold text-brand-deep no-underline hover:underline"
              >
                {t.home.openComparisons} <ArrowRight width={17} height={17} className="transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </article>
          </Reveal>
        );
      })}
    </div>
  );
}
