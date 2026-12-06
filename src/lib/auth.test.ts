import { test } from "node:test";
import assert from "node:assert/strict";

process.env.SESSION_SECRET = "s".repeat(32);
const auth = await import("./auth.ts");
const { passwordProblem, pwnedCount, checkNewPassword, USERNAME_RE } = await import("./password-policy.ts");
const { isLimited, recordFailure, clearFailures } = await import("./rate-limit.ts");

const FAST = { N: 2 ** 10, r: 8, p: 1 };

test("scrypt hash, verify, and upgrade detection", async () => {
  const h = await auth.hashPassword("correct horse battery", FAST);
  assert.match(h, /^scrypt\$1024\$8\$1\$[^$]+\$[^$]+$/);
  assert.ok(await auth.verifyPassword("correct horse battery", h));
  assert.ok(!(await auth.verifyPassword("correct horse batterY", h)));
  assert.ok(!(await auth.verifyPassword("x", "garbage")));
  assert.notEqual(h, await auth.hashPassword("correct horse battery", FAST), "salt aleatório");
  assert.ok(auth.needsRehash(h), "parâmetros abaixo dos atuais");
  assert.ok(!auth.needsRehash(h, FAST));
  // NFKC: the same password typed with a compatibility character still matches.
  assert.ok(await auth.verifyPassword("ﬁsh and chips!", await auth.hashPassword("fish and chips!", FAST)));
});

test("production scrypt params hash and verify", async () => {
  const h = await auth.hashPassword("a long enough passphrase");
  assert.ok(!auth.needsRehash(h));
  assert.ok(await auth.verifyPassword("a long enough passphrase", h));
});

test("TOTP matches RFC 6238 SHA-1 test vectors", () => {
  const key = Buffer.from("12345678901234567890");
  const vectors: [number, string][] = [
    [59, "94287082"],
    [1111111109, "07081804"],
    [1111111111, "14050471"],
    [1234567890, "89005924"],
    [2000000000, "69279037"],
    [20000000000, "65353130"],
  ];
  for (const [t, code] of vectors) assert.equal(auth.hotp(key, Math.floor(t / 30), 8), code, `T=${t}`);
});

test("TOTP verification: window, format and single use", () => {
  const secret = auth.base32Encode(Buffer.from("12345678901234567890"));
  const now = 1111111111_000;
  const step = auth.totpStep(now);
  const code = auth.hotp(auth.base32Decode(secret), step);
  assert.equal(auth.verifyTotp(secret, code, -1, now), step);
  assert.equal(auth.verifyTotp(secret, ` ${code} `, -1, now), step);
  assert.equal(auth.verifyTotp(secret, code, step, now), null, "mesmo passo não pode ser reutilizado");
  assert.equal(auth.verifyTotp(secret, auth.hotp(auth.base32Decode(secret), step - 1), -1, now), step - 1, "±1 passo");
  assert.equal(auth.verifyTotp(secret, auth.hotp(auth.base32Decode(secret), step - 2), -1, now), null);
  assert.equal(auth.verifyTotp(secret, "12345", -1, now), null);
  assert.equal(auth.verifyTotp(secret, "abcdef", -1, now), null);
});

test("base32 round trip and RFC 4648 vector", () => {
  assert.equal(auth.base32Encode(Buffer.from("foobar")), "MZXW6YTBOI");
  assert.equal(auth.base32Decode("mzxw 6ytb-oi").toString(), "foobar");
  const s = auth.newTotpSecret();
  assert.equal(s.length, 32, "20 bytes");
  assert.equal(auth.base32Decode(s).length, 20);
  assert.throws(() => auth.base32Decode("0189"));
});

test("AES-GCM seal round trip, tamper and purpose separation", () => {
  const sealed = auth.seal("JBSWY3DPEHPK3PXP", "admin-totp");
  assert.equal(auth.unseal(sealed, "admin-totp"), "JBSWY3DPEHPK3PXP");
  assert.notEqual(sealed, auth.seal("JBSWY3DPEHPK3PXP", "admin-totp"), "IV aleatório");
  assert.equal(auth.unseal(sealed, "admin-setup"), null);
  const parts = sealed.split(".");
  parts[3] = parts[3].slice(0, -2) + (parts[3].endsWith("A") ? "BB" : "AA");
  assert.equal(auth.unseal(parts.join("."), "admin-totp"), null);
  process.env.SESSION_SECRET = "t".repeat(32);
  assert.equal(auth.unseal(sealed, "admin-totp"), null, "outro SESSION_SECRET");
  process.env.SESSION_SECRET = "change_me" + "x".repeat(30);
  assert.throws(() => auth.seal("x", "admin-totp"));
  process.env.SESSION_SECRET = "s".repeat(32);
});

test("session tokens: only the SHA-256 is stored; junk never reaches the DB", () => {
  const { token, id } = auth.newSessionToken();
  assert.equal(token.length, 43);
  assert.equal(id, auth.sha256(token));
  assert.equal(auth.sessionIdFromToken(token), id);
  assert.equal(auth.sessionIdFromToken(undefined), null);
  assert.equal(auth.sessionIdFromToken("1700000000.abcdef"), null, "token antigo HMAC é recusado");
  assert.equal(auth.sessionIdFromToken(token + "x"), null);
});

