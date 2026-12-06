// Batch comparison-writer: npm run catalog:enrich -- [--niche b2b-saas|womens-wellness] [--limit N] [--dry-run]
// Rewrites DRAFT/PAUSED products one at a time (never PUBLISHED). Each call costs API money and is logged in AgentRun.
import { prisma } from "@/lib/prisma";
import { NICHES, isNicheSlug } from "@/lib/site";

const args = process.argv.slice(2);
const opt = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const dryRun = args.includes("--dry-run");
const niche = opt("--niche");
const limit = opt("--limit") === undefined ? undefined : Number(opt("--limit"));
if (niche !== undefined && !isNicheSlug(niche)) throw new Error(`--niche deve ser ${Object.keys(NICHES).join(" ou ")}`);
if (limit !== undefined && !(Number.isInteger(limit) && limit > 0)) throw new Error("--limit deve ser um inteiro positivo");

const products = await prisma.product.findMany({
  where: { status: { in: ["DRAFT", "PAUSED"] }, ...(niche ? { niche: NICHES[niche].niche } : {}) },
  orderBy: { updatedAt: "asc" },
  take: limit,
  select: { id: true, slug: true, niche: true, status: true },
});

console.log(`${products.length} produtos${dryRun ? " (dry-run: nada é enviado à API)" : ""}`);
let total = 0;
let failed = 0;
if (!dryRun) {
  // Imported only for real runs: the dry run needs no ANTHROPIC_API_KEY.
  const { rewriteComparison } = await import("@/lib/agents");
  for (const p of products) {
    const label = `${p.niche}/${p.slug} [${p.status}]`;
    const started = new Date();
    try {
      await rewriteComparison({ productId: p.id, notes: "" });
    } catch (e) {
      failed++;
      console.error(`x ${label}: ${e instanceof Error ? e.message : e}`);
    }
    // recordRun stores the cost in AgentRun; read it back rather than depend on rewriteComparison's return shape.
    const run = await prisma.agentRun.findFirst({ where: { productId: p.id, createdAt: { gte: started } }, orderBy: { createdAt: "desc" } });
    total += run?.estimatedCostUsd ?? 0;
    console.log(`${run?.status === "SUCCESS" ? "ok" : "x "} ${label} $${(run?.estimatedCostUsd ?? 0).toFixed(4)}`);
  }
  console.log(`Total: $${total.toFixed(4)} · ${failed} falhas`);
} else {
  for (const p of products) console.log(`- ${p.niche}/${p.slug} [${p.status}]`);
}
await prisma.$disconnect();
process.exit(failed ? 1 : 0);
