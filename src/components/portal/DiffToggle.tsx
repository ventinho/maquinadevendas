"use client";

import { useState } from "react";

/** Switch that hides spec rows where every product has the same value. */
/** `count` is the already-translated "(3 identical rows)". */
export function DiffToggle({ target, label, count }: { target: string; label: string; count: string }) {
  const [on, setOn] = useState(false);
  const toggle = () => {
    const next = !on;
    setOn(next);
    document.getElementById(target)?.setAttribute("data-diff-only", String(next));
  };
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-controls={target}
      onClick={toggle}
      className="mb-3 inline-flex items-center gap-3 rounded-full border border-rule bg-surface py-1.5 pr-4 pl-1.5 text-[13.5px] font-semibold shadow-soft transition-colors hover:border-brand"
    >
      <span className={`relative h-6 w-11 rounded-full transition-colors duration-300 ${on ? "bg-brand-deep" : "bg-black/15"}`}>
        <span
          className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform duration-300 ease-[var(--ease-out-expo)] ${on ? "translate-x-5" : ""}`}
        />
      </span>
      {label}
      <span className="font-normal text-ink-soft">{count}</span>
    </button>
  );
}
