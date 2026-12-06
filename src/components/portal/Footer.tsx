import Link from "next/link";
import { BRAND, NICHES, type NicheSlug } from "@/lib/site";
import { Mark } from "./icons";
import { CookieConsent, CookieSettingsButton } from "./CookieConsent";
import { InstallPrompt } from "@/components/Pwa";

export function Footer() {
  return (
    <footer className="mt-auto bg-night text-[#ebe5fb]">
      <div className="mx-auto grid max-w-[1320px] gap-10 px-5 py-12 sm:px-10 md:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="flex items-center gap-2.5 text-xl font-extrabold text-white">
            <Mark /> {BRAND}
          </p>
          <p className="mt-4 max-w-[58ch] text-sm leading-relaxed text-[#cfc4ef]">
            Side-by-side comparisons built from published specifications. Products are listed alphabetically; placement is
            never sold. Some links are affiliate links, which may earn a commission at no extra cost to the buyer.
          </p>
        </div>
        <nav aria-label="Footer">
          <p className="text-sm font-bold text-white">Comparisons</p>
          <ul className="mt-3 space-y-2 text-sm">
            {(Object.keys(NICHES) as NicheSlug[]).map((slug) => (
              <li key={slug}>
                <Link href={`/${slug}`} className="text-[#cfc4ef] no-underline hover:text-white hover:underline">
                  {NICHES[slug].name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-white/10 px-5 py-5 text-xs text-[#ab9fd3]">
        <span>© 2026 {BRAND}</span>
        <Link href="/terms" className="text-[#cfc4ef] no-underline hover:text-white hover:underline">Terms of Service</Link>
        <Link href="/cookie-policy" className="text-[#cfc4ef] no-underline hover:text-white hover:underline">Cookie Policy</Link>
        <CookieSettingsButton className="text-[#cfc4ef] hover:text-white hover:underline" />
      </div>
      <CookieConsent />
      <InstallPrompt lang="en" waitForConsent />
    </footer>
  );
}
