"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { formatInt, formatUsd } from "@/lib/format";

export type Bucket = { short: string; full: string };
export type Series = { label: string; color: string; values: number[] };

const H = 220;
const PAD = { top: 12, right: 8, bottom: 26, left: 56 };

/** Topo arredondado (4 px) só no segmento de cima; a base fica rente ao eixo. */
function bar(x: number, y: number, w: number, h: number, round: boolean) {
  const r = round ? Math.min(4, w / 2, h) : 0;
  return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
}

/** Máximo "redondo" do eixo (1, 2, 2.5, 5 × 10^n) para linhas de grelha legíveis. */
function niceMax(v: number) {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  return ([1, 2, 2.5, 5, 10].find((m) => m * p >= v) ?? 10) * p;
}

/** Barras (empilhadas quando há várias séries) por dia/semana, com dica ao passar o rato ou com as setas do teclado. */
export function TimeBars({ title, buckets, series, unit }: { title: string; buckets: Bucket[]; series: Series[]; unit: "usd" | "int" }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(720);
  const [active, setActive] = useState<number | null>(null);
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const fmt = unit === "usd" ? formatUsd : formatInt;
  const fmtAxis = (n: number) => (unit === "usd" ? `${formatInt(n)} $` : formatInt(n));
  const totals = buckets.map((_, i) => series.reduce((s, x) => s + x.values[i], 0));
  const max = niceMax(Math.max(...totals));
  const plotW = width - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const step = plotW / buckets.length;
  const bw = Math.max(2, Math.min(28, step * 0.7));
  const y = (v: number) => PAD.top + plotH - (v / max) * plotH;
  const labelEvery = Math.ceil(buckets.length / Math.max(2, Math.floor(plotW / 72)));
  const grand = totals.reduce((a, b) => a + b, 0);

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight" && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const last = buckets.length - 1;
    setActive((a) =>
      e.key === "Home" ? 0 : e.key === "End" ? last : a === null ? last : Math.min(last, Math.max(0, a + (e.key === "ArrowRight" ? 1 : -1))),
    );
  };

  const tipLeft = active === null ? 0 : Math.min(Math.max(PAD.left + step * (active + 0.5), 90), width - 90);

  return (
    <figure className="min-w-0">
      <figcaption className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="text-sm font-bold">{title}</span>
        <span className="text-[13px] text-ink-soft tabular-nums">Total {fmt(grand)}</span>
      </figcaption>
      {series.length > 1 && (
        <ul className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft" aria-hidden="true">
          {series.map((s) => (
            <li key={s.label} className="flex items-center gap-1.5">
              <span className="inline-block size-2.5 rounded-[3px]" style={{ background: s.color }} />
              {s.label}
            </li>
          ))}
        </ul>
      )}
      <div
        ref={wrap}
        tabIndex={0}
        role="img"
        aria-label={`${title}: total ${fmt(grand)} em ${buckets.length} períodos. Use as setas para ver cada período; a tabela a seguir tem todos os valores.`}
        onKeyDown={onKey}
        onBlur={() => setActive(null)}
        onMouseLeave={() => setActive(null)}
        className="relative rounded-lg focus-visible:outline-offset-2"
      >
        <svg width={width} height={H} className="block" aria-hidden="true">
          {[0, 0.25, 0.5, 0.75, 1].map((f) => (
            <g key={f}>
              <line x1={PAD.left} x2={width - PAD.right} y1={y(max * f)} y2={y(max * f)} stroke="var(--color-rule)" strokeWidth={f === 0 ? 1.5 : 1} />
              <text x={PAD.left - 8} y={y(max * f)} dy="0.32em" textAnchor="end" className="fill-ink-soft text-[11px] tabular-nums">
                {fmtAxis(max * f)}
              </text>
            </g>
          ))}
          {active !== null && <rect x={PAD.left + step * active} y={PAD.top} width={step} height={plotH} fill="var(--color-band)" />}
          {buckets.map((b, i) => {
            const x = PAD.left + step * i + (step - bw) / 2;
            let base = 0;
            const top = series.findLastIndex((s) => s.values[i] > 0);
            return (
              <g key={i}>
                {series.map((s, si) => {
                  const v = s.values[i];
                  if (v <= 0) return null;
                  // 2 px de superfície entre segmentos empilhados.
                  const gap = base > 0 ? 2 : 0;
                  const y0 = y(base + v);
                  const h = Math.max(1, y(base) - y0 - gap);
                  base += v;
                  return <path key={s.label} d={bar(x, y0, bw, h, si === top)} fill={s.color} className="bar-grow" style={{ "--i": i } as React.CSSProperties} />;
                })}
                {i % labelEvery === 0 && (
                  <text x={x + bw / 2} y={H - 8} textAnchor="middle" className="fill-ink-soft text-[11px]">
                    {b.short}
                  </text>
                )}
                <rect x={PAD.left + step * i} y={PAD.top} width={step} height={plotH} fill="transparent" onMouseEnter={() => setActive(i)} />
              </g>
            );
          })}
        </svg>
        {active !== null && (
          <div
            className="pointer-events-none absolute top-1 z-10 -translate-x-1/2 rounded-lg border border-rule bg-surface px-3 py-2 text-xs shadow-sm"
            style={{ left: tipLeft }}
            aria-live="polite"
          >
            <p className="mb-1 font-bold whitespace-nowrap">{buckets[active].full}</p>
            {series.map((s) => (
              <p key={s.label} className="flex items-center justify-between gap-4 whitespace-nowrap">
                <span className="flex items-center gap-1.5 text-ink-soft">
                  <span className="inline-block size-2 rounded-[2px]" style={{ background: s.color }} />
                  {s.label}
                </span>
                <span className="font-semibold tabular-nums">{fmt(s.values[active])}</span>
              </p>
            ))}
          </div>
        )}
      </div>
      <details className="mt-2 text-xs">
        <summary className="cursor-pointer text-ink-soft">Ver dados em tabela</summary>
        <div className="scroll-x mt-2 max-h-64 overflow-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-rule">
                <th scope="col" className="py-1 pr-3 text-left font-bold">Período</th>
                {series.map((s) => (
                  <th key={s.label} scope="col" className="py-1 pl-3 text-right font-bold">{s.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {buckets.map((b, i) => (
                <tr key={i} className="border-b border-rule last:border-b-0">
                  <th scope="row" className="py-1 pr-3 text-left font-normal whitespace-nowrap">{b.full}</th>
                  {series.map((s) => (
                    <td key={s.label} className="py-1 pl-3 text-right tabular-nums">{fmt(s.values[i])}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
