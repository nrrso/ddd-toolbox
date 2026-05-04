# ---- Stage 1: Dependencies ----
FROM node:22-alpine AS deps

RUN corepack enable && corepack prepare pnpm@9 --activate

WORKDIR /app

# Copy dependency manifests first for layer caching
COPY package.json pnpm-lock.yaml .npmrc ./
COPY apps/ddd-toolbox/package.json apps/ddd-toolbox/package.json

# Install dependencies, skipping lifecycle scripts (husky needs .git)
RUN pnpm install --frozen-lockfile --ignore-scripts && \
    cd apps/ddd-toolbox && pnpm install

# ---- Stage 2: Build ----
FROM node:22-alpine AS build

RUN corepack enable && corepack prepare pnpm@9 --activate

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/ddd-toolbox/node_modules ./apps/ddd-toolbox/node_modules

# Copy full source (needed for TypeScript path alias resolution)
COPY . .

# Optional build-time env vars (baked into static output)
ARG UMAMI_WEBSITE_ID=""
ARG TLDRAW_LICENSE_KEY=""
ENV UMAMI_WEBSITE_ID=$UMAMI_WEBSITE_ID
ENV TLDRAW_LICENSE_KEY=$TLDRAW_LICENSE_KEY

RUN npx nx build ddd-toolbox

# ---- Stage 3: Serve ----
FROM caddy:2-alpine AS serve

COPY --from=build /app/apps/ddd-toolbox/dist /srv

COPY <<'CADDYFILE' /etc/caddy/Caddyfile
:8080 {
    root * /srv
    file_server
    encode gzip

    try_files {path} {path}.html /index.html

    @static path *.js *.css *.png *.jpg *.jpeg *.gif *.svg *.ico *.woff *.woff2
    header @static Cache-Control "public, max-age=31536000, immutable"
}
CADDYFILE

EXPOSE 8080
