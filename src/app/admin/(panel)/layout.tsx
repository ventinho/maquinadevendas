import Link from "next/link";
import { BRAND } from "@/lib/site";
import { logout } from "../actions";
import { Suspense } from "react";
import { AdminNav, NavList } from "@/components/admin/AdminNav";

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="border-b-4 border-ink">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-x-10 gap-y-2 px-5 py-3 sm:px-8">
          <Link href="/admin" className="text-[22px] leading-none font-extrabold uppercase [font-stretch:75%] no-underline">
            {BRAND} Operations
          </Link>
          <Suspense fallback={<NavList path="" />}>
            <AdminNav />
          </Suspense>
          <div className="ml-auto flex items-center gap-5 text-[13px]">
            <Link href="/" className="hover:underline no-underline">
              View site
            </Link>
            <form action={logout}>
              <button type="submit" className="font-semibold hover:underline">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1600px] flex-1 px-5 pt-8 pb-20 sm:px-8">{children}</main>
    </>
  );
}
