---
tipo: control
objetivo: T146
rango: T146
veredicto: CORREGIR
bloqueantes: 0
antes_siguiente_fase: 2
menores: 1
---

# Revisión T146 · T146

## Resumen
He revisado el commit `e23be5d` («T146: consulta de lista por cursor»). La consulta cumple lo que se le pide. Ordena por `fecha_movimiento DESC, created_at DESC, cod_publico DESC`, igual que `idx_movimiento_usuario_orden`. Continúa con una comparación de tupla parametrizada, pide `limite + 1` filas y ya no usa `OFFSET` ni `COUNT`. Lo he comprobado en la base local dentro de `BEGIN … ROLLBACK`: con 25 movimientos de la misma fecha y el mismo `created_at`, la primera página devuelve 20 y la segunda 5, sin repetir ninguno, también al pasar el instante por su forma de texto con microsegundos. Quedan dos defectos de los alrededores: un cursor con una fecha imposible puede llegar al SQL y dar `500`, y el tipo compartido `ListaMovimientos` sigue declarando `total`, `limite` y `desplazamiento`.

## Hallazgos

### H-01 · Corregir antes de la siguiente fase · Un cursor con una fecha imposible llega a PostgreSQL y responde 500
- **Tarea:** T145
- **Dónde:** `apps/api/src/movimientos/cursor.ts:116` (se nota en `apps/api/src/movimientos/lista.repository.ts:94`)
- **Qué falla:** `decodificarCursor` valida la fecha con `FECHA_REGEX` y `Date.parse`. La expresión acepta cualquier día del 01 al 31 en cualquier mes, y V8 es permisivo con `Date.parse('2026-02-31')`: no devuelve `NaN`, sino que pasa la fecha al mes siguiente. Así, un cursor con `f: "2026-02-31"` pasa la validación y llega a `${cursorFecha}::date`. PostgreSQL lo rechaza con `date/time field value out of range` (comprobado con `psql`), y eso acaba en un `500 ERROR_INTERNO`.
- **Por qué importa:** el criterio de T145 y el contrato de `GET /movimientos` dicen que un cursor mal formado o manipulado responde `400`, nunca `500` (RF-053, RF-067; lista de la fase 10 en `REVIEW.md`). `cursor.spec.ts` no prueba ninguna fecha imposible.
- **Propuesta de solución:** comprobar que la fecha del cursor existe de verdad, por ejemplo con el mismo criterio que ya usa `IsFechaValida` para las fechas de entrada, y añadir a la prueba del cursor un caso con un día que no existe en su mes. Conviene repasar el instante con el mismo criterio.

### H-02 · Corregir antes de la siguiente fase · `ListaMovimientos` en `packages/shared` sigue declarando `total`, `limite` y `desplazamiento`
- **Tarea:** T146
- **Dónde:** `packages/shared/src/movimiento.ts:77-79`
- **Qué falla:** el tipo compartido mantiene `total?`, `limite?` y `desplazamiento?`. Se añadieron en T125 como algo provisional, y T146 retiró su uso del backend pero no los quitó. El esquema `ListaMovimientos` de `openapi.yaml` (línea 1439) solo tiene `datos` y `siguienteCursor`.
- **Por qué importa:**
  - Principio V: el tipo compartido debe ser el contrato.
  - El criterio de T146 dice «sin desplazamiento ni total».
  - Al dejarlos opcionales, el compilador no avisa de que `movimientos.store.ts` (líneas 281, 325 y 518-522) sigue leyendo `respuesta.total` y enviando `desplazamiento`. Con `forbidNonWhitelisted: true` en `common/validation.pipe.ts`, ese parámetro ya produce un `400`, así que la lista del frontend no funciona hasta T148 sin que nada lo señale.
- **Propuesta de solución:** quitar los tres campos del tipo compartido, como mucho en T148, para que el compilador marque todos los usos que quedan en el frontend.

### H-03 · Menor · Pruebas de integración que importan un tipo `ListaGastos` que ya no existe
- **Tarea:** T125
- **Dónde:** `apps/api/test/cascada.spec.ts:27,236`, `apps/api/test/importes.spec.ts:27,223`
- **Qué falla:** las dos pruebas importan `ListaGastos` (y `importes.spec.ts` también `Gasto`) de `@gastos/shared`, que ya no los exporta. Las pruebas pasan solo porque Vitest no comprueba tipos. T146 tocó esas mismas líneas y dejó el comentario `// total retirado en V2`, pero no corrigió el tipo.
- **Por qué importa:** son restos de «gasto» después del renombrado (`AGENTS.md`, errores típicos) y una conversión de tipo a algo que no existe.
- **Propuesta de solución:** cambiar el tipo por el actual de `packages/shared` y quitar el comentario residual.

## Comprobaciones de la constitución
- **I · Aislamiento:** cumple. `listar` recibe `idUser` de `@Sujeto()` y ningún parámetro de la consulta lo acepta. La consulta filtra por `m.id_user` y además restringe la vista a categorías del sistema o de la dueña (`v.id_user IS NULL OR v.id_user = $idUser`). No hay `403`.
- **II · Secretos:** cumple. `git log --all --full-history -- .env` sale vacío y el commit no añade secretos.
- **III · Importes:** cumple. El commit elimina el único `Number()` que había (sobre el antiguo `total`), y `value_movimiento` se sigue mapeando con `toFixed(2)` sobre el `Decimal`.
- **IV · Errores:** cumple en la forma: todo error sale con la envoltura y sin trazas. El código `500` de H-01 no filtra nada, pero incumple el `400` que exige el contrato.
- **V · Contrato compartido:** incumple, ver H-02.
- **VI · Mobile-first:** no aplica, la tarea no toca el frontend.
- **VII · Migraciones:** cumple. Sin cambios de esquema, y el índice `idx_movimiento_usuario_orden (id_user, fecha_movimiento DESC, created_at DESC, cod_publico DESC)` está en la base.
- **VIII · Especificación primero:** cumple. No hay nada sin requisito: el filtro de dueña sobre la vista lo exigen el Principio I y el contrato.

## Criterios de terminación
| Tarea | ¿Se cumple? | Nota |
|---|---|---|
| T146 | Sí, con H-02 pendiente | Comprobado en el código y en la base local:<br>• ordena por los tres criterios en el mismo sentido que el índice<br>• la tupla está parametrizada<br>• pide 21 filas para devolver 20 y `siguienteCursor` es `null` al final<br>• sin `OFFSET` ni `COUNT`<br>• `created_at` va con microsegundos, así que el cursor no pierde precisión<br>• `pnpm lint` pasa; `api test` pasa (370/370) y `web test` también (321/321)<br>El «sin total» todavía no se refleja en el tipo compartido (H-02). |

## Lo que no he podido comprobar
- No he podido ejecutar `node -e "console.log(Date.parse('2026-02-31'))"` (denegado) para confirmar que V8 acepta esa fecha. H-01 se apoya en ese comportamiento conocido de V8 y en que PostgreSQL rechaza `'2026-02-31'::date`, que sí he comprobado. No lo he reproducido de punta a punta contra el endpoint.
- No he comprobado con volumen real (`EXPLAIN` sobre muchos movimientos) que la forma `(… IS NULL OR (tupla) < (…))` deje al planificador usar el índice como rango en lugar de recorrerlo y filtrar. Con los 2 movimientos de la base local, el plan no dice nada. Esto se puede comprobar en el cierre de la fase 10.
