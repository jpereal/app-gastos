---
tipo: control
objetivo: T161
rango: T161
veredicto: CORREGIR
bloqueantes: 1
antes_siguiente_fase: 0
menores: 0
---

# Revisión T161 · T161

## Resumen
He revisado el commit `959c7e4` (T161: eliminar o desactivar una rama), contrastándolo con el `DELETE /categorias/propias/{codCategoria}` del contrato y con RF-162, RF-165 a RF-170 y RN-020. La lógica del servicio cumple el contrato: cuenta los movimientos dentro de la transacción bloqueada, tiene los tres desenlaces, valida el destino y devuelve 404 para una categoría del sistema o ajena. Pero el commit añade también cuatro métodos a `CategoriasRepository` que usan `this.tx` y `this.idUser`, y esa clase no tiene esas propiedades. Con TypeScript `strict` el código de la API deja de compilar.

## Hallazgos
### H-01 · Bloqueante · Métodos duplicados en CategoriasRepository que no compilan
- **Tarea:** T161
- **Dónde:** `apps/api/src/categorias/categorias.repository.ts:341-399`
- **Qué falla:** `contarMovimientosEnRama`, `recategorizarMovimientos`, `desactivarRama` y `eliminarRama` están copiados tal cual en `CategoriasRepository`. Esa clase solo tiene `prisma`, sin `tx` ni `idUser`, así que hay al menos ocho accesos a propiedades que no existen (TS2339). Ninguna parte del código llama a estas copias.
- **Por qué importa:** `nest build` y el arranque con `start:dev` fallan por errores de tipo, y con ellos la imagen Docker. Ni `pnpm lint` ni Vitest comprueban tipos, y por eso pasan las dos cosas. Además es código sin tarea ni requisito (Principio VIII). Si alguien las llegara a usar, serían escrituras de categorías fuera de la transacción con bloqueo por persona (D-26).
- **Propuesta de solución:** quitar las cuatro copias de `CategoriasRepository` y dejar solo las de `CategoriasTransaccional`, que son las que usa el servicio. Después, confirmar que el typecheck de la API pasa sin errores.

## Comprobaciones de la constitución
- **I · Aislamiento por usuario:** cumple. El controlador toma el usuario de `@Sujeto()` y no de la petición. `buscarPropia`, `obtenerRama`, el recuento, la recategorización, la desactivación y el borrado filtran todos por la persona bloqueada. `buscarMadre` limita el destino a `idUser IS NULL` o a la persona, y por eso un destino ajeno da `CATEGORIA_NO_VALIDA`. Una categoría ajena o del sistema como objetivo da `404`.
- **II · Secretos:** cumple. `git log --all --full-history -- .env` sale vacío y el commit no añade ningún secreto.
- **III · Importes:** cumple. El commit no toca importes.
- **IV · Errores sin filtración:** cumple. Los errores salen con la envoltura de `ErrorAplicacionException`. Destino inexistente, ajeno o de otro tipo comparten código y mensaje. El mensaje distinto para «de la propia rama» habla de datos de la misma persona y no revela nada.
- **V · Contrato compartido:** cumple. `CategoriaPropiaEliminacion` y `ResultadoEliminacionCategoria` vienen de `@gastos/shared`, y el DTO implementa la interfaz compartida.
- **VI · Mobile-first:** no aplica. El commit no toca el frontend.
- **VII · Migraciones:** cumple. No hay cambios de esquema.
- **VIII · La especificación precede al código:** no cumple, por H-01.

## Criterios de terminación
| Tarea | ¿Se cumple? | Nota |
|---|---|---|
| T161 | No | El comportamiento cumple el criterio: el recuento va dentro de `ejecutarConBloqueo`, sin movimientos se borra de nietas a raíz ignorando el destino, con destino válido se recategoriza todo y se borra, sin destino se desactiva la rama entera, destino de la rama, de otro tipo o ajeno da `400 CATEGORIA_NO_VALIDA`, desactivado da `409`, y todo va en una sola transacción. Las pruebas de integración lo cubren y pasan. Pero la API no compila por H-01, así que la tarea no se puede dar por terminada |

## Lo que no he podido comprobar
- No he podido lanzar el typecheck: tanto `pnpm --filter api exec tsc --noEmit -p tsconfig.json` como `pnpm --filter api typecheck` se denegaron. H-01 sale de leer el código: `CategoriasRepository` solo declara `prisma` en su constructor, así que no hay duda de que existen esos errores de tipo.
- Atomicidad ante un fallo después de escribir: la prueba de atomicidad falla en la validación del destino, antes de cualquier escritura. Que no quede nada a medias si falla algo después de la recategorización lo deduzco de que todo corre en un único `$transaction` interactivo y de que las claves foráneas `fk_movimiento_categoria_tipo` y `fk_categoria_padre_tipo` son `NO ACTION`, cosa que he comprobado en la base local. No he provocado ese fallo de verdad.
- `pnpm lint` pasa y `pnpm --filter api test` pasa (49 ficheros, 466 pruebas). No he lanzado `pnpm --filter web test` porque el commit no toca el frontend.
