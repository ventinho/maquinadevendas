import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, cache } from "react";
import { prisma } from "@/lib/prisma";
import { isSampleProduct, priceOf, toComparable } from "@/lib/catalog";
import { NICHES, SITE_URL, isNicheSlug, type NicheSlug } from "@/lib/site";
import { JsonLd, breadcrumbs } from "@/components/portal/JsonLd";
import { Masthead } from "@/components/portal/Masthead";
import { Disclosure } from "@/components/portal/Disclosure";
import { Footer } from "@/components/portal/Footer";
import { ProductImage } from "@/components/portal/ProductImage";
import { Check, Cross, ExternalLink, Minus, Plus } from "@/components/portal/icons";

// Shared by generateMetadata and the page within one request. Unknown slugs already got a 404 from src/proxy.ts;
// notFound() below only covers a product unpublished between the proxy check and the render.
const load = cache(async (niche: string, slug: string) => {
  if (!isNicheSlug(niche)) return null;
  return prisma.product.findFirst({
    where: { niche: NICHES[niche].niche, slug, status: "PUBLISHED" },
    include: { tab: { select: { slug: true, name: true } } },
  });
});

export async function generateMetadata({ params }: PageProps<"/[niche]/[slug]">): Promise<Metadata> {
  const { niche, slug } = await params;
  const p = await load(niche, slug);
  if (!p) return {};
  const url = `/${niche}/${slug}`;
  const title = `${p.title}: price, specs and trade-offs`;
  return {
    title,
    description: p.summary,
    alternates: { canonical: url },
    openGraph: { type: "article", url, title, description: p.summary, ...(p.imageUrl ? { images: [{ url: p.imageUrl, alt: p.title }] } : {}) },
  };
}

// Slugs are only known at request time: params are read inside Suspense so the shell still prerenders.
export default function ProductPage({ params }: PageProps<"/[niche]/[slug]">) {
  return (
    <>
      <Suspense fallback={<Masthead />}>
        <Header params={params} />
      </Suspense>
      <main className="flex-1 pt-2">
        <Disclosure />
        <Suspense fallback={<div className="mx-auto mt-10 h-96 max-w-[1320px] animate-pulse rounded-3xl bg-band" />}>
          <Product params={params} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

async function Header({ params }: { params: PageProps<"/[niche]/[slug]">["params"] }) {
  const { niche } = await params;
  return <Masthead current={isNicheSlug(niche) ? niche : undefined} />;
}

async function Product({ params }: { params: PageProps<"/[niche]/[slug]">["params"] }) {
  const { niche: raw, slug } = await params;
  const p = await load(raw, slug);
  if (!p) notFound();
  const niche = raw as NicheSlug;
  const c = toComparable(p);
  const price = priceOf(p.priceLabel, c.specs);
  const comparisonHref = `/${niche}?tab=${p.tab.slug}`;

  return (
    <div className="mx-auto max-w-[1320px] px-5 pt-8 pb-20 sm:px-10">
      <JsonLd
        data={breadcrumbs([
          { name: "Home", url: SITE_URL },
          { name: NICHES[niche].name, url: `${SITE_URL}/${niche}` },
          { name: p.tab.name, url: `${SITE_URL}${comparisonHref}` },
          { name: p.title, url: `${SITE_URL}/${niche}/${p.slug}` },
        ])}
      />
      <nav aria-label="Breadcrumb" className="text-[13.5px] text-ink-soft">
        <Link href="/" className="no-underline hover:text-brand-deep hover:underline">Home</Link>
        <span aria-hidden className="mx-2">/</span>
        <Link href={`/${niche}`} className="no-underline hover:text-brand-deep hover:underline">{NICHES[niche].name}</Link>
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

          <dl className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-rule bg-surface p-4 shadow-soft">
              <dt className="text-[12.5px] font-semibold text-ink-soft">Price</dt>
              <dd className="mt-1 text-2xl font-extrabold tabular-nums">{price ?? "Not stated"}</dd>
            </div>
            <div className="rounded-2xl border border-rule bg-band p-4">
              <dt className="text-[12.5px] font-semibold text-brand-darker">Best for</dt>
              <dd className="mt-1 font-semibold">{p.bestFor}</dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href={`/api/outbound/${p.id}`}
              rel="sponsored nofollow noopener"
              className="group inline-flex items-center gap-2 rounded-full bg-brand-deep px-6 py-3 text-[15px] font-bold text-white no-underline shadow-soft transition-[background-color,transform,box-shadow] duration-300 ease-[var(--ease-out-expo)] hover:-translate-y-0.5 hover:bg-brand-darker hover:shadow-lift"
            >
              See offer
              <ExternalLink width={16} height={16} className="transition-transform duration-300 group-hover:translate-x-0.5" />
            </a>
            <Link
              href={comparisonHref}
              className="inline-flex items-center rounded-full border border-rule bg-surface px-6 py-3 text-[15px] font-bold no-underline shadow-soft transition-colors hover:border-brand"
            >
              Compare with other {p.tab.name.toLowerCase()} options
            </Link>
          </div>
          {isSampleProduct(p.id) && (
            <p className="mt-4 text-[13px] font-semibold text-brand-darker">Sample data: this product, its price and specs are fictional.</p>
          )}
        </div>
      </div>

      <div className="mt-14 grid gap-10 lg:grid-cols-2">
        <section aria-labelledby="specs">
          <h2 id="specs" className="text-2xl font-extrabold tracking-[-0.02em]">Specifications</h2>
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
                        {v ? "Included" : "Not included"}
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
          <h2 id="tradeoffs" className="sr-only">Strengths and trade-offs</h2>
          {[
            { title: "Strengths", items: c.pros, Icon: Plus, tone: "text-brand-deep" },
            { title: "Trade-offs", items: c.cons, Icon: Minus, tone: "text-ink-soft" },
          ].map(({ title, items, Icon, tone }) => (
            <div key={title} className="rounded-2xl border border-rule bg-surface p-5 shadow-soft">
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
    </div>
  );
}
