import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { buildAffiliateUrl, hashIp } from "@/lib/outbound";

export async function GET(request: Request, ctx: RouteContext<"/api/outbound/[id]">) {
  const { id } = await ctx.params;

  const product = await prisma.product.findFirst({
    where: { id, status: "PUBLISHED" },
    select: {
      id: true,
      niche: true,
      affiliateUrl: true,
      utmSource: true,
      utmMedium: true,
      utmCampaign: true,
      tab: { select: { slug: true } },
    },
  });
  if (!product) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const target = buildAffiliateUrl(product);
  if (!target) return NextResponse.json({ error: "invalid_affiliate_url" }, { status: 500 });

  // Falha no registo não pode custar a venda: regista o erro e redireciona na mesma.
  try {
    await prisma.$transaction([
      prisma.clickEvent.create({
        data: {
          productId: product.id,
          niche: product.niche,
          tabSlug: product.tab.slug,
          referrer: request.headers.get("referer")?.slice(0, 500),
          userAgent: request.headers.get("user-agent")?.slice(0, 500),
          ipHash: hashIp(request.headers),
        },
      }),
      prisma.product.update({ where: { id: product.id }, data: { clicksCount: { increment: 1 } } }),
    ]);
  } catch (err) {
    console.error("outbound: falha ao registar clique", product.id, err);
  }

  // shortcut: bots/crawlers também contam como clique; filtrar por user-agent quando o EPC começar a importar.
  const res = NextResponse.redirect(target, 302);
  res.headers.set("Cache-Control", "no-store");
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}
