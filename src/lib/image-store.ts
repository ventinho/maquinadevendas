import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { videoDir } from "@/lib/video/storage";
import { fetchImageDataUri } from "@/lib/video/safe-fetch";

const EXT: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/jpg": "jpg", "image/webp": "webp", "image/gif": "gif" };
export const IMAGE_NAME = /^[a-f0-9]{32}\.(png|jpg|webp|gif)$/;
export const imagePath = (name: string) => path.join(videoDir(), "images", name);

/** Keeps a copy of a vendor image on our volume: vendor URLs expire (Google Sites) or block hotlinking. Null if it cannot be read. */
export async function keepImage(url: string): Promise<string | null> {
  const base = process.env.PUBLIC_BASE_URL?.trim().replace(/\/+$/, "");
  if (!base || url.startsWith(`${base}/api/images/`)) return base ? url : null;
  const uri = await fetchImageDataUri(url);
  const m = uri?.match(/^data:([^;]+);base64,(.+)$/);
  const ext = m && EXT[m[1]];
  if (!m || !ext) return null;
  const bytes = Buffer.from(m[2], "base64");
  const name = `${createHash("sha256").update(bytes).digest("hex").slice(0, 32)}.${ext}`;
  await mkdir(path.dirname(imagePath(name)), { recursive: true });
  await writeFile(imagePath(name), bytes);
  return `${base}/api/images/${name}`;
}
