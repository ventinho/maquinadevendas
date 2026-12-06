import type { Niche } from "@prisma/client";

// shortcut: provisional brand name, decided in one place; change it here when the final name exists.
export const BRAND = "Plainspec";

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
} as const satisfies Record<string, { niche: Niche; name: string; title: string; scope: string }>;

export type NicheSlug = keyof typeof NICHES;

export function isNicheSlug(value: string): value is NicheSlug {
  return Object.hasOwn(NICHES, value);
}
