import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BRAND, SITE_URL } from "@/lib/site";
import { LOCALES, alternates, isLocale, localePath, type Locale } from "@/lib/i18n/config";
import { getMessages, type Messages } from "@/lib/i18n/messages";
import { fmt } from "@/lib/i18n/format";
import { TOOLS, formatPrice, toolBySlug } from "@/lib/tools/registry";
import { JsonLd } from "@/components/portal/JsonLd";
import { Masthead } from "@/components/portal/Masthead";
import { Footer } from "@/components/portal/Footer";
import { Spotlight } from "@/components/portal/effects";
import { LicenseProvider, ProPanel } from "@/components/tools/License";
import { ShelfLifeApp } from "@/components/tools/ShelfLifeApp";

export function generateStaticParams() {
  return LOCALES.flatMap((lang) => TOOLS.map((t) => ({ lang, tool: t.slug })));
}

// Blocking on purpose: the locale comes from params outside <Suspense>; every tool page is prerendered.
export const instant = false;

const copyOf = (locale: Locale, slug: string) => getMessages(locale).tools[slug as keyof Messages["tools"]];

export async function generateMetadata({ params }: PageProps<"/[lang]/tools/[tool]">): Promise<Metadata> {
  const { lang, tool: slug } = await params;
  const tool = toolBySlug(slug);
  if (!isLocale(lang) || !tool) return {};
  const c = copyOf(lang, slug);
  return {
    title: { absolute: `${c.metaTitle} · ${BRAND}` },
    description: c.metaDescription,
    alternates: alternates(lang, `/tools/${slug}`),
    openGraph: { url: localePath(lang, `/tools/${slug}`), title: c.metaTitle, description: c.metaDescription, images: [{ url: "/og.png", width: 1200, height: 630, alt: tool.name }] },
  };
}

export default async function ToolPage({ params }: PageProps<"/[lang]/tools/[tool]">) {
  const { lang, tool: slug } = await params;
  const locale = lang as Locale;
  const tool = toolBySlug(slug);
  if (!tool) notFound();
  const m = getMessages(locale);
  const c = copyOf(locale, slug);
  const price = formatPrice(tool);
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: tool.name,
          description: c.summary,
          url: `${SITE_URL}${localePath(locale, `/tools/${slug}`)}`,
          applicationCategory: "LifestyleApplication",
          operatingSystem: "Any (web browser)",
          inLanguage: locale === "pt-br" ? "pt-BR" : locale,
          offers: [
            { "@type": "Offer", price: "0", priceCurrency: "USD", name: m.tool.freeTitle },
            { "@type": "Offer", price: (tool.priceCents / 100).toFixed(2), priceCurrency: "USD", name: m.tool.proTitle },
          ],
          publisher: { "@type": "Organization", name: BRAND, url: SITE_URL },
        }}
      />
      <Masthead locale={locale} path={`/tools/${slug}`} />
      <LicenseProvider tool={slug} t={m.tool}>
        <main className="flex-1">
          <Spotlight className="border-b border-rule">
            <div className="mx-auto max-w-[1320px] px-5 pt-12 pb-10 sm:px-10 md:pt-16">
              <h1 className="text-[clamp(2.4rem,5.4vw,4.2rem)] leading-[1.02] font-extrabold tracking-[-0.035em]">{tool.name}</h1>
              <p className="mt-3 max-w-[30ch] text-[clamp(1.3rem,2.4vw,1.75rem)] leading-snug font-bold text-brand-deep text-balance">{c.tagline}</p>
              <p className="mt-5 max-w-[62ch] text-[17px] leading-relaxed text-ink-soft">{c.summary}</p>
            </div>
          </Spotlight>

          <section aria-label={tool.name} className="mx-auto max-w-[1320px] px-5 py-10 sm:px-10 md:py-14">
            <ShelfLifeApp locale={locale} limit={tool.freeLimit} t={c.app} proLabel={c.app.proOnly} />
            <p className="mt-5 text-[14px] text-ink-soft">{m.tool.privacyNote}</p>
          </section>

          <section aria-labelledby="pricing" className="bg-band">
            <div className="mx-auto max-w-[1320px] px-5 py-14 sm:px-10 md:py-20">
              <h2 id="pricing" className="sr-only">{m.tool.proTitle}</h2>
              <ProPanel tool={slug} locale={locale} price={price} freeLimit={tool.freeLimit} features={c.proFeatures} t={m.tool} />
            </div>
          </section>

          <section aria-labelledby="faq" className="mx-auto grid max-w-[1320px] gap-10 px-5 py-14 sm:px-10 md:grid-cols-[1fr_1.6fr] md:py-20">
            <h2 id="faq" className="max-w-[14ch] text-[clamp(1.7rem,3.2vw,2.5rem)] leading-[1.05] font-extrabold tracking-[-0.03em] text-balance">
              {fmt(m.tool.faqTitle, { tool: tool.name })}
            </h2>
            <div className="divide-y divide-rule border-y border-rule">
              {c.faq.map(({ q, a }, i) => (
                <details key={q} className="group" open={i === 0}>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[17px] font-bold [&::-webkit-details-marker]:hidden">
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
        </main>
      </LicenseProvider>
      <Footer locale={locale} />
    </>
  );
}
