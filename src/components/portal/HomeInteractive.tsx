"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ProductImage } from "./ProductImage";
import { ArrowRight, Check, ExternalLink } from "./icons";
import type { Messages } from "@/lib/i18n/messages/en";
import { fmt } from "@/lib/i18n/format";
import { outboundHref, splitLocale } from "@/lib/i18n/config";

/** Client copy for these widgets, passed from the server page. */
export type HomeUi = Messages["homeUi"];

/** Serializable product facts passed from the server. Every field comes from the database. */
export type OfferItem = {
  id: string;
  href: string;
  title: string;
  summary: string;
  bestFor: string;
  imageUrl: string | null;
  price: string | null;
  niche: string; // URL slug
  nicheName: string;
  tabSlug: string;
  tabName: string;
  pros: string[];
  sample: boolean;
};

export type NicheOption = { slug: string; name: string; href: string; items: OfferItem[] };

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

const btnPrimary =
  "group inline-flex items-center justify-center gap-2 rounded-full bg-brand-deep px-5 py-3 text-[14.5px] font-bold text-white no-underline shadow-soft transition-[background-color,transform,box-shadow] duration-300 ease-[var(--ease-out-expo)] hover:-translate-y-0.5 hover:bg-brand-darker hover:shadow-lift";

function OfferLink({ id, className = btnPrimary, children }: { id: string; className?: string; children: ReactNode }) {
  return (
    <a href={outboundHref(id, splitLocale(usePathname()).locale)} rel="sponsored nofollow noopener" className={className}>
      {children}
      <ExternalLink width={15} height={15} className="transition-transform duration-300 group-hover:translate-x-0.5" />
    </a>
  );
}

/** Number that counts up the first time it scrolls into view. Server markup already holds the final value. */
export function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(value);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    let raf = 0;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (t: number) => {
        const k = Math.min(1, (t - t0) / 1000);
        setN(Math.round(value * (1 - Math.pow(1 - k, 3))));
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value]);
  return (
    <span ref={ref} className="tabular-nums">
      {n}
    </span>
  );
}

