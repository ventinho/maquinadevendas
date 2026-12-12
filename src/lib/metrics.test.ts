import { test } from "node:test";
import assert from "node:assert/strict";
import { deriveKpis, parsePeriod, periodRanges, timeBuckets } from "./metrics.ts";

const zero = { visits: 0, orders: 0, refunds: 0, revenue: 0, aiCost: 0, agentRuns: 0 };

test("KPIs never divide by zero", () => {
  const k = deriveKpis(zero);
  assert.equal(k.conversionRate, null);
  assert.equal(k.aov, null);
  assert.equal(k.aiCostShare, null);
  assert.equal(k.net, 0);
});

test("conversion, order value and AI share", () => {
  const k = deriveKpis({ ...zero, visits: 200, orders: 4, revenue: 36, aiCost: 9 });
  assert.equal(k.conversionRate, 0.02);
  assert.equal(k.aov, 9);
  assert.equal(k.aiCostShare, 0.25);
  assert.equal(k.net, 27);
});

test("period parsing and ranges", () => {
  assert.equal(parsePeriod("7"), "7");
  assert.equal(parsePeriod("hack"), "30");
  assert.equal(parsePeriod(["7"]), "30");
  assert.equal(periodRanges("all", new Date()), null);
  const now = new Date("2026-12-06T00:00:00Z");
  const r = periodRanges("7", now)!;
  assert.equal(r.current.gte.toISOString(), "2026-11-29T00:00:00.000Z");
  assert.equal(r.previous.gte.toISOString(), "2026-11-22T00:00:00.000Z");
  assert.equal(r.previous.lt.getTime(), r.current.gte.getTime());
});

test("timeBuckets: dias até 92 dias, semanas à segunda-feira acima disso", () => {
  const days = timeBuckets(new Date("2026-12-01T15:00:00Z"), new Date("2026-12-04T10:00:00Z"));
  assert.equal(days.unit, "day");
  assert.deepEqual(days.starts.map((d) => d.toISOString().slice(0, 10)), ["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04"]);
  const weeks = timeBuckets(new Date("2026-06-03T12:00:00Z"), new Date("2026-12-06T12:00:00Z"));
  assert.equal(weeks.unit, "week");
  assert.equal(weeks.starts[0].toISOString().slice(0, 10), "2026-06-01"); // segunda-feira
  assert.ok(weeks.starts.every((d) => d.getUTCDay() === 1));
});
