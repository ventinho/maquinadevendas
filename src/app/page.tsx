import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, cache } from "react";
import { prisma } from "@/lib/prisma";
import { NICHES, nicheSlug, type NicheSlug } from "@/lib/site";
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

const HEADLINE = "Find the right product, side by side".split(" ");
const SLUGS = Object.keys(NICHES) as NicheSlug[];

const loadHome = cache(async () => {
  const [rows, tabs] = await Promise.all([
    prisma.product.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ publishedAt: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }],
      take: 24,
      select: {
        id: true, slug: true, niche: true, title: true, summary: true, bestFor: true, imageUrl: true, priceLabel: true,
        specsJson: true, prosJson: true, consJson: true, tab: { select: { name: true, slug: true } },
      },
    }),
    prisma.categoryTab.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { slug: true, name: true, niche: true, _count: { select: { products: { where: { status: "PUBLISHED" } } } } },
    }),
  ]);
  const items: OfferItem[] = rows.map((r) => {
    const c = toComparable(r);
    const slug = nicheSlug(r.niche);
    return {
      id: r.id,
      href: `/${slug}/${r.slug}`,
      title: r.title,
      summary: r.summary,
      bestFor: r.bestFor,
      imageUrl: r.imageUrl,
      price: priceOf(r.priceLabel, c.specs),
      niche: slug,
      nicheName: NICHES[slug].name,
      tabSlug: r.tab.slug,
      tabName: r.tab.name,
      pros: c.pros,
      sample: isSampleProduct(r.id),
    };
  });
  const niches: NicheOption[] = SLUGS.map((slug) => ({ slug, name: NICHES[slug].name, items: items.filter((i) => i.niche === slug) }));
  const live = tabs.filter((t) => t._count.products > 0);
  return {
    items,
    niches,
    tabs: live,
    total: live.reduce((n, t) => n + t._count.products, 0),
  };
});

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { url: "/", title: "Side-by-side product comparisons", description: "Objective, side-by-side comparisons of business software and wellness products." },
};

