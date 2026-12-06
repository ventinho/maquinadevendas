import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, isValidSession } from "@/lib/auth";

/** Defence in depth: server actions re-check the session even though src/proxy.ts guards /admin. */
export async function requireAdmin(): Promise<void> {
  const store = await cookies();
  if (!isValidSession(store.get(ADMIN_COOKIE)?.value)) redirect("/admin/login");
}
