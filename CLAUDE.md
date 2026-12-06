\# CLAUDE.md — Máquina de Vendas de Afiliados (PostgreSQL, Docker, Contabo, Agentes \& PayPal)



\## 1. Visão Geral \& Modelo Operacional

Plataforma web modular em \*\*Next.js (App Router, TypeScript strict, Tailwind CSS)\*\* com \*\*PostgreSQL 16\*\* via \*\*Prisma ORM\*\*, empacotada em \*\*Docker\*\* para \*deploy\* numa \*\*VPS Contabo\*\*.



Objetivos centrais:

\- \*\*Operação 100% anónima e sem redes sociais:\*\* Zero marca pessoal, zero rosto, zero redação na primeira pessoa ("I tested", "my skin", "in my experience"). O foco é utilidade técnica, comparadores objetivos, ferramentas interativas e captura de intenção.

\- \*\*Dois nichos isolados:\*\*

&#x20; - `b2b-saas`: Software B2B, IA, produtividade, alojamento, contabilidade e automação.

&#x20; - `womens-wellness`: Skincare por ingredientes, bem-estar feminino, maternidade prática, beleza e organização.

\- \*\*Portal Público por Tabs (`/\[niche]`):\*\* Navegação por \*\*Tabs\*\* de categoria (sincronizada com `?tab=slug`), tabelas comparativas, prós/contras, \*disclosure\* obrigatório de afiliado e redirecionamento rastreado em `/api/outbound/\[id]`.

\- \*\*Área de Administração (`/admin`):\*\* Dashboard privado protegido por autenticação (`ADMIN\_PASSWORD`) com estatísticas reais de vendas, cliques outbound, receita, EPC, histórico/custos dos agentes da API da Anthropic, gestão de tabs/produtos e disparo manual de agentes para publicar novos itens.



\---



\## 2. Melhores Sites \& Redes de Afiliados no Estrangeiro (com PayPal)

Ao pesquisar e selecionar ofertas internacionais para `b2b-saas` e `womens-wellness` com recebimento via \*\*PayPal\*\*, priorizar estas plataformas conforme o tipo de produto:



\### 2.1 Redes \& Marketplaces com Pagamento via PayPal

\- \*\*Impact.com (Impact Marketplace):\*\* Excelente para marcas DTC, bem-estar, beleza e software com \*tracking\* robusto e suporte a \*\*PayPal\*\* (limiares típicos baixos, a partir de \~$10 conforme configuração/região, e ciclos definidos por anunciante).

\- \*\*PartnerStack:\*\* Referência para \*\*B2B SaaS e ferramentas recorrentes\*\* (comissões mensais recorrentes, \*cookies\* longos até \~90 dias em muitos programas e levantamento via \*\*PayPal\*\* ou Stripe a partir de valores baixos, ex.: \~$5).

\- \*\*ClickBank:\*\* Marketplace global de produtos digitais, subscrições, \*ebooks\*/ferramentas e ofertas de bem-estar/produtividade com \*\*PayPal\*\* (mínimo baixo a partir de $10, ciclos semanais/quinzenais; exige triagem rigorosa de qualidade e \*refunds\*).

\- \*\*Digistore24:\*\* Forte alternativa internacional para produtos digitais, software e bem-estar com \*\*PayPal\*\* (limiares baixos/instantâneos conforme região e múltiplos ciclos mensais).

\- \*\*Rakuten Advertising \& CJ Affiliate:\*\* Grandes redes de retalho, \*lifestyle\* e marcas internacionais (muitos anunciantes suportam \*\*PayPal\*\* ou transferência direta, com ciclos mensais/Net).

\- \*\*Programas SaaS Diretos com PayPal:\*\* Muitas ferramentas de marketing, automação, alojamento e produtividade têm programas próprios com comissões recorrentes pagas mensalmente via \*\*PayPal\*\*.



> \*\*Nota sobre Awin / ShareASale e PayPal:\*\* Nem todos os programas ou regiões pagam diretamente por PayPal (muitas vezes usam SEPA/ACH/wire/Payoneer), por isso verificar sempre o método de pagamento ativo na conta antes de escalar um anunciante.

