"use client";

import { useActionState } from "react";
import { changePasswordAction, regenerateCodesAction, type AccountFormState } from "@/app/admin/actions";
import { btn, input } from "@/components/admin/ui";
import { Alert, CodeField, PasswordField, RecoveryCodes } from "@/components/admin/PasswordField";

export function ChangePasswordForm({ username }: { username: string }) {
  const [state, action, pending] = useActionState<AccountFormState, FormData>(changePasswordAction, {});
  return (
    <form action={action} key={state.at ?? "form"} className="flex max-w-sm flex-col gap-2">
      {/* lets password managers attach the new password to the right account */}
      <input type="text" name="username" value={username} autoComplete="username" readOnly hidden />
      {state.error && <Alert>{state.error}</Alert>}
      {state.ok && (
        <p role="status" className="rounded-xl border border-rule bg-band px-4 py-2.5 text-sm font-semibold">
          Palavra-passe alterada. As outras sessões foram terminadas.
        </p>
      )}
      <label htmlFor="current" className="mt-2 text-[13px] font-semibold">
        Palavra-passe atual
      </label>
      <input id="current" name="current" type="password" required maxLength={128} autoComplete="current-password" className={input} />
      <PasswordField id="password" name="password" label="Palavra-passe nova" />
      <label htmlFor="confirm" className="mt-2 text-[13px] font-semibold">
        Repetir palavra-passe nova
      </label>
      <input id="confirm" name="confirm" type="password" required maxLength={128} autoComplete="new-password" className={input} />
      <CodeField id="pw-code" />
      <button type="submit" disabled={pending} className={`${btn} mt-3 self-start`}>
        {pending ? "A alterar…" : "Alterar palavra-passe"}
      </button>
    </form>
  );
}

export function RecoveryCodesForm({ left }: { left: number }) {
  const [state, action, pending] = useActionState<AccountFormState, FormData>(regenerateCodesAction, {});
  if (state.codes) return <RecoveryCodes codes={state.codes} />;
  return (
    <form action={action} className="flex max-w-sm flex-col gap-2">
      <p className="text-sm">
        Restam <span className="font-bold tabular-nums">{left}</span> de 10 códigos. Gerar novos invalida os anteriores.
      </p>
      {state.error && <Alert>{state.error}</Alert>}
      <CodeField id="rc-code" />
      <button type="submit" disabled={pending} className={`${btn} mt-3 self-start`}>
        {pending ? "A gerar…" : "Gerar novos códigos"}
      </button>
    </form>
  );
}
