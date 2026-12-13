# syntax=docker/dockerfile:1

# --- Etapa 1: Build ---
FROM oven/bun:1-slim AS builder

WORKDIR /app

# Copiamos solo los archivos de dependencias para aprovechar el caché de Docker
COPY package.json bun.lock ./

# Instalamos dependencias usando el caché persistente de Bun en BuildKit
RUN --mount=type=cache,id=bun,target=/root/.bun/install/cache \
    bun install --frozen-lockfile

# Copiamos únicamente los archivos necesarios para la compilación
# (cambios en nginx/, docs o linters no invalidan la capa de build)
COPY tsconfig*.json vite.config.ts postcss.config.js index.html .env.production ./
COPY public ./public
COPY src ./src

# Construimos la aplicación reutilizando el caché incremental de TypeScript (.tsbuildinfo)
RUN --mount=type=cache,id=tsbuildinfo,target=/app/node_modules/.tmp \
    bun run build

# --- Etapa 2: Runner (Imagen Final) ---
# Usamos una imagen ligera de Nginx para servir los archivos estáticos
FROM nginx:alpine

# Copiamos los archivos construidos desde la etapa 'builder' al directorio web de Nginx
COPY --from=builder /app/dist /usr/share/nginx/html
# Copiamos nuestra configuración personalizada de Nginx para soportar React Router
COPY nginx/nginx.conf /etc/nginx/conf.d/default.conf

# Exponemos el puerto 80, que Nginx usa por defecto
EXPOSE 80
