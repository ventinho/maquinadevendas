import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { safeEqual } from "@/lib/auth";

const ConversionSchema = z.object({
  externalOrderId: z.string().trim().min(1).max(200),
  productId: z.string().trim().min(1).max(100).optional(),
  network: z.string().trim().min(1).max(50),
  commissionUsd: z.number().finite().nonnegative().max(100_000),
  payoutMethod: z.enum(["PAYPAL", "BANK_TRANSFER", "OTHER"]).default("PAYPAL"),
  status: z.enum(["confirmed", "pending"]).default("confirmed"),
});

export async function POST(request: Request) {
  const secret = process.env.WEBHOOK_SECRET;
  const provided = request.headers.get("x-webhook-secret");
  if (!secret || !provided || !safeEqual(provided, secret)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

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
  const c = parsed.data;

  try {
    const conversion = await prisma.$transaction(async (tx) => {
      // productId desconhecido não deve perder a comissão: grava sem ligação ao produto.
      const product = c.productId
        ? await tx.product.findUnique({ where: { id: c.productId }, select: { id: true } })
        : null;

      const created = await tx.conversionWebhook.create({
        data: {
          productId: product?.id ?? null,
          network: c.network,
          payoutMethod: c.payoutMethod,
          externalOrderId: c.externalOrderId,
          rawPayload: raw as Prisma.InputJsonValue,
          commissionUsd: c.commissionUsd,
          status: c.status,
        },
        select: { id: true, productId: true },
      });

      if (product) {
        await tx.product.update({
          where: { id: product.id },
          data: { conversionsCount: { increment: 1 }, revenueUsd: { increment: c.commissionUsd } },
        });
      }
      return created;
    });

    return NextResponse.json({ ok: true, id: conversion.id, linkedProduct: conversion.productId !== null }, { status: 201 });
  } catch (err) {
    // externalOrderId é unique: repetição da rede = sucesso idempotente, sem voltar a somar receita.
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return NextResponse.json({ ok: true, duplicate: true }, { status: 200 });
    }
    console.error("webhook: falha ao gravar conversão", c.externalOrderId, err);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
