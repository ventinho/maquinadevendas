// Pure helpers (no imports) so node:test can load them.

export const VIDEO = { width: 1080, height: 1920, fps: 30, fade: 0.4 } as const;
/** Instagram feed carousel, 4:5. */
export const CAROUSEL = { width: 1080, height: 1350, maxSlides: 10 } as const;

export const HOOK_SEC = 3;
export const SCENE_SEC = 3;
export const CTA_SEC = 3.5;

/** Seconds each frame stays on screen: hook, one per scene, closing card. */
export function frameDurations(sceneCount: number): number[] {
  return [HOOK_SEC, ...Array.from({ length: sceneCount }, () => SCENE_SEC), CTA_SEC];
}

/** Voice starts this long after its frame begins (the first frame) or after the transition into it. */
export const VOICE_LEAD = 0.3;
const VOICE_TAIL = 0.35;

/** Stretches each frame so its narration fits (lead + speech + breath); frames without speech keep their base length. */
export function fitDurations(base: number[], speechSec: (number | null)[]): number[] {
  return base.map((d, i) => {
    const s = speechSec[i];
    return s ? Number(Math.max(d, VOICE_LEAD + s + VOICE_TAIL).toFixed(3)) : d;
  });
}

/** When each frame's narration starts: frame i begins at the sum of the slots before it. */
export function voiceStarts(durations: number[]): number[] {
  let acc = 0;
  return durations.map((d) => {
    const at = Number((acc + VOICE_LEAD).toFixed(3));
    acc += d;
    return at;
  });
}

export type AudioPlan = { music?: string; voices?: { file: string; at: number }[] };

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
export function ffmpegArgs(files: string[], durations: number[], out: string, audio: AudioPlan = {}): string[] {
  const { fps, fade, width, height } = VIDEO;
  const args = ["-y", "-hide_banner", "-loglevel", "error"];
  for (const f of files) args.push("-i", f);
  const voices = audio.voices ?? [];
  let next = files.length;
  const musicIn = audio.music ? next++ : -1;
  if (audio.music) args.push("-i", audio.music);
  const voiceIn = voices.map((v) => (args.push("-i", v.file), next++));
  const silentIn = !audio.music && !voices.length ? next++ : -1;
  if (silentIn >= 0) args.push("-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo");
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
  // Audio: each narration line delayed to its frame, music kept low and ducked further while the voice speaks.
  const fmt = "aresample=44100,aformat=sample_fmts=fltp:channel_layouts=stereo";
  let aout = `${silentIn}:a`;
  if (voices.length) {
    voices.forEach((v, k) => parts.push(`[${voiceIn[k]}:a]${fmt},adelay=${Math.round(v.at * 1000)}:all=1[n${k}]`));
    const ins = voices.map((_, k) => `[n${k}]`).join("");
    parts.push(voices.length > 1 ? `${ins}amix=inputs=${voices.length}:normalize=0:duration=longest,volume=1.6[vox]` : `${ins}volume=1.6[vox]`);
  }
  if (audio.music && voices.length) {
    parts.push(`[${musicIn}:a]${fmt},volume=0.32[mus]`, `[vox]asplit=2[vk][vm]`);
    parts.push(`[mus][vk]sidechaincompress=threshold=0.03:ratio=5:attack=30:release=500[duck]`);
    parts.push(`[duck][vm]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[aout]`);
    aout = "[aout]";
  } else if (audio.music) {
    parts.push(`[${musicIn}:a]${fmt},volume=0.45[aout]`);
    aout = "[aout]";
  } else if (voices.length) {
    parts.push(`[vox]alimiter=limit=0.95[aout]`);
    aout = "[aout]";
  }
  args.push(
    "-filter_complex", parts.join(";"),
    "-map", "[vout]", "-map", aout,
    "-t", String(totalSeconds(durations)),
    "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-r", String(fps),
    "-c:a", "aac", "-b:a", "128k",
    "-movflags", "+faststart",
    out,
  );
  return args;
}
