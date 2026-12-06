# syntax=docker/dockerfile:1

# Etapa base con Node.js 22 LTS y Corepack para pnpm 10
FROM node:22-bookworm-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable && corepack prepare pnpm@10.17.1 --activate
WORKDIR /app

# Etapa de compilación con herramientas nativas para argon2
FROM base AS builder
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

# Manifiestos para descarga previa y caché de dependencias (pnpm fetch)
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY packages/shared/package.json ./packages/shared/
COPY apps/api/package.json ./apps/api/

# Descargar paquetes del lockfile al almacén virtual (capa en caché)
RUN pnpm fetch

# Copiar código fuente
COPY tsconfig.base.json ./
COPY packages/shared ./packages/shared
COPY apps/api ./apps/api

# Instalar y vincular dependencias desde el almacén virtual sin conexión
RUN pnpm install --offline --filter api...

# Compilación de shared, cliente Prisma y API NestJS
RUN pnpm --filter @gastos/shared build
RUN pnpm --filter api exec prisma generate
RUN pnpm --filter api build

# Aislar el despliegue de la API exclusivamente con dependencias de producción
RUN pnpm --filter api --legacy --prod deploy /prod/api

# Generar el cliente Prisma de producción dentro del despliegue aislado
RUN cd /prod/api && /app/apps/api/node_modules/.bin/prisma generate --schema=prisma/schema.prisma

# Podar utillaje de desarrollo arrastrado como peer dependencies (prisma CLI, typescript, @prisma/engines)
RUN rm -rf /prod/api/node_modules/.bin/prisma \
           /prod/api/node_modules/.bin/tsc \
           /prod/api/node_modules/.bin/tsserver \
           /prod/api/node_modules/prisma \
           /prod/api/node_modules/typescript \
           /prod/api/node_modules/@prisma/engines \
           /prod/api/node_modules/.pnpm/prisma@* \
           /prod/api/node_modules/.pnpm/typescript@* \
           /prod/api/node_modules/.pnpm/@prisma+engines@*

# Etapa para migrar y sembrar un entorno desplegado (D-53); no se despliega como servicio
FROM builder AS migrador
CMD ["sh", "-c", "pnpm --filter api exec prisma migrate deploy && pnpm --filter api exec prisma db seed"]

# Etapa final de producción mínima
FROM node:22-bookworm-slim AS runner
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    openssl \
    && rm -rf /var/lib/apt/lists/*

ENV NODE_ENV=production
ENV PORT=3000

# Usuario no privilegiado predefinido en la imagen de Node
USER node

# Copiar el paquete aislado de producción y el delimitador del monorepo
COPY --chown=node:node --from=builder /app/pnpm-workspace.yaml ./
COPY --chown=node:node --from=builder /prod/api ./

EXPOSE 3000

CMD ["node", "dist/main"]
