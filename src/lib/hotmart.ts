// Webhook 2.0.0 da Hotmart (POST JSON, cabeçalho X-HOTMART-HOTTOK). Sem imports, para o node:test carregar.
import type { Conversion } from "./postback.ts";

export type HotmartResult =
  | { kind: "ok"; conversion: Omit<Conversion, "commissionUsd">; amount: number; currency: string; raw: Record<string, string> }
  | { kind: "ignored"; reason: string }
  | { kind: "error"; error: string };

// Aprovada = paga mas ainda dentro da garantia (pode ser reembolsada); completa = garantia terminada, comissão certa.
const STATUS: Record<string, "pending" | "confirmed"> = { PURCHASE_APPROVED: "pending", PURCHASE_COMPLETE: "confirmed" };

type Body = {
  event?: unknown;
  data?: {
    product?: { id?: unknown; name?: unknown };
    commissions?: { value?: unknown; currency_value?: unknown; source?: unknown }[];
    purchase?: { transaction?: unknown; origin?: { sck?: unknown } };
  };
};

/** Lê uma venda de afiliado. Só guarda campos da venda, nunca os dados do comprador. */
export function parseHotmart(body: unknown): HotmartResult {
  const b = (body ?? {}) as Body;
  const event = typeof b.event === "string" ? b.event : "";
  const status = STATUS[event];
  // shortcut: reembolsos e chargebacks são ignorados, como no postback; descontar à mão no admin se acontecer.
  if (!status) return { kind: "ignored", reason: `event ${event.slice(0, 40) || "missing"}` };
  const transaction = b.data?.purchase?.transaction;
  if (typeof transaction !== "string" || !/^[A-Za-z0-9_-]{1,100}$/.test(transaction)) return { kind: "error", error: "missing_transaction" };
  const own = (b.data?.commissions ?? []).find((c) => c?.source === "AFFILIATE");
  if (!own) return { kind: "ignored", reason: "no affiliate commission" };
  const amount = Number(own.value);
  const currency = String(own.currency_value ?? "").toUpperCase();
  if (!Number.isFinite(amount) || amount < 0 || amount > 100_000) return { kind: "error", error: "invalid_commission" };
  if (!/^[A-Z]{3}$/.test(currency)) return { kind: "error", error: "invalid_currency" };
  const sck = b.data?.purchase?.origin?.sck;
  const productId = typeof sck === "string" && /^[a-z0-9]{10,40}$/.test(sck) ? sck : undefined;
  return {
    kind: "ok",
    amount: Math.round(amount * 100) / 100,
    currency,
    conversion: { externalOrderId: `hotmart:${transaction}`, productId, network: "Hotmart", payoutMethod: "OTHER", status },
    raw: {
      event,
      transaction,
      product: String(b.data?.product?.name ?? b.data?.product?.id ?? "").slice(0, 200),
      commission: String(amount),
      currency,
      ...(productId ? { sck: productId } : {}),
    },
  };
}
