import Link from "next/link";
import { Suspense } from "react";
import { BRAND, NICHES, type NicheSlug } from "@/lib/site";
import { localePath, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { StickyHeader } from "./effects";
import { LanguageMenu } from "./LanguageMenu";
import { SearchBox } from "./SearchBox";
import { Mark } from "./icons";

/** `path` (without locale) is the page's own address, used by the language menu until the URL is known. */
export function Masthead({ locale, current, path = "/" }: { locale: Locale; current?: NicheSlug; path?: string }) {
  const t = getMessages(locale);
  return (
    <StickyHeader>
      <div className="mx-auto flex max-w-[1320px] flex-wrap items-center gap-x-3 gap-y-2 px-5 sm:gap-x-6 py-3.5 sm:px-10">
        <Link href={localePath(locale, "/")} className="order-1 mr-auto flex min-w-0 flex-1 items-center gap-2.5 no-underline md:flex-none">
          <span className="shrink-0"><Mark /></span>
          <span className="truncate text-[22px] leading-none font-extrabold tracking-[-0.02em]">{BRAND}</span>
        </Link>
        <nav aria-label={t.nav.sections} className="order-3 w-full md:order-2 md:w-auto">
          <ul className="scroll-x flex gap-1 overflow-x-auto text-[15px]">
            {(Object.keys(NICHES) as NicheSlug[]).map((slug) => (
              <li key={slug}>
                <Link
                  href={localePath(locale, `/${slug}`)}
                  aria-current={slug === current ? "page" : undefined}
                  className="block whitespace-nowrap rounded-full px-3.5 py-2.5 font-semibold md:py-1.5 no-underline transition-colors duration-200 hover:bg-band aria-[current=page]:bg-brand-soft aria-[current=page]:text-brand-darker"
                >
                  {t.niches[slug].name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="order-2 shrink-0 md:order-3">
          <SearchBox
            locale={locale}
            t={t.search}
            nicheNames={Object.fromEntries((Object.keys(NICHES) as NicheSlug[]).map((s) => [s, t.niches[s].name])) as Record<NicheSlug, string>}
          />
        </div>
        <div className="order-2 shrink-0 md:order-4">
          {/* usePathname needs a Suspense boundary on routes with request-time params. */}
          <Suspense fallback={<LanguageMenu locale={locale} label={t.nav.language} path={path} />}>
            <LanguageMenu locale={locale} label={t.nav.language} path={path} />
          </Suspense>
        </div>
      </div>
    </StickyHeader>
  );
}