> \*\*Nota sobre taxas e câmbio no PayPal:\*\* O PayPal pode aplicar comissão de levantamento/transferência e \*spread\* cambial (frequentemente \~3%–4% na conversão de moeda). Manter saldos na moeda de origem (USD/EUR/GBP) quando possível e consolidar levantamentos reduz perdas por taxa.



\---



\## 3. Infraestrutura: PostgreSQL, Docker \& VPS Contabo

\- \*\*Base de Dados:\*\* PostgreSQL com Prisma (`prisma/schema.prisma`). \*\*Produção: Supabase\*\* (projeto `ucpgebwscnpthkuzborm`, `eu-west-1`) via \*Session pooler\* (IPv4) em `DATABASE_URL`/`DIRECT_URL`; \*\*desenvolvimento local:\*\* `postgres:16-alpine` em Docker. RLS ativo em todas as tabelas (a API REST pública do Supabase fica bloqueada; a app liga-se como dona das tabelas). Nunca usar SQLite nem armazenar métricas de vendas/cliques em ficheiros JSON estáticos.

\- \*\*Docker:\*\* `docker-compose.yml` (produção) só com o serviço `web` (`output: "standalone"`, `127.0.0.1:3000`, migrações `prisma migrate deploy` no arranque). `docker-compose.local.yml` acrescenta o serviço `db` local (volume `pgdata`, \*healthcheck\*) para desenvolvimento.

\- \*\*VPS Contabo:\*\* Preparado para correr atrás de \*reverse proxy\* (Caddy/Nginx com TLS), sem expor a porta 3000 diretamente e lendo todos os segredos exclusivamente de variáveis de ambiente (`.env`).

\- \*\*Rotas Essenciais de Monetização:\*\*

&#x20; - `GET /api/outbound/\[id]`: Regista `ClickEvent`, incrementa `clicksCount`, anexa UTMs (`utm\_source`, `utm\_medium`, `utm\_campaign`) ao URL de afiliado e devolve `302`.

&#x20; - `POST /api/webhooks/affiliate`: Valida `x-webhook-secret` (`WEBHOOK\_SECRET`), deduplica por `externalOrderId`, grava `ConversionWebhook` e atualiza `conversionsCount` e `revenueUsd` no produto associado.



\---



\## 4. Design \& Experiência — Claude Design + Skill `impeccable`

Aplicar obrigatoriamente a skill `impeccable` em todas as interfaces:

\- \*\*Anti-Genérico:\*\* Proibido usar gradientes roxos/néon genéricos, sombras pesadas artificiais, \*emojis\* excessivos ou cartões repetitivos sem hierarquia.

\- \*\*Números Tabulares:\*\* Usar `tabular-nums` em preços, comissões, taxas de conversão, EPC, cliques, tokens, custos em USD e durações.

\- \*\*Portal Editorial por Tabs (`/\[niche]`):\*\* Layout de catálogo editorial de alta precisão, tipografia limpa e legível, \*disclosure\* de afiliado visível antes das ofertas/comparações e troca fluida entre \*\*Tabs\*\* com contagem de itens e filtro por categoria.

\- \*\*Backoffice `/admin`:\*\* Interface operacional clara e de alta densidade com:

&#x20; 1. \*\*KPIs de Vendas \& Afiliados:\*\* Cliques outbound, conversões, receita confirmada/pendente, EPC e comparação de custo IA vs. receita.

&#x20; 2. \*\*Trabalho \& Custos dos Agentes (`AgentRun`):\*\* Lista de execuções (agente, nicho, modelo, tokens de entrada/saída, custo estimado em USD, latência, estado `SUCCESS`/`FAILED` e resumo) + controlo para disparar agentes e publicar/aprovar produtos.

&#x20; 3. \*\*Gestão de Produtos \& Tabs:\*\* Criar/editar/pausar tabs e produtos, atualizar URLs de afiliado, rede (`Impact`, `PartnerStack`, `ClickBank`, `Digistore24`, `Rakuten`, `CJ`, etc.), método de pagamento (`PayPal`) e UTMs.



\---



\## 5. Agentes Especialistas (`.claude/agents/`)

Sempre que executares tarefas complexas ou modulares, orquestra os subagentes especialistas em `.claude/agents/`:

