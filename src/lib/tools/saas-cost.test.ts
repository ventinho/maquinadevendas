import { test } from "node:test";
import assert from "node:assert/strict";
import { saasCost } from "./saas-cost.ts";

test("per-seat and flat tools add up; annual billing applies the discount", () => {
  const r = saasCost(
    [
      { price: 10, pricing: "seat", billing: "monthly" },
      { price: 20, pricing: "seat", billing: "annual" },
      { price: 50, pricing: "flat", billing: "annual" },
    ],
    5,
    20,
  );
  assert.equal(r.monthly, 50 + 80 + 40);
  assert.equal(r.annual, 170 * 12);
  assert.equal(r.perSeat, 34);
  assert.equal(r.saving, (100 - 80 + 50 - 40) * 12);
});

test("bad input is treated as zero and the team is at least one seat", () => {
  const r = saasCost([{ price: Number.NaN, pricing: "seat", billing: "annual" }, { price: -3, pricing: "flat", billing: "monthly" }], 0, 250);
  assert.deepEqual(r, { monthly: 0, annual: 0, perSeat: 0, saving: 0 });
});
