import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/site";
import { alternates, isLocale, localePath, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { fmt, rich } from "@/lib/i18n/format";
import { LegalPage } from "@/components/portal/LegalPage";
import { CookieSettingsButton } from "@/components/portal/CookieConsent";

const UPDATED = "2026-12-06";
const COOKIES = [
  { name: "cookie_consent", key: "consent" },
  { name: "install_prompt", key: "install" },
  { name: "__Host-admin_session", key: "admin" },
] as const;

// Blocking on purpose: the locale comes from params outside <Suspense>; all six locales are prerendered.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/[lang]/cookie-policy">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getMessages(lang).legal.cookies;
  return { title: t.title, description: fmt(t.description, { brand: BRAND }), alternates: alternates(lang, "/cookie-policy") };
}

export default async function CookiePolicyPage({ params }: PageProps<"/[lang]/cookie-policy">) {
  const locale = (await params).lang as Locale;
  const t = getMessages(locale).legal.cookies;
  const text = (s: string) =>
    rich(fmt(s, { brand: BRAND }), {
      link: (c) => <Link href={localePath(locale, "/terms")}>{c}</Link>,
      settings: (c) => <CookieSettingsButton label={c} className="font-semibold text-brand-deep underline underline-offset-2" />,
    });
  return (
    <LegalPage locale={locale} path="/cookie-policy" title={t.title} updated={UPDATED}>
      <p>{text(t.intro)}</p>

      <h2>{t.setTitle}</h2>
      <p>{t.setIntro}</p>
      <div className="scroll-x overflow-x-auto rounded-2xl border border-rule bg-surface">
        <table className="w-full min-w-[560px] border-collapse text-[14px]">
          <caption className="sr-only">{fmt(t.caption, { brand: BRAND })}</caption>
          <thead className="border-b border-rule bg-band text-left">
            <tr>
              <th scope="col" className="px-4 py-2.5 font-bold">{t.columns.name}</th>
              <th scope="col" className="px-4 py-2.5 font-bold">{t.columns.purpose}</th>
              <th scope="col" className="px-4 py-2.5 font-bold">{t.columns.type}</th>
              <th scope="col" className="px-4 py-2.5 font-bold whitespace-nowrap">{t.columns.duration}</th>
            </tr>
          </thead>
          <tbody>
            {COOKIES.map((c) => (
              <tr key={c.name} className="border-b border-rule align-top last:border-b-0">
                <td className="px-4 py-3 font-mono text-[13px] whitespace-nowrap">{c.name}</td>
                <td className="px-4 py-3">{t.rows[c.key].purpose}</td>
                <td className="px-4 py-3 whitespace-nowrap">{t.rows[c.key].type}</td>
                <td className="px-4 py-3 whitespace-nowrap">{t.rows[c.key].duration}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {t.sections.map((s) => (
        <section key={s.h}>
          <h2>{s.h}</h2>
          {s.p.map((p) => (
            <p key={p} className="mt-4">
              {text(p)}
            </p>
          ))}
        </section>
      ))}
    </LegalPage>
  );
}
