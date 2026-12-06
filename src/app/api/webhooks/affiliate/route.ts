import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { isPlaceholder, safeEqual } from "@/lib/auth";
import { parsePostback, toUsd, type Conversion } from "@/lib/postback";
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
 * Postback GET das redes que não enviam JSON nem cabeçalhos (Impact, ClickBank, Digistore24, CJ…):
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

async function record(c: Conversion, raw: Prisma.InputJsonValue) {
  try {
    const result = await prisma.$transaction(async (tx) => {
      // As redes enviam a mesma venda primeiro como pending e depois como confirmed: só a passagem a confirmed soma receita.
      const existing = await tx.conversionWebhook.findUnique({
        where: { externalOrderId: c.externalOrderId },
        select: { id: true, productId: true, status: true },
      });
      if (existing) {
        if (existing.status !== "pending" || c.status !== "confirmed") return { kind: "duplicate" as const, id: existing.id };
        const { count } = await tx.conversionWebhook.updateMany({
          where: { id: existing.id, status: "pending" },
          data: { status: "confirmed", commissionUsd: c.commissionUsd, rawPayload: raw },
        });
        if (count === 1 && existing.productId) {
          await tx.product.update({ where: { id: existing.productId }, data: { revenueUsd: { increment: c.commissionUsd } } });
        }
        return { kind: "confirmed" as const, id: existing.id };
      }

      // productId desconhecido não deve perder a comissão: grava sem ligação ao produto.
      // O ClickBank só leva os últimos 24 caracteres do ID (tid): procura pelo final quando não há correspondência exata.
      const product = c.productId
        ? ((await tx.product.findUnique({ where: { id: c.productId }, select: { id: true } })) ??
          (c.productId.length === 24 ? await tx.product.findFirst({ where: { id: { endsWith: c.productId } }, select: { id: true } }) : null))
        : null;

      const created = await tx.conversionWebhook.create({
        data: {
          productId: product?.id ?? null,
          network: c.network,
          payoutMethod: c.payoutMethod,
          externalOrderId: c.externalOrderId,
          rawPayload: raw,
          commissionUsd: c.commissionUsd,
          status: c.status,
        },
        select: { id: true, productId: true },
      });

      if (product) {
        await tx.product.update({
          where: { id: product.id },
          data: {
            conversionsCount: { increment: 1 },
            ...(c.status === "confirmed" ? { revenueUsd: { increment: c.commissionUsd } } : {}),
          },
        });
      }
      return { kind: "created" as const, id: created.id, linkedProduct: created.productId !== null };
    });

    if (result.kind === "duplicate") return NextResponse.json({ ok: true, duplicate: true }, { status: 200 });
    if (result.kind === "confirmed") return NextResponse.json({ ok: true, id: result.id, confirmed: true }, { status: 200 });
    return NextResponse.json({ ok: true, id: result.id, linkedProduct: result.linkedProduct }, { status: 201 });
  } catch (err) {
    // externalOrderId é unique: duas entregas em simultâneo = sucesso idempotente, sem voltar a somar receita.
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return NextResponse.json({ ok: true, duplicate: true }, { status: 200 });
    }
    console.error("webhook: falha ao gravar conversão", c.externalOrderId, err);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
