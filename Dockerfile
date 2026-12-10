# syntax=docker/dockerfile:1
# Debian (glibc): o Piper (voz dos vídeos) não corre em Alpine/musl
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

# Voz em inglês: Piper (MIT) + voz LJSpeech (dados em domínio público), versões fixas e verificadas por SHA-256
FROM base AS piper
ARG PIPER_URL=https://github.com/rhasspy/piper/releases/download/2023.11.14-2/piper_linux_x86_64.tar.gz
ARG VOICE_URL=https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/en/en_US/ljspeech/high
RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/* \
 && cd /opt && mkdir voices \
 && curl -fsSL -o piper.tgz "$PIPER_URL" \
 && curl -fsSL -o voices/en_US-ljspeech-high.onnx "$VOICE_URL/en_US-ljspeech-high.onnx" \
 && curl -fsSL -o voices/en_US-ljspeech-high.onnx.json "$VOICE_URL/en_US-ljspeech-high.onnx.json" \
 && echo "a50cb45f355b7af1f6d758c1b360717877ba0a398cc8cbe6d2a7a3a26e225992  piper.tgz" > sums \
 && echo "5d4f08ba6a2a48c44592eed3ce56bf85e9de3dd4e20df90541ae68a8310c029a  voices/en_US-ljspeech-high.onnx" >> sums \
 && echo "7e1f4634af596d83cca997fb7a931ba80b70f8a316a2655ee69c55365e0ace14  voices/en_US-ljspeech-high.onnx.json" >> sums \
 && sha256sum -c sums \
 && tar -xzf piper.tgz && rm piper.tgz sums && mv voices piper/voices

FROM base AS runner
# ffmpeg compõe os vídeos; fonts-dejavu-core dá o tipo de letra (normal e negrito) aos frames
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg fonts-dejavu-core osmium-tool && rm -rf /var/lib/apt/lists/*
COPY --from=piper /opt/piper /opt/piper
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0 VIDEO_DIR=/app/data/videos \
    VIDEO_FONT_DIR=/usr/share/fonts/truetype/dejavu \
    PIPER_PATH=/opt/piper/piper PIPER_VOICE=/opt/piper/voices/en_US-ljspeech-high.onnx
RUN groupadd -g 1001 nodejs && useradd -u 1001 -g nodejs -M -s /usr/sbin/nologin nextjs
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
