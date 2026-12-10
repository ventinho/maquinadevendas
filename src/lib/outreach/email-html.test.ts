import { test } from "node:test";
import assert from "node:assert/strict";
import { composeEmailHtml } from "./email-html.ts";

const input = {
  subject: "Invoicing <fast>",
  body: "Hello team,\n\nSee https://plainspecx.com/b2b-saas/x for details.",
  brand: "Plainspecx",
  site: "https://plainspecx.com",
  logoUrl: "https://plainspecx.com/icon-192.png",
  pageUrl: "https://plainspecx.com/b2b-saas/x?utm_source=outreach",
  product: { title: "Tool \"A\"", bestFor: "Small teams", priceLabel: "$19/month", imageUrl: "https://img.example.com/a.png" },
  postalAddress: "1 Street",
  unsubscribeUrl: "https://plainspecx.com/api/unsubscribe?e=a&s=b",
};

test("email HTML: logótipo, nome, links clicáveis e texto escapado", () => {
  const html = composeEmailHtml(input);
  assert.match(html, /<img src="https:\/\/plainspecx\.com\/icon-192\.png"/);
  assert.match(html, />Plainspecx</);
  assert.match(html, /href="https:\/\/plainspecx\.com\/b2b-saas\/x\?utm_source=outreach"/);
  assert.match(html, /<a href="https:\/\/plainspecx\.com\/b2b-saas\/x"/, "URL no corpo fica clicável");
  assert.match(html, /Unsubscribe/);
  assert.match(html, /Invoicing &lt;fast&gt;/);
  assert.match(html, /Tool &quot;A&quot;/);
  assert.doesNotMatch(composeEmailHtml({ ...input, body: "<script>x</script>" }), /<script>/);
});
