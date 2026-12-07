// Batch catalog-structurer: npm run catalog:structure -- <list.json>
// list.json: [{ "niche": "B2B_SAAS", "sourceFile": "a.txt", "affiliateUrl": "https://…", "network": "Digistore24", "commissionRate": 50 }]
// Creates DRAFT products only (never publishes). Each item costs API money and is logged in AgentRun.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { prisma } from "@/lib/prisma";
import { StructureInput, structureProduct } from "@/lib/agents";

const listPath = process.argv[2];
if (!listPath) throw new Error("uso: npm run catalog:structure -- <list.json>");
const items = JSON.parse(readFileSync(listPath, "utf8")) as Record<string, unknown>[];

let failed = 0;
for (const item of items) {
  const sourceText = readFileSync(resolve(dirname(listPath), String(item.sourceFile)), "utf8");
  const input = StructureInput.parse({ payoutMethod: "PAYPAL", ...item, sourceText, publish: false });
  try {
    const saved = await structureProduct(input);
    console.log(`ok ${item.sourceFile} -> ${saved.id}`);
  } catch (e) {
    failed++;
    console.error(`x ${item.sourceFile}: ${e instanceof Error ? e.message : e}`);
  }
}
await prisma.$disconnect();
process.exit(failed ? 1 : 0);
