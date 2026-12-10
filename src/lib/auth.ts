import { createCipheriv, createDecipheriv, createHash, createHmac, hkdfSync, randomBytes, scrypt, timingSafeEqual } from "node:crypto";

// Pure crypto for the single admin account: no Prisma, no Next, so it runs under `node --test`.

/** Os valores de exemplo do .env.example são públicos: recusá-los evita arrancar produção com segredos conhecidos. */
export function isPlaceholder(value: string): boolean {
  return value.startsWith("change_me");
}

export function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

export const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

/** Compares secrets of any length in constant time (hashing first hides the length). */
export const secretEqual = (a: string, b: string) => timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

// ---------- sessions ----------

// __Host- needs Secure, which plain http://localhost cannot send back, so dev uses an unprefixed name.
export const ADMIN_COOKIE = process.env.NODE_ENV === "production" ? "__Host-admin_session" : "admin_session";
export const SESSION_ABSOLUTE_MS = 12 * 3600_000;
export const SESSION_IDLE_MS = 30 * 60_000;
export const SESSION_TOUCH_MS = 60_000;
// Remembered device: skips only the second factor at login (password always required), revocable in /admin/conta.
export const DEVICE_COOKIE = process.env.NODE_ENV === "production" ? "__Host-admin_device" : "admin_device";
export const DEVICE_TTL_MS = 30 * 24 * 3600_000;

/** 32 random bytes for the cookie; only sha256(token) is stored as AdminSession.id. */
export function newSessionToken(): { token: string; id: string } {
  const token = randomBytes(32).toString("base64url");
  return { token, id: sha256(token) };
}

/** Cookie value -> AdminSession.id, or null when it cannot be one of our tokens (skips the DB for junk). */
export function sessionIdFromToken(token: string | undefined): string | null {
  return token && /^[A-Za-z0-9_-]{43}$/.test(token) ? sha256(token) : null;
}

export type SessionTimes = { createdAt: Date; lastSeenAt: Date; expiresAt: Date };

export function sessionState(s: SessionTimes, now = Date.now()): "expired" | "touch" | "ok" {
  if (s.expiresAt.getTime() <= now || now - s.lastSeenAt.getTime() >= SESSION_IDLE_MS) return "expired";
  return now - s.lastSeenAt.getTime() >= SESSION_TOUCH_MS ? "touch" : "ok";
}

// ---------- password hashing: scrypt, self-describing so parameters can be raised later ----------

export type ScryptParams = { N: number; r: number; p: number };
// OWASP Password Storage Cheat Sheet: N=2^17, r=8, p=1 (128 MiB per hash).
export const SCRYPT: ScryptParams = { N: 2 ** 17, r: 8, p: 1 };
const KEYLEN = 64;

function scryptAsync(password: string, salt: Buffer, { N, r, p }: ScryptParams): Promise<Buffer> {
  return new Promise((resolve, reject) =>
    scrypt(password, salt, KEYLEN, { N, r, p, maxmem: 256 * N * r + 1024 * 1024 }, (err, key) => (err ? reject(err) : resolve(key))),
  );
}

export const normalizePassword = (pw: string) => pw.normalize("NFKC");

export async function hashPassword(password: string, params: ScryptParams = SCRYPT): Promise<string> {
  const salt = randomBytes(16);
  const key = await scryptAsync(normalizePassword(password), salt, params);
  return `scrypt$${params.N}$${params.r}$${params.p}$${salt.toString("base64")}$${key.toString("base64")}`;
}

function parseHash(stored: string) {
  const [alg, N, r, p, salt, key] = stored.split("$");
  const params = { N: Number(N), r: Number(r), p: Number(p) };
  if (alg !== "scrypt" || !key || !Object.values(params).every(Number.isSafeInteger)) return null;
  return { params, salt: Buffer.from(salt, "base64"), key: Buffer.from(key, "base64") };
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const h = parseHash(stored);
  if (!h) return false;
  const key = await scryptAsync(normalizePassword(password), h.salt, h.params);
  return key.length === h.key.length && timingSafeEqual(key, h.key);
}

export function needsRehash(stored: string, params: ScryptParams = SCRYPT): boolean {
  const h = parseHash(stored);
  return !h || h.params.N !== params.N || h.params.r !== params.r || h.params.p !== params.p;
}

let dummy: Promise<string> | undefined;
/** Same cost as a real check when the username does not exist, so timing does not reveal accounts. */
export async function dummyVerify(password: string): Promise<false> {
  dummy ??= hashPassword("dummy-password-for-timing");
  await verifyPassword(password, await dummy);
  return false;
}

// ---------- secrets at rest: AES-256-GCM, key derived from SESSION_SECRET with HKDF ----------

function sessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32 || isPlaceholder(secret)) throw new Error("SESSION_SECRET em falta, de exemplo ou com menos de 32 caracteres");
  return secret;
}

const keyFor = (purpose: string) => Buffer.from(hkdfSync("sha256", sessionSecret(), "", `maquinadevendas:${purpose}`, 32));

/** Keyed signature (base64url) for links that must not be forgeable, e.g. unsubscribe links. */
export const signFor = (purpose: string, data: string) => createHmac("sha256", keyFor(purpose)).update(data).digest("base64url");

export function seal(plain: string, purpose: string): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", keyFor(purpose), iv);
  const ct = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return ["v1", iv, c.getAuthTag(), ct].map((x) => (typeof x === "string" ? x : x.toString("base64url"))).join(".");
}

/** null when tampered, sealed for another purpose or with another SESSION_SECRET. */
export function unseal(sealed: string, purpose: string): string | null {
  const [v, iv, tag, ct] = sealed.split(".");
  if (v !== "v1" || ct === undefined) return null;
  try {
    const d = createDecipheriv("aes-256-gcm", keyFor(purpose), Buffer.from(iv, "base64url"));
    d.setAuthTag(Buffer.from(tag, "base64url"));
    return Buffer.concat([d.update(Buffer.from(ct, "base64url")), d.final()]).toString("utf8");
  } catch {
    return null;
  }
}

// ---------- TOTP (RFC 6238 / RFC 4226): SHA-1, 6 digits, 30 s ----------

const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function base32Encode(buf: Buffer): string {
  let bits = 0;
  let value = 0;
  let out = "";
  for (const byte of buf) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      out += B32[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += B32[(value << (5 - bits)) & 31];
  return out;
}

export function base32Decode(s: string): Buffer {
  const clean = s.toUpperCase().replace(/[\s=-]/g, "");
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (const ch of clean) {
    const i = B32.indexOf(ch);
    if (i < 0) throw new Error("base32 inválido");
    value = (value << 5) | i;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(out);
}

export const newTotpSecret = () => base32Encode(randomBytes(20));
export const TOTP_STEP_S = 30;
export const totpStep = (now = Date.now()) => Math.floor(now / 1000 / TOTP_STEP_S);

export function hotp(secret: Buffer, counter: number, digits = 6): string {
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(counter));
  const h = createHmac("sha1", secret).update(msg).digest();
  const o = h[h.length - 1] & 15;
  const code = (h.readUInt32BE(o) & 0x7fffffff) % 10 ** digits;
  return String(code).padStart(digits, "0");
}

/** Accepted step (±1 for clock drift) or null. Steps up to lastStep are rejected so a code works only once. */
export function verifyTotp(secretB32: string, code: string, lastStep: number, now = Date.now()): number | null {
  const c = code.replace(/\s/g, "");
  if (!/^\d{6}$/.test(c)) return null;
  const key = base32Decode(secretB32);
  const step = totpStep(now);
  let match: number | null = null;
  for (const s of [step - 1, step, step + 1]) if (safeEqual(hotp(key, s), c) && s > lastStep && match === null) match = s;
  return match;
}

export function otpauthUri(secretB32: string, username: string, issuer: string): string {
  const label = encodeURIComponent(`${issuer}:${username}`);
  return `otpauth://totp/${label}?secret=${secretB32}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=6&period=30`;
}

// ---------- recovery codes: 80 random bits each, so a plain SHA-256 is enough to store them ----------

export const normalizeRecoveryCode = (code: string) => code.toUpperCase().replace(/[^A-Z2-7]/g, "");

export function newRecoveryCodes(n = 10): { codes: string[]; hashes: string[] } {
  const codes = Array.from({ length: n }, () => base32Encode(randomBytes(10)).match(/.{4}/g)!.join("-"));
  return { codes, hashes: codes.map((c) => sha256(normalizeRecoveryCode(c))) };
}

/** Index of the matching stored hash, or -1. */
export function findRecoveryCode(code: string, hashes: string[]): number {
  const n = normalizeRecoveryCode(code);
  if (n.length !== 16) return -1;
  const h = sha256(n);
  let found = -1;
  hashes.forEach((x, i) => {
    if (safeEqual(x, h) && found < 0) found = i;
  });
  return found;
}

// ---------- account lockout ----------

/** After 5 failures: 1, 2, 4 ... minutes, capped at 15. */
export const lockMs = (failures: number) => (failures < 5 ? 0 : Math.min(15 * 60_000, 60_000 * 2 ** (failures - 5)));

// ---------- first-run setup token ----------

export function setupTokenConfigured(): string | null {
  const t = process.env.ADMIN_SETUP_TOKEN;
  return t && t.length >= 32 && !isPlaceholder(t) ? t : null;
}
