export type PeriodTotals = {
  visits: number; // tool page views
  orders: number; // paid, not refunded
  refunds: number;
  revenue: number; // USD, paid orders minus refunds
  aiCost: number;
  agentRuns: number;
};

const ratio = (a: number, b: number) => (b > 0 ? a / b : null);

/** Derived KPIs. Revenue already excludes refunds. */
export function deriveKpis(t: PeriodTotals) {
  return {
    conversionRate: ratio(t.orders, t.visits),
    aov: t.orders > 0 ? t.revenue / t.orders : null,
    aiCostShare: ratio(t.aiCost, t.revenue),
    net: t.revenue - t.aiCost,
  };
}

export const PERIODS = { "7": 7, "30": 30, "90": 90, all: null } as const;
export type PeriodKey = keyof typeof PERIODS;

export function parsePeriod(value: string | string[] | undefined): PeriodKey {
  return typeof value === "string" && Object.hasOwn(PERIODS, value) ? (value as PeriodKey) : "30";
}

/** Current window [start, now) and the equal-length window before it; null for "all time". */
export function periodRanges(key: PeriodKey, now: Date) {
  const days = PERIODS[key];
  if (days === null) return null;
  const ms = days * 86_400_000;
  const start = new Date(now.getTime() - ms);
  return { current: { gte: start, lt: now }, previous: { gte: new Date(start.getTime() - ms), lt: start } };
}

const DAY = 86_400_000;

/**
 * Inícios dos períodos do gráfico entre from e to (UTC), alinhados como o date_trunc do PostgreSQL:
 * dias até 92 dias de intervalo, semanas (a começar à segunda-feira) acima disso.
 */
export function timeBuckets(from: Date, to: Date): { unit: "day" | "week"; starts: Date[] } {
  const unit = to.getTime() - from.getTime() > 92 * DAY ? "week" : "day";
  const d = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate()));
  if (unit === "week") d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  const starts: Date[] = [];
  for (let t = d.getTime(); t < to.getTime(); t += (unit === "week" ? 7 : 1) * DAY) starts.push(new Date(t));
  return { unit, starts };
}
