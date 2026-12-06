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

export const isSampleProduct = (id: string) => id.startsWith("sample_");
