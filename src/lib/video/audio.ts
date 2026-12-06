// Pure audio helpers (no imports) so node:test can load them.
// The background music is synthesised here from sine waves: no samples, no third-party track, so no copyright claim on any platform.

export const SAMPLE_RATE = 44100;

/** Duration in seconds of a PCM WAV buffer (reads the fmt and data chunks), or null if it is not a WAV. */
export function wavSeconds(buf: Buffer): number | null {
  if (buf.length < 12 || buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WAVE") return null;
  let byteRate = 0;
  for (let p = 12; p + 8 <= buf.length; ) {
    const id = buf.toString("ascii", p, p + 4);
    const size = buf.readUInt32LE(p + 4);
    if (id === "fmt ") byteRate = buf.readUInt32LE(p + 16);
    // Streamed WAVs (Piper to a pipe) may carry 0 or 0xFFFFFFFF as data size: use what is actually there.
    if (id === "data") return byteRate ? Math.min(size, buf.length - p - 8) / byteRate : null;
    p += 8 + size + (size % 2);
  }
  return null;
}

/** Encodes interleaved stereo floats (-1..1) as 16-bit PCM WAV. */
export function encodeWav(left: Float32Array, right: Float32Array, rate = SAMPLE_RATE): Buffer {
  const n = left.length;
  const buf = Buffer.alloc(44 + n * 4);
  buf.write("RIFF", 0, "ascii");
  buf.writeUInt32LE(36 + n * 4, 4);
  buf.write("WAVEfmt ", 8, "ascii");
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(rate, 24);
  buf.writeUInt32LE(rate * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36, "ascii");
  buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, left[i])) * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, right[i])) * 32767), 46 + i * 4);
  }
  return buf;
}

const midiHz = (m: number) => 440 * 2 ** ((m - 69) / 12);

// Calm major-key loops (MIDI chord tones, root first). One chord per bar.
const PROGRESSIONS = [
  [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 67]], // Cmaj7 Am7 Fmaj7 G
  [[60, 64, 67, 72], [55, 59, 62, 67], [57, 60, 64, 69], [53, 57, 60, 65]], // C G Am F
  [[62, 65, 69, 72], [55, 59, 62, 65], [60, 64, 67, 71], [57, 60, 64, 67]], // Dm7 G7 Cmaj7 Am7
];

/** Small deterministic hash so each video gets its own key and progression, and re-renders sound the same. */
function hash(s: string): number {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

/**
 * Light background bed: soft pad, plucked arpeggio and a quiet bass at 84 BPM, faded in and out.
 * Peak-normalised to 0.9; the mixer sets the final level under the voice.
 */
export function musicWav(seconds: number, seed: string, rate = SAMPLE_RATE): Buffer {
  const h = hash(seed);
  const prog = PROGRESSIONS[h % PROGRESSIONS.length];
  const transpose = [0, 2, -3, 5, -1][(h >>> 8) % 5];
  const n = Math.ceil(seconds * rate);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const beat = 60 / 84;
  const bar = beat * 4;
  const step = beat / 2; // eighth-note arpeggio

  const add = (start: number, dur: number, hz: number, amp: number, pan: number, voice: (t: number) => number, env: (t: number) => number) => {
    const s0 = Math.max(0, Math.floor(start * rate));
    const s1 = Math.min(n, Math.floor((start + dur) * rate));
    const gl = amp * Math.cos((pan + 1) * Math.PI / 4);
    const gr = amp * Math.sin((pan + 1) * Math.PI / 4);
    for (let i = s0; i < s1; i++) {
      const t = i / rate - start;
      const v = voice(2 * Math.PI * hz * t) * env(t);
      L[i] += v * gl;
      R[i] += v * gr;
    }
  };

  for (let b = 0; b * bar < seconds; b++) {
    const chord = prog[b % prog.length].map((m) => m + transpose);
    const t0 = b * bar;
    // Pad: two slightly detuned sines per note, slow attack, overlapping release.
    for (const m of chord) {
      const padEnv = (t: number) => Math.min(1, t / 0.8) * Math.min(1, Math.max(0, (bar + 0.6 - t) / 0.9));
      add(t0, bar + 0.6, midiHz(m) * 1.0015, 0.05, -0.3, Math.sin, padEnv);
      add(t0, bar + 0.6, midiHz(m) * 0.9985, 0.05, 0.3, Math.sin, padEnv);
    }
    // Bass: root two octaves down, gentle swell.
    add(t0, bar, midiHz(chord[0] - 24), 0.16, 0, Math.sin, (t) => Math.min(1, t / 0.15) * Math.exp(-t * 0.6));
    // Arpeggio one octave up, alternating left/right, plucked envelope; mellow (sine + soft 2nd harmonic).
    const pattern = [0, 1, 2, 3, 2, 1, 2, 3];
    pattern.forEach((k, j) => {
      add(t0 + j * step, 1.2, midiHz(chord[k] + 12), 0.075, j % 2 ? 0.45 : -0.45, (x) => Math.sin(x) + 0.25 * Math.sin(2 * x), (t) =>
        Math.min(1, t / 0.008) * Math.exp(-t * 4.5),
      );
    });
  }

  // Fade in 0.8 s, fade out 1.5 s, then peak-normalise.
  let peak = 0;
  for (let i = 0; i < n; i++) {
    const t = i / rate;
    const g = Math.min(1, t / 0.8, Math.max(0, (seconds - t) / 1.5));
    L[i] *= g;
    R[i] *= g;
    peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  }
  if (peak > 0) {
    const k = 0.9 / peak;
    for (let i = 0; i < n; i++) {
      L[i] *= k;
      R[i] *= k;
    }
  }
  return encodeWav(L, R, rate);
}

/** What the voice reads on each frame: hook, one line per scene, then the call to action. */
export function narrationLines(script: { hook: string; scenes: { line: string }[]; cta: string }): string[] {
  // "link in bio" reads naturally; strip symbols the voice would spell out.
  const clean = (s: string) => s.replace(/[#*_~|]/g, " ").replace(/\s*[:–—]\s*/g, ". ").replace(/\s+/g, " ").trim();
  return [script.hook, ...script.scenes.map((s) => s.line), script.cta].map(clean);
}
