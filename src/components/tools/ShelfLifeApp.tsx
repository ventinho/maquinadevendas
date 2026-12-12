"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import type { Messages } from "@/lib/i18n/messages";
import { LOCALE_INFO, type Locale } from "@/lib/i18n/config";
import { fmt, plural } from "@/lib/i18n/format";
import { CATEGORIES, PAO_MONTHS, cleanItems, daysLeft, expiryOf, sortItems, statusOf, toCsv, toIcs, type Category, type Item, type Status } from "@/lib/tools/shelf-life";
import { Cross } from "@/components/portal/icons";
import { useLicense } from "./License";

type T = Messages["tools"]["shelf-life"]["app"];
const STORE = "shelf-life:items";
const CHANGED = "shelf-life:changed";
const subscribe = (cb: () => void) => {
  addEventListener("storage", cb);
  addEventListener(CHANGED, cb);
  return () => {
    removeEventListener("storage", cb);
    removeEventListener(CHANGED, cb);
  };
};
const never = () => () => {};

const localDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const TONE: Record<Status, string> = {
  ok: "bg-brand-soft text-brand-darker",
  soon: "bg-[#fff4d6] text-[#7a4b00]",
  expired: "bg-alert-soft text-alert",
};

function download(name: string, type: string, body: string) {
  const url = URL.createObjectURL(new Blob([body], { type }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ShelfLifeApp({ locale, limit, t, proLabel }: { locale: Locale; limit: number; t: T; proLabel: string }) {
  const { state } = useLicense();
  // Items live in localStorage; reading it through useSyncExternalStore keeps SSR and the first client render in step.
  const raw = useSyncExternalStore(subscribe, () => localStorage.getItem(STORE), () => null);
  const items = useMemo(() => {
    try {
      return cleanItems(JSON.parse(raw ?? "[]"));
    } catch {
      return [];
    }
  }, [raw]);
  const setItems = (next: (list: Item[]) => Item[]) => {
    localStorage.setItem(STORE, JSON.stringify(next(items)));
    dispatchEvent(new Event(CHANGED));
  };
  const today = useSyncExternalStore(never, localDay, () => "");
  const [form, setForm] = useState({ name: "", category: "skincare" as Category, opened: "", pao: 12, packExpiry: "" });
  const opened = form.opened || today;

  const date = useMemo(() => new Intl.DateTimeFormat(LOCALE_INFO[locale].hreflang, { dateStyle: "medium", timeZone: "UTC" }), [locale]);
  const show = (d: string) => date.format(new Date(`${d}T00:00:00Z`));
  const sorted = sortItems(items);
  const rows = today ? sorted.map((i) => ({ item: i, until: expiryOf(i), days: daysLeft(expiryOf(i), today) })) : [];
  const soon = rows.filter((r) => statusOf(r.days) === "soon").length;
  const expired = rows.filter((r) => statusOf(r.days) === "expired").length;
  const full = !state.pro && items.length >= limit;

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (full || !form.name.trim() || !opened) return;
    setItems((list) => [...list, ...cleanItems([{ id: crypto.randomUUID(), ...form, opened, packExpiry: form.packExpiry || undefined }])]);
    setForm((f) => ({ ...f, name: "", packExpiry: "" }));
  };

  const label = "block text-[13px] font-semibold text-ink-soft";
  const field = "mt-1.5 min-h-11 w-full rounded-xl border border-rule bg-surface px-3.5 text-[15px] text-ink focus:border-brand focus:outline-none";
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,22rem)_1fr]">
      <form onSubmit={add} className="self-start rounded-3xl border border-rule bg-surface p-6 shadow-soft">
        <h3 className="text-lg font-extrabold">{t.addTitle}</h3>
        <label className="mt-5 block">
          <span className={label}>{t.name}</span>
          <input required maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={t.namePlaceholder} className={field} />
        </label>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <label className="block">
            <span className={label}>{t.category}</span>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as Category })} className={field}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{t.categories[c]}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className={label}>{t.opened}</span>
            <input type="date" required max={today || undefined} value={opened} onChange={(e) => setForm({ ...form, opened: e.target.value })} className={field} />
          </label>
        </div>
        <fieldset className="mt-4">
          <legend className={label}>{t.pao}</legend>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {PAO_MONTHS.map((m) => (
              <label key={m} className="cursor-pointer">
                <input type="radio" name="pao" value={m} checked={form.pao === m} onChange={() => setForm({ ...form, pao: m })} className="peer sr-only" />
                <span className="inline-flex min-h-10 min-w-12 items-center justify-center rounded-full border border-rule px-3 text-sm font-bold tabular-nums transition-colors peer-checked:border-brand-deep peer-checked:bg-brand-deep peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-brand-deep hover:border-brand">
                  {m}M
                </span>
              </label>
            ))}
          </div>
          <p className="mt-1.5 text-[13px] text-ink-soft">{t.paoHint}</p>
        </fieldset>
        <label className="mt-4 block">
          <span className={label}>{t.expiry}</span>
          <input type="date" value={form.packExpiry} onChange={(e) => setForm({ ...form, packExpiry: e.target.value })} className={field} />
        </label>
        <button type="submit" disabled={full} className="mt-5 min-h-12 w-full rounded-full bg-brand-deep font-bold text-white transition-colors hover:bg-brand-darker disabled:cursor-not-allowed disabled:opacity-60">
          {t.add}
        </button>
        {full && <p className="mt-3 text-[14px] font-semibold text-brand-darker">{fmt(t.limitReached, { limit })}</p>}
      </form>

      <section aria-labelledby="sl-list" className="min-w-0">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 id="sl-list" className="text-lg font-extrabold">{t.listTitle}</h3>
            {rows.length > 0 && (
              <p className="mt-1 text-[14px] text-ink-soft tabular-nums">{fmt(plural(locale, rows.length, t.counts), { total: rows.length, soon, expired })}</p>
            )}
          </div>
          {rows.length > 0 && (
            <div className="flex gap-2">
              {[
                [t.exportCsv, () => download("shelf-life.csv", "text/csv;charset=utf-8", toCsv(items))],
                [t.exportIcs, () => download("shelf-life.ics", "text/calendar;charset=utf-8", toIcs(items, (n) => `${n} · Shelf Life`))],
              ].map(([text, run]) => (
                <button
                  key={text as string}
                  type="button"
                  disabled={!state.pro}
                  onClick={run as () => void}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-rule bg-surface px-4 text-sm font-bold transition-colors hover:border-brand disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {text as string}
                  {!state.pro && <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] text-brand-darker">{proLabel}</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        {today && rows.length === 0 ? (
          <p className="mt-6 rounded-3xl border border-dashed border-rule px-6 py-12 text-center text-ink-soft">{t.empty}</p>
        ) : (
          <ul className="mt-4 divide-y divide-rule overflow-hidden rounded-3xl border border-rule bg-surface">
            {rows.map(({ item, until, days }) => {
              const s = statusOf(days);
              return (
                <li key={item.id} className="flex items-center gap-4 px-5 py-4">
                  <span className={`w-20 shrink-0 rounded-full px-2.5 py-1 text-center text-[12px] font-bold ${TONE[s]}`}>{t.status[s]}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">{item.name}</p>
                    <p className="text-[13px] text-ink-soft">
                      {t.categories[item.category]} · {item.pao}M · {fmt(t.until, { date: show(until) })}
                    </p>
                  </div>
                  <p className={`hidden shrink-0 text-right text-[14px] font-semibold tabular-nums sm:block ${s === "expired" ? "text-alert" : "text-ink"}`}>
                    {days < 0
                      ? fmt(plural(locale, -days, t.expiredAgo), { count: -days })
                      : days === 0
                        ? t.expiresToday
                        : fmt(plural(locale, days, t.expiresIn), { count: days })}
                  </p>
                  <button
                    type="button"
                    onClick={() => setItems((list) => list.filter((i) => i.id !== item.id))}
                    aria-label={fmt(t.remove, { name: item.name })}
                    className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-alert-soft hover:text-alert"
                  >
                    <Cross width={16} height={16} />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
