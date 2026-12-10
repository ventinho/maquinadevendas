/** General, widely published cosmetic layering guidance kept as data; the wording lives in the dictionaries under tools.skin.rules. */
export const ACTIVES = ["retinoid", "aha", "bha", "vitc", "bpo", "niacinamide", "azelaic", "hyaluronic", "peptides", "sunscreen"] as const;
export type Active = (typeof ACTIVES)[number];
export type Level = "ok" | "care" | "separate";

type Rule = { id: string; a: Active[]; b: Active[]; level: Level };

export const RULES: Rule[] = [
  { id: "retinoid-exfoliant", a: ["retinoid"], b: ["aha", "bha"], level: "separate" },
  { id: "retinoid-bpo", a: ["retinoid"], b: ["bpo"], level: "separate" },
  { id: "vitc-bpo", a: ["vitc"], b: ["bpo"], level: "separate" },
  { id: "retinoid-vitc", a: ["retinoid"], b: ["vitc"], level: "care" },
  { id: "retinoid-azelaic", a: ["retinoid"], b: ["azelaic"], level: "care" },
  { id: "aha-bha", a: ["aha"], b: ["bha"], level: "care" },
  { id: "exfoliant-vitc", a: ["aha", "bha"], b: ["vitc"], level: "care" },
  { id: "exfoliant-bpo", a: ["aha", "bha"], b: ["bpo"], level: "care" },
  { id: "azelaic-exfoliant", a: ["azelaic"], b: ["aha", "bha"], level: "care" },
  { id: "peptides-acids", a: ["peptides"], b: ["aha", "bha", "vitc"], level: "care" },
  { id: "vitc-niacinamide", a: ["vitc"], b: ["niacinamide"], level: "ok" },
  { id: "niacinamide-actives", a: ["niacinamide"], b: ["retinoid", "aha", "bha", "azelaic"], level: "ok" },
  { id: "hyaluronic-any", a: ["hyaluronic"], b: ["retinoid", "aha", "bha", "vitc", "bpo", "azelaic", "niacinamide", "peptides"], level: "ok" },
];

/** Actives whose use goes with daily sunscreen. */
export const SUN_TRIGGERS: Active[] = ["retinoid", "aha", "bha"];

export type Match = { id: string; level: Level; actives: Active[] };

const ORDER: Level[] = ["separate", "care", "ok"];

export function checkLayering(selected: Active[]): { matches: Match[]; sun: "needed" | "ok" | null } {
  const has = new Set(selected);
  const matches: Match[] = [];
  for (const r of RULES) {
    const involved = new Set<Active>();
    for (const x of r.a) for (const y of r.b) if (has.has(x) && has.has(y)) { involved.add(x); involved.add(y); }
    if (involved.size) matches.push({ id: r.id, level: r.level, actives: ACTIVES.filter((a) => involved.has(a)) });
  }
  matches.sort((m, n) => ORDER.indexOf(m.level) - ORDER.indexOf(n.level));
  const triggered = SUN_TRIGGERS.some((a) => has.has(a));
  return { matches, sun: triggered ? (has.has("sunscreen") ? "ok" : "needed") : null };
}
