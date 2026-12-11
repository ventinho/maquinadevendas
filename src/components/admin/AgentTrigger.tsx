"use client";

import Link from "next/link";
import { createContext, useActionState, useContext, type ReactNode } from "react";
import { runAgent, type AgentFormState } from "@/app/admin/actions";
import { NETWORKS, NICHE_VALUES } from "@/lib/product-input";
import { NICHE_LABEL, btn, input } from "./ui";

// Submitted values survive a failed run (React resets the form after an action).
const Values = createContext<Record<string, string> | undefined>(undefined);

type Draft = { id: string; title: string; status: string; section: string };

export function AgentTrigger({ drafts, products = [], apiKeySet }: { drafts: Draft[]; products?: Draft[]; apiKeySet: boolean }) {
  return (
    <>
      {!apiKeySet && (
        <p role="alert" className="mb-6 rounded-xl border border-brand bg-brand-soft px-4 py-2.5 text-brand-darker text-sm font-semibold">
          A ANTHROPIC_API_KEY não está definida no servidor, por isso os agentes não podem correr. Acrescente-a ao .env e reinicie o contentor.
        </p>
      )}
      <div className="grid gap-x-12 gap-y-10 xl:grid-cols-2">
        <AgentCard
          agent="structure"
          title="Estruturar um novo produto"
          model="claude-haiku-4-5 · cerca de 0,002 a 0,01 US$ por execução"
          intro="Cole a página do fornecedor, a ficha técnica ou as suas notas. O agente escreve a entrada da comparação (em inglês), extrai o preço, escolhe a tab e guarda-a como rascunho ou publica-a logo. Usa apenas factos do texto colado."
          submit="Correr agente"
          disabled={!apiKeySet}
        >
          <Field label="Secção" name="niche">
            {(p) => (
              <select {...p}>
                {NICHE_VALUES.map((n) => (
                  <option key={n} value={n}>{NICHE_LABEL[n]}</option>
                ))}
              </select>
            )}
          </Field>
          <Field label="Material de origem" name="sourceText" hint="Texto simples, até 20 000 caracteres.">
            {(p) => <textarea rows={10} required {...p} />}
          </Field>
          <Field label="URL de afiliado" name="affiliateUrl">
            {(p) => <input type="url" required {...p} />}
          </Field>
          <Field label="URL da imagem (opcional)" name="imageUrl" hint="Link https:// direto para a imagem. Se ficar vazio, o agente só usa uma imagem que apareça no texto colado.">
            {(p) => <input type="url" {...p} />}
          </Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Rede" name="network">
              {(p) => (
                <select {...p}>
                  {NETWORKS.map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              )}
            </Field>
            <Field label="Método de pagamento" name="payoutMethod">
              {(p) => (
                <select {...p}>
                  <option value="PAYPAL">PayPal</option>
                  <option value="BANK_TRANSFER">Transferência bancária</option>
                  <option value="OTHER">Outro</option>
                </select>
              )}
            </Field>
            <Field label="Comissão %" name="commissionRate">
              {(p) => <input type="number" min={0} max={100} step="0.1" defaultValue="0" {...p} />}
            </Field>
          </div>
          <PublishToggle />
        </AgentCard>

        <AgentCard
          agent="rewrite"
          title="Reescrever o texto da comparação"
          model="claude-sonnet-4-6 · cerca de 0,01 a 0,10 US$ por execução"
          intro="Reescreve o resumo, o ideal para, os pontos fortes e os pontos fracos de um produto não publicado, comparando-o com os produtos publicados da mesma tab. Especificações e links ficam como estão."
          submit="Reescrever texto"
          disabled={!apiKeySet || drafts.length === 0}
        >
          <Field label="Produto (só rascunhos e pausados)" name="productId">
            {(p) => (
              <select required {...p}>
                <option value="">{drafts.length ? "Escolha um produto" : "Não há rascunhos nem produtos pausados"}</option>
                {drafts.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title} · {d.section} · {d.status === "PAUSED" ? "pausado" : "rascunho"}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field label="Notas do editor (opcional)" name="notes" hint="Factos ou ângulos extra, por exemplo uma mudança de preço ou o público a destacar.">
            {(p) => <textarea rows={5} {...p} />}
          </Field>
        </AgentCard>
        <AgentCard
          agent="translate"
          title="Traduzir um produto"
          model="claude-sonnet-4-6 · cerca de 0,03 a 0,10 US$ por execução"
          intro="Gera de novo as traduções (francês, espanhol, alemão, italiano e português do Brasil) do resumo, do ideal para, das especificações, dos pontos fortes e fracos e do nome da tab. Os produtos publicados são traduzidos automaticamente; use isto para forçar uma tradução nova."
          submit="Traduzir produto"
          disabled={!apiKeySet || products.length === 0}
        >
          <Field label="Produto" name="productId">
            {(p) => (
              <select required {...p}>
                <option value="">{products.length ? "Escolha um produto" : "Não há produtos"}</option>
                {products.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title} · {d.section}
                  </option>
                ))}
              </select>
            )}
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
      <div className="mb-3 border-b-2 border-brand pb-1.5">
        <h2 id={`agent-${props.agent}`} className="text-lg font-extrabold">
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
            {pending ? "A correr…" : props.submit}
          </button>
          {pending && <span className="text-[13px] text-ink-soft">Pode demorar até um minuto.</span>}
        </div>
        <div aria-live="polite">
          {state.error && !pending && <p className="rounded-xl border border-brand bg-brand-soft px-4 py-2.5 text-brand-darker text-sm font-semibold">{state.error}</p>}
          {state.done && !pending && (
            <p className="rounded-xl border border-brand bg-brand-soft px-4 py-2.5 text-brand-darker text-sm">
              <strong>{state.done.title}</strong>: {state.done.text}{" "}
              <Link href={`/admin/products/${state.done.id}`} className="font-semibold underline">
                Abrir o produto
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

function PublishToggle() {
  const values = useContext(Values);
  return (
    <label className="flex items-start gap-2.5 text-sm">
      <input type="checkbox" name="publish" defaultChecked={values?.publish === "on"} className="mt-0.5 size-4 accent-[var(--color-brand-deep)]" />
      <span>
        <span className="font-semibold">Publicar logo no site</span>
        <span className="block text-xs text-ink-soft">Sem esta opção fica como rascunho, para rever antes de publicar.</span>
      </span>
    </label>
  );
}
