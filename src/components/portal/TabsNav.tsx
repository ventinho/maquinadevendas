"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";

type Tab = { slug: string; name: string; count: number };

// Links, not an ARIA tablist: each tab is a real URL (?tab=slug) that can be shared and indexed.
// A pill slides behind the active link; without JS the active link is still filled by its own styles.
export function TabsNav({ base, tabs, active, label }: { base: string; tabs: Tab[]; active: string; label: string }) {
  const list = useRef<HTMLUListElement>(null);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const el = list.current?.querySelector<HTMLElement>('[aria-current="page"]');
      if (el) setPill({ x: el.offsetLeft, w: el.offsetWidth });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [active]);

  return (
    <nav aria-label={label} className="mx-auto max-w-[1320px] px-5 sm:px-10">
      <ul ref={list} className="scroll-x relative flex gap-1 overflow-x-auto rounded-2xl border border-rule bg-surface p-1.5 shadow-soft">
        {pill && (
          <li
            aria-hidden
            className="pointer-events-none absolute top-1.5 bottom-1.5 left-0 rounded-xl bg-brand-deep transition-[transform,width] duration-500 ease-[var(--ease-out-expo)]"
            style={{ transform: `translateX(${pill.x}px)`, width: pill.w }}
          />
        )}
        {tabs.map((tab) => (
          <li key={tab.slug} className="relative shrink-0">
            <Link
              href={`${base}?tab=${tab.slug}`}
              scroll={false}
              aria-current={tab.slug === active ? "page" : undefined}
              className={`flex items-baseline gap-2 rounded-xl px-4 py-2.5 text-[15px] font-semibold no-underline transition-colors duration-300 hover:bg-band aria-[current=page]:text-white aria-[current=page]:hover:bg-transparent ${pill ? "" : "aria-[current=page]:bg-brand-deep"}`}
            >
              {tab.name}
              <span className="rounded-full bg-black/5 px-1.5 text-xs font-bold tabular-nums [[aria-current=page]_&]:bg-white/20">
                {tab.count}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
