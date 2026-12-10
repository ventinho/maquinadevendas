import Link from "next/link";
import { BRAND, NICHES, type NicheSlug } from "@/lib/site";
import { localePath, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { fmt } from "@/lib/i18n/format";
import { Mark } from "./icons";
import { CookieConsent, CookieSettingsButton } from "./CookieConsent";
import { InstallPrompt } from "@/components/Pwa";
import { SubscribeForm } from "./SubscribeForm";

export function Footer({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  const link = "inline-block py-2 text-[#cfc4ef] no-underline hover:text-white hover:underline";
  return (
    <footer className="mt-auto bg-night text-[#ebe5fb]">
      <div className="mx-auto grid max-w-[1320px] gap-10 px-5 py-12 sm:px-10 md:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="flex items-center gap-2.5 text-xl font-extrabold text-white">
            <Mark /> {BRAND}
          </p>
          <p className="mt-4 max-w-[58ch] text-sm leading-relaxed text-[#cfc4ef]">{t.footer.blurb}</p>
          <SubscribeForm t={t.newsletter} text={fmt(t.newsletter.text, { brand: BRAND })} locale={locale} />
        </div>
        <nav aria-label={t.footer.label}>
          <p className="text-sm font-bold text-white">{t.footer.comparisons}</p>
          <ul className="mt-2 text-sm">
            {(Object.keys(NICHES) as NicheSlug[]).map((slug) => (
              <li key={slug}>
                <Link href={localePath(locale, `/${slug}`)} className={link}>
                  {t.niches[slug].name}
                </Link>
              </li>
            ))}
            <li>
              <Link href={localePath(locale, "/tools")} className={link}>
                {t.footer.tools}
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-5 border-t border-white/10 px-5 py-3 text-[13px] text-[#ab9fd3]">
        <span>© 2026 {BRAND}</span>
        <Link href={localePath(locale, "/terms")} className={link}>{t.footer.terms}</Link>
        <Link href={localePath(locale, "/cookie-policy")} className={link}>{t.footer.cookiePolicy}</Link>
        <CookieSettingsButton label={t.footer.cookieSettings} className="py-2 text-[#cfc4ef] hover:text-white hover:underline" />
      </div>
      <CookieConsent t={t.cookieBanner} policyHref={localePath(locale, "/cookie-policy")} />
      <InstallPrompt copy={{ ...t.install, title: fmt(t.install.title, { brand: BRAND }) }} icon="/icon-192.png" waitForConsent />
    </footer>
  );
}
