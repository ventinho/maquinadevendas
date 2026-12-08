import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { isSampleProduct, scopeLine, specKeys, toComparable } from "@/lib/catalog";
import { NICHES, SITE_URL, isNicheSlug, type NicheSlug } from "@/lib/site";
import { alternates, isLocale, localePath, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { fmt, joinList, plural } from "@/lib/i18n/format";
import { localizeProducts, localizeTabs } from "@/lib/i18n/content";
import { JsonLd, breadcrumbs } from "@/components/portal/JsonLd";
import { Masthead } from "@/components/portal/Masthead";
import { Disclosure } from "@/components/portal/Disclosure";
import { TabsNav } from "@/components/portal/TabsNav";
import { ComparisonTable } from "@/components/portal/ComparisonTable";
import { Footer } from "@/components/portal/Footer";

// Blocking on purpose: params are awaited outside <Suspense> so an unknown niche gets a real 404 status.
export const instant = false;

export function generateStaticParams() {
  return Object.keys(NICHES).map((niche) => ({ niche }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/[niche]">): Promise<Metadata> {
  const { lang, niche } = await params;
  if (!isLocale(lang) || !isNicheSlug(niche)) return {};
  const n = getMessages(lang).niches[niche];
  return {
    title: n.title,
    description: n.scope,
    alternates: alternates(lang, `/${niche}`),
    openGraph: { url: localePath(lang, `/${niche}`), title: n.title, description: n.scope },
  };
}

export default async function NichePage({ params, searchParams }: PageProps<"/[lang]/[niche]">) {
  const { lang, niche } = await params;
  if (!isLocale(lang) || !isNicheSlug(niche)) notFound();

  return (
    <>
      <Masthead locale={lang} current={niche} path={`/${niche}`} />
      <main className="flex-1 pt-2">
        <Disclosure locale={lang} />
        <Suspense fallback={<CatalogSkeleton label={getMessages(lang).niche.loading} />}>
          <Catalog locale={lang} slug={niche} searchParams={searchParams} />
        </Suspense>
      </main>
      <Footer locale={lang} />
    </>
  );
}

async function Catalog({ locale, slug, searchParams }: { locale: Locale; slug: NicheSlug; searchParams: PageProps<"/[lang]/[niche]">["searchParams"] }) {
  const { niche } = NICHES[slug];
  const m = getMessages(locale);
  const t = m.niche;
  const base = localePath(locale, `/${slug}`);
  const { tab: requested } = await searchParams;

  const tabs = (
    await localizeTabs(locale, await prisma.categoryTab.findMany({
      where: { niche },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, slug: true, name: true, _count: { select: { products: { where: { status: "PUBLISHED" } } } } },
    }))
  )
    .map((t) => ({ id: t.id, slug: t.slug, name: t.name, count: t._count.products }))
    .filter((t) => t.count > 0);

  if (tabs.length === 0) {
    return (
      <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-10">
        <h1 className="text-[clamp(2rem,5vw,3rem)] leading-tight font-extrabold tracking-[-0.02em]">{m.niches[slug].title}</h1>
        <p className="mt-4 max-w-[62ch] text-ink-soft">{t.empty}</p>
      </div>
    );
  }

  const active = tabs.find((t) => t.slug === requested) ?? tabs[0];
  const products = (
    await localizeProducts(
      locale,
      await prisma.product.findMany({
        where: { tabId: active.id, status: "PUBLISHED" },
        orderBy: { title: "asc" },
        select: { id: true, slug: true, title: true, summary: true, bestFor: true, priceLabel: true, imageUrl: true, specsJson: true, prosJson: true, consJson: true },
      }),
    )
  ).map((p) => ({ ...toComparable(p), imageUrl: p.imageUrl, href: localePath(locale, `/${slug}/${p.slug}`) }));

  const pageUrl = `${SITE_URL}${base}?tab=${active.slug}`;
  const heading = fmt(t.compared, { tab: active.name });
  const scope = scopeLine(products.length, specKeys(products), {
    none: t.scopeNone,
    few: t.scopeFew,
    many: t.scopeMany,
    noun: (n) => plural(locale, n, m.common.product),
    join: (xs) => joinList(locale, xs),
    lower: locale !== "de",
  });
  return (
    <>
      <JsonLd
        data={breadcrumbs([
          { name: m.nav.home, url: `${SITE_URL}${localePath(locale, "/")}` },
          { name: m.niches[slug].name, url: `${SITE_URL}${base}` },
          { name: active.name, url: pageUrl },
        ])}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: heading,
          url: pageUrl,
          itemListOrder: "https://schema.org/ItemListOrderAscending",
          itemListElement: products.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.title, url: `${SITE_URL}${p.href}` })),
        }}
      />
      <div className="mx-auto max-w-[1320px] px-5 pt-8 pb-6 sm:px-10">
        <nav aria-label={m.nav.breadcrumb} className="text-[13.5px] text-ink-soft [&_a]:-my-2.5 [&_a]:inline-block [&_a]:py-2.5">
          <Link href={localePath(locale, "/")} className="no-underline hover:text-brand-deep hover:underline">{m.nav.home}</Link>
          <span aria-hidden className="mx-2">/</span>
          <span>{m.niches[slug].name}</span>
        </nav>
        <h1 className="mt-1 text-[clamp(2.1rem,5vw,3.25rem)] leading-[1.05] font-extrabold tracking-[-0.025em] text-balance">
          {heading}
        </h1>
        <p className="mt-3 max-w-[68ch] text-[16px] text-ink-soft">{scope}</p>
      </div>
      <TabsNav base={base} tabs={tabs} active={active.slug} label={t.categories} />
      <div className="mx-auto max-w-[1320px] px-5 pt-6 pb-20 sm:px-10">
        <p className="mb-4 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-ink-soft">
          <span>{t.alphabetical}</span>
          {products.some((p) => isSampleProduct(p.id)) && (
            <strong className="font-semibold text-brand-darker">{t.sampleData}</strong>
          )}
        </p>
        {products.length > 1 && (
          <p className="mb-3 text-[13px] text-ink-soft md:hidden">
            {fmt(t.scrollHint, { count: products.length })}
          </p>
        )}
        <ComparisonTable locale={locale} caption={fmt(t.caption, { tab: active.name })} products={products} />
      </div>
    </>
  );
}

function CatalogSkeleton({ label }: { label: string }) {
  return (
    <div aria-busy="true" aria-label={label} className="mx-auto max-w-[1320px] px-5 pt-10 sm:px-10">
      <div className="h-10 w-72 animate-pulse rounded-lg bg-band" />
      <div className="mt-4 h-4 w-96 max-w-full animate-pulse rounded bg-band" />
      <div className="mt-8 h-14 animate-pulse rounded-2xl bg-band" />
      <div className="mt-6 space-y-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-10 animate-pulse rounded-lg bg-band" />
        ))}
      </div>
    </div>
  );
}
