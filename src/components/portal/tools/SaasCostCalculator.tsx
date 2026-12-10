"use client";

import { useId, useState } from "react";
import type { Messages } from "@/lib/i18n/messages";
import { fmt } from "@/lib/i18n/format";
import { saasCost } from "@/lib/tools/saas-cost";

type Row = { key: number; name: string; price: string; pricing: "seat" | "flat"; billing: "monthly" | "annual" };

const field = "w-full rounded-lg border border-rule bg-surface px-3 py-2.5 text-base outline-none transition-[border-color,box-shadow] hover:border-lilac focus:border-brand focus:ring-3 focus:ring-brand-soft";
const labelCls = "block text-[13px] font-semibold text-ink-soft";
const toNum = (s: string) => Number(s.replace(",", ".")) || 0;

export function SaasCostCalculator({ locale, t }: { locale: string; t: Messages["tools"]["saas"] }) {
  const id = useId();
  const [team, setTeam] = useState("5");
  const [discount, setDiscount] = useState("15");
  const [rows, setRows] = useState<Row[]>([{ key: 1, name: "", price: "", pricing: "seat", billing: "monthly" }]);
  const [next, setNext] = useState(2);

  const set = (key: number, patch: Partial<Row>) => setRows((r) => r.map((x) => (x.key === key ? { ...x, ...patch } : x)));
  const res = saasCost(rows.map((r) => ({ price: toNum(r.price), pricing: r.pricing, billing: r.billing })), toNum(team), toNum(discount));
  const num = new Intl.NumberFormat(locale, { maximumFractionDigits: 2, minimumFractionDigits: 2 });
  const nameOf = (r: Row, i: number) => r.name.trim() || fmt(t.defaultName, { n: String(i + 1) });

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px] lg:items-start">
      <div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label>
            <span className={labelCls}>{t.team}</span>
            <input type="number" inputMode="numeric" min={1} step={1} value={team} onChange={(e) => setTeam(e.target.value)} className={`${field} mt-1 tabular-nums`} />
          </label>
          <label>
            <span className={labelCls}>{t.discount}</span>
            <input type="number" inputMode="decimal" min={0} max={100} step="any" value={discount} onChange={(e) => setDiscount(e.target.value)} aria-describedby={`${id}-hint`} className={`${field} mt-1 tabular-nums`} />
          </label>
        </div>
        <p id={`${id}-hint`} className="mt-2 text-[13px] text-ink-soft">{t.discountHint}</p>

        <h2 className="mt-8 text-lg font-extrabold">{t.toolsTitle}</h2>
        <ul className="mt-3 space-y-3">
          {rows.map((r, i) => (
            <li key={r.key} className="rounded-2xl border border-rule bg-surface p-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <label>
                  <span className={labelCls}>{t.toolName}</span>
                  <input type="text" maxLength={60} value={r.name} placeholder={fmt(t.defaultName, { n: String(i + 1) })} onChange={(e) => set(r.key, { name: e.target.value })} className={`${field} mt-1`} />
                </label>
                <label>
                  <span className={labelCls}>{t.price}</span>
                  <input type="number" inputMode="decimal" min={0} step="any" value={r.price} onChange={(e) => set(r.key, { price: e.target.value })} className={`${field} mt-1 tabular-nums`} />
                </label>
                <label>
                  <span className={labelCls}>{t.pricing}</span>
                  <select value={r.pricing} onChange={(e) => set(r.key, { pricing: e.target.value as Row["pricing"] })} className={`${field} mt-1`}>
                    <option value="seat">{t.perSeat}</option>
                    <option value="flat">{t.flat}</option>
                  </select>
                </label>
                <label>
                  <span className={labelCls}>{t.billing}</span>
                  <select value={r.billing} onChange={(e) => set(r.key, { billing: e.target.value as Row["billing"] })} className={`${field} mt-1`}>
                    <option value="monthly">{t.monthly}</option>
                    <option value="annual">{t.annual}</option>
                  </select>
                </label>
              </div>
              {rows.length > 1 && (
                <button type="button" onClick={() => setRows((x) => x.filter((y) => y.key !== r.key))} className="mt-3 -mb-2 py-2 text-[14px] font-semibold text-brand-deep underline-offset-2 hover:underline">
                  {fmt(t.remove, { name: nameOf(r, i) })}
                </button>
              )}
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => {
            setRows((x) => [...x, { key: next, name: "", price: "", pricing: "seat", billing: "monthly" }]);
            setNext(next + 1);
          }}
          className="mt-4 rounded-full border border-brand px-5 py-2.5 text-[15px] font-semibold text-brand-deep transition-colors hover:bg-brand-soft"
        >
          {t.add}
        </button>
      </div>

      <section aria-labelledby={`${id}-res`} className="rounded-2xl border border-rule bg-band p-5 lg:sticky lg:top-24">
        <h2 id={`${id}-res`} className="text-lg font-extrabold">{t.resultsTitle}</h2>
        <dl aria-live="polite" className="mt-4 space-y-4">
          {([
            [t.monthlyTotal, res.monthly, true],
            [t.annualTotal, res.annual, true],
            [t.perSeatCost, res.perSeat, false],
            [t.saving, res.saving, false],
          ] as const).map(([label, value, big]) => (
            <div key={label}>
              <dt className="text-[13px] font-semibold text-ink-soft">{label}</dt>
              <dd className={`tabular-nums ${big ? "text-3xl font-extrabold text-brand-darker" : "text-xl font-bold text-ink"}`}>{num.format(value)}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 text-[13px] leading-snug text-ink-soft">{t.note}</p>
      </section>
    </div>
  );
}
