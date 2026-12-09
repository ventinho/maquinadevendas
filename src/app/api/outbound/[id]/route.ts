import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { affiliateUrlFor, buildAffiliateUrl, hashIp } from "@/lib/outbound";

export async function GET(request: Request, ctx: RouteContext<"/api/outbound/[id]">) {
  const { id } = await ctx.params;

  const product = await prisma.product.findFirst({
    where: { id, status: "PUBLISHED" },
    select: {
      id: true,
      niche: true,
      affiliateUrl: true,
      affiliateUrls: true,
      network: true,
      utmSource: true,
      utmMedium: true,
      utmCampaign: true,
      tab: { select: { slug: true } },
    },
  });
  if (!product) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const lang = new URL(request.url).searchParams.get("lang");
  const target = buildAffiliateUrl({ ...product, affiliateUrl: affiliateUrlFor(product, lang) });
  if (!target) return NextResponse.json({ error: "invalid_affiliate_url" }, { status: 500 });

  // Bots e pré-visualizações de links seguem o redirect mas não contam como clique (estragariam o EPC).
  const userAgent = request.headers.get("user-agent") ?? "";
  const isBot = !userAgent || /bot|crawl|spider|slurp|preview|facebookexternalhit|curl|wget|python|headless/i.test(userAgent);

  // Falha no registo não pode custar a venda: regista o erro e redireciona na mesma.
  if (!isBot) try {
    await prisma.$transaction([
      prisma.clickEvent.create({
        data: {
          productId: product.id,
          niche: product.niche,
          tabSlug: product.tab.slug,
          referrer: request.headers.get("referer")?.slice(0, 500),
          userAgent: userAgent.slice(0, 500),
          ipHash: hashIp(request.headers),
        },
      }),
      prisma.product.update({ where: { id: product.id }, data: { clicksCount: { increment: 1 } } }),
    ]);
  } catch (err) {
    console.error("outbound: falha ao registar clique", product.id, err);
  }

  const res = NextResponse.redirect(target, 302);
  res.headers.set("Cache-Control", "no-store");
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}
