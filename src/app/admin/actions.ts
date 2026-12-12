"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ADMIN_COOKIE, sessionIdFromToken } from "@/lib/auth";
import { requireAdmin, startSessionCookie } from "@/lib/admin-session";
import { changePassword, regenerateRecoveryCodes } from "@/lib/admin-auth";

export async function logout() {
  const store = await cookies();
  const id = sessionIdFromToken(store.get(ADMIN_COOKIE)?.value);
  if (id) await prisma.adminSession.deleteMany({ where: { id } });
  store.delete(ADMIN_COOKIE);
  redirect("/admin/login");
}

// ---------- conta ----------

export type AccountFormState = { error?: string; ok?: boolean; codes?: string[]; at?: number };

const field = (form: FormData, name: string) => {
  const v = form.get(name);
  return typeof v === "string" ? v.slice(0, 512) : "";
};

export async function changePasswordAction(_prev: AccountFormState, form: FormData): Promise<AccountFormState> {
  const session = await requireAdmin();
  const error = await changePassword(session.userId, {
    current: field(form, "current"),
    next: field(form, "password"),
    confirm: field(form, "confirm"),
    code: field(form, "code"),
  });
  if (error) return { error, at: Date.now() };
  // Every session (this one included) was deleted; this browser gets a new one.
  await startSessionCookie(session.userId);
  revalidatePath("/admin/conta");
  return { ok: true, at: Date.now() };
}

export async function regenerateCodesAction(_prev: AccountFormState, form: FormData): Promise<AccountFormState> {
  const session = await requireAdmin();
  const r = await regenerateRecoveryCodes(session.userId, field(form, "code"));
  return "error" in r ? { error: r.error, at: Date.now() } : { codes: r.codes, at: Date.now() };
}

export async function endSession(form: FormData) {
  const session = await requireAdmin();
  const id = z.string().min(1).parse(form.get("id"));
  await prisma.adminSession.deleteMany({ where: { id, userId: session.userId } });
  revalidatePath("/admin/conta");
}

export async function forgetDevice(form: FormData) {
  const session = await requireAdmin();
  const id = z.string().min(1).parse(form.get("id"));
  await prisma.adminDevice.deleteMany({ where: { id, userId: session.userId } });
  revalidatePath("/admin/conta");
}

export async function forgetAllDevices() {
  const session = await requireAdmin();
  await prisma.adminDevice.deleteMany({ where: { userId: session.userId } });
  revalidatePath("/admin/conta");
}

export async function endOtherSessions() {
  const session = await requireAdmin();
  await prisma.adminSession.deleteMany({ where: { userId: session.userId, id: { not: session.id } } });
  revalidatePath("/admin/conta");
}
