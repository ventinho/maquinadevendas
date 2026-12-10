"use client";

import { useState } from "react";
import type { Messages } from "@/lib/i18n/messages";
import { ACTIVES, checkLayering, type Active } from "@/lib/tools/skincare";

const badge = { separate: "bg-alert-soft text-alert", care: "bg-brand-soft text-brand-darker", ok: "bg-band text-ink" } as const;

export function SkincareChecker({ t }: { t: Messages["tools"]["skin"] }) {
  const [picked, setPicked] = useState<Active[]>([]);
  const { matches, sun } = checkLayering(picked);
  const toggle = (a: Active) => setPicked((p) => (p.includes(a) ? p.filter((x) => x !== a) : [...p, a]));
  const rules = t.rules as Record<string, string>;

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[360px_1fr] lg:items-start">
      <fieldset className="rounded-2xl border border-rule bg-surface p-4">
        <legend className="px-1 text-lg font-extrabold">{t.pick}</legend>
        <ul className="mt-1">
          {ACTIVES.map((a) => (
            <li key={a}>
              <label className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-band">
                <input type="checkbox" checked={picked.includes(a)} onChange={() => toggle(a)} className="size-5 shrink-0 accent-brand-deep" />
                <span className="text-[15px]">{t.actives[a]}</span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>

      <section aria-labelledby="skin-res" aria-live="polite">
        <h2 id="skin-res" className="text-lg font-extrabold">{t.resultsTitle}</h2>
        {picked.length < 2 && !sun ? (
          <p className="mt-3 text-ink-soft">{t.none}</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {matches.map((m) => (
              <li key={m.id} className="rounded-2xl border border-rule bg-surface p-4">
                <p className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2.5 py-0.5 text-[12.5px] font-bold ${badge[m.level]}`}>{t.levels[m.level]}</span>
                  <span className="text-[14px] font-semibold">{m.actives.map((a) => t.actives[a]).join(" + ")}</span>
                </p>
                <p className="mt-2 text-[15px] leading-relaxed">{rules[m.id]}</p>
              </li>
            ))}
            {sun && (
              <li className="rounded-2xl border border-rule bg-band p-4">
                <p className="text-[15px] leading-relaxed">{t.sun[sun]}</p>
              </li>
            )}
            {matches.length === 0 && !sun && <li className="text-ink-soft">{t.noPair}</li>}
          </ul>
        )}
        <p className="mt-5 text-[13.5px] leading-snug text-ink-soft">{t.disclaimer}</p>
      </section>
    </div>
  );
}
