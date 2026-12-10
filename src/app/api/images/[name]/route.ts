import { readFile } from "node:fs/promises";
import { NextResponse } from "next/server";
import { IMAGE_NAME, imagePath } from "@/lib/image-store";

const TYPE: Record<string, string> = { png: "image/png", jpg: "image/jpeg", webp: "image/webp", gif: "image/gif" };

// Public: product photos copied from vendor pages. Names are content hashes, so they never change.
export async function GET(_request: Request, ctx: { params: Promise<{ name: string }> }) {
  const { name } = await ctx.params;
  if (!IMAGE_NAME.test(name)) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const bytes = await readFile(imagePath(name)).catch(() => null);
  if (!bytes) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return new NextResponse(new Uint8Array(bytes), {
    headers: { "Content-Type": TYPE[name.split(".")[1]], "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
  });
}
