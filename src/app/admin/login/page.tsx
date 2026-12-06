import type { Metadata } from "next";
import { Suspense } from "react";
import { BRAND } from "@/lib/site";
import { btn, input } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Sign in" };

const ERRORS: Record<string, string> = {
  "1": "That password is not correct.",
  locked: "Too many failed attempts. Try again in 15 minutes.",
};

export default function AdminLogin({ searchParams }: PageProps<"/admin/login">) {
  return (
    <>
      <header className="border-b-4 border-ink px-5 py-3 sm:px-8">
        <p className="text-[22px] leading-none font-extrabold uppercase [font-stretch:75%]">{BRAND} Operations</p>
      </header>
      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-5 pb-24">
        <h1 className="text-[34px] leading-none font-extrabold uppercase [font-stretch:78%]">Sign in</h1>
        <Suspense>
          <LoginError searchParams={searchParams} />
        </Suspense>
        <form action="/api/admin/login" method="post" className="mt-6 flex flex-col gap-2">
          <label htmlFor="password" className="text-[13px] font-semibold">
            Admin password
          </label>
          <input id="password" name="password" type="password" required autoComplete="current-password" className={input} />
          <button type="submit" className={`${btn} mt-3`}>
            Sign in
          </button>
        </form>
      </main>
    </>
  );
}

async function LoginError({ searchParams }: { searchParams: PageProps<"/admin/login">["searchParams"] }) {
  const { error } = await searchParams;
  const message = typeof error === "string" ? ERRORS[error] : undefined;
  if (!message) return null;
  return (
    <p role="alert" className="mt-4 border-2 border-ink px-3 py-2 text-sm font-semibold">
      {message}
    </p>
  );
}
