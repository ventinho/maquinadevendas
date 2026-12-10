import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { AgentError, MODELS, recordRun } from "@/lib/anthropic";
import { afterCall, callStructured } from "@/lib/agents";
import { LOCALE_INFO, TRANSLATED_LOCALES, type Locale } from "@/lib/i18n/config";
import type { TaskResult } from "@/lib/autopilot/tasks";
import { outputSchema, productSourceHash, sourceParts, tabSourceHash, validateLocale } from "./translate-core.ts";

export { productSourceHash, tabSourceHash };

// The "translator" agent: English product copy -> fr, es, de, it, pt-br. One call per product returns every locale that needs it.

const RULES = `You translate comparison-site product copy from English. Follow .claude/agents/translator.md rules:
- Third person, neutral and factual, no hype, no first or second person where avoidable. Never add, remove, round or change a fact, price, number or ingredient.
- No medical or curative claims: keep hedges such as "may help" hedged in the target language.
- Brand and product names, model names and units stay as they are. A price keeps its amount and currency; only the period word is translated ("/month" becomes "/mois", "/Monat", "/mes", "/mese", "/mes" for pt-br: "/mês").
- Specs: translate every label. Translate a value only when it is words; numbers, units, model names and other proper names stay unchanged. Keep the same number of specs, pros and cons, in the same order.
- Locale conventions: fr = French (France); es = neutral Spanish; de = German, impersonal or "Sie", never "du"; it = Italian; pt-br = Brazilian Portuguese (never European): "aplicativo", "celular", "cadastro".
- priceLabel is null when the source is null. tabName is the category name, translated.
- faq: translate every question and answer, same number and order; an empty list stays empty.
Return one object keyed by locale code, containing exactly the requested locales.`;

type Opts = { force?: boolean };
export type TranslateResult = { id: string; title: string; locales: string[] } | null;

/** Translates one product (and its tab name) into every locale that is missing or stale; `force` redoes all five. */
export async function translateProduct(productId: string, opts: Opts = {}): Promise<TranslateResult> {
  const p = await prisma.product.findUnique({
    where: { id: productId },
    include: { tab: { select: { id: true, name: true } }, translations: { select: { locale: true, sourceHash: true } } },
  });
  if (!p) throw new Error("Este produto já não existe.");
  const tabTr = await prisma.tabTranslation.findMany({ where: { tabId: p.tab.id }, select: { locale: true, sourceHash: true } });
  const hash = productSourceHash(p);
  const tHash = tabSourceHash(p.tab.name);
  const fresh = (rows: { locale: string; sourceHash: string }[], l: string, h: string) => rows.some((r) => r.locale === l && r.sourceHash === h);
  const need = TRANSLATED_LOCALES.filter((l) => opts.force || !fresh(p.translations, l, hash) || !fresh(tabTr, l, tHash));
  if (need.length === 0) return null;

  const src = sourceParts(p);
  const model = MODELS.deep;
  return recordRun({ agentName: "translator", actionType: "translate_product", niche: p.niche, productId: p.id, model }, async () => {
    const { out, usage } = await callStructured(outputSchema(need), {
      model,
      max_tokens: 16000,
      system: RULES,
      messages: [
        {
          role: "user",
          content: `Locales to produce: ${need.map((l) => `${l} (${LOCALE_INFO[l].english})`).join(", ")}\n\n<product>\n${JSON.stringify({ name: p.title, tabName: p.tab.name, summary: p.summary, bestFor: p.bestFor, priceLabel: p.priceLabel, specs: src.specs, pros: src.pros, cons: src.cons, faq: src.faq })}\n</product>`,
        },
      ],
    });
    return afterCall(usage, async () => {
      const done: string[] = [];
      const errors: string[] = [];
      for (const l of need) {
        const v = validateLocale(p, (out as Record<string, Parameters<typeof validateLocale>[1]>)[l]);
        if (!v.ok) {
          errors.push(`${l}: ${v.error}`);
          continue;
        }
        const d = v.data;
        const body = { summary: d.summary, bestFor: d.bestFor, priceLabel: d.priceLabel, specsJson: d.specs, prosJson: d.pros, consJson: d.cons, faqJson: d.faq.length ? d.faq : Prisma.DbNull, sourceHash: hash };
        await prisma.productTranslation.upsert({ where: { productId_locale: { productId: p.id, locale: l } }, create: { productId: p.id, locale: l, ...body }, update: body });
        await prisma.tabTranslation.upsert({
          where: { tabId_locale: { tabId: p.tab.id, locale: l } },
          create: { tabId: p.tab.id, locale: l, name: v.tabName, sourceHash: tHash },
          update: { name: v.tabName, sourceHash: tHash },
        });
        done.push(l);
      }
      if (done.length === 0) throw new AgentError(`A tradução não passou a validação (${errors.join("; ")}).`, usage);
      return {
        usage,
        summary: `"${p.title}" traduzido para ${done.join(", ")}${errors.length ? `; falharam ${errors.join("; ")}` : ""}.`,
        result: { id: p.id, title: p.title, locales: done } as NonNullable<TranslateResult>,
      };
    });
  });
}

/** Locales whose product or tab translation is missing or stale (empty = fully translated). */
export async function untranslatedLocales(productId: string): Promise<Locale[]> {
  const p = await prisma.product.findUnique({
    where: { id: productId },
    include: { tab: { select: { id: true, name: true } }, translations: { select: { locale: true, sourceHash: true } } },
  });
  if (!p) return [...TRANSLATED_LOCALES];
  const tabTr = await prisma.tabTranslation.findMany({ where: { tabId: p.tab.id }, select: { locale: true, sourceHash: true } });
  const hash = productSourceHash(p);
  const tHash = tabSourceHash(p.tab.name);
  return TRANSLATED_LOCALES.filter(
    (l) => !p.translations.some((t) => t.locale === l && t.sourceHash === hash) || !tabTr.some((t) => t.locale === l && t.sourceHash === tHash),
  );
}

/** Autopilot job: up to 3 published products whose translations are missing or stale, oldest first. */
export async function translateMissing(): Promise<TaskResult> {
  const products = await prisma.product.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { publishedAt: "asc" },
    include: { tab: { select: { id: true, name: true } }, translations: { select: { locale: true, sourceHash: true } } },
  });
  const tabRows = await prisma.tabTranslation.findMany({ select: { tabId: true, locale: true, sourceHash: true } });
  const todo = products.filter((p) => {
    const h = productSourceHash(p);
    const th = tabSourceHash(p.tab.name);
    return TRANSLATED_LOCALES.some(
      (l: Locale) => !p.translations.some((t) => t.locale === l && t.sourceHash === h) || !tabRows.some((t) => t.tabId === p.tab.id && t.locale === l && t.sourceHash === th),
    );
  });
  if (!todo.length) return { status: "SKIPPED", summary: "Todas as traduções estão em dia." };
  const batch = todo.slice(0, 3);
  const results: string[] = [];
  let failed = 0;
  for (const p of batch) {
    try {
      await translateProduct(p.id);
      results.push(p.title);
    } catch (e) {
      failed++;
      results.push(`${p.title} (${e instanceof Error ? e.message : "falhou"})`);
    }
  }
  return {
    status: failed === batch.length ? "FAILED" : "SUCCESS",
    summary: `Traduzidos ${batch.length - failed} de ${batch.length} produtos (faltam ${todo.length - batch.length}): ${results.join("; ")}`.slice(0, 500),
    detail: { productIds: batch.map((p) => p.id) },
  };
}
