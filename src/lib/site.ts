import type { Niche } from "@prisma/client";

// Brand name, decided in one place.
export const BRAND = "Plainspecx";

export const NICHES = {
  "b2b-saas": {
    niche: "B2B_SAAS",
    name: "Business software",
    title: "Business software, compared",
    scope: "AI, productivity, hosting, accounting and automation tools for small teams, compared on price, limits and trade-offs.",
  },
  "womens-wellness": {
    niche: "WOMENS_WELLNESS",
    name: "Wellness & skincare",
    title: "Wellness and skincare, compared",
    scope: "Skincare by ingredient, everyday wellness, practical motherhood and organisation products, compared on what they contain and who they suit.",
  },
  pets: {
    niche: "PETS",
    name: "Pets & training",
    title: "Pet training and care, compared",
    scope: "Dog and cat training courses, behaviour guides and care products, compared on method, format and who they suit.",
  },
  languages: {
    niche: "LANGUAGES",
    name: "Language learning",
    title: "Language learning, compared",
    scope: "Apps, courses and study guides for learning a new language, compared on method, level, format and price.",
  },
} as const satisfies Record<string, { niche: Niche; name: string; title: string; scope: string }>;

export type NicheSlug = keyof typeof NICHES;

/** Public URL segment of a niche, e.g. B2B_SAAS -> "b2b-saas". */
export function nicheSlug(niche: Niche): NicheSlug {
  return (Object.keys(NICHES) as NicheSlug[]).find((k) => NICHES[k].niche === niche)!;
}

export function isNicheSlug(value: string): value is NicheSlug {
  return Object.hasOwn(NICHES, value);
}

/** Public origin, no trailing slash. Prerendered pages bake the build-time value, so the fallback is the live domain. */
export const SITE_URL = (process.env.PUBLIC_BASE_URL?.trim() || "https://plainspecx.com").replace(/\/+$/, "");
