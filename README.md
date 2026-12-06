# Máquina de Vendas de Afiliados

Next.js 16 + Prisma + PostgreSQL. Produção na VPS Contabo com a base de dados no Supabase. Regras do projeto em [CLAUDE.md](CLAUDE.md), produto em [PRODUCT.md](PRODUCT.md), design em [DESIGN.md](DESIGN.md).

## Desenvolvimento local (Postgres em Docker)

```sh
cp .env.example .env        # preencher ADMIN_PASSWORD, SESSION_SECRET, WEBHOOK_SECRET, IP_HASH_SALT
docker compose -f docker-compose.yml -f docker-compose.local.yml up -d --build
# dados de exemplo (fictícios, só local):
docker compose -f docker-compose.yml -f docker-compose.local.yml exec -T db psql -U affiliate_admin -d affiliate_engine < prisma/sample-data.sql
```

Abrir http://127.0.0.1:3000/b2b-saas e http://127.0.0.1:3000/admin.

> Passwords com caracteres especiais (`"`, `<`, `@`, `#`…) partem o `.env` e o URL: dentro de `DATABASE_URL`/`DIRECT_URL` codificar em percentagem (`"` → `%22`, `<` → `%3C`, `@` → `%40`) ou usar uma password só com letras e números.

## Área /admin

- **Overview** (`/admin?days=7|30|90|all`): cliques outbound, conversões, receita confirmada/pendente, EPC, custo IA, rácio custo IA/receita e líquido, comparados com o período anterior e o total; produtos por receita; custo e execuções dos agentes (`AgentRun`).
- **Products**: filtros por secção/estado, publicar/pausar/rascunho numa linha, criar e editar (URL de afiliado, rede, PayPal, comissão, UTMs, specs `Rótulo: valor`).
- **Tabs**: criar, renomear, ordenar e apagar tabs vazias.
- **Agents**: disparo manual (precisa de `ANTHROPIC_API_KEY`). *Structure a new product* (`claude-haiku-4-5`) transforma texto colado num produto em rascunho; *Rewrite comparison copy* (`claude-sonnet-4-6`) reescreve o texto de um produto não publicado face aos concorrentes da mesma tab. Os agentes nunca publicam; cada execução fica em `AgentRun` com tokens e custo. Modelos e preços: `src/lib/anthropic.ts`.

Todas as ações de servidor voltam a validar a sessão (`requireAdmin`) além do `src/proxy.ts`.

## Produção (Contabo + Supabase)

1. No `.env` da VPS, colar em `DATABASE_URL` e `DIRECT_URL` a ligação **Session pooler** do botão *Connect* do Supabase (com a password da base de dados).
2. `docker compose up -d --build` — o contentor corre `prisma migrate deploy` no arranque.
3. Caddy/Nginx com TLS a fazer proxy para `127.0.0.1:3000`. Nunca expor a porta 3000.

## Verificações

```sh
npm test
npm run typecheck
```
