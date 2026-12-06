import type { ReactNode } from "react";
import type { Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { fmt, longDate } from "@/lib/i18n/format";
import { Masthead } from "./Masthead";
import { Footer } from "./Footer";

/** Shared frame for the legal pages: masthead, a readable measure, footer. */
export function LegalPage({ locale, path, title, updated, children }: { locale: Locale; path: string; title: string; updated: string; children: ReactNode }) {
  return (
    <>
      <Masthead locale={locale} path={path} />
      <main className="flex-1">
        <article className="mx-auto max-w-[760px] px-5 pt-12 pb-24 [overflow-wrap:break-word] hyphens-auto sm:px-10">
          <h1 className="text-[clamp(2.1rem,5vw,3rem)] leading-[1.05] font-extrabold tracking-[-0.025em]">{title}</h1>
          <p className="mt-3 text-[14px] text-ink-soft">{fmt(getMessages(locale).legal.lastUpdated, { date: longDate(locale, updated) })}</p>
          <div className="mt-10 space-y-4 text-[16px] leading-relaxed text-ink [&_a]:font-semibold [&_a]:text-brand-deep [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-extrabold [&_h2]:tracking-[-0.01em] [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_ul]:space-y-2">
            {children}
          </div>
        </article>
      </main>
      <Footer locale={locale} />
    </>
  );
}
