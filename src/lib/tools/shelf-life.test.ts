import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanItems, daysLeft, expiryOf, statusOf, toCsv, toIcs } from "./shelf-life.ts";

test("data de validade: abertura + PAO, fim do mês e data da embalagem", () => {
  assert.equal(expiryOf({ opened: "2026-01-15", pao: 12 }), "2027-01-15");
  assert.equal(expiryOf({ opened: "2026-01-31", pao: 1 }), "2026-02-28");
  assert.equal(expiryOf({ opened: "2027-11-30", pao: 3 }), "2028-02-29");
  assert.equal(expiryOf({ opened: "2026-01-15", pao: 12, packExpiry: "2026-06-01" }), "2026-06-01");
  assert.equal(expiryOf({ opened: "2026-01-15", pao: 6, packExpiry: "2030-01-01" }), "2026-07-15");
});

test("dias e estado", () => {
  assert.equal(daysLeft("2026-12-20", "2026-12-12"), 8);
  assert.equal(daysLeft("2026-03-30", "2026-03-28"), 2); // across a DST change
  assert.equal(statusOf(-1), "expired");
  assert.equal(statusOf(0), "soon");
  assert.equal(statusOf(30), "soon");
  assert.equal(statusOf(31), "ok");
});

test("limpa o que vem do armazenamento", () => {
  const out = cleanItems([{ id: "a", name: " Serum ", category: "skincare", opened: "2026-01-01", pao: 6 }, { name: "", opened: "2026-01-01", pao: 6 }, { name: "x", opened: "nope", pao: 6 }, { name: "y", category: "zzz", opened: "2026-01-01", pao: 12, packExpiry: "bad" }, null]);
  assert.equal(out.length, 2);
  assert.equal(out[0].name, "Serum");
  assert.equal(out[1].category, "other");
  assert.equal(out[1].packExpiry, undefined);
  assert.deepEqual(cleanItems("x"), []);
});

test("CSV escapa vírgulas, aspas e fórmulas", () => {
  const csv = toCsv([{ id: "1", name: '=HYPERLINK("x"), a', category: "makeup", opened: "2026-01-01", pao: 6 }]);
  assert.ok(csv.includes(`"'=HYPERLINK(""x""), a",makeup,2026-01-01,6,,2026-07-01`));
});

test("ICS com evento de dia inteiro e aviso 7 dias antes", () => {
  const ics = toIcs([{ id: "1", name: "Mascara; black", category: "makeup", opened: "2026-01-01", pao: 3 }], (n) => `Use by: ${n}`, new Date("2026-12-12T10:00:00Z"));
  assert.ok(ics.includes("DTSTART;VALUE=DATE:20260401"));
  assert.ok(ics.includes("DTEND;VALUE=DATE:20260402"));
  assert.ok(ics.includes("SUMMARY:Use by: Mascara\\; black"));
  assert.ok(ics.includes("TRIGGER:-P7D"));
});
