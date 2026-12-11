import { test } from "node:test";
import assert from "node:assert/strict";
import { companyKey, composeEmail, contactLinks, copyProblems, corporateSignal, domainOf, extractEmails, htmlToText, isRoleEmail, pickRoleEmail } from "./parse.ts";

test("domínio: sem www, só http(s)", () => {
  assert.equal(domainOf("https://www.Acme.co.uk/about"), "acme.co.uk");
  assert.equal(domainOf("acme.com"), "acme.com");
  assert.equal(domainOf("ftp://acme.com"), null);
  assert.equal(domainOf("not a url"), null);
});

test("texto: sem scripts nem tags, entidades decodificadas", () => {
  assert.equal(htmlToText("<p>Tom &amp; Co</p><script>alert(1)</script><b>Ltd&#46;</b>"), "Tom & Co Ltd.");
});

test("emails: mailto e texto; só endereços de função no domínio da empresa", () => {
  const html = `<a href="mailto:Info@acme.co.uk?subject=hi">x</a> Write to jane.smith@acme.co.uk or sales@acme.co.uk, not hello@gmail.com <img src="logo@2x.png">`;
  const all = extractEmails(html);
  assert.ok(all.includes("info@acme.co.uk") && all.includes("jane.smith@acme.co.uk"));
  assert.ok(!all.some((e) => e.endsWith(".png")));
  assert.equal(pickRoleEmail(all, "acme.co.uk"), "sales@acme.co.uk");
  assert.equal(pickRoleEmail(["jane@acme.co.uk", "hello@gmail.com"], "acme.co.uk"), null);
  assert.ok(isRoleEmail("info@x.com") && !isRoleEmail("jane@x.com"));
  assert.ok(isRoleEmail("bookings@x.com") && isRoleEmail("contact-us@x.com") && isRoleEmail("info.uk@x.com") && isRoleEmail("sales-2@x.com"));
  assert.ok(!isRoleEmail("info.jane@x.com") && !isRoleEmail("hello_london@x.com") && !isRoleEmail("jane.smith@x.com") && !isRoleEmail("j.smith@x.com") && !isRoleEmail("info.jane.smith.marketing.team@x.com"));
  assert.equal(pickRoleEmail(["support@acme.co.uk", "sales.uk@acme.co.uk"], "acme.co.uk"), "sales.uk@acme.co.uk");
});

test("sinal de sociedade (PECR): Ltd, LLP, número de empresa", () => {
  assert.ok(corporateSignal("Acme Widgets Ltd. Registered in England No. 123"));
  assert.ok(corporateSignal("Company number 01234567"));
  assert.ok(!corporateSignal("Jane's bakery, family run since 1990"));
});

test("regras do texto: primeira pessoa, links, exagero, tamanho", () => {
  const ok = "Hello team at Acme. The Acme website lists twelve open roles and a manual application form. Plainspecx has a side-by-side comparison of Pinpoint against other applicant tracking tools, covering price, integrations and setup time. Teams hiring at that pace often use one. Would a link to the comparison be useful?";
  assert.deepEqual(copyProblems("hiring tools compared", ok), []);
  assert.ok(copyProblems("x", ok.replace("Plainspecx has", "We have")).includes("primeira pessoa"));
  assert.ok(copyProblems("x", ok + " See https://x.io").includes("contém links"));
  assert.ok(copyProblems("x", "Too short.").includes("tamanho do texto"));
});

test("email final: link, identidade, morada, aviso de afiliado e opt-out", () => {
  const t = composeEmail({ body: "Body.", brand: "Plainspecx", site: "https://p.io", pageUrl: "https://p.io/b2b-saas/x", postalAddress: "1 Main St", unsubscribeUrl: "https://p.io/api/unsubscribe?e=a" });
  for (const part of ["https://p.io/b2b-saas/x", "1 Main St", "commission", "To stop receiving these emails: https://p.io/api/unsubscribe?e=a"]) assert.ok(t.includes(part), part);
});

test("tempo linear em HTML hostil (sem ReDoS)", () => {
  const t0 = Date.now();
  for (const evil of ["<".repeat(300_000), "a".repeat(300_000), "<!--".repeat(70_000), "<script>".repeat(35_000), "mailto:".repeat(40_000)]) {
    htmlToText(evil);
    extractEmails(evil);
  }
  assert.ok(Date.now() - t0 < 3000, `demorou ${Date.now() - t0} ms`);
});

test("blocos fechados removidos, texto à volta mantido; email da OSM validado", () => {
  assert.equal(htmlToText("a<style>x{}</style>b<!-- c -->d<SCRIPT src=x></SCRIPT>e"), "a b d e");
  assert.equal(pickRoleEmail(["info@evil.com,x.acme.co.uk"], "acme.co.uk"), null);
  assert.equal(pickRoleEmail(["info@co.uk"], "acme.co.uk"), null);
  assert.equal(pickRoleEmail(["info@mail.acme.co.uk"], "acme.co.uk"), "info@mail.acme.co.uk");
});

