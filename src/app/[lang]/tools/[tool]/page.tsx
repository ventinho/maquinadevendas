import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SITE_URL } from "@/lib/site";
import { TOOLS, isToolSlug } from "@/lib/tools";
import { alternates, isLocale, localePath } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { Masthead } from "@/components/portal/Masthead";
import { Footer } from "@/components/portal/Footer";
import { Disclosure } from "@/components/portal/Disclosure";
import { JsonLd, breadcrumbs } from "@/components/portal/JsonLd";
import { SaasCostCalculator } from "@/components/portal/tools/SaasCostCalculator";
import { SkincareChecker } from "@/components/portal/tools/SkincareChecker";
import { ToolProducts } from "@/components/portal/tools/ToolProducts";

// Blocking on purpose: the proxy already 404s unknown tools; locale and tool come from params outside <Suspense>.
export const instant = false;

export function generateStaticParams() {
  return TOOLS.map((tool) => ({ tool }));
}

const KEY = { "saas-cost-calculator": "saas", "skincare-layering-checker": "skin" } as const;

export async function generateMetadata({ params }: PageProps<"/[lang]/tools/[tool]">): Promise<Metadata> {
  const { lang, tool } = await params;
  if (!isLocale(lang) || !isToolSlug(tool)) return {};
  const t = getMessages(lang).tools[KEY[tool]];
  return { title: t.name, description: t.description, alternates: alternates(lang, `/tools/${tool}`) };
}

export default async function ToolPage({ params }: PageProps<"/[lang]/tools/[tool]">) {
  const { lang, tool } = await params;
  if (!isLocale(lang) || !isToolSlug(tool)) notFound();
  const m = getMessages(lang);
  const path = `/tools/${tool}`;
  const url = `${SITE_URL}${localePath(lang, path)}`;
  const fallback = <div aria-busy="true" className="mt-14 h-48 animate-pulse rounded-2xl bg-band" />;
  const saas = tool === "saas-cost-calculator";
  const t = m.tools[KEY[tool]];

  return (
    <>
      <Masthead locale={lang} path={path} />
      <main className="flex-1">
        <JsonLd
          data={breadcrumbs([
            { name: m.nav.home, url: `${SITE_URL}${localePath(lang, "/")}` },
            { name: m.tools.title, url: `${SITE_URL}${localePath(lang, "/tools")}` },
            { name: t.name, url },
          ])}
        />
        {/* Free to use; no ratings or reviews, because the site never invents them. */}
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: t.name,
            description: t.description,
            url,
            applicationCategory: saas ? "BusinessApplication" : "LifestyleApplication",
            operatingSystem: "Any",
            inLanguage: lang,
            isAccessibleForFree: true,
          }}
        />
        <div className="mx-auto max-w-[1100px] px-5 pt-8 pb-20 sm:px-10">
          <nav aria-label={m.nav.breadcrumb} className="text-[13.5px] text-ink-soft [&_a]:-my-2.5 [&_a]:inline-block [&_a]:py-2.5">
            <Link href={localePath(lang, "/tools")}>{m.tools.title}</Link> / <span aria-current="page">{t.name}</span>
          </nav>
          <h1 className="mt-3 text-[clamp(2rem,5vw,3rem)] leading-[1.05] font-extrabold tracking-[-0.025em] text-balance">{t.name}</h1>
          <p className="mt-3 max-w-[64ch] text-[16px] text-ink-soft">{t.intro}</p>
          {saas ? <SaasCostCalculator locale={lang} t={m.tools.saas} /> : <SkincareChecker t={m.tools.skin} />}
          <div className="mt-14 -mx-5 sm:-mx-10">
            <Disclosure locale={lang} />
          </div>
          <Suspense fallback={fallback}>
            <ToolProducts
              locale={lang}
              niche={saas ? "B2B_SAAS" : "WOMENS_WELLNESS"}
              tabHint={saas ? undefined : "skin"}
              title={t.productsTitle}
              intro={t.productsIntro}
            />
          </Suspense>
        </div>
      </main>
      <Footer locale={lang} />
    </>
  );
}