test("session idle and absolute timeouts", () => {
  const t0 = 1_000_000_000_000;
  const s = { createdAt: new Date(t0), lastSeenAt: new Date(t0), expiresAt: new Date(t0 + auth.SESSION_ABSOLUTE_MS) };
  assert.equal(auth.sessionState(s, t0 + 10_000), "ok");
  assert.equal(auth.sessionState(s, t0 + 61_000), "touch");
  assert.equal(auth.sessionState(s, t0 + auth.SESSION_IDLE_MS), "expired", "30 min sem atividade");
  const active = { ...s, lastSeenAt: new Date(t0 + auth.SESSION_ABSOLUTE_MS - 1000) };
  assert.equal(auth.sessionState(active, t0 + auth.SESSION_ABSOLUTE_MS), "expired", "12 h absolutas");
});

test("recovery codes: single format, hashed, matched loosely", () => {
  const { codes, hashes } = auth.newRecoveryCodes();
  assert.equal(codes.length, 10);
  assert.equal(new Set(codes).size, 10);
  assert.match(codes[0], /^[A-Z2-7]{4}(-[A-Z2-7]{4}){3}$/);
  assert.ok(!hashes.includes(codes[0]));
  assert.equal(auth.findRecoveryCode(codes[3].toLowerCase().replace(/-/g, " "), hashes), 3);
  assert.equal(auth.findRecoveryCode("AAAA-AAAA-AAAA-AAAA", hashes), -1);
  assert.equal(auth.findRecoveryCode("123456", hashes), -1);
});

test("setup token must be long and not a placeholder", () => {
  delete process.env.ADMIN_SETUP_TOKEN;
  assert.equal(auth.setupTokenConfigured(), null);
  process.env.ADMIN_SETUP_TOKEN = "short";
  assert.equal(auth.setupTokenConfigured(), null);
  process.env.ADMIN_SETUP_TOKEN = "change_me_" + "x".repeat(40);
  assert.equal(auth.setupTokenConfigured(), null);
  process.env.ADMIN_SETUP_TOKEN = "a".repeat(40);
  assert.ok(auth.secretEqual(auth.setupTokenConfigured()!, "a".repeat(40)));
  assert.ok(!auth.secretEqual("a".repeat(40), "a".repeat(39)));
});

test("password policy: length, username, common; any characters allowed", () => {
  assert.match(passwordProblem("short pass", "admin")!, /12/);
  assert.equal(passwordProblem("correct horse battery staple", "admin"), null);
  assert.equal(passwordProblem("só espaços e acentos ção", "admin"), null, "unicode e espaços");
  assert.match(passwordProblem("x".repeat(129), "admin")!, /128/);
  assert.match(passwordProblem("myname-is-paulo-2026", "paulo")!, /utilizador/);
  assert.match(passwordProblem("Password1234", "admin")!, /comum/);
  assert.match(passwordProblem("aaaaaaaaaaaaaaaa", "admin")!, /comum/);
  assert.ok(USERNAME_RE.test("ops.admin-1"));
  assert.ok(!USERNAME_RE.test("ab"));
  assert.ok(!USERNAME_RE.test("Admin"));
});

test("HIBP range check sends only a 5-char prefix and fails open", async () => {
  // SHA-1("password") = 5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8
  let url = "";
  let padding: string | null = null;
  const fake = (async (u: string, init?: RequestInit) => {
    url = u;
    padding = new Headers(init?.headers).get("add-padding");
    return new Response("1E4C9B93F3F0682250B6CF8331B7EE68FD8:9545824\r\n0000000000000000000000000000000000A:0\r\n");
  }) as typeof fetch;
  assert.equal(await pwnedCount("password", fake), 9545824);
  assert.equal(url, "https://api.pwnedpasswords.com/range/5BAA6");
  assert.equal(padding, "true");
  assert.equal(await pwnedCount("something else entirely", fake), 0);
  const down = (async () => {
    throw new Error("offline");
  }) as typeof fetch;
  const warn = console.warn;
  console.warn = () => {};
  assert.equal(await pwnedCount("password", down), null);
  assert.equal(await checkNewPassword("correct horse battery staple", "admin", down), null, "fail-open");
  console.warn = warn;
});

test("account lockout backs off exponentially up to 15 min", () => {
  assert.deepEqual([4, 5, 6, 7, 8, 9, 50].map(auth.lockMs), [0, 60_000, 120_000, 240_000, 480_000, 900_000, 900_000]);
});

test("login rate limit locks after the limit and resets after the window", () => {
  const now = 1_000_000;
  for (let i = 0; i < 5; i++) recordFailure("ip:a", 60_000, now);
  assert.ok(isLimited("ip:a", 5, now));
  assert.ok(!isLimited("ip:b", 5, now));
  assert.ok(!isLimited("ip:a", 5, now + 60_001), "janela expirou");
  clearFailures("ip:a");
  assert.ok(!isLimited("ip:a", 5, now));
});
