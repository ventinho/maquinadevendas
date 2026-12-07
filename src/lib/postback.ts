// GET postbacks (S2S) das redes: a rede chama um URL com a venda na query string, sem poder pôr cabeçalhos.
// Sem imports, para o node:test carregar.

export type Conversion = {
  externalOrderId: string;
  productId?: string;
  network: string;
  commissionUsd: number;
  payoutMethod: "PAYPAL" | "BANK_TRANSFER" | "OTHER";
  status: "confirmed" | "pending";
};

export type PostbackResult =
  // amount na moeda da rede; a rota converte para USD (commissionUsd) com a taxa do BCE.
  | { kind: "ok"; conversion: Omit<Conversion, "commissionUsd">; amount: number; currency: string; raw: Record<string, string> }
  | { kind: "ignored"; reason: string }
  | { kind: "error"; error: string };

// Nomes que cada rede usa para o mesmo campo (Impact {ActionId}, Digistore24 order_id, HasOffers aff_sub…).
const ORDER = ["order_id", "orderid", "transaction_id", "txn_id", "action_id", "conversion_id", "receipt", "oid"];
const AMOUNT = ["commission", "commission_usd", "payout", "amount", "comm"];
const PRODUCT = ["product_id", "product", "subid", "sub_id", "subid1", "sub1", "aff_sub", "sid", "tid", "u1", "clickref"];
// "payment": Digistore24 {transaction_type} de uma venda paga.
const CONFIRMED = ["confirmed", "approved", "approve", "completed", "complete", "paid", "locked", "sale", "payment"];
const PENDING = ["pending", "new", "open", "under_review", "processing"];
const REVERSED = ["reversed", "rejected", "declined", "refunded", "refund", "cancelled", "canceled", "chargeback", "void"];

/** Lê uma conversão da query string. O segredo (`key`) é verificado pela rota e nunca vai para o rawPayload. */
export function parsePostback(params: URLSearchParams): PostbackResult {
  const q: Record<string, string> = {};
  for (const [k, v] of params) if (k.toLowerCase() !== "key") q[k.toLowerCase()] = v.trim().slice(0, 500);
  const first = (names: string[]) => names.map((n) => q[n]).find((v) => v);

  const externalOrderId = first(ORDER);
  if (!externalOrderId || externalOrderId.length > 200) return { kind: "error", error: "missing_order_id" };

  // Postbacks de teste (Digistore24 {is_test}) não são vendas.
  if (q.is_test === "1" || q.is_test === "true") return { kind: "ignored", reason: "test" };

  const status = (q.status ?? q.state ?? "confirmed").toLowerCase();
  // shortcut: reversões são ignoradas, não descontam receita já confirmada; descontar à mão no admin se acontecer.
  if (REVERSED.includes(status)) return { kind: "ignored", reason: `status ${status}` };
  if (!CONFIRMED.includes(status) && !PENDING.includes(status)) return { kind: "error", error: "unknown_status" };

  const currency = (q.currency || q.cur || "USD").toUpperCase();
  if (!/^[A-Z]{3}$/.test(currency)) return { kind: "error", error: "invalid_currency" };

  const amountText = first(AMOUNT);
  if (!amountText) return { kind: "error", error: "missing_commission" };
  // O último separador é o decimal: "1,234.56" e "1.234,56" dão ambos 1234.56.
  const dec = amountText.lastIndexOf(",") > amountText.lastIndexOf(".") ? "," : ".";
  const amount = Number(amountText.split(dec === "," ? "." : ",").join("").replace(dec, "."));
  if (!Number.isFinite(amount) || amount < 0 || amount > 100_000) return { kind: "error", error: "invalid_commission" };

  const payout = (q.payout_method ?? "PAYPAL").toUpperCase();
  const productId = first(PRODUCT);
  return {
    kind: "ok",
    raw: q,
    amount: Math.round(amount * 100) / 100,
    currency,
    conversion: {
      externalOrderId,
      productId: productId && productId.length <= 100 && !/[{}]/.test(productId) ? productId : undefined,
      network: (q.network || "postback").slice(0, 50),
      payoutMethod: payout === "BANK_TRANSFER" || payout === "OTHER" ? payout : "PAYPAL",
      status: CONFIRMED.includes(status) ? "confirmed" : "pending",
    },
  };
}

/** Taxas de referência do BCE (base EUR) a partir do XML diário: { USD: 1.08, GBP: 0.83, …, EUR: 1 }. */
export function parseEcbRates(xml: string): Record<string, number> {
  const rates: Record<string, number> = { EUR: 1 };
  for (const m of xml.slice(0, 50_000).matchAll(/currency=['"]([A-Z]{3})['"]\s+rate=['"]([0-9.]{1,12})['"]/g)) {
    const r = Number(m[2]);
    if (r > 0) rates[m[1]] = r;
  }
  return rates;
}

/** Valor em USD, arredondado ao cêntimo, ou null se a moeda não está nas taxas. */
export function toUsd(amount: number, currency: string, rates: Record<string, number>): number | null {
  if (currency === "USD") return Math.round(amount * 100) / 100;
  const usd = rates.USD;
  const cur = rates[currency];
  return usd && cur ? Math.round((amount * usd / cur) * 100) / 100 : null;
}
