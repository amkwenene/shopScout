# syntax=docker/dockerfile:1

# ---------------------------------------------------------------------------
# 1. Install all dependencies (cached unless package manifests change)
# ---------------------------------------------------------------------------
FROM node:22-bookworm-slim AS deps
WORKDIR /app
ENV NODE_ENV=development

RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
COPY client/package.json ./client/package.json
COPY server/package.json ./server/package.json
RUN npm ci --no-audit --no-fund

# ---------------------------------------------------------------------------
# 2. Generate the Prisma client and build the React application
# ---------------------------------------------------------------------------
FROM deps AS builder
WORKDIR /app
COPY . .

RUN npx prisma generate --schema=server/prisma/schema.prisma
RUN npm run build -w client

# ---------------------------------------------------------------------------
# 3. Minimal production runtime
# ---------------------------------------------------------------------------
FROM node:22-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production

RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
COPY client/package.json ./client/package.json
COPY server/package.json ./server/package.json

# Production dependencies include Prisma CLI (for `migrate deploy`) and the
# generated client engine copied from the builder below.
RUN npm ci --omit=dev --no-audit --no-fund

COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma/client ./node_modules/@prisma/client
COPY --from=builder /app/server ./server
COPY --from=builder /app/client/dist ./client/dist

RUN rm -rf server/tests server/.env server/.env.example \
    && mkdir -p server/uploads \
    && chown -R node:node /app

USER node

ENV PORT=5000 \
    CLIENT_DIST_PATH=/app/client/dist \
    UPLOAD_DIR=/app/server/uploads

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=25s --retries=3 \
    CMD node -e "fetch('http://127.0.0.1:5000/api/health').then((res) => process.exit(res.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["sh", "-c", "./node_modules/.bin/prisma migrate deploy --schema=server/prisma/schema.prisma && node server/prisma/seed.js && node server/src/server.js"]
