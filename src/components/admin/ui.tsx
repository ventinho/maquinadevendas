import Link from "next/link";
import type { ReactNode } from "react";

// Operate register of the violet world: same tokens as the portal, denser rows, quieter radii.
export const th = "px-3 py-2 text-left text-[11px] font-bold uppercase tracking-[0.04em] whitespace-nowrap";
export const thNum = `${th} text-right`;
export const td = "px-3 py-2 align-top";
export const tdNum = "px-3 py-2 text-right align-top whitespace-nowrap tabular-nums";
export const row = "border-b border-rule last:border-b-0";
export const input =
  "w-full rounded-lg border border-rule bg-surface px-2.5 py-2 text-base sm:py-1.5 sm:text-sm aria-invalid:border-brand-darker aria-invalid:border-2 focus-visible:outline-offset-0";
export const btn =
  "inline-flex min-h-11 items-center justify-center rounded-full bg-brand-deep px-4 py-1.5 sm:min-h-0 text-[13px] font-semibold text-white no-underline transition-colors duration-150 hover:bg-brand-darker disabled:opacity-50";
export const btnQuiet =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-rule bg-surface px-4 py-1.5 sm:min-h-0 text-[13px] font-semibold no-underline transition-colors duration-150 hover:border-brand hover:bg-band disabled:opacity-50";
export const btnMini =
  "min-h-11 rounded-md border border-rule bg-surface px-3 py-0.5 text-xs sm:min-h-0 sm:px-2 font-semibold whitespace-nowrap transition-colors duration-150 enabled:hover:bg-band disabled:cursor-not-allowed disabled:opacity-40";

export function PageHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <h1 className="text-[28px] leading-tight font-extrabold tracking-[-0.02em] sm:text-[34px]">{title}</h1>
      {children}
    </div>
  );
}

export function SectionHead({ title, note }: { title: string; note?: ReactNode }) {
  return (
    <div className="mt-12 mb-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b-2 border-brand pb-1.5">
      <h2 className="text-lg font-extrabold tracking-[-0.01em]">{title}</h2>
      {note && <p className="text-[13px] text-ink-soft">{note}</p>}
    </div>
  );
}

/** Link segments that keep state in the URL (?days=30), styled like the portal tabs. */
export function Segments({ label, items }: { label: string; items: { href: string; label: string; current: boolean }[] }) {
  return (
    <nav aria-label={label} className="scroll-x max-w-full overflow-x-auto">
      <ul className="flex w-max overflow-hidden rounded-full border border-rule bg-surface text-[13px]">
        {items.map((it) => (
          <li key={it.href} className="border-r border-rule last:border-r-0">
            <Link
              href={it.href}
              scroll={false}
              aria-current={it.current ? "page" : undefined}
              className="flex min-h-11 items-center px-3 py-1.5 font-semibold whitespace-nowrap sm:min-h-0 no-underline hover:bg-band aria-[current=page]:bg-brand-deep aria-[current=page]:text-white"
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
      ? "bg-brand-soft text-brand-darker"
      : status === "FAILED"
        ? "bg-alert text-white"
        : "border border-rule text-ink-soft";
  return <span className={`inline-block rounded-full px-2 py-px text-[11px] font-bold tracking-[0.04em] uppercase ${style}`}>{STATUS_LABEL[status] ?? status.toLowerCase()}</span>;
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div aria-busy="true" aria-label="A carregar" className="space-y-2">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-7 animate-pulse rounded-md bg-band" />
      ))}
    </div>
  );
}

export const NICHE_LABEL = { B2B_SAAS: "Software B2B", WOMENS_WELLNESS: "Bem-estar", PETS: "Animais", LANGUAGES: "Línguas" } as const;

export const STATUS_LABEL: Record<string, string> = {
  PUBLISHED: "publicado",
  DRAFT: "rascunho",
  PAUSED: "pausado",
  SUCCESS: "sucesso",
  FAILED: "falhou",
  SKIPPED: "ignorado",
};
