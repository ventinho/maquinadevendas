import { test } from "node:test";
import assert from "node:assert/strict";
import { howToFix } from "./fixes.ts";

test("cada erro conhecido tem a sua correção", () => {
  assert.match(howToFix("Sessão da Digistore24 fechada: entre pelo botão “Abrir o browser da VPS”."), /Abrir o browser da VPS/);
  assert.match(howToFix("O servidor de email recusou o envio: Invalid login: 535"), /SMTP_HOST/);
  assert.match(howToFix("0 Reels publicados no Instagram. Parou (Instagram): Error validating access token"), /INSTAGRAM_ACCESS_TOKEN/);
  assert.match(howToFix("Teto diário atingido (3.00 de 3.00 USD)."), /AGENTS_DAILY_BUDGET_USD/);
  assert.match(howToFix("“X” não foi publicado: retido pela revisão: promessas médicas."), /Produtos/);
  assert.match(howToFix("“X” foi enviado mas o YouTube deixou-o privado: o projeto da API ainda não passou a auditoria."), /Audit and Quota/);
  assert.match(howToFix("Parou (YouTube): O YouTube recusou a renovação do token (400)."), /YOUTUBE_REFRESH_TOKEN/);
  assert.match(howToFix("Parou (Pinterest): O Pinterest recusou o pedido (403)."), /Standard/);
  assert.match(howToFix("algo inesperado"), /Correr agora/);
});
