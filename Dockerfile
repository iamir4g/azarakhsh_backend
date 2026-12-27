# syntax=docker/dockerfile:1.7

FROM node:26-alpine AS base
RUN apk add --no-cache libc6-compat
RUN npm install -g pnpm@12.29.0
WORKDIR /app

# ---- Dependencies ----
FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

# ---- Build ----
FROM base AS builder
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Build-time placeholders; runtime values come from env_file in compose.
ENV PAYLOAD_SECRET=build-time-placeholder
ENV DATABASE_URI=postgres://placeholder:placeholder@localhost:5432/placeholder
RUN pnpm build

# ---- Runtime ----
FROM base AS runner
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV MEDIA_DIR=/data/media
WORKDIR /app

RUN addgroup -S anbs && adduser -S anbs -G anbs \
  && mkdir -p /data/media /app/.next/cache \
  && chown -R anbs:anbs /data /app

COPY --from=builder --chown=anbs:anbs /app/node_modules ./node_modules
COPY --from=builder --chown=anbs:anbs /app/.next ./.next
COPY --from=builder --chown=anbs:anbs /app/package.json ./package.json
COPY --from=builder --chown=anbs:anbs /app/next.config.ts ./next.config.ts
COPY --from=builder --chown=anbs:anbs /app/tsconfig.json ./tsconfig.json
COPY --from=builder --chown=anbs:anbs /app/src ./src
COPY --from=builder --chown=anbs:anbs /app/scripts ./scripts
COPY --from=builder --chown=anbs:anbs /app/migrations ./migrations

USER anbs
EXPOSE 3000

CMD ["pnpm", "start"]
