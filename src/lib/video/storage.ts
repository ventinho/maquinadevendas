import path from "node:path";
import { VIDEO_ID } from "./plan";

/** Docker sets VIDEO_DIR=/app/data/videos (a volume); local dev falls back to ./.data/videos. */
export const videoDir = () => process.env.VIDEO_DIR || path.join(process.cwd(), ".data", "videos");

/** The only way to build a path: the id is validated, never user text. */
export function videoPath(id: string): string {
  if (!VIDEO_ID.test(id)) throw new Error("Identificador de vídeo inválido.");
  return path.join(videoDir(), `${id}.mp4`);
}
