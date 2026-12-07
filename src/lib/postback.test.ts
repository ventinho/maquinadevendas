import { test } from "node:test";
import assert from "node:assert/strict";
import { parseEcbRates, parsePostback, toUsd } from "./postback.ts";

const parse = (q: string) => parsePostback(new URLSearchParams(q));

test("lê os nomes de cada rede e tira o segredo do rawPayload", () => {
  const r = parse("key=s3cret&network=impact&action_id=A1&payout=12.5&status=approved&subid1=prod_1");
  assert.equal(r.kind, "ok");
  if (r.kind !== "ok") return;
  assert.deepEqual(r.conversion, { externalOrderId: "A1", productId: "prod_1", network: "impact", payoutMethod: "PAYPAL", status: "confirmed" });
  assert.deepEqual([r.amount, r.currency], [12.5, "USD"]);
  assert.equal(r.raw.key, undefined);
});

test("estados: pendente, sem estado = confirmado, reversão ignorada, desconhecido recusado", () => {
  const p = parse("order_id=1&commission=3&status=pending");
  assert.equal(p.kind === "ok" && p.conversion.status, "pending");
  const d = parse("order_id=1&commission=3");
  assert.equal(d.kind === "ok" && d.conversion.status, "confirmed");
  assert.equal(parse("order_id=1&commission=3&status=refunded").kind, "ignored");
  assert.deepEqual(parse("order_id=1&commission=3&status=weird"), { kind: "error", error: "unknown_status" });
});

test("valores: separadores decimais, moeda, limites", () => {
  const v = (a: string) => { const r = parse(`order_id=1&commission=${encodeURIComponent(a)}`); return r.kind === "ok" ? r.amount : r; };
  assert.equal(v("12,50"), 12.5);
  assert.equal(v("1,234.56"), 1234.56);
  assert.equal(v("1.234,56"), 1234.56);
  assert.deepEqual(v("-1"), { kind: "error", error: "invalid_commission" });
  assert.deepEqual(v("abc"), { kind: "error", error: "invalid_commission" });
  const eur = parse("order_id=1&commission=3&currency=eur");
  assert.equal(eur.kind === "ok" && eur.currency, "EUR");
  assert.deepEqual(parse("order_id=1&commission=3&currency=euros"), { kind: "error", error: "invalid_currency" });
  assert.deepEqual(parse("commission=3"), { kind: "error", error: "missing_order_id" });
  assert.deepEqual(parse("order_id=1"), { kind: "error", error: "missing_commission" });
});

test("marcador não substituído pela rede não vira productId", () => {
  const r = parse("order_id=1&commission=3&subid={subid}");
  assert.equal(r.kind === "ok" && r.conversion.productId, undefined);
});

test("câmbio: XML do BCE e conversão para USD", () => {
  const rates = parseEcbRates("<Cube time='2026-12-04'><Cube currency='USD' rate='1.0801'/><Cube currency='GBP' rate='0.83413'/></Cube>");
  assert.deepEqual(rates, { EUR: 1, USD: 1.0801, GBP: 0.83413 });
  assert.equal(toUsd(10, "EUR", rates), 10.8);
  assert.equal(toUsd(10, "GBP", rates), 12.95);
  assert.equal(toUsd(10, "USD", {}), 10);
  assert.equal(toUsd(10, "JPY", rates), null);
  assert.equal(toUsd(10, "EUR", {}), null);
});

test("Digistore24: payment confirma, refund e testes ignorados", () => {
  const q = "network=digistore24&order_id=T1&commission=9,80&currency=EUR&product_id=prod_9";
  const r = parse(`${q}&status=payment&is_test=0`);
  assert.equal(r.kind === "ok" && r.conversion.status, "confirmed");
  assert.equal(r.kind === "ok" && r.conversion.productId, "prod_9");
  assert.equal(parse(`${q}&status=refund`).kind, "ignored");
  assert.equal(parse(`${q}&status=payment&is_test=1`).kind, "ignored");
});
