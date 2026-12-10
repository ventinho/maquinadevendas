import { z } from "zod";

// Product JSON is written by agents and the admin: validate on read so one bad row cannot break the page.
const SpecValueSchema = z.union([z.string(), z.number(), z.boolean()]);
// Prefer the list form: Postgres jsonb reorders object keys, a list keeps the row order the author chose.
export const Specs = z.union([
  z.array(z.object({ label: z.string(), value: SpecValueSchema })),
  z.record(z.string(), SpecValueSchema).transform((o) => Object.entries(o).map(([label, value]) => ({ label, value }))),
]);
export const List = z.array(z.string());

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
  imageUrl?: string | null;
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

export type ScopeWords = {
  none: string;
  few: string;
  many: string;
  noun: (n: number) => string;
  join: (xs: string[]) => string;
  /** Lower-case plain words inside the sentence (off for German, where nouns keep their capital). */
  lower: boolean;
};

const EN_SCOPE: ScopeWords = {
  none: "{count} {products} compared, with the main trade-off of each.",
  few: "{count} {products} compared on {facts}, plus the main trade-off of each.",
  many: "{count} {products} compared on {total} facts, including {facts}, plus the main trade-off of each.",
  noun: (n) => (n === 1 ? "product" : "products"),
  join: (xs) => (xs.length === 1 ? xs[0] : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`),
  lower: true,
};

/** "3 products compared on vitamin C form, concentration, fragrance-free and pH, plus the main trade-off of each." */
export function scopeLine(count: number, keys: string[], w: ScopeWords = EN_SCOPE): string {
  // Lower-case the first letter of plain words only, so labels like "SPF" or "pH" keep their casing.
  const facts = w.lower ? keys.map((k) => (/^\p{Lu}\p{Ll}/u.test(k) ? k[0].toLowerCase() + k.slice(1) : k)) : keys;
  const fill = (tpl: string, list: string[]) =>
    tpl.replace("{count}", String(count)).replace("{products}", w.noun(count)).replace("{total}", String(facts.length)).replace("{facts}", w.join(list));
  if (facts.length === 0) return fill(w.none, []);
  // Never present a cut list as complete: past four facts, state the total and say "including".
  return facts.length > 4 ? fill(w.many, facts.slice(0, 3)) : fill(w.few, facts);
}

const CURRENCY: Record<string, string> = { $: "USD", "€": "EUR", "£": "GBP" };

/** schema.org Offer price from a label that starts with a plain amount ("$29 one-time", "€8.99 / month"); null when unclear ("Free; Pro $29", "From $40/mo"). */
export function offerOf(label: string | null): { price: string; priceCurrency: string } | null {
  const m = label?.trim().match(/^([$€£])\s?(\d{1,6}(?:\.\d{1,2})?)(?![\d,])/);
  return m ? { price: m[2], priceCurrency: CURRENCY[m[1]] } : null;
}
