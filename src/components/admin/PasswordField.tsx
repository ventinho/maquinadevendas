"use client";

import { useState } from "react";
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
