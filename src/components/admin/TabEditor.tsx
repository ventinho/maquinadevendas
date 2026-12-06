"use client";

import { useActionState } from "react";
import { deleteTab, saveTab, type TabFormState } from "@/app/admin/actions";
import { btn, btnMini, input } from "./ui";

type Tab = { id?: string; niche: string; name: string; slug: string; sortOrder: number; products?: number };

const grid = "grid grid-cols-[minmax(10rem,2fr)_minmax(9rem,2fr)_5rem_5rem_7.5rem] items-start gap-x-3";

export function TabHeader() {
  return (
    <div className={`${grid} border-b border-ink px-1 py-2 text-[11px] font-bold tracking-[0.04em] uppercase [font-stretch:85%]`} aria-hidden>
      <span>Name</span>
      <span>Slug</span>
      <span className="text-right">Order</span>
      <span className="text-right">Products</span>
      <span />
    </div>
  );
}

/** One editable tab; with no id it is the "add a tab" row. */
export function TabRow({ tab }: { tab: Tab }) {
  const [saved, save, saving] = useActionState<TabFormState, FormData>(saveTab, {});
  const [deleted, remove, deleting] = useActionState<TabFormState, FormData>(deleteTab, {});
  const error = saved.error ?? deleted.error;
  const isNew = !tab.id;
  const label = isNew ? `New ${tab.niche === "B2B_SAAS" ? "B2B software" : "wellness"} tab` : tab.name;

  return (
    <div className="border-b border-rule px-1 py-2">
      {/* After a successful create, remount so the add row clears. */}
      <form action={save} key={isNew ? saved.at : undefined} className={grid}>
        {tab.id && <input type="hidden" name="id" value={tab.id} />}
        <input type="hidden" name="niche" value={tab.niche} />
        <input aria-label={`${label}: name`} name="name" defaultValue={tab.name} required maxLength={60} className={input} placeholder={isNew ? "Name" : undefined} />
        <input aria-label={`${label}: slug`} name="slug" defaultValue={tab.slug} required maxLength={60} className={input} placeholder={isNew ? "slug" : undefined} />
        <input aria-label={`${label}: order`} name="sortOrder" type="number" min={0} max={999} defaultValue={tab.sortOrder} className={`${input} text-right`} />
        <span className="py-1.5 text-right text-sm">{isNew ? "" : tab.products}</span>
        <span className="flex gap-1.5 py-1">
          <button type="submit" disabled={saving} className={isNew ? `${btn} py-0.5 text-xs whitespace-nowrap` : btnMini}>
            {isNew ? "Add tab" : "Save"}
          </button>
          {!isNew && (
            <button type="submit" formAction={remove} disabled={deleting || (tab.products ?? 0) > 0} className={btnMini}
              title={(tab.products ?? 0) > 0 ? "Move or delete its products first" : undefined}>
              Delete
            </button>
          )}
        </span>
      </form>
      <p role="status" className="mt-1 text-xs font-bold empty:hidden">
        {error ?? (saved.ok && !isNew ? "Saved." : "")}
      </p>
    </div>
  );
}
