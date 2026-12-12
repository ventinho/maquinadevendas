import { z } from "zod";

// Pure parts of the need finder (unit-testable).

const text = (max: number) => z.string().trim().min(1).transform((s) => s.slice(0, max));
const Url = z
  .string()
  .url()
  .refine((u) => /^https?:\/\//i.test(u), "só http(s)");

const NeedItem = z.object({
  problem: text(300),
  audience: text(200),
  niche: z.enum(["b2b-saas", "womens-wellness", "pets", "languages"]),
  idea: text(300),
  evidence: z
    .array(z.unknown())
    .transform((a) => a.flatMap((e) => { const r = z.object({ url: Url, note: text(300) }).safeParse(e); return r.success ? [r.data] : []; }).slice(0, 4)),
  paySignals: z.string().trim().transform((s) => s.slice(0, 300)).nullish(),
});
// Invalid needs are dropped one by one, not the whole (paid) run.
export const NeedsSchema = z.object({
  needs: z.array(z.unknown()).transform((a) => a.flatMap((n) => { const r = NeedItem.safeParse(n); return r.success ? [r.data] : []; }).slice(0, 8)),
});
export type FoundNeed = z.infer<typeof NeedItem>;

const host = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
};

/** Parses the closing JSON; keeps only evidence whose host appeared in the search results and needs left with evidence. */
export function parseNeeds(raw: string, seenUrls: string[]): FoundNeed[] {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("A resposta não trouxe JSON.");
  const { needs } = NeedsSchema.parse(JSON.parse(raw.slice(start, end + 1)));
  const hosts = new Set(seenUrls.map(host).filter(Boolean));
  return needs
    .map((n) => ({ ...n, evidence: n.evidence.filter((e) => hosts.has(host(e.url))) }))
    .filter((n) => n.evidence.length > 0);
}

export const ScoreSchema = z.object({
  pain: z.number().int().min(1).max(5),
  pay: z.number().int().min(1).max(5),
  feasibility: z.number().int().min(1).max(5),
  browserOnly: z.boolean(),
  compliant: z.boolean(),
  verdict: z.string(), // no transform here: this schema is sent to the API as JSON Schema
});
export type Score = z.infer<typeof ScoreSchema>;

/** A need becomes a build candidate only if a browser-only tool can solve it, it breaks no site rule and scores well. */
export function needStatus(s: Score): "APPROVED" | "REJECTED" {
  const total = s.pain + s.pay + s.feasibility;
  return s.browserOnly && s.compliant && s.feasibility >= 4 && total >= 11 ? "APPROVED" : "REJECTED";
}
