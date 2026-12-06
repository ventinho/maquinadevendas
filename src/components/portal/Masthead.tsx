import Link from "next/link";
import { BRAND, NICHES, type NicheSlug } from "@/lib/site";
import { StickyHeader } from "./effects";
import { Mark } from "./icons";

export function Masthead({ current }: { current?: NicheSlug }) {
  return (
    <StickyHeader>
      <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-x-8 gap-y-2 px-5 py-3.5 sm:px-10">
        <Link href="/" className="flex items-center gap-2.5 no-underline">
          <Mark />
          <span className="text-[22px] leading-none font-extrabold tracking-[-0.02em]">{BRAND}</span>
        </Link>
        <nav aria-label="Sections">
          <ul className="flex gap-1 text-[15px]">
            {(Object.keys(NICHES) as NicheSlug[]).map((slug) => (
              <li key={slug}>
                <Link
                  href={`/${slug}`}
                  aria-current={slug === current ? "page" : undefined}
                  className="block rounded-full px-3.5 py-1.5 font-semibold no-underline transition-colors duration-200 hover:bg-band aria-[current=page]:bg-brand-soft aria-[current=page]:text-brand-darker"
                >
                  {NICHES[slug].name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </StickyHeader>
  );
}
