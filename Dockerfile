# syntax=docker/dockerfile:1

# ---- 1) install dependencies (cached until package*.json changes) ----
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# ---- 2) build ----
FROM node:22-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# The build prerenders pages, which queries the database, so it needs the env
# file. A BuildKit *secret* is mounted only for this one command: it is never
# written into an image layer (unlike ARG/ENV, which anyone can read with
# `docker history`).
RUN --mount=type=secret,id=dotenv,target=/app/.env.production.local npm run build

# ---- 3) minimal runtime image ----
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0
# Never run as root inside the container.
RUN addgroup -S nodejs && adduser -S nextjs -G nodejs
# `output: "standalone"` produces a self-contained server with only the needed files.
COPY --from=build --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=build --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=build --chown=nextjs:nodejs /app/public ./public
USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
