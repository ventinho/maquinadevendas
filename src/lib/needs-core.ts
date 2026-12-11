import { z } from "zod";

// Pure parts of the need finder (unit-testable).

const text = (max: number) => z.string().trim().min(1).max(max);
const Url = z
  .string()
  .url()
  .refine((u) => /^https?:\/\//i.test(u), "só http(s)");

export const NeedsSchema = z.object({
  needs: z
    .array(
      z.object({
        problem: text(300),
        audience: text(200),
        niche: z.enum(["b2b-saas", "womens-wellness", "pets", "languages"]),
        idea: text(300),
        evidence: z.array(z.object({ url: Url, note: text(300) })).max(4),
        paySignals: z.string().trim().max(300).optional(),
      }),
    )
    .max(8),
});
export type FoundNeed = z.infer<typeof NeedsSchema>["needs"][number];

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
  verdict: text(400),
});
export type Score = z.infer<typeof ScoreSchema>;

/** A need becomes a build candidate only if a browser-only tool can solve it, it breaks no site rule and scores well. */
export function needStatus(s: Score): "APPROVED" | "REJECTED" {
  const total = s.pain + s.pay + s.feasibility;
  return s.browserOnly && s.compliant && s.feasibility >= 4 && total >= 11 ? "APPROVED" : "REJECTED";
}
