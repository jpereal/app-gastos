#!/usr/bin/env bash
# Comprobación de la imagen de producción de la API (D-31, DP-57).
# Verifica:
# 1. Que no se resuelvan prisma, typescript ni @prisma/engines (poda de utillaje).
# 2. Que sí se resuelva el cliente de Prisma generado (@prisma/client).
# 3. Que con la composición levantada responda 200 en /api/health con la imagen construida.

set -euo pipefail

IMAGE_NAME="app-gastos-api:comprobacion"
HEALTH_URL="${HEALTH_URL:-http://localhost:8080/api/health}"
COMPOSE_FILE="docker-compose.completo.yml"

echo "==> 1. Construyendo la imagen Docker de la API..."
docker build -f apps/api/Dockerfile -t "$IMAGE_NAME" .
BUILT_IMAGE_ID=$(docker inspect --format='{{.Id}}' "$IMAGE_NAME")

echo "==> 2. Comprobando exclusión de dependencias de desarrollo podadas..."
for pkg in prisma typescript @prisma/engines; do
  RESUELTO=$(docker run --rm "$IMAGE_NAME" node -e "
    function puedeResolver(nombre) {
      try { require.resolve(nombre); return true; } catch {}
      try { const p = [require.resolve('@prisma/client')]; require.resolve(nombre, { paths: p }); return true; } catch {}
      try { const p = [require.resolve('@prisma/client')]; require.resolve(nombre + '/package.json', { paths: p }); return true; } catch {}
      return false;
    }
    process.stdout.write(puedeResolver('$pkg') ? 'si' : 'no');
  ")
  if [ "$RESUELTO" = "si" ]; then
    echo "ERROR: el paquete '$pkg' no debería resolverse dentro de la imagen podada" >&2
    exit 1
  fi
  echo "  ✓ '$pkg' no se resuelve (correcto)"
done

echo "==> 3. Comprobando presencia del cliente Prisma generado..."
if ! docker run --rm "$IMAGE_NAME" node -e "require('@prisma/client')" > /dev/null 2>&1; then
  echo "ERROR: '@prisma/client' debe resolverse dentro de la imagen" >&2
  exit 1
fi
echo "  ✓ '@prisma/client' se resuelve correctamente"

echo "==> 4. Comprobando sonda de salud /api/health con la imagen recién construida..."
# Asegurar que la composición completa esté en marcha (comprueba web además de db
# para no darla por buena si solo está levantada la de desarrollo, que no tiene web)
if [ -z "$(docker compose -f "$COMPOSE_FILE" ps -q db 2>/dev/null)" ] || [ -z "$(docker compose -f "$COMPOSE_FILE" ps -q web 2>/dev/null)" ]; then
  echo "Levantando la composición completa..."
  docker compose -f "$COMPOSE_FILE" up -d
fi

# Etiquetar y recrear el servicio api con la imagen recién construida
docker tag "$IMAGE_NAME" app-gastos-api:latest
docker compose -f "$COMPOSE_FILE" up -d --no-deps --force-recreate api

# Verificar que el servicio api ejecuta exactamente la imagen construida
CONTAINER_API_ID=$(docker compose -f "$COMPOSE_FILE" ps -q api 2>/dev/null || true)
if [ -z "$CONTAINER_API_ID" ]; then
  echo "ERROR: el servicio 'api' no se pudo arrancar en la composición" >&2
  exit 1
fi

RUNNING_IMAGE_ID=$(docker inspect --format='{{.Image}}' "$CONTAINER_API_ID")
if [ "$RUNNING_IMAGE_ID" != "$BUILT_IMAGE_ID" ]; then
  echo "ERROR: el contenedor 'api' en ejecución ($RUNNING_IMAGE_ID) no coincide con la imagen recién construida ($BUILT_IMAGE_ID)" >&2
  exit 1
fi

# Esperar activamente a que la sonda responda 200 OK
ESPERA_MAXIMA=20
INTENTOS=0
HTTP_STATUS=""
while [ $INTENTOS -lt $ESPERA_MAXIMA ]; do
  HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$HEALTH_URL" 2>/dev/null || true)
  if [ "$HTTP_STATUS" = "200" ]; then
    break
  fi
  sleep 1
  INTENTOS=$((INTENTOS + 1))
done

if [ "$HTTP_STATUS" != "200" ]; then
  echo "ERROR: la sonda $HEALTH_URL devolvió HTTP '$HTTP_STATUS' tras $ESPERA_MAXIMA s (se esperaba 200)." >&2
  echo "La API no ha podido arrancar o responder con la imagen recién construida." >&2
  docker compose -f "$COMPOSE_FILE" logs --tail 30 api >&2 || true
  exit 1
fi
echo "  ✓ $HEALTH_URL responde 200 OK con la imagen recién construida ($BUILT_IMAGE_ID)"

echo "==> Comprobación completada con éxito."
