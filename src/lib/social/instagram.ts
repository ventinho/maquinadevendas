// Instagram content publishing (Reels). Docs: developers.facebook.com/docs/instagram-platform/content-publishing
// Flow: POST /<ig-id>/media (REELS + video_url + caption) -> poll GET /<container>?fields=status_code -> POST /<ig-id>/media_publish.
// No credentials are logged. Pure helpers are exported for tests; no "@/" imports so node:test can load this file.

const HOSTS = ["graph.instagram.com", "graph.facebook.com"] as const;
const DEFAULT_VERSION = "v27.0";

export type InstagramConfig = { userId: string; token: string; host: (typeof HOSTS)[number]; version: string; baseUrl: string };

/** null = not configured. INSTAGRAM_API_HOST=graph.facebook.com for tokens obtained via Facebook Login. */
export function instagramConfig(env: Record<string, string | undefined> = process.env): InstagramConfig | null {
  const userId = env.INSTAGRAM_USER_ID?.trim();
  const token = env.INSTAGRAM_ACCESS_TOKEN?.trim();
  const baseUrl = env.PUBLIC_BASE_URL?.trim().replace(/\/+$/, "");
  if (!userId || !token || !baseUrl || !/^https:\/\//.test(baseUrl)) return null;
  const host = HOSTS.find((h) => h === env.INSTAGRAM_API_HOST?.trim()) ?? HOSTS[0];
  return { userId, token, host, version: env.INSTAGRAM_API_VERSION?.trim() || DEFAULT_VERSION, baseUrl };
}

export const publicVideoUrl = (baseUrl: string, videoId: string) => `${baseUrl}/api/videos/${videoId}`;
export function containerRequest(cfg: InstagramConfig, videoId: string, caption: string) {
  return {
    url: `https://${cfg.host}/${cfg.version}/${cfg.userId}/media`,
    body: new URLSearchParams({
      media_type: "REELS",
      video_url: publicVideoUrl(cfg.baseUrl, videoId),
      caption: caption.slice(0, 2200),
      access_token: cfg.token,
    }),
  };
}

export type ContainerState = "wait" | "ready" | "failed";
export function mapContainerStatus(code: string | undefined): ContainerState {
  if (code === "FINISHED" || code === "PUBLISHED") return "ready";
  if (code === "ERROR" || code === "EXPIRED") return "failed";
  return "wait";
}

function describe(json: unknown, status: number): string {
  const err = (json as { error?: { message?: string; code?: number } } | null)?.error;
  if (err?.code === 190) return "O token do Instagram expirou ou é inválido. Gere um novo INSTAGRAM_ACCESS_TOKEN.";
  if (err?.message) return `O Instagram recusou o pedido: ${err.message.slice(0, 300)}`;
  return `O Instagram respondeu com o erro ${status}.`;
}

async function call(url: string, init?: RequestInit): Promise<Record<string, unknown>> {
  let res: Response;
  try {
    res = await fetch(url, { ...init, signal: AbortSignal.timeout(30_000) });
  } catch {
    throw new Error("Não foi possível contactar o Instagram (sem ligação ou demasiado lento).");
  }
  const json = (await res.json().catch(() => null)) as Record<string, unknown> | null;
  if (!res.ok || !json) throw new Error(describe(json, res.status));
  return json;
}

/** media_publish was sent but its answer was lost: the Reel may be live. Never retry blindly. */
export class PublishUncertain extends Error {
  containerId: string;
  constructor(containerId: string, message: string) {
    super(message);
    this.containerId = containerId; // no parameter property: node --test strips types only
  }
}

/** True when the container was published (used to settle a PublishUncertain). */
export async function containerPublished(cfg: InstagramConfig, containerId: string): Promise<boolean> {
  const s = await call(`https://${cfg.host}/${cfg.version}/${containerId}?fields=status_code&access_token=${encodeURIComponent(cfg.token)}`);
  return s.status_code === "PUBLISHED";
}

/** Publishes the Reel and returns the media id. Instagram downloads the video from PUBLIC_BASE_URL itself. */
export async function publishReel(cfg: InstagramConfig, videoId: string, caption: string, opts = { intervalMs: 5000, maxPolls: 60 }): Promise<string> {
  const req = containerRequest(cfg, videoId, caption);
  const created = await call(req.url, { method: "POST", body: req.body });
  const containerId = String(created.id ?? "");
  if (!containerId) throw new Error("O Instagram não devolveu o identificador do contentor.");

  return waitAndPublish(cfg, containerId, opts);
}

type PollOpts = { intervalMs: number; maxPolls: number };

/** Polls the container until Instagram has fetched the media, then publishes it and returns the media id. */
async function waitAndPublish(cfg: InstagramConfig, containerId: string, opts: PollOpts): Promise<string> {
  for (let i = 0; i < opts.maxPolls; i++) {
    const s = await call(`https://${cfg.host}/${cfg.version}/${containerId}?fields=status_code&access_token=${encodeURIComponent(cfg.token)}`);
    const state = mapContainerStatus(s.status_code as string | undefined);
    if (state === "failed") throw new Error("O Instagram não conseguiu processar o conteúdo (confirme que o URL público do ficheiro está acessível).");
    if (state === "ready") {
      const pub = await call(`https://${cfg.host}/${cfg.version}/${cfg.userId}/media_publish`, {
        method: "POST",
        body: new URLSearchParams({ creation_id: containerId, access_token: cfg.token }),
      }).catch((e) => {
        throw new PublishUncertain(containerId, e instanceof Error ? e.message : String(e));
      });
      const id = String(pub.id ?? "");
      if (!id) throw new Error("O Instagram não devolveu o identificador da publicação.");
      return id;
    }
    await new Promise((r) => setTimeout(r, opts.intervalMs));
  }
  throw new Error("O Instagram demorou demasiado a processar a publicação. Tente outra vez daqui a pouco.");
}

// --- Comment replies (pure parts) ---
export type IgComment = { id: string; text?: string; username?: string; timestamp?: string; replies?: { data?: { username?: string }[] } };

/** Top-level comments from other people, under 7 days old, that our account has not answered yet. */
export function commentsToAnswer(comments: IgComment[], me: string, done: Set<string>, now = Date.now()): IgComment[] {
  return comments.filter(
    (c) =>
      c.text?.trim() &&
      c.username?.toLowerCase() !== me.toLowerCase() &&
      !done.has(c.id) &&
      now - Date.parse(c.timestamp ?? "") < 7 * 86_400_000 &&
      !(c.replies?.data ?? []).some((r) => r.username?.toLowerCase() === me.toLowerCase()),
  );
}

/** A reply we are willing to post: short, plain characters, no domain-like tokens, no first person, and not an echo of
 * the comment (a comment cannot get its own text posted under our name). */
export function replyAllowed(text: string, comments = ""): boolean {
  if (text.length < 8 || text.length > 220 || !/^[A-Za-z0-9 .,:;!?'"()$€£%&+-]+$/.test(text)) return false;
  // No links in any spelling: a dot may only end a sentence or sit inside a price ("$29.99"), never touch a letter
  // or float between spaces, and no IP-like digit runs.
  if (/https?|www|\.(?=[A-Za-z])|\s\.\s*[A-Za-z]|\d+\.\d+\.\d+/i.test(text)) return false;
  if (/\b(I|I'm|I've|my|me|we|our|us)\b/.test(text)) return false;
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const c = norm(comments);
  const words = norm(text).split(" ");
  for (let i = 0; i + 5 <= words.length; i++) if (c.includes(words.slice(i, i + 5).join(" "))) return false;
  return true;
}