export default function Home() {
  return (
    <>
      <ScrollProgress />
      <Masthead />
      <main className="flex-1">
        <div className="pt-4">
          <Disclosure />
        </div>

        <Spotlight className="border-b border-rule">
          <div className="mx-auto grid max-w-[1320px] items-center gap-12 px-5 pt-12 pb-16 sm:px-10 md:pt-16 md:pb-24 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <h1 className="rise max-w-[14ch] text-[clamp(2.7rem,6.4vw,5rem)] leading-[1.02] font-extrabold tracking-[-0.035em] text-balance">
                {HEADLINE.map((w, i) => (
                  <span key={i} style={{ "--i": i } as React.CSSProperties} className={`mr-[0.24em] ${i >= 4 ? "text-brand-deep" : ""}`}>
                    {w}
                  </span>
                ))}
              </h1>
              <p className="mt-6 max-w-[54ch] text-[18px] leading-relaxed text-ink-soft">
                One clear table per category: the same facts for every product, the main trade-off stated plainly, and a direct
                link to the offer. No scores, and commissions never change the order.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#offers"
                  className="group inline-flex items-center gap-2 rounded-full bg-brand-deep px-7 py-3.5 text-[16px] font-bold text-white no-underline shadow-soft transition-[background-color,transform,box-shadow] duration-300 ease-[var(--ease-out-expo)] hover:-translate-y-0.5 hover:bg-brand-darker hover:shadow-lift"
                >
                  Browse current offers
                  <ArrowRight width={18} height={18} className="transition-transform duration-300 group-hover:translate-x-1" />
                </a>
                <Link
                  href={`/${SLUGS[0]}`}
                  className="inline-flex items-center rounded-full border border-rule bg-surface px-7 py-3.5 text-[16px] font-bold text-ink no-underline shadow-soft transition-colors duration-300 hover:border-brand"
                >
                  Compare {NICHES[SLUGS[0]].name.toLowerCase()}
                </Link>
              </div>
              <Suspense fallback={<div className="mt-10 h-14" />}>
                <HeroStats />
              </Suspense>
            </div>
            <Suspense fallback={<div className="h-[520px] w-full max-w-[540px] animate-pulse justify-self-end rounded-3xl bg-band" />}>
              <Showcase />
            </Suspense>
          </div>
        </Spotlight>

        <PhotoBand />

        <section id="offers" aria-labelledby="offers-title" className="mx-auto max-w-[1320px] scroll-mt-20 px-5 pt-16 sm:px-10 md:pt-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="offers-title" className="max-w-[20ch] text-[clamp(1.9rem,3.8vw,2.9rem)] leading-[1.05] font-extrabold tracking-[-0.03em] text-balance">
              Current offers, newest first
            </h2>
            <p className="max-w-[40ch] text-[14px] text-ink-soft">
              Offer links are affiliate links. Prices come from the vendor listing when the entry was written and can change.
            </p>
          </div>
          <Suspense fallback={<div className="mt-8 h-96 animate-pulse rounded-3xl bg-band" />}>
            <Offers />
          </Suspense>
        </section>

        <section aria-labelledby="browse" className="mx-auto max-w-[1320px] px-5 py-16 sm:px-10 md:py-24">
          <h2 id="browse" className="max-w-[22ch] text-[clamp(1.9rem,3.8vw,2.9rem)] leading-[1.05] font-extrabold tracking-[-0.03em] text-balance">
            Or start from a category table
          </h2>
          <Suspense fallback={<div className="mt-8 h-64 animate-pulse rounded-3xl bg-band" />}>
            <Sections />
          </Suspense>
        </section>

        <section aria-labelledby="method" className="bg-brand-darker text-white">
          <div className="mx-auto grid max-w-[1320px] gap-10 px-5 py-16 sm:px-10 md:grid-cols-[1fr_1.4fr] md:py-24">
            <Reveal>
              <h2 id="method" className="max-w-[16ch] text-[clamp(1.9rem,3.8vw,2.9rem)] leading-[1.05] font-extrabold tracking-[-0.03em] text-balance">
                How every comparison is built
              </h2>
              <p className="mt-4 max-w-[44ch] text-white/80">
                The same rules apply to every category, so a table can be trusted at a glance and offers can be checked against it.
              </p>
            </Reveal>
            <ul className="divide-y divide-white/20 border-y border-white/20">
              {[
                ["Same facts, every product", "Each row is one fact, filled in from published specifications for every product in the table."],
                ["Trade-offs stated plainly", "Every product lists what it does well and what it gives up, so the right choice depends on the reader's needs."],
                ["Order is never sold", "Category tables are alphabetical and the offers list is newest first. Affiliate commissions never change what is shown or where."],
                ["Offers are marked", "Every offer link is tagged as sponsored and is preceded by the affiliate disclosure on the page."],
              ].map(([title, text], i) => (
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
            Questions about how this works
          </h2>
          <div className="divide-y divide-rule border-y border-rule">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-md text-[17px] font-bold [&::-webkit-details-marker]:hidden">
                  {q}
                  <span aria-hidden className="relative size-5 shrink-0 text-brand-deep">
                    <span className="absolute top-1/2 left-0 h-0.5 w-full -translate-y-1/2 rounded bg-current" />
                    <span className="absolute top-1/2 left-0 h-0.5 w-full -translate-y-1/2 rotate-90 rounded bg-current transition-transform duration-300 ease-[var(--ease-out-expo)] group-open:rotate-0" />
                  </span>
                </summary>
                <p className="mt-3 max-w-[62ch] text-ink-soft">{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section aria-labelledby="cta" className="px-5 pb-16 sm:px-10 md:pb-24">
          <div className="mx-auto max-w-[1320px] rounded-3xl bg-brand-deep px-6 py-12 text-white sm:px-14 md:py-16">
            <h2 id="cta" className="max-w-[20ch] text-[clamp(1.9rem,3.8vw,2.9rem)] leading-[1.05] font-extrabold tracking-[-0.03em] text-balance">
              Narrow the shortlist, then go to the offer.
            </h2>
            <p className="mt-4 max-w-[52ch] text-white/85">Pick a category and read one table from top to bottom.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              {SLUGS.map((slug, i) => (
                <Link
                  key={slug}
                  href={`/${slug}`}
                  className={`group inline-flex items-center gap-2 rounded-full px-6 py-3 text-[15px] font-bold no-underline transition-[background-color,transform] duration-300 ease-[var(--ease-out-expo)] hover:-translate-y-0.5 ${
                    i === 0 ? "bg-white text-brand-darker hover:bg-band" : "border border-white/50 text-white hover:bg-white/10"
                  }`}
                >
                  {NICHES[slug].name}
                  <ArrowRight width={17} height={17} className="transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <StickyCta />
    </>
  );
}

const FAQ: [string, string][] = [
  ["How does this site earn money?", "Offer links are affiliate links. A commission may be paid when a purchase is made through one. Commissions never change which products are listed, their order, or the facts shown."],
  ["How are products chosen and described?", "Entries are compiled from vendor specifications and pricing pages. Each entry lists its specifications, strengths, trade-offs and who it suits, and every product in a category sits in one table so the facts line up."],
  ["Are prices current?", "Prices are those shown by the vendor when the entry was written. They can change, so check the vendor page that the offer link opens before buying."],
  ["Are there ratings or reviews?", "No. There are no scores, star ratings or user reviews. Each entry states specifications, trade-offs and who the product suits."],
  ["What happens when an offer link is clicked?", "The link passes through a tracked redirect, then opens the vendor page. The click is counted with the referring page, the browser user-agent string and, where configured, a salted hash of the IP address. No purchase, account or contact details are collected on this site."],
  ["Is the wellness content medical advice?", "No. Skincare and wellness entries describe ingredients and product features in general terms and are not medical advice. A qualified professional is the right source for health concerns."],
];

async function HeroStats() {
  const { total, tabs } = await loadHome();
  if (total === 0) return null;
  return (
    <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4 border-t border-rule pt-6">
      {[
        ["Products compared", total],
        ["Categories", tabs.length],
        ["Niches", SLUGS.length],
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

async function Showcase() {
  const { niches } = await loadHome();
  return <NicheShowcase niches={niches} />;
}

async function Offers() {
  const { items } = await loadHome();
  if (items.length === 0) return <p className="mt-6 text-ink-soft">The first products are being reviewed.</p>;
  return (
    <>
      {items.some((i) => i.sample) && (
        <p className="mt-4 text-[13px] font-semibold text-brand-darker">Sample data: products, prices and specs are fictional.</p>
      )}
      <OfferFinder items={items} />
    </>
  );
}

async function Sections() {
  const { tabs } = await loadHome();
  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-2">
      {SLUGS.map((slug, i) => {
        const list = tabs.filter((t) => t.niche === NICHES[slug].niche);
        const total = list.reduce((n, t) => n + t._count.products, 0);
        return (
          <Reveal key={slug} delay={i * 120}>
            <article className="group flex h-full flex-col rounded-3xl border border-rule bg-surface p-7 shadow-soft transition-[box-shadow,transform] duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:shadow-lift sm:p-9">
              <h3 className="text-2xl font-extrabold tracking-[-0.02em]">
                <Link href={`/${slug}`} className="no-underline hover:text-brand-deep">
                  {NICHES[slug].name}
                </Link>
              </h3>
              <p className="mt-3 max-w-[56ch] text-ink-soft">{NICHES[slug].scope}</p>
              {list.length > 0 ? (
                <>
                  <p className="mt-6 text-[13px] font-semibold text-ink-soft">
                    <CountUp value={total} /> products in <CountUp value={list.length} /> {list.length === 1 ? "category" : "categories"}
                  </p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {list.map((t) => (
                      <li key={t.slug}>
                        <Link
                          href={`/${slug}?tab=${t.slug}`}
                          className="inline-flex items-center gap-2 rounded-full border border-rule bg-paper px-3.5 py-1.5 text-sm font-semibold no-underline transition-colors duration-200 hover:border-brand hover:bg-brand-soft hover:text-brand-darker"
                        >
                          {t.name}
                          <span className="text-xs text-ink-soft tabular-nums">{t._count.products}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="mt-6 text-sm text-ink-soft">First comparisons coming soon.</p>
              )}
              <Link
                href={`/${slug}`}
                className="mt-8 inline-flex items-center gap-2 self-start font-bold text-brand-deep no-underline hover:underline"
              >
                Open the comparisons <ArrowRight width={17} height={17} className="transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </article>
          </Reveal>
        );
      })}
    </div>
  );
}
