import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { hashIp } from "@/lib/outbound";
import { ADMIN_COOKIE, DEVICE_TTL_MS, SESSION_ABSOLUTE_MS, SESSION_IDLE_MS, newSessionToken, sessionIdFromToken, sessionState } from "@/lib/auth";

export type AdminSession = { id: string; userId: string; username: string };

/** Validates a cookie value against AdminSession (one primary-key read). Expired rows are deleted on sight. */
export async function getAdminSession(token: string | undefined): Promise<AdminSession | null> {
  const id = sessionIdFromToken(token);
  if (!id) return null;
  const s = await prisma.adminSession.findUnique({ where: { id }, include: { user: { select: { username: true } } } });
  if (!s) return null;
  const state = sessionState(s);
  if (state === "expired") {
    await prisma.adminSession.deleteMany({ where: { id } });
    return null;
  }
  if (state === "touch") await prisma.adminSession.updateMany({ where: { id }, data: { lastSeenAt: new Date() } });
  return { id, userId: s.userId, username: s.user.username };
}

/** For route handlers (e.g. /api/videos/[id]): `if (!(await isAdminRequest(request))) return 401`. */
export async function isAdminRequest(request: { cookies: { get(name: string): { value: string } | undefined } }): Promise<boolean> {
  return (await getAdminSession(request.cookies.get(ADMIN_COOKIE)?.value)) !== null;
}

/** Defence in depth: every server action and account page re-checks, even though src/proxy.ts guards /admin. */
export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession((await cookies()).get(ADMIN_COOKIE)?.value);
  if (!session) redirect("/admin/login");
  return session;
}

export const sessionCookie = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/",
  maxAge: SESSION_ABSOLUTE_MS / 1000,
};

/** Fresh random id on every login (no fixation); also sweeps expired rows. Returns the cookie value. */
export async function createAdminSession(userId: string, h: Headers): Promise<string> {
  const { token, id } = newSessionToken();
  const now = Date.now();
  await prisma.$transaction([
    prisma.adminSession.deleteMany({ where: { OR: [{ expiresAt: { lt: new Date(now) } }, { lastSeenAt: { lt: new Date(now - SESSION_IDLE_MS) } }] } }),
    prisma.adminSession.create({
      data: { id, userId, expiresAt: new Date(now + SESSION_ABSOLUTE_MS), ipHash: hashIp(h), userAgent: h.get("user-agent")?.slice(0, 200) ?? null },
    }),
  ]);
  return token;
}

export const deviceCookie = { ...sessionCookie, maxAge: DEVICE_TTL_MS / 1000 };

/** Cookie value -> userId of a remembered, unexpired device (null otherwise). */
export async function trustedDeviceUser(token: string | undefined): Promise<string | null> {
  const id = sessionIdFromToken(token);
  if (!id) return null;
  const d = await prisma.adminDevice.findUnique({ where: { id }, select: { userId: true, expiresAt: true } });
  if (!d) return null;
  if (d.expiresAt.getTime() <= Date.now()) {
    await prisma.adminDevice.deleteMany({ where: { id } });
    return null;
  }
  return d.userId;
}

/** Remembers this browser for DEVICE_TTL_MS; also sweeps expired rows. Returns the cookie value. */
export async function rememberDevice(userId: string, h: Headers): Promise<string> {
  const { token, id } = newSessionToken();
  await prisma.$transaction([
    prisma.adminDevice.deleteMany({ where: { expiresAt: { lt: new Date() } } }),
    prisma.adminDevice.create({ data: { id, userId, expiresAt: new Date(Date.now() + DEVICE_TTL_MS), userAgent: h.get("user-agent")?.slice(0, 200) ?? null } }),
  ]);
  return token;
}

/** For server actions: start a session and set the cookie. */
export async function startSessionCookie(userId: string): Promise<void> {
  const token = await createAdminSession(userId, await headers());
  (await cookies()).set(ADMIN_COOKIE, token, sessionCookie);
}
