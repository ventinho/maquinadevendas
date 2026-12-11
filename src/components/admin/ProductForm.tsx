"use client";

import type { NicheValue } from "@/lib/product-input";
import Link from "next/link";
import { useActionState, useState, type ReactNode } from "react";
import { saveProduct } from "@/app/admin/actions";
import { NETWORKS, NICHE_VALUES, type ProductFormState } from "@/lib/product-input";
import { LOCALE_INFO, TRANSLATED_LOCALES } from "@/lib/i18n/config";
import { NICHE_LABEL, btn, btnQuiet, input } from "./ui";

type Tab = { id: string; name: string; niche: NicheValue };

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
  // eslint-disable-next-line react/display-name -- render helper, not a component used by name
  const area = (rows: number) => (props: Record<string, unknown>) => <textarea rows={rows} {...props} />;

  return (
    <form action={action} key={JSON.stringify(state.values ?? null)} className="max-w-[960px]" noValidate>
      {id && <input type="hidden" name="id" value={id} />}
      {state.message && (
        <p role="alert" className="mb-5 rounded-xl border border-brand bg-brand-soft px-4 py-2.5 text-brand-darker text-sm font-semibold">
          {state.message}
        </p>
      )}
      {Object.keys(err).length > 0 && (
        <p role="alert" className="mb-5 rounded-xl border border-brand bg-brand-soft px-4 py-2.5 text-brand-darker text-sm font-semibold">
          Não foi guardado. Corrija {Object.keys(err).length === 1 ? "o campo assinalado" : `os ${Object.keys(err).length} campos assinalados`} abaixo.
        </p>
      )}

      <Group title="Colocação">
        <div className="grid gap-4 sm:grid-cols-3">
          {field("niche", "Secção", (p) => (
            <select {...p} onChange={(e) => setNiche(e.target.value)}>
              {NICHE_VALUES.map((n) => (
                  <option key={n} value={n}>{NICHE_LABEL[n]}</option>
                ))}
            </select>
          ))}
          {field("tabId", "Tab", (p) => (
            <select key={niche} {...p}>
              <option value="">Escolha uma tab</option>
              {nicheTabs.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          ), nicheTabs.length === 0 ? "Esta secção ainda não tem tabs. Crie uma em Tabs." : undefined)}
          {field("status", "Estado", (p) => (
            <select {...p}>
              <option value="DRAFT">Rascunho (oculto)</option>
              <option value="PUBLISHED">Publicado (visível)</option>
              <option value="PAUSED">Pausado (oculto)</option>
            </select>
          ))}
        </div>
      </Group>

      <Group title="Conteúdo da comparação">
        <div className="grid gap-4 sm:grid-cols-2">
          {field("title", "Nome do produto", text)}
          {field("slug", "Slug", text, "Palavras em minúsculas ligadas por hífenes, únicas na secção.")}
        </div>
        {field("summary", "Resumo", area(2), "Uma ou duas frases factuais, na terceira pessoa (em inglês, como o site público).")}
        {field("bestFor", "Ideal para", text, "A quem o produto se adequa, numa frase curta.")}
        <div className="grid gap-4 sm:grid-cols-2">
          {field("priceLabel", "Preço (opcional)", text, "Como aparece no cartão, por exemplo “$12 / month” ou “$24.99”.")}
          {field("imageUrl", "URL da imagem (opcional)", (p) => <input type="url" {...p} />, "Link https:// direto para a imagem do produto (do fornecedor ou da rede).")}
        </div>
        {field("specs", "Especificações", area(6), "Uma por linha no formato “Rótulo: valor”. yes e no aparecem como sim/não no site.")}
        <div className="grid gap-4 sm:grid-cols-2">
          {field("pros", "Pontos fortes", area(4), "Um por linha.")}
          {field("cons", "Pontos fracos", area(4), "Um por linha.")}
        </div>
      </Group>

      <Group title="Link de afiliado">
        {field("affiliateUrl", "URL de afiliado", (p) => <input type="url" {...p} />, "O link com rastreio da rede. Os cliques passam por /api/outbound, que acrescenta os UTMs abaixo.")}
        <details className="rounded-xl border border-rule px-4 py-3" open={TRANSLATED_LOCALES.some((l) => v[`affiliateUrl_${l}`])}>
          <summary className="cursor-pointer text-[13px] font-semibold">Links por língua (opcional)</summary>
          <p className="mt-1 text-xs text-ink-soft">Para quando a rede tem a página de vendas noutra língua. Vazio usa o link principal.</p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {TRANSLATED_LOCALES.map((l) => (
              <div key={l}>{field(`affiliateUrl_${l}`, `URL de afiliado · ${LOCALE_INFO[l].name}`, (p) => <input type="url" {...p} />)}</div>
            ))}
          </div>
        </details>
        <div className="grid gap-4 sm:grid-cols-3">
          {field("network", "Rede", (p) => (
            <select {...p}>
              {NETWORKS.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          ))}
          {field("payoutMethod", "Método de pagamento", (p) => (
            <select {...p}>
              <option value="PAYPAL">PayPal</option>
              <option value="BANK_TRANSFER">Transferência bancária</option>
              <option value="OTHER">Outro</option>
            </select>
          ))}
          {field("commissionRate", "Comissão %", (p) => <input type="number" min={0} max={100} step="0.1" inputMode="decimal" {...p} />)}
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {field("utmSource", "utm_source", text)}
          {field("utmMedium", "utm_medium", text)}
          {field("utmCampaign", "utm_campaign", text)}
        </div>
      </Group>

      <div className="mt-8 flex gap-3 border-t-2 border-brand pt-5">
        <button type="submit" className={btn} disabled={pending}>
          {pending ? "A guardar…" : id ? "Guardar alterações" : "Criar produto"}
        </button>
        <Link href="/admin/products" className={btnQuiet}>
          Cancelar
        </Link>
      </div>
    </form>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="mt-8 flex flex-col gap-4 first-of-type:mt-0">
      <legend className="mb-1 w-full border-b-2 border-brand pb-1.5 text-lg font-extrabold">{title}</legend>
      {children}
    </fieldset>
  );
}
