# Medusa backend: API server, background worker and the staff admin.
# Built by deploy/scripts/deploy.sh. See docs/deployment.md.

FROM node:25-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
# The admin is a static app, so its API address is fixed at build time.
ARG MEDUSA_BACKEND_URL=https://admin.richandrare.hk
ARG ADMIN_PATH=/app
ENV MEDUSA_BACKEND_URL=$MEDUSA_BACKEND_URL \
    ADMIN_PATH=$ADMIN_PATH \
    MEDUSA_DISABLE_TELEMETRY=true
RUN npx medusa build

FROM node:25-bookworm-slim AS runtime
ENV NODE_ENV=production \
    MEDUSA_DISABLE_TELEMETRY=true \
    PORT=9000
WORKDIR /app
COPY --from=build --chown=node:node /app/.medusa/server ./
# medusa build only compiles code. The seed script also needs its data files and photos.
COPY --from=build --chown=node:node /app/src/scripts/data ./src/scripts/data
RUN npm ci --omit=dev --no-audit --no-fund && npm cache clean --force \
 && mkdir -p /app/static && chown node:node /app/static
USER node
EXPOSE 9000
HEALTHCHECK --interval=10s --timeout=5s --start-period=60s --retries=6 \
  CMD node -e "fetch('http://127.0.0.1:9000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["npx", "--no-install", "medusa", "start"]
