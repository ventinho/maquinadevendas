import { prisma } from "@/lib/prisma";

/** AGENTS_DAILY_BUDGET_USD (default 3). Only automatic runs count; manual clicks in the admin never stop. */
export function dailyBudgetUsd(): number {
  const raw = process.env.AGENTS_DAILY_BUDGET_USD?.trim();
  const n = raw ? Number(raw) : 3;
  return Number.isFinite(n) && n >= 0 ? n : 3;
}

export const startOfUtcDay = (d = new Date()) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));

export async function autoSpentTodayUsd(): Promise<number> {
  const r = await prisma.agentRun.aggregate({
    _sum: { estimatedCostUsd: true },
    where: { trigger: "auto", createdAt: { gte: startOfUtcDay() } },
  });
  return r._sum.estimatedCostUsd ?? 0;
}
