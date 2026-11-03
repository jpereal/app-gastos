---
tipo: verificacion
objetivo: T154
rango: T154-T154
veredicto: APROBADO
bloqueantes: 0
antes_siguiente_fase: 0
menores: 0
---

# Revisión T154 · T154-T154

## Resumen
He revisado los dos commits de corrección posteriores a `d7e0c6b`: `6e24bff` y `4571fad`. Los dos hallazgos que había que corregir antes de la siguiente fase (H-01 y H-02) están corregidos. Ahora el patrón solo deja leer las reglas y consultar Prisma a través de `ejecutarConBloqueo`, con el filtro de la persona bloqueada. Las correcciones no rompen nada: lint, pruebas del API y pruebas del frontend pasan.

## Estado de los hallazgos anteriores
| Hallazgo | Gravedad | Estado | Commit |
|---|---|---|---|
| H-01 · Lecturas de reglas disponibles fuera del bloqueo | Corregir antes de la siguiente fase | Corregido | `6e24bff` |
| H-02 · `CategoriasTransaccional.client` expone el cliente de Prisma sin filtro de dueña | Corregir antes de la siguiente fase | Corregido | `4571fad` |
| H-03 · `FOR UPDATE` frente a `FOR NO KEY UPDATE` | Menor | No se cuenta en este ciclo (pendiente de decisión en la especificación) | — |

- **H-01:** `6e24bff` quita `contarPorTipo` y `buscarPropiaPorCodigo` de `CategoriasRepository`. El repositorio inyectable (`apps/api/src/categorias/categorias.repository.ts:137-159`) ya solo expone `ejecutarConBloqueo`. Las lecturas que sirven para comprobar reglas solo están en `CategoriasTransaccional`, y todas filtran por `this.idUser`. Se han retirado las dos pruebas unitarias de los métodos eliminados. La prueba de integración `apps/api/test/categorias.bloqueo.spec.ts:141-156` ahora hace las mismas comprobaciones de aislamiento a través de `ejecutarConBloqueo`, y no ha perdido cobertura de Principio I. En `apps/api` no queda ninguna referencia a los métodos retirados.
- **H-02:** `4571fad` quita el getter `client`. `tx` sigue siendo `private readonly` y no hay ningún otro camino al `Prisma.TransactionClient`. En `apps/api` no queda ningún uso de `.client`.

## Hallazgos
Sin hallazgos.

## Comprobaciones de la constitución
- **Principio I · Aislamiento:** cumple. Todos los métodos de `CategoriasTransaccional` filtran por la persona bloqueada, y el cliente transaccional ya no se expone. Los cambios no añaden ninguna ruta.
- **Principio II · Secretos:** cumple. `git log --all --full-history -- .env` sale vacío y los commits solo borran código o cambian pruebas.
- **Principio III · Importes:** no aplica; los cambios no tocan importes.
- **Principio IV · Errores:** no aplica; los cambios no tocan el manejo de errores.
- **Principio V · Contrato compartido:** cumple; no se declara ningún tipo nuevo.
- **Principio VI · Mobile-first:** no aplica; los cambios son del backend.
- **Principio VII · Migraciones:** cumple; los cambios no tocan el esquema.
- **Principio VIII · Especificación primero:** cumple. Se han retirado los dos métodos que no tenían requisito, y no se ha añadido nada.

## Criterios de terminación
| Tarea | ¿Se cumple? | Nota |
|---|---|---|
| T154 | Sí | Toda operación pasa por `ejecutarConBloqueo`, que empieza con `SELECT 1 FROM f_usuario WHERE id_user = ${idUser}::uuid FOR UPDATE`, parametrizado y dentro de `$transaction`. Las reglas solo se pueden leer después del bloqueo. Cada corrección es un commit propio, con el identificador `T154` y la nota «(revisión T154)». `pnpm lint` pasa. `pnpm --filter api test` da 45 ficheros y 390 pruebas superadas: dos menos que antes, que son las dos unitarias retiradas con los métodos. `pnpm --filter web test` da 28 ficheros y 334 pruebas superadas. |

## Lo que no he podido comprobar
- El interbloqueo de H-03 sigue sin reproducirse, por el mismo motivo que en el informe anterior: el entorno solo permite un `psql -c` cada vez. Además, no es objeto de este ciclo.
