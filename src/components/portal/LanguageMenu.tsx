"use client";

import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { LOCALES, LOCALE_INFO, localePath, splitLocale, type Locale } from "@/lib/i18n/config";
import { Flag } from "./Flag";
import { Check } from "./icons";

/**
 * Language dropdown: a disclosure button and a list of real links (each language is its own URL),
 * so it works without JS as plain links once open, and search engines see the same pages via hreflang.
 * Keyboard: Enter/Space opens, arrows move, Escape closes and returns focus, Tab out closes.
 */
export function LanguageMenu({ locale, label, path: fallbackPath = "/" }: { locale: Locale; label: string; path?: string }) {
  const pathname = usePathname();
  // "" only in the Suspense fallback, where the caller passes the page path. After hydration English pages
  // report the proxy's internal /en rewrite, which is never a public URL: strip it.
  const path = pathname ? splitLocale(pathname.replace(/^\/en(?=\/|$)/, "") || "/").path : fallbackPath;
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", outside);
    // Focus the current language so arrows start from it.
    root.current?.querySelector<HTMLElement>('[aria-current="true"]')?.focus();
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape" && open) {
      setOpen(false);
      button.current?.focus();
      return;
    }
    if (!open || (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Home" && e.key !== "End")) return;
    e.preventDefault();
    const links = [...(root.current?.querySelectorAll<HTMLElement>("a") ?? [])];
    const at = links.indexOf(document.activeElement as HTMLElement);
    const next =
      e.key === "Home" ? 0 : e.key === "End" ? links.length - 1 : (at + (e.key === "ArrowDown" ? 1 : -1) + links.length) % links.length;
    links[next]?.focus();
  };

  const current = LOCALE_INFO[locale];
  return (
    <div
      ref={root}
      onKeyDown={onKey}
      onBlur={(e) => !root.current?.contains(e.relatedTarget as Node) && setOpen(false)}
      className="relative"
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`${label}: ${current.name}`}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-2 rounded-full border border-rule bg-surface py-2.5 pr-2.5 pl-3 text-[14px] md:py-1.5 font-semibold shadow-soft transition-colors duration-200 hover:border-brand aria-expanded:border-brand"
      >
        <Flag code={current.flag} />
        <span className="hidden sm:inline">{current.name}</span>
        <span className="uppercase sm:hidden">{locale === "pt-br" ? "PT" : locale}</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" aria-hidden className={`text-ink-soft transition-transform duration-300 ease-[var(--ease-out-expo)] ${open ? "rotate-180" : ""}`}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      <ul
        id={listId}
        hidden={!open}
        className="pop absolute right-0 z-50 mt-2 w-64 rounded-2xl border border-rule bg-surface p-1.5 shadow-lift"
      >
        {LOCALES.map((l) => {
          const info = LOCALE_INFO[l];
          const href = localePath(l, path);
          return (
            <li key={l}>
              <a
                href={href}
                hrefLang={info.hreflang}
                lang={info.hreflang}
                aria-current={l === locale ? "true" : undefined}
                // Keep the open category (?tab=…) when switching language.
                onClick={(e) => (e.currentTarget.href = href + location.search)}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-semibold no-underline transition-colors duration-200 hover:bg-band focus-visible:bg-band aria-[current=true]:bg-brand-soft aria-[current=true]:text-brand-darker"
              >
                <Flag code={info.flag} />
                <span className="flex-1">{info.name}</span>
                {l === locale && <Check width={16} height={16} className="text-brand-deep" />}
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
