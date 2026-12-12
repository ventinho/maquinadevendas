"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import type { Messages } from "@/lib/i18n/messages";
import type { Locale } from "@/lib/i18n/config";
import { fmt } from "@/lib/i18n/format";
import { Check } from "@/components/portal/icons";

type Stored = { key: string; checkedAt: number };
type State = { pro: boolean; key: string | null; note: string | null; busy: boolean };
const Ctx = createContext<{ state: State; activate: (key: string) => Promise<boolean> } | null>(null);

const WEEK = 7 * 86_400_000;
const storageKey = (tool: string) => `license:${tool}`;

const CHANGED = "license:changed";
const subscribe = (cb: () => void) => {
  addEventListener("storage", cb);
  addEventListener(CHANGED, cb);
  return () => {
    removeEventListener("storage", cb);
    removeEventListener(CHANGED, cb);
  };
};

function parse(raw: string | null): Stored | null {
  try {
    const v = JSON.parse(raw ?? "null") as Stored | null;
    return v && typeof v.key === "string" ? v : null;
  } catch {
    return null;
  }
}
const read = (tool: string) => parse(localStorage.getItem(storageKey(tool)));

const post = (url: string, body: object) =>
  fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).then(async (r) => ({ ok: r.ok, status: r.status, json: (await r.json().catch(() => ({}))) as Record<string, unknown> }));

/**
 * Pro state for one tool. Sources, in order: a Stripe return (?session_id=), an emailed link (#key=), the stored key.
 * shortcut: the unlock is checked in the browser, so a determined user can fake it; fine for a one-time-price tool.
 */
export function LicenseProvider({ tool, t, children }: { tool: string; t: Messages["tool"]; children: ReactNode }) {
  // The stored key is read through useSyncExternalStore: no free-limit flash for a returning Pro user, no setState in an effect.
  const raw = useSyncExternalStore(subscribe, () => localStorage.getItem(storageKey(tool)), () => null);
  const stored = useMemo(() => parse(raw), [raw]);
  const [ui, setUi] = useState<{ note: string | null; busy: boolean }>({ note: null, busy: false });
  const state: State = { pro: !!stored, key: stored?.key ?? null, ...ui };

  const write = useCallback(
    (key: string | null) => {
      if (key) localStorage.setItem(storageKey(tool), JSON.stringify({ key, checkedAt: Date.now() } satisfies Stored));
      else localStorage.removeItem(storageKey(tool));
      dispatchEvent(new Event(CHANGED));
    },
    [tool],
  );

  const activate = useCallback(
    async (key: string) => {
      const r = await post("/api/license/check", { key: key.trim(), tool }).catch(() => null);
      if (r?.json.valid === true) {
        write(key.trim());
        setUi({ note: null, busy: false });
        return true;
      }
      return false;
    },
    [tool, write],
  );

  useEffect(() => {
    const url = new URL(location.href);
    const session = url.searchParams.get("session_id");
    const hashKey = new URLSearchParams(url.hash.slice(1)).get("key");
    const clean = () => history.replaceState(null, "", url.pathname);
    const saved = read(tool);

    if (session) {
      clean();
      // The webhook may land a moment after the redirect: retry a few times.
      (async () => {
        await Promise.resolve();
        setUi({ busy: true, note: t.activating });
        for (let i = 0; i < 5; i++) {
          const r = await post("/api/license", { sessionId: session, tool }).catch(() => null);
          if (r?.ok && typeof r.json.key === "string") {
            write(r.json.key);
            setUi({ busy: false, note: t.activated });
            return;
          }
          if (r && r.status < 500 && r.status !== 402) break;
          await new Promise((res) => setTimeout(res, 2000 * (i + 1)));
        }
        setUi({ busy: false, note: t.activateError });
      })();
    } else if (hashKey) {
      clean();
      (async () => {
        await Promise.resolve();
        if (!(await activate(hashKey))) setUi({ busy: false, note: t.restoreBadKey });
      })();
    } else if (saved && Date.now() - saved.checkedAt > WEEK) {
      // Weekly re-check: a refund revokes the license. A network failure keeps it.
      post("/api/license/check", { key: saved.key, tool })
        .then((r) => {
          if (r.ok && r.json.valid === false) write(null);
          else if (r.ok) write(saved.key);
        })
        .catch(() => {});
    }
  }, [tool, t, write, activate]);

  return <Ctx.Provider value={{ state, activate }}>{children}</Ctx.Provider>;
}

export function useLicense() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useLicense outside LicenseProvider");
  return v;
}

