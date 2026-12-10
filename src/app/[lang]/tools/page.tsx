import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TOOLS } from "@/lib/tools";
import { alternates, isLocale, localePath } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { Masthead } from "@/components/portal/Masthead";
import { Footer } from "@/components/portal/Footer";

// Blocking on purpose: the locale comes from params outside <Suspense>; all six locales are prerendered.
export const instant = false;

const KEY = { "saas-cost-calculator": "saas", "skincare-layering-checker": "skin" } as const;

export async function generateMetadata({ params }: PageProps<"/[lang]/tools">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getMessages(lang).tools;
  return { title: t.title, description: t.intro, alternates: alternates(lang, "/tools") };
}

export default async function ToolsPage({ params }: PageProps<"/[lang]/tools">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getMessages(lang).tools;
  return (
    <>
      <Masthead locale={lang} path="/tools" />
      <main className="flex-1">
        <div className="mx-auto max-w-[900px] px-5 pt-12 pb-24 sm:px-10">
          <h1 className="text-[clamp(2.1rem,5vw,3rem)] leading-[1.05] font-extrabold tracking-[-0.025em]">{t.title}</h1>
          <p className="mt-3 max-w-[60ch] text-[16px] text-ink-soft">{t.intro}</p>
          <ul className="mt-10 divide-y divide-rule border-y border-rule">
            {TOOLS.map((slug) => (
              <li key={slug}>
                <Link href={localePath(lang, `/tools/${slug}`)} className="group flex items-center gap-4 py-5 no-underline">
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg font-extrabold group-hover:text-brand-deep">{t[KEY[slug]].name}</span>
                    <span className="mt-1 block max-w-[60ch] text-[15px] text-ink-soft">{t[KEY[slug]].description}</span>
                  </span>
                  <span className="shrink-0 text-[14px] font-semibold text-brand-deep">
                    {t.open} <span aria-hidden>→</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </main>
      <Footer locale={lang} />
    </>
  );
}
