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

test("drops non-http links and rejects output without JSON", () => {
  assert.equal(parseReport(report([src("javascript:alert(1)")]), ["javascript:alert(1)"]).sources.length, 0);
  assert.throws(() => parseReport("no json here", []));
});

test("over-long fields, bad enums and bad sources do not fail the report", async () => {
  const { parseReport } = await import("./spy-report.ts");
  const raw = JSON.stringify({
    title: "x".repeat(300), summary: "s",
    niches: [{ name: "Pets", demand: "Media", why: "w" }],
    sources: [{ name: "A", url: "https://a.test/p", kind: "blog", niche: "pets", note: "n" }, { name: "B", url: "nope" }],
    opportunities: Array.from({ length: 9 }, (_, i) => `o${i}`),
  });
  const r = parseReport(raw, ["https://a.test/x"]);
  assert.equal(r.title.length, 120);
  assert.equal(r.niches[0].demand, "média");
  assert.equal(r.sources.length, 1);
  assert.equal(r.sources[0].kind, "outro");
  assert.equal(r.opportunities.length, 6);
});
