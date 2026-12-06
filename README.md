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

## Produção (Contabo + Supabase)

1. No `.env` da VPS, colar em `DATABASE_URL` e `DIRECT_URL` a ligação **Session pooler** do botão *Connect* do Supabase (com a password da base de dados).
2. `docker compose up -d --build` — o contentor corre `prisma migrate deploy` no arranque.
3. Caddy/Nginx com TLS a fazer proxy para `127.0.0.1:3000`. Nunca expor a porta 3000.

## Verificações

```sh
npm test
npm run typecheck
```
