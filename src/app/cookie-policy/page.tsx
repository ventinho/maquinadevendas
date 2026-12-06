import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/site";
import { LegalPage } from "@/components/portal/LegalPage";
import { CookieSettingsButton } from "@/components/portal/CookieConsent";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: `Which cookies ${BRAND} uses, why, and how to accept or decline them.`,
  alternates: { canonical: "/cookie-policy" },
};

const COOKIES = [
  {
    name: "cookie_consent",
    purpose: "Remembers whether cookies were accepted or declined, so the notice is not shown on every page.",
    type: "Strictly necessary",
    duration: "6 months",
  },
  {
    name: "install_prompt",
    purpose: "Set only when “Not now” is pressed on the install suggestion shown on phones, so it is not shown again.",
    type: "Strictly necessary",
    duration: "30 days",
  },
  {
    name: "__Host-admin_session",
    purpose: "Keeps the site administrator signed in to the private admin area. Never set for visitors.",
    type: "Strictly necessary",
    duration: "Up to 12 hours",
  },
];

export default function CookiePolicyPage() {
  return (
    <LegalPage title="Cookie Policy" updated="6 December 2026">
      <p>
        Cookies are small text files that a website stores in the browser. This page explains which cookies {BRAND} uses and how to
        control them.
      </p>

      <h2>Cookies this site sets</h2>
      <p>The site only sets cookies that it needs to work. It does not use analytics, advertising or social media cookies.</p>
      <div className="scroll-x overflow-x-auto rounded-2xl border border-rule bg-surface">
        <table className="w-full min-w-[560px] border-collapse text-[14px]">
          <caption className="sr-only">Cookies set by {BRAND}</caption>
          <thead className="border-b border-rule bg-band text-left">
            <tr>
              <th scope="col" className="px-4 py-2.5 font-bold">Name</th>
              <th scope="col" className="px-4 py-2.5 font-bold">Purpose</th>
              <th scope="col" className="px-4 py-2.5 font-bold">Type</th>
              <th scope="col" className="px-4 py-2.5 font-bold whitespace-nowrap">Duration</th>
            </tr>
          </thead>
          <tbody>
            {COOKIES.map((c) => (
              <tr key={c.name} className="border-b border-rule align-top last:border-b-0">
                <td className="px-4 py-3 font-mono text-[13px] whitespace-nowrap">{c.name}</td>
                <td className="px-4 py-3">{c.purpose}</td>
                <td className="px-4 py-3 whitespace-nowrap">{c.type}</td>
                <td className="px-4 py-3 whitespace-nowrap">{c.duration}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Optional cookies</h2>
      <p>
        No optional cookies are in use today. If analytics or advertising cookies are added in the future, this page will list them
        first, and they will only be set after the visitor presses &ldquo;Accept&rdquo; in the cookie notice. Declining has no effect on
        how the site works.
      </p>

      <h2>Click counting without cookies</h2>
      <p>
        When an offer link is followed, the site records the click on its own server to count which comparisons are useful. No cookie
        is used for this. The visitor&rsquo;s IP address is not stored; only a one-way hash of it is kept, together with the browser
        type and the page the click came from.
      </p>

      <h2>Cookies on seller and affiliate network websites</h2>
      <p>
        After an offer link is followed, the visitor is on another company&rsquo;s website. That seller, or the affiliate network that
        tracks the referral, may set its own cookies there, for example to credit the sale to {BRAND}. Those cookies are covered by the
        cookie and privacy policies of the website that sets them, and can be controlled there.
      </p>

      <h2>Changing the choice</h2>
      <p>
        The choice can be changed at any time with{" "}
        <CookieSettingsButton className="font-semibold text-brand-deep underline underline-offset-2" />, also linked at the bottom of every
        page. Browsers can also block or delete cookies in their settings; blocking strictly necessary cookies may stop parts of the
        site from working.
      </p>

      <h2>More information</h2>
      <p>
        The rules for using the site are in the <Link href="/terms">Terms of Service</Link>. This policy may be updated; the date at the
        top shows the latest version.
      </p>
    </LegalPage>
  );
}
