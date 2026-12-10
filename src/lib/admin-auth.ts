import { Prisma, type AdminUser } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { BRAND } from "@/lib/site";
import {
  dummyVerify,
  findRecoveryCode,
  hashPassword,
  lockMs,
  needsRehash,
  newRecoveryCodes,
  newTotpSecret,
  otpauthUri,
  seal,
  secretEqual,
  setupTokenConfigured,
  unseal,
  verifyPassword,
  verifyTotp,
} from "@/lib/auth";
import { USERNAME_RE, checkNewPassword, normalizeUsername } from "@/lib/password-policy";

const TOTP_PURPOSE = "admin-totp";
const SETUP_PURPOSE = "admin-setup";
const LAST_STEP_KEY = "adminTotpLastStep";
// Second lock that only advances after a correct password: stops TOTP brute force by someone who has the
// password, yet cannot be triggered by someone who only knows the username.
const FACTOR_LOCK_KEY = "adminSecondFactorLock";

const log = (event: string, extra = "") => console.info(`[auth] ${event}${extra ? ` ${extra}` : ""}`);

export const adminExists = async () => (await prisma.adminUser.count()) > 0;

// ---------- account throttling (in DB, survives restarts; complements the per-IP limit) ----------

const isLocked = (u: Pick<AdminUser, "lockedUntil">) => !!u.lockedUntil && u.lockedUntil.getTime() > Date.now();

async function registerFailure(userId: string, reason: string) {
  const { failedLogins } = await prisma.adminUser.update({ where: { id: userId }, data: { failedLogins: { increment: 1 } }, select: { failedLogins: true } });
  const ms = lockMs(failedLogins);
  if (ms) await prisma.adminUser.update({ where: { id: userId }, data: { lockedUntil: new Date(Date.now() + ms) } });
  log("failure", `reason=${reason} failures=${failedLogins}${ms ? ` locked=${ms / 1000}s` : ""}`);
}

// ---------- second factor: TOTP (single use per step) or a one-time recovery code ----------

type StepRow = { value: string } | null;
const lastStepRow = (): Promise<StepRow> => prisma.appState.findUnique({ where: { key: LAST_STEP_KEY }, select: { value: true } });

/** `pre` lets login read the row up front, so a correct password costs no extra round trip (no timing oracle). */
async function consumeTotp(secretEnc: string, code: string, pre?: StepRow): Promise<boolean> {
  const secret = unseal(secretEnc, TOTP_PURPOSE);
  if (!secret) return false;
  const row = pre === undefined ? await lastStepRow() : pre;
  const step = verifyTotp(secret, code, row ? Number(row.value) : -1);
  if (step === null) return false;
  // Compare-and-swap: two requests racing with the same code cannot both win.
  if (!row) {
    try {
      await prisma.appState.create({ data: { key: LAST_STEP_KEY, value: String(step) } });
      return true;
    } catch {
      return false;
    }
  }
  const { count } = await prisma.appState.updateMany({ where: { key: LAST_STEP_KEY, value: row.value }, data: { value: String(step) } });
  return count === 1;
}

async function consumeRecoveryCode(user: Pick<AdminUser, "id" | "recoveryCodes" | "updatedAt">, code: string): Promise<boolean> {
  const hashes = (user.recoveryCodes as string[]) ?? [];
  const i = findRecoveryCode(code, hashes);
  if (i < 0) return false;
  // updatedAt as a version: a code used twice concurrently only counts once.
  const { count } = await prisma.adminUser.updateMany({
    where: { id: user.id, updatedAt: user.updatedAt },
    data: { recoveryCodes: hashes.filter((_, j) => j !== i) },
  });
  if (count === 1) log("recovery-code-used", `left=${hashes.length - 1}`);
  return count === 1;
}

async function consumeSecondFactor(user: AdminUser, code: string, allowRecovery = true, pre?: StepRow): Promise<boolean> {
  if (!user.totpSecretEnc) return false;
  if (/^\s*\d{6}\s*$/.test(code)) return consumeTotp(user.totpSecretEnc, code, pre);
  return allowRecovery && consumeRecoveryCode(user, code);
}

// ---------- login ----------

export type LoginResult = { ok: true; userId: string } | { ok: false };

