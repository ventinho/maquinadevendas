import { NextResponse } from "next/server";
import { ADMIN_COOKIE, SESSION_MAX_AGE, createSessionToken, verifyPassword } from "@/lib/auth";
import { LOGIN_LIMITS, clearFailures, isLimited, recordFailure } from "@/lib/rate-limit";

// Location relativo: no standalone o request.url aponta para 0.0.0.0, não para o host público.
const seeOther = (path: string) => new NextResponse(null, { status: 303, headers: { Location: path } });

export async function POST(request: Request) {
  // X-Forwarded-For pode ser forjado se o web for exposto sem proxy; o limite global cobre esse caso.
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const ipKey = `login:${ip}`;
  if (isLimited(ipKey, LOGIN_LIMITS.perKey) || isLimited("login:*", LOGIN_LIMITS.global)) {
    return seeOther("/admin/login?error=locked");
  }

  const form = await request.formData();
  const password = form.get("password");

  if (typeof password !== "string" || !verifyPassword(password)) {
    recordFailure(ipKey, LOGIN_LIMITS.windowMs);
    recordFailure("login:*", LOGIN_LIMITS.windowMs);
    return seeOther("/admin/login?error=1");
  }

  clearFailures(ipKey);
  const res = seeOther("/admin");
  res.cookies.set(ADMIN_COOKIE, createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  return res;
}
