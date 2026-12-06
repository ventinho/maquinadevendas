import { NextResponse } from "next/server";
import { ADMIN_COOKIE, SESSION_MAX_AGE, createSessionToken, verifyPassword } from "@/lib/auth";
import { LOGIN_LIMITS, clearFailures, clientIp, isLimited, recordFailure } from "@/lib/rate-limit";

// Location relativo: no standalone o request.url aponta para 0.0.0.0, não para o host público.
const seeOther = (path: string) => new NextResponse(null, { status: 303, headers: { Location: path } });

export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  if (!form) return seeOther("/admin/login?error=1");
  const password = form.get("password");
  // Sem limite global de propósito (permitiria bloquear o admin). O IP por chave é de confiança porque o `web`
  // só escuta em 127.0.0.1 e o Caddy/Nginx acrescenta o IP real; nunca expor a porta 3000 diretamente.
  const key = `login:${clientIp(request.headers) ?? "unknown"}`;

  // Verificar, testar e contar sem nenhum await pelo meio: pedidos paralelos não passam entre o check e a contagem.
  if (isLimited(key, LOGIN_LIMITS.perKey)) return seeOther("/admin/login?error=locked");
  if (typeof password !== "string" || !verifyPassword(password)) {
    recordFailure(key, LOGIN_LIMITS.windowMs);
    return seeOther("/admin/login?error=1");
  }
  clearFailures(key);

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
