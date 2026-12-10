import { createHash } from "node:crypto";
import { z } from "zod";
import { List, Specs } from "./catalog.ts";

// Pure parts of the translation agent (hashing, output schema, validation). No DB, no API: unit-testable.

export type SourceText = {
  summary: string;
  bestFor: string;
  priceLabel: string | null;
  specsJson: unknown;
  prosJson: unknown;
  consJson: unknown;
  faqJson?: unknown;
};
export const Faq = z.array(z.object({ q: z.string(), a: z.string() }));
export type FaqItem = z.infer<typeof Faq>[number];
export type Spec = { label: string; value: string | number | boolean };
export type Translated = { summary: string; bestFor: string; priceLabel: string | null; specs: Spec[]; pros: string[]; cons: string[]; faq: FaqItem[] };

/** JSON with sorted object keys, so equal content always hashes equal (jsonb reorders keys). */
function canonical(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(canonical).join(",")}]`;
  if (v && typeof v === "object")
    return `{${Object.entries(v as Record<string, unknown>)
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([k, x]) => `${JSON.stringify(k)}:${canonical(x)}`)
      .join(",")}}`;
  return JSON.stringify(v ?? null);
}
const sha = (v: unknown) => createHash("sha256").update(canonical(v)).digest("hex");

// The FAQ joins the hash only when there is one, so products without a FAQ keep the hash their translations were made with.
export const productSourceHash = (p: SourceText) => {
  const s = sourceParts(p);
  return sha({ summary: p.summary, bestFor: p.bestFor, priceLabel: p.priceLabel, specs: s.specs, pros: s.pros, cons: s.cons, ...(s.faq.length ? { faq: s.faq } : {}) });
};
/** Hash of the English facts alone: the FAQ is rewritten when it no longer matches. */
export const factsHash = (p: SourceText) => productSourceHash({ ...p, faqJson: null });
export const tabSourceHash = (name: string) => sha({ name });

/** The English text in the shape the model sees; malformed JSON degrades to empty lists like toComparable. */
export function sourceParts(p: SourceText) {
  return {
    specs: (Specs.safeParse(p.specsJson).data ?? []) as Spec[],
    pros: List.safeParse(p.prosJson).data ?? [],
    cons: List.safeParse(p.consJson).data ?? [],
    faq: Faq.safeParse(p.faqJson).data ?? [],
  };
}

const Out = z.object({
  summary: z.string(),
  bestFor: z.string(),
  priceLabel: z.string().nullable(),
  specs: z.array(z.object({ label: z.string(), value: z.string() })),
  pros: z.array(z.string()),
  cons: z.array(z.string()),
  faq: Faq,
  tabName: z.string(),
});
export type LocaleOut = z.infer<typeof Out>;

/** One entry per requested locale, keyed by locale code. */
export const outputSchema = (locales: readonly string[]) => z.object(Object.fromEntries(locales.map((l) => [l, Out])));

/**
 * Checks one locale's output against the English source (same lengths and order, nothing blank) and rebuilds the
 * non-string spec values from the source, so numbers and booleans can never be altered. Returns an error string on failure.
 */
export function validateLocale(src: SourceText, out: LocaleOut): { ok: true; data: Translated; tabName: string } | { ok: false; error: string } {
  const s = sourceParts(src);
  const blank = (t: string) => !t.trim();
  if (blank(out.summary) || blank(out.bestFor) || blank(out.tabName)) return { ok: false, error: "texto vazio" };
  if (out.specs.length !== s.specs.length) return { ok: false, error: "número de especificações diferente" };
  if (out.pros.length !== s.pros.length || out.cons.length !== s.cons.length) return { ok: false, error: "número de pontos diferente" };
  if ([...out.pros, ...out.cons].some(blank)) return { ok: false, error: "ponto vazio" };
  if (out.faq.length !== s.faq.length || out.faq.some((f) => blank(f.q) || blank(f.a))) return { ok: false, error: "perguntas frequentes incompletas" };
  if ((src.priceLabel === null) !== (out.priceLabel === null) || (out.priceLabel !== null && blank(out.priceLabel)))
    return { ok: false, error: "preço inconsistente com o original" };
  const specs: Spec[] = [];
  for (let i = 0; i < s.specs.length; i++) {
    const o = out.specs[i];
    if (blank(o.label)) return { ok: false, error: "rótulo vazio" };
    const orig = s.specs[i].value;
    if (typeof orig === "string" && blank(o.value)) return { ok: false, error: "valor vazio" };
    specs.push({ label: o.label.trim(), value: typeof orig === "string" ? o.value.trim() : orig });
  }
  return {
    ok: true,
    tabName: out.tabName.trim(),
    data: { summary: out.summary.trim(), bestFor: out.bestFor.trim(), priceLabel: out.priceLabel?.trim() ?? null, specs, pros: out.pros.map((x) => x.trim()), cons: out.cons.map((x) => x.trim()), faq: out.faq.map((f) => ({ q: f.q.trim(), a: f.a.trim() })) },
  };
}
