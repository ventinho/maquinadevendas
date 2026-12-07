import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type Anthropic from "@anthropic-ai/sdk";
import type { ZodType } from "zod";
import type { Niche, PayoutMethod } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { AgentError, MODELS, anthropic, recordRun } from "@/lib/anthropic";
import { toComparable } from "@/lib/catalog";
import { ProductInput, parseSpecs, specsToText } from "@/lib/product-input";

export const STYLE = `House style for every text field:
- US English, third person, neutral and factual. Never first person ("I", "we", "my", "our"), no testimonials, no hype words (amazing, best-ever, game-changer), no emojis.
- Use only facts stated in the material provided. If something is not stated, leave it out; never guess prices, numbers or features.
- Strengths and trade-offs are short phrases (max ~8 words each), concrete and checkable.`;

/**
 * One structured call. The SDK's parse() throws its own error (losing usage) on refusal, truncation or bad JSON,
 * so the response is checked here and every failure becomes an AgentError that still carries the tokens spent.
 */
export async function callStructured<T>(
  schema: ZodType<T>,
  params: Omit<Anthropic.MessageCreateParamsNonStreaming, "output_config"> & {
    output_config?: { effort?: "low" | "medium" | "high" };
  },
): Promise<{ out: T; usage: Anthropic.Usage }> {
  const res = await anthropic().messages.create({
    ...params,
    output_config: { ...params.output_config, format: zodOutputFormat(schema) },
  } as Anthropic.MessageCreateParamsNonStreaming);
  if (res.stop_reason === "refusal")
    throw new AgentError("O modelo recusou este pedido.", res.usage);
  if (res.stop_reason === "max_tokens")
    throw new AgentError(
      "A resposta foi cortada por ser demasiado longa. Tente com menos texto.",
      res.usage,
    );
  const text = res.content
    .flatMap((b) => (b.type === "text" ? [b.text] : []))
    .join("");
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw new AgentError(
      "A resposta do modelo não veio no formato esperado.",
      res.usage,
    );
  }
  const parsed = schema.safeParse(json);
  if (!parsed.success)
    throw new AgentError(
      "A resposta do modelo não veio no formato esperado.",
      res.usage,
    );
  return { out: parsed.data, usage: res.usage };
}

/** Anything that fails after the API call (DB, validation) is still logged with the tokens already paid for. */
export async function afterCall<T>(
  usage: Anthropic.Usage,
  step: () => Promise<T>,
): Promise<T> {
  try {
    return await step();
  } catch (e) {
    if (e instanceof AgentError) throw e;
    console.error("agent: falha depois da chamada à API", e);
    throw new AgentError(
      "A resposta chegou mas não foi possível gravá-la. Tente outra vez.",
      usage,
    );
  }
}

/** Any text -> a valid slug (lower-case words joined by hyphens), leaving room for a -N suffix. */
function toSlug(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70)
    .replace(/-+$/, "");
}

// ---------- catalog-structurer: raw source notes -> new DRAFT product ----------

const Structured = z.object({
  title: z.string(),
  slug: z.string(),
  summary: z.string(),
  bestFor: z.string(),
  priceLabel: z.string(),
  imageUrl: z.string(),
  tabSlug: z.string(),
  specs: z.array(z.object({ label: z.string(), value: z.string() })),
  pros: z.array(z.string()),
  cons: z.array(z.string()),
});

export const StructureInput = z.object({
  niche: z.enum(["B2B_SAAS", "WOMENS_WELLNESS"]),
  sourceText: z
    .string()
    .trim()
    .min(80, "Cole pelo menos um parágrafo de material de origem.")
    .max(20_000),
  affiliateUrl: ProductInput.shape.affiliateUrl,
  network: ProductInput.shape.network,
  payoutMethod: ProductInput.shape.payoutMethod,
  commissionRate: ProductInput.shape.commissionRate,
  imageUrl: ProductInput.shape.imageUrl.optional(),
  publish: z.preprocess((v) => v === "on" || v === true, z.boolean()),
});

