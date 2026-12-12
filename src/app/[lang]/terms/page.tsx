import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/site";
import { alternates, isLocale, localePath, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { fmt, rich } from "@/lib/i18n/format";
import { LegalPage } from "@/components/portal/LegalPage";

const UPDATED = "2026-12-12";

// Blocking on purpose: the locale comes from params outside <Suspense>; all six locales are prerendered.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/[lang]/terms">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getMessages(lang).legal.terms;
  return { title: t.title, description: fmt(t.description, { brand: BRAND }), alternates: alternates(lang, "/terms") };
}

export default async function TermsPage({ params }: PageProps<"/[lang]/terms">) {
  const locale = (await params).lang as Locale;
  const t = getMessages(locale).legal.terms;
  const text = (s: string) =>
    rich(fmt(s, { brand: BRAND }), { link: (c) => <Link href={localePath(locale, "/cookie-policy")}>{c}</Link> });
  return (
    <LegalPage locale={locale} path="/terms" title={t.title} updated={UPDATED}>
      <p>{text(t.intro)}</p>
      {t.sections.map((s) => (
        <section key={s.h}>
          <h2>{s.h}</h2>
          {s.p.map((p) => (
            <p key={p} className="mt-4">
              {text(p)}
            </p>
          ))}
          {s.ul && (
            <ul className="mt-4">
              {s.ul.map((li) => (
                <li key={li}>{text(li)}</li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </LegalPage>
  );
}
