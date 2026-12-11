"use client";

import Link from "next/link";
import type { ComponentType, SVGProps } from "react";
import type { NicheSlug } from "@/lib/site";
import { Briefcase, Check, Leaf, Paw, Speech } from "./icons";
import { useDropdown } from "./useDropdown";

const ICON: Record<NicheSlug, ComponentType<SVGProps<SVGSVGElement>>> = { "b2b-saas": Briefcase, "womens-wellness": Leaf, pets: Paw, languages: Speech };

type Item = { slug: NicheSlug; name: string; scope: string; href: string };

/** Niche picker: one button (current niche or "Sections"), a panel of the niches as real links with icon and scope.
 * Full width under the header row on phones, a two-column panel on wider screens. */
export function NicheMenu({ items, current, label }: { items: Item[]; current?: NicheSlug; label: string }) {
  const { open, setOpen, listId, rootProps, buttonProps } = useDropdown();
  const active = items.find((i) => i.slug === current);
  const ActiveIcon = active ? ICON[active.slug] : null;
  return (
    <div {...rootProps} className="relative">
      <button
        {...buttonProps}
        aria-label={active ? `${label}: ${active.name}` : label}
        className="flex w-full items-center gap-2.5 rounded-full border border-rule bg-surface py-2.5 pr-3 pl-3.5 text-[15px] font-semibold shadow-soft transition-colors duration-200 hover:border-brand aria-expanded:border-brand md:w-auto md:py-1.5"
      >
        {ActiveIcon ? <ActiveIcon className="text-brand-deep" /> : <Grid className="text-brand-deep" />}
        <span className="flex-1 truncate text-left">{active ? active.name : label}</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" aria-hidden className={`shrink-0 text-ink-soft transition-transform duration-300 ease-[var(--ease-out-expo)] ${open ? "rotate-180" : ""}`}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      <ul
        id={listId}
        hidden={!open}
        className="pop absolute left-0 z-50 mt-2 grid w-full gap-1 rounded-3xl border border-rule bg-surface p-2 shadow-lift md:w-[600px] md:grid-cols-2"
      >
        {items.map((i) => {
          const Icon = ICON[i.slug];
          const here = i.slug === current;
          return (
            <li key={i.slug}>
              <Link
                href={i.href}
                aria-current={here ? "page" : undefined}
                onClick={() => setOpen(false)}
                className="group flex h-full items-start gap-3.5 rounded-2xl p-3.5 no-underline transition-colors duration-200 hover:bg-band focus-visible:bg-band aria-[current=page]:bg-brand-soft"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand-deep transition-colors duration-200 group-hover:bg-brand group-hover:text-white group-aria-[current=page]:bg-brand group-aria-[current=page]:text-white">
                  <Icon width={20} height={20} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 text-[15px] font-bold text-ink group-aria-[current=page]:text-brand-darker">
                    {i.name}
                    {here && <Check width={15} height={15} className="text-brand-deep" />}
                  </span>
                  <span className="mt-0.5 line-clamp-2 block text-[13px] leading-snug text-ink-soft">{i.scope}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const Grid = (p: SVGProps<SVGSVGElement>) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden {...p}>
    <rect x="3" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" />
    <rect x="14" y="14" width="7" height="7" rx="1.5" />
  </svg>
);
