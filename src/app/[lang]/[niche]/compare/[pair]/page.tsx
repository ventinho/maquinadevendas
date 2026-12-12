import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { offerOf, priceOf, specKeys, toComparable } from "@/lib/catalog";
import { NICHES, SITE_URL, isNicheSlug, type NicheSlug } from "@/lib/site";
import { alternates, isLocale, localePath, outboundHref, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { fmt } from "@/lib/i18n/format";
import { localizeProducts, localizeTabs } from "@/lib/i18n/content";
import { pairSlug, parsePair } from "@/lib/compare";
import { JsonLd, breadcrumbs } from "@/components/portal/JsonLd";
import { PageShell } from "@/components/portal/PageShell";
import { ProductImage } from "@/components/portal/ProductImage";
import { Check, Cross, ExternalLink, Minus, Plus } from "@/components/portal/icons";

type Props = { params: Promise<{ lang: string; niche: string; pair: string }> };

// Both products, in the canonical (alphabetical) order of the URL. The proxy already 404s anything else;
// null here only covers a product unpublished between that check and the render.
const load = cache(async (lang: string, niche: string, pair: string) => {
  if (!isLocale(lang) || !isNicheSlug(niche)) return null;
  const candidates = parsePair(pair);
  if (candidates.length === 0) return null;
  const found = await prisma.product.findMany({
    where: { niche: NICHES[niche].niche, status: "PUBLISHED", slug: { in: [...new Set(candidates.flat())] } },
    include: { tab: { select: { id: true, slug: true, name: true } } },
  });
  const by = new Map(found.map((p) => [p.slug, p]));
  for (const [sa, sb] of candidates) {
    const a = by.get(sa);
    const b = by.get(sb);
    if (!a || !b || a.tabId !== b.tabId) continue;
    const [[la, lb], [tab], peers] = await Promise.all([
      localizeProducts(lang, [a, b]),
      localizeTabs(lang, [a.tab]),
      prisma.product.findMany({ where: { tabId: a.tabId, status: "PUBLISHED" }, orderBy: { title: "asc" }, select: { slug: true, title: true } }),
    ]);
    return { a: { ...la, tab }, b: { ...lb, tab }, peers };
  }
  return null;
});

// Blocking on purpose: the proxy 404s unknown pairs, and params are read before anything streams.
export const instant = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, niche, pair } = await params;
  const d = await load(lang, niche, pair);
  if (!d) return {};
  const locale = lang as Locale;
  const t = getMessages(locale).compare;
  const path = `/${niche}/compare/${pair}`;
  const title = fmt(t.metaTitle, { a: d.a.title, b: d.b.title });
  const description = fmt(t.metaDescription, { a: d.a.title, b: d.b.title });
  const image = { url: `/og/${niche}/${d.a.slug}`, width: 1200, height: 630, alt: title };
  return {
    title,
    description,
    alternates: alternates(locale, path),
    openGraph: { type: "article", url: localePath(locale, path), title, description, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

export default function ComparePage({ params }: Props) {
  return (
    <PageShell params={params} path={(p) => `/${p.niche}/compare/${p.pair}`}>
      <Compare params={params} />
    </PageShell>
  );
}

async function Compare({ params }: Props) {
  const { lang, niche: raw, pair } = await params;
  const d = await load(lang, raw, pair);
  if (!d) notFound();
  const locale = lang as Locale;
  const niche = raw as NicheSlug;
  const m = getMessages(locale);
  const t = m.compare;
  const { a, b, peers } = d;
  const items = [a, b].map((p) => ({ p, c: toComparable(p), price: priceOf(p.priceLabel, toComparable(p).specs) }));
  const keys = specKeys(items.map((i) => i.c));
  const nicheHref = localePath(locale, `/${niche}`);
  const tabHref = `${nicheHref}?tab=${a.tab.slug}`;
  const url = (path: string) => `${SITE_URL}${localePath(locale, path)}`;
  const heading = fmt(m.product.versus, { a: a.title, b: b.title });
  // Other comparisons of either product with its tab peers, capped so the list stays a list.
  const others = [a, b]
    .flatMap((x) => peers.filter((q) => q.slug !== a.slug && q.slug !== b.slug).map((q) => ({ base: x, q })))
    .slice(0, 8);
  const otherLinks = others.map(({ base, q }) => ({ href: localePath(locale, `/${niche}/compare/${pairSlug(base.slug, q.slug)}`), label: fmt(m.product.versus, { a: base.title, b: q.title }) }));

  const cell = "px-4 py-3 align-top sm:px-5";
  const rowHead = `${cell} sticky left-0 z-10 w-[7.5rem] min-w-[7.5rem] bg-band text-left text-[13px] font-semibold text-ink-soft sm:w-44 sm:min-w-44`;

  return (
    <div className="mx-auto max-w-[1320px] px-5 pt-8 pb-20 sm:px-10">
      <JsonLd
        data={breadcrumbs([
          { name: m.nav.home, url: url("/") },
          { name: m.niches[niche].name, url: url(`/${niche}`) },
          { name: a.tab.name, url: `${SITE_URL}${tabHref}` },
          { name: heading, url: url(`/${niche}/compare/${pair}`) },
        ])}
      />
      {/* No ratings or reviews: the site never invents them. */}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: heading,
          itemListElement: items.map(({ p }, i) => {
            const offer = offerOf(p.priceLabel);
            return {
              "@type": "ListItem",
              position: i + 1,
              item: {
                "@type": "Product",
                name: p.title,
                description: p.summary,
                url: url(`/${niche}/${p.slug}`),
                category: p.tab.name,
                ...(p.imageUrl ? { image: p.imageUrl } : {}),
                ...(offer ? { offers: { "@type": "Offer", ...offer, url: url(`/${niche}/${p.slug}`) } } : {}),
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
        <Link href={tabHref} className="no-underline hover:text-brand-deep hover:underline">{a.tab.name}</Link>
      </nav>

      <h1 className="mt-6 text-[clamp(2rem,5vw,3.25rem)] leading-[1.05] font-extrabold tracking-[-0.025em] text-balance">{heading}</h1>
      <p className="mt-4 max-w-[62ch] text-[17px] leading-relaxed text-ink-soft">{fmt(t.intro, { tab: a.tab.name })}</p>

      <div className="mt-8 overflow-x-auto rounded-2xl border border-rule bg-surface shadow-lift">
        <table className="w-full min-w-[620px] border-collapse text-[14.5px] leading-snug">
          <caption className="sr-only">{fmt(t.caption, { a: a.title, b: b.title })}</caption>
          <thead>
            <tr>
              <td className="sticky left-0 z-10 w-[7.5rem] min-w-[7.5rem] bg-band sm:w-44 sm:min-w-44" />
              {items.map(({ p }) => (
                <th key={p.id} scope="col" className="w-1/2 border-l border-rule p-4 text-left align-top sm:p-5">
                  <Link href={localePath(locale, `/${niche}/${p.slug}`)} className="block no-underline">
                    <span aria-hidden className="mb-4 block overflow-hidden rounded-xl border border-rule">
                      <ProductImage src={p.imageUrl} title={p.title} className="aspect-[16/10] w-full" />
                    </span>
                    <span className="text-xl leading-tight font-extrabold tracking-[-0.01em] text-ink hover:text-brand-deep">{p.title}</span>
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="[&_td]:border-l [&_td]:border-rule [&_tr]:border-t [&_tr]:border-rule">
            <tr>
              <th scope="row" className={rowHead}>{m.product.price}</th>
              {items.map(({ p, price }) => (
                <td key={p.id} className={`${cell} text-lg font-extrabold tabular-nums`}>{price ?? "—"}</td>
              ))}
            </tr>
            <tr>
              <th scope="row" className={rowHead}>{m.common.bestFor}</th>
              {items.map(({ p }) => (
                <td key={p.id} className={`${cell} font-semibold`}>{p.bestFor}</td>
              ))}
            </tr>
            {keys.map((key) => (
              <tr key={key}>
                <th scope="row" className={rowHead}>{key}</th>
                {items.map(({ p, c }) => {
                  const v = c.specs[key];
                  return (
                    <td key={p.id} className={`${cell} font-medium`}>
                      {v === undefined || v === "" ? (
                        <span className="text-ink-soft">—</span>
                      ) : typeof v === "boolean" ? (
                        <span className="inline-flex items-center gap-2">
                          {v ? <Check width={17} height={17} className="text-brand-deep" /> : <Cross width={16} height={16} className="text-ink-soft" />}
                          {v ? m.product.included : m.product.notIncluded}
                        </span>
                      ) : (
                        <span className="tabular-nums">{String(v)}</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
            {[
              { label: m.common.strengths, pick: (c: ReturnType<typeof toComparable>) => c.pros, Icon: Plus, tone: "text-brand-deep" },
              { label: m.common.tradeoffs, pick: (c: ReturnType<typeof toComparable>) => c.cons, Icon: Minus, tone: "text-ink-soft" },
            ].map(({ label, pick, Icon, tone }) => (
              <tr key={label}>
                <th scope="row" className={rowHead}>{label}</th>
                {items.map(({ p, c }) => (
                  <td key={p.id} className={cell}>
                    {pick(c).length === 0 ? (
                      <span className="text-ink-soft">—</span>
                    ) : (
                      <ul className="space-y-2">
                        {pick(c).map((x) => (
                          <li key={x} className="flex gap-2">
                            <Icon width={16} height={16} className={`mt-0.5 shrink-0 ${tone}`} />
                            <span>{x}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <th scope="row" className={rowHead}><span className="sr-only">{m.common.seeOffer}</span></th>
              {items.map(({ p }) => (
                <td key={p.id} className={`${cell} pb-6`}>
                  <a
                    href={outboundHref(p.id, locale)}
                    rel="sponsored nofollow noopener"
                    className="group inline-flex items-center gap-2 rounded-full bg-brand-deep px-5 py-3 text-sm font-bold text-white no-underline shadow-soft transition-[background-color,transform,box-shadow] duration-300 ease-[var(--ease-out-expo)] hover:-translate-y-0.5 hover:bg-brand-darker hover:shadow-lift"
                  >
                    {m.common.seeOffer}<span className="sr-only">: {p.title}</span>
                    <ExternalLink width={15} height={15} className="transition-transform duration-300 group-hover:translate-x-0.5" />
                  </a>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      <section aria-labelledby="fits" className="mt-14">
        <h2 id="fits" className="text-2xl font-extrabold tracking-[-0.02em]">{t.fitsTitle}</h2>
        <p className="mt-2 max-w-[62ch] text-ink-soft">{t.fitsNote}</p>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {items.map(({ p }) => (
            <div key={p.id} className="glow rounded-2xl border border-rule bg-surface p-5 shadow-soft">
              <h3 className="text-lg font-extrabold">{p.title}</h3>
              <p className="mt-3 text-[12.5px] font-semibold text-brand-darker">{m.common.bestFor}</p>
              <p className="mt-1 font-semibold">{p.bestFor}</p>
              <Link href={localePath(locale, `/${niche}/${p.slug}`)} className="mt-4 inline-block text-[14.5px] font-bold text-brand-deep underline-offset-4 hover:underline">
                {fmt(t.viewProduct, { title: p.title })}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {otherLinks.length > 0 && (
        <section aria-labelledby="more" className="mt-14">
          <h2 id="more" className="text-2xl font-extrabold tracking-[-0.02em]">{fmt(t.moreTitle, { tab: a.tab.name })}</h2>
          <ul className="mt-4 flex flex-wrap gap-3">
            {otherLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-flex items-center rounded-full border border-rule bg-surface px-4 py-2.5 text-[14px] font-semibold no-underline shadow-soft transition-colors hover:border-brand">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
