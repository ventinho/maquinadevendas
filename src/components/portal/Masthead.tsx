import Link from "next/link";
import { BRAND, NICHES, type NicheSlug } from "@/lib/site";

export function Masthead({ current }: { current?: NicheSlug }) {
  return (
    <header className="border-b-4 border-report">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-8 gap-y-3 px-5 py-4 sm:px-12">
        <Link
          href="/"
          className="text-[28px] leading-none font-extrabold uppercase tracking-[0.01em] [font-stretch:75%] no-underline"
        >
          {BRAND} <span className="text-report">Reports</span>
        </Link>
        <nav aria-label="Sections">
          <ul className="flex gap-6 text-sm">
            {(Object.keys(NICHES) as NicheSlug[]).map((slug) => (
              <li key={slug}>
                <Link
                  href={`/${slug}`}
                  aria-current={slug === current ? "page" : undefined}
                  className="no-underline hover:underline aria-[current=page]:font-bold aria-[current=page]:underline"
                >
                  {NICHES[slug].name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
