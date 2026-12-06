// Pure helpers (no imports) so node:test can load them.

export const VIDEO = { width: 1080, height: 1920, fps: 30, fade: 0.4 } as const;

export const HOOK_SEC = 3;
export const SCENE_SEC = 3;
export const CTA_SEC = 3.5;

/** Seconds each frame stays on screen: hook, one per scene, closing card. */
export function frameDurations(sceneCount: number): number[] {
  return [HOOK_SEC, ...Array.from({ length: sceneCount }, () => SCENE_SEC), CTA_SEC];
}

/**
 * Every clip is rendered `fade` seconds longer than its slot so the crossfade eats only the overlap.
 * Join k (between the running result and clip k+1) starts at the sum of the first k+1 slots.
 */
export function xfadeOffsets(durations: number[]): number[] {
  const out: number[] = [];
  let acc = 0;
  for (let i = 0; i < durations.length - 1; i++) {
    acc += durations[i];
    out.push(Number(acc.toFixed(3)));
  }
  return out;
}

export const totalSeconds = (durations: number[], fade: number = VIDEO.fade) =>
  Number((durations.reduce((a, b) => a + b, 0) + fade).toFixed(3));

/** Parses a single `Range: bytes=a-b` header. null = not satisfiable; undefined = no/ignored header. */
export function parseRange(header: string | null, size: number): { start: number; end: number } | null | undefined {
  if (!header) return undefined;
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!m || (m[1] === "" && m[2] === "")) return undefined;
  let start: number;
  let end: number;
  if (m[1] === "") {
    const n = Number(m[2]);
    if (n === 0) return null;
    start = Math.max(0, size - n);
    end = size - 1;
  } else {
    start = Number(m[1]);
    end = m[2] === "" ? size - 1 : Math.min(Number(m[2]), size - 1);
  }
  return start >= size || start > end ? null : { start, end };
}

export const VIDEO_ID = /^[a-z0-9]{10,40}$/;

/** Transition into clip k+1: a push between scenes (backgrounds alternate), a plain fade into the closing card. */
export const transitionAt = (k: number, joins: number) => (k === joins - 1 ? "fade" : "smoothleft");

/** Full ffmpeg argv: each still gets a slow zoom (upscaled first so it does not shimmer), then clips are joined with xfade. */
export function ffmpegArgs(files: string[], durations: number[], out: string): string[] {
  const { fps, fade, width, height } = VIDEO;
  const args = ["-y", "-hide_banner", "-loglevel", "error"];
  for (const f of files) args.push("-i", f);
  args.push("-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo");
  const parts = files.map((_, i) => {
    const frames = Math.round((durations[i] + fade) * fps);
    return `[${i}:v]scale=${width * 2}:${height * 2},zoompan=z='1+0.06*on/${frames}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=${width}x${height}:fps=${fps},setsar=1[v${i}]`;
  });
  const offsets = xfadeOffsets(durations);
  let last = "v0";
  offsets.forEach((off, k) => {
    const o = k === offsets.length - 1 ? "vout" : `x${k}`;
    parts.push(`[${last}][v${k + 1}]xfade=transition=${transitionAt(k, offsets.length)}:duration=${fade}:offset=${off}[${o}]`);
    last = o;
  });
  args.push(
    "-filter_complex", parts.join(";"),
    "-map", "[vout]", "-map", `${files.length}:a`,
    "-t", String(totalSeconds(durations)),
    "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-r", String(fps),
    "-c:a", "aac", "-b:a", "96k", "-shortest",
    "-movflags", "+faststart",
    out,
  );
  return args;
}
