"use client";

import Link from "next/link";
import { useActionState } from "react";
import { setupAction, type SetupState } from "@/app/admin/setup/actions";
import { btn, input } from "@/components/admin/ui";
import { Alert, CodeField, PasswordField, RecoveryCodes } from "@/components/admin/PasswordField";

export function SetupFlow() {
  const [state, action, pending] = useActionState<SetupState, FormData>(setupAction, { step: "account" });
  // React resets the form after each action; a new key also resets the password length hint.
  const attempt = "error" in state ? state.error : "";

  if (state.step === "done") {
    return (
      <>
        <h1 className="text-[34px] leading-tight font-extrabold tracking-[-0.02em]">Conta criada</h1>
        <RecoveryCodes codes={state.codes} />
        <Link href="/admin" className={`${btn} mt-6`}>
          Guardei os códigos, continuar
        </Link>
      </>
    );
  }

  if (state.step === "totp") {
    return (
      <>
        <h1 className="text-[34px] leading-tight font-extrabold tracking-[-0.02em]">Autenticação em dois passos</h1>
        <p className="mt-4 text-sm">
          Numa aplicação de autenticação (Google Authenticator, Aegis, 1Password, Bitwarden…), adicione uma conta com esta chave
          e escreva o código de 6 dígitos que ela mostra.
        </p>
        <p className="mt-3 rounded-xl border border-rule bg-surface p-3 font-mono text-[15px] break-all tabular-nums select-all">
          {state.secret.match(/.{1,4}/g)!.join(" ")}
        </p>
        <p className="mt-2 text-[12.5px] text-ink-soft">
          Num telemóvel com a aplicação instalada, pode tocar em <a href={state.uri}>abrir na aplicação</a>. Tipo: baseado no tempo, 6 dígitos, 30 s.
        </p>
        {state.error && <Alert>{state.error}</Alert>}
        <form action={action} className="mt-4 flex flex-col gap-2">
          <CodeField />
          <button type="submit" disabled={pending} className={`${btn} mt-3`}>
            {pending ? "A confirmar…" : "Confirmar e criar conta"}
          </button>
        </form>
      </>
    );
  }

  return (
    <>
      <h1 className="text-[34px] leading-tight font-extrabold tracking-[-0.02em]">Criar administrador</h1>
      <p className="mt-3 text-sm text-ink-soft">Só é possível criar uma conta. Depois disto, esta página deixa de existir.</p>
      {state.error && <Alert>{state.error}</Alert>}
      <form key={`${attempt}${state.step === "account" ? state.field : ""}`} action={action} className="mt-6 flex flex-col gap-2">
        <label htmlFor="token" className="text-[13px] font-semibold">
          Código de instalação (ADMIN_SETUP_TOKEN)
        </label>
        <input id="token" name="token" type="password" required autoComplete="off" spellCheck={false} aria-invalid={state.field === "token" || undefined} className={input} />
        <label htmlFor="username" className="mt-2 text-[13px] font-semibold">
          Nome de utilizador
        </label>
        <input
          id="username"
          name="username"
          required
          minLength={3}
          maxLength={32}
          pattern="[A-Za-z0-9._\-]{3,32}"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          defaultValue={state.username}
          aria-invalid={state.field === "username" || undefined}
          className={input}
        />
        <PasswordField id="password" name="password" label="Palavra-passe" invalid={state.field === "password"} />
        <label htmlFor="confirm" className="mt-2 text-[13px] font-semibold">
          Repetir palavra-passe
        </label>
        <input id="confirm" name="confirm" type="password" required maxLength={128} autoComplete="new-password" aria-invalid={state.field === "confirm" || undefined} className={input} />
        <button type="submit" disabled={pending} className={`${btn} mt-3`}>
          {pending ? "A verificar…" : "Continuar"}
        </button>
      </form>
    </>
  );
}
