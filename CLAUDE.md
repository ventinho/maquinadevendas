# CLAUDE.md — Plainspecx: micro SaaS próprios vendidos com Stripe (PostgreSQL, Docker, Contabo)

## 1. Visão Geral & Modelo Operacional

Plataforma web em **Next.js 16 (App Router, `cacheComponents`, TypeScript strict, Tailwind CSS 4)** com **PostgreSQL** via **Prisma ORM**, em **Docker** numa **VPS Contabo**.

Desde 2026-12-12 (decisão do administrador) o site **deixou de ser de afiliados**: fazemos e vendemos as nossas próprias ferramentas pequenas (micro SaaS) que correm só no browser. Tudo o que era de afiliados (produtos, tabs, comparações, vídeos, redes sociais, cliques, postbacks, Digistore24/Hotmart) foi apagado, sem cópia. O plano da mudança está em `PIVOT.md`.

- **Operação 100% anónima:** zero marca pessoal, zero rosto, zero redação na primeira pessoa. Textos na terceira pessoa ou impessoais.
- **Ferramentas (`src/lib/tools/registry.ts`, lista `TOOLS`):** cada uma tem `slug`, nome, preço único em cêntimos (USD), limite grátis e data de lançamento. Página `/tools/<slug>` (`src/app/[lang]/tools/[tool]/page.tsx`) com a app no browser, preços Grátis/Pro e perguntas frequentes. Os dados do utilizador ficam no `localStorage` do browser; nada é enviado para o servidor.
  - **Shelf Life** (`shelf-life`, desde 2026-12-12): controlo da validade de cosméticos abertos (PAO). Lógica pura em `src/lib/tools/shelf-life.ts` (com testes), app em `src/components/tools/ShelfLifeApp.tsx`. Grátis até 8 produtos; Pro 9 USD de uma vez: produtos sem limite, exportação CSV e lembretes `.ics`. Sem alegações médicas.
  - Uma ferramenta nova: entrada em `TOOLS`, textos em `tools.<slug>` nos 6 dicionários, componente da app e um ramo na página da ferramenta.
- **Pagamentos (Stripe Checkout, sem SDK, `src/lib/stripe.ts` + `src/lib/stripe-core.ts`):**
  - `POST /api/checkout` cria a sessão (preço inline, `metadata.tool/locale`, regresso a `/<língua>/tools/<slug>?session_id=…`).
  - `POST /api/webhooks/stripe` valida a assinatura (`STRIPE_WEBHOOK_SECRET`, tolerância 300 s); `checkout.session.completed`/`async_payment_succeeded` gravam a `Order`; `charge.refunded` marca-a `REFUNDED`.
  - **Licença (`src/lib/license.ts`):** chave `<orderId>.<HMAC>`; o browser guarda-a; `/api/license` troca o `session_id` pela chave, `/api/license/check` confirma que a encomenda continua paga (o browser volta a verificar de 7 em 7 dias), `/api/license/restore` envia a chave por email (resposta sempre igual, limites por IP e por email).
  - Reembolsos em 14 dias, a pedido (termos). Nunca inventar avaliações, testemunhos, contagens de utilizadores, descontos nem escassez.
- **Seis línguas no site público:** inglês por omissão na raiz e `fr`, `es`, `de`, `it`, `pt-br` em `/<língua>/…` (`src/app/[lang]/`; o `proxy.ts` reescreve sem prefixo para `/en` e redireciona `/en/…` com 308). Dicionários em `src/lib/i18n/messages/` (o teste `i18n.test.ts` garante as mesmas chaves e marcadores). O admin fica em pt-PT.
- **Páginas públicas:** `/` (vendas das ferramentas), `/tools`, `/tools/<slug>`, `/terms`, `/cookie-policy`; o `proxy.ts` dá 404 a tudo o resto. `sitemap.ts` e `llms.txt` saem de `TOOLS`. JSON-LD `Organization`/`WebSite` na página inicial e `WebApplication` com as duas ofertas em cada ferramenta (nunca avaliações).
- **PWA (site e admin):** `src/app/manifest.ts`, `/admin.webmanifest`, `sw.js` e `offline.html` em `public/`; o service worker só serve a página offline.
- **Cookies:** aviso Aceitar/Recusar (`cookie_consent`); scripts opcionais só com `readConsent() === "accepted"`.

