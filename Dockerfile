# syntax=docker/dockerfile:1
FROM node:24-bookworm-slim AS base
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app

FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npx prisma generate && npm run build

FROM base AS runner
# osmium filtra os extratos do OpenStreetMap (lista de empresas da prospeção)
RUN apt-get update && apt-get install -y --no-install-recommends osmium-tool && rm -rf /var/lib/apt/lists/*
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0 VIDEO_DIR=/app/data/videos
RUN groupadd -g 1001 nodejs && useradd -u 1001 -g nodejs -M -s /usr/sbin/nologin nextjs
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
# Cliente gerado + CLI global para `migrate deploy` no arranque (manter versão = package.json)
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma/client ./node_modules/@prisma/client
COPY --from=builder /app/prisma ./prisma
RUN npm install -g prisma@6.19.3 && npm cache clean --force
# volume de dados (extratos do OpenStreetMap; o nome "videos" ficou do projeto anterior): criada aqui para o volume nomeado herdar o dono nextjs
RUN mkdir -p /app/data/videos && chown -R nextjs:nodejs /app/data
USER nextjs
EXPOSE 3000
CMD ["sh", "-c", "prisma migrate deploy && node server.js"]
