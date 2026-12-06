"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { CONSENT_CHANGED, readConsent } from "@/components/portal/CookieConsent";

/** Registers /sw.js (offline page only, no data cache). */
export function RegisterServiceWorker() {
  useEffect(() => {
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return null;
}

// Chromium-only event; not in the DOM typings.
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISSED = "install_prompt";
const ua = () => navigator.userAgent;
// iPadOS reports a desktop Mac user agent; touch points give it away.
const isIos = () => /iPhone|iPad|iPod/.test(ua()) || (/Macintosh/.test(ua()) && navigator.maxTouchPoints > 1);
const isMobile = () => isIos() || /Android|Mobile/i.test(ua());
const isInstalled = () =>
  matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
const wasDismissed = () => document.cookie.includes(`${DISMISSED}=dismissed`);
const never = () => () => {};

const COPY = {
  en: {
    label: "Install the app",
    title: "Install Plainspec",
    body: "Add it to the home screen to open the comparisons in one tap, full screen.",
    ios: "Tap Share, then “Add to Home Screen”.",
    install: "Install",
    later: "Not now",
  },
  pt: {
    label: "Instalar a aplicação",
    title: "Instalar a Gestão",
    body: "Adicione-a ao ecrã principal para abrir o painel num toque, em ecrã inteiro.",
    ios: "Toque em Partilhar e depois em “Adicionar ao ecrã principal”.",
    install: "Instalar",
    later: "Agora não",
  },
};

/**
 * Bottom card suggesting installation, on phones and tablets only, until installed or dismissed (30 days).
 * Chromium gets a real install button; iOS has no install API, so it gets the Share-sheet steps.
 * On the public site it waits for the cookie notice to be answered so the two never stack.
 */
export function InstallPrompt({ lang, waitForConsent = false }: { lang: "en" | "pt"; waitForConsent?: boolean }) {
  const t = COPY[lang];
  const eligible = useSyncExternalStore(never, () => isMobile() && !isInstalled() && !wasDismissed(), () => false);
  const ios = useSyncExternalStore(never, isIos, () => false);
  const consentAnswered = useSyncExternalStore(
    (cb) => (window.addEventListener(CONSENT_CHANGED, cb), () => window.removeEventListener(CONSENT_CHANGED, cb)),
    () => readConsent() !== null,
    () => false,
  );
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault(); // keep the browser's own mini-bar away; the card below asks instead
      setDeferred(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => setClosed(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const dismiss = () => {
    const secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${DISMISSED}=dismissed; Max-Age=${60 * 60 * 24 * 30}; Path=/; SameSite=Lax${secure}`;
    setClosed(true);
  };

  const install = async () => {
    if (!deferred) return;
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    setDeferred(null); // a prompt event can only be used once
    if (outcome === "dismissed") dismiss();
    else setClosed(true);
  };

  if (!eligible || closed || (waitForConsent && !consentAnswered) || !(deferred || ios)) return null;
  return (
    <section
      aria-label={t.label}
      className="pop fixed inset-x-3 bottom-3 z-50 mx-auto max-w-[520px] rounded-2xl border border-rule bg-surface p-4 text-ink shadow-lift"
    >
      <div className="flex items-start gap-3.5">
        {/* eslint-disable-next-line @next/next/no-img-element -- 48px static app icon, no optimisation needed */}
        <img src={lang === "pt" ? "/admin-icon-192.png" : "/icon-192.png"} alt="" width={48} height={48} className="size-12 shrink-0 rounded-xl" />
        <div className="min-w-0">
          <h2 className="text-[16px] leading-tight font-extrabold">{t.title}</h2>
          <p className="mt-1 text-[14px] leading-relaxed text-ink-soft">{t.body}</p>
          {!deferred && (
            <p className="mt-2 flex items-start gap-2 text-[14px] leading-snug font-semibold">
              <ShareIcon />
              {t.ios}
            </p>
          )}
        </div>
      </div>
      <div className="mt-3.5 flex gap-3">
        <button
          type="button"
          onClick={dismiss}
          className="flex-1 rounded-full border-2 border-ink px-5 py-2 text-[14px] font-bold transition-colors hover:bg-band"
        >
          {t.later}
        </button>
        {deferred && (
          <button
            type="button"
            onClick={install}
            className="flex-1 rounded-full border-2 border-brand-deep bg-brand-deep px-5 py-2 text-[14px] font-bold text-white transition-colors hover:border-brand-darker hover:bg-brand-darker"
          >
            {t.install}
          </button>
        )}
      </div>
    </section>
  );
}

/** The iOS Share glyph (box with an up arrow), so the instruction matches what is on screen. */
function ShareIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" className="mt-px shrink-0 text-brand-deep" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 3v12M8 7l4-4 4 4M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1" />
    </svg>
  );
}
