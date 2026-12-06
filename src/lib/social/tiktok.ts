// TikTok Content Posting API, Direct Post with FILE_UPLOAD. Docs: developers.tiktok.com/doc/content-posting-api-reference-direct-post
// Flow: creator_info/query -> publish/video/init (FILE_UPLOAD) -> PUT chunk(s) with Content-Range -> status/fetch.
// Takes an access token as a parameter (see tiktok-token.ts). No "@/" imports so node:test can load this file.

const API = "https://open.tiktokapis.com";
const MB = 1024 * 1024;

export const PRIVACY_LEVELS = ["SELF_ONLY", "MUTUAL_FOLLOW_FRIENDS", "FOLLOWER_OF_CREATOR", "PUBLIC_TO_EVERYONE"] as const;
export type Privacy = (typeof PRIVACY_LEVELS)[number];

/** Files up to 64 MB go in one chunk. Bigger ones use 32 MB chunks, the last absorbing the remainder (limit 128 MB). */
export function planChunks(size: number): { chunkSize: number; total: number; ranges: { start: number; end: number }[] } {
  const chunkSize = size <= 64 * MB ? size : 32 * MB;
  const total = Math.max(1, Math.floor(size / chunkSize));
  const ranges = Array.from({ length: total }, (_, i) => ({
    start: i * chunkSize,
    end: i === total - 1 ? size - 1 : (i + 1) * chunkSize - 1,
  }));
  return { chunkSize, total, ranges };
}

export type TikTokState = "wait" | "done" | "failed";
export function mapPublishStatus(status: string | undefined): TikTokState {
  if (status === "PUBLISH_COMPLETE") return "done";
  if (status === "FAILED") return "failed";
  return "wait";
}

export function initBody(size: number, caption: string, privacy: Privacy) {
  const { chunkSize, total } = planChunks(size);
  return {
    post_info: { title: caption.slice(0, 2200), privacy_level: privacy },
    source_info: { source: "FILE_UPLOAD", video_size: size, chunk_size: chunkSize, total_chunk_count: total },
  };
}

const FRIENDLY: Record<string, string> = {
  unaudited_client_can_only_post_to_private_accounts:
    "A app do TikTok ainda não foi auditada: só pode publicar em modo privado (SELF_ONLY) e para uma conta privada. Peça a auditoria no portal TikTok for Developers.",
  access_token_invalid: "O token do TikTok é inválido ou expirou.",
  scope_not_authorized: "A app do TikTok não tem a permissão video.publish autorizada para esta conta.",
  rate_limit_exceeded: "Limite de pedidos do TikTok excedido. Tente daqui a um minuto.",
  spam_risk_too_many_posts: "O TikTok bloqueou a publicação por excesso de publicações hoje.",
};

async function api(path: string, token: string, body: unknown): Promise<Record<string, unknown>> {
  let res: Response;
  try {
    res = await fetch(`${API}${path}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json; charset=UTF-8" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(30_000),
    });
  } catch {
    throw new Error("Não foi possível contactar o TikTok (sem ligação ou demasiado lento).");
  }
  const json = (await res.json().catch(() => null)) as { data?: Record<string, unknown>; error?: { code?: string; message?: string } } | null;
  const code = json?.error?.code;
  if (!res.ok || !json || (code && code !== "ok")) {
    throw new Error((code && FRIENDLY[code]) || `O TikTok recusou o pedido${code ? ` (${code})` : ` (${res.status})`}${json?.error?.message ? `: ${json.error.message.slice(0, 200)}` : ""}.`);
  }
  return json.data ?? {};
}

export async function creatorInfo(token: string): Promise<{ privacyOptions: string[]; maxDurationSec: number; nickname: string }> {
  const d = await api("/v2/post/publish/creator_info/query/", token, {});
  return {
    privacyOptions: (d.privacy_level_options as string[]) ?? [],
    maxDurationSec: Number(d.max_video_post_duration_sec ?? 0),
    nickname: String(d.creator_nickname ?? ""),
  };
}

/** Uploads the MP4 bytes and waits for the result. Returns the publish_id and whether TikTok finished posting. */
/** One status check; throws with TikTok's reason when the post failed. */
export async function publishState(token: string, publishId: string): Promise<TikTokState> {
  const s = await api("/v2/post/publish/status/fetch/", token, { publish_id: publishId });
  const state = mapPublishStatus(s.status as string | undefined);
  if (state === "failed") throw new Error(`O TikTok rejeitou o vídeo (${String(s.fail_reason ?? "motivo desconhecido")}).`);
  return state;
}

export async function publishVideo(
  token: string,
  file: Buffer,
  caption: string,
  privacy: Privacy,
  opts = { intervalMs: 4000, maxPolls: 30 },
): Promise<{ publishId: string; complete: boolean }> {
  const info = await creatorInfo(token);
  if (!info.privacyOptions.includes(privacy))
    throw new Error(`Esta conta TikTok não permite "${privacy}". Opções: ${info.privacyOptions.join(", ") || "nenhuma"}.`);

  const init = await api("/v2/post/publish/video/init/", token, initBody(file.length, caption, privacy));
  const publishId = String(init.publish_id ?? "");
  const uploadUrl = String(init.upload_url ?? "");
  if (!publishId || !uploadUrl.startsWith("https://")) throw new Error("O TikTok não devolveu o destino do upload.");

  for (const r of planChunks(file.length).ranges) {
    const chunk = file.subarray(r.start, r.end + 1);
    let res: Response;
    try {
      res = await fetch(uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": "video/mp4", "Content-Length": String(chunk.length), "Content-Range": `bytes ${r.start}-${r.end}/${file.length}` },
        body: new Uint8Array(chunk),
        signal: AbortSignal.timeout(120_000),
      });
    } catch {
      throw new Error("O envio do vídeo para o TikTok falhou (sem ligação ou demasiado lento).");
    }
    if (res.status !== 201 && res.status !== 206) throw new Error(`O TikTok recusou o envio do vídeo (${res.status}).`);
  }

  for (let i = 0; i < opts.maxPolls; i++) {
    if ((await publishState(token, publishId)) === "done") return { publishId, complete: true };
    await new Promise((r) => setTimeout(r, opts.intervalMs));
  }
  return { publishId, complete: false };
}
