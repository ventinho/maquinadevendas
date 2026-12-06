import Link from "next/link";
import { BRAND } from "@/lib/site";
import { Mark } from "@/components/portal/icons";
import { logout } from "../actions";
import { Suspense } from "react";
import { AdminNav, NavList } from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/admin-session";

/** Defence in depth: the proxy already guards /admin, this re-checks the DB session before any panel page renders. */
async function AdminGate({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <>{children}</>;
}

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-rule bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-x-8 gap-y-2 px-4 py-3 sm:px-8">
          <Link href="/admin" className="flex items-center gap-2 text-[19px] leading-none font-extrabold no-underline">
            <Mark /> {BRAND} <span className="font-semibold text-brand-deep">Gestão</span>
          </Link>
          <div className="order-last w-full min-w-0 md:order-none md:w-auto">
            <Suspense fallback={<NavList path="" />}>
              <AdminNav />
            </Suspense>
          </div>
          <div className="ml-auto flex items-center gap-5 text-[13px]">
            <Link href="/" className="hover:underline no-underline">
              Ver site
            </Link>
            <Link href="/admin/conta" className="hover:underline no-underline">
              Conta
            </Link>
            <form action={logout}>
              <button type="submit" className="font-semibold hover:underline">
                Terminar sessão
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 pt-6 pb-20 sm:px-8 sm:pt-8">
        <Suspense fallback={null}>
          <AdminGate>{children}</AdminGate>
        </Suspense>
      </main>
    </>
  );
}
