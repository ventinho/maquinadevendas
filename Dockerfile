# syntax=docker/dockerfile:1
FROM node:24-alpine AS base
RUN apk add --no-cache openssl libc6-compat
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
# ffmpeg compõe os vídeos; font-dejavu dá o tipo de letra (normal e negrito) aos frames
RUN apk add --no-cache ffmpeg font-dejavu
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0 VIDEO_DIR=/app/data/videos
RUN addgroup -S -g 1001 nodejs && adduser -S -u 1001 -G nodejs nextjs
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
# Cliente gerado + CLI global para `migrate deploy` no arranque (manter versão = package.json)
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma/client ./node_modules/@prisma/client
COPY --from=builder /app/prisma ./prisma
RUN npm install -g prisma@6.19.3 && npm cache clean --force
# volume dos vídeos: criada aqui para o volume nomeado herdar o dono nextjs
RUN mkdir -p /app/data/videos && chown -R nextjs:nodejs /app/data
USER nextjs
EXPOSE 3000
CMD ["sh", "-c", "prisma migrate deploy && node server.js"]
