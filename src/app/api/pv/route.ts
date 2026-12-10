import { createHmac } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { clientIp } from "@/lib/rate-limit";
import { splitLocale } from "@/lib/i18n/config";
import { NICHES, isNicheSlug } from "@/lib/site";
import { BOT_UA, countablePath, deviceOf, referrerHostOf } from "@/lib/pageview";

const done = () => new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });

// Public: the site's pages send a beacon here. No cookie is read or set; the IP is only used, with the user agent and
// the day, to build a one-way daily hash for counting unique visitors.
export async function POST(request: Request) {
  const ua = request.headers.get("user-agent") ?? "";
  const salt = process.env.IP_HASH_SALT;
  if (!ua || BOT_UA.test(ua) || !salt) return done();
  const body = (await request.json().catch(() => null)) as { p?: unknown; r?: unknown } | null;
  const path = countablePath(body?.p);
  if (!path) return done();

  const { locale, path: rest } = splitLocale(path);
  const [nicheSeg, slug] = rest.split("/").filter(Boolean);
  const niche = nicheSeg && isNicheSlug(nicheSeg) ? NICHES[nicheSeg].niche : null;
  const product = niche && slug ? await prisma.product.findFirst({ where: { niche, slug, status: "PUBLISHED" }, select: { id: true } }) : null;
  const day = new Date().toISOString().slice(0, 10);
  const visitor = createHmac("sha256", salt).update(`${clientIp(request.headers) ?? ""}|${ua}|${day}`).digest("hex").slice(0, 32);

  await prisma.pageView
    .create({
      data: {
        path: path.slice(0, 300),
        locale,
        niche,
        productId: product?.id ?? null,
        referrerHost: referrerHostOf(body?.r, new URL(request.url).hostname),
        device: deviceOf(ua),
        visitor,
      },
    })
    .catch((e) => console.error("pv: falha ao registar visita", e));
  return done();
}
