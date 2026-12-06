import Link from "next/link";
import { NICHES, type NicheSlug } from "@/lib/site";
import { Masthead } from "@/components/portal/Masthead";

export default function Home() {
  return (
    <>
      <Masthead />
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-5 pt-12 pb-20 sm:px-12">
        <h1 className="max-w-[18ch] text-[clamp(2.5rem,6vw,4.5rem)] leading-[0.95] font-extrabold text-balance uppercase [font-stretch:75%]">
          Products compared on the same facts
        </h1>
        <p className="mt-5 max-w-[62ch] text-[17px]">
          Each category is one table: products as columns, facts as rows, and the main trade-off of every product stated
          plainly. No scores, no sponsored placement.
        </p>
        <ul className="mt-12 grid border-t-2 border-ink md:grid-cols-2">
          {(Object.keys(NICHES) as NicheSlug[]).map((slug, i) => (
            <li key={slug} className={`border-b border-rule ${i === 0 ? "md:border-r md:pr-8" : "md:pl-8"}`}>
              <Link href={`/${slug}`} className="group flex h-full flex-col items-start py-8 no-underline">
                <h2 className="text-3xl font-extrabold uppercase [font-stretch:80%] group-hover:underline">
                  {NICHES[slug].name}
                </h2>
                <p className="mt-3 mb-6 max-w-[52ch] text-ink-soft">{NICHES[slug].scope}</p>
                <span className="mt-auto inline-block border-2 border-ink bg-ink px-4 py-2 text-sm font-bold text-paper transition-colors duration-150 group-hover:bg-paper group-hover:text-ink">
                  Open the tables
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
