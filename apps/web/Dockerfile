# syntax=docker/dockerfile:1

# Etapa de compilación con Node.js 22 LTS y Corepack para pnpm 10
FROM node:22-bookworm-slim AS builder
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable && corepack prepare pnpm@10.17.1 --activate
WORKDIR /app

# Manifiestos para descarga previa y caché de dependencias (pnpm fetch)
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY packages/shared/package.json ./packages/shared/
COPY apps/web/package.json ./apps/web/

# Descargar paquetes del lockfile al almacén virtual (capa en caché)
RUN pnpm fetch

# Copiar código fuente
COPY tsconfig.base.json ./
COPY packages/shared ./packages/shared
COPY apps/web ./apps/web

# Instalar dependencias para la aplicación web
RUN pnpm install --offline --filter web...

# Compilación de la librería compartida y la aplicación web Angular con Tailwind 4 (T262, plan.md §5)
RUN pnpm --filter @gastos/shared build
RUN pnpm --filter web build --configuration production

# Etapa final: servidor nginx no privilegiado
FROM nginxinc/nginx-unprivileged:alpine-slim AS runner

# Copiar la configuración personalizada de Nginx para SPA
COPY --chown=101:101 apps/web/nginx.conf.template /etc/nginx/templates/default.conf.template

# Copiar los artefactos estáticos compilados de Angular
COPY --chown=101:101 --from=builder /app/apps/web/dist/web/browser /usr/share/nginx/html

EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]
