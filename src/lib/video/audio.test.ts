import { test } from "node:test";
import assert from "node:assert/strict";
import { SAMPLE_RATE, encodeWav, musicWav, narrationLines, wavSeconds } from "./audio.ts";

test("música: WAV estéreo com a duração pedida, audível e sem clipping", () => {
  const w = musicWav(2, "v123");
  assert.equal(wavSeconds(w), Math.ceil(2 * SAMPLE_RATE) / SAMPLE_RATE);
  let peak = 0;
  for (let i = 44; i < w.length; i += 2) peak = Math.max(peak, Math.abs(w.readInt16LE(i)));
  assert.ok(peak > 20000 && peak <= 32767 * 0.91);
});

test("música: o mesmo vídeo soa igual, vídeos diferentes podem variar", () => {
  assert.ok(musicWav(1, "a").equals(musicWav(1, "a")));
});

test("wavSeconds: lê a duração e recusa o que não é WAV", () => {
  const w = encodeWav(new Float32Array(22050), new Float32Array(22050), 44100);
  assert.equal(wavSeconds(w), 0.5);
  assert.equal(wavSeconds(Buffer.from("not a wav file at all")), null);
});

test("narração: gancho, uma frase por cena e o apelo, sem símbolos", () => {
  const l = narrationLines({ hook: "Invoices in one place?", scenes: [{ line: "Sends #reminders automatically." }], cta: "Full comparison: link in bio" });
  assert.deepEqual(l, ["Invoices in one place?", "Sends reminders automatically.", "Full comparison. link in bio"]);
});