/** Small perspective tilt that follows a mouse pointer. Off for touch and reduced motion. */
export function Tilt({ children, className = "", max = 5 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={ref}
      className={`transition-transform duration-300 ease-[var(--ease-out-expo)] will-change-transform ${className}`}
      onPointerMove={(e) => {
        const el = ref.current;
        if (!el || e.pointerType !== "mouse" || reduced()) return;
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateX(${(-py * max).toFixed(2)}deg) rotateY(${(px * max).toFixed(2)}deg)`;
      }}
      onPointerLeave={() => {
        if (ref.current) ref.current.style.transform = "";
      }}
    >
      {children}
    </div>
  );
}

/** Reading progress bar pinned to the top edge. */
export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const on = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      ref.current?.style.setProperty("transform", `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`);
    };
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px]">
      <div ref={ref} className="h-full origin-left bg-brand" style={{ transform: "scaleX(0)" }} />
    </div>
  );
}

/** Mobile-only bar that appears after the hero and leaves again near the footer. */
export function StickyCta({ label }: { label: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => {
      const left = document.documentElement.scrollHeight - scrollY - innerHeight;
      setShow(scrollY > 640 && left > 520);
    };
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  return (
    <div
      data-show={show}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-rule bg-paper/95 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur transition-[transform,visibility] duration-500 ease-[var(--ease-out-expo)] data-[show=false]:invisible data-[show=false]:translate-y-full md:hidden"
    >
      <a href="#offers" className={`${btnPrimary} w-full`}>
        {label}
        <ArrowRight width={16} height={16} />
      </a>
    </div>
  );
}

/** Hero panel: switch niche, pick a product, see its real facts and a tracked offer link. */
export function NicheShowcase({ niches, t }: { niches: NicheOption[]; t: HomeUi }) {
  const [ni, setNi] = useState(() => Math.max(0, niches.findIndex((n) => n.items.length > 0)));
  const [pi, setPi] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const niche = niches[ni];
  const shown = niche.items.slice(0, 3);
  const p = shown[pi] ?? shown[0];

  const onKey = (e: KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const next = e.key === "Home" ? 0 : e.key === "End" ? niches.length - 1 : (ni + step + niches.length) % niches.length;
    setNi(next);
    setPi(0);
    tabRefs.current[next]?.focus();
  };

  return (
    <Tilt max={3} className="w-full max-w-[540px] justify-self-center lg:justify-self-end">
      <div className="rounded-3xl border border-rule bg-surface p-3 shadow-lift sm:p-4">
        <div role="tablist" aria-label={t.chooseNiche} onKeyDown={onKey} className="flex gap-1 rounded-full bg-band p-1">
          {niches.map((n, i) => (
            <button
              key={n.slug}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              role="tab"
              id={`showcase-tab-${n.slug}`}
              aria-selected={i === ni}
              aria-controls="showcase-panel"
              tabIndex={i === ni ? 0 : -1}
              onClick={() => {
                setNi(i);
                setPi(0);
              }}
              className="min-h-11 flex-1 rounded-full px-3 py-2 text-[13.5px] font-bold transition-colors duration-300 aria-selected:bg-brand-deep aria-selected:text-white aria-selected:shadow-soft [&[aria-selected=false]]:text-ink-soft [&[aria-selected=false]]:hover:text-ink"
            >
              {n.name}
            </button>
          ))}
        </div>

        <div id="showcase-panel" role="tabpanel" aria-labelledby={`showcase-tab-${niche.slug}`} className="mt-3">
          {p ? (
            <div key={p.id} className="pop">
              <div className="overflow-hidden rounded-2xl border border-rule">
                <ProductImage src={p.imageUrl} title={p.title} className="aspect-[16/9] w-full" />
              </div>
              <div className="px-1 pt-4 pb-1 sm:px-2">
                <p className="text-[12.5px] font-semibold text-ink-soft">{p.tabName}</p>
                <div className="mt-1 flex items-start justify-between gap-4">
                  <h2 className="text-xl leading-tight font-extrabold tracking-[-0.015em] sm:text-2xl">{p.title}</h2>
                  {p.price && <span className="shrink-0 pt-0.5 text-lg font-extrabold text-brand-darker tabular-nums">{p.price}</span>}
                </div>
                <p className="mt-2 text-[14.5px] text-ink-soft">
                  <span className="font-semibold text-ink">{t.bestFor}</span> {p.bestFor}
                </p>
                {p.pros.length > 0 && (
                  <ul className="mt-3 space-y-1.5 text-[14px]">
                    {p.pros.slice(0, 3).map((x) => (
                      <li key={x} className="flex gap-2">
                        <Check width={16} height={16} className="mt-0.5 shrink-0 text-brand-deep" />
                        <span>{x}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <OfferLink id={p.id}>{t.seeOffer}</OfferLink>
                  <Link href={p.href} className="inline-flex min-h-11 items-center gap-1.5 text-[14.5px] font-bold text-brand-darker no-underline hover:underline">
                    {t.readComparison} <ArrowRight width={15} height={15} />
                  </Link>
                </div>
                {p.sample && <p className="mt-3 text-[12.5px] font-semibold text-brand-darker">{t.sampleProduct}</p>}
              </div>
              {shown.length > 1 && (
                <div role="group" aria-label={fmt(t.moreIn, { niche: niche.name })} className="mt-4 flex flex-wrap gap-2 border-t border-rule pt-3">
                  {shown.map((s, i) => (
                    <button
                      key={s.id}
                      type="button"
                      aria-pressed={i === pi}
                      onClick={() => setPi(i)}
                      className="min-h-11 max-w-full truncate rounded-full border border-rule px-3 py-1 text-[13px] font-semibold transition-colors duration-200 hover:border-brand aria-pressed:border-brand-deep aria-pressed:bg-brand-soft aria-pressed:text-brand-darker"
                    >
                      {s.title}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl bg-band p-6">
              <p className="font-bold">{fmt(t.preparing, { niche: niche.name })}</p>
              <Link href={niche.href} className="mt-3 inline-flex items-center gap-1.5 font-bold text-brand-darker">
                {t.openCategory} <ArrowRight width={15} height={15} />
              </Link>
            </div>
          )}
        </div>
      </div>
    </Tilt>
  );
}

/** "What do you need?" chooser: category chips filter the offers on the client. First match is featured. */
export function OfferFinder({ items, t }: { items: OfferItem[]; t: HomeUi }) {
  const [cat, setCat] = useState("all");

  const cats: { key: string; label: string; niche: string; count: number }[] = [];
  for (const it of items) {
    const key = `${it.niche}/${it.tabSlug}`;
    const found = cats.find((c) => c.key === key);
    if (found) found.count++;
    else cats.push({ key, label: it.tabName, niche: it.nicheName, count: 1 });
  }

  const visible = cat === "all" ? items : items.filter((i) => `${i.niche}/${i.tabSlug}` === cat);
  const [feat, ...rest] = visible;

  return (
    <div>
      <div role="group" aria-labelledby="finder-label" className="mt-6">
        <p id="finder-label" className="text-[14px] font-semibold text-ink-soft">
          {t.finderLabel}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {[{ key: "all", label: t.allOffers, niche: "", count: items.length }, ...cats].map((c) => (
            <button
              key={c.key}
              type="button"
              aria-pressed={cat === c.key}
              onClick={() => setCat(c.key)}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-rule bg-surface px-4 py-2 text-[14px] font-semibold transition-[background-color,border-color,color] duration-200 hover:border-brand aria-pressed:border-brand-deep aria-pressed:bg-brand-deep aria-pressed:text-white"
            >
              {c.label}
              <span className="text-[12px] opacity-75 tabular-nums">{c.count}</span>
            </button>
          ))}
        </div>
      </div>
      <p aria-live="polite" className="sr-only">
        {fmt(t.showing, { shown: visible.length, total: items.length })}
      </p>

      <div key={cat} className="pop mt-8">
        {feat && (
          <article className="relative grid overflow-hidden rounded-3xl border border-rule bg-surface shadow-soft transition-shadow duration-500 hover:shadow-lift md:grid-cols-[1fr_1.1fr]">
            <div className="border-b border-rule md:border-r md:border-b-0">
              <ProductImage src={feat.imageUrl} title={feat.title} className="aspect-[16/10] h-full w-full md:aspect-auto md:min-h-72" />
            </div>
            <div className="flex flex-col p-6 sm:p-9">
              <p className="text-[12.5px] font-semibold text-ink-soft">
                {feat.nicheName} · {feat.tabName}
              </p>
              <h3 className="mt-2 text-[clamp(1.5rem,2.6vw,2rem)] leading-tight font-extrabold tracking-[-0.02em]">
                <Link href={feat.href} className="no-underline hover:text-brand-deep">
                  {feat.title}
                </Link>
              </h3>
              <p className="mt-3 max-w-[56ch] text-ink-soft">{feat.summary}</p>
              <p className="mt-4 text-[15px]">
                <span className="font-semibold">{t.bestFor}</span> {feat.bestFor}
              </p>
              {feat.pros.length > 0 && (
                <ul className="mt-4 space-y-1.5 text-[14.5px]">
                  {feat.pros.slice(0, 3).map((x) => (
                    <li key={x} className="flex gap-2">
                      <Check width={16} height={16} className="mt-0.5 shrink-0 text-brand-deep" />
                      {x}
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-7">
                {feat.price && <span className="text-2xl font-extrabold tabular-nums">{feat.price}</span>}
                <OfferLink id={feat.id} className={`${btnPrimary} px-6 py-3 text-[15px]`}>
                  {t.seeOffer}
                </OfferLink>
                <Link href={feat.href} className="inline-flex min-h-11 items-center font-bold text-brand-darker no-underline hover:underline">
                  {t.fullComparison}
                </Link>
              </div>
              {feat.sample && <p className="mt-3 text-[12.5px] font-semibold text-brand-darker">{t.sampleFictional}</p>}
            </div>
          </article>
        )}

        {rest.length > 0 && (
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {rest.map((p) => (
              <li key={p.id}>
                <Tilt className="h-full">
                  <article className="group relative flex h-full flex-row overflow-hidden rounded-2xl sm:flex-col border border-rule bg-surface shadow-soft transition-[box-shadow,border-color] duration-500 hover:border-brand hover:shadow-lift">
                    {/* Phones: thumbnail beside the text, so eight offers do not become a 6000px column. */}
                    <div className="w-28 shrink-0 overflow-hidden border-r border-rule sm:w-auto sm:border-r-0 sm:border-b">
                      <ProductImage
                        src={p.imageUrl}
                        title={p.title}
                        className="h-full min-h-28 w-full sm:aspect-[4/3] sm:h-auto transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
                      />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col p-3.5 sm:p-4">
                      <p className="text-[12.5px] font-semibold text-ink-soft">{p.tabName}</p>
                      <h3 className="mt-1 text-[17px] leading-tight font-extrabold tracking-[-0.01em]">
                        <Link href={p.href} className="no-underline after:absolute after:inset-0 group-hover:text-brand-deep">
                          {p.title}
                        </Link>
                      </h3>
                      <p className="mt-2 line-clamp-2 text-sm text-ink-soft">{p.bestFor}</p>
                      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3 sm:flex-col sm:items-stretch sm:pt-4">
                        <span className="min-h-6 text-[16px] font-extrabold tabular-nums">{p.price ?? ""}</span>
                        <OfferLink id={p.id} className={`${btnPrimary} relative z-10 min-h-11 px-4 py-2 text-[13.5px] whitespace-nowrap`}>
                          {t.seeOffer}
                        </OfferLink>
                      </div>
                    </div>
                  </article>
                </Tilt>
              </li>
            ))}
          </ul>
        )}
        {visible.length === 0 && <p className="text-ink-soft">{t.noOffersInCategory}</p>}
      </div>
    </div>
  );
}
