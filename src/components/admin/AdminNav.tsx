"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/admin", label: "Resumo" },
  { href: "/admin/products", label: "Produtos" },
  { href: "/admin/tabs", label: "Tabs" },
  { href: "/admin/atividade", label: "Atividade" },
  { href: "/admin/agents", label: "Agentes" },
  { href: "/admin/videos", label: "Vídeos" },
  { href: "/admin/conta", label: "Conta" },
];

export function AdminNav() {
  return <NavList path={usePathname()} />;
}

/** Path-less render is the Suspense fallback while the URL streams in. */
export function NavList({ path }: { path: string }) {
  return (
    <nav aria-label="Gestão">
      <ul className="scroll-x flex gap-1 overflow-x-auto text-sm">
        {ITEMS.map((it) => {
          const current = it.href === "/admin" ? path === "/admin" : path.startsWith(it.href);
          return (
            <li key={it.href}>
              <Link
                href={it.href}
                aria-current={current ? "page" : undefined}
                className="block rounded-full px-3 py-1.5 font-semibold whitespace-nowrap no-underline hover:bg-band aria-[current=page]:bg-brand-deep aria-[current=page]:text-white"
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
