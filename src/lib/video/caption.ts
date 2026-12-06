// Pure: builds the post text per platform. Links and the disclosure are added by code, never by the model.

export const DISCLOSURE = "#ad · Contains affiliate links. Prices can change.";
export type Platform = "instagram" | "tiktok";
// Instagram caption: 2200 chars. TikTok title: 2200 UTF-16 runes (Content Posting API reference).
const MAX = 2200;

export function normalizeHashtags(tags: string[]): string[] {
  const clean = tags
    .map((t) => "#" + t.replace(/[^\p{L}\p{N}_]/gu, ""))
    .filter((t) => t.length > 1 && t.toLowerCase() !== "#ad");
  return [...new Set(clean)].slice(0, 10);
}

/** Product page with per-platform UTMs, or null when PUBLIC_BASE_URL is missing. */
export function productLink(base: string | undefined, nicheSlug: string, slug: string, platform: Platform): string | null {
  const b = base?.trim().replace(/\/+$/, "");
  if (!b) return null;
  const q = new URLSearchParams({ utm_source: platform, utm_medium: "social_video", utm_campaign: slug });
  return `${b}/${nicheSlug}/${slug}?${q}`;
}

/** Tracked affiliate redirect (secondary link). */
export const trackedLink = (base: string | undefined, productId: string): string | null =>
  base?.trim() ? `${base.trim().replace(/\/+$/, "")}/api/outbound/${productId}` : null;

/** Disclosure first: feeds cut captions after ~125 chars and FTC/ASA want it visible before "more". */
export function composeCaption(postText: string, link: string | null, hashtags: string[]): string {
  const tail = [link ? `Full comparison and offer: ${link}` : "", normalizeHashtags(hashtags).join(" ")].filter(Boolean);
  const room = MAX - DISCLOSURE.length - tail.join("\n\n").length - 4;
  const text = postText.replace(/#ad\b/gi, "").trim();
  const body = text.length > room ? text.slice(0, Math.max(0, room - 1)).trimEnd() + "…" : text;
  return [DISCLOSURE, body, ...tail].filter(Boolean).join("\n\n");
}
