import { spawn } from "node:child_process";
import { readFile } from "node:fs/promises";
import { wavSeconds } from "./audio";

// Narration with Piper (offline neural TTS, runs on the server's CPU: no account, no per-video cost).
// A synthetic voice reading the product facts: no person, no personal voice, in line with the anonymous model.

export const ttsConfigured = () => Boolean(process.env.PIPER_PATH?.trim() && process.env.PIPER_VOICE?.trim());

/** Writes `text` as a WAV to `outFile` and returns its length in seconds. Throws a pt-PT message on failure. */
export async function speak(text: string, outFile: string): Promise<number> {
  const bin = process.env.PIPER_PATH!.trim();
  // 0.95 = slightly brisker than the voice's default, closer to social-video pacing.
  const args = ["--model", process.env.PIPER_VOICE!.trim(), "--output_file", outFile, "--length_scale", process.env.PIPER_LENGTH_SCALE?.trim() || "0.95", "--sentence_silence", "0.15"];
  await new Promise<void>((resolve, reject) => {
    const child = spawn(/*turbopackIgnore: true*/ bin, args, { stdio: ["pipe", "ignore", "pipe"] });
    let err = "";
    child.stderr.on("data", (d) => (err = (err + d).slice(-1500)));
    const timer = setTimeout(() => child.kill("SIGKILL"), 60_000);
    child.on("error", (e: NodeJS.ErrnoException) => {
      clearTimeout(timer);
      reject(new Error(e.code === "ENOENT" ? "O Piper (voz) não está instalado no caminho PIPER_PATH." : `Não foi possível iniciar o Piper (${e.code ?? "erro"}).`));
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code === 0) return resolve();
      console.error("piper falhou:", err);
      reject(new Error("A síntese de voz (Piper) falhou. Confirme PIPER_VOICE (ficheiro .onnx com o .onnx.json ao lado)."));
    });
    child.stdin.end(text.replace(/\s+/g, " ").trim() + "\n");
  });
  const sec = wavSeconds(await readFile(outFile));
  if (!sec) throw new Error("A síntese de voz (Piper) devolveu um ficheiro de áudio vazio.");
  return sec;
}