test("nome da empresa: sem sufixos nem pontuação", () => {
  assert.equal(companyKey("Wilkinson & Co. Ltd"), "wilkinson and");
  assert.equal(companyKey("ACME LIMITED"), companyKey("Acme Ltd."));
});

test("links de contacto: só do próprio site, no máximo 3", () => {
  const html = `<a href="/contact-us">Contact</a><a href="https://other.com/contact">x</a><a href="/about">About us</a><a href="/blog">Blog</a><a class="n" href="https://www.acme.com/get-in-touch#f">Talk</a>`;
  assert.deepEqual(contactLinks(html, "https://acme.com/"), ["https://acme.com/contact-us", "https://acme.com/about", "https://www.acme.com/get-in-touch"]);
});

test("mercados: sinal de sociedade e primeira pessoa por país", async () => {
  const { marketOf } = await import("./markets.ts");
  const br = marketOf("São Paulo, Brazil")!;
  assert.ok(corporateSignal("Acme Serviços Ltda — CNPJ 12.345.678/0001-90", br.corporate));
  assert.ok(!corporateSignal("Consultoria da Ana", br.corporate));
  assert.ok(corporateSignal("Acme Inc. All rights reserved", marketOf("Austin, United States")!.corporate));
  assert.ok(corporateSignal("Atelier Dupont SARL au capital de 10 000 €", marketOf("Paris, France")!.corporate));
  assert.ok(!corporateSignal("Elle a sa boutique", marketOf("Paris, France")!.corporate));
  assert.equal(marketOf("Berlin, Germany"), null);
  assert.equal(marketOf("Lisbon, Portugal")!.locale, "pt-br");
  const pt = "A Plainspecx tem uma comparação lado a lado de ferramentas de faturação para pequenas equipas. ".repeat(4);
  assert.deepEqual(copyProblems("faturação comparada", pt, br.firstPerson), []);
  assert.ok(copyProblems("x", pt + " Nós achamos útil.", br.firstPerson).includes("primeira pessoa"));
  assert.ok(copyProblems("x", pt + " Nosso site.", br.firstPerson).includes("primeira pessoa"));
});

test("OpenStreetMap: linha OPL vira empresa", async () => {
  const { businessOf, parseOpl } = await import("./opl.ts");
  const line = "n42 v3 dV c1 t2026-01-01T00:00:00Z i1 uX Tname=Acme%20%Ltd,office=company,website=https://www.acme.co.uk/,addr:city=Leeds,email=Info@acme.co.uk x-1.5 y53.8";
  assert.deepEqual(parseOpl("w7 v1 Tname=A%2c%B")?.tags, { name: "A,B" });
  assert.deepEqual(businessOf(line, domainOf), { ref: "node/42", name: "Acme Ltd", website: "https://www.acme.co.uk/", domain: "acme.co.uk", email: "info@acme.co.uk", city: "Leeds", category: "company" });
  assert.equal(businessOf("n1 v1 Toffice=x,website=https://a.com", domainOf), null);
  assert.equal(businessOf("garbage", domainOf), null);
});

test("prospeção: emails de função locais e entidades públicas de fora", async () => {
  const { pickRoleEmail, PUBLIC_DOMAIN } = await import("./parse.ts");
  assert.equal(pickRoleEmail(["joao@loja.pt", "geral@loja.pt"], "loja.pt"), "geral@loja.pt");
  assert.equal(pickRoleEmail(["contato@empresa.com.br"], "empresa.com.br"), "contato@empresa.com.br");
  assert.equal(pickRoleEmail(["kontakt@firma.se", "info@firma.se"], "firma.se"), "info@firma.se");
  const pub = new RegExp(PUBLIC_DOMAIN);
  for (const d of ["esportes.sp.gov.br", "mpmg.mp.br", "oabiuna.org.br", "unimed.coop.br", "igamaot.gov.pt", "gov.uk", "cam.ac.uk", "x.gouv.fr"]) assert.ok(pub.test(d), d);
  for (const d of ["judomadeira.com", "govinda.pt", "sabesp.com.br", "peeco.co.uk", "edufit.ie"]) assert.ok(!pub.test(d), d);
});

test("the United States get 2 of every 3 rounds once they have businesses", async () => {
  const { countryForTurn } = await import("./markets.ts");
  const ready = ["united kingdom", "united states", "ireland"];
  const turns = [0, 1, 2, 3, 4, 5].map((t) => countryForTurn(ready, t));
  assert.deepEqual(turns, ["united states", "united states", "united kingdom", "united states", "united states", "ireland"]);
  assert.deepEqual([0, 1, 2].map((t) => countryForTurn(["portugal", "sweden"], t)), ["portugal", "sweden", "portugal"]);
  assert.equal(countryForTurn([], 0), null);
});
