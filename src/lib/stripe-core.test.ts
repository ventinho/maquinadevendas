import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { formEncode, verifyStripeSignature } from "./stripe-core.ts";

const secret = "whsec_test";
const body = '{"id":"evt_1"}';
const sign = (t: number, b = body, s = secret) => createHmac("sha256", s).update(`${t}.${b}`).digest("hex");

test("assinatura válida do Stripe é aceite", () => {
  assert.ok(verifyStripeSignature(body, `t=1000,v1=${sign(1000)}`, secret, 1010));
  assert.ok(verifyStripeSignature(body, `t=1000,v1=deadbeef,v1=${sign(1000)},v0=x`, secret, 1010));
});

test("assinatura errada, corpo alterado, segredo errado ou evento velho são recusados", () => {
  assert.ok(!verifyStripeSignature(body, `t=1000,v1=${sign(1000, '{"id":"evt_2"}')}`, secret, 1010));
  assert.ok(!verifyStripeSignature(body, `t=1000,v1=${sign(1000, body, "other")}`, secret, 1010));
  assert.ok(!verifyStripeSignature(body, `t=1000,v1=${sign(1000)}`, secret, 1000 + 301));
  assert.ok(!verifyStripeSignature(body, null, secret));
  assert.ok(!verifyStripeSignature(body, `t=1000,v1=${sign(1000)}`, "", 1010));
  assert.ok(!verifyStripeSignature(body, "v1=abc", secret, 1010));
});

test("codificação de parâmetros aninhados", () => {
  const q = formEncode({ mode: "payment", line_items: { 0: { quantity: 1, price_data: { currency: "usd", unit_amount: 900 } } }, x: undefined });
  assert.equal(q.toString(), "mode=payment&line_items%5B0%5D%5Bquantity%5D=1&line_items%5B0%5D%5Bprice_data%5D%5Bcurrency%5D=usd&line_items%5B0%5D%5Bprice_data%5D%5Bunit_amount%5D=900");
});
