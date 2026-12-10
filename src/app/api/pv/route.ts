import { prisma } from "@/lib/prisma";
import { clientIp } from "@/lib/rate-limit";
import { splitLocale } from "@/lib/i18n/config";
import { NICHES, SITE_URL, isNicheSlug } from "@/lib/site";
import { ADMIN_COOKIE, DEVICE_COOKIE } from "@/lib/auth";
import { countablePath, deviceOf, isAdminRequest, isAutomated, referrerHostOf, visitorId } from "@/lib/pageview";

const done = () => new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });

// Public: the site's pages send a beacon here. No cookie is set; the only one read is the admin's own login cookie, so the
// admin's visits are left out. The IP is only used, with the user agent and the day, to build a one-way daily visitor hash.
export async function POST(request: Request) {
  const ua = request.headers.get("user-agent") ?? "";
  const salt = process.env.IP_HASH_SALT;
  if (!salt || isAutomated(ua) || isAdminRequest(request.headers.get("cookie"), [ADMIN_COOKIE, DEVICE_COOKIE])) return done();
  const body = (await request.json().catch(() => null)) as { p?: unknown; r?: unknown } | null;
  const path = countablePath(body?.p);
  if (!path) return done();

  const { locale, path: rest } = splitLocale(path);
  const [nicheSeg, slug] = rest.split("/").filter(Boolean);
  const niche = nicheSeg && isNicheSlug(nicheSeg) ? NICHES[nicheSeg].niche : null;
  const product = niche && slug ? await prisma.product.findFirst({ where: { niche, slug, status: "PUBLISHED" }, select: { id: true } }) : null;
  const visitor = visitorId(salt, clientIp(request.headers) ?? "", ua);

  await prisma.pageView
    .create({
      data: {
        path: path.slice(0, 300),
        locale,
        niche,
        productId: product?.id ?? null,
        referrerHost: referrerHostOf(body?.r, new URL(SITE_URL).hostname),
        device: deviceOf(ua),
        visitor,
      },
    })
    .catch((e) => console.error("pv: falha ao registar visita", e));
  return done();
}
