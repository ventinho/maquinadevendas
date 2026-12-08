"use client";

import { useActionState, useState } from "react";
import { runNowAction, saveDraftAction, sendDraftAction, type ActionState } from "@/app/admin/(panel)/atividade/actions";
import { btn, btnMini, btnQuiet, input } from "./ui";

function Message({ state, pending }: { state: ActionState; pending: boolean }) {
  if (pending) return null;
  if (state.error) return <p role="alert" className="text-xs font-semibold text-brand-darker">{state.error}</p>;
  if (state.ok) return <p className="text-xs">{state.ok}</p>;
  return null;
}

export function RunNow({ taskKey }: { taskKey: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(runNowAction, {});
  return (
    <form action={action} className="flex flex-col gap-1" aria-live="polite">
      <input type="hidden" name="key" value={taskKey} />
      <button type="submit" className={`${btnQuiet} self-start`} disabled={pending}>{pending ? "A trabalhar… (até alguns minutos)" : "Executar agora"}</button>
      <Message state={state} pending={pending} />
    </form>
  );
}

export type DraftView = {
  id: string;
  company: string;
  website: string;
  email: string;
  city: string | null;
  category: string | null;
  signals: string[];
  product: string;
  subject: string;
  body: string;
  preview: string;
  failed: string | null;
  created: string;
  canSend: boolean;
};

export function DraftCard({ d, rejectAction, blockAction }: { d: DraftView; rejectAction: (f: FormData) => Promise<void>; blockAction: (f: FormData) => Promise<void> }) {
  const [sendState, send, sending] = useActionState<ActionState, FormData>(sendDraftAction, {});
  const [saveState, save, saving] = useActionState<ActionState, FormData>(saveDraftAction, {});
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const site = /^https?:\/\//i.test(d.website) ? d.website : `https://${d.website}`;

  return (
    <article className="rounded-2xl border border-rule bg-surface p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="font-extrabold">
          {d.company}{" "}
          <a href={site} target="_blank" rel="noopener noreferrer nofollow" className="text-[13px] font-semibold">
            site ↗
          </a>
        </h3>
        <p className="text-xs text-ink-soft tabular-nums">{d.created}</p>
      </div>
      <p className="mt-1 text-[13px] break-words">
        Para <strong>{d.email}</strong>
        {d.city ? ` · ${d.city}` : ""}
        {d.category ? ` · ${d.category}` : ""} · recomenda <strong>{d.product}</strong>
      </p>
      {d.signals.length > 0 && (
        <ul className="mt-2 list-disc pl-5 text-[13px] text-ink-soft">
          {d.signals.map((s, i) => <li key={i}>{s}</li>)}
        </ul>
      )}
      {d.failed && <p role="alert" className="mt-2 text-xs font-semibold text-brand-darker">Último envio falhou: {d.failed}</p>}

      {editing ? (
        <form action={save} className="mt-3 flex flex-col gap-2">
          <input type="hidden" name="id" value={d.id} />
          <label className="flex flex-col gap-1 text-[13px] font-semibold">
            Assunto
            <input name="subject" defaultValue={d.subject} maxLength={150} className={input} />
          </label>
          <label className="flex flex-col gap-1 text-[13px] font-semibold">
            Texto (o link, o rodapé e o opt-out são acrescentados ao enviar)
            <textarea name="body" defaultValue={d.body} rows={7} maxLength={2000} className={input} />
          </label>
          <div className="flex gap-2">
            <button type="submit" className={btnMini} disabled={saving}>{saving ? "A guardar…" : "Guardar"}</button>
            <button type="button" className={btnMini} onClick={() => setEditing(false)}>Fechar</button>
          </div>
          <Message state={saveState} pending={saving} />
        </form>
      ) : (
        <details className="mt-3 rounded-xl bg-band">
          <summary className="cursor-pointer px-3 py-2 text-[13px] font-semibold">“{d.subject}” · ver o email completo</summary>
          <pre className="px-3 pb-3 font-sans text-[13px] break-words whitespace-pre-wrap">{d.preview}</pre>
        </details>
      )}

      <div className="mt-3 flex flex-wrap items-start gap-2">
        {!confirming ? (
          <button type="button" className={btn} disabled={!d.canSend} onClick={() => setConfirming(true)}>Aprovar e enviar</button>
        ) : (
          <form action={send} className="flex flex-wrap items-center gap-2">
            <input type="hidden" name="id" value={d.id} />
            <span className="text-xs font-semibold">O email sai já para {d.email}. Confirmar?</span>
            <button type="submit" className={btn} disabled={sending}>{sending ? "A enviar…" : "Confirmar envio"}</button>
            <button type="button" className={btnQuiet} disabled={sending} onClick={() => setConfirming(false)}>Cancelar</button>
          </form>
        )}
        {!editing && <button type="button" className={btnQuiet} onClick={() => setEditing(true)}>Editar</button>}
        <form action={rejectAction}>
          <input type="hidden" name="id" value={d.id} />
          <button type="submit" className={btnQuiet}>Rejeitar</button>
        </form>
        <form action={blockAction}>
          <input type="hidden" name="id" value={d.id} />
          <button type="submit" className={btnQuiet}>Não contactar</button>
        </form>
      </div>
      <div className="mt-2" aria-live="polite">
        <Message state={sendState} pending={sending} />
      </div>
    </article>
  );
}
