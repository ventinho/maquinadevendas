"use client";

import { useState } from "react";

/** Switch that hides spec rows where every product has the same value. */
export function DiffToggle({ target, hidden }: { target: string; hidden: number }) {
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
      Show only differences
      <span className="font-normal text-ink-soft">
        ({hidden} identical row{hidden === 1 ? "" : "s"})
      </span>
    </button>
  );
}
