#!/bin/sh
set -eu

DIR_RAIZ=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
PROYECTO=${COMPOSE_PROJECT_NAME:-$(basename -- "$DIR_RAIZ" | tr '[:upper:]' '[:lower:]')}

contenedores=$(docker ps -q \
  --filter "health=unhealthy" \
  --filter "label=com.docker.compose.project=${PROYECTO}")

if [ -z "$contenedores" ]; then
  exit 0
fi

for id in $contenedores; do
  nombre=$(docker inspect --format '{{.Name}}' "$id" | sed 's|^/||')
  printf 'Reiniciando contenedor unhealthy: %s (%s)\n' "$nombre" "$id"
  docker restart "$id"
done