---

## 2. Infraestrutura: PostgreSQL, Docker & VPS Contabo

- **Base de Dados:** **Produção: Supabase** (projeto `ucpgebwscnpthkuzborm`, `eu-west-1`) via *Session pooler* em `DATABASE_URL`/`DIRECT_URL`; **desenvolvimento local:** `postgres:16-alpine` em Docker. **RLS ativo em todas as tabelas, incluindo cada tabela nova** (a migração faz `ENABLE ROW LEVEL SECURITY`). Nunca SQLite nem métricas em JSON estático. Sem dados de exemplo em produção.
- **Migrações:** SQL em `prisma/migrations/` (UTF-8/ASCII); o contentor corre `prisma migrate deploy` no arranque.
- **Docker:** `docker-compose.yml` (serviço `web`, `output: "standalone"`, `127.0.0.1:3000`, volume `videos` em `/app/data/videos`, que guarda agora os extratos do OpenStreetMap; `osmium-tool` na imagem). `docker-compose.local.yml` acrescenta o `db` local. `docker-compose.vps.yml` tira as portas do `web` e acrescenta o Caddy.
- **VPS Contabo (`167.86.69.59`, domínio `plainspecx.com`):** o HAProxy partilhado (`/home/ubuntu/edge-router`) é dono das portas 80/443 e encaminha para o Caddy deste projeto (`deploy/Caddyfile`, HTTPS Let's Encrypt, TLS 1.3, HSTS). A porta 3000 nunca é exposta. Código em `/opt/maquinadevendas`; segredos só no `.env` (chmod 600), nunca no Git.

---

## 3. Autenticação & Segurança (obrigatório)

Seguir sempre OWASP ASVS nível 2, OWASP Cheat Sheets e NIST SP 800-63B:

- **Um único administrador:** `AdminUser` só admite uma linha. Registo único em `/admin/setup` com `ADMIN_SETUP_TOKEN`; depois `/admin/setup` devolve 404.
- **Login com utilizador + palavra-passe + TOTP (2FA obrigatório)**, 10 códigos de recuperação. Erros genéricos.
- **Palavras-passe:** 12–128 caracteres, sem regras de composição, recusar comuns e as de fugas (HIBP k-anonymity); só o hash `scrypt` (parâmetros OWASP) com *rehash*.
- **Força bruta:** limite por IP + bloqueio progressivo após 5 falhas.
- **Sessões (`AdminSession`):** token de 32 bytes no cookie `__Host-admin_session` (Secure, HttpOnly, SameSite=Strict), só o SHA-256 na BD; 30 min sem uso, 12 h no máximo; mudar a palavra-passe termina todas.
- **Dispositivo lembrado (`AdminDevice`):** cookie `__Host-admin_device` (30 dias); dispensa o 2FA nesse dispositivo; esquece-se em `/admin/conta`.
- **Defesa em profundidade:** `src/proxy.ts` protege `/admin/**` e `/api/admin/**`; `requireAdmin()` em cada página e *server action*.
- **Cabeçalhos:** CSP, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy` em `next.config.ts`.
- **Segredos:** a app recusa valores de exemplo e segredos curtos; nada de segredos com `NEXT_PUBLIC_`; nunca registar tokens nem palavras-passe em logs. As chaves do Stripe são coladas pelo administrador no `.env` da VPS.

---

## 4. Design — Skill `impeccable`

Aplicar a skill `impeccable` em todas as interfaces (sistema visual em `DESIGN.md`: paleta violeta `brand #7c3aed`, `brand-deep`, `brand-darker`, `brand-soft`, `lilac`, `night`, papel `#faf7ff`, Archivo):

- Sem gradientes néon, sombras pesadas, *emojis* em excesso ou grelhas de cartões iguais sem hierarquia.
- `tabular-nums` em preços, receita, contagens, custos e datas.
- Efeitos em JavaScript respeitam `prefers-reduced-motion` e funcionam com teclado.
- Verificar a 390 px, 768 px e 1440 px; tabelas largas com *scroll* horizontal.
- **Backoffice `/admin` (pt-PT):** Resumo (visitas às ferramentas, vendas, conversão, receita, reembolsos, custo de IA), Vendas (encomendas do Stripe), Atividade (agentes), Emails, Ideias, Espião, Conta.

---

## 5. Agentes Especialistas (`.claude/agents/`)

Para tarefas complexas, orquestrar os subagentes em `.claude/agents/` (em paralelo quando os ficheiros não se sobrepõem) e terminar com revisão: `architect` (esquema, rotas, Docker), `ui-designer` (site e admin com `impeccable`), `ai-worker` (pipelines `@anthropic-ai/sdk`), `translator` (dicionários), `copywriter` (textos em inglês na terceira pessoa), `seo-engine` (sitemap, JSON-LD), `auditor` (`npx tsc --noEmit`, `npm test`, segurança, build Docker). Alguns ficheiros de agentes ainda descrevem o modelo de afiliados: seguir este CLAUDE.md quando divergirem.

---

## 6. API da Anthropic (`@anthropic-ai/sdk`)

- Só no servidor, cliente em `src/lib/anthropic.ts` com `ANTHROPIC_API_KEY`; nunca `NEXT_PUBLIC_`.
- Modelos: `claude-haiku-4-5` (pontuação e tarefas baratas), `claude-sonnet-4-6` (pesquisa, emails, relatórios).
- Saídas validadas com `zod` (`stop_reason`, recusas, truncagem), *retry* com *backoff* em `429`/`5xx`, cada execução em `AgentRun` (sucesso e falha, tokens, custo). Mensagens de erro do admin em pt-PT. Helpers comuns em `src/lib/llm.ts`.

---

## 7. Agentes 24/7 (`/admin/atividade`)

- **Agendador:** `src/instrumentation.ts` arranca `src/lib/autopilot/scheduler.ts` (tique de 60 s, *lease* em `AppState`). Tarefas em `src/lib/autopilot/tasks.ts` (só estas 5): lista de empresas do OpenStreetMap (`osm-businesses`, mensal por país), prospeção (`prospector`, 2 h), newsletter (diária), necessidades (`need-finder`, 12 h) e espião (`spy`, 8 h). Desde 2026-12-12 estão em pausa (`AppState` `autopilot:settings`) até o administrador as retomar.
- **Teto diário:** `AGENTS_DAILY_BUDGET_USD` (padrão 3 USD, dia UTC) só para execuções automáticas. `AGENTS_AUTOPILOT=off` desliga tudo; no admin há pausa geral e interruptor por agente. Um agente cuja última execução falhou aparece a vermelho.
- **Prospeção B2B:** empresas com website da tabela `Business` (extratos Geofabrik filtrados com `osmium`; nunca os servidores Overpass, que bloquearam a VPS). Um país por volta, EUA em 2 de cada 3 voltas quando tiverem empresas; países aceites em `src/lib/outreach/markets.ts` (Reino Unido, EUA, Irlanda, Suécia, Brasil, Portugal, França, Bélgica: email B2B sem consentimento prévio). Só emails de função no domínio da empresa, sinal de sociedade (`OUTREACH_REQUIRE_COMPANY`, Companies House), verificação MX. `claude-sonnet-4-6` escreve na língua do país, na terceira pessoa, apresentando uma das nossas ferramentas ("estúdio independente"), e o agente envia logo. Rodapé com link UTM para `/tools/<slug>`, `OUTREACH_POSTAL_ADDRESS`, opt-out HMAC em `/api/unsubscribe`, List-Unsubscribe/RFC 8058. Limites `OUTREACH_MAX_DRAFTS_PER_DAY` (10) e `OUTREACH_MAX_DAILY_SENDS` (20). `DoNotContact` bloqueia para sempre (mantida no reset de 2026-12-12 por obrigação legal). `OutreachEmail.tool` guarda a ferramenta apresentada.
- **Newsletter (`src/lib/newsletter.ts`):** inscrição no rodapé (6 línguas) com dupla confirmação (GET mostra botão, só o POST confirma); boas-vindas com a lista de ferramentas; a tarefa diária avisa, no máximo de 6 em 6 dias, das ferramentas lançadas desde o último envio (`launchedOn`). Cancelamento num clique.
- **Espião (`src/lib/spy.ts`, `/admin/espiao`):** pesquisa web da Anthropic sobre micro SaaS concorrentes, preços e modelos de cobrança; relatório pt-PT validado com `zod`, só links vistos nos resultados, nunca dados pessoais nem scraping do Instagram.
- **Necessidades (`src/lib/needs.ts`, `/admin/ideias`):** problemas pequenos resolúveis com uma ferramenta só no browser, com links de prova; `claude-haiku-4-5` pontua (aprova com 11+ e facilidade 4+). Daqui sai a próxima ferramenta.

---

## 8. Variáveis de Ambiente (`.env`, ver `.env.example`)

`DATABASE_URL`, `DIRECT_URL`, `ANTHROPIC_API_KEY`, `SESSION_SECRET` (32+), `ADMIN_SETUP_TOKEN`, `IP_HASH_SALT`, `PUBLIC_BASE_URL`, `VIDEO_DIR`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `AGENTS_AUTOPILOT`, `AGENTS_DAILY_BUDGET_USD`, `OUTREACH_COUNTRIES`, `OUTREACH_REQUIRE_COMPANY`, `COMPANIES_HOUSE_API_KEY`, `OUTREACH_MAX_DRAFTS_PER_DAY`, `OUTREACH_MAX_DAILY_SENDS`, `OUTREACH_POSTAL_ADDRESS`, `OUTREACH_FROM`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_SECURE`; `POSTGRES_*` só para desenvolvimento local.

---

## 9. Estrutura de Pastas

```text
├── .claude/agents/            # architect, ui-designer, ai-worker, translator, copywriter, seo-engine, auditor
├── deploy/Caddyfile           # Caddy atrás do HAProxy da VPS
├── prisma/                    # schema.prisma + migrations/ (cada tabela nova com RLS)
├── src/
│   ├── app/
│   │   ├── [lang]/            # Site público: page.tsx (vendas), tools/, tools/[tool]/, terms, cookie-policy
│   │   ├── admin/             # Login, setup, painel: resumo, vendas, atividade, emails, ideias, espião, conta
│   │   └── api/               # checkout, webhooks/stripe, license(/check, /restore), subscribe, unsubscribe, pv, admin/
│   ├── components/
│   │   ├── portal/            # Masthead, Footer, LanguageMenu, effects, SubscribeForm, LegalPage
│   │   ├── tools/             # License (Pro), ShelfLifeApp, ToolCard
│   │   └── admin/             # ui, AdminNav, ActivityControls, TimeBars
│   ├── lib/
│   │   ├── tools/             # registry.ts (TOOLS) + lógica pura de cada ferramenta
│   │   ├── stripe*.ts, license.ts
│   │   ├── anthropic.ts, llm.ts, spy.ts, needs.ts, newsletter.ts
│   │   ├── i18n/, auth.ts, admin-session.ts, rate-limit.ts
│   │   ├── autopilot/         # Agendador, teto diário, tarefas
│   │   └── outreach/          # Prospeção B2B
│   └── proxy.ts               # Proteção do /admin e 404 de páginas desconhecidas
├── Dockerfile, docker-compose*.yml, .env.example
├── DESIGN.md / PRODUCT.md / PIVOT.md
└── CLAUDE.md
```
