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
  | { kind: "ok"; conversion: Conversion; raw: Record<string, string> }
  | { kind: "ignored"; reason: string }
  | { kind: "error"; error: string };

// Nomes que cada rede usa para o mesmo campo (Impact {ActionId}, ClickBank receipt, Digistore24 order_id, HasOffers aff_sub…).
const ORDER = ["order_id", "orderid", "transaction_id", "txn_id", "action_id", "conversion_id", "receipt", "oid"];
const AMOUNT = ["commission", "commission_usd", "payout", "amount", "comm"];
const PRODUCT = ["product_id", "product", "subid", "sub_id", "subid1", "sub1", "aff_sub", "sid"];
const CONFIRMED = ["confirmed", "approved", "approve", "completed", "complete", "paid", "locked", "sale"];
const PENDING = ["pending", "new", "open", "under_review", "processing"];
const REVERSED = ["reversed", "rejected", "declined", "refunded", "refund", "cancelled", "canceled", "chargeback", "void"];

/** Lê uma conversão da query string. O segredo (`key`) é verificado pela rota e nunca vai para o rawPayload. */
export function parsePostback(params: URLSearchParams): PostbackResult {
  const q: Record<string, string> = {};
  for (const [k, v] of params) if (k.toLowerCase() !== "key") q[k.toLowerCase()] = v.trim().slice(0, 500);
  const first = (names: string[]) => names.map((n) => q[n]).find((v) => v);

  const externalOrderId = first(ORDER);
  if (!externalOrderId || externalOrderId.length > 200) return { kind: "error", error: "missing_order_id" };

  const status = (q.status ?? q.state ?? "confirmed").toLowerCase();
  // shortcut: reversões são ignoradas, não descontam receita já confirmada; descontar à mão no admin se acontecer.
  if (REVERSED.includes(status)) return { kind: "ignored", reason: `status ${status}` };
  if (!CONFIRMED.includes(status) && !PENDING.includes(status)) return { kind: "error", error: "unknown_status" };

  const currency = (q.currency ?? "USD").toUpperCase();
  if (currency !== "USD") return { kind: "error", error: "currency_not_usd" };

  const amountText = first(AMOUNT);
  if (!amountText) return { kind: "error", error: "missing_commission" };
  // O último separador é o decimal: "1,234.56" e "1.234,56" dão ambos 1234.56.
  const dec = amountText.lastIndexOf(",") > amountText.lastIndexOf(".") ? "," : ".";
  const commissionUsd = Number(amountText.split(dec === "," ? "." : ",").join("").replace(dec, "."));
  if (!Number.isFinite(commissionUsd) || commissionUsd < 0 || commissionUsd > 100_000) return { kind: "error", error: "invalid_commission" };

  const payout = (q.payout_method ?? "PAYPAL").toUpperCase();
  const productId = first(PRODUCT);
  return {
    kind: "ok",
    raw: q,
    conversion: {
      externalOrderId,
      productId: productId && productId.length <= 100 && !/[{}]/.test(productId) ? productId : undefined,
      network: (q.network || "postback").slice(0, 50),
      commissionUsd: Math.round(commissionUsd * 100) / 100,
      payoutMethod: payout === "BANK_TRANSFER" || payout === "OTHER" ? payout : "PAYPAL",
      status: CONFIRMED.includes(status) ? "confirmed" : "pending",
    },
  };
}
