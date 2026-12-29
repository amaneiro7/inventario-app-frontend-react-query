# syntax=docker/dockerfile:1

# --- Etapa 1: Base Node 22 + pnpm ---
FROM node:22-slim AS base

ENV PNPM_HOME="/pnpm"
ENV PNPM_STORE_DIR="/pnpm/store"
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
ENV PATH="$PNPM_HOME:$PATH"

RUN corepack enable && corepack prepare pnpm@12.26.0 --activate

WORKDIR /app

# --- Etapa 2: Build ---
FROM base AS builder

# Copiamos solo los manifiestos para aprovechar el caché de dependencias
COPY package.json pnpm-lock.yaml ./

# Instalamos dependencias con store cacheado en BuildKit y sin scripts innecesarios
# --config.minimumReleaseAge=0 evita rechazar paquetes recién publicados que ya están fijados en pnpm-lock.yaml
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile --ignore-scripts --store-dir=/pnpm/store --config.minimumReleaseAge=0

# Copiamos únicamente los archivos necesarios para compilar
ARG BUILD_MODE=production
COPY tsconfig*.json vite.config.ts postcss.config.js index.html .env.${BUILD_MODE} ./
COPY public ./public
COPY src ./src

# Compilamos reutilizando caché incremental de TypeScript (.tsbuildinfo) y omitiendo re-verificar deps en red
RUN --mount=type=cache,id=tsbuildinfo,target=/app/node_modules/.tmp \
    pnpm --config.verifyDepsBeforeRun=false exec tsc -b && pnpm --config.verifyDepsBeforeRun=false exec vite build --mode ${BUILD_MODE}

# --- Etapa 3: Runner (Imagen Final ligera) ---
FROM nginx:alpine

# Copiamos los archivos construidos desde la etapa 'builder' al directorio web de Nginx
COPY --from=builder /app/dist /usr/share/nginx/html
# Copiamos nuestra configuración personalizada de Nginx para soportar React Router
COPY nginx/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
