import { nicheSlug } from "@/lib/site";
import type { Niche } from "@prisma/client";
import { composeCaption, productLink, trackedLink, type Platform } from "./caption";

type Stored = { script?: { postText?: string; hashtags?: string[] } };
type P = { id: string; niche: Niche; slug: string };

/** Caption of one platform, rebuilt from the stored script so a changed PUBLIC_BASE_URL or slug is always respected. */
export function captionFor(scriptJson: unknown, p: P, platform: Platform): string {
  const s = (scriptJson as Stored)?.script;
  return composeCaption(s?.postText ?? "", productLink(process.env.PUBLIC_BASE_URL, nicheSlug(p.niche), p.slug, platform), s?.hashtags ?? []);
}

export const linksFor = (p: P) => ({
  page: productLink(process.env.PUBLIC_BASE_URL, nicheSlug(p.niche), p.slug, "instagram")?.split("?")[0] ?? null,
  tracked: trackedLink(process.env.PUBLIC_BASE_URL, p.id),
});
