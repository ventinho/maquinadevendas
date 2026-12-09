import { readFile } from "node:fs/promises";
import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminRequest } from "@/lib/admin-session";
import { VIDEO_ID } from "@/lib/video/plan";
import { slidePath } from "@/lib/video/storage";

const notFound = () => NextResponse.json({ error: "not_found" }, { status: 404 });

// Public on purpose, like the MP4: Instagram fetches each carousel image from here. Only PUBLISHED products (or any, for the admin).
export async function GET(request: NextRequest, ctx: RouteContext<"/api/videos/[id]/slides/[n]">) {
  const { id, n: raw } = await ctx.params;
  const n = Number(raw);
  if (!VIDEO_ID.test(id) || !/^\d{1,2}$/.test(raw)) return notFound();

  const video = await prisma.productVideo.findUnique({ where: { id }, select: { status: true, carouselSlides: true, product: { select: { status: true } } } });
  if (!video || video.status !== "RENDERED" || !video.carouselSlides || n < 1 || n > video.carouselSlides) return notFound();
  const published = video.product.status === "PUBLISHED";
  if (!published && !(await isAdminRequest(request))) return notFound();

  const body = await readFile(slidePath(id, n)).catch(() => null);
  if (!body) return notFound();
  return new NextResponse(new Uint8Array(body), {
    headers: {
      "Content-Type": "image/jpeg",
      "Content-Length": String(body.length),
      "Cache-Control": published ? "public, max-age=3600" : "private, no-store",
      "X-Content-Type-Options": "nosniff",
      ...(new URL(request.url).searchParams.has("download") ? { "Content-Disposition": `attachment; filename="${id}-${n}.jpg"` } : {}),
    },
  });
}
