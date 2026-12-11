import Anthropic from "@anthropic-ai/sdk";
import type { Niche } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { currentTrigger } from "@/lib/autopilot/context";

// Models per CLAUDE.md §6: Haiku for extraction/structuring, Sonnet for comparisons. Change here only.
export const MODELS = { fast: "claude-haiku-4-5", deep: "claude-sonnet-4-6" } as const;
type Model = (typeof MODELS)[keyof typeof MODELS];

// USD per million tokens (input, output). Single source for AgentRun.estimatedCostUsd.
const PRICES: Record<Model, [number, number]> = {
  "claude-haiku-4-5": [1, 5],
  "claude-sonnet-4-6": [3, 15],
};

export function estimateCost(model: Model, inputTokens: number, outputTokens: number): number {
  const [i, o] = PRICES[model];
  return (inputTokens * i + outputTokens * o) / 1_000_000;
}

let client: Anthropic | undefined;
/** Server-only client. The SDK retries 429/5xx/529 with exponential backoff and jitter. */
export function anthropic(): Anthropic {
  if (!process.env.ANTHROPIC_API_KEY) throw new Error("A ANTHROPIC_API_KEY não está definida no servidor.");
  return (client ??= new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY, maxRetries: 4 }));
}

type RunMeta = { agentName: string; actionType: string; niche?: Niche; productId?: string; model: Model };
type Usage = { input_tokens: number; output_tokens: number; server_tool_use?: { web_search_requests?: number } | null };
// Web search is billed per request on top of tokens (10 USD per 1000).
const runCost = (model: Model, u: Usage) => estimateCost(model, u.input_tokens, u.output_tokens) + (u.server_tool_use?.web_search_requests ?? 0) * 0.01;

/**
 * Runs one agent step and always writes an AgentRun row, SUCCESS or FAILED.
 * `work` returns the API usage plus a one-line summary; a throw is logged as FAILED and rethrown.
 */
export async function recordRun<T>(
  meta: RunMeta,
  work: () => Promise<{ usage: Usage; summary: string; result: T; productId?: string }>,
): Promise<T> {
  const started = Date.now();
  const base = { agentName: meta.agentName, actionType: meta.actionType, niche: meta.niche, modelUsed: meta.model, trigger: currentTrigger() };
  try {
    const { usage, summary, result, productId } = await work();
    // The work is done (product saved): a failed log row must not report the run as failed.
    await prisma.agentRun.create({
      data: {
        ...base,
        productId: productId ?? meta.productId,
        inputTokens: usage.input_tokens,
        outputTokens: usage.output_tokens,
        estimatedCostUsd: runCost(meta.model, usage),
        durationMs: Date.now() - started,
        status: "SUCCESS",
        logSummary: summary.slice(0, 500),
      },
    }).catch((err) => console.error("recordRun: falha ao gravar AgentRun", err));
    return result;
  } catch (e) {
    const usage = e instanceof AgentError ? e.usage : undefined;
    await prisma.agentRun.create({
      data: {
        ...base,
        productId: meta.productId,
        inputTokens: usage?.input_tokens ?? 0,
        outputTokens: usage?.output_tokens ?? 0,
        estimatedCostUsd: usage ? runCost(meta.model, usage) : 0,
        durationMs: Date.now() - started,
        status: "FAILED",
        logSummary: `${meta.actionType} falhou`,
        errorMessage: friendlyError(e).slice(0, 500),
      },
    }).catch((err) => console.error("recordRun: falha ao gravar AgentRun", err));
    throw new Error(friendlyError(e));
  }
}

/** Errors shown in the pt-PT admin: API failures by status, our own messages as they are. */
function friendlyError(e: unknown): string {
  if (e instanceof Anthropic.APIError) {
    if (e.status === 401) return "A ANTHROPIC_API_KEY é inválida.";
    if (e.status === 400 && /credit|billing/i.test(e.message)) return "A conta da Anthropic não tem créditos.";
    if (e.status === 429 || e.status === 529 || (e.status ?? 0) >= 500) return "A API da Anthropic está sobrecarregada. Tente daqui a pouco.";
    return `A API da Anthropic recusou o pedido (${e.status ?? "sem ligação"}).`;
  }
  return e instanceof Error ? e.message : String(e);
}

/** A failure after tokens were spent (refusal, truncation, invalid output), so the cost is still logged. */
export class AgentError extends Error {
  // Plain field, not a parameter property: scripts run with Node's strip-only TypeScript.
  readonly usage?: Usage;
  constructor(message: string, usage?: Usage) {
    super(message);
    this.usage = usage;
  }
}
