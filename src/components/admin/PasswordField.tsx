"use client";

import { useEffect, useRef, useState } from "react";
import { input } from "@/components/admin/ui";

// A hint, not rules: length is what matters (NIST SP 800-63B-4); the server does the real checks.
function hint(n: number): string {
  if (n === 0) return "Uma frase com várias palavras é fácil de lembrar e difícil de adivinhar.";
  if (n < 12) return "Ainda curta: continue a escrever.";
  if (n < 16) return "Aceitável. Mais umas palavras tornam-na bem mais forte.";
  if (n < 24) return "Boa.";
  return "Forte.";
}

export function PasswordField({ id, name, label, invalid }: { id: string; name: string; label: string; invalid?: boolean }) {
  const [length, setLength] = useState(0);
  return (
    <>
      <label htmlFor={id} className="mt-2 text-[13px] font-semibold">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type="password"
        required
        minLength={12}
        maxLength={128}
        autoComplete="new-password"
        aria-invalid={invalid || undefined}
        aria-describedby={`${id}-hint`}
        onChange={(e) => setLength([...e.target.value].length)}
        className={input}
      />
      <p id={`${id}-hint`} aria-live="polite" className="text-[12.5px] text-ink-soft">
        <span className="tabular-nums">{length}</span> caracteres · {hint(length)}
      </p>
    </>
  );
}

export function CodeField({ id = "code", label = "Código da aplicação de autenticação" }: { id?: string; label?: string }) {
  return (
    <>
      <label htmlFor={id} className="mt-2 text-[13px] font-semibold">
        {label}
      </label>
      <input
        id={id}
        name="code"
        required
        autoComplete="one-time-code"
        inputMode="numeric"
        pattern="\s*\d{6}\s*"
        maxLength={8}
        spellCheck={false}
        className={`${input} tabular-nums tracking-[0.2em]`}
      />
    </>
  );
}

export function Alert({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="mt-4 rounded-xl border border-brand bg-brand-soft px-4 py-2.5 text-sm font-semibold text-brand-darker">
      {children}
    </p>
  );
}

export function RecoveryCodes({ codes }: { codes: string[] }) {
  return (
    <>
      <p className="mt-4 text-sm">
        Guarde estes códigos de recuperação num gestor de palavras-passe ou em papel. Cada um serve uma única vez, em vez do
        código da aplicação. Não voltam a ser mostrados.
      </p>
      <ol className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1 rounded-xl border border-rule bg-surface p-4 font-mono text-[14px] tabular-nums">
        {codes.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ol>
    </>
  );
}

// Show/hide toggle; the field goes back to hidden on submit so the browser never stores it as plain text.
export function RevealPassword(props: Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "className">) {
  const [shown, setShown] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const el = ref.current;
    const form = el?.form;
    if (!el || !form) return;
    // set on the DOM directly: a state update would not render before the native POST
    const hide = () => { el.type = "password"; };
    form.addEventListener("submit", hide);
    return () => form.removeEventListener("submit", hide);
  }, []);
  return (
    <div className="relative">
      <input {...props} ref={ref} type={shown ? "text" : "password"} className={`${input} pr-10`} />
      <button
        type="button"
        onClick={() => setShown((s) => !s)}
        aria-label={shown ? "Esconder palavra-passe" : "Mostrar palavra-passe"}
        aria-pressed={shown}
        aria-controls={props.id}
        className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-lg text-ink-soft hover:text-ink focus-visible:outline-offset-[-2px]"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
          {shown && <path d="M3 3l18 18" />}
        </svg>
      </button>
    </div>
  );
}

// One POST per page view: a second submit would replay the same one-time code, fail, and its error page
// would replace the successful login in the browser.
export function SubmitOnce({ className, children }: { className: string; children: React.ReactNode }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [sent, setSent] = useState(false);
  useEffect(() => {
    const form = ref.current?.form;
    if (!form) return;
    let done = false;
    const onSubmit = (e: SubmitEvent) => {
      if (done) return e.preventDefault();
      done = true;
      setSent(true);
    };
    // back/forward cache restores the page as it was: allow a new attempt
    const reset = () => { done = false; setSent(false); };
    form.addEventListener("submit", onSubmit);
    window.addEventListener("pageshow", reset);
    return () => { form.removeEventListener("submit", onSubmit); window.removeEventListener("pageshow", reset); };
  }, []);
  return (
    <button ref={ref} type="submit" aria-disabled={sent || undefined} className={`${className} aria-disabled:opacity-70`}>
      {sent ? "A verificar…" : children}
    </button>
  );
}
