import { z } from "zod";

const Url = z
  .string()
  .url()
  .refine((u) => /^https?:\/\//i.test(u), "só http(s)");
const text = (max: number) => z.string().trim().min(1).max(max);
export const ReportSchema = z.object({
  title: text(120),
  summary: text(1200),
  niches: z
    .array(
      z.object({
        name: text(80),
        demand: z.enum(["alta", "média", "baixa"]),
        why: text(400),
        networks: z.array(text(40)).max(6),
      }),
    )
    .max(8),
  sources: z
    .array(
      z.object({
        name: text(100),
        url: Url,
        kind: z.enum(["site", "instagram", "youtube", "tiktok", "outro"]),
        niche: text(60),
        networks: z.array(text(40)).max(6),
        products: z.array(text(100)).max(6),
        note: text(300),
      }),
    )
    .max(15),
  opportunities: z.array(text(300)).max(6),
});
export type SpyData = z.infer<typeof ReportSchema>;

const host = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
};

/** Parses the model's closing JSON and keeps only sources whose host showed up in the search results. */
export function parseReport(raw: string, seenUrls: string[]): SpyData {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("O relatório não trouxe JSON.");
  const data = ReportSchema.parse(JSON.parse(raw.slice(start, end + 1)));
  const hosts = new Set(seenUrls.map(host).filter(Boolean));
  return { ...data, sources: data.sources.filter((s) => hosts.has(host(s.url))) };
}
