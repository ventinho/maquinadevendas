import type { Metadata } from "next";
import { BRAND } from "@/lib/site";
import { alternates, isLocale, localePath, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { TOOLS } from "@/lib/tools/registry";
import { Masthead } from "@/components/portal/Masthead";
import { Footer } from "@/components/portal/Footer";
import { ToolCard } from "@/components/tools/ToolCard";

// Blocking on purpose: the locale comes from params outside <Suspense>; all six locales are prerendered.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/[lang]/tools">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getMessages(lang);
  return { title: `${t.home.toolsTitle} · ${BRAND}`, description: t.meta.siteDescription, alternates: alternates(lang, "/tools"), openGraph: { url: localePath(lang, "/tools") } };
}

export default async function ToolsPage({ params }: PageProps<"/[lang]/tools">) {
  const locale = (await params).lang as Locale;
  const t = getMessages(locale);
  return (
    <>
      <Masthead locale={locale} path="/tools" />
      <main className="mx-auto w-full max-w-[1320px] flex-1 px-5 pt-12 pb-20 sm:px-10 md:pt-16">
        <h1 className="text-[clamp(2.4rem,5.4vw,4.2rem)] leading-[1.02] font-extrabold tracking-[-0.035em]">{t.home.toolsTitle}</h1>
        <p className="mt-4 max-w-[60ch] text-[17px] text-ink-soft">{t.meta.siteDescription}</p>
        <div className="relative mt-10 space-y-6">
          {TOOLS.map((tool) => (
            <div key={tool.slug} className="relative">
              <ToolCard locale={locale} tool={tool} />
            </div>
          ))}
        </div>
        <p className="mt-8 text-ink-soft">{t.home.soon}</p>
      </main>
      <Footer locale={locale} />
    </>
  );
}
