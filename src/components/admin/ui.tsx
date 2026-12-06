import Link from "next/link";
import type { ReactNode } from "react";

// Operate register of the test-report world: same ink, rules and condensed heads, denser rows, no red.
export const th = "px-3 py-2 text-left text-[11px] font-bold uppercase tracking-[0.04em] whitespace-nowrap [font-stretch:85%]";
export const thNum = `${th} text-right`;
export const td = "px-3 py-2 align-top";
export const tdNum = "px-3 py-2 text-right align-top whitespace-nowrap";
export const row = "border-b border-rule last:border-b-0";
export const input =
  "w-full border border-ink-soft bg-paper px-2.5 py-1.5 text-sm aria-invalid:border-ink aria-invalid:border-2 focus-visible:outline-offset-0";
export const btn =
  "inline-flex items-center justify-center border border-ink bg-ink px-3 py-1.5 text-[13px] font-semibold text-paper no-underline transition-colors duration-150 hover:bg-ink-soft disabled:opacity-50";
export const btnQuiet =
  "inline-flex items-center justify-center border border-ink px-3 py-1.5 text-[13px] font-semibold no-underline transition-colors duration-150 hover:bg-band disabled:opacity-50";
export const btnMini =
  "border border-ink-soft px-2 py-0.5 text-xs font-semibold whitespace-nowrap transition-colors duration-150 enabled:hover:bg-band disabled:cursor-not-allowed disabled:opacity-40";

export function PageHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <h1 className="text-[34px] leading-none font-extrabold uppercase [font-stretch:78%]">{title}</h1>
      {children}
    </div>
  );
}

export function SectionHead({ title, note }: { title: string; note?: ReactNode }) {
  return (
    <div className="mt-12 mb-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b-2 border-ink pb-1.5">
      <h2 className="text-lg font-extrabold uppercase [font-stretch:80%]">{title}</h2>
      {note && <p className="text-[13px] text-ink-soft">{note}</p>}
    </div>
  );
}

/** Link segments that keep state in the URL (?days=30), styled like the portal tabs. */
export function Segments({ label, items }: { label: string; items: { href: string; label: string; current: boolean }[] }) {
  return (
    <nav aria-label={label}>
      <ul className="flex border border-ink text-[13px]">
        {items.map((it) => (
          <li key={it.href} className="border-r border-ink last:border-r-0">
            <Link
              href={it.href}
              scroll={false}
              aria-current={it.current ? "page" : undefined}
              className="block px-3 py-1.5 font-semibold whitespace-nowrap no-underline hover:bg-band aria-[current=page]:bg-ink aria-[current=page]:text-paper"
            >
              {it.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function StatusMark({ status }: { status: string }) {
  const style =
    status === "PUBLISHED" || status === "SUCCESS"
      ? "bg-ink text-paper"
      : status === "FAILED"
        ? "border border-ink font-extrabold"
        : "border border-ink-soft text-ink-soft";
  return <span className={`inline-block px-1.5 py-px text-[11px] font-bold tracking-[0.04em] uppercase ${style}`}>{status.toLowerCase()}</span>;
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div aria-busy="true" aria-label="Loading" className="space-y-2">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-7 bg-band" />
      ))}
    </div>
  );
}

export const NICHE_LABEL = { B2B_SAAS: "B2B software", WOMENS_WELLNESS: "Wellness" } as const;
