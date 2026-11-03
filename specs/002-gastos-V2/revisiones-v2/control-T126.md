---
tipo: control
objetivo: T126
rango: T126
veredicto: APROBADO
bloqueantes: 0
antes_siguiente_fase: 0
menores: 1
---

# Revisión T126 · T126

## Resumen
He revisado el commit `887bc8b` («T126: identificación por código público»). Detalle, edición y baja buscan ahora por `cod_publico` e `id_user` en la misma consulta. Un `codPublico` mal formado se rechaza en el pipe con el mismo `404 NO_ENCONTRADO` y el mismo mensaje (`MENSAJE_RECURSO_INEXISTENTE`) que un movimiento inexistente o ajeno. `id_movimiento` no sale en ninguna respuesta ni tipo compartido. En la base local he comprobado que la consulta devuelve una fila para la dueña y ninguna para otra persona o para un código inexistente. Hay un solo hallazgo menor, por alcance.

## Hallazgos

### H-01 · Menor · El repositorio fija `updatedAt` a mano en la edición
- **Tarea:** T126
- **Dónde:** `apps/api/src/movimientos/movimientos.repository.ts:104-106` (y las aserciones `updatedAt: expect.any(Date)` añadidas en `movimientos.repository.spec.ts`)
- **Qué falla:** `actualizar` mete `updatedAt: new Date()` en todo `updateMany`. Ese campo lo gestiona el disparador `trg_movimiento_auditoria` (`BEFORE UPDATE`, `NEW.updated_at := now()`, `data-model.md` §… línea 434: «El sistema, en cada `UPDATE`»). El cambio no tiene relación con la identificación por código público. En el mismo commit se reordenan además los campos del `data` sin motivo.
- **Por qué importa:** es trabajo fuera de la tarea (Principio VIII y la regla de «no hagas trabajo de más» de `AGENTS.md`). Además duplica una responsabilidad que el modelo de datos asigna a la base, con el reloj de la aplicación en lugar del de la base. Hoy no cambia el resultado, porque el disparador sobrescribe el valor. Pero ahora las pruebas lo exigen, y eso puede confundir a T175 («una edición sin cambios reales no escribe y no toca `updated_at`»).
- **Propuesta de solución:** quitar la asignación explícita de `updatedAt` del repositorio y la aserción de las pruebas, y dejar el campo solo en manos del disparador. Mantener el orden original de los campos.

## Comprobaciones de la constitución
- **Aislamiento por usuario (I):** cumple. Ningún `@Param`, `@Query` o `@Body` recibe un identificador de usuario; las tres rutas toman `idUser` de `@Sujeto()`. `buscarPorCodPublico`, `updateMany` y `deleteMany` filtran por `cod_publico` e `id_user` a la vez. Un movimiento ajeno da `404`, nunca `403`. Lo he comprobado en la base local dentro de `BEGIN … ROLLBACK`: dueña 1 fila, ajena 0, inexistente 0.
- **Exactitud de los importes (III):** cumple en lo que toca la tarea. El importe sigue pasando por `Prisma.Decimal` y como cadena, sin ningún `Number()` nuevo. Desaparece el `Number(movimientoCreado.idMovimiento)` de `crear`.
- **Secretos fuera del repositorio (II):** cumple. `git log --all --full-history -- .env` sale vacío y el commit no añade ninguna credencial.
- **Errores sin filtración (IV):** cumple. Un código mal formado, inexistente o ajeno sale con el mismo `NO_ENCONTRADO` y el mismo mensaje. Desaparece el `400` con «El identificador del movimiento debe ser un número entero», que distinguía el formato. El texto suelto `'Movimiento no encontrado'` de `actualizar` pasa a la constante común.
- **Contrato compartido (V):** cumple. `packages/shared/src/movimiento.ts` solo expone `codPublico`. `mapearFilaAMovimiento` descarta `id_movimiento`, también en la lista, que usa el mismo mapeador.
- **Mobile-first (VI):** no aplica, porque el commit no toca el frontend.
- **Migraciones versionadas (VII):** no aplica, porque el commit no toca el esquema. `cod_publico` es de tipo `uuid` en la base local y el valor generado es de versión 4 (D-21).
- **La especificación precede al código (VIII):** cumple, salvo H-01.

## Criterios de terminación
| Tarea | ¿Se cumple? | Nota |
|---|---|---|
| T126 | Sí | Detalle, edición y baja filtran por `cod_publico` e `id_user` en la misma consulta. Inexistente, ajeno y mal formado dan el mismo `404` con el mismo mensaje. `id_movimiento` no sale en ninguna respuesta. Rutas `/movimientos/:codPublico` conforme a `openapi.yaml` (`CodPublico`, `format: uuid`), con `resumen` declarado antes de la ruta con parámetro. |

## Lo que no he podido comprobar
- **El `404` por HTTP de extremo a extremo.** La prueba de aislamiento (`test/aislamiento.spec.ts`) sigue llamando a `/api/gastos…` y falla al preparar los datos con `404` en el alta, así que sus 18 casos se saltan. Lo mismo pasa con `importes.spec.ts` y `cascada.spec.ts`. Resultado de `pnpm --filter api test`: 3 ficheros fallan, 322 pruebas pasan y 22 se saltan. `entorno.md` da estos fallos por esperados hasta T127 y no son de T126. La equivalencia de los tres casos la he verificado con las pruebas unitarias del pipe, del servicio y del repositorio, y con la consulta real en `psql`, no por HTTP. Que esas pruebas sigan apuntando a `/api/gastos` corresponde al criterio de T125 y debe resolverse antes del cierre de la fase 8.
- **`pnpm --filter web test` falla al compilar** por `codSexo` en `src/app/responsive.spec.ts:34`. Es pendiente de T131 y no de T126; el frontend todavía no se ha adaptado a `codPublico` (T129).
- `pnpm lint` pasa.
