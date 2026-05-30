# syntax=docker/dockerfile:1
# Astro SSR (@astrojs/node standalone). Builder ставит devDependencies для сборки; runner — только prod.

ARG NODE_MAJOR=22

FROM node:${NODE_MAJOR}-bookworm AS builder

WORKDIR /app

RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 make g++ \
  && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./

ENV NODE_ENV=development
RUN npm ci

COPY . .

ENV ASTRO_TELEMETRY_DISABLED=1
ENV ASTRO_DOCKER=1
ENV DOCKER_BUILD=1
ENV DATABASE_URL=file:/tmp/ordo-docker-build.sqlite
ENV NODE_OPTIONS=--max-old-space-size=4096

RUN mkdir -p /app/data /tmp \
  && sed -i 's/\r$//' /app/scripts/docker-astro-build.sh \
  && chmod +x /app/scripts/docker-astro-build.sh \
  && /app/scripts/docker-astro-build.sh

FROM node:${NODE_MAJOR}-bookworm-slim AS runner

WORKDIR /app

RUN apt-get update \
  && apt-get upgrade -y \
  && rm -rf /var/lib/apt/lists/*

ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=4321

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/public ./public

COPY docker-entrypoint.sh /docker-entrypoint.sh
RUN sed -i 's/\r$//' /docker-entrypoint.sh \
  && chmod +x /docker-entrypoint.sh

RUN mkdir -p /app/data /app/public/uploads

COPY --from=builder /app/public/uploads /opt/ordo-seed/public-uploads

EXPOSE 4321

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "const p=process.env.PORT||4321;fetch('http://127.0.0.1:'+p+'/').then(r=>process.exit(r.ok||r.status===404?0:1)).catch(()=>process.exit(1))"

# Не «ENTRYPOINT sh»: исполняется скрипт с shebang #!/bin/sh — он один раз подготавливает том uploads (seed из образа), затем exec node (PID 1 = Node).
ENTRYPOINT ["/docker-entrypoint.sh"]
CMD ["node", "./dist/server/entry.mjs"]
