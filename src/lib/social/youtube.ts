// YouTube Data API v3 videos.insert, resumable upload. Docs: developers.google.com/youtube/v3/guides/using_resumable_upload_protocol
// Flow: POST upload?uploadType=resumable&part=snippet,status (metadata) -> Location header -> PUT the MP4 bytes -> 200/201 with the video resource.
// Takes an access token as a parameter (see youtube-token.ts). Pure helpers are exported for tests.
import { composeCaption } from "../video/caption.ts";

const UPLOAD = "https://www.googleapis.com/upload/youtube/v3/videos";
/** Science & Technology for software, Howto & Style for wellness. */
const CATEGORY: Record<string, string> = { "b2b-saas": "28", "womens-wellness": "26", pets: "15", languages: "27" };

/** YouTube titles and descriptions reject < and >. */
const noAngles = (s: string) => s.replace(/[<>]/g, "");

export function youtubeLink(base: string | undefined, nicheSlug: string, slug: string): string | null {
  const b = base?.trim().replace(/\/+$/, "");
  if (!b) return null;
  return `${b}/${nicheSlug}/${slug}?${new URLSearchParams({ utm_source: "youtube", utm_medium: "shorts", utm_campaign: slug })}`;
}

/** Product name + #Shorts, at most 100 characters. */
export const youtubeTitle = (productTitle: string) => `${noAngles(productTitle).replace(/\s+/g, " ").trim().slice(0, 91).trimEnd()} #Shorts`;

/** Same caption as the other platforms (affiliate notice first, then our product link). */
export const youtubeDescription = (postText: string, link: string | null, hashtags: string[]) =>
  noAngles(composeCaption(postText, link, hashtags)).slice(0, 5000);

export function youtubeBody(title: string, description: string, nicheSlug: string) {
  return {
    snippet: { title, description, categoryId: CATEGORY[nicheSlug] ?? "28" },
    // The narration is a synthetic voice, so the altered/synthetic content flag is set.
    status: { privacyStatus: "public", selfDeclaredMadeForKids: false, containsSyntheticMedia: true },
  };
}

const FRIENDLY: Record<string, string> = {
  quotaExceeded: "O YouTube atingiu a quota diária da API: o vídeo segue na próxima execução.",
  uploadLimitExceeded: "O canal do YouTube atingiu o limite diário de uploads: o vídeo segue na próxima execução.",
  youtubeSignupRequired: "A conta Google desta autorização não tem um canal do YouTube.",
  forbidden: "O YouTube recusou o upload (permissões da autorização). Refaça a autorização com o scope youtube.upload.",
  authError: "O token do YouTube é inválido ou expirou.",
};

function describe(json: unknown, status: number): string {
  const err = (json as { error?: { message?: string; errors?: { reason?: string }[] } } | null)?.error;
  const reason = err?.errors?.[0]?.reason;
  return (reason && FRIENDLY[reason]) || `O YouTube recusou o pedido (${status}${reason ? `, ${reason}` : ""})${err?.message ? `: ${err.message.slice(0, 200)}` : ""}.`;
}

/**
 * Uploads the MP4 and returns the video id and the privacy YouTube applied: API projects that have not passed YouTube's audit
 * get public uploads locked to "private". shortcut: no resume after a dropped PUT (the video may exist), upgrade if uploads fail often.
 */
export async function uploadShort(token: string, file: Buffer, body: ReturnType<typeof youtubeBody>): Promise<{ id: string; privacy: string }> {
  let start: Response;
  try {
    start = await fetch(`${UPLOAD}?uploadType=resumable&part=snippet,status`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json; charset=UTF-8",
        "X-Upload-Content-Length": String(file.length),
        "X-Upload-Content-Type": "video/mp4",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(30_000),
    });
  } catch {
    throw new Error("Não foi possível contactar o YouTube (sem ligação ou demasiado lento).");
  }
  const session = start.headers.get("location");
  if (!start.ok || !session?.startsWith("https://")) throw new Error(describe(await start.json().catch(() => null), start.status));

  let res: Response;
  try {
    res = await fetch(session, {
      method: "PUT",
      headers: { "Content-Type": "video/mp4", "Content-Length": String(file.length) },
      body: new Uint8Array(file),
      signal: AbortSignal.timeout(180_000),
    });
  } catch {
    throw new Error("O envio do vídeo para o YouTube falhou (sem ligação ou demasiado lento).");
  }
  const json = (await res.json().catch(() => null)) as { id?: string; status?: { privacyStatus?: string } } | null;
  if (!res.ok || !json?.id) throw new Error(describe(json, res.status));
  return { id: json.id, privacy: json.status?.privacyStatus ?? "unknown" };
}
