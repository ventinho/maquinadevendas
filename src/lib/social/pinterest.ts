// Pinterest API v5 create pin (POST /v5/pins, media_source image_url). Docs: developers.pinterest.com/docs/api/v5/pins-create
// Takes an access token as a parameter (see pinterest-token.ts). Pure helpers are exported for tests.
import { DISCLOSURE } from "../video/caption.ts";

const API = "https://api.pinterest.com/v5";

/** Board id per niche from the env (numeric ids only); null = skip that niche. */
export function pinterestBoard(niche: string, env: Record<string, string | undefined> = process.env): string | null {
  const id = (niche === "b2b-saas" ? env.PINTEREST_BOARD_B2B : env.PINTEREST_BOARD_WELLNESS)?.trim();
  return id && /^\d+$/.test(id) ? id : null;
}

export function pinterestLink(base: string | undefined, nicheSlug: string, slug: string): string | null {
  const b = base?.trim().replace(/\/+$/, "");
  if (!b) return null;
  return `${b}/${nicheSlug}/${slug}?${new URLSearchParams({ utm_source: "pinterest", utm_medium: "pin", utm_campaign: slug })}`;
}

/** Only images already copied to this site are pinned: Pinterest fetches them from our public URL. */
export function ownImage(imageUrl: string | null, base: string | undefined): string | null {
  const b = base?.trim().replace(/\/+$/, "");
  return b && imageUrl?.startsWith(`${b}/api/images/`) ? imageUrl : null;
}

const cut = (s: string, max: number) => (s.length > max ? s.slice(0, max - 1).trimEnd() + "…" : s);

/** Product name (limit 100). */
export const pinTitle = (productTitle: string) => cut(productTitle.trim(), 100);

/** Affiliate notice first, then the stored summary and who it suits (limit 800). */
export const pinDescription = (summary: string, bestFor: string) => cut(`${DISCLOSURE}\n\n${summary.trim()} Best for: ${bestFor.trim()}`, 800);

export function pinBody(p: { boardId: string; title: string; summary: string; bestFor: string; image: string; link: string }) {
  return {
    board_id: p.boardId,
    title: pinTitle(p.title),
    description: pinDescription(p.summary, p.bestFor),
    alt_text: cut(p.title.trim(), 500),
    link: p.link,
    media_source: { source_type: "image_url", url: p.image },
  };
}

function describe(json: unknown, status: number): string {
  const err = json as { code?: number; message?: string } | null;
  if (status === 401) return "O token do Pinterest é inválido ou expirou.";
  if (status === 429) return "Limite de pedidos do Pinterest excedido: o pin segue na próxima execução.";
  return `O Pinterest recusou o pedido (${status}${err?.code ? `, código ${err.code}` : ""})${err?.message ? `: ${err.message.slice(0, 200)}` : ""}.`;
}

/** Creates the pin and returns its id. */
export async function createPin(token: string, body: ReturnType<typeof pinBody>): Promise<string> {
  let res: Response;
  try {
    res = await fetch(`${API}/pins`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(30_000),
    });
  } catch {
    throw new Error("Não foi possível contactar o Pinterest (sem ligação ou demasiado lento).");
  }
  const json = (await res.json().catch(() => null)) as { id?: string } | null;
  if (!res.ok || !json?.id) throw new Error(describe(json, res.status));
  return json.id;
}
