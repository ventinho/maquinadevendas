import { test } from "node:test";
import assert from "node:assert/strict";

process.env.ADMIN_PASSWORD = "test-password-123";
process.env.SESSION_SECRET = "s".repeat(32);
const { createSessionToken, isValidSession, verifyPassword } = await import("./auth.ts");
const { isLimited, recordFailure, clearFailures } = await import("./rate-limit.ts");

test("password", () => {
  assert.ok(verifyPassword("test-password-123"));
  assert.ok(!verifyPassword("wrong"));
});

test("session token", () => {
  const now = Date.now();
  const token = createSessionToken(now);
  assert.ok(isValidSession(token, now));
  assert.ok(!isValidSession(undefined));
  const tampered = token.slice(0, -1) + (token.endsWith("0") ? "1" : "0");
  assert.ok(!isValidSession(tampered, now));
  assert.ok(!isValidSession(token, now + 13 * 3600 * 1000), "expira após 12h");
});

test("rotating SESSION_SECRET or ADMIN_PASSWORD ends sessions", () => {
  const token = createSessionToken();
  process.env.SESSION_SECRET = "t".repeat(32);
  assert.ok(!isValidSession(token));
  process.env.SESSION_SECRET = "s".repeat(32);
  process.env.ADMIN_PASSWORD = "another-password-456";
  assert.ok(!isValidSession(token));
  process.env.ADMIN_PASSWORD = "test-password-123";
  assert.ok(isValidSession(token));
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
