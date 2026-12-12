import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LOCALES, LOCALE_INFO, isLocale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { PageViewBeacon } from "@/components/portal/PageViewBeacon";
import { BackToTop, PointerGlow, ScrollProgress } from "@/components/portal/effects";

// English pages are served here too: src/proxy.ts rewrites unprefixed paths to /en internally.
export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return {
    description: getMessages(lang).meta.siteDescription,
    openGraph: { locale: LOCALE_INFO[lang].og, alternateLocale: LOCALES.filter((l) => l !== lang).map((l) => LOCALE_INFO[l].og) },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const tag = LOCALE_INFO[lang].hreflang;
  return (
    <div lang={tag} className="flex flex-1 flex-col">
      {/* The root <html> is shared with the admin; set its lang before paint so screen readers and translators get it right. */}
      {lang !== "en" && <script dangerouslySetInnerHTML={{ __html: `document.documentElement.lang=${JSON.stringify(tag)}` }} />}
      <ScrollProgress />
      <PointerGlow />
      {children}
      <BackToTop label={getMessages(lang).common.backToTop} />
      <PageViewBeacon />
    </div>
  );
}
