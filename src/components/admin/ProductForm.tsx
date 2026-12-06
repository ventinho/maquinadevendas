"use client";

import Link from "next/link";
import { useActionState, useState, type ReactNode } from "react";
import { saveProduct } from "@/app/admin/actions";
import { NETWORKS, type ProductFormState } from "@/lib/product-input";
import { btn, btnQuiet, input } from "./ui";

type Tab = { id: string; name: string; niche: "B2B_SAAS" | "WOMENS_WELLNESS" };

export function ProductForm({ id, tabs, initial }: { id?: string; tabs: Tab[]; initial: Record<string, string> }) {
  const [state, action, pending] = useActionState<ProductFormState, FormData>(saveProduct, {});
  const v = state.values ?? initial;
  const [niche, setNiche] = useState(v.niche);
  const err = state.errors ?? {};
  const nicheTabs = tabs.filter((t) => t.niche === niche);

  // key={...} remounts uncontrolled inputs when the server returns values after a failed save.
  const field = (name: string, label: string, el: (props: Record<string, unknown>) => ReactNode, hint?: string) => (
    <div className="flex flex-col gap-1">
      <label htmlFor={name} className="text-[13px] font-semibold">
        {label}
      </label>
      {el({
        id: name,
        name,
        defaultValue: v[name] ?? "",
        "aria-invalid": err[name] ? true : undefined,
        "aria-describedby": err[name] ? `${name}-err` : hint ? `${name}-hint` : undefined,
        className: input,
      })}
      {err[name] ? (
        <p id={`${name}-err`} className="text-xs font-bold">
          {err[name]}
        </p>
      ) : (
        hint && (
          <p id={`${name}-hint`} className="text-xs text-ink-soft">
            {hint}
          </p>
        )
      )}
    </div>
  );
  const text = (props: Record<string, unknown>) => <input type="text" {...props} />;
  const area = (rows: number) => (props: Record<string, unknown>) => <textarea rows={rows} {...props} />;

  return (
    <form action={action} key={JSON.stringify(state.values ?? null)} className="max-w-[960px]" noValidate>
      {id && <input type="hidden" name="id" value={id} />}
      {state.message && (
        <p role="alert" className="mb-5 border-2 border-ink px-3 py-2 text-sm font-semibold">
          {state.message}
        </p>
      )}
      {Object.keys(err).length > 0 && (
        <p role="alert" className="mb-5 border-2 border-ink px-3 py-2 text-sm font-semibold">
          Not saved. Fix the {Object.keys(err).length === 1 ? "field" : `${Object.keys(err).length} fields`} marked below.
        </p>
      )}

      <Group title="Placement">
        <div className="grid gap-4 sm:grid-cols-3">
          {field("niche", "Section", (p) => (
            <select {...p} onChange={(e) => setNiche(e.target.value)}>
              <option value="B2B_SAAS">B2B software</option>
              <option value="WOMENS_WELLNESS">Wellness</option>
            </select>
          ))}
          {field("tabId", "Tab", (p) => (
            <select {...p} key={niche}>
              <option value="">Choose a tab</option>
              {nicheTabs.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          ), nicheTabs.length === 0 ? "This section has no tabs yet. Create one under Tabs." : undefined)}
          {field("status", "Status", (p) => (
            <select {...p}>
              <option value="DRAFT">Draft (hidden)</option>
              <option value="PUBLISHED">Published (live)</option>
              <option value="PAUSED">Paused (hidden)</option>
            </select>
          ))}
        </div>
      </Group>

      <Group title="Comparison content">
        <div className="grid gap-4 sm:grid-cols-2">
          {field("title", "Product name", text)}
          {field("slug", "Slug", text, "Lower-case words joined by hyphens, unique within the section.")}
        </div>
        {field("summary", "Summary", area(2), "One or two factual sentences, third person.")}
        {field("bestFor", "Best for", text, "Who the product suits, in a short phrase.")}
        {field("specs", "Specs", area(6), "One per line as “Label: value”. yes and no show as a filled or empty dot.")}
        <div className="grid gap-4 sm:grid-cols-2">
          {field("pros", "Strengths", area(4), "One per line.")}
          {field("cons", "Trade-offs", area(4), "One per line.")}
        </div>
      </Group>

      <Group title="Affiliate link">
        {field("affiliateUrl", "Affiliate URL", (p) => <input type="url" {...p} />, "The tracked link from the network. Clicks go through /api/outbound, which adds the UTMs below.")}
        <div className="grid gap-4 sm:grid-cols-3">
          {field("network", "Network", (p) => (
            <select {...p}>
              {NETWORKS.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          ))}
          {field("payoutMethod", "Payout method", (p) => (
            <select {...p}>
              <option value="PAYPAL">PayPal</option>
              <option value="BANK_TRANSFER">Bank transfer</option>
              <option value="OTHER">Other</option>
            </select>
          ))}
          {field("commissionRate", "Commission %", (p) => <input type="number" min={0} max={100} step="0.1" inputMode="decimal" {...p} />)}
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {field("utmSource", "utm_source", text)}
          {field("utmMedium", "utm_medium", text)}
          {field("utmCampaign", "utm_campaign", text)}
        </div>
      </Group>

      <div className="mt-8 flex gap-3 border-t-2 border-ink pt-5">
        <button type="submit" className={btn} disabled={pending}>
          {pending ? "Saving…" : id ? "Save changes" : "Create product"}
        </button>
        <Link href="/admin/products" className={btnQuiet}>
          Cancel
        </Link>
      </div>
    </form>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="mt-8 flex flex-col gap-4 first-of-type:mt-0">
      <legend className="mb-1 w-full border-b-2 border-ink pb-1.5 text-lg font-extrabold uppercase [font-stretch:80%]">{title}</legend>
      {children}
    </fieldset>
  );
}
