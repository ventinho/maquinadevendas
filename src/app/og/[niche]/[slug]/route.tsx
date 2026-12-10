import { ImageResponse } from "next/og";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { BRAND, NICHES, isNicheSlug } from "@/lib/site";
import { COLORS } from "@/lib/video/frames";
import { clip, fitSize } from "@/lib/video/typefit";

// Share card (1200x630) of a published product. Lives outside /api/ (robots.txt disallows it) and has no dot in the
// path (the proxy 404s those); the proxy lets /og/<niche>/<slug> through only for published products.
// English only: the price label is stored in English and the card carries no sentences.
export async function GET(_req: Request, { params }: { params: Promise<{ niche: string; slug: string }> }) {
  await connection();
  const { niche, slug } = await params;
  const p = isNicheSlug(niche)
    ? await prisma.product.findFirst({ where: { niche: NICHES[niche].niche, slug, status: "PUBLISHED" }, select: { title: true, priceLabel: true } })
    : null;
  if (!p || !isNicheSlug(niche)) return new Response("Not found", { status: 404 });

  const title = clip(p.title, 90);
  const price = p.priceLabel ? clip(p.priceLabel, 40) : null;
  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", padding: 72, background: COLORS.darker, color: "#ffffff" }}>
        <div style={{ display: "flex", position: "absolute", right: -120, top: -120, width: 460, height: 460, borderRadius: 230, background: "#5b21b6" }} />
        <div style={{ display: "flex", alignItems: "center", fontSize: 30, fontWeight: 700, color: COLORS.lilac }}>{NICHES[niche].name}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: fitSize(title, 92, 52, 1000, 3), lineHeight: 1.05, fontWeight: 800, letterSpacing: -2 }}>{title}</div>
          {price && (
            <div style={{ display: "flex", marginTop: 32 }}>
              <div style={{ display: "flex", padding: "12px 28px", borderRadius: 999, background: COLORS.soft, color: COLORS.darker, fontSize: 38, fontWeight: 800 }}>{price}</div>
            </div>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", fontSize: 32, fontWeight: 800 }}>
          <div style={{ display: "flex", width: 20, height: 20, borderRadius: 10, background: COLORS.lilac, marginRight: 14 }} />
          {BRAND}
        </div>
      </div>
    ),
    { width: 1200, height: 630, headers: { "cache-control": "public, max-age=3600, s-maxage=86400" } },
  );
}
