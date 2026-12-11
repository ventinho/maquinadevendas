// How to fix a failed agent run, in pt-PT, from its error text. Pure, so node:test can load it.

const VPS = "na VPS (/opt/maquinadevendas)";

const RULES: [RegExp, string][] = [
  [/sessão da hotmart fechada/i, "Abra “Abrir o browser da VPS” (cartão Produtos novos da Hotmart), entre em app.hotmart.com e depois carregue em “Correr agora” nesse cartão."],
  [/cadastro da hotmart incompleto/i, "Entre na Hotmart, carregue em “Completar meu cadastro”, mude o País de Residência para Portugal e preencha os dados (só você os pode escrever). Depois carregue em “Correr agora” no cartão Produtos novos da Hotmart."],
  [/caixa de pesquisa do mercado da hotmart/i, "A página do Mercado da Hotmart mudou: o explorador precisa de ser atualizado no código (src/lib/hotmart/scout.ts)."],
  [/sessão da digistore24 fechada/i, "Abra “Abrir o browser da VPS” (cartão Sessão da Digistore24), entre na Digistore24 e depois carregue em “Correr agora” nesse cartão."],
  [/browser da vps indisponível|ECONNREFUSED|getaddrinfo|9223|CDP|WebSocket/i, `O contentor do browser parou. Peça ao Claude para o reiniciar ${VPS}: docker compose … up -d browser.`],
  // YouTube first: their messages also contain words ("refresh", "token") that the generic rules below catch.
  [/youtube.*(audit|privad)|privado.*youtube/i, "O YouTube bloqueia em privado os uploads de projetos da API sem auditoria. Peça a auditoria no formulário “YouTube API Services - Audit and Quota Extension Form” (support.google.com/youtube/contact/yt_api_form) para o projeto Google Cloud desta app. Enquanto não passa, os vídeos podem ser publicados à mão no YouTube Studio (botão Descarregar MP4 em Vídeos). Depois da auditoria, carregue em “Publicar no YouTube” num vídeo: se sair público, o agente retoma."],
  [/youtube não está configurado|YOUTUBE_/i, "Faltam YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET ou YOUTUBE_REFRESH_TOKEN no .env da VPS."],
  [/youtube.*(quota|limite)/i, "Limite diário do YouTube: não é preciso fazer nada, o agente tenta outra vez na próxima execução."],
  [/youtube/i, "Verifique a autorização do YouTube: se o token foi recusado, gere um novo YOUTUBE_REFRESH_TOKEN (com o ecrã de consentimento em “Em produção”, senão expira em 7 dias) e atualize o .env da VPS."],
  [/excesso de publicações|spam_risk|rate.?limit|too many/i, "Limite diário da rede: não é preciso fazer nada, o agente tenta outra vez na próxima execução."],
  [/tiktok não está configurado|TIKTOK_/i, "Faltam TIKTOK_CLIENT_KEY, TIKTOK_CLIENT_SECRET ou TIKTOK_REFRESH_TOKEN no .env da VPS."],
  [/refresh_token|invalid_grant|access_token_invalid|scope_not_authorized/i, "A autorização do TikTok expirou: volte a autorizar a app do TikTok e atualize TIKTOK_REFRESH_TOKEN no .env da VPS."],
  [/instagram_manage_comments/i, "Na app da Meta (developers.facebook.com), gere um token novo do Instagram com a permissão instagram_manage_comments (e instagram_manage_contents, para apagar Reels), troque-o por um de longa duração e atualize INSTAGRAM_ACCESS_TOKEN no .env da VPS."],
  [/instagram|OAuthException|graph\.facebook|graph\.instagram/i, "Verifique o token do Instagram (INSTAGRAM_ACCESS_TOKEN no .env da VPS); se expirou, gere um novo token de longa duração."],
  [/limite diário de envios/i, "Limite diário de emails atingido: o envio continua amanhã. Para mais, aumente OUTREACH_MAX_DAILY_SENDS."],
  [/servidor de email|SMTP|EAUTH|ESOCKET|ETIMEDOUT|535|550|Falta configurar no \.env/i, "Verifique SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS e OUTREACH_FROM no .env da VPS; depois carregue em “Aprovar e enviar” nos emails que falharam."],
  [/teto diário/i, "Teto diário de gasto atingido: os agentes retomam amanhã (UTC). Para mais, aumente AGENTS_DAILY_BUDGET_USD no .env da VPS."],
  [/credit|crédito|billing|ANTHROPIC|401|authentication_error|overloaded|529/i, "Verifique a chave e os créditos da API da Anthropic (console.anthropic.com); se for sobrecarga, o agente tenta outra vez sozinho."],
  [/retido pela revisão/i, "Abra o produto em Produtos, corrija o texto e publique-o à mão, ou apague-o."],
  [/traduç/i, "O tradutor tenta de hora a hora. Se continuar, carregue em “Traduzir” no produto (página Agentes) ou verifique os créditos da API."],
  [/imagem/i, "Acrescente uma imagem ao produto em Produtos (ou deixe o agente Imagens em falta tentar)."],
  [/vídeo|ffmpeg|render/i, "Carregue em “Correr agora” em Vídeos em falta; se voltar a falhar, peça ao Claude para ver os registos do contentor web."],
];

export function howToFix(text: string): string {
  return RULES.find(([re]) => re.test(text))?.[1] ?? "Carregue em “Correr agora”. Se voltar a falhar, peça ao Claude para ver os registos do contentor web na VPS.";
}
