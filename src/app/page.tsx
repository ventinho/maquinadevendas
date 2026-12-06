import Link from "next/link";
import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { NICHES, nicheSlug, type NicheSlug } from "@/lib/site";
import { priceOf, toComparable } from "@/lib/catalog";
import { ProductCard } from "@/components/portal/ProductCard";
import { Masthead } from "@/components/portal/Masthead";
import { Footer } from "@/components/portal/Footer";
import { Reveal, Spotlight } from "@/components/portal/effects";
import { ArrowRight, Check, Cross } from "@/components/portal/icons";

const HEADLINE = "Compare products on the facts that matter".split(" ");

export default function Home() {
  return (
    <>
      <Masthead />
      <main className="flex-1">
        <Spotlight className="border-b border-rule">
          <div className="mx-auto grid max-w-[1320px] items-center gap-12 px-5 pt-14 pb-16 sm:px-10 md:pt-20 md:pb-24 lg:grid-cols-[1.15fr_1fr]">
            <div>
              <h1 className="rise max-w-[15ch] text-[clamp(2.6rem,6.2vw,4.75rem)] leading-[1.02] font-extrabold tracking-[-0.035em] text-balance">
                {HEADLINE.map((w, i) => (
                  <span key={i} style={{ "--i": i } as React.CSSProperties} className={i >= 4 ? "text-brand-deep" : ""}>
                    {w}
                    {i < HEADLINE.length - 1 ? " " : ""}
                  </span>
                ))}
              </h1>
              <p className="mt-6 max-w-[56ch] text-[18px] leading-relaxed text-ink-soft">
                Every category is one clear table: products side by side, the same facts in every row, and the main trade-off
                of each product stated plainly. No scores, no sponsored placement.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                {(Object.keys(NICHES) as NicheSlug[]).map((slug, i) => (
                  <Link
                    key={slug}
                    href={`/${slug}`}
                    className={`group inline-flex items-center gap-2 rounded-full px-6 py-3 text-[15px] font-bold no-underline transition-[background-color,transform,box-shadow] duration-300 ease-[var(--ease-out-expo)] hover:-translate-y-0.5 ${
                      i === 0
                        ? "bg-brand-deep text-white shadow-soft hover:bg-brand-darker hover:shadow-lift"
                        : "border border-rule bg-surface text-ink shadow-soft hover:border-brand"
                    }`}
                  >
                    {NICHES[slug].name}
                    <ArrowRight width={17} height={17} className="transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                ))}
              </div>
            </div>
            <PreviewTable />
          </div>
        </Spotlight>

        <section aria-labelledby="latest" className="mx-auto max-w-[1320px] px-5 pt-16 sm:px-10 md:pt-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="latest" className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-extrabold tracking-[-0.025em]">
              Latest products
            </h2>
            <p className="text-[13px] text-ink-soft">Newest additions first. Some links are affiliate links.</p>
          </div>
          <Suspense
            fallback={
              <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
                {Array.from({ length: 4 }, (_, i) => (
                  <div key={i} className="h-80 animate-pulse rounded-2xl bg-band" />
                ))}
              </div>
            }
          >
            <Latest />
          </Suspense>
        </section>

        <section aria-labelledby="browse" className="mx-auto max-w-[1320px] px-5 py-16 sm:px-10 md:py-20">
          <h2 id="browse" className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-extrabold tracking-[-0.025em]">
            Browse the comparisons
          </h2>
          <Suspense fallback={<div className="mt-8 h-64 animate-pulse rounded-3xl bg-band" />}>
            <Sections />
          </Suspense>
        </section>

        <section aria-labelledby="method" className="bg-band">
          <div className="mx-auto grid max-w-[1320px] gap-10 px-5 py-16 sm:px-10 md:grid-cols-[1fr_1.4fr] md:py-20">
            <Reveal>
              <h2 id="method" className="text-[clamp(1.75rem,3.5vw,2.5rem)] leading-tight font-extrabold tracking-[-0.025em]">
                How every table is built
              </h2>
              <p className="mt-4 max-w-[46ch] text-ink-soft">
                The same rules apply to every category, so a table can be trusted at a glance.
              </p>
            </Reveal>
            <ul className="divide-y divide-rule border-y border-rule">
              {[
                ["Same facts, every product", "Each row is one fact, filled in from published specifications for every product in the table."],
                ["Trade-offs stated plainly", "Every product lists what it does well and what it gives up, so the right choice depends on the reader's needs."],
                ["Order is never sold", "Products are listed alphabetically. Affiliate commissions never change what is shown or where."],
              ].map(([title, text], i) => (
                <li key={title}>
                  <Reveal delay={i * 90} className="flex gap-4 py-6">
                    <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-deep text-white">
                      <Check width={18} height={18} />
                    </span>
                    <span>
                      <span className="block text-lg font-bold">{title}</span>
                      <span className="mt-1 block max-w-[60ch] text-ink-soft">{text}</span>
                    </span>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

async function Latest() {
  const rows = await prisma.product.findMany({
    where: { status: "PUBLISHED" },
    orderBy: [{ publishedAt: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }],
    take: 8,
    select: {
      id: true, slug: true, niche: true, title: true, summary: true, bestFor: true, imageUrl: true, priceLabel: true,
      specsJson: true, prosJson: true, consJson: true, tab: { select: { name: true } },
    },
  });
  if (rows.length === 0) return <p className="mt-6 text-ink-soft">The first products are being reviewed.</p>;
  return (
    <ul className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
      {rows.map((r, i) => (
        <li key={r.id}>
          <Reveal delay={(i % 4) * 80} className="h-full">
            <ProductCard
              p={{
                href: `/${nicheSlug(r.niche)}/${r.slug}`,
                title: r.title,
                summary: r.summary,
                imageUrl: r.imageUrl,
                price: priceOf(r.priceLabel, toComparable(r).specs),
                category: `${NICHES[nicheSlug(r.niche)].name} · ${r.tab.name}`,
              }}
            />
          </Reveal>
        </li>
      ))}
    </ul>
  );
}

async function Sections() {
  const tabs = await prisma.categoryTab.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { slug: true, name: true, niche: true, _count: { select: { products: { where: { status: "PUBLISHED" } } } } },
  });

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-2">
      {(Object.keys(NICHES) as NicheSlug[]).map((slug, i) => {
        const list = tabs.filter((t) => t.niche === NICHES[slug].niche && t._count.products > 0);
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
                    {total} products in {list.length} {list.length === 1 ? "category" : "categories"}
                  </p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {list.map((t) => (
                      <li key={t.slug}>
                        <Link
                          href={`/${slug}?tab=${t.slug}`}
                          className="inline-flex items-center gap-2 rounded-full border border-rule bg-paper px-3.5 py-1.5 text-sm font-semibold no-underline transition-colors duration-200 hover:border-brand hover:bg-brand-soft hover:text-brand-darker"
                        >
                          {t.name}
                          <span className="text-xs text-ink-soft">{t._count.products}</span>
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

/** Illustrative mini table in the hero: shows the format before the reader clicks. */
function PreviewTable() {
  const rows: [string, boolean | string, boolean | string][] = [
    ["Free plan", true, false],
    ["Starting price", "$9 / mo", "$15 / mo"],
    ["Email sequences", false, true],
    ["Mobile app", true, true],
  ];
  return (
    <figure aria-hidden className="relative mx-auto w-full max-w-[520px] rotate-[-1.5deg] transition-transform duration-700 ease-[var(--ease-out-expo)] hover:rotate-0">
      <div className="rounded-3xl border border-rule bg-surface p-2 shadow-lift">
        <div className="grid grid-cols-[1.1fr_1fr_1fr] text-[14px]">
          <div />
          {["Product A", "Product B"].map((n, i) => (
            <div key={n} className={`rounded-t-2xl px-3 pt-4 pb-3 font-extrabold ${i === 0 ? "bg-brand-soft text-brand-darker" : ""}`}>
              {n}
            </div>
          ))}
          {rows.map(([label, a, b]) => (
            <div key={label} className="contents">
              <div className="border-t border-rule px-3 py-3 text-[13px] font-semibold text-ink-soft">{label}</div>
              {[a, b].map((v, i) => (
                <div key={i} className={`border-t border-rule px-3 py-3 ${i === 0 ? "bg-brand-soft/60" : ""}`}>
                  {typeof v === "boolean" ? (
                    v ? <Check className="text-brand-deep" /> : <Cross className="text-ink-soft" />
                  ) : (
                    <span className="font-semibold">{v}</span>
                  )}
                </div>
              ))}
            </div>
          ))}
          <div />
          <div className="rounded-b-2xl bg-brand-soft/60 px-3 pt-2 pb-4">
            <span className="inline-block rounded-full bg-brand-deep px-3 py-1.5 text-xs font-bold text-white">See offer</span>
          </div>
          <div className="px-3 pt-2 pb-4">
            <span className="inline-block rounded-full bg-ink px-3 py-1.5 text-xs font-bold text-white">See offer</span>
          </div>
        </div>
      </div>
      <figcaption className="absolute -bottom-4 -left-3 rotate-[2deg] rounded-full bg-amber px-4 py-1.5 text-[13px] font-bold text-ink shadow-soft">
        Same facts, side by side
      </figcaption>
    </figure>
  );
}