export async function structureProduct(input: z.infer<typeof StructureInput>) {
  const tabs = await prisma.categoryTab.findMany({
    where: { niche: input.niche },
    select: { id: true, slug: true, name: true },
  });
  if (tabs.length === 0)
    throw new Error("Crie primeiro pelo menos uma tab nesta secção.");
  const model = MODELS.fast;

  const saved = await recordRun(
    {
      agentName: "catalog-structurer",
      actionType: "structure_product",
      niche: input.niche,
      model,
    },
    async () => {
      const { out, usage } = await callStructured(Structured, {
        model,
        max_tokens: 4000,
        system: `You turn raw product material (vendor pages, spec sheets, notes) into one comparison-table entry for an anonymous comparison site.
${STYLE}
Fields:
- title: the product's name as the vendor writes it.
- slug: lower-case words joined by hyphens, from the name.
- summary: one or two sentences on what it is.
- bestFor: who it suits, a short phrase.
- priceLabel: the entry price exactly as stated, short (e.g. "$12 / month", "$24.99", "Free"); empty string if no price is stated.
- imageUrl: a direct https:// product image URL copied from the source; empty string if none appears. Never invent one.
- tabSlug: exactly one of the allowed tab slugs.
- specs: 3 to 8 comparable facts as label/value. Use "yes" or "no" for features that are or are not included. Short labels in sentence case.
- pros, cons: 2 to 4 each.`,
        messages: [
          {
            role: "user",
            content: `Allowed tabs (slug: name):\n${tabs.map((t) => `${t.slug}: ${t.name}`).join("\n")}\n\n<source>\n${input.sourceText}\n</source>`,
          },
        ],
      });

      return afterCall(usage, async () => {
        // Haiku sometimes slugifies the tab's name ("guides-&-cookbooks") instead of copying the slug.
        const want = toSlug(out.tabSlug);
        const tab = tabs.find((t) => t.slug === out.tabSlug || t.slug === want || toSlug(t.name) === want);
        if (!tab)
          throw new AgentError(
            `O modelo escolheu uma tab desconhecida: "${out.tabSlug}".`,
            usage,
          );
        const clean = (v: string) => v.replace(/[\r\n]+/g, " ").trim();
        const specs = parseSpecs(
          out.specs
            .filter((s) => clean(s.label) && clean(s.value))
            .map(
              (s) => `${clean(s.label).replace(/:/g, " ")}: ${clean(s.value)}`,
            )
            .join("\n"),
        );
        if (typeof specs === "string") throw new AgentError(specs, usage);
        const slug = toSlug(out.slug) || toSlug(out.title);
        if (!slug)
          throw new AgentError(
            `Não foi possível criar um slug a partir de "${out.title}".`,
            usage,
          );

        // A pasted image URL wins; the model may only copy one that appears in the source text.
        const found = out.imageUrl.trim();
        const imageUrl =
          input.imageUrl ||
          (/^https:\/\/\S+$/i.test(found) && input.sourceText.includes(found)
            ? found
            : null);
        const status = input.publish ? "PUBLISHED" : "DRAFT";

        const product = await prisma.product.create({
          data: {
            niche: input.niche as Niche,
            tabId: tab.id,
            slug: await freeSlug(input.niche, slug),
            title: out.title.slice(0, 120),
            summary: out.summary.slice(0, 400),
            bestFor: out.bestFor.slice(0, 160),
            priceLabel: out.priceLabel.trim().slice(0, 60) || null,
            imageUrl,
            specsJson: specs,
            prosJson: out.pros,
            consJson: out.cons,
            affiliateUrl: input.affiliateUrl,
            network: input.network,
            payoutMethod: input.payoutMethod as PayoutMethod,
            commissionRate: input.commissionRate,
            utmSource: "plainspecx",
            utmCampaign: tab.slug,
            status,
            publishedAt: input.publish ? new Date() : null,
          },
          select: { id: true, title: true },
        });
        return {
          usage,
          productId: product.id,
          summary: `${status === "PUBLISHED" ? "Publicado" : "Rascunho criado:"} "${product.title}" em ${tab.name}, com ${specs.length} especificações.`,
          result: product,
        };
      });
    },
  );
  // Translation failure never fails the structuring; the autopilot "translator" task retries it.
  if (input.publish) {
    try {
      await (await import("@/lib/translate")).translateProduct(saved.id);
    } catch (e) {
      console.error("structureProduct: tradução falhou, fica para o agente automático", e);
    }
  }
  return saved;
}

/** Agents never overwrite: a taken slug gets -2, -3… */
async function freeSlug(niche: Niche, slug: string) {
  for (let n = 1; n < 100; n++) {
    const candidate = n === 1 ? slug : `${slug}-${n}`;
    if (
      !(await prisma.product.findUnique({
        where: { niche_slug: { niche, slug: candidate } },
        select: { id: true },
      }))
    )
      return candidate;
  }
  throw new Error("Há demasiados produtos com este slug.");
}

