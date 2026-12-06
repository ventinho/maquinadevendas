import { createHash } from "node:crypto";
import { normalizePassword } from "./auth.ts";

// NIST SP 800-63B-4: length over composition rules. 12 is the floor because TOTP is mandatory (MFA).
export const PASSWORD_MIN = 12;
export const PASSWORD_MAX = 128;

export const USERNAME_RE = /^[a-z0-9._-]{3,32}$/;
export const normalizeUsername = (u: string) => u.trim().toLowerCase();

// shortcut: tiny offline blocklist; the HIBP range check below catches the long tail when reachable.
const COMMON = new Set([
  "123456789012", "1234567890123", "123456123456", "qwertyuiopas", "qwerty123456", "password1234", "password12345",
  "passwordpassword", "iloveyou1234", "administrator", "admin1234567", "adminadmin123", "letmein12345", "welcome12345",
  "000000000000", "111111111111", "abc123456789", "abcdefghijkl", "1q2w3e4r5t6y", "qazwsxedcrfv", "changeme1234",
  "trustno1trustno1", "football1234", "baseball1234", "superman1234", "monkey123456", "dragon123456", "sunshine1234",
  "princess1234", "palavrapasse", "palavra-passe", "senha1234567", "benfica12345", "portugal1234", "sporting1234",
]);

/** Offline checks. Returns a pt-PT message or null. Counts characters, not bytes, so any Unicode is allowed. */
export function passwordProblem(password: string, username: string): string | null {
  const pw = normalizePassword(password);
  const length = [...pw].length;
  if (length < PASSWORD_MIN) return `A palavra-passe tem de ter pelo menos ${PASSWORD_MIN} caracteres.`;
  if (length > PASSWORD_MAX) return `A palavra-passe tem no máximo ${PASSWORD_MAX} caracteres.`;
  const lower = pw.toLowerCase();
  if (username && lower.includes(normalizeUsername(username))) return "A palavra-passe não pode conter o nome de utilizador.";
  if (COMMON.has(lower) || new Set(lower).size < 4) return "Esta palavra-passe é demasiado comum. Escolha uma frase mais longa.";
  return null;
}

/**
 * Have I Been Pwned range API with k-anonymity: only the first 5 hex chars of SHA-1 leave the server, with padding.
 * Fail-open (null) on timeout or error so an outage does not block the admin; logged as a warning.
 */
export async function pwnedCount(password: string, fetchImpl: typeof fetch = fetch): Promise<number | null> {
  const hash = createHash("sha1").update(normalizePassword(password)).digest("hex").toUpperCase();
  const prefix = hash.slice(0, 5);
  try {
    const res = await fetchImpl(`https://api.pwnedpasswords.com/range/${prefix}`, {
      headers: { "Add-Padding": "true", "User-Agent": "admin-password-check" },
      signal: AbortSignal.timeout(3000),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const suffix = hash.slice(5);
    for (const line of (await res.text()).split("\n")) {
      const [s, count] = line.trim().split(":");
      if (s === suffix) return Number(count) || 0;
    }
    return 0;
  } catch (e) {
    console.warn("[auth] HIBP indisponível, verificação de palavra-passe exposta ignorada:", e instanceof Error ? e.message : e);
    return null;
  }
}

/** Offline checks, then HIBP. */
export async function checkNewPassword(password: string, username: string, fetchImpl?: typeof fetch): Promise<string | null> {
  const offline = passwordProblem(password, username);
  if (offline) return offline;
  if (((await pwnedCount(password, fetchImpl)) ?? 0) > 0) return "Esta palavra-passe aparece em fugas de dados públicas. Escolha outra.";
  return null;
}
