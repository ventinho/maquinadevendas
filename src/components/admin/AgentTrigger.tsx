"use client";

import Link from "next/link";
import { createContext, useActionState, useContext, type ReactNode } from "react";
import { runAgent, type AgentFormState } from "@/app/admin/actions";
import { NETWORKS } from "@/lib/product-input";
import { btn, input } from "./ui";

// Submitted values survive a failed run (React resets the form after an action).
const Values = createContext<Record<string, string> | undefined>(undefined);

type Draft = { id: string; title: string; status: string; section: string };

export function AgentTrigger({ drafts, apiKeySet }: { drafts: Draft[]; apiKeySet: boolean }) {
  return (
    <>
      {!apiKeySet && (
        <p role="alert" className="mb-6 border-2 border-ink px-3 py-2 text-sm font-semibold">
          ANTHROPIC_API_KEY is not set on the server, so agents cannot run. Add it to .env and restart the container.
        </p>
      )}
      <div className="grid gap-x-12 gap-y-10 xl:grid-cols-2">
        <AgentCard
          agent="structure"
          title="Structure a new product"
          model="claude-haiku-4-5 · about $0.01 a run"
          intro="Paste the vendor page, spec sheet or your notes. The agent writes the comparison entry, picks the tab and saves it as a draft. It uses only facts in the text you paste."
          submit="Create draft"
          disabled={!apiKeySet}
        >
          <Field label="Section" name="niche">
            {(p) => (
              <select {...p}>
                <option value="B2B_SAAS">B2B software</option>
                <option value="WOMENS_WELLNESS">Wellness</option>
              </select>
            )}
          </Field>
          <Field label="Source material" name="sourceText" hint="Plain text, up to 20,000 characters.">
            {(p) => <textarea rows={10} required {...p} />}
          </Field>
          <Field label="Affiliate URL" name="affiliateUrl">
            {(p) => <input type="url" required {...p} />}
          </Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Network" name="network">
              {(p) => (
                <select {...p}>
                  {NETWORKS.map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              )}
            </Field>
            <Field label="Payout method" name="payoutMethod">
              {(p) => (
                <select {...p}>
                  <option value="PAYPAL">PayPal</option>
                  <option value="BANK_TRANSFER">Bank transfer</option>
                  <option value="OTHER">Other</option>
                </select>
              )}
            </Field>
            <Field label="Commission %" name="commissionRate">
              {(p) => <input type="number" min={0} max={100} step="0.1" defaultValue="0" {...p} />}
            </Field>
          </div>
        </AgentCard>

        <AgentCard
          agent="rewrite"
          title="Rewrite comparison copy"
          model="claude-sonnet-4-6 · about $0.03 a run"
          intro="Rewrites the summary, best for, strengths and trade-offs of one unpublished product, measured against the published products in its tab. Specs and links stay as they are."
          submit="Rewrite copy"
          disabled={!apiKeySet || drafts.length === 0}
        >
          <Field label="Product (drafts and paused only)" name="productId">
            {(p) => (
              <select required {...p}>
                <option value="">{drafts.length ? "Choose a product" : "No drafts or paused products"}</option>
                {drafts.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title} · {d.section} · {d.status.toLowerCase()}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field label="Editor notes (optional)" name="notes" hint="Extra facts or angles, e.g. a pricing change or the audience to stress.">
            {(p) => <textarea rows={5} {...p} />}
          </Field>
        </AgentCard>
      </div>
    </>
  );
}

function AgentCard(props: { agent: string; title: string; model: string; intro: string; submit: string; disabled: boolean; children: ReactNode }) {
  const [state, action, pending] = useActionState<AgentFormState, FormData>(runAgent, {});
  return (
    <section aria-labelledby={`agent-${props.agent}`}>
      <div className="mb-3 border-b-2 border-ink pb-1.5">
        <h2 id={`agent-${props.agent}`} className="text-lg font-extrabold uppercase [font-stretch:80%]">
          {props.title}
        </h2>
        <p className="text-xs text-ink-soft">{props.model}</p>
      </div>
      <p className="mb-4 max-w-[62ch] text-sm">{props.intro}</p>
      <form action={action} key={state.values ? JSON.stringify(state.values) : "fresh"} className="flex flex-col gap-4">
        <input type="hidden" name="agent" value={props.agent} />
        <Values.Provider value={state.values}>{props.children}</Values.Provider>
        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" className={btn} disabled={pending || props.disabled}>
            {pending ? "Running…" : props.submit}
          </button>
          {pending && <span className="text-[13px] text-ink-soft">This can take up to a minute.</span>}
        </div>
        <div aria-live="polite">
          {state.error && !pending && <p className="border-2 border-ink px-3 py-2 text-sm font-semibold">{state.error}</p>}
          {state.done && !pending && (
            <p className="border-2 border-ink px-3 py-2 text-sm">
              <strong>{state.done.title}</strong>: {state.done.text}{" "}
              <Link href={`/admin/products/${state.done.id}`} className="font-semibold underline">
                Open the product
              </Link>
            </p>
          )}
        </div>
      </form>
    </section>
  );
}

function Field({ label, name, hint, children }: { label: string; name: string; hint?: string; children: (p: Record<string, unknown>) => ReactNode }) {
  const id = `f-${name}`;
  const values = useContext(Values);
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-[13px] font-semibold">
        {label}
      </label>
      {children({ id, name, className: input, "aria-describedby": hint ? `${id}-hint` : undefined, ...(values ? { defaultValue: values[name] ?? "" } : {}) })}
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-ink-soft">
          {hint}
        </p>
      )}
    </div>
  );
}
