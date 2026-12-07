# Registro de hallazgos menores · V6

Lo rellena `flujo-desarrollo/revisar.mjs` con los hallazgos de gravedad Menor
de cada informe. Se corrigen todos en la sesión 7, al final de la V6. El
constructor solo cambia la columna Estado: «Corregido · <commit>» o
«No aplica · <motivo>».

| Id | Clave | Fecha | Tarea | Dónde | Hallazgo | Informe | Estado |
|---|---|---|---|---|---|---|---|
| M-01 | T313·H-01 | 2026-12-06 | T313 | `apps/api/test/utilidades/leer-xlsx.ts:139` | `leer-xlsx.ts` lee mal las celdas autocerradas | control-T313.md | Corregido · d16c3eb |
| M-02 | T313·H-02 | 2026-12-06 | T313 | `apps/api/src/exportacion/escritor-celdas.spec.ts:40-63` | Las pruebas no comprueban los formatos `#,##0.00` y `dd/mm/yyyy` | control-T313.md | Corregido · 5ab01f2 |
| M-03 | F34·H-01 | 2026-12-06 | T276 | `apps/api/test/recurrentes.spec.ts:638` y `:671` (commit `d10cb14`) | Un commit de una tarea de la V5 dentro del rango de la fase 34 | revision-F34.md | No aplica · arreglo de la prueba de la V5 pedido por la responsable el 2026-12-06 |
| M-04 | F34·H-02 | 2026-12-06 | T314 | `apps/api/src/common/importes.spec.ts` (antes `apps/api/src/analisis/analisis.repository.spec.ts`, commit `49adcf2`) | Renombrado y cambio de contenido de la prueba de `formatearImporte` en el mismo commit | revision-F34.md | No aplica · el historial no se reescribe |
| M-05 | F34·H-03 | 2026-12-06 | T313 | `apps/api/src/exportacion/escritor-celdas.ts:33-48` | `fechaASerieExcel` acepta fechas anteriores al 1 de marzo de 1900 y da una serie errónea | revision-F34.md | Corregido · dd98791 |
| M-06 | F35·H-01 | 2026-12-06 | T317 | `apps/api/test/exportacion-movimientos.spec.ts:256-277` | La prueba de «misma búsqueda y filtros» solo devuelve un movimiento | revision-F35.md | Corregido · 40b995f |
| M-07 | F35·H-02 | 2026-12-06 | T318 | `apps/api/test/exportacion-desglose.spec.ts:174-199` | CE-017 del desglose compara con valores escritos a mano, no con las líneas de la API | revision-F35.md | Corregido · 10fee42 |
| M-08 | F35·H-03 | 2026-12-06 | T318 | `apps/api/src/exportacion/escritor-celdas.ts:94-107` | `celdaPorcentaje` es una segunda conversión a número que el plan no recoge | revision-F35.md | No aplica · documentación corregida en ad44e99 |
| M-09 | T320·H-02 | 2026-12-06 | T320 | `apps/web/src/app/shared/ventanas-analisis.ts:178` | Cuenta de días con `Date.UTC` | control-T320.md | Corregido · 2aa43c4 |
| M-10 | F36·H-02 | 2026-12-06 | T322 | `apps/web/src/app/features/movimientos/dashboard/periodo/panel-periodo.component.ts:143-200` | «Hasta» se recorta a 360 px y oculta el año | revision-F36.md | Corregido · 67b829e |
| M-11 | F37·H-04 | 2026-12-06 | T327 | `apps/web/src/app/features/movimientos/exportar/exportar-movimientos.component.ts:131-140` | El error de orden no queda bajo el campo «Hasta» | revision-F37.md | Corregido · 5a39530 |
| M-12 | F37·H-05 | 2026-12-06 | T325 | `apps/web/src/app/features/movimientos/detalle-grupo/detalle-grupo.component.ts:71-77` | El `aria-label` del total va sobre un `span` sin rol | revision-F37.md | Corregido · 10f78b2 |
| M-13 | F37·H-06 | 2026-12-06 | T325 | `apps/web/src/app/features/movimientos/dashboard/dashboard.component.ts:748-755` | En móvil, al recargar con el tablón abierto, debajo queda «Movimientos» | revision-F37.md | Corregido · 19a0ba3 |
| M-14 | T329·H-02 | 2026-12-06 | T329 | `README.md:167-216` (apartado 7) | El procedimiento no se puede seguir entero sin conocer el proyecto | control-T329.md | Corregido · 3afdf8b |
| M-15 | F39·H-01 | 2026-12-07 | T336 | `specs/006-gastos-V6/plan.md` §8, fila del Principio I | `plan.md` §8 cita una columna que no existe | revision-F39.md | Corregido · a4a6d9b |
| M-16 | F39·H-02 | 2026-12-07 | T333 | `specs/006-gastos-V6/tasks.md`, constancia de T333 (botón de cerrar del tablón, «`38×38`», y chips de temporalidad, «`36` px de alto») | La constancia de CE-005 da como medida de dos controles un tamaño menor de 44 px | revision-F39.md | Corregido · 1ebac56 |
| M-17 | F39·H-03 | 2026-12-07 | T334 | `specs/006-gastos-V6/tasks.md`, constancia de T334 | La constancia de la auditoría de diseño no dice de dónde salen las reglas ni que se pasara sobre la aplicación en marcha | revision-F39.md | Corregido · 1ebac56 |
