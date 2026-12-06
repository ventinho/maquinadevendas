import { NextResponse } from "next/server";
import { ADMIN_COOKIE } from "@/lib/auth";
import { attemptLogin } from "@/lib/admin-auth";
import { createAdminSession, sessionCookie } from "@/lib/admin-session";
import { LOGIN_LIMITS, clearFailures, clientIp, isLimited, recordFailure } from "@/lib/rate-limit";

// Location relativo: no standalone o request.url aponta para 0.0.0.0, não para o host público.
const seeOther = (path: string) => new NextResponse(null, { status: 303, headers: { Location: path } });

export async function POST(request: Request) {
  // Login CSRF: a hostile page could burn this IP's attempts from the admin's own browser.
  const origin = request.headers.get("origin");
  if (origin && URL.parse(origin)?.host !== request.headers.get("host")) return new Response(null, { status: 403 });
  // Sem limite global de propósito (permitiria bloquear o admin). O IP por chave é de confiança porque o `web`
  // só escuta em 127.0.0.1 e o Caddy/Nginx acrescenta o IP real; nunca expor a porta 3000 diretamente.
  const key = `login:${clientIp(request.headers) ?? "unknown"}`;
  // Every attempt counts before any await (parallel requests cannot slip past the check); success clears it.
  if (isLimited(key, LOGIN_LIMITS.perKey)) return seeOther("/admin/login?error=locked");
  recordFailure(key, LOGIN_LIMITS.windowMs);

  const form = await request.formData().catch(() => null);
  const field = (name: string) => {
    const v = form?.get(name);
    return typeof v === "string" ? v.slice(0, 512) : "";
  };
  try {
    const result = await attemptLogin({ username: field("username"), password: field("password"), code: field("code") });
    if (!result.ok) return seeOther("/admin/login?error=1");
    clearFailures(key);
    const res = seeOther("/admin");
    res.cookies.set(ADMIN_COOKIE, await createAdminSession(result.userId, request.headers), sessionCookie);
    return res;
  } catch (e) {
    console.error("[auth] login error:", e instanceof Error ? e.message : e);
    return seeOther("/admin/login?error=1");
  }
}
