"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

const ITEMS = [
  { href: "/admin", label: "Resumo" },
  { href: "/admin/estatisticas", label: "Estatísticas" },
  { href: "/admin/products", label: "Produtos" },
  { href: "/admin/tabs", label: "Tabs" },
  { href: "/admin/atividade", label: "Atividade" },
  { href: "/admin/agents", label: "Agentes" },
  { href: "/admin/videos", label: "Vídeos" },
  { href: "/admin/emails", label: "Emails" },
  { href: "/admin/espiao", label: "Espião" },
  { href: "/admin/cerebro", label: "Cérebro" },
  { href: "/admin/ideias", label: "Ideias" },
  { href: "/admin/conta", label: "Conta" },
];

const isCurrent = (href: string, path: string) => (href === "/admin" ? path === "/admin" : path.startsWith(href));

export function AdminNav({ vertical = false }: { vertical?: boolean }) {
  return <NavList path={usePathname()} vertical={vertical} />;
}

/**
 * Path-less render is the Suspense fallback while the URL streams in.
 * A highlight slides to the current item (vertical: dark sidebar; horizontal: the mobile header strip).
 */
export function NavList({ path, vertical = false }: { path: string; vertical?: boolean }) {
  const list = useRef<HTMLUListElement>(null);
  const [box, setBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  // Transitions start only after the first placement, so the highlight never flies in from the corner on load.
  const [ready, setReady] = useState(false);
  const active = ITEMS.findIndex((it) => isCurrent(it.href, path));

  useLayoutEffect(() => {
    const ul = list.current;
    const el = active < 0 ? undefined : (ul?.children[active + 1] as HTMLElement | undefined);
    if (!ul || !el) return;
    // ResizeObserver also fires once on observe, which gives the first measurement.
    let frame = 0;
    const ro = new ResizeObserver(() => {
      setBox({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight });
      frame = requestAnimationFrame(() => setReady(true));
    });
    // The link itself too: its width changes when the web font swaps in, while the list may not resize.
    ro.observe(ul);
    ro.observe(el);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [active]);

  const linkClass = vertical
    ? "relative z-10 flex items-center gap-3 rounded-xl px-3 py-2 text-[14.5px] font-semibold no-underline text-[#cfc4ef] transition-colors duration-200 hover:text-white aria-[current=page]:text-white"
    : "relative z-10 block rounded-full px-3 py-2.5 text-sm font-semibold whitespace-nowrap no-underline transition-colors duration-200 hover:text-brand-darker aria-[current=page]:text-white";

  // Until the highlight has measured (and without JS) the current link paints its own background.
  const fallback = box ? "" : vertical ? " aria-[current=page]:bg-brand" : " aria-[current=page]:bg-brand-deep";

  return (
    <nav aria-label="Gestão">
      <ul ref={list} className={vertical ? "relative flex flex-col gap-0.5" : "scroll-x relative flex gap-1 overflow-x-auto"}>
        <li
          aria-hidden
          className={`pointer-events-none absolute top-0 left-0 ${ready ? "transition-[transform,width,height] duration-500 ease-[var(--ease-out-expo)]" : ""} ${
            vertical ? "rounded-xl bg-brand shadow-[0_8px_20px_-10px_rgb(124_58_237/0.9)]" : "rounded-full bg-brand-deep"
          }`}
          style={box && active >= 0 ? { transform: `translate(${box.x}px, ${box.y}px)`, width: box.w, height: box.h } : { opacity: 0 }}
        />
        {ITEMS.map((it) => (
          <li key={it.href}>
            <Link href={it.href} aria-current={isCurrent(it.href, path) ? "page" : undefined} className={linkClass + fallback}>
              {vertical && <Dot />}
              {it.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Dot(): ReactNode {
  return <span aria-hidden className="size-1.5 rounded-full bg-current opacity-60" />;
}
