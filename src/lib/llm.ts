import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type Anthropic from "@anthropic-ai/sdk";
import type { ZodType } from "zod";
import { AgentError, anthropic } from "@/lib/anthropic";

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
