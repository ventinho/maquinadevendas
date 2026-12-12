import Link from "next/link";
import { Suspense } from "react";
import { BRAND } from "@/lib/site";
import { localePath, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { StickyHeader } from "./effects";
import { LanguageMenu } from "./LanguageMenu";
import { Mark } from "./icons";

/** `path` (without locale) is the page's own address, used by the language menu until the URL is known. */
export function Masthead({ locale, path = "/" }: { locale: Locale; path?: string }) {
  const t = getMessages(locale);
  return (
    <StickyHeader>
      <div className="mx-auto flex max-w-[1320px] items-center gap-x-2 px-4 py-3.5 sm:gap-x-6 sm:px-10">
        <Link href={localePath(locale, "/")} className="mr-auto flex min-w-0 items-center gap-2.5 no-underline">
          <span className="shrink-0"><Mark /></span>
          <span className="truncate text-[19px] leading-none sm:text-[22px] font-extrabold tracking-[-0.02em]">{BRAND}</span>
        </Link>
        <nav aria-label={t.nav.tools}>
          <Link
            href={localePath(locale, "/tools")}
            aria-current={path.startsWith("/tools") ? "page" : undefined}
            className="inline-flex min-h-11 items-center rounded-full px-3 text-[14px] font-bold sm:px-4 sm:text-[15px] text-ink no-underline transition-colors hover:bg-brand-soft hover:text-brand-darker aria-[current=page]:bg-brand-soft aria-[current=page]:text-brand-darker"
          >
            {t.nav.tools}
          </Link>
        </nav>
        {/* usePathname needs a Suspense boundary on routes with request-time params. */}
        <Suspense fallback={<LanguageMenu locale={locale} label={t.nav.language} path={path} />}>
          <LanguageMenu locale={locale} label={t.nav.language} path={path} />
        </Suspense>
      </div>
    </StickyHeader>
  );
}
