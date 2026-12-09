// One-time TikTok authorization (Login Kit, web): prints the consent URL, then trades the returned code for a refresh token
// and writes TIKTOK_REFRESH_TOKEN into .env. No token is ever printed.
//   node --env-file=.env scripts/tiktok-auth.mjs url
//   node --env-file=.env scripts/tiktok-auth.mjs exchange "<the full address the browser landed on>"
// The redirect URI must be registered in the TikTok app exactly as TIKTOK_REDIRECT_URI (default https://plainspecx.com/).
import { randomBytes } from "node:crypto";
import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const REDIRECT = process.env.TIKTOK_REDIRECT_URI || "https://plainspecx.com/";
const SCOPES = "user.info.basic,video.publish";
const STATE_FILE = join(tmpdir(), "tiktok-auth-state");
const key = process.env.TIKTOK_CLIENT_KEY;
const secret = process.env.TIKTOK_CLIENT_SECRET;
if (!key || !secret) throw new Error("Faltam TIKTOK_CLIENT_KEY e TIKTOK_CLIENT_SECRET no .env.");

const [cmd, arg] = process.argv.slice(2);
if (cmd === "url") {
  const state = randomBytes(16).toString("hex");
  writeFileSync(STATE_FILE, state, { mode: 0o600 });
  const q = new URLSearchParams({ client_key: key, scope: SCOPES, response_type: "code", redirect_uri: REDIRECT, state });
  console.log(`https://www.tiktok.com/v2/auth/authorize/?${q}`);
} else if (cmd === "exchange" && arg) {
  const back = new URL(arg);
  if (back.searchParams.get("error")) throw new Error(`O TikTok devolveu um erro: ${back.searchParams.get("error_description") ?? back.searchParams.get("error")}`);
  if (back.searchParams.get("state") !== readFileSync(STATE_FILE, "utf8")) throw new Error("O state não coincide: gere um URL novo com 'url'.");
  const res = await fetch("https://open.tiktokapis.com/v2/oauth/token/", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_key: key, client_secret: secret, code: back.searchParams.get("code") ?? "", grant_type: "authorization_code", redirect_uri: REDIRECT }),
  });
  const j = await res.json();
  if (!j.refresh_token) throw new Error(`Troca recusada: ${j.error_description ?? j.error ?? res.status}`);
  const env = readFileSync(".env", "utf8");
  const line = `TIKTOK_REFRESH_TOKEN='${j.refresh_token}'`;
  writeFileSync(".env", /^TIKTOK_REFRESH_TOKEN=.*$/m.test(env) ? env.replace(/^TIKTOK_REFRESH_TOKEN=.*$/m, line) : `${env.trimEnd()}\n${line}\n`);
  rmSync(STATE_FILE, { force: true });
  console.log(`TIKTOK_REFRESH_TOKEN gravado no .env (scopes: ${j.scope}; válido ~${Math.round(j.refresh_expires_in / 86400)} dias).`);
} else {
  console.log("Uso: url | exchange \"<endereço>\"");
}
