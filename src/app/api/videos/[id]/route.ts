import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { Readable } from "node:stream";
import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminRequest } from "@/lib/admin-session";
import { VIDEO_ID, parseRange } from "@/lib/video/plan";
import { videoPath } from "@/lib/video/storage";

const notFound = () => NextResponse.json({ error: "not_found" }, { status: 404 });

// Public on purpose: Instagram downloads the file from here. Only RENDERED videos of PUBLISHED products (or any, for the admin).
export async function GET(request: NextRequest, ctx: RouteContext<"/api/videos/[id]">) {
  const { id } = await ctx.params;
  if (!VIDEO_ID.test(id)) return notFound();

  const video = await prisma.productVideo.findUnique({
    where: { id },
    select: { status: true, fileName: true, product: { select: { status: true } } },
  });
  if (!video || video.status !== "RENDERED" || video.fileName !== `${id}.mp4`) return notFound();
  if (video.product.status !== "PUBLISHED" && !(await isAdminRequest(request))) return notFound();

  const file = videoPath(id);
  const size = await stat(file).then((s) => s.size, () => 0);
  if (!size) return notFound();

  const url = new URL(request.url);
  const range = parseRange(request.headers.get("range"), size);
  const base = {
    "Content-Type": "video/mp4",
    "Accept-Ranges": "bytes",
    "Cache-Control": video.product.status === "PUBLISHED" ? "public, max-age=3600" : "private, no-store",
    "X-Content-Type-Options": "nosniff",
    ...(url.searchParams.has("download") ? { "Content-Disposition": `attachment; filename="${id}.mp4"` } : {}),
  };
  if (range === null) return new NextResponse(null, { status: 416, headers: { ...base, "Content-Range": `bytes */${size}` } });

  const [start, end] = range ? [range.start, range.end] : [0, size - 1];
  const body = Readable.toWeb(createReadStream(file, { start, end })) as ReadableStream;
  return new NextResponse(body, {
    status: range ? 206 : 200,
    headers: { ...base, "Content-Length": String(end - start + 1), ...(range ? { "Content-Range": `bytes ${start}-${end}/${size}` } : {}) },
  });
}
