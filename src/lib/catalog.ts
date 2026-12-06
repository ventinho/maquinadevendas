import { z } from "zod";

// Product JSON is written by agents and the admin: validate on read so one bad row cannot break the page.
const SpecValueSchema = z.union([z.string(), z.number(), z.boolean()]);
// Prefer the list form: Postgres jsonb reorders object keys, a list keeps the row order the author chose.
const Specs = z.union([
  z.array(z.object({ label: z.string(), value: SpecValueSchema })),
  z.record(z.string(), SpecValueSchema).transform((o) => Object.entries(o).map(([label, value]) => ({ label, value }))),
]);
const List = z.array(z.string());

export type SpecValue = z.infer<typeof SpecValueSchema>;

export type ComparableProduct = {
  id: string;
  title: string;
  summary: string;
  bestFor: string;
  specs: Record<string, SpecValue>;
  specOrder: string[];
  pros: string[];
  cons: string[];
  href?: string;
};

export function toComparable(p: {
  id: string;
  title: string;
  summary: string;
  bestFor: string;
  specsJson: unknown;
  prosJson: unknown;
  consJson: unknown;
}): ComparableProduct {
  const specs = Specs.safeParse(p.specsJson).data ?? [];
  return {
    id: p.id,
    title: p.title,
    summary: p.summary,
    bestFor: p.bestFor,
    specs: Object.fromEntries(specs.map((s) => [s.label, s.value])),
    specOrder: specs.map((s) => s.label),
    pros: List.safeParse(p.prosJson).data ?? [],
    cons: List.safeParse(p.consJson).data ?? [],
  };
}

/** Spec rows in first-seen order across products, so the table rows register across columns. */
export function specKeys(products: ComparableProduct[]): string[] {
  return [...new Set(products.flatMap((p) => p.specOrder))];
}

/** Price shown on cards: the stored label, else a price-like spec row ("Starting price", "Price"). */
export function priceOf(priceLabel: string | null, specs: Record<string, SpecValue>): string | null {
  if (priceLabel) return priceLabel;
  const key = Object.keys(specs).find((k) => /^(starting price|price|from)$/i.test(k));
  return key && typeof specs[key] !== "boolean" ? String(specs[key]) : null;
}

export const isSampleProduct = (id: string) => id.startsWith("sample_");

/** "3 products compared on vitamin C form, concentration, fragrance-free and pH, plus the main trade-off of each." */
export function scopeLine(count: number, keys: string[]): string {
  const noun = count === 1 ? "product" : "products";
  // Lower-case the first letter of plain words only, so labels like "SPF" or "pH" keep their casing.
  const facts = keys.map((k) => (/^[A-Z][a-z]/.test(k) ? k[0].toLowerCase() + k.slice(1) : k));
  if (facts.length === 0) return `${count} ${noun} compared, with the main trade-off of each.`;
  const join = (xs: string[]) => (xs.length === 1 ? xs[0] : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
  // Never present a cut list as complete: past four facts, state the total and say "including".
  if (facts.length > 4) {
    return `${count} ${noun} compared on ${facts.length} facts, including ${join(facts.slice(0, 3))}, plus the main trade-off of each.`;
  }
  return `${count} ${noun} compared on ${join(facts)}, plus the main trade-off of each.`;
}
