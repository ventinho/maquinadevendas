import { prisma } from "@/lib/prisma";
import { seal, unseal } from "@/lib/auth";
import type { TaskResult } from "@/lib/autopilot/tasks";
import { instagramConfig, type InstagramConfig } from "./instagram";

const KEY = "instagram_access_token";
const PURPOSE = "instagram-token";
/** Long-lived tokens last 60 days and can be refreshed once they are 24 h old; a weekly refresh keeps a wide margin. */
const REFRESH_EVERY_MS = 7 * 24 * 3600 * 1000;

/** The token in use, saved with the .env token it came from: when the .env token is changed by hand, the .env value wins again. */
type Saved = { from: string; token: string; at: number };

async function load(envToken: string): Promise<Saved | null> {
  const row = await prisma.appState.findUnique({ where: { key: KEY } });
  const plain = row ? unseal(row.value, PURPOSE) : null;
  const saved = plain ? (JSON.parse(plain) as Saved) : null;
  return saved?.from === envToken ? saved : null;
}

async function save(s: Saved) {
  const value = seal(JSON.stringify(s), PURPOSE); // AES-GCM, like the TikTok token: a DB dump alone does not leak it
  await prisma.appState.upsert({ where: { key: KEY }, create: { key: KEY, value }, update: { value } });
}

/** Instagram config with the newest refreshed token, or null when not configured. */
export async function instagramConfigLive(): Promise<InstagramConfig | null> {
  const cfg = instagramConfig();
  if (!cfg) return null;
  const saved = await load(cfg.token);
  return saved ? { ...cfg, token: saved.token } : cfg;
}

/** Autopilot task: refreshes the token for another 60 days about once a week. */
export async function refreshInstagramToken(now = Date.now()): Promise<TaskResult> {
  const cfg = instagramConfig();
  if (!cfg) return { status: "SKIPPED", summary: "O Instagram não está configurado." };
  if (cfg.host !== "graph.instagram.com")
    return { status: "SKIPPED", summary: "O token vem do Facebook Login: a renovação automática só funciona com tokens do login do Instagram." };

  const saved = await load(cfg.token);
  // First sight of a .env token: start the clock (Instagram refuses to refresh a token younger than 24 h).
  if (!saved) {
    await save({ from: cfg.token, token: cfg.token, at: now });
    return { status: "SKIPPED", summary: "Token novo do .env registado; a primeira renovação é daqui a 7 dias." };
  }
  const age = now - saved.at;
  if (age < REFRESH_EVERY_MS) return { status: "SKIPPED", summary: `Token renovado há ${Math.floor(age / 86_400_000)} dias; nada a fazer.` };

  let res: Response;
  try {
    res = await fetch(`https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(saved.token)}`, {
      signal: AbortSignal.timeout(30_000),
    });
  } catch {
    return { status: "FAILED", summary: "Não foi possível contactar o Instagram para renovar o token. Tenta outra vez amanhã." };
  }
  const json = (await res.json().catch(() => null)) as { access_token?: string; expires_in?: number } | null;
  if (!res.ok || !json?.access_token)
    return { status: "FAILED", summary: "O Instagram recusou a renovação do token. Se já expirou, gere um novo INSTAGRAM_ACCESS_TOKEN no painel da Meta." };
  await save({ from: cfg.token, token: json.access_token, at: now });
  const days = json.expires_in ? Math.round(json.expires_in / 86_400) : 60;
  return { status: "SUCCESS", summary: `Token do Instagram renovado; válido por mais ${days} dias.` };
}