/** Never says which factor failed. Per-IP limiting is done by the caller before this runs. */
/** `trustedUserId`: user of a remembered device cookie; for that user only the password is checked. */
export async function attemptLogin(input: LoginInput): Promise<LoginResult> {
  const start = Date.now();
  const r = await checkLogin(input);
  // Every failure answers after the same floor (above the slowest path: scrypt + a few DB round trips),
  // so timing reveals neither the username nor a correct password.
  if (!r.ok) await new Promise((done) => setTimeout(done, Math.max(0, FAIL_FLOOR_MS - (Date.now() - start))));
  return r;
}

const FAIL_FLOOR_MS = 2000;

type LoginInput = { username: string; password: string; code: string; trustedUserId?: string | null };

async function checkLogin(input: LoginInput): Promise<LoginResult> {
  // Both reads up front and failures recorded without awaiting: the response time does not reveal
  // whether the username exists or the password was right.
  const [user, stepRow, factorRow] = await Promise.all([
    prisma.adminUser.findUnique({ where: { username: normalizeUsername(input.username) } }),
    lastStepRow(),
    prisma.appState.findUnique({ where: { key: FACTOR_LOCK_KEY }, select: { value: true } }),
  ]);
  const factor = factorRow ? (JSON.parse(factorRow.value) as { n: number; until: number }) : { n: 0, until: 0 };
  if (!user || !user.totpEnabledAt) {
    await dummyVerify(input.password);
    log("failure", "reason=unknown-user");
    return { ok: false };
  }
  // A locked account still accepts password + second factor together: otherwise anyone who knows the
  // username could keep the admin out forever with one bad attempt per lock period. Guessing both at once
  // is infeasible, and failures during a lock do not extend it.
  const locked = isLocked(user);
  const fail = (reason: string): LoginResult => {
    if (locked) log("failure", `reason=${reason} locked`);
    else void registerFailure(user.id, reason).catch((e) => console.error("[auth] registerFailure", e));
    return { ok: false };
  };
  if (!(await verifyPassword(input.password, user.passwordHash))) return fail("password");
  // A locked account ignores the device: otherwise a stolen device cookie would allow password guessing during the lock.
  if (input.trustedUserId === user.id && !locked) return loginSucceeded(user, input.password, "remembered-device");
  if (factor.until > Date.now()) return fail("second-factor-locked");
  // Reserve the attempt before checking the code (compare-and-swap on the row read above): parallel guesses
  // made from the same stale read lose the swap, so each code tried costs one counted attempt.
  const n = factor.n + 1;
  const reserved = JSON.stringify({ n, until: Date.now() + lockMs(n) });
  const won = factorRow
    ? (await prisma.appState.updateMany({ where: { key: FACTOR_LOCK_KEY, value: factorRow.value }, data: { value: reserved } })).count === 1
    : await prisma.appState.create({ data: { key: FACTOR_LOCK_KEY, value: reserved } }).then(() => true, () => false);
  if (!won) return fail("second-factor-race");
  if (!(await consumeSecondFactor(user, input.code, true, stepRow))) return fail("second-factor");
  // Compare-and-delete: only clears the reservation this request made.
  await prisma.appState.deleteMany({ where: { key: FACTOR_LOCK_KEY, value: reserved } });
  return loginSucceeded(user, input.password);
}

async function loginSucceeded(user: AdminUser, password: string, via = ""): Promise<LoginResult> {
  await prisma.adminUser.update({
    where: { id: user.id },
    data: {
      failedLogins: 0,
      lockedUntil: null,
      lastLoginAt: new Date(),
      ...(needsRehash(user.passwordHash) ? { passwordHash: await hashPassword(password) } : {}),
    },
  });
  log("login", `user=${user.username}${via ? ` via=${via}` : ""}`);
  return { ok: true, userId: user.id };
}

// ---------- first-run setup: nothing is written until the authenticator is confirmed ----------

type SetupDraft = { u: string; h: string; s: string; exp: number };

export type SetupStart = { ok: true; draft: string; secret: string; uri: string; username: string } | { ok: false; error: string; field?: string };

export async function setupStart(input: { token: string; username: string; password: string; confirm: string }): Promise<SetupStart> {
  const expected = setupTokenConfigured();
  if (!expected) return { ok: false, error: "O registo está desativado: defina ADMIN_SETUP_TOKEN (32+ caracteres) no servidor." };
  if (!secretEqual(input.token.trim(), expected)) {
    log("setup-failure", "reason=token");
    return { ok: false, error: "Código de instalação inválido.", field: "token" };
  }
  if (await adminExists()) return { ok: false, error: "Já existe um administrador." };
  const username = normalizeUsername(input.username);
  if (!USERNAME_RE.test(username)) return { ok: false, field: "username", error: "Nome de utilizador: 3 a 32 caracteres (letras, números, ponto, hífen ou _)." };
  if (input.password !== input.confirm) return { ok: false, field: "confirm", error: "As palavras-passe não coincidem." };
  const problem = await checkNewPassword(input.password, username);
  if (problem) return { ok: false, field: "password", error: problem };

  const secret = newTotpSecret();
  const draft: SetupDraft = { u: username, h: await hashPassword(input.password), s: secret, exp: Date.now() + 15 * 60_000 };
  return { ok: true, draft: seal(JSON.stringify(draft), SETUP_PURPOSE), secret, uri: otpauthUri(secret, username, BRAND), username };
}

