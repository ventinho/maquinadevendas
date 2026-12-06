import Link from "next/link";
import { BRAND, NICHES, type NicheSlug } from "@/lib/site";
import { Mark } from "./icons";

export function Footer() {
  return (
    <footer className="mt-auto bg-ink text-[#f6e7da]">
      <div className="mx-auto grid max-w-[1320px] gap-10 px-5 py-12 sm:px-10 md:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="flex items-center gap-2.5 text-xl font-extrabold text-white">
            <Mark /> {BRAND}
          </p>
          <p className="mt-4 max-w-[58ch] text-sm leading-relaxed text-[#e6cdb9]">
            Side-by-side comparisons built from published specifications. Products are listed alphabetically; placement is
            never sold. Some links are affiliate links, which may earn a commission at no extra cost to the buyer.
          </p>
        </div>
        <nav aria-label="Footer">
          <p className="text-sm font-bold text-white">Comparisons</p>
          <ul className="mt-3 space-y-2 text-sm">
            {(Object.keys(NICHES) as NicheSlug[]).map((slug) => (
              <li key={slug}>
                <Link href={`/${slug}`} className="text-[#e6cdb9] no-underline hover:text-white hover:underline">
                  {NICHES[slug].name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="border-t border-white/10 px-5 py-5 text-center text-xs text-[#cfb29c]">© 2026 {BRAND}</p>
    </footer>
  );
}
