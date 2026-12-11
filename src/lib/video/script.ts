import { z } from "zod";
import type { Niche } from "@prisma/client";
import { AgentError, MODELS, estimateCost, recordRun } from "@/lib/anthropic";
import { STYLE, afterCall, callStructured } from "@/lib/agents";
import { toComparable, priceOf } from "@/lib/catalog";
import { BRAND, NICHES, nicheSlug } from "@/lib/site";
import { withoutName } from "@/lib/faq-core";
import { brainGuidance } from "@/lib/brain";
import { composeCaption, productLink } from "./caption";

// No length constraints here on purpose: the API schema stays simple and limits are checked after the call.
const Script = z.object({
  hook: z.string(),
  scenes: z.array(z.object({ headline: z.string(), line: z.string() })),
  cta: z.string(),
  postText: z.string(),
  hashtags: z.array(z.string()),
});
export type VideoScript = z.infer<typeof Script>;

type ProductFacts = {
  id: string;
  slug: string;
  niche: Niche;
  title: string;
  summary: string;
  bestFor: string;
  priceLabel: string | null;
  specsJson: unknown;
  prosJson: unknown;
  consJson: unknown;
  tab: { name: string };
};

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

export type ScriptRun = { script: VideoScript; caption: string; costUsd: number; inputTokens: number; outputTokens: number };

/** video-scriptwriter: one product -> hook, 4-6 scenes, CTA, caption. Always logged in AgentRun. */
export async function writeVideoScript(p: ProductFacts): Promise<ScriptRun> {
  const c = toComparable(p);
  const price = priceOf(p.priceLabel, c.specs);
  const model = MODELS.deep;
  const wellness = p.niche === "WOMENS_WELLNESS" || p.niche === "PETS"; // both: no medical or veterinary claims
  // Alternates the call to action per product: saves count as much as clicks for the short-video algorithms.
  const ctaStyle = [...p.id].reduce((n, c) => n + c.charCodeAt(0), 0) % 2 ? "Save this for later. Link in bio" : "Full comparison: link in bio";
  let tokens = { i: 0, o: 0 };
  const guidance = await brainGuidance(p.niche, "video");

  const script = await recordRun(
    { agentName: "video-scriptwriter", actionType: "write_video_script", niche: p.niche, productId: p.id, model },
    async () => {
      const { out, usage } = await callStructured(Script, {
        model,
        max_tokens: 3000,
        system: `You write the script of a vertical 20- to 40-second product explainer video for Instagram Reels, TikTok and YouTube Shorts, published by an anonymous comparison site called ${BRAND}.
${STYLE}
Video rules:
- Explain what the product does and its practical advantages, using only the product data provided. Never invent numbers, prices, features, ratings or results.
- Hook: at most 8 words, a plain statement or question about what the product is for. It is read aloud and shown on screen in the first two seconds, so it must contain the plain search phrase people type for this kind of product (for example "invoicing software for freelancers" or "retinol serum"), usually built from the category. No clickbait, no "you won't believe".
- 4 to 6 scenes. Each scene: headline (at most 7 words) and line (at most 14 words, one concrete fact or advantage). Cover what it does first, then advantages. Mention a trade-off at most once, neutrally.
- cta: at most 8 words, exactly in the style "${ctaStyle}".
- postText: 2 to 3 short sentences (about 300 characters) saying what the product does and who it suits. No hashtags, no URLs, no disclosure line (the link and the disclosure are added automatically).
- hashtags: 5 to 10 relevant words without spaces, with or without #. No brand impersonation.
- No people, faces or first-person voice. No testimonials, no "I", "we", "my".
${wellness ? "- Wellness and pet niches: no medical, veterinary, curative or treatment claims. Prefer wording such as 'contains' or 'may help'. Never promise results." : ""}`,
        messages: [
          {
            role: "user",
            content: `Section: ${NICHES[nicheSlug(p.niche)].name}
Category: ${p.tab.name}

<product>
Name: ${p.title}
Summary: ${p.summary}
Best for: ${p.bestFor}
Price: ${price ?? "not stated"}
Specs:
${c.specOrder.map((l) => `- ${l}: ${c.specs[l]}`).join("\n")}
Strengths: ${c.pros.join("; ")}
Trade-offs: ${c.cons.join("; ")}
</product>${guidance}`,
          },
        ],
      });
      tokens = { i: usage.input_tokens, o: usage.output_tokens };
      return afterCall(usage, async () => {
        const bad = (m: string) => new AgentError(`O guião gerado não cumpre as regras (${m}).`, usage);
        if (out.scenes.length < 4 || out.scenes.length > 6) throw bad("número de cenas");
        // A little slack over the prompt's limits (hook/cta 8, headline 7, line 14 words) so near-misses don't waste a paid run.
        if (words(out.hook) > 12 || words(out.cta) > 12) throw bad("gancho ou chamada demasiado longos");
        if (out.scenes.some((s) => !s.headline.trim() || !s.line.trim() || words(s.headline) > 10 || words(s.line) > 20))
          throw bad("cena demasiado longa");
        const all = [out.hook, out.cta, out.postText, ...out.scenes.flatMap((s) => [s.headline, s.line])].join(" ");
        if (/\b(I|[Ww]e|[Mm]y|[Oo]urs?|[Uu]s)\b/.test(withoutName(all, p.title))) throw bad("primeira pessoa");
        if (/\b(amazing|game[- ]?changer|revolutionary|best[- ]ever|incredible|unbelievable|life[- ]?changing|must[- ]have)\b/i.test(all))
          throw bad("linguagem exagerada");
        if (wellness && /\b(cures?|cured|treats?|treatment|heals?|healing|detox|clinically|prevents?|medical)\b/i.test(all))
          throw bad("alegação médica");
        if (p.niche === "LANGUAGES" && /\bfluen(t|cy)\b[^.]{0,40}\b(\d+|days?|weeks?|months?)\b/i.test(all)) throw bad("promessa de fluência");
        return { usage, summary: `Guião de vídeo para "${p.title}" com ${out.scenes.length} cenas.`, result: out };
      });
    },
  );

  return {
    script,
    caption: composeCaption(script.postText, productLink(process.env.PUBLIC_BASE_URL, nicheSlug(p.niche), p.slug, "instagram"), script.hashtags),
    costUsd: estimateCost(model, tokens.i, tokens.o),
    inputTokens: tokens.i,
    outputTokens: tokens.o,
  };
}
