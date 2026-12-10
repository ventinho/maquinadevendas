import { prisma } from "@/lib/prisma";
import { seal, unseal } from "@/lib/auth";

/**
 * Access token from a refresh token the provider may rotate (as tiktok-token.ts does): the newest one lives sealed in AppState,
 * stored with the .env token it replaced, so a token pasted by hand into .env wins again. `request` sends the provider's refresh call.
 */
export async function accessTokenFromRefresh(o: {
  name: string;
  key: string;
  envToken: string;
  request: (refreshToken: string) => Promise<Response>;
}): Promise<string> {
  const row = await prisma.appState.findUnique({ where: { key: o.key } });
  const plain = row ? unseal(row.value, o.key) : null;
  const saved = plain ? (JSON.parse(plain) as { from: string; token: string }) : null;
  const refreshToken = saved && saved.from === o.envToken ? saved.token : o.envToken;

  let res: Response;
  try {
    res = await o.request(refreshToken);
  } catch {
    throw new Error(`Não foi possível contactar o ${o.name} para renovar o token.`);
  }
  const json = (await res.json().catch(() => null)) as { access_token?: string; refresh_token?: string } | null;
  if (!res.ok || !json?.access_token)
    throw new Error(`O ${o.name} recusou a renovação do token (${res.status}). Refaça a autorização da app e atualize o refresh token no .env da VPS.`);
  if (json.refresh_token && json.refresh_token !== refreshToken) {
    const value = seal(JSON.stringify({ from: o.envToken, token: json.refresh_token }), o.key);
    await prisma.appState.upsert({ where: { key: o.key }, create: { key: o.key, value }, update: { value } });
  }
  return json.access_token;
}
