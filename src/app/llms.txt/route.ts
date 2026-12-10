import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { NICHES, SITE_URL, BRAND, nicheSlug, type NicheSlug } from "@/lib/site";
import { priceOf, toComparable } from "@/lib/catalog";

// llms.txt (llmstxt.org): a plain summary of the site for AI assistants, built from the published catalogue.
export async function GET() {
  await connection();
  const products = await prisma.product.findMany({
    where: { status: "PUBLISHED" },
    include: { tab: { select: { slug: true, name: true } } },
    orderBy: [{ niche: "asc" }, { title: "asc" }],
  });
  const lines = [
    `# ${BRAND}`,
    "",
    "> Objective, side-by-side comparisons of business software and wellness products: price, specifications, strengths and trade-offs, written in the third person. Offers use affiliate links, disclosed on every page.",
    "",
    "The same pages exist in French (/fr), Spanish (/es), German (/de), Italian (/it) and Brazilian Portuguese (/pt-br).",
  ];
  for (const slug of Object.keys(NICHES) as NicheSlug[]) {
    const list = products.filter((p) => nicheSlug(p.niche) === slug);
    if (!list.length) continue;
    lines.push("", `## ${NICHES[slug].title}`, "", `${NICHES[slug].scope}`, "", `- [All ${NICHES[slug].name.toLowerCase()} comparisons](${SITE_URL}/${slug})`);
    for (const p of list) {
      const price = priceOf(p.priceLabel, toComparable(p).specs);
      lines.push(`- [${p.title}](${SITE_URL}/${slug}/${p.slug}): ${p.summary.replace(/\s+/g, " ").trim()}${price ? ` Price: ${price}.` : ""} Category: ${p.tab.name}.`);
    }
  }
  lines.push("", "## Optional", "", `- [Terms](${SITE_URL}/terms)`, `- [Cookie policy](${SITE_URL}/cookie-policy)`, "");
  return new Response(lines.join("\n"), {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
}
