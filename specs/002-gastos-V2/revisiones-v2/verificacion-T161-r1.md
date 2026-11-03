---
tipo: verificacion
objetivo: T161
rango: c5ed809
veredicto: APROBADO
bloqueantes: 0
antes_siguiente_fase: 0
menores: 1
---

# Revisión T161 · c5ed809

## Resumen
He revisado el commit `c5ed809`, que corrige H-01 del control de T161. Las cuatro copias de métodos se han quitado de `CategoriasRepository`. Ahora todos los accesos a `this.tx` y `this.idUser` están en `CategoriasTransaccional`. El commit también arregla dos errores de tipo que venían de T159, pero lleva el identificador de T161. Es un fallo de trazabilidad, de gravedad menor. Lint y las pruebas de los dos paquetes pasan.

## Estado de los hallazgos anteriores
| Hallazgo | Estado | Commit | Nota |
|---|---|---|---|
| H-01 · Bloqueante · Métodos duplicados en CategoriasRepository que no compilan | Corregido | `c5ed809` | Las cuatro copias (`contarMovimientosEnRama`, `recategorizarMovimientos`, `desactivarRama`, `eliminarRama`) ya no están en `CategoriasRepository` (`apps/api/src/categorias/categorias.repository.ts:271` en adelante). Todos los `this.tx` y `this.idUser` del fichero quedan antes de la línea 271, dentro de `CategoriasTransaccional`. El servicio sigue llamando a las versiones transaccionales (`categorias.service.ts:351`, `360`, `402`, `409`, `418`). No he podido lanzar el typecheck (ver abajo) |

## Hallazgos
### H-02 · Menor · Corrección de tipos de T159 commiteada con el identificador de T161
- **Tarea:** T159
- **Dónde:** `apps/api/src/categorias/categorias.repository.ts:124`, `apps/api/src/categorias/categorias.service.ts:162` y `apps/api/src/categorias/categorias.service.ts:283`
- **Qué falla:** `c5ed809` hace tres cambios además de quitar las copias:
  - cambia el tipo de `datos` en `actualizarCategoria` de `CategoriaUpdateManyMutationInput` a `CategoriaUncheckedUpdateManyInput`;
  - tipa `nuevoCodPadre` como `number | null`;
  - tipa `codPadreNodo` como `number | null`.

  Los tres arreglan errores de tipo que aparecieron cuando T159 (`db1f43a`) empezó a pasar `codPadre` a `actualizarCategoria`. `git log -L` lo confirma: esas líneas vienen de `d7e0c6b` (T154) y `db1f43a` (T159). Aun así, el commit solo lleva el identificador de T161.
- **Por qué importa:** `AGENTS.md` pide que cada corrección de revisión vaya en un commit propio con el identificador de la tarea afectada. Así, el historial no dice que T159 dejaba la API sin compilar ni qué commit lo arregló. El cambio no altera el comportamiento: `entrada.codPadre ?? null` da lo mismo que antes, también cuando se mueve a raíz con `null` explícito, y el `where` sigue filtrando por `idUser`.
- **Propuesta de solución:** dejar constancia en el registro de menores de que `c5ed809` también corrige tipos de T159. A partir de ahora, separar en commits propios las correcciones que afecten a otra tarea.

## Comprobaciones de la constitución
- **I · Aislamiento por usuario:** cumple. `actualizarCategoria` sigue filtrando por `codCategoria` e `idUser` de la persona bloqueada. El tipo nuevo, `UncheckedUpdateManyInput`, permitiría escribir `idUser` en `data`, pero ningún llamador lo hace. Los datos se construyen en el servicio, no vienen del cliente.
- **II · Secretos:** cumple. El commit no añade ningún secreto.
- **III · Importes:** cumple. El commit no toca importes.
- **IV · Errores sin filtración:** cumple. El commit no toca el tratamiento de errores.
- **V · Contrato compartido:** cumple. El commit no toca tipos compartidos.
- **VI · Mobile-first:** no aplica. El commit no toca el frontend.
- **VII · Migraciones:** cumple. No hay cambios de esquema.
- **VIII · La especificación precede al código:** cumple. Se ha quitado el código sin tarea de H-01, y el commit no añade ninguna funcionalidad.

## Criterios de terminación
| Tarea | ¿Se cumple? | Nota |
|---|---|---|
| T161 | Sí | El comportamiento ya cumplía en el control anterior. Lo único que impedía cerrar la tarea era H-01, y está corregido. Las pruebas de integración y unitarias de categorías siguen pasando |

## Lo que no he podido comprobar
- **Typecheck de la API:** se denegó `pnpm --filter api exec tsc --noEmit -p tsconfig.json`. Que la API compila lo deduzco de leer el código: ya no hay accesos a `tx` ni a `idUser` en `CategoriasRepository`, y los dos cambios de tipo del servicio resuelven el `number | null | undefined`. No lo he comprobado con el compilador.
- `pnpm lint` pasa. `pnpm --filter api test` pasa (49 ficheros, 466 pruebas). `pnpm --filter web test` pasa (28 ficheros, 334 pruebas).
