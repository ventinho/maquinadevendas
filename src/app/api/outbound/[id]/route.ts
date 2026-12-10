import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { SITE_URL } from "@/lib/site";
import { affiliateUrlFor, buildAffiliateUrl, hashIp } from "@/lib/outbound";
import { ADMIN_COOKIE, DEVICE_COOKIE } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { fromOwnPage, isAdminRequest, isAutomated, visitorId } from "@/lib/pageview";

/**
 * A click counts only from a person: not a bot or link scanner, not the admin, coming from a page of the site (Referer)
 * or after a page view from the same browser in the last 2 hours (scanners call this URL straight from an email or a
 * list, without opening the page), and not the 4th+ click from one IP in a minute.
 */
async function countable(request: Request, ipHash: string | null): Promise<boolean> {
  const ua = request.headers.get("user-agent") ?? "";
  const salt = process.env.IP_HASH_SALT;
  if (!salt || !ipHash || isAutomated(ua) || isAdminRequest(request.headers.get("cookie"), [ADMIN_COOKIE, DEVICE_COOKIE])) return false;
  // shortcut: a page viewed just before midnight UTC and clicked after it has another visitor id; the click is lost.
  const visitor = visitorId(salt, clientIp(request.headers) ?? "", ua);
  const [viewed, recent] = await Promise.all([
    prisma.pageView.count({ where: { visitor, createdAt: { gte: new Date(Date.now() - 2 * 3_600_000) } } }),
    prisma.clickEvent.count({ where: { ipHash, createdAt: { gte: new Date(Date.now() - 60_000) } } }),
  ]);
  return (viewed > 0 || fromOwnPage(request.headers.get("referer"), new URL(SITE_URL).hostname)) && recent < 3;
}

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

  // Bots, scanners e o próprio admin seguem o redirect mas não contam como clique (estragariam o EPC).
  // Falha no registo não pode custar a venda: regista o erro e redireciona na mesma.
  const userAgent = request.headers.get("user-agent") ?? "";
  const ipHash = hashIp(request.headers);
  try {
    if (await countable(request, ipHash)) await prisma.$transaction([
      prisma.clickEvent.create({
        data: {
          productId: product.id,
          niche: product.niche,
          tabSlug: product.tab.slug,
          referrer: request.headers.get("referer")?.slice(0, 500),
          userAgent: userAgent.slice(0, 500),
          ipHash,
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
