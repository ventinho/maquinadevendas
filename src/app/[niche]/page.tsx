import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { isSampleProduct, scopeLine, specKeys, toComparable } from "@/lib/catalog";
import { NICHES, isNicheSlug, type NicheSlug } from "@/lib/site";
import { Masthead } from "@/components/portal/Masthead";
import { Disclosure } from "@/components/portal/Disclosure";
import { TabsNav } from "@/components/portal/TabsNav";
import { ComparisonTable } from "@/components/portal/ComparisonTable";

export function generateStaticParams() {
  return Object.keys(NICHES).map((niche) => ({ niche }));
}

export async function generateMetadata({ params }: PageProps<"/[niche]">): Promise<Metadata> {
  const { niche } = await params;
  if (!isNicheSlug(niche)) return {};
  return { title: NICHES[niche].title, description: NICHES[niche].scope };
}

export default async function NichePage({ params, searchParams }: PageProps<"/[niche]">) {
  const { niche } = await params;
  if (!isNicheSlug(niche)) notFound();

  return (
    <>
      <Masthead current={niche} />
      <Disclosure />
      <main className="flex-1">
        <Suspense fallback={<CatalogSkeleton />}>
          <Catalog slug={niche} searchParams={searchParams} />
        </Suspense>
      </main>
    </>
  );
}

async function Catalog({ slug, searchParams }: { slug: NicheSlug; searchParams: PageProps<"/[niche]">["searchParams"] }) {
  const { niche } = NICHES[slug];
  const { tab: requested } = await searchParams;

  const tabs = (
    await prisma.categoryTab.findMany({
      where: { niche },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, slug: true, name: true, _count: { select: { products: { where: { status: "PUBLISHED" } } } } },
    })
  )
    .map((t) => ({ id: t.id, slug: t.slug, name: t.name, count: t._count.products }))
    .filter((t) => t.count > 0);

  if (tabs.length === 0) {
    return (
      <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-12">
        <h1 className="text-[44px] leading-none font-extrabold uppercase [font-stretch:78%]">{NICHES[slug].title}</h1>
        <p className="mt-4 max-w-[62ch] text-ink-soft">
          No comparisons are published in this section yet. New categories appear here as soon as they are reviewed.
        </p>
      </div>
    );
  }

  const active = tabs.find((t) => t.slug === requested) ?? tabs[0];
  const products = (
    await prisma.product.findMany({
      where: { tabId: active.id, status: "PUBLISHED" },
      orderBy: { title: "asc" },
      select: { id: true, title: true, summary: true, bestFor: true, specsJson: true, prosJson: true, consJson: true },
    })
  ).map(toComparable);

  return (
    <>
      <TabsNav base={`/${slug}`} tabs={tabs} active={active.slug} />
      <div className="mx-auto max-w-[1440px] px-5 pt-6 pb-16 sm:px-12">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <div>
            <h1 className="text-[clamp(2.25rem,5vw,2.75rem)] leading-none font-extrabold text-balance uppercase [font-stretch:78%]">
              {active.name}
            </h1>
            <p className="mt-3 max-w-[70ch] text-[15px]">{scopeLine(products.length, specKeys(products))}</p>
          </div>
          <p className="text-[13px] text-ink-soft sm:text-right">
            Listed alphabetically · Order is not paid for
            {products.some((p) => isSampleProduct(p.id)) && (
              <strong className="block font-semibold text-ink">Sample data: products, prices and specs are fictional</strong>
            )}
          </p>
        </div>
        {products.length > 1 && (
          <p className="mb-2 text-[13px] text-ink-soft md:hidden">
            Scroll sideways to compare all {products.length} products.
          </p>
        )}
        <ComparisonTable caption={`${active.name}: products compared`} products={products} />
      </div>
    </>
  );
}

function CatalogSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading comparison" className="mx-auto max-w-[1440px] px-5 pt-14 sm:px-12">
      <div className="h-10 w-72 bg-band" />
      <div className="mt-4 h-4 w-96 max-w-full bg-band" />
      <div className="mt-10 space-y-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-8 bg-band" />
        ))}
      </div>
    </div>
  );
}
