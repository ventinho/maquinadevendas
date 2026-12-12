# CLAUDE.md — Máquina de Vendas de Afiliados (PostgreSQL, Docker, Contabo, Agentes & PayPal)

## 1. Visão Geral & Modelo Operacional

Plataforma web modular em **Next.js 16 (App Router, `cacheComponents`, TypeScript strict, Tailwind CSS 4)** com **PostgreSQL** via **Prisma ORM**, empacotada em **Docker** para *deploy* numa **VPS Contabo**.

Objetivos centrais:

- **Operação 100% anónima:** zero marca pessoal, zero rosto, zero redação na primeira pessoa ("I tested", "my skin", "in my experience"). O foco é utilidade técnica, comparadores objetivos, ferramentas interativas e captura de intenção.
- **Redes sociais só com vídeos de produto sem rosto:** a única presença social permitida são vídeos curtos verticais (Instagram Reels, TikTok e YouTube Shorts) gerados pelo agente de vídeo, em inglês, sobre o que cada produto faz e as suas vantagens. Sem pessoas, sem voz pessoal, sem testemunhos, sem marca pessoal; cada legenda leva o aviso de afiliado (`#ad · Contains affiliate links`). Desde 2026-12-10, por decisão do administrador, os agentes publicam sozinhos: Reels públicos no Instagram e TikTok como privado (`SELF_ONLY`); TikTok público continua a ser só com clique no admin.
- **Quatro nichos isolados** (lista única `NICHE_VALUES` em `src/lib/product-input.ts`, textos em `src/lib/site.ts` e nos dicionários):
  - `b2b-saas`: Software B2B, IA, produtividade, alojamento, contabilidade e automação.
  - `womens-wellness`: Skincare por ingredientes, bem-estar feminino, maternidade prática, beleza e organização (nunca alegações médicas ou curativas).
  - `pets` (desde 2026-12-11): treino e comportamento de cães e gatos, guias de cuidados e cursos (nunca alegações veterinárias nem suplementos).
  - `languages` (desde 2026-12-11): apps, cursos e guias para aprender línguas (nunca prometer fluência num prazo).
  - Cada nicho tem uma tab de cursos (`business-courses`, `wellness-courses`, desde 2026-12-10); cursos que prometem rendimento ficam de fora.
- **Página inicial de vendas (`/`):** página de vendas profissional em tons de violeta (claros e escuros) com efeitos em JavaScript (montra por nicho, faixa de fotografia do Unsplash em `src/assets/` com paralaxe, filtro de ofertas por categoria, contadores, cartões com inclinação, barra de progresso, CTA fixo no telemóvel), produtos com imagem e preço que levam à página de cada produto (`/[niche]/[slug]`). Todos os números vêm da base de dados; nunca inventar avaliações, testemunhos, contagens de utilizadores, descontos ou escassez.
- **Seis línguas no site público:** inglês por omissão na raiz (sem prefixo) e `fr`, `es`, `de`, `it`, `pt-br` em `/<língua>/…` (`src/app/[lang]/`; o `proxy.ts` reescreve os caminhos sem prefixo para `/en` e redireciona `/en/…` com 308). Menu de línguas com bandeiras (`LanguageMenu`, `Flag`), dicionários em `src/lib/i18n/messages/` (o teste `i18n.test.ts` garante as mesmas chaves e marcadores), hreflang/x-default nas páginas e no `sitemap.ts`. O admin fica em pt-PT.
- **PWA (site e admin):** `src/app/manifest.ts` (site, ícone claro) e `/admin.webmanifest` (admin, ícone escuro, abre em `/admin`); ícones, `sw.js` e `offline.html` na raiz de `public/` (o proxy dá 404 a caminhos de dois segmentos desconhecidos). O service worker só serve a página offline e nunca guarda dados em cache. Em telemóvel/tablet aparece o aviso de instalação (`src/components/Pwa.tsx`): botão "Instalar" no Android/Chrome e passos do "Partilhar" no iOS; no site só depois de responder ao aviso de cookies; "Agora não" grava `install_prompt` por 30 dias.
- **SEO & legal:** `robots.ts` (bloqueia `/admin` e `/api/`), `sitemap.ts` (pedido a pedido, com produtos e tabs publicados), `metadataBase`/canónicos/Open Graph, JSON-LD `BreadcrumbList`, `ItemList`, `Product` (preço só quando o rótulo começa por um valor claro, nunca avaliações) e `Organization`/`WebSite` na página inicial; `/llms.txt` gerado da base de dados para assistentes de IA; imagem de partilha `public/og.png` na página inicial e nos nichos; `X-Robots-Tag: noindex` no admin e na API (`next.config.ts`). Páginas geradas dos dados (sem IA): "melhor X" por tab com 2+ produtos `/<nicho>/best/<tab>` (resposta direta "para quem serve cada opção", sem ranking nem vencedor), comparações `/<nicho>/compare/<a>-vs-<b>` (mesma tab, ordem alfabética, `src/lib/compare.ts`), `/<nicho>/<slug>/alternatives`, ferramentas grátis `/tools` (`src/lib/tools.ts`: calculadora de custos SaaS e verificador de combinações de skincare, sem alegações médicas) e imagem de partilha por produto em `/og/<nicho>/<slug>`; o `proxy.ts` dá 404 a tudo o resto. IndexNow (`src/lib/indexnow.ts`, chave em `public/<chave>.txt`) avisa o Bing e outros motores quando um produto é publicado ou muda de estado; o Google usa só o sitemap (Search Console). Páginas `/terms` e `/cookie-policy` e aviso de cookies Aceitar/Recusar no rodapé (`cookie_consent`); scripts opcionais só com `readConsent() === "accepted"`.
- **Portal Público por Tabs (`/[niche]`):** navegação por **Tabs** de categoria (sincronizada com `?tab=slug`), tabelas comparativas, prós/contras, *disclosure* obrigatório de afiliado antes de qualquer oferta e redirecionamento rastreado em `/api/outbound/[id]`.
- **Área de Administração (`/admin`), toda em português de Portugal:** dashboard privado com estatísticas reais de vendas, cliques outbound, receita, EPC, histórico/custos dos agentes da API da Anthropic, gestão de tabs/produtos, disparo de agentes, geração e publicação de vídeos e gestão da conta.