class AlreadyExists extends Error {}

export type SetupFinish = { ok: true; userId: string; codes: string[] } | { ok: false; error: string };

export async function setupFinish(input: { draft: string; code: string }): Promise<SetupFinish> {
  const raw = unseal(input.draft, SETUP_PURPOSE);
  const draft = raw ? (JSON.parse(raw) as SetupDraft) : null;
  if (!draft || draft.exp < Date.now()) return { ok: false, error: "O registo expirou. Recomece." };
  const step = verifyTotp(draft.s, input.code, -1);
  if (step === null) return { ok: false, error: "Código inválido. Confirme a hora do telemóvel e tente de novo." };

  const { codes, hashes } = newRecoveryCodes();
  try {
    const user = await prisma.$transaction(async (tx) => {
      if ((await tx.adminUser.count()) > 0) throw new AlreadyExists();
      const u = await tx.adminUser.create({
        data: { username: draft.u, passwordHash: draft.h, totpSecretEnc: seal(draft.s, TOTP_PURPOSE), totpEnabledAt: new Date(), recoveryCodes: hashes, lastLoginAt: new Date() },
      });
      await tx.appState.upsert({ where: { key: LAST_STEP_KEY }, create: { key: LAST_STEP_KEY, value: String(step) }, update: { value: String(step) } });
      return u;
    });
    log("setup-complete", `user=${user.username}`);
    return { ok: true, userId: user.id, codes };
  } catch (e) {
    // The singleton unique index is the final guard against two concurrent registrations.
    if (e instanceof AlreadyExists || (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")) return { ok: false, error: "Já existe um administrador." };
    throw e;
  }
}

// ---------- account (signed-in) ----------

const GENERIC = "Credenciais inválidas.";

async function reauth(userId: string, password: string | null, code: string, allowRecovery: boolean): Promise<AdminUser | null> {
  const user = await prisma.adminUser.findUnique({ where: { id: userId } });
  if (!user || isLocked(user)) return null;
  if (password !== null && !(await verifyPassword(password, user.passwordHash))) {
    await registerFailure(user.id, "reauth-password");
    return null;
  }
  if (!(await consumeSecondFactor(user, code, allowRecovery))) {
    await registerFailure(user.id, "reauth-second-factor");
    return null;
  }
  return user;
}

/** Deletes every session; the caller starts a new one for the current browser. */
export async function changePassword(userId: string, input: { current: string; next: string; confirm: string; code: string }): Promise<string | null> {
  if (input.next !== input.confirm) return "As palavras-passe novas não coincidem.";
  if (input.next === input.current) return "A palavra-passe nova tem de ser diferente da atual.";
  // Policy first: a rejected new password must not burn the authenticator code.
  const owner = await prisma.adminUser.findUnique({ where: { id: userId }, select: { username: true } });
  if (!owner) return GENERIC;
  const problem = await checkNewPassword(input.next, owner.username);
  if (problem) return problem;
  const user = await reauth(userId, input.current, input.code, false);
  if (!user) return GENERIC;
  await prisma.$transaction([
    prisma.adminUser.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(input.next), passwordChangedAt: new Date(), failedLogins: 0, lockedUntil: null } }),
    prisma.adminSession.deleteMany({ where: { userId: user.id } }),
    prisma.adminDevice.deleteMany({ where: { userId: user.id } }),
  ]);
  log("password-changed", `user=${user.username}`);
  return null;
}

export async function regenerateRecoveryCodes(userId: string, code: string): Promise<{ codes: string[] } | { error: string }> {
  const user = await reauth(userId, null, code, false);
  if (!user) return { error: GENERIC };
  const { codes, hashes } = newRecoveryCodes();
  await prisma.adminUser.update({ where: { id: user.id }, data: { recoveryCodes: hashes } });
  log("recovery-codes-regenerated", `user=${user.username}`);
  return { codes };
}
