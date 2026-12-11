import { test } from "node:test";
import assert from "node:assert/strict";
import { needStatus, parseNeeds } from "./needs-core.ts";

const need = (url: string) => ({ problem: "Quotes by hand", audience: "Plumbers", niche: "b2b-saas", idea: "Quote generator", evidence: [{ url, note: "A forum thread asks for it." }] });

test("needs keep only evidence seen in search results", () => {
  const raw = `notes ${JSON.stringify({ needs: [need("https://forum.test/t/1"), need("https://made-up.test/x")] })}`;
  const out = parseNeeds(raw, ["https://www.forum.test/t/1"]);
  assert.equal(out.length, 1);
  assert.equal(out[0].evidence[0].url, "https://forum.test/t/1");
});

test("only browser-only, compliant, feasible and high-scoring needs are approved", () => {
  const ok = { pain: 4, pay: 3, feasibility: 5, browserOnly: true, compliant: true, verdict: "x" };
  assert.equal(needStatus(ok), "APPROVED");
  assert.equal(needStatus({ ...ok, browserOnly: false }), "REJECTED");
  assert.equal(needStatus({ ...ok, compliant: false }), "REJECTED");
  assert.equal(needStatus({ ...ok, feasibility: 3, pain: 5 }), "REJECTED");
  assert.equal(needStatus({ ...ok, pain: 2, pay: 2 }), "REJECTED");
});
