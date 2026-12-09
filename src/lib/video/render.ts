import { spawn } from "node:child_process";
import { mkdir, mkdtemp, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { ImageResponse } from "next/og";
import type { ReactElement } from "react";
import { BRAND } from "@/lib/site";
import { CtaFrame, HookFrame, SAFE, SceneFrame } from "./frames";
import { CAROUSEL, VIDEO, ffmpegArgs, fitDurations, frameDurations, totalSeconds, voiceStarts } from "./plan";
import { musicWav, narrationLines } from "./audio";
import { speak, ttsConfigured } from "./tts";
import { fetchImageDataUri } from "./safe-fetch";
import { slidePath, videoDir, videoPath } from "./storage";
import type { VideoScript } from "./script";

async function loadFonts() {
  // Satori only ships one weight; DejaVu comes from the Docker image (font-dejavu). Without it the default font is used.
  const dir = process.env.VIDEO_FONT_DIR || "/usr/share/fonts/truetype/dejavu";
  try {
    return [
      { name: "Sans", data: await readFile(path.join(dir, "DejaVuSans.ttf")), weight: 400 as const, style: "normal" as const },
      { name: "Sans", data: await readFile(path.join(dir, "DejaVuSans-Bold.ttf")), weight: 700 as const, style: "normal" as const },
    ];
  } catch {
    return undefined;
  }
}

// Satori draws only PNG/JPEG/GIF. WebP (checked by magic bytes, never auto-probed) is decoded by ffmpeg into a PNG
// that fits 1080x1920; anything else is dropped and the frame uses the lettered tile.
const MAX_PNG_BYTES = 10 * 1024 * 1024;
function toDrawable(uri: string | undefined): Promise<string | undefined> {
  if (!uri || /^data:image\/(png|jpe?g|gif);/.test(uri)) return Promise.resolve(uri);
  const bytes = Buffer.from(uri.slice(uri.indexOf(",") + 1), "base64");
  const isWebp = bytes.subarray(0, 4).toString("latin1") === "RIFF" && bytes.subarray(8, 12).toString("latin1") === "WEBP";
  if (!isWebp) return Promise.resolve(undefined);
  return new Promise((resolve) => {
    const child = spawn(
      /*turbopackIgnore: true*/ ffmpegBin(),
      ["-v", "error", "-protocol_whitelist", "pipe", "-f", "webp_pipe", "-i", "pipe:0", "-frames:v", "1",
        "-vf", "scale=w='min(1080,iw)':h='min(1920,ih)':force_original_aspect_ratio=decrease", "-f", "image2pipe", "-c:v", "png", "pipe:1"],
      { stdio: ["pipe", "pipe", "ignore"] },
    );
    const out: Buffer[] = [];
    let size = 0;
    const timer = setTimeout(() => child.kill("SIGKILL"), 20_000);
    child.stdout.on("data", (d: Buffer) => {
      size += d.length;
      if (size > MAX_PNG_BYTES) child.kill("SIGKILL");
      else out.push(d);
    });
    child.on("error", () => { clearTimeout(timer); resolve(undefined); });
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve(code === 0 && size <= MAX_PNG_BYTES && out.length ? `data:image/png;base64,${Buffer.concat(out).toString("base64")}` : undefined);
    });
    child.stdin.on("error", () => {});
    child.stdin.end(bytes);
  });
}

async function png(el: ReactElement, fonts: Awaited<ReturnType<typeof loadFonts>>): Promise<Buffer> {
  const res = new ImageResponse(el, { width: VIDEO.width, height: VIDEO.height, fonts });
  return Buffer.from(await res.arrayBuffer());
}

function ffmpegBin() {
  return process.env.FFMPEG_PATH || "ffmpeg";
}

function run(args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    // ffmpeg is a system binary (FFMPEG_PATH or PATH), not a project file: keep it out of output tracing.
    const child = spawn(/*turbopackIgnore: true*/ ffmpegBin(), args, { stdio: ["ignore", "ignore", "pipe"] });
    let err = "";
    child.stderr.on("data", (d) => (err = (err + d).slice(-2000)));
    const timer = setTimeout(() => child.kill("SIGKILL"), 240_000);
    child.on("error", (e: NodeJS.ErrnoException) => {
      clearTimeout(timer);
      reject(
        new Error(
          e.code === "ENOENT"
            ? "O ffmpeg não está instalado neste servidor. Use a imagem Docker (já inclui o ffmpeg) ou defina FFMPEG_PATH."
            : `Não foi possível iniciar o ffmpeg (${e.code ?? "erro"}).`,
        ),
      );
    });
    child.on("close", (code, signal) => {
      clearTimeout(timer);
      if (code === 0) return resolve();
      console.error("ffmpeg falhou:", err);
      reject(new Error(signal ? "O ffmpeg demorou demasiado e foi interrompido." : "O ffmpeg falhou a compor as imagens."));
    });
  });
}

