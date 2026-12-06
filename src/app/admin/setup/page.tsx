import type { Metadata } from "next";
import { Mark } from "@/components/portal/icons";
import { BRAND } from "@/lib/site";
import { SetupFlow } from "@/components/admin/SetupFlow";

export const metadata: Metadata = { title: "Criar administrador" };

// Reachable only while no AdminUser exists: src/proxy.ts answers 404 afterwards and the actions re-check.
export default function AdminSetup() {
  return (
    <>
      <header className="border-b border-rule bg-surface px-5 py-3 sm:px-8">
        <p className="flex items-center gap-2 text-[19px] leading-none font-extrabold"><Mark /> {BRAND} <span className="font-semibold text-brand-deep">Gestão</span></p>
      </header>
      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-5 py-10 pb-24">
        <SetupFlow />
      </main>
    </>
  );
}
