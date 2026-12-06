import { test } from "node:test";
import assert from "node:assert/strict";
import { parsePostback } from "./postback.ts";

const parse = (q: string) => parsePostback(new URLSearchParams(q));

test("lê os nomes de cada rede e tira o segredo do rawPayload", () => {
  const r = parse("key=s3cret&network=impact&action_id=A1&payout=12.5&status=approved&subid1=prod_1");
  assert.equal(r.kind, "ok");
  if (r.kind !== "ok") return;
  assert.deepEqual(r.conversion, { externalOrderId: "A1", productId: "prod_1", network: "impact", commissionUsd: 12.5, payoutMethod: "PAYPAL", status: "confirmed" });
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
  const v = (a: string) => { const r = parse(`order_id=1&commission=${encodeURIComponent(a)}`); return r.kind === "ok" ? r.conversion.commissionUsd : r; };
  assert.equal(v("12,50"), 12.5);
  assert.equal(v("1,234.56"), 1234.56);
  assert.equal(v("1.234,56"), 1234.56);
  assert.deepEqual(v("-1"), { kind: "error", error: "invalid_commission" });
  assert.deepEqual(v("abc"), { kind: "error", error: "invalid_commission" });
  assert.deepEqual(parse("order_id=1&commission=3&currency=EUR"), { kind: "error", error: "currency_not_usd" });
  assert.deepEqual(parse("commission=3"), { kind: "error", error: "missing_order_id" });
  assert.deepEqual(parse("order_id=1"), { kind: "error", error: "missing_commission" });
});

test("marcador não substituído pela rede não vira productId", () => {
  const r = parse("order_id=1&commission=3&subid={subid}");
  assert.equal(r.kind === "ok" && r.conversion.productId, undefined);
});
