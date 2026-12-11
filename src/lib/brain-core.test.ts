import { test } from "node:test";
import assert from "node:assert/strict";
import { guidanceText, tidyBrief } from "./brain-core.ts";

const brief = { audience: "Dog owners", pains: ["pulling on the lead"], searchPhrases: ["puppy training plan"], objections: ["no time"], angles: ["short daily routines"], avoid: ["veterinary claims"], voice: "Plain, third person." };

test("guidance is empty without notes and says it never overrides the rules", () => {
  assert.equal(guidanceText(null, []), "");
  const g = guidanceText(brief, ["Put the price on screen."]);
  assert.match(g, /<site_guidance>[\s\S]*never overrides the rules[\s\S]*puppy training plan[\s\S]*- Put the price on screen\.[\s\S]*<\/site_guidance>$/);
});

test("tidyBrief caps list lengths", () => {
  const t = tidyBrief({ ...brief, searchPhrases: Array.from({ length: 20 }, (_, i) => `phrase ${i}`) });
  assert.equal(t.searchPhrases.length, 10);
});
