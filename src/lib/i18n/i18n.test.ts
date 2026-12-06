import { test } from "node:test";
import assert from "node:assert/strict";
import { alternates, localePath, splitLocale } from "./config.ts";
import { en } from "./messages/en.ts";
import { fr } from "./messages/fr.ts";
import { es } from "./messages/es.ts";
import { de } from "./messages/de.ts";
import { it as itMsgs } from "./messages/it.ts";
import { ptBr } from "./messages/pt-br.ts";

test("English stays at the root; other locales get a prefix", () => {
  assert.equal(localePath("en", "/b2b-saas"), "/b2b-saas");
  assert.equal(localePath("fr", "/"), "/fr");
  assert.equal(localePath("pt-br", "/terms"), "/pt-br/terms");
  assert.deepEqual(splitLocale("/de/b2b-saas/x"), { locale: "de", path: "/b2b-saas/x" });
  assert.deepEqual(splitLocale("/it"), { locale: "it", path: "/" });
  assert.deepEqual(splitLocale("/b2b-saas"), { locale: "en", path: "/b2b-saas" });
  assert.deepEqual(splitLocale("/en/terms"), { locale: "en", path: "/en/terms" }, "/en is not a public prefix");
});

test("hreflang lists every locale with English as x-default", () => {
  const a = alternates("es", "/terms") as { canonical: string; languages: Record<string, string> };
  assert.equal(a.canonical, "/es/terms");
  assert.equal(a.languages["pt-BR"], "/pt-br/terms");
  assert.equal(a.languages["x-default"], "/terms");
  assert.equal(Object.keys(a.languages).length, 7);
});

// Every locale must keep the English {placeholders} and <tags> string by string, or text renders broken.
test("dictionaries keep every key, placeholder and tag of the English source", () => {
  const marks = (s: string) => [...s.matchAll(/\{\w+\}|<\/?\w+>/g)].map((m) => m[0]).sort().join(" ");
  const walk = (a: unknown, b: unknown, path: string) => {
    if (typeof a === "string") {
      assert.equal(typeof b, "string", `${path} missing`);
      assert.equal(marks(b as string), marks(a), `${path} placeholders differ`);
    } else if (Array.isArray(a)) {
      assert.ok(Array.isArray(b) && b.length === a.length, `${path} list length differs`);
      a.forEach((v, i) => walk(v, (b as unknown[])[i], `${path}[${i}]`));
    } else if (a && typeof a === "object") {
      for (const k of Object.keys(a)) walk((a as never)[k], (b as never)?.[k], `${path}.${k}`);
    }
  };
  for (const [name, msgs] of Object.entries({ fr, es, de, it: itMsgs, ptBr })) walk(en, msgs, name);
});
