// Catalog audit: npm run catalog:validate [-- --check-links]. Reads DATABASE_URL from the environment; exits 1 on errors.
import { prisma } from "@/lib/prisma";
import { buildAffiliateUrl } from "@/lib/outbound";
import { isSampleProduct, toComparable } from "@/lib/catalog";

const checkLinks = process.argv.includes("--check-links");
type Issue = { product: string; level: "ERROR" | "WARN"; problem: string };
const issues: Issue[] = [];

// Third person, no hype (CLAUDE.md §1).
const FIRST_PERSON = /\b(I|I'm|I've|my|me|we|we've|our|us)\b/;
const HYPE = /\b(best ever|game[- ]changer|revolutionary|insane|amazing|must[- ]have|life[- ]changing|miracle|guaranteed|unbelievable|incredible|mind[- ]blowing)\b/i;

/** null when the link answers 2xx/3xx; HEAD first, GET when HEAD is refused or fails. */
async function linkProblem(url: string): Promise<string | null> {
  let problem = "";
  for (const method of ["HEAD", "GET"]) {
    try {
      const res = await fetch(url, { method, redirect: "manual", signal: AbortSignal.timeout(8000) });
      await res.body?.cancel();
      if (res.status < 400) return null;
      problem = `HTTP ${res.status}`;
    } catch (e) {
      problem = e instanceof Error ? e.message : String(e);
    }
  }
  return problem;
}

const products = await prisma.product.findMany({ where: { status: "PUBLISHED" }, orderBy: [{ niche: "asc" }, { slug: "asc" }] });

for (const p of products) {
  const name = `${p.niche}/${p.slug}`;
  const add = (level: Issue["level"], problem: string) => issues.push({ product: name, level, problem });
  const c = toComparable(p);

  if (!p.affiliateUrl.startsWith("https://")) add("ERROR", "affiliateUrl não é https");
  const url = buildAffiliateUrl(p);
  if (!url) add("ERROR", "affiliateUrl recusado por buildAffiliateUrl");
  else {
    for (const k of ["utm_source", "utm_medium", "utm_campaign"]) if (!url.searchParams.get(k)) add("ERROR", `${k} vazio`);
    if (checkLinks) {
      const bad = await linkProblem(url.href);
      if (bad) add("ERROR", `link: ${bad}`);
    }
  }
  if (c.pros.length === 0) add("ERROR", "sem prós");
  if (c.cons.length === 0) add("ERROR", "sem contras");
  if (!p.summary.trim()) add("ERROR", "summary vazio");
  if (!p.bestFor.trim()) add("ERROR", "bestFor vazio");
  if (isSampleProduct(p.id)) add("WARN", "produto de exemplo publicado");

  const copy = [p.title, p.summary, p.bestFor, ...c.pros, ...c.cons].join("\n");
  const fp = copy.match(FIRST_PERSON);
  if (fp) add("ERROR", `primeira pessoa: "${fp[0]}"`);
  const hype = copy.match(HYPE);
  if (hype) add("WARN", `hype: "${hype[0]}"`);
}

if (issues.length) console.table(issues);
const errors = issues.filter((i) => i.level === "ERROR").length;
console.log(
  `${products.length} produtos publicados · ${errors} erros · ${issues.length - errors} avisos${checkLinks ? "" : " · links não verificados (use --check-links)"}`,
);
await prisma.$disconnect();
process.exit(errors ? 1 : 0);
