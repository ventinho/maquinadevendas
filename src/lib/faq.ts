import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AgentError, MODELS, recordRun } from "@/lib/anthropic";
import { STYLE, afterCall, callStructured } from "@/lib/agents";
import { toComparable } from "@/lib/catalog";
import { specsToText } from "@/lib/product-input";
import { Faq, factsHash } from "@/lib/translate-core";
import { faqProblems } from "@/lib/faq-core";
import { brainGuidance } from "@/lib/brain";
import type { TaskResult } from "@/lib/autopilot/tasks";

// The "faq-writer" agent: 3-5 questions and answers per published product, only from its stored facts. AI assistants quote
// short self-contained answers, so each answer names the product. Changing the English copy makes the FAQ stale (factsHash).

const SYSTEM = `You write the "Questions and answers" block of one product page on a comparison site.
${STYLE}
- Write 3 to 5 questions a buyer would type into a search engine or an AI assistant before buying: what it is, what it costs, what is included, who it suits, its main limits.
- Questions are in the third person and name the product ("What does X include?", "How much does X cost?"), never "I", "we" or "you".
- Each answer is 1-3 sentences (8-70 words), self-contained, names the product, and uses only facts in the product data. If the data does not answer a question, do not ask it.
- No medical or curative claims, no income promises, no links, no ratings or reviews.`;

const Out = z.object({ faq: Faq });

export async function writeFaq(productId: string, feedback?: string) {
  const p = await prisma.product.findUnique({ where: { id: productId }, include: { tab: { select: { name: true } } } });
  if (!p) throw new Error("Este produto já não existe.");
  const c = toComparable(p);
  const model = MODELS.deep;
  const guidance = await brainGuidance(p.niche, "faq");
  return recordRun({ agentName: "faq-writer", actionType: "write_faq", niche: p.niche, productId: p.id, model }, async () => {
    const { out, usage } = await callStructured(Out, {
      model,
      max_tokens: 4000,
      system: SYSTEM,
      messages: [
        {
          role: "user",
          content: `Category: ${p.tab.name}

<product>
Name: ${p.title}
Summary: ${p.summary}
Best for: ${p.bestFor}
Price: ${p.priceLabel ?? "not stated"}
Specs:
${specsToText(c.specOrder.map((label) => ({ label, value: c.specs[label] })))}
Strengths: ${c.pros.join("; ")}
Trade-offs: ${c.cons.join("; ")}
</product>${guidance}${feedback ? `\n\nA previous draft was rejected by the automatic review for: ${feedback}. Fix that.` : ""}`,
        },
      ],
    });
    return afterCall(usage, async () => {
      const faq = out.faq.map((f) => ({ q: f.q.trim(), a: f.a.trim() }));
      const problems = faqProblems(faq, p.title);
      if (problems.length) throw new AgentError(`As perguntas frequentes não passaram a revisão (${problems.join("; ")}).`, usage);
      // Saved only if the English facts did not change during the call.
      const { count } = await prisma.product.updateMany({
        where: { id: p.id, updatedAt: p.updatedAt },
        data: { faqJson: faq, faqHash: factsHash(p) },
      });
      if (count === 0) throw new AgentError("O produto mudou durante a execução; as perguntas não foram gravadas.", usage);
      return { usage, summary: `${faq.length} perguntas frequentes para "${p.title}".`, result: p.title };
    });
  });
}

/** Autopilot job: up to 5 published products whose FAQ is missing or was written from older facts. */
export async function fillMissingFaqs(): Promise<TaskResult> {
  const products = await prisma.product.findMany({ where: { status: "PUBLISHED" }, orderBy: { publishedAt: "asc" } });
  // A product whose FAQ failed in the last 24 h waits a day instead of costing a call every hour.
  const failedRecently = new Set(
    (
      await prisma.agentRun.findMany({
        where: { agentName: "faq-writer", status: "FAILED", createdAt: { gte: new Date(Date.now() - 24 * 3600_000) } },
        select: { productId: true },
      })
    ).map((r) => r.productId),
  );
  const todo = products.filter((p) => (!p.faqJson || p.faqHash !== factsHash(p)) && !failedRecently.has(p.id));
  if (!todo.length)
    return {
      status: "SKIPPED",
      summary: failedRecently.size
        ? "Perguntas em dia, exceto produtos que falharam nas últimas 24 h (voltam a tentar depois)."
        : "Todos os produtos têm perguntas frequentes em dia.",
    };
  const batch = todo.slice(0, 5);
  const results: string[] = [];
  let failed = 0;
  for (const p of batch) {
    try {
      await writeFaq(p.id).catch((e) => {
        // One retry that tells the model what the review rejected.
        const m = e instanceof Error ? /revisão \((.+)\)/.exec(e.message) : null;
        if (!m) throw e;
        return writeFaq(p.id, m[1]);
      });
      results.push(p.title);
    } catch (e) {
      failed++;
      results.push(`${p.title} (${e instanceof Error ? e.message : "falhou"})`);
    }
  }
  return {
    status: failed === batch.length ? "FAILED" : "SUCCESS",
    summary: `Perguntas escritas para ${batch.length - failed} de ${batch.length} produtos (faltam ${todo.length - batch.length}): ${results.join("; ")}`.slice(0, 500),
    detail: { productIds: batch.map((p) => p.id) },
  };
}
