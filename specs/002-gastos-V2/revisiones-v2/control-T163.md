---
tipo: control
objetivo: T163
rango: T163 (3648c08)
veredicto: APROBADO
bloqueantes: 0
antes_siguiente_fase: 0
menores: 1
---

# Revisión T163 · 3648c08

## Resumen
Se ha revisado el único commit de T163. En `lista.repository.ts` solo cambia el comentario de cabecera: la consulta de T146 ya hacía la búsqueda y los filtros contra la vista. Lo que aporta el commit son pruebas unitarias y e2e que demuestran el comportamiento con categorías propias. La consulta filtra los filtros contra las columnas de nivel de `v_categoria_plana`, filtra por la dueña, busca en la descripción y en los tres niveles sin mayúsculas ni acentos, y está parametrizada entera. El criterio de terminación se cumple. Lint y las 476 pruebas de la API pasan.

## Hallazgos

### H-01 · Menor · Un código de categoría fuera del rango de `int` en el filtro acaba en error interno
- **Tarea:** T163
- **Dónde:** `apps/api/src/movimientos/lista.repository.ts:92`
- **Qué falla:** el DTO solo comprueba `@IsInt` en `categoria_n1/n2/n3`, sin límite. La consulta convierte el valor con `::int`. Un entero mayor que 2 147 483 647 pasa la validación, y PostgreSQL lo rechaza con *integer out of range*, que debería salir como `500 ERROR_INTERNO` en lugar de `400 VALIDACION`. Lo mismo pasa en las líneas 93 y 94.
- **Por qué importa:** el contrato declara `400 ErrorValidacion` para los parámetros no válidos de `GET /movimientos`, y un error de entrada del cliente no debería aparecer como fallo del servidor. No filtra ningún dato, así que no incumple el Principio IV, pero sí da una respuesta incorrecta. El defecto viene de antes (T146), pero está en el fichero de esta tarea.
- **Propuesta de solución:** acotar los tres parámetros de categoría en la validación al rango que admite la columna, para que un valor fuera de rango responda `400 VALIDACION`.

## Comprobaciones de la constitución
- **I · Aislamiento:** cumple.
  - El controlador toma `idUser` de `@Sujeto()`, y ningún parámetro de la consulta es un identificador de usuario.
  - La consulta exige `m.id_user = sujeto` y `(v.id_user IS NULL OR v.id_user = sujeto)`.
  - Un filtro con una categoría ajena devuelve una lista vacía con `200`, como dice el contrato. Lo cubre la prueba e2e en los dos sentidos (A sobre la de B y B sobre la de A).
- **II · Secretos:** cumple. `git log --all --full-history -- .env` sale vacío.
- **III · Importes:** cumple. El commit no toca importes, y `value_movimiento` pasa por el mapeador ya existente sin ninguna conversión a número.
- **IV · Errores:** cumple. Lo de H-01 es un `500` genérico sin detalle, no una filtración.
- **V · Contrato compartido:** cumple. La prueba usa `ListaMovimientos` de `@gastos/shared`. `id_movimiento` se lee de la base, pero el mapeador de T146 no lo saca en la respuesta.
- **VI · Mobile-first:** no aplica, la tarea es solo de backend.
- **VII · Migraciones:** cumple. El commit no toca `apps/api/prisma`.
- **VIII · Especificación primero:** cumple. No hay nada sin requisito: el código solo cambia un comentario y el resto son pruebas del criterio.

## Criterios de terminación
| Tarea | ¿Se cumple? | Nota |
|---|---|---|
| T163 | Sí | **Búsqueda:** cubre `dsc_movimiento` y `dsc_categoria_n1/n2/n3` con `f_unaccent(lower())` y escapa `%`, `_` y `\`. **Desactivadas:** se encuentran, porque la vista no filtra `activo`. **Filtros:** van contra `v.cod_categoria_n1/n2/n3`, nunca contra `m.cod_categoria`, así que incluyen las descendientes. **Ajenas:** una categoría ajena en un filtro no devuelve nada. **Base local:** en `BEGIN … ROLLBACK`, una propia desactivada de nivel 2 colgada de «Alimentación» (20000, del sistema) se encuentra al buscar «ALIMENTACION» y «PANADERIA» sin acentos. **Pruebas:** e2e y unitarias en verde |

## Lo que no he podido comprobar
- No he lanzado por HTTP la petición de H-01 con un entero fuera de rango. El `500` lo deduzco del cast `::int` y de que la validación no lo acota; no lo he visto en una respuesta real.
- No he ejecutado `pnpm --filter web test`, porque la tarea no toca el frontend.
- Todo lo demás se ha comprobado.
