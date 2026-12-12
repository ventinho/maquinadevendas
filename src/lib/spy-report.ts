import { z } from "zod";

const Url = z
  .string()
  .url()
  .refine((u) => /^https?:\/\//i.test(u), "só http(s)");
// Clips over-long text and lists instead of failing the whole (paid) report.
const text = (max: number) => z.string().trim().min(1).transform((s) => s.slice(0, max));
const list = <T extends z.ZodTypeAny>(item: T, max: number) => z.array(item).transform((a) => a.slice(0, max));
const demand = z.preprocess((v) => (typeof v === "string" ? v.toLowerCase().replace("media", "média") : v), z.enum(["alta", "média", "baixa"]).catch("média"));
const kind = z.enum(["site", "instagram", "youtube", "tiktok", "outro"]).catch("outro");
const Source = z.object({
  name: text(100),
  url: Url,
  kind,
  niche: text(60).catch("—"),
  networks: list(text(40), 6).default([]),
  products: list(text(100), 6).default([]),
  note: text(300).catch(""),
});
export const ReportSchema = z.object({
  title: text(120),
  summary: text(1200),
  niches: list(
    z.object({ name: text(80), demand, why: text(400), networks: list(text(40), 6).default([]) }),
    8,
  ).default([]),
  // Bad sources are dropped one by one, not the report.
  sources: z
    .array(z.unknown())
    .default([])
    .transform((a) =>
      a
        .map((s) => Source.safeParse(s))
        .flatMap((r) => (r.success ? [r.data] : []))
        .slice(0, 15),
    ),
  opportunities: list(text(300), 6).default([]),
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
