"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { Messages } from "@/lib/i18n/messages/en";
import { rich } from "@/lib/i18n/format";

const NAME = "cookie_consent";
const REOPEN = "cookie-settings";
export const CONSENT_CHANGED = "cookie-consent-changed";
export type Consent = "accepted" | "declined";

/** The visitor's choice, or null before they answer. Optional (analytics/ads) scripts must check for "accepted". */
export function readConsent(): Consent | null {
  const v = document.cookie.match(/(?:^|;\s*)cookie_consent=(accepted|declined)/)?.[1];
  return (v as Consent | undefined) ?? null;
}

/** Bottom notice until the visitor accepts or declines; "Decline" is as easy to press as "Accept". */
export function CookieConsent({ t, policyHref }: { t: Messages["cookieBanner"]; policyHref: string }) {
  // The server never sees the cookie: "server" keeps the notice hidden until the browser has read it.
  const consent = useSyncExternalStore(
    (cb) => (window.addEventListener(CONSENT_CHANGED, cb), () => window.removeEventListener(CONSENT_CHANGED, cb)),
    readConsent,
    () => "server" as const,
  );
  const [reopened, setReopened] = useState(false);
  useEffect(() => {
    const reopen = () => setReopened(true);
    window.addEventListener(REOPEN, reopen);
    return () => window.removeEventListener(REOPEN, reopen);
  }, []);

  const choose = (v: Consent) => {
    const secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${NAME}=${v}; Max-Age=${60 * 60 * 24 * 180}; Path=/; SameSite=Lax${secure}`;
    setReopened(false);
    window.dispatchEvent(new Event(CONSENT_CHANGED));
  };

  const open = reopened || consent === null;
  if (!open) return null;
  return (
    <section
      aria-label={t.label}
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-[920px] rounded-2xl border border-rule bg-surface p-4 text-ink shadow-lift sm:inset-x-6 sm:bottom-6 sm:p-5"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between md:gap-8">
        <p className="max-w-[62ch] text-[14px] leading-relaxed text-ink-soft">
          <strong className="font-bold text-ink">{t.title}</strong>{" "}
          {rich(t.body, {
            link: (c) => (
              <Link href={policyHref} className="font-semibold text-brand-deep">
                {c}
              </Link>
            ),
          })}
        </p>
        <div className="flex shrink-0 gap-3">
          <button
            type="button"
            onClick={() => choose("declined")}
            className="flex-1 rounded-full border-2 border-ink px-5 py-2.5 text-[14px] font-bold transition-colors hover:bg-band md:flex-none"
          >
            {t.decline}
          </button>
          <button
            type="button"
            onClick={() => choose("accepted")}
            className="flex-1 rounded-full border-2 border-brand-deep bg-brand-deep px-5 py-2.5 text-[14px] font-bold text-white transition-colors hover:border-brand-darker hover:bg-brand-darker md:flex-none"
          >
            {t.accept}
          </button>
        </div>
      </div>
    </section>
  );
}

/** Footer link that reopens the notice so the choice can be changed at any time. */
export function CookieSettingsButton({ label, className }: { label: string; className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(REOPEN))}>
      {label}
    </button>
  );
}
