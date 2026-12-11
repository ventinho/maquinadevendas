import { test } from "node:test";
import assert from "node:assert/strict";
import { parseReport } from "./spy-report.ts";

const report = (sources: unknown[]) =>
  `Here it is:\n${JSON.stringify({ title: "Animais", summary: "Resumo.", niches: [{ name: "Treino de cães", demand: "alta", why: "Procura estável.", networks: ["ClickBank"] }], sources, opportunities: ["Mais cursos de treino."] })}`;
const src = (url: string) => ({ name: "Site", url, kind: "site", niche: "Animais", networks: ["ClickBank"], products: ["Curso"], note: "Usa hop.clickbank.net." });

test("keeps only sources whose host appeared in the search results", () => {
  const d = parseReport(report([src("https://www.dogsite.com/review"), src("https://invented.example/x")]), ["https://dogsite.com/"]);
  assert.deepEqual(d.sources.map((s) => s.url), ["https://www.dogsite.com/review"]);
});

test("rejects non-http links and output without JSON", () => {
  assert.throws(() => parseReport(report([src("javascript:alert(1)")]), []));
  assert.throws(() => parseReport("no json here", []));
});