/** Free vs Pro, the checkout button, and restore by email or key. */
export function ProPanel({ tool, locale, price, freeLimit, features, t }: { tool: string; locale: Locale; price: string; freeLimit: number; features: string[]; t: Messages["tool"] }) {
  const { state, activate } = useLicense();
  const [buying, setBuying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [restore, setRestore] = useState<"idle" | "sending" | "sent">("idle");
  const [copied, setCopied] = useState(false);

  const buy = async () => {
    setBuying(true);
    setError(null);
    const r = await post("/api/checkout", { tool, locale }).catch(() => null);
    if (r?.ok && typeof r.json.url === "string") location.assign(r.json.url);
    else {
      setBuying(false);
      setError(t.buyError);
    }
  };

  const sendRestore = async (form: FormData) => {
    setRestore("sending");
    await post("/api/license/restore", { email: String(form.get("email") ?? ""), tool, locale }).catch(() => null);
    setRestore("sent");
  };

  const useKey = async (form: FormData) => {
    if (!(await activate(String(form.get("key") ?? "")))) setError(t.restoreBadKey);
  };

  const field = "min-h-11 w-full rounded-xl border border-rule bg-surface px-3.5 text-[15px] text-ink placeholder:text-ink-soft/80 focus:border-brand focus:outline-none";
  return (
    <div className="grid gap-6 md:grid-cols-[1fr_1.25fr]">
      <div className="rounded-3xl border border-rule bg-surface p-7">
        <h3 className="text-xl font-extrabold">{t.freeTitle}</h3>
        <p className="mt-1 text-3xl font-extrabold tabular-nums">$0</p>
        <p className="mt-4 text-ink-soft">{fmt(t.freeText, { limit: freeLimit })}</p>
      </div>
      <div className="rounded-3xl bg-brand-darker p-7 text-white shadow-lift">
        <h3 className="text-xl font-extrabold">{t.proTitle}</h3>
        <p className="mt-1 text-3xl font-extrabold tabular-nums">{price}</p>
        <p className="mt-4 text-white/80">{t.proText}</p>
        <ul className="mt-5 space-y-2.5">
          {features.map((f) => (
            <li key={f} className="flex gap-3">
              <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-lilac text-brand-darker">
                <Check width={14} height={14} />
              </span>
              {f}
            </li>
          ))}
        </ul>

        <div aria-live="polite" className="mt-7">
          {state.pro ? (
            <div>
              <p className="font-bold">{state.note === t.activated ? t.activated : t.proActive}</p>
              {state.key && (
                <div className="mt-4">
                  <p className="text-[13px] font-semibold text-white/70">{t.licenseKey}</p>
                  <div className="mt-1.5 flex gap-2">
                    <code className="min-w-0 flex-1 truncate rounded-xl bg-white/10 px-3.5 py-2.5 text-[13px]">{state.key}</code>
                    <button
                      type="button"
                      onClick={() => navigator.clipboard.writeText(state.key!).then(() => setCopied(true))}
                      className="min-h-11 rounded-xl border border-white/30 px-4 text-sm font-bold hover:bg-white/10"
                    >
                      {copied ? t.copied : t.copy}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              {state.note && <p className="mb-3 font-semibold">{state.note}</p>}
              <button
                type="button"
                onClick={buy}
                disabled={buying || state.busy}
                className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-white px-7 text-[16px] font-bold text-brand-darker transition-[background-color,transform] duration-300 ease-[var(--ease-out-expo)] hover:-translate-y-0.5 hover:bg-band disabled:translate-y-0 disabled:opacity-70 sm:w-auto"
              >
                {buying ? t.buying : fmt(t.buy, { price })}
              </button>
              {error && <p role="alert" className="mt-3 font-semibold text-[#fecdca]">{error}</p>}
              <p className="mt-3 text-[13px] text-white/70">{t.secure}</p>
            </>
          )}
        </div>
      </div>

      {!state.pro && (
        <details className="group md:col-span-2 rounded-3xl border border-rule bg-surface p-7">
          <summary className="cursor-pointer list-none text-[17px] font-bold [&::-webkit-details-marker]:hidden">
            {t.restoreTitle}
          </summary>
          <div className="mt-4 grid gap-6 md:grid-cols-2">
            <form action={sendRestore}>
              <p className="text-ink-soft">{t.restoreText}</p>
              <label className="mt-3 block">
                <span className="sr-only">{t.restoreEmail}</span>
                <input name="email" type="email" required autoComplete="email" placeholder={t.restoreEmail} className={field} />
              </label>
              <button type="submit" disabled={restore !== "idle"} className="mt-3 min-h-11 rounded-full bg-brand-deep px-6 font-bold text-white hover:bg-brand-darker disabled:opacity-70">
                {t.restoreSend}
              </button>
              {restore === "sent" && <p className="mt-3 text-[14px] font-semibold text-brand-darker" aria-live="polite">{t.restoreSent}</p>}
            </form>
            <form action={useKey}>
              <p className="text-ink-soft">{t.restoreKeyText}</p>
              <label className="mt-3 block">
                <span className="sr-only">{t.licenseKey}</span>
                <input name="key" required autoComplete="off" spellCheck={false} placeholder={t.licenseKey} className={field} />
              </label>
              <button type="submit" className="mt-3 min-h-11 rounded-full border border-rule px-6 font-bold hover:border-brand">
                {t.restoreUse}
              </button>
            </form>
          </div>
        </details>
      )}
    </div>
  );
}
