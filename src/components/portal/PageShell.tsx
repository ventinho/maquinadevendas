import { Suspense, type ReactNode } from "react";
import type { Locale } from "@/lib/i18n/config";
import { isNicheSlug } from "@/lib/site";
import { Masthead } from "./Masthead";
import { Disclosure } from "./Disclosure";
import { Footer } from "./Footer";

type P = Record<string, string>;
type Params = Promise<P>;

const Fallback = () => <div className="mx-auto mt-10 h-96 max-w-[1320px] animate-pulse rounded-3xl bg-band" />;

/**
 * Header, affiliate disclosure and footer around a page whose params are only known at request time:
 * they are read inside <Suspense>, so the shell still prerenders (same structure as the product page).
 */
export function PageShell({ params, path, children }: { params: Params; path: (p: P) => string; children: ReactNode }) {
  return (
    <>
      <Suspense fallback={<div aria-hidden className="h-[104px] md:h-[63px]" />}>
        <Header params={params} path={path} />
      </Suspense>
      <main className="flex-1 pt-2">
        <Suspense fallback={null}>
          <LocaleDisclosure params={params} />
        </Suspense>
        <Suspense fallback={<Fallback />}>{children}</Suspense>
      </main>
      <Suspense fallback={null}>
        <LocaleFooter params={params} />
      </Suspense>
    </>
  );
}

async function Header({ params, path }: { params: Params; path: (p: P) => string }) {
  const p = await params;
  return <Masthead locale={p.lang as Locale} current={isNicheSlug(p.niche) ? p.niche : undefined} path={path(p)} />;
}

async function LocaleDisclosure({ params }: { params: Params }) {
  return <Disclosure locale={(await params).lang as Locale} />;
}

async function LocaleFooter({ params }: { params: Params }) {
  return <Footer locale={(await params).lang as Locale} />;
}
