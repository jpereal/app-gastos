#!/usr/bin/env bash
# Comprobación de la imagen de producción de la API (D-31, DP-57).
# Verifica:
# 1. Que no se resuelvan prisma, typescript ni @prisma/engines (poda de utillaje).
# 2. Que sí se resuelva el cliente de Prisma generado (@prisma/client).
# 3. Que con la composición levantada responda 200 en /api/health.

set -euo pipefail

IMAGE_NAME="app-gastos-api:comprobacion"
HEALTH_URL="${HEALTH_URL:-http://localhost:8080/api/health}"

echo "==> 1. Construyendo la imagen Docker de la API..."
docker build -f apps/api/Dockerfile -t "$IMAGE_NAME" .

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

echo "==> 4. Comprobando sonda de salud /api/health con la composición levantada..."
HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$HEALTH_URL" || true)

if [ "$HTTP_STATUS" != "200" ]; then
  echo "ERROR: la sonda $HEALTH_URL devolvió HTTP '$HTTP_STATUS' (se esperaba 200)." >&2
  echo "Asegúrate de tener levantada la composición completa con: docker compose -f docker-compose.completo.yml up -d" >&2
  exit 1
fi
echo "  ✓ $HEALTH_URL responde 200 OK"

echo "==> Comprobación completada con éxito."