// ---------- comparison-writer: rewrite the copy of an unpublished product ----------

const Rewritten = z.object({
  summary: z.string(),
  bestFor: z.string(),
  pros: z.array(z.string()),
  cons: z.array(z.string()),
});

export const RewriteInput = z.object({
  productId: z.string().min(1, "Escolha um produto."),
  notes: z.string().trim().max(10_000).default(""),
});

export const rewriteComparison = (input: z.infer<typeof RewriteInput>) => rewrite(input.productId, input.notes, "apply");

/** 24/7 refresher: same writer, but the result is stored as a ComparisonProposal; published copy changes only when the admin applies it. */
export const proposeComparison = (productId: string) => rewrite(productId, "", "propose");

async function rewrite(productId: string, notes: string, mode: "apply" | "propose") {
  const input = { productId, notes };
  const p = await prisma.product.findUnique({
    where: { id: input.productId },
    include: { tab: { select: { name: true } } },
  });
  if (!p) throw new Error("Este produto já não existe.");
  // Published copy is never changed unseen: the agent only edits drafts and paused products.
  if (mode === "apply" && p.status === "PUBLISHED")
    throw new Error(
      "Passe o produto para rascunho ou pause-o antes de reescrever.",
    );
  const peers = await prisma.product.findMany({
    where: { tabId: p.tabId, id: { not: p.id }, status: "PUBLISHED" },
    select: {
      id: true,
      title: true,
      summary: true,
      bestFor: true,
      specsJson: true,
      prosJson: true,
      consJson: true,
    },
    take: 8,
  });
  const c = toComparable(p);
  const model = MODELS.deep;

  return recordRun(
    {
      agentName: mode === "apply" ? "comparison-writer" : "comparison-refresher",
      actionType: mode === "apply" ? "rewrite_comparison" : "propose_comparison",
      niche: p.niche,
      productId: p.id,
      model,
    },
    async () => {
      const { out, usage } = await callStructured(Rewritten, {
        model,
        max_tokens: 16000,
        thinking: { type: "adaptive" },
        output_config: { effort: "medium" },
        system: `You edit one entry of a side-by-side comparison table so a reader can see how it differs from the other products in the same category.
${STYLE}
Return: summary (1-2 sentences), bestFor (short phrase naming who it suits, distinct from the competitors' bestFor), 2-4 pros and 2-4 cons that are true trade-offs relative to the competitors listed.`,
        messages: [
          {
            role: "user",
            content: `Category: ${p.tab.name}

<product>
Name: ${p.title}
Current summary: ${p.summary}
Current best for: ${p.bestFor}
Specs:
${specsToText(c.specOrder.map((label) => ({ label, value: c.specs[label] })))}
Current strengths: ${c.pros.join("; ")}
Current trade-offs: ${c.cons.join("; ")}
</product>

<competitors>
${
  peers
    .map(toComparable)
    .map(
      (q) =>
        `- ${q.title}: ${q.summary} Best for: ${q.bestFor}. Specs: ${q.specOrder.map((l) => `${l}=${q.specs[l]}`).join(", ")}`,
    )
    .join("\n") || "(none published yet)"
}
</competitors>
${input.notes ? `\n<editor_notes>\n${input.notes}\n</editor_notes>` : ""}`,
          },
        ],
      });
      return afterCall(usage, async () => {
        if (mode === "propose") {
          await prisma.comparisonProposal.create({
            data: { productId: p.id, summary: out.summary.slice(0, 400), bestFor: out.bestFor.slice(0, 160), prosJson: out.pros, consJson: out.cons },
          });
          return {
            usage,
            summary: `Proposta de texto novo para "${p.title}", comparado com ${peers.length} concorrentes.`,
            result: { id: p.id, title: p.title },
          };
        }
        // Re-checked at save time: the admin may have published it during the 10-60 s call.
        const { count } = await prisma.product.updateMany({
          where: { id: p.id, status: { not: "PUBLISHED" } },
          data: {
            summary: out.summary.slice(0, 400),
            bestFor: out.bestFor.slice(0, 160),
            prosJson: out.pros,
            consJson: out.cons,
          },
        });
        if (count === 0)
          throw new AgentError(
            "O produto foi publicado ou apagado durante a execução; o texto não foi alterado.",
            usage,
          );
        return {
          usage,
          summary: `Texto reescrito para "${p.title}", comparado com ${peers.length} concorrentes.`,
          result: { id: p.id, title: p.title },
        };
      });
    },
  );
}
