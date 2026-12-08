import Link from "next/link";
import { BRAND } from "@/lib/site";
import { Mark } from "@/components/portal/icons";
import { logout } from "../actions";
import { Suspense } from "react";
import { AdminNav, NavList } from "@/components/admin/AdminNav";
import { PageFade } from "@/components/admin/PageFade";
import { requireAdmin } from "@/lib/admin-session";

/** Defence in depth: the proxy already guards /admin, this re-checks the DB session before any panel page renders. */
async function AdminGate({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <>{children}</>;
}

function Brand({ className = "" }: { className?: string }) {
  return (
    <Link href="/admin" className={`flex items-center gap-2 text-[19px] leading-none font-extrabold no-underline ${className}`}>
      <Mark /> {BRAND} <span className="font-semibold text-lilac">Gestão</span>
    </Link>
  );
}

function LogoutButton({ className }: { className: string }) {
  return (
    <form action={logout}>
      <button type="submit" className={className}>
        Terminar sessão
      </button>
    </form>
  );
}

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex-1 lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col overflow-y-auto bg-night px-4 py-6 text-white lg:flex">
        <Brand className="px-2" />
        <div className="mt-8">
          <Suspense fallback={<NavList path="" vertical />}>
            <AdminNav vertical />
          </Suspense>
        </div>
        <div className="mt-auto space-y-1 border-t border-white/10 pt-4 text-[13.5px]">
          <Link href="/" className="block rounded-lg px-3 py-1.5 text-[#cfc4ef] no-underline hover:bg-white/5 hover:text-white">
            Ver site
          </Link>
          <LogoutButton className="w-full rounded-lg px-3 py-1.5 text-left font-semibold text-[#cfc4ef] hover:bg-white/5 hover:text-white" />
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 border-b border-rule bg-surface/90 backdrop-blur-md lg:hidden">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-8">
            <Brand className="[&>span]:text-brand-deep" />
            <div className="ml-auto flex items-center gap-4 text-[13px]">
              <Link href="/" className="inline-block py-2.5 no-underline hover:underline">
                Ver site
              </Link>
              <LogoutButton className="py-2.5 font-semibold hover:underline" />
            </div>
            <div className="w-full min-w-0">
              <Suspense fallback={<NavList path="" />}>
                <AdminNav />
              </Suspense>
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pt-6 pb-20 sm:px-8 sm:pt-8 lg:px-10 lg:pt-10">
          <Suspense fallback={null}>
            <AdminGate>
              <PageFade>{children}</PageFade>
            </AdminGate>
          </Suspense>
        </main>
      </div>
    </div>
  );
}
