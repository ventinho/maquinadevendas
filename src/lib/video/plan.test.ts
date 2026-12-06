import { test } from "node:test";
import assert from "node:assert/strict";
import { ffmpegArgs, fitDurations, frameDurations, parseRange, totalSeconds, voiceStarts, xfadeOffsets, VIDEO_ID } from "./plan.ts";

test("duração: 4 cenas dão 7 frames e cerca de 18,9 s", () => {
  const d = frameDurations(4);
  assert.equal(d.length, 6);
  assert.deepEqual(xfadeOffsets(d), [3, 6, 9, 12, 15]);
  assert.equal(totalSeconds(d), 18.9);
});

test("6 cenas ficam abaixo de 25 s", () => {
  assert.ok(totalSeconds(frameDurations(6)) < 25);
});

test("Range: intervalo, aberto, sufixo e inválido", () => {
  assert.deepEqual(parseRange("bytes=0-99", 1000), { start: 0, end: 99 });
  assert.deepEqual(parseRange("bytes=500-", 1000), { start: 500, end: 999 });
  assert.deepEqual(parseRange("bytes=-100", 1000), { start: 900, end: 999 });
  assert.deepEqual(parseRange("bytes=0-5000", 1000), { start: 0, end: 999 });
  assert.equal(parseRange("bytes=1000-", 1000), null);
  assert.equal(parseRange("bytes=9-3", 1000), null);
  assert.equal(parseRange(null, 1000), undefined);
  assert.equal(parseRange("items=1-2", 1000), undefined);
});

test("id de vídeo só aceita minúsculas e dígitos", () => {
  assert.ok(VIDEO_ID.test("vabc123def456abc789"));
  assert.ok(!VIDEO_ID.test("../etc/passwd"));
  assert.ok(!VIDEO_ID.test("ABCDEFGHIJK"));
});

test("ffmpegArgs: um xfade por junção, o último é fade, saída 1080x1920 yuv420p", () => {
  const d = frameDurations(4);
  const a = ffmpegArgs(d.map((_, i) => `f${i}.png`), d, "out.mp4");
  const g = a[a.indexOf("-filter_complex") + 1];
  assert.equal((g.match(/xfade=/g) ?? []).length, d.length - 1);
  assert.ok(g.includes("transition=fade:duration=0.4:offset=15"));
  assert.ok(g.includes("transition=smoothleft"));
  assert.ok(a.includes("yuv420p") && g.includes("s=1080x1920") && a.at(-1) === "out.mp4");
});

test("narração: cada frame estica até caber a frase; a voz entra 0,3 s depois do início do frame", () => {
  const d = fitDurations([3, 3, 3.5], [1.2, 4, null]);
  assert.deepEqual(d, [3, 4.65, 3.5]);
  assert.deepEqual(voiceStarts(d), [0.3, 3.3, 7.95]);
});

test("ffmpegArgs com voz e música: atrasa cada frase, baixa a música sob a voz", () => {
  const d = frameDurations(4);
  const a = ffmpegArgs(d.map((_, i) => `f${i}.png`), d, "out.mp4", { music: "m.wav", voices: [{ file: "n0.wav", at: 0.3 }, { file: "n1.wav", at: 3.3 }] });
  const g = a[a.indexOf("-filter_complex") + 1];
  assert.ok(g.includes("adelay=300:all=1") && g.includes("adelay=3300:all=1"));
  assert.ok(g.includes("sidechaincompress") && a.includes("[aout]") && !a.join(" ").includes("anullsrc"));
});
