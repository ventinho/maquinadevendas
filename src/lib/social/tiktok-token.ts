import { prisma } from "@/lib/prisma";
import { seal, unseal } from "@/lib/auth";

const KEY = "tiktok_refresh_token";

export const tiktokConfigured = () =>
  Boolean(process.env.TIKTOK_CLIENT_KEY && process.env.TIKTOK_CLIENT_SECRET && process.env.TIKTOK_REFRESH_TOKEN);

/**
 * TikTok rotates the refresh token on every refresh (access token ~24 h, refresh token ~1 year). The newest one lives in AppState,
 * stored with the .env token it replaced: if the .env token is changed by hand, the .env value wins again.
 */
export async function getTikTokAccessToken(): Promise<string> {
  const envToken = process.env.TIKTOK_REFRESH_TOKEN!;
  const row = await prisma.appState.findUnique({ where: { key: KEY } });
  // Sealed with AES-GCM (key from SESSION_SECRET): a DB dump alone does not leak a year-long token.
  const plain = row ? unseal(row.value, "tiktok-refresh") : null;
  const saved = plain ? (JSON.parse(plain) as { from: string; token: string }) : null;
  const refreshToken = saved && saved.from === envToken ? saved.token : envToken;

  let res: Response;
  try {
    res = await fetch("https://open.tiktokapis.com/v2/oauth/token/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_key: process.env.TIKTOK_CLIENT_KEY!,
        client_secret: process.env.TIKTOK_CLIENT_SECRET!,
        grant_type: "refresh_token",
        refresh_token: refreshToken,
      }),
      signal: AbortSignal.timeout(30_000),
    });
  } catch {
    throw new Error("Não foi possível contactar o TikTok para renovar o token.");
  }
  const json = (await res.json().catch(() => null)) as { access_token?: string; refresh_token?: string } | null;
  if (!res.ok || !json?.access_token)
    throw new Error("O TikTok recusou a renovação do token. Gere um novo TIKTOK_REFRESH_TOKEN (refazer a autorização da app).");
  if (json.refresh_token && json.refresh_token !== refreshToken) {
    const value = seal(JSON.stringify({ from: envToken, token: json.refresh_token }), "tiktok-refresh");
    await prisma.appState.upsert({ where: { key: KEY }, create: { key: KEY, value }, update: { value } });
  }
  return json.access_token;
}
