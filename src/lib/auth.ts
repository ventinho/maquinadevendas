import { createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE = "admin_session";
export const SESSION_MAX_AGE = 60 * 60 * 12; // 12h

/** Os valores de exemplo do .env.example são públicos: recusá-los evita arrancar produção com segredos conhecidos. */
export function isPlaceholder(value: string): boolean {
  return value.startsWith("change_me");
}

function adminPassword(): string {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw || pw.length < 12 || isPlaceholder(pw)) throw new Error("ADMIN_PASSWORD em falta, de exemplo ou com menos de 12 caracteres");
  return pw;
}

export function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

/** Chave das sessões: segredo aleatório próprio, derivado também da password para que mudá-la termine as sessões. */
function sessionKey(): Buffer {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32 || isPlaceholder(secret)) throw new Error("SESSION_SECRET em falta, de exemplo ou com menos de 32 caracteres");
  return createHmac("sha256", secret).update(`password:${adminPassword()}`).digest();
}

function sign(expiresAt: number): string {
  return createHmac("sha256", sessionKey()).update(`admin:${expiresAt}`).digest("hex");
}

export function verifyPassword(input: string): boolean {
  return safeEqual(input, adminPassword());
}

/** Token stateless `<expira>.<hmac>`; mudar ADMIN_PASSWORD ou SESSION_SECRET invalida todas as sessões. */
export function createSessionToken(now = Date.now()): string {
  const expiresAt = Math.floor(now / 1000) + SESSION_MAX_AGE;
  return `${expiresAt}.${sign(expiresAt)}`;
}

export function isValidSession(token: string | undefined, now = Date.now()): boolean {
  if (!token) return false;
  const [exp, mac] = token.split(".");
  const expiresAt = Number(exp);
  if (!mac || !Number.isInteger(expiresAt) || expiresAt < now / 1000) return false;
  return safeEqual(mac, sign(expiresAt));
}
