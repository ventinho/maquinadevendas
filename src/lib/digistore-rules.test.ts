import { test } from "node:test";
import assert from "node:assert/strict";
import { hardReject } from "./digistore-rules.ts";

test("hardReject: suplementos, trading e outras línguas ficam de fora", () => {
  assert.equal(hardReject({ headline: "GlucoSana", product_category: "Supplements - health", language: "en" }), "suplemento");
  assert.equal(hardReject({ headline: "Gold Scalper for TradingView", language: "en" }), "fora dos nichos");
  assert.equal(hardReject({ headline: "Kurs", language: "de" }), "não é em inglês");
  assert.equal(hardReject({ headline: "Email Validator", product_category: "Software", language: "en" }), null);
  assert.equal(hardReject({ headline: "Postpartum guide" }), null);
});