1\. \*\*`@affiliate-architect`\*\* (`architect.md`): Esquema Prisma/PostgreSQL, rotas API (`/api/outbound/\[id]`, `/api/webhooks/affiliate`, `/api/admin/\*`), sessão de admin e `Dockerfile` / `docker-compose.yml`.

2\. \*\*`@ui-impeccable-designer`\*\* (`ui-designer.md`): Portal público por \*\*Tabs\*\* e painel `/admin` com a skill `impeccable`.

3\. \*\*`@anthropic-automation-worker`\*\* (`ai-worker.md`): Pipelines com `@anthropic-ai/sdk` para estruturar produtos, atribuir \*\*Tabs\*\*, gerar comparativos/e-mails, validar com `zod` e gravar `AgentRun` no PostgreSQL.

4\. \*\*`@niche-research-copywriter`\*\* (`copywriter.md`): Conteúdo comparativo objetivo em inglês nativo (EUA/UK) na terceira pessoa, sem marca pessoal nem \*hype\*.

5\. \*\*`@seo-programmatic-engine`\*\* (`seo-engine.md`): Rotas dinâmicas multi-nicho, `sitemap.ts`, `robots.ts`, OpenGraph e JSON-LD (`ItemList`, `FAQPage`, `Product`, `SoftwareApplication`).

6\. \*\*`@qa-compliance-auditor`\*\* (`auditor.md`): Validação de links/UTMs, \*disclosures\* obrigatórios, segurança das rotas `/admin`, verificação de tipos (`npx tsc --noEmit`) e `docker compose build`.

7\. \*\*'nos agentes usa o modelo de ia do claude que sirva para essa tarefa'.



\---



\## 6. Integração com a API da Anthropic (`@anthropic-ai/sdk`)

\- \*\*Uso Exclusivo no Servidor / Scripts:\*\* Instanciar o cliente apenas em `src/lib/anthropic.ts` ou em `scripts/` usando `process.env.ANTHROPIC\_API\_KEY`. Nunca expor no cliente nem usar prefixo `NEXT\_PUBLIC\_`.

\- \*\*Modelos:\*\*

&#x20; - `claude-haiku-4-5`: Extração, estruturação rápida de fichas, atribuição de \*\*Tab\*\* e validações em lote de baixo custo.

&#x20; - `claude-sonnet-4-6`: Comparações aprofundadas, análise de trade-offs/ingredientes e sequências de e-mail.

\- \*\*Validação \& Resiliência:\*\* Validar saídas com `zod`, aplicar \*retry\* com \*exponential backoff\* em `429` / `5xx` e registar cada execução na tabela `AgentRun` do PostgreSQL.



\---



\## 7. Estrutura de Pastas Esperada

```text

├── .claude/

│   └── agents/

│       ├── architect.md

│       ├── ui-designer.md

│       ├── ai-worker.md

│       ├── copywriter.md

│       ├── seo-engine.md

│       └── auditor.md

├── prisma/

│   └── schema.prisma

├── src/

│   ├── app/

│   │   ├── \[niche]/           # Portal público com Tabs, comparadores e ferramentas

│   │   ├── admin/             # Dashboard privado (vendas, cliques, agentes, tabs/produtos)

│   │   └── api/

│   │       ├── outbound/\[id]/ # Rastreio de cliques + redirect 302 com UTMs

│   │       ├── webhooks/affiliate/ # Receção de vendas/comissões S2S

│   │       └── admin/         # Endpoints protegidos de métricas, agentes e catálogo

│   ├── components/

│   │   ├── portal/            # TabsNav, ProductCard, ComparisonView, Disclosure

│   │   └── admin/             # SalesStats, AgentRunsTable, TriggerAgentModal, CatalogManager

│   └── lib/

│       ├── prisma.ts          # Singleton PrismaClient

│       ├── anthropic.ts       # Cliente @anthropic-ai/sdk + retry + registo AgentRun

│       └── auth.ts            # Autenticação da área /admin

├── scripts/

│   ├── enrich-catalog.ts      # Pipeline batch via API da Anthropic -> PostgreSQL

│   └── validate-catalog.ts    # Auditoria de links, UTMs e disclosures

├── Dockerfile

├── docker-compose.yml

├── .env.example

└── CLAUDE.md

