"use client";

import { useState } from "react";
import type { Messages } from "@/lib/i18n/messages";
import type { Locale } from "@/lib/i18n/config";

type T = Pick<Messages["newsletter"], "title" | "text" | "placeholder" | "button" | "sending" | "done" | "error" | "privacy">;

/** Newsletter sign-up in the footer; the confirmation email does the opt-in. */
export function SubscribeForm({ t, text, locale }: { t: T; text: string; locale: Locale }) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("sending");
    const r = await fetch("/api/subscribe", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: f.get("email"), website: f.get("website"), locale, source: location.pathname }),
    }).catch(() => null);
    setState(r?.ok ? "done" : "error");
  }
  return (
    <form onSubmit={submit} className="mt-7 max-w-[30rem]">
      <p className="text-sm font-bold text-white">{t.title}</p>
      <p className="mt-1 text-sm leading-relaxed text-[#cfc4ef]">{text}</p>
      {state === "done" ? (
        <p role="status" className="mt-3 rounded-lg bg-white/10 px-3 py-2.5 text-sm text-white">{t.done}</p>
      ) : (
        <>
          <div className="mt-3 flex flex-wrap gap-2">
            <label htmlFor="nl-email" className="sr-only">{t.placeholder}</label>
            <input
              id="nl-email"
              name="email"
              type="email"
              required
              maxLength={254}
              autoComplete="email"
              placeholder={t.placeholder}
              className="min-w-0 flex-1 basis-56 rounded-lg border border-white/20 bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-[#ab9fd3] focus:border-lilac focus:outline-none focus:ring-2 focus:ring-lilac/40"
            />
            {/* Honeypot: hidden from people and screen readers; bots fill it. */}
            <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-px w-px opacity-0" />
            <button
              type="submit"
              disabled={state === "sending"}
              className="rounded-lg bg-brand px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac disabled:opacity-60"
            >
              {state === "sending" ? t.sending : t.button}
            </button>
          </div>
          <p role="status" aria-live="polite" className={`mt-2 text-[13px] ${state === "error" ? "text-[#fca5a5]" : "text-[#ab9fd3]"}`}>
            {state === "error" ? t.error : t.privacy}
          </p>
        </>
      )}
    </form>
  );
}