export type RenderInput = {
  videoId: string;
  title: string;
  sectionName: string;
  imageUrl: string | null;
  /** Extra product photos, one per scene in turn. */
  gallery?: string[];
  priceLabel: string | null;
  script: VideoScript;
};

/** Draws the hook, scene and closing frames as 1080x1920 PNGs in dir; returns their paths in order. */
async function renderFrames(input: RenderInput, dir: string): Promise<string[]> {
  const { script } = input;
  const [image, fonts, shots] = await Promise.all([
    input.imageUrl ? fetchImageDataUri(input.imageUrl).then(toDrawable) : undefined,
    loadFonts(),
    Promise.all((input.gallery ?? []).map((u) => fetchImageDataUri(u).then(toDrawable))),
  ]);
  const photos = [...new Set([...shots, image].filter((u): u is string => Boolean(u)))];
  const total = script.scenes.length + 2;
  const common = (index: number) => ({ brand: BRAND, section: input.sectionName, index, total, productTitle: input.title });
  const build = (img?: string, pics: string[] = []): ReactElement[] => [
    HookFrame({ ...common(0), title: input.title, hook: script.hook, image: img, priceLabel: input.priceLabel }),
    ...script.scenes.map((s, i) => SceneFrame({ ...common(i + 1), headline: s.headline, line: s.line, step: i + 1, image: pics.length ? pics[i % pics.length] : undefined })),
    CtaFrame({ ...common(total - 1), title: input.title, cta: script.cta, price: input.priceLabel, image: img }),
  ];
  // Satori cannot draw every image (e.g. some webp): retry once without the photo, using the lettered tile.
  let pngs: Buffer[];
  try {
    pngs = await Promise.all(build(image, photos).map((el) => png(el, fonts)));
  } catch (e) {
    if (!image && !photos.length) throw e;
    pngs = await Promise.all(build().map((el) => png(el, fonts)));
  }
  const files: string[] = [];
  for (const [i, buf] of pngs.entries()) {
    const f = path.join(dir, `f${i}.png`);
    await writeFile(f, buf);
    files.push(f);
  }
  return files;
}

/** Instagram carousel: each frame cropped to 4:5 (the 1260px safe box fits inside 1350) as a JPEG, the only image type the API takes. */
async function writeCarousel(videoId: string, frames: string[]): Promise<number> {
  await mkdir(videoDir(), { recursive: true });
  const top = Math.round(SAFE.top - (CAROUSEL.height - SAFE.height) / 2);
  for (const [i, f] of frames.entries()) {
    await run(["-y", "-v", "error", "-i", f, "-vf", `crop=${CAROUSEL.width}:${CAROUSEL.height}:0:${top}`, "-q:v", "2", slidePath(videoId, i + 1)]);
  }
  return frames.length;
}

/** Carousel only, for a video made before carousels existed. */
export async function renderCarousel(input: RenderInput): Promise<number> {
  const dir = await mkdtemp(path.join(tmpdir(), "mdv-carousel-"));
  try {
    return await writeCarousel(input.videoId, await renderFrames(input, dir));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

/** Renders the script to <VIDEO_DIR>/<id>.mp4 (1080x1920, H.264, 30 fps, AAC: narration when Piper is set up + generated music) plus the carousel JPEGs. Temp files are always removed. */
export async function renderVideo(input: RenderInput): Promise<{ fileName: string; durationSec: number; voice: boolean; slides: number | null }> {
  const { script } = input;
  const dir = await mkdtemp(path.join(tmpdir(), "mdv-video-"));
  try {
    const files = await renderFrames(input, dir);
    // The carousel is a bonus: if it fails the video still ships and the admin can retry it.
    const slides = await writeCarousel(input.videoId, files).catch((e) => {
      console.error("video: carrossel falhou", e);
      return null;
    });

    // Narration first: each frame is stretched to fit its line, then the music is made to the final length.
    const voice = ttsConfigured();
    const lines = voice ? narrationLines(script) : [];
    const speech: number[] = [];
    for (const [i, text] of lines.entries()) speech.push(await speak(text, path.join(dir, `n${i}.wav`)));
    const durations = fitDurations(frameDurations(script.scenes.length), speech);
    const duration = totalSeconds(durations);
    const music = path.join(dir, "music.wav");
    await writeFile(music, musicWav(duration, input.videoId));
    const starts = voiceStarts(durations);
    const voices = lines.map((_, i) => ({ file: path.join(dir, `n${i}.wav`), at: starts[i] }));
    const tmpOut = path.join(dir, "out.mp4");
    await run(ffmpegArgs(files, durations, tmpOut, { music, voices }));

    await mkdir(videoDir(), { recursive: true });
    const dest = videoPath(input.videoId);
    await rename(tmpOut, dest).catch(async () => {
      // tmp and the video volume can be different filesystems
      await writeFile(dest, await readFile(tmpOut));
    });
    if ((await stat(dest)).size === 0) throw new Error("O ficheiro de vídeo ficou vazio.");
    return { fileName: `${input.videoId}.mp4`, durationSec: duration, voice, slides };
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}
