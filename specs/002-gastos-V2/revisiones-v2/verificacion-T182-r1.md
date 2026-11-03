---
tipo: verificacion
objetivo: T182
rango: 5b179f4
veredicto: APROBADO
bloqueantes: 0
antes_siguiente_fase: 0
menores: 0
---

# Revisión T182 · 5b179f4

## Resumen
He revisado el commit `5b179f4`, que corrige el único hallazgo pendiente del control de T182 (H-01). Toca solo `apps/api/test/aislamiento.spec.ts`. Ahora los cuatro casos de categoría ajena exigen `400` y `codigo` `CATEGORIA_NO_VALIDA`, y el caso de mover ya no sale en silencio. Lint, las pruebas de API y web y los typecheck se comportan como antes: el commit no introduce ningún fallo nuevo.

## Estado de los hallazgos anteriores
| Hallazgo | Gravedad | Estado | Commit |
|---|---|---|---|
| H-01 · Las aserciones de categoría ajena aceptan cualquier rechazo y no distinguen ajena de inexistente | Corregir antes de la siguiente fase | Corregido | `5b179f4` |
| H-02 · No se prueba la edición de un movimiento propio con una categoría ajena | Menor | No se corrige en este ciclo (registro de menores) | — |
| H-03 · El caso del filtro no puede fallar por una fuga de la dueña | Menor | No se corrige en este ciclo (registro de menores) | — |

**Detalle de H-01:**
- **Categoría de un movimiento** (`aislamiento.spec.ts:591-629`) y **madre en el alta** (`:856-890`): se exigen `400` y `CATEGORIA_NO_VALIDA`. Además, se comparan con la respuesta a un código propio inexistente (`99999999`, del rango de las propias) y se comprueba que el `codigo` y el `mensaje` coinciden.
- **Madre al mover** (`:914-939`): se exigen `400` y `CATEGORIA_NO_VALIDA`. El `if (!subcatA) return;` se ha sustituido por `expect(subcatA).toBeDefined()`, así que el caso ya no puede pasar sin aserción.
- **Destino de recategorización** (`:959-983`): se exigen `400` y `CATEGORIA_NO_VALIDA`.
- **Tipo:** las categorías propias de A y de B son de tipo `gasto` (`:126-143`). El rechazo, por tanto, se debe a la dueña y no a un cruce de tipo.
- **Matiz:** en mover y en recategorización no se compara con un código inexistente. Aun así, la respuesta queda fijada a la única que admite el contrato (`openapi.yaml:724-727` y `:834-836`). Eso basta para detectar la regresión que describía H-01: un `404` o cualquier otro código para la ajena. No lo cuento como pendiente.

## Hallazgos
Sin hallazgos.

## Comprobaciones de la constitución
- **I · Aislamiento:** cumple. El commit solo endurece las aserciones de la prueba que vigila este principio, y no toca código de producción.
- **II · Secretos:** cumple. El commit no añade secretos ni toca `.env`.
- **III · Importes:** cumple. Los importes de la prueba siguen viajando como cadena (`'10.00'`).
- **IV · Errores sin filtración:** cumple. Ahora la prueba verifica que `CATEGORIA_NO_VALIDA` no distingue entre una categoría ajena y una inexistente, en el alta de movimiento y en el alta de categoría propia.
- **V · Contrato compartido:** cumple. No se declaran tipos nuevos que crucen la frontera HTTP.
- **VI · Mobile-first:** no aplica, porque el commit no toca el frontend.
- **VII · Migraciones:** cumple, porque el commit no toca el esquema.
- **VIII · Especificación primero:** cumple. Solo cambia la prueba exigida por T182.

## Criterios de terminación
| Tarea | ¿Se cumple? | Nota |
|---|---|---|
| T182 | Sí | Los cuatro papeles de una categoría ajena fijan ahora la respuesta del contrato, `400 CATEGORIA_NO_VALIDA`. En dos de ellos se comprueba además que es indistinguible de un código inexistente. Las limitaciones de H-02 y H-03 son menores y quedan en el registro. |

## Lo que no he podido comprobar
- **Pruebas:** `pnpm --filter api test` pasa: 49 ficheros y 498 pruebas. Las trazas de pila de la salida pertenecen a errores registrados durante pruebas que pasan. `pnpm --filter web test` pasa: 35 ficheros y 414 pruebas.
- **Lint y typecheck:**
  - `pnpm lint` pasa y `pnpm --filter web typecheck` pasa.
  - `pnpm --filter api typecheck` falla en `lista.repository.spec.ts`, `cascada.spec.ts`, `importes.spec.ts` y `categorias.propias.spec.ts`. Son los mismos errores ya registrados como M-05, M-13, M-25 y M-27, y ninguno está en `aislamiento.spec.ts`.
  - Se me denegó el comando `pnpm --filter api typecheck 2>&1 | grep -E "error TS" | sed -E 's/\(.*//' | sort | uniq -c`. Lo repetí sin `sed` y obtuve la lista completa.
- **Forma del commit:** es un commit propio, con el identificador `T182` y la nota «(revisión T182)», como pide `AGENTS.md`.
