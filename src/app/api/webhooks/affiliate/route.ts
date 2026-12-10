import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { z } from "zod";
import { isPlaceholder, safeEqual } from "@/lib/auth";
import { parsePostback, toUsd } from "@/lib/postback";
import { recordConversion as record } from "@/lib/conversions";
import { ecbRates } from "@/lib/fx";

const ConversionSchema = z.object({
  externalOrderId: z.string().trim().min(1).max(200),
  productId: z.string().trim().min(1).max(100).optional(),
  network: z.string().trim().min(1).max(50),
  commissionUsd: z.number().finite().nonnegative().max(100_000),
  payoutMethod: z.enum(["PAYPAL", "BANK_TRANSFER", "OTHER"]).default("PAYPAL"),
  status: z.enum(["confirmed", "pending"]).default("confirmed"),
});

function secretProblem(provided: string | null, name: "WEBHOOK_SECRET" | "POSTBACK_SECRET"): NextResponse | null {
  const secret = process.env[name];
  if (secret && (secret.length < 32 || isPlaceholder(secret))) {
    console.error(`webhook: ${name} de exemplo ou com menos de 32 caracteres; pedidos recusados`);
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  if (!secret || !provided || !safeEqual(provided, secret)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  return null;
}

export async function POST(request: Request) {
  const denied = secretProblem(request.headers.get("x-webhook-secret"), "WEBHOOK_SECRET");
  if (denied) return denied;

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const parsed = ConversionSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_payload", issues: z.flattenError(parsed.error).fieldErrors }, { status: 400 });
  }
  return record(parsed.data, raw as Prisma.InputJsonValue);
}

/**
 * Postback GET das redes que não enviam JSON nem cabeçalhos (Digistore24…):
 * segredo próprio (fica nos painéis das redes e em logs de URL; trocá-lo não mexe no POST).
 * /api/webhooks/affiliate?key=POSTBACK_SECRET&network=impact&order_id=...&commission=...&status=...&product_id=...
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const denied = secretProblem(params.get("key"), "POSTBACK_SECRET");
  if (denied) return denied;
  const p = parsePostback(params);
  if (p.kind === "error") return NextResponse.json({ error: p.error }, { status: 400 });
  if (p.kind === "ignored") return NextResponse.json({ ok: true, ignored: p.reason }, { status: 200 });
  // Comissões noutra moeda (EUR, GBP…) passam a USD com a taxa de referência do BCE; o valor original fica no rawPayload.
  const commissionUsd = p.currency === "USD" ? p.amount : toUsd(p.amount, p.currency, (await ecbRates()) ?? {});
  if (commissionUsd === null) return NextResponse.json({ error: "currency_unavailable" }, { status: 503 });
  return record({ ...p.conversion, commissionUsd }, p.currency === "USD" ? p.raw : { ...p.raw, converted_usd: String(commissionUsd) });
}
