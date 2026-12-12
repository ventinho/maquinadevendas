import test from "node:test";
import assert from "node:assert/strict";
import { faqProblems } from "./faq-core.ts";

const a = "This answer has more than eight words in it, which is enough.";

test("a title cut at an em dash or a bar still counts as named", () => {
  const items = [1, 2, 3].map((n) => ({ q: `What does English Speak include ${n}?`, a }));
  assert.deepEqual(faqProblems(items, "English Speak — One English Level | 15 Complete Lessons"), []);
});

test("US the country is not first person, but us is", () => {
  const items = [1, 2, 3].map((n) => ({ q: `Is Toolkit sold in the US ${n}?`, a }));
  assert.deepEqual(faqProblems(items, "Toolkit"), []);
  items[0].a = "Toolkit lets us send reminders to every client before visits.";
  assert.ok(faqProblems(items, "Toolkit").includes("primeira ou segunda pessoa"));
});