---

## 2. Redes de Afiliados

Só se usam estas três redes (as únicas aceites no admin, `NETWORKS` em `src/lib/product-input.ts`):

- **Digistore24:** produtos digitais, software e bem-estar, pagamento por **PayPal**. O URL de afiliado leva `cam={product_id}` para o postback ligar a venda ao produto.
- **Hotmart** e **Kiwify:** marketplaces de produtos digitais (configuração das contas e das notificações de venda pendente). O `/api/outbound` junta o ID do produto no parâmetro `sck`, que as duas devolvem nas notificações.

> Impact, Rakuten, CJ, ClickBank, Awin, PartnerStack e programas diretos foram retirados e não se usam. Antes de escalar um produto, confirmar o método de pagamento ativo na rede.

> **Nota sobre taxas e câmbio no PayPal:** O PayPal pode aplicar comissão de levantamento/transferência e *spread* cambial (frequentemente ~3%–4% na conversão de moeda). Manter saldos na moeda de origem (USD/EUR/GBP) quando possível e consolidar levantamentos reduz perdas por taxa.

---

## 3. Infraestrutura: PostgreSQL, Docker & VPS Contabo

- **Base de Dados:** PostgreSQL com Prisma (`prisma/schema.prisma`). **Produção: Supabase** (projeto `ucpgebwscnpthkuzborm`, `eu-west-1`) via *Session pooler* (IPv4) em `DATABASE_URL`/`DIRECT_URL`; **desenvolvimento local:** `postgres:16-alpine` em Docker. **RLS ativo em todas as tabelas, incluindo cada tabela nova** (a migração que cria a tabela faz `ENABLE ROW LEVEL SECURITY`; a API REST pública do Supabase fica bloqueada e a app liga-se como dona das tabelas). Nunca usar SQLite nem armazenar métricas de vendas/cliques em ficheiros JSON estáticos. Os dados de exemplo (`sample_…`) servem só para desenvolvimento local e nunca vão para produção.
- **Migrações:** ficheiros SQL em `prisma/migrations/` sempre em UTF-8/ASCII; o contentor corre `prisma migrate deploy` no arranque.
- **Docker:** `docker-compose.yml` (serviço `web`, `output: "standalone"`, `127.0.0.1:3000`, volume `videos` para os MP4 gerados, `ffmpeg` instalado na imagem). `docker-compose.local.yml` acrescenta o serviço `db` local (volume `pgdata`, *healthcheck*). `docker-compose.vps.yml` tira as portas do `web` e acrescenta o Caddy.
- **VPS Contabo (`167.86.69.59`, domínio `plainspecx.com`):** o HAProxy partilhado (`/home/ubuntu/edge-router`, rede Docker `edge-router`) é dono das portas 80/443 e encaminha por SNI/Host para o Caddy deste projeto (`deploy/Caddyfile`, HTTPS automático Let's Encrypt, PROXY protocol). A porta 3000 nunca é exposta. Código em `/opt/maquinadevendas`; segredos só no `.env` (chmod 600), nunca no Git.
- **Rotas essenciais:**
  - `GET /api/outbound/[id]`: regista `ClickEvent` só de pessoas (ignora bots, scanners de links, navegadores desatualizados, o próprio admin, cliques sem página vista do mesmo browser nas 2 h anteriores e mais de 3 por minuto do mesmo IP; filtros em `src/lib/pageview.ts`, também usados nas visitas), incrementa `clicksCount`, anexa UTMs (`utm_source`, `utm_medium`, `utm_campaign`) ao URL de afiliado e devolve `302`.
  - `POST /api/webhooks/affiliate`: valida `x-webhook-secret` (`WEBHOOK_SECRET`, 32+ caracteres), deduplica por `externalOrderId`, grava `ConversionWebhook`; uma venda `pending` pode passar a `confirmed` e só as confirmadas somam `revenueUsd`. `GET` no mesmo endereço é o postback das redes (`?key=POSTBACK_SECRET&network=…&order_id=…&commission=…&status=…&product_id=…`, nomes alternativos em `src/lib/postback.ts`; outras moedas convertidas para USD pela taxa diária do BCE com `currency=EUR`, reversões ignoradas); o `/api/outbound` junta o subid da rede com o ID do produto (Hotmart e Kiwify `sck`); na Digistore24 usar `{product_id}` no URL de afiliado (`cam={product_id}`).
  - `POST /api/webhooks/hotmart`: webhook 2.0.0 da Hotmart, autenticado pelo cabeçalho `X-HOTMART-HOTTOK` (`HOTMART_HOTTOK`); `PURCHASE_APPROVED` grava a venda como pendente e `PURCHASE_COMPLETE` (fim da garantia) confirma-a; só a comissão `AFFILIATE`, ligada ao produto pelo `sck`; nunca guarda dados do comprador.
  - `GET /api/videos/[id]`: serve o MP4 de um vídeo (com *Range*), público só para produtos publicados (as APIs do Instagram/TikTok vão buscá-lo por URL).

---

## 4. Autenticação & Segurança (obrigatório)

Seguir sempre as normas em vigor (OWASP ASVS nível 2, OWASP Cheat Sheets, NIST SP 800-63B):

- **Um único administrador:** a tabela `AdminUser` só admite uma linha (coluna `singleton` única). O registo faz-se uma vez em `/admin/setup` e exige o código de uso único `ADMIN_SETUP_TOKEN`; depois de existir o utilizador, `/admin/setup` devolve 404.
- **Login com utilizador + palavra-passe + TOTP (2FA obrigatório)**, com 10 códigos de recuperação de uso único. Mensagens de erro genéricas (nunca revelar que fator falhou nem se o utilizador existe).
- **Palavras-passe:** mínimo 12 caracteres (com 2FA), máximo 128, sem regras de composição, recusar palavras-passe comuns e as que aparecem em fugas (Have I Been Pwned por k-anonymity); guardar só o hash `scrypt` com parâmetros OWASP e *rehash* quando os parâmetros mudam.
- **Proteção contra força bruta:** limite por IP + bloqueio progressivo da conta após 5 falhas.
- **Sessões no servidor (`AdminSession`):** token aleatório de 32 bytes no cookie `__Host-admin_session` (Secure, HttpOnly, SameSite=Strict), só o SHA-256 é guardado; expira após 30 min sem uso e 12 h no máximo; novo ID a cada login; sair apaga a sessão; mudar a palavra-passe termina todas as sessões. A página `/admin/conta` gere palavra-passe, códigos de recuperação, sessões e dispositivos lembrados.
- **Dispositivo lembrado (`AdminDevice`):** ao entrar com 2FA, a opção "Lembrar este dispositivo" grava um token aleatório no cookie `__Host-admin_device` (HttpOnly, 30 dias, só o SHA-256 na BD). Nesse dispositivo o login pede só utilizador + palavra-passe (o 2FA é dispensado; a sessão continua a expirar como acima); sem o cookie pede sempre o 2FA. Um dispositivo lembrado não se renova sozinho; esquece-se em `/admin/conta` e mudar a palavra-passe esquece todos.
- **Defesa em profundidade:** `src/proxy.ts` protege `/admin/**` e `/api/admin/**`, e `requireAdmin()` volta a validar em cada página e *server action*.
- **Cabeçalhos:** CSP, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy` em `next.config.ts` (HSTS no Caddy).
- **TLS:** o Caddy aceita só TLS 1.3 (`protocols tls1.3`), com troca de chaves híbrida pós-quântica X25519MLKEM768 por omissão; o certificado da Let's Encrypt é ECDSA P-256 (Ed25519/ML-DSA ainda não são aceites pelos browsers nem emitidos por CAs públicas).
- **Segredos:** a app recusa valores de exemplo (`change_me…`) e segredos curtos; nada de segredos com prefixo `NEXT_PUBLIC_`; nunca registar tokens nem palavras-passe em logs.

---

## 5. Design & Experiência — Claude Design + Skill `impeccable`

Aplicar obrigatoriamente a skill `impeccable` em todas as interfaces (o sistema visual atual está em `DESIGN.md`: paleta violeta `brand #7c3aed`, `brand-deep`, `brand-darker`, `brand-soft`, `lilac`, `night`; imagens descarregadas para `src/assets/` com créditos em `CREDITS.md`):

- **Anti-Genérico:** proibido usar gradientes néon/arco-íris genéricos (o violeta é a família da marca, em tons sólidos), sombras pesadas artificiais, *emojis* excessivos ou cartões repetitivos sem hierarquia.
- **Números Tabulares:** usar `tabular-nums` em preços, comissões, taxas de conversão, EPC, cliques, tokens, custos em USD e durações.
- **Interatividade com responsabilidade:** efeitos em JavaScript respeitam `prefers-reduced-motion` e funcionam com teclado.
- **Responsividade:** página pública e admin verificadas a 390 px (telemóvel), 768 px e 1440 px; tabelas largas com *scroll* horizontal.
- **Portal Editorial por Tabs (`/[niche]`):** layout de catálogo editorial, *disclosure* de afiliado visível antes das ofertas/comparações e troca fluida entre **Tabs** com contagem de itens.
- **Backoffice `/admin` (pt-PT):**
  1. **KPIs de Vendas & Afiliados:** cliques outbound, conversões, receita confirmada/pendente, EPC e custo IA vs. receita.
  2. **Agentes (`AgentRun`):** execuções com agente, nicho, modelo, tokens, custo em USD, latência, estado e resumo + disparo de agentes (estruturar produto com opção de publicar logo, reescrever comparação).
  3. **Produtos & Tabs:** criar/editar/pausar, URL de afiliado, rede, método de pagamento (`PayPal`), UTMs, preço e imagem.
  4. **Vídeos:** gerar vídeo por produto, pré-visualizar, copiar legenda, descarregar e publicar no Instagram/TikTok com confirmação.
  5. **Conta:** palavra-passe, 2FA, códigos de recuperação e sessões ativas.

---

## 6. Agentes Especialistas (`.claude/agents/`)

Sempre que executares tarefas complexas ou modulares, orquestra os subagentes especialistas em `.claude/agents/` (em paralelo quando os ficheiros não se sobrepõem) e termina com uma revisão por agentes revisores:

1. **`@affiliate-architect`** (`architect.md`): esquema Prisma/PostgreSQL, rotas API, autenticação/sessões do admin, `proxy.ts`, cabeçalhos de segurança, `Dockerfile` / `docker-compose*.yml`.
2. **`@ui-impeccable-designer`** (`ui-designer.md`): página de vendas, portal por **Tabs**, painel `/admin` e os modelos visuais dos vídeos, com a skill `impeccable`.
3. **`@anthropic-automation-worker`** (`ai-worker.md`): pipelines com `@anthropic-ai/sdk` (estruturar produtos, atribuir **Tabs**, comparativos, guiões de vídeo), validação com `zod`, registo `AgentRun`, montagem de vídeo e publicação no Instagram/TikTok.
4. **`@translation-specialist`** (`translator.md`): dicionários da interface e regras de tradução dos produtos (fr, es, de, it, pt-br).
5. **`@niche-research-copywriter`** (`copywriter.md`): conteúdo comparativo e guiões em inglês nativo (EUA/UK) na terceira pessoa, sem marca pessoal nem *hype*.
6. **`@seo-programmatic-engine`** (`seo-engine.md`): rotas dinâmicas multi-nicho, `sitemap.ts`, `robots.ts`, OpenGraph e JSON-LD (`ItemList`, `FAQPage`, `Product`, `SoftwareApplication`).
7. **`@qa-compliance-auditor`** (`auditor.md`): links/UTMs, *disclosures*, segurança do `/admin`, `npx tsc --noEmit`, `npm test` e build Docker.
8. **Modelos:** em cada agente usar o modelo Claude adequado à tarefa (ver secção 7).

---

## 7. Integração com a API da Anthropic (`@anthropic-ai/sdk`)

- **Uso exclusivo no servidor / scripts:** instanciar o cliente apenas em `src/lib/anthropic.ts` (ou a partir de `scripts/`) usando `process.env.ANTHROPIC_API_KEY`. Nunca expor no cliente nem usar prefixo `NEXT_PUBLIC_`.
- **Modelos:**
  - `claude-haiku-4-5`: extração, estruturação rápida de fichas (preço, imagem), atribuição de **Tab** e validações em lote de baixo custo.
  - `claude-sonnet-4-6`: comparações aprofundadas, análise de trade-offs/ingredientes, guiões e legendas de vídeo, sequências de e-mail, traduções.
- **Tradutor (`src/lib/translate.ts`):** uma chamada por produto devolve as 5 línguas, validadas com `zod` e verificações de tamanho; guardadas em `ProductTranslation`/`TabTranslation` com `sourceHash`. Uma tradução só aparece enquanto o hash coincide com o inglês atual (senão mostra-se o inglês). Corre ao publicar pelo agente, na tarefa automática `translator` (60 min) e à mão em `/admin/agents`. Os nomes dos produtos não se traduzem.
- **Validação & resiliência:** saídas estruturadas validadas com `zod` (verificar `stop_reason`, recusas e truncagem sem perder o registo de tokens), *retry* com *exponential backoff* em `429` / `5xx` e registo de cada execução (SUCCESS e FAILED, com tokens e custo) na tabela `AgentRun`. Mensagens de erro para o admin em pt-PT.

---

## 8. Vídeos para Instagram & TikTok

- **Guião:** `claude-sonnet-4-6` escreve (20–40 s) um gancho com a frase que as pessoas pesquisam (lida em voz alta e no ecrã nos primeiros segundos), 4–6 cenas (o que o produto faz e as vantagens), CTA alternado por produto ("Full comparison: link in bio" ou "Save this for later. Link in bio"), legenda com aviso `#ad` e hashtags — só com factos dos dados do produto.
- **Montagem:** cenas renderizadas como imagens (`next/og`) nas cores da marca + imagem do produto, compostas com `ffmpeg` num MP4 vertical 1080×1920 H.264, 30 fps. **Áudio:** narração em inglês por voz sintética (Piper, *offline*, sem pessoa nem voz pessoal; lê o gancho, uma frase por cena e o CTA, e cada cena estica até caber a frase) + música leve de fundo gerada no código (`src/lib/video/audio.ts`, sem amostras nem faixas de terceiros, portanto sem direitos de autor), baixada automaticamente quando a voz fala. Sem `PIPER_PATH`/`PIPER_VOICE` o vídeo sai só com música. Ficheiros em `VIDEO_DIR` (volume Docker `videos`), modelo `ProductVideo`.
- **Publicação (automática desde 2026-12-10; os botões do admin continuam a funcionar):**
  - **Instagram:** API oficial de publicação de Reels; requer conta profissional (Business/Creator), app da Meta com permissão de publicação, `INSTAGRAM_USER_ID`, `INSTAGRAM_ACCESS_TOKEN` (token de longa duração, renovar) e `PUBLIC_BASE_URL`. A tarefa `instagram-publisher` (60 min, até 3 por execução) publica os Reels em falta. A tarefa `instagram-comments` (12 h, `src/lib/social/instagram-comments.ts`) responde aos comentários novos dos nossos Reels com `claude-haiku-4-5`, na terceira pessoa e só com factos do produto (sem links, sem @, sem alegações); spam e comentários sem pergunta ficam sem resposta; precisa de `instagram_manage_comments` no token. Nunca seguir, pôr gostos nem mandar mensagens a desconhecidos (proibido pelas redes).
  - **TikTok:** Content Posting API; requer app de programador, `TIKTOK_CLIENT_KEY`, `TIKTOK_CLIENT_SECRET`, `TIKTOK_REFRESH_TOKEN` (o token renovado fica em `AppState`). Apps sem auditoria da TikTok só publicam como privado (`SELF_ONLY`); a tarefa automática `tiktok-publisher` (6 h, até 10 por execução) publica só assim, por pedido do administrador (2026-12-10). Público continua a ser só com clique no admin.
  - **YouTube Shorts:** YouTube Data API v3 (`YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET`, `YOUTUBE_REFRESH_TOKEN`); tarefa `youtube-publisher` (6 h, 1 por execução), público, `containsSyntheticMedia`. Projetos sem auditoria da Google ficam forçados a privado: a tarefa para e o supervisor mostra o alerta.
  - Credenciais são tokens de API, nunca utilizador/palavra-passe das contas.

---

## 8.1 Agentes 24/7 & Prospeção B2B (`/admin/atividade`)

- **Agendador:** `src/instrumentation.ts` arranca `src/lib/autopilot/scheduler.ts` (tique de 60 s, *lease* em `AppState` para nunca correr duas vezes). Tarefas em `src/lib/autopilot/tasks.ts`: prospeção (2 h), lista de empresas do OpenStreetMap (mensal por país, verificada de hora a hora), vídeos em falta (60 min, até 3), auditoria de links (24 h), atualizar comparações (24 h), perguntas frequentes por produto (60 min, até 5; reescritas quando a ficha muda, com `FAQPage`), traduções (60 min), TikTok privado (6 h, o limite diário do TikTok deixa os vídeos na fila), Instagram (60 min), YouTube Shorts (6 h), sessão da Digistore24 (60 min), produtos novos da Digistore24 (24 h, no browser da VPS, contentor `browser`), produtos novos da Hotmart (24 h, no mesmo browser) e supervisor (60 min).
- **Produtos novos (sem intervenção):** o `digistore-scout` só aceita vendedores com aprovação automática de afiliados, faz o "Promote now" (`POST /v2/api/marketplace/affiliation/request/<productId>` na sessão do browser e confirma `affiliationStatus: approved`), cria o produto, traduz e publica (`src/lib/autopilot/publish.ts`) depois de uma revisão do supervisor (`claude-haiku-4-5`: sem alegações médicas/rendimento, primeira pessoa, *hype* ou texto incoerente). Um produto retido fica em rascunho e aparece como problema. O `hotmart-scout` (`src/lib/hotmart/scout.ts`) escreve pesquisas no Mercado de Afiliação com a sessão da Hotmart aberta no browser da VPS e lê as respostas que a página recebe (nunca chama a API com o token da sessão), fica só com afiliação aberta, inglês e os nichos, carrega no botão de afiliação da página e usa o link `go.hotmart.com`; exige o cadastro da Hotmart completo.
- **Produtos que saem da rede (`src/lib/autopilot/retire.ts`):** em cada volta, os exploradores da Digistore24 e da Hotmart verificam os produtos publicados dessa rede. Conta como desaparecido no dia em que deixa de aparecer no marketplace **e** o link de afiliado falha (Digistore24: erro HTTP ou página da própria Digistore24; Hotmart: erro HTTP). Ao fim de 3 dias seguidos (`strikes.ts`) o produto é retirado: fica `PAUSED` (404 no site, cliques e vendas guardados, decisão do administrador a 2026-12-11), o IndexNow é avisado e os vídeos são apagados da VPS, do Instagram (`DELETE /<media-id>`, precisa de `instagram_manage_contents`) e do YouTube. O TikTok não tem API para apagar: o supervisor mostra durante 7 dias os vídeos para apagar à mão na app.
- **Supervisor (agente master, `src/lib/autopilot/supervisor.ts`):** de hora a hora termina a publicação automática e verifica agentes (última execução falhada ou parada), imagens, traduções, vídeos, Instagram, TikTok, emails e links. Os problemas aparecem em `/admin/atividade` a vermelho (`alert`), cada um com "Como corrigir" (`src/lib/autopilot/fixes.ts`). Cada execução fica em `AgentActivity`; as chamadas à API ficam em `AgentRun` com `trigger` `auto`/`manual`.
- **Teto diário:** `AGENTS_DAILY_BUDGET_USD` (padrão 3 USD, dia UTC) só para execuções automáticas; atingido o teto, as tarefas ficam como "ignorado". `AGENTS_AUTOPILOT=off` desliga tudo; no admin há pausa geral e interruptor por agente.
- **Prospeção (estilo Sellbird, implementação própria):** escritórios, ofícios, clínicas e escolas com website da tabela `Business`, cópia própria do OpenStreetMap (a tarefa `osm-businesses` descarrega uma vez por mês e por país o extrato do Geofabrik e filtra-o com `osmium`; os servidores públicos Overpass bloquearam a VPS a 2026-12-10, não voltar a usá-los). Um país por volta, com os EUA em 2 de cada 3 voltas assim que tiverem empresas (`countryForTurn`, decisão do administrador a 2026-12-11) (`OUTREACH_COUNTRIES`; por omissão Reino Unido, EUA, Irlanda, Suécia, Brasil, Portugal, França e Bélgica, os únicos aceites em `src/lib/outreach/markets.ts`, porque permitem email B2B sem consentimento prévio; Alemanha, Áustria, Espanha, Itália, Países Baixos, Dinamarca e Polónia ficam de fora), de 2 em 2 h e até 30 empresas por volta; lê a página inicial e as de contacto/sobre; só emails de função (info@, sales@…) no domínio da própria empresa, sinal de sociedade para o PECR (`OUTREACH_REQUIRE_COMPANY`; Ltd/número de empresa no site ou registo ativo na Companies House com `COMPANIES_HOUSE_API_KEY`), verificação MX, texto do site tratado como não confiável. `claude-sonnet-4-6` escreve o email na terceira pessoa, na língua do país (inglês, português, francês; rodapé e link da página na mesma língua), e **o agente envia-o logo** (decisão do administrador, 2026-12-10); um envio que falha fica em "Emails por enviar" para "Aprovar e enviar". O rodapé (link com UTMs, marca, `OUTREACH_POSTAL_ADDRESS`, aviso de afiliado, opt-out assinado por HMAC em `/api/unsubscribe`, cabeçalhos List-Unsubscribe/RFC 8058) é acrescentado no envio por SMTP (`SMTP_*`, `OUTREACH_FROM`). Limites `OUTREACH_MAX_DRAFTS_PER_DAY` (10) e `OUTREACH_MAX_DAILY_SENDS` (20); `DoNotContact` bloqueia endereços e domínios para sempre. Respostas não são lidas pela app (sem IMAP).
- **Newsletter (`src/lib/newsletter.ts`):** caixa de inscrição no rodapé do site (`SubscribeForm`, 6 línguas) → `POST /api/subscribe` (honeypot, até 5 por IP por hora e 100 confirmações por hora, resposta igual para qualquer endereço) → email de confirmação com link assinado por HMAC → `/api/subscribe/confirm` (GET mostra um botão, só o POST confirma, porque os scanners de links abrem GETs) → boas-vindas. Tabela `Subscriber` (só email, língua e página de origem). Sequência de boas-vindas sem IA (`welcomeStep`): dia 2 os produtos mais clicados do nicho da página de inscrição, dia 5 as páginas "melhor X" e as ferramentas; a newsletter semanal só começa depois. A tarefa `newsletter` (diária) envia no máximo uma vez por 6 dias a cada inscrito, só com produtos publicados desde o último envio, a partir dos dados (sem IA), com UTMs `utm_source=newsletter` e cancelamento num clique (o `/api/unsubscribe` marca `UNSUBSCRIBED`). Usa o mesmo SMTP da prospeção.
- **Espião de mercado (`src/lib/spy.ts`, tab `/admin/espiao`):** de 8 em 8 h, `claude-sonnet-4-6` com as ferramentas de pesquisa e leitura web da Anthropic (até 6 pesquisas e 3 páginas) investiga um tema por volta (rotação em `FOCUSES`): sites e perfis públicos (Instagram encontrado pela pesquisa web, nunca scraping nem API do Instagram) que vendem produtos de afiliados, de que redes vêm e que nichos vendem. Relatório em pt-PT validado com `zod` (`src/lib/spy-report.ts`), só com links que apareceram nos resultados; nunca dados pessoais. Tabela `SpyReport`; a pesquisa conta 0,01 USD por pedido no custo do `AgentRun`.
- **Necessidades (`src/lib/needs.ts`, tab `/admin/ideias`, tabela `Need`):** passo 1 das ferramentas próprias (micro SaaS). A tarefa `need-finder` (12 h, `claude-sonnet-4-6` com pesquisa web, a mesma função `webResearch` do espião) procura num tema por volta (`NEED_FOCUSES`) problemas pequenos de empresas e pessoas nos 4 nichos que uma ferramenta só no browser resolveria, com links de prova vistos nos resultados (nunca nomes ou dados pessoais); `claude-haiku-4-5` pontua cada um (dor, pagar, facilidade 1–5, só browser, cumpre as regras) e `needStatus` aprova com 11+ e facilidade 4+. Os passos seguintes (construir, verificar, vender pela Digistore24 como vendedor noutro domínio) ainda não existem.
- **Cérebro (`src/lib/brain.ts`, tab `/admin/cerebro`, tabela `BrainNote`):** a tarefa `niche-brief` (diária, um nicho por volta, `claude-sonnet-4-6`) escreve o documento-base de cada nicho com produtos (público, dores, frases pesquisadas, objeções, ângulos, o que nunca dizer, tom) quando falta ou tem mais de 30 dias, a partir dos produtos publicados e dos últimos relatórios do espião; a tarefa `brain` ("Super Cérebro", semanal, `claude-haiku-4-5`) tira até 6 lições dos últimos 30 dias (visitas, cliques, vendas, origem das visitas, emails) e só corre com 100+ visitas a produtos ou 10+ cliques. Os agentes dos vídeos, das perguntas frequentes, da prospeção, o espião e os exploradores da Digistore24 e da Hotmart (que criam primeiro as ofertas que as lições preferem, `priority`) recebem a memória em `<site_guidance>` (`brainGuidance`, na mensagem do utilizador), que nunca passa por cima das regras nem conta como dados do produto. Ideia tirada do "Super Cérebro" do Agency Machine; anúncios pagos ficam de fora por decisão do administrador (2026-12-11).
- **Comparações:** o agente cria `ComparisonProposal`; o texto publicado só muda quando o administrador clica "Aplicar".

---

## 9. Variáveis de Ambiente (`.env`, ver `.env.example`)

`DATABASE_URL`, `DIRECT_URL`, `ANTHROPIC_API_KEY`, `SESSION_SECRET` (32+), `ADMIN_SETUP_TOKEN` (32+, só para o primeiro registo), `WEBHOOK_SECRET` (32+), `HOTMART_HOTTOK`, `IP_HASH_SALT`, `PUBLIC_BASE_URL`, `VIDEO_DIR`, `FFMPEG_PATH` (opcional), `PIPER_PATH` e `PIPER_VOICE` (voz dos vídeos), `INSTAGRAM_USER_ID`, `INSTAGRAM_ACCESS_TOKEN`, `TIKTOK_CLIENT_KEY`, `TIKTOK_CLIENT_SECRET`, `TIKTOK_REFRESH_TOKEN`, `YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET`, `YOUTUBE_REFRESH_TOKEN`, `AGENTS_AUTOPILOT`, `AGENTS_DAILY_BUDGET_USD`, `OUTREACH_COUNTRIES`, `OUTREACH_REQUIRE_COMPANY`, `COMPANIES_HOUSE_API_KEY`, `OUTREACH_MAX_DRAFTS_PER_DAY`, `OUTREACH_MAX_DAILY_SENDS`, `OUTREACH_POSTAL_ADDRESS`, `OUTREACH_FROM`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_SECURE`; `POSTGRES_*` só para desenvolvimento local.

---

## 10. Estrutura de Pastas

```text
├── .claude/agents/            # architect, ui-designer, ai-worker, translator, copywriter, seo-engine, auditor
├── deploy/Caddyfile           # Caddy atrás do HAProxy da VPS
├── prisma/
│   ├── schema.prisma
│   └── migrations/            # SQL; cada tabela nova com RLS
├── src/
│   ├── app/
│   │   ├── [lang]/            # Site público por língua: page.tsx (vendas), [niche]/ (Tabs) e [slug]/, terms, cookie-policy
│   │   ├── admin/             # Login, setup (registo único), painel: resumo, produtos, tabs, agentes, vídeos, conta
│   │   └── api/
│   │       ├── outbound/[id]/       # Rastreio de cliques + redirect 302 com UTMs
│   │       ├── webhooks/affiliate/  # Receção de vendas/comissões S2S
│   │       ├── videos/[id]/         # MP4 dos vídeos
│   │       └── admin/               # Endpoints protegidos
│   ├── components/
│   │   ├── portal/            # Masthead, Disclosure, PhotoBand, ComparisonTable, TabsNav, HomeInteractive, effects
│   │   └── admin/             # ui, AdminNav, AgentTrigger, ProductForm, TabEditor, vídeos
│   ├── lib/
│   │   ├── prisma.ts          # Singleton PrismaClient
│   │   ├── anthropic.ts       # Cliente + retry + registo AgentRun
│   │   ├── agents.ts          # Agentes de catálogo
│   │   ├── translate.ts       # Agente tradutor (5 línguas)
│   │   ├── i18n/              # Línguas, dicionários, formatação, traduções dos produtos
│   │   ├── auth.ts            # Utilizador único, scrypt, TOTP, sessões
│   │   ├── video/             # Guião, modelos de imagem, ffmpeg
│   │   ├── social/            # Instagram e TikTok
│   │   ├── autopilot/         # Agendador 24/7, teto diário, tarefas
│   │   └── outreach/          # Prospeção B2B: descoberta, rascunhos, envio SMTP
│   └── proxy.ts               # Proteção do /admin e 404 de produtos
├── scripts/
│   ├── enrich-catalog.ts      # Pipeline batch via API da Anthropic -> PostgreSQL
│   └── validate-catalog.ts    # Auditoria de links, UTMs e disclosures
├── Dockerfile
├── docker-compose.yml / docker-compose.local.yml / docker-compose.vps.yml
├── .env.example
├── DESIGN.md / PRODUCT.md
└── CLAUDE.md
```
