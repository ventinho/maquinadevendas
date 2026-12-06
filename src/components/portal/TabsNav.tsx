import Link from "next/link";

type Tab = { slug: string; name: string; count: number };

// Links, not an ARIA tablist: each tab is a real URL (?tab=slug) that can be shared and indexed.
export function TabsNav({ base, tabs, active }: { base: string; tabs: Tab[]; active: string }) {
  return (
    <nav aria-label="Categories" className="border-b border-ink">
      <ul className="scroll-x mx-auto flex max-w-[1440px] overflow-x-auto px-5 sm:px-12">
        {tabs.map((tab) => (
          <li key={tab.slug} className="shrink-0">
            <Link
              href={`${base}?tab=${tab.slug}`}
              scroll={false}
              aria-current={tab.slug === active ? "page" : undefined}
              className="flex items-baseline gap-1.5 px-4 py-3.5 text-sm font-semibold no-underline transition-colors duration-150 hover:bg-band aria-[current=page]:bg-ink aria-[current=page]:text-paper"
            >
              {tab.name}
              <span className="text-xs font-normal opacity-75">{tab.count}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
