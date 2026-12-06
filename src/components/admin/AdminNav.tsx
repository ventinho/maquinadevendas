"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/tabs", label: "Tabs" },
  { href: "/admin/agents", label: "Agents" },
];

export function AdminNav() {
  return <NavList path={usePathname()} />;
}

/** Path-less render is the Suspense fallback while the URL streams in. */
export function NavList({ path }: { path: string }) {
  return (
    <nav aria-label="Operations">
      <ul className="flex gap-1 text-sm">
        {ITEMS.map((it) => {
          const current = it.href === "/admin" ? path === "/admin" : path.startsWith(it.href);
          return (
            <li key={it.href}>
              <Link
                href={it.href}
                aria-current={current ? "page" : undefined}
                className="block px-2.5 py-1 font-semibold no-underline hover:bg-band aria-[current=page]:bg-ink aria-[current=page]:text-paper"
              >
                {it.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
