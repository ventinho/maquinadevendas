import type { FaqItem } from "./translate-core.ts";

// Pure checks for the faq-writer agent (unit-testable): the FAQ is published without a human reading it.

/** Drops the product's own name, so a title like "My Household Ledger" is not read as first person. */
export const withoutName = (text: string, name: string) => (name.trim() ? text.split(name.trim()).join(" ") : text);

const FIRST_OR_SECOND = /\b(I|I'm|I've|me|my|we|we're|our|ours|you|your|yours)\b/i;
// "us" is checked case-sensitively so "US" (the country) is not read as first person.
const US = /\b[Uu]s\b/;
const HYPE = /\b(amazing|game[- ]?changer|revolutionary|incredible|best[- ]ever|must[- ]have|life[- ]changing|guaranteed)\b/i;
const MEDICAL = /\b(cures?|cured|treats?|treatment for|heals?|diagnos\w*|prevents? (disease|illness|cancer)|clinically proven)\b/i;
const INCOME = /\b(make|earn) \$?\d|\bget rich\b|\bpassive income\b/i;

/** Problems in pt-PT for the admin; empty when the FAQ can be published. */
export function faqProblems(items: FaqItem[], title: string): string[] {
  const out: string[] = [];
  if (items.length < 3 || items.length > 5) out.push("número de perguntas fora de 3 a 5");
  const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
  for (const { q, a } of items) {
    if (!q.trim().endsWith("?") || words(q) > 18) out.push("pergunta mal formada");
    if (words(a) < 8 || words(a) > 70) out.push("resposta com tamanho fora de 8 a 70 palavras");
    const all = `${q} ${a}`;
    if (FIRST_OR_SECOND.test(withoutName(all, title)) || US.test(withoutName(all, title))) out.push("primeira ou segunda pessoa");
    if (HYPE.test(all)) out.push("linguagem exagerada");
    if (MEDICAL.test(all)) out.push("alegação médica");
    if (INCOME.test(all)) out.push("promessa de rendimento");
    if (/https?:\/\/|www\./i.test(all)) out.push("contém links");
  }
  // Each answer must stand alone when an AI quotes it: the product is named in the questions.
  if (!items.some((f) => f.q.toLowerCase().includes(title.toLowerCase().split(/[:(|–—-]/)[0].trim()))) out.push("o nome do produto não aparece nas perguntas");
  return [...new Set(out)];
}
