"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import type { Locale } from "@/lib/i18n/config";
import type { NicheSlug } from "@/lib/site";
import { SEARCH_MAX, SEARCH_MIN } from "@/lib/search";
import { ProductImage } from "./ProductImage";

type Result = { id: string; title: string; niche: NicheSlug; priceLabel: string | null; imageUrl: string | null; href: string };
type Labels = { label: string; placeholder: string; empty: string; open: string; close: string };

/**
 * Product search with suggestions as the user types (ARIA 1.2 combobox + listbox of links).
 * Keyboard: arrows move, Enter opens the highlighted product, Escape closes then clears.
 * Below md it collapses to an icon button that opens a full-width row.
 */
export function SearchBox({ locale, t, nicheNames }: { locale: Locale; t: Labels; nicheNames: Record<NicheSlug, string> }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [loaded, setLoaded] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [mobileOpen, setMobileOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();
  const query = q.trim();
  const ready = query.length >= SEARCH_MIN;

  useEffect(() => {
    if (!ready) return;
    const ctrl = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/search?${new URLSearchParams({ q: query, lang: locale })}`, { signal: ctrl.signal })
        .then((r) => (r.ok ? r.json() : { results: [] }))
        .then((d: { results: Result[] }) => {
          setResults(d.results);
          setLoaded(query);
          setActive(-1);
        })
        .catch(() => {});
    }, 180);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [query, ready, locale]);

  useEffect(() => {
    if (mobileOpen) input.current?.focus();
  }, [mobileOpen]);

  const shown = ready ? results : [];
  const expanded = open && ready && loaded !== "";
  const close = () => {
    setOpen(false);
    setActive(-1);
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      if (expanded) close();
      else if (q) setQ("");
      else setMobileOpen(false);
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!shown.length) return;
      e.preventDefault();
      setOpen(true);
      const step = e.key === "ArrowDown" ? 1 : -1;
      // Cycles through -1 (the input itself) and every option.
      setActive((a) => ((a + 1 + step + shown.length + 1) % (shown.length + 1)) - 1);
      return;
    }
    if (e.key === "Enter") {
      const pick = shown[active] ?? (shown.length === 1 ? shown[0] : undefined);
      if (pick) {
        e.preventDefault();
        router.push(pick.href);
        close();
        setMobileOpen(false);
      }
    }
  };

  return (
    <div
      ref={root}
      className="md:relative"
      onBlur={(e) => !root.current?.contains(e.relatedTarget as Node) && close()}
    >
      <button
        type="button"
        aria-label={mobileOpen ? t.close : t.open}
        aria-expanded={mobileOpen}
        onClick={() => setMobileOpen((o) => !o)}
        className="inline-flex size-11 items-center justify-center rounded-full border border-rule bg-surface text-ink shadow-soft transition-colors duration-200 hover:border-brand aria-expanded:border-brand md:hidden"
      >
        <SearchIcon />
      </button>
      <div
        role="search"
        className={`${mobileOpen ? "absolute inset-x-0 top-full z-50 border-b border-rule bg-paper px-5 py-3 shadow-soft" : "hidden"} md:static md:block md:border-0 md:bg-transparent md:p-0 md:shadow-none`}
      >
        <label className="relative block">
          <span className="sr-only">{t.label}</span>
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-soft">
            <SearchIcon />
          </span>
          <input
            ref={input}
            type="search"
            role="combobox"
            aria-expanded={expanded}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={expanded && active >= 0 ? `${listId}-${active}` : undefined}
            autoComplete="off"
            spellCheck={false}
            maxLength={SEARCH_MAX}
            placeholder={t.placeholder}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={onKey}
            className="w-full rounded-full border border-rule bg-surface py-2.5 pr-3 pl-9 text-base shadow-soft md:py-2 md:text-[15px] outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-ink-soft/80 hover:border-lilac focus:border-brand focus:ring-3 focus:ring-brand-soft md:w-56 lg:w-72"
          />
        </label>
        <ul
          id={listId}
          role="listbox"
          aria-label={t.label}
          hidden={!expanded}
          className="pop absolute inset-x-5 z-50 mt-2 max-h-[min(70vh,480px)] overflow-y-auto rounded-2xl border border-rule bg-surface p-1.5 shadow-lift md:inset-x-auto md:right-0 md:w-[min(420px,calc(100vw-2.5rem))]"
        >
          {shown.length === 0 ? (
            <li role="presentation" className="px-3 py-3 text-[15px] text-ink-soft">
              {t.empty}
            </li>
          ) : (
            shown.map((r, i) => (
              <li key={r.id} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
                <a
                  href={r.href}
                  tabIndex={-1}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => {
                    close();
                    setMobileOpen(false);
                  }}
                  data-active={i === active}
                  className="flex items-center gap-3 rounded-xl p-2 no-underline transition-colors duration-150 hover:bg-band data-[active=true]:bg-brand-soft"
                >
                  <span className="block size-14 shrink-0 overflow-hidden rounded-lg border border-rule">
                    <ProductImage src={r.imageUrl} title={r.title} className="size-full [&_span]:text-lg" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-semibold text-ink">{r.title}</span>
                    <span className="block truncate text-[13px] text-ink-soft">
                      {nicheNames[r.niche]}
                      {r.priceLabel && <span className="tabular-nums"> · {r.priceLabel}</span>}
                    </span>
                  </span>
                </a>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}

function SearchIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" aria-hidden>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}
