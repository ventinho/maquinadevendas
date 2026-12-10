import { test } from "node:test";
import assert from "node:assert/strict";
import { parseHotmart } from "./hotmart.ts";

const sale = (event: string, extra: object = {}) => ({
  event,
  data: {
    product: { id: 1, name: "Curso" },
    buyer: { email: "comprador@example.com", name: "Nome" },
    commissions: [{ value: 0.65, currency_value: "BRL", source: "MARKETPLACE" }, { value: 12.5, currency_value: "BRL", source: "AFFILIATE" }],
    purchase: { transaction: "HP123", origin: { sck: "cmxdh6stt0001qv1l35xoq4bq" } },
    ...extra,
  },
});

test("hotmart: venda aprovada fica pendente e completa fica confirmada, sem dados do comprador", () => {
  const a = parseHotmart(sale("PURCHASE_APPROVED"));
  assert.equal(a.kind, "ok");
  if (a.kind !== "ok") return;
  assert.deepEqual([a.conversion.status, a.conversion.externalOrderId, a.conversion.productId, a.amount, a.currency], ["pending", "hotmart:HP123", "cmxdh6stt0001qv1l35xoq4bq", 12.5, "BRL"]);
  assert.ok(!JSON.stringify(a.raw).includes("comprador"));
  const c = parseHotmart(sale("PURCHASE_COMPLETE"));
  assert.equal(c.kind === "ok" && c.conversion.status, "confirmed");
});

test("hotmart: reembolsos, vendas sem comissão de afiliado e dados maus", () => {
  assert.equal(parseHotmart(sale("PURCHASE_REFUNDED")).kind, "ignored");
  assert.equal(parseHotmart(sale("PURCHASE_APPROVED", { commissions: [{ value: 3, currency_value: "USD", source: "PRODUCER" }] })).kind, "ignored");
  assert.equal(parseHotmart(sale("PURCHASE_APPROVED", { purchase: {} })).kind, "error");
  assert.equal(parseHotmart(null).kind, "ignored");
  const noSck = parseHotmart(sale("PURCHASE_APPROVED", { purchase: { transaction: "HP9", origin: { sck: "HOTMART_PRODUCT_PAGE" } } }));
  assert.equal(noSck.kind === "ok" && noSck.conversion.productId, undefined);
});
