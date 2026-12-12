import type { Metadata } from "next";
import { BRAND, SITE_URL } from "@/lib/site";
import { JsonLd } from "@/components/portal/JsonLd";
import { alternates, isLocale, localePath, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { fmt } from "@/lib/i18n/format";
import { TOOLS } from "@/lib/tools/registry";
import { Masthead } from "@/components/portal/Masthead";
import { Footer } from "@/components/portal/Footer";
import { Reveal, Spotlight } from "@/components/portal/effects";
import { ArrowRight, Check } from "@/components/portal/icons";
import { ToolCard } from "@/components/tools/ToolCard";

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

/** The hero shows the product itself: a still of the Shelf Life list in its three states. */
function ShelfPreview({ locale }: { locale: Locale }) {
  const a = getMessages(locale).tools["shelf-life"].app;
  const rows = [
    { name: a.categories.suncare, pao: 6, s: "expired" as const, d: fmt(a.expiredAgo.other, { count: 4 }) },
    { name: a.categories.skincare, pao: 12, s: "soon" as const, d: fmt(a.expiresIn.other, { count: 12 }) },
    { name: a.categories.makeup, pao: 6, s: "soon" as const, d: fmt(a.expiresIn.other, { count: 27 }) },
    { name: a.categories.fragrance, pao: 36, s: "ok" as const, d: fmt(a.expiresIn.other, { count: 610 }) },
  ];
  const tone = { ok: "bg-brand-soft text-brand-darker", soon: "bg-[#fff4d6] text-[#7a4b00]", expired: "bg-alert-soft text-alert" };
  return (
    <div aria-hidden className="w-full max-w-[520px] justify-self-end rotate-[1.2deg] rounded-3xl border border-rule bg-surface p-5 shadow-lift transition-transform duration-700 ease-[var(--ease-out-expo)] hover:rotate-0">
      <p className="px-1 pb-3 text-[15px] font-extrabold">Shelf Life <span className="font-semibold text-ink-soft">· {a.listTitle}</span></p>
      <ul className="divide-y divide-rule overflow-hidden rounded-2xl border border-rule">
        {rows.map((r) => (
          <li key={r.name} className="flex items-center gap-3 px-4 py-3.5">
            <span className={`w-[4.5rem] shrink-0 rounded-full py-1 text-center text-[11px] font-bold ${tone[r.s]}`}>{a.status[r.s]}</span>
            <span className="min-w-0 flex-1 truncate font-bold">{r.name}</span>
            <span className="shrink-0 text-[13px] text-ink-soft tabular-nums">{r.pao}M · {r.d}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const locale = (await params).lang as Locale; // validated by the [lang] layout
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
      <Masthead locale={locale} />
      <main className="flex-1">
        <Spotlight className="border-b border-rule">
          <div className="mx-auto grid max-w-[1320px] items-center gap-12 px-5 pt-14 pb-16 sm:px-10 md:pt-20 md:pb-24 lg:grid-cols-[1.15fr_1fr]">
            <div>
              <h1 className="rise max-w-[13ch] text-[clamp(2.7rem,6.4vw,5rem)] leading-[1.02] font-extrabold tracking-[-0.035em] text-balance">
                {headline.map(({ w, accent }, i) => (
                  <span key={i} style={{ "--i": i } as React.CSSProperties} className={`mr-[0.24em] ${accent ? "text-brand-deep" : ""}`}>
                    {w}
                  </span>
                ))}
              </h1>
              <p className="mt-6 max-w-[54ch] text-[18px] leading-relaxed text-ink-soft">{t.home.intro}</p>
              <a
                href="#tools"
                className="group mt-8 inline-flex items-center gap-2 rounded-full bg-brand-deep px-7 py-3.5 text-[16px] font-bold text-white no-underline shadow-soft transition-[background-color,transform,box-shadow] duration-300 ease-[var(--ease-out-expo)] hover:-translate-y-0.5 hover:bg-brand-darker hover:shadow-lift"
              >
                {t.home.primary}
                <ArrowRight width={18} height={18} className="transition-transform duration-300 group-hover:translate-x-1" />
              </a>
            </div>
            <ShelfPreview locale={locale} />
          </div>
        </Spotlight>

        <section id="tools" aria-labelledby="tools-title" className="mx-auto max-w-[1320px] scroll-mt-20 px-5 pt-16 sm:px-10 md:pt-24">
          <h2 id="tools-title" className="text-[clamp(1.9rem,3.8vw,2.9rem)] leading-[1.05] font-extrabold tracking-[-0.03em]">{t.home.toolsTitle}</h2>
          <div className="mt-8 space-y-6">
            {TOOLS.map((tool) => (
              <ToolCard key={tool.slug} locale={locale} tool={tool} />
            ))}
          </div>
          <p className="mt-6 text-ink-soft">{t.home.soon}</p>
        </section>

        <section aria-labelledby="principles" className="mt-16 bg-brand-darker text-white md:mt-24">
          <div className="mx-auto grid max-w-[1320px] gap-10 px-5 py-16 sm:px-10 md:grid-cols-[1fr_1.4fr] md:py-24">
            <Reveal>
              <h2 id="principles" className="max-w-[14ch] text-[clamp(1.9rem,3.8vw,2.9rem)] leading-[1.05] font-extrabold tracking-[-0.03em] text-balance">
                {t.home.principlesTitle}
              </h2>
            </Reveal>
            <ul className="divide-y divide-white/20 border-y border-white/20">
              {t.home.principles.map(({ title, text }, i) => (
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
                <p className="-mt-2 max-w-[62ch] pb-5 text-ink-soft">{fmt(a, { brand: BRAND })}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <Footer locale={locale} />
    </>
  );
}
