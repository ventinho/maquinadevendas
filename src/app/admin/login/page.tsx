import type { Metadata } from "next";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { DEVICE_COOKIE } from "@/lib/auth";
import { trustedDeviceUser } from "@/lib/admin-session";
import { Mark } from "@/components/portal/icons";
import { BRAND } from "@/lib/site";
import { btn, input } from "@/components/admin/ui";
import { RevealPassword, SubmitOnce } from "@/components/admin/PasswordField";

export const metadata: Metadata = { title: "Entrar" };

const ERRORS: Record<string, string> = {
  "1": "Credenciais inválidas. Depois de várias tentativas falhadas o acesso fica bloqueado durante alguns minutos.",
  locked: "Demasiadas tentativas a partir desta ligação. Tente novamente daqui a 15 minutos.",
};

export default function AdminLogin({ searchParams }: PageProps<"/admin/login">) {
  return (
    <>
      <header className="border-b border-rule bg-surface px-5 py-3 sm:px-8">
        <p className="flex items-center gap-2 text-[19px] leading-none font-extrabold"><Mark /> {BRAND} <span className="font-semibold text-brand-deep">Gestão</span></p>
      </header>
      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-5 pb-24">
        <h1 className="text-[34px] leading-tight font-extrabold tracking-[-0.02em]">Entrar</h1>
        <Suspense>
          <LoginError searchParams={searchParams} />
        </Suspense>
        <form action="/api/admin/login" method="post" className="mt-6 flex flex-col gap-2">
          <label htmlFor="username" className="text-[13px] font-semibold">
            Nome de utilizador
          </label>
          <input id="username" name="username" required autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={32} className={input} />
          <label htmlFor="password" className="mt-2 text-[13px] font-semibold">
            Palavra-passe
          </label>
          <RevealPassword id="password" name="password" required autoComplete="current-password" maxLength={128} />
          <Suspense>
            <RememberedOrCode />
          </Suspense>
          <SubmitOnce className={`${btn} mt-3`}>Entrar</SubmitOnce>
        </form>
      </main>
    </>
  );
}

async function LoginError({ searchParams }: { searchParams: PageProps<"/admin/login">["searchParams"] }) {
  const { error } = await searchParams;
  const message = typeof error === "string" ? ERRORS[error] : undefined;
  if (!message) return null;
  return (
    <p role="alert" className="mt-4 rounded-xl border border-brand bg-brand-soft px-4 py-2.5 text-brand-darker text-sm font-semibold">
      {message}
    </p>
  );
}

/** A remembered device (valid cookie) is asked only for the password; any other browser for the second factor too. */
async function RememberedOrCode() {
  const remembered = await trustedDeviceUser((await cookies()).get(DEVICE_COOKIE)?.value);
  if (!remembered) return <SecondFactor />;
  return (
    <p className="mt-2 rounded-xl border border-rule bg-surface px-4 py-2.5 text-[13px] text-ink-soft">
      Dispositivo lembrado: não é preciso o código de 2 passos. Pode esquecê-lo em Conta.
    </p>
  );
}

function SecondFactor() {
  return (
    <>
      <label htmlFor="code" className="mt-2 text-[13px] font-semibold">
        Código da aplicação de autenticação
      </label>
      <input
        id="code"
        name="code"
        required
        autoComplete="one-time-code"
        inputMode="numeric"
        spellCheck={false}
        maxLength={24}
        aria-describedby="code-hint"
        className={`${input} tabular-nums tracking-[0.2em]`}
      />
      <p id="code-hint" className="text-[12.5px] text-ink-soft">
        6 dígitos. Sem acesso à aplicação, use um código de recuperação.
      </p>
      <label className="mt-2 flex items-start gap-2 text-[13px]">
        <input type="checkbox" name="remember" className="mt-0.5 size-4 shrink-0 accent-brand" />
        <span>Lembrar este dispositivo durante 30 dias (depois só pede a palavra-passe)</span>
      </label>
    </>
  );
}
