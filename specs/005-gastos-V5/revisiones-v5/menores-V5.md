# Registro de hallazgos menores · V5

Lo rellena `flujo-desarrollo/revisar.mjs` con los hallazgos de gravedad Menor
de cada informe. Se corrigen todos en la sesión 8, al final de la V5. El
constructor solo cambia la columna Estado: «Corregido · <commit>» o
«No aplica · <motivo>».

| Id | Clave | Fecha | Tarea | Dónde | Hallazgo | Informe | Estado |
|---|---|---|---|---|---|---|---|
| M-01 | T274·H-02 | 2026-11-30 | T274 | `apps/api/src/recurrentes/fechas-que-tocan.ts:9` | Identificadores internos en inglés dentro de lógica de dominio | control-T274.md | Corregido · 103a8ae |
| M-02 | T274·H-03 | 2026-11-30 | T274 | `git log:3e496a3` | Mensaje del commit de corrección sin el formato establecido en AGENTS.md | verificacion-T274-r1.md | No aplica · el historial no se reescribe |
| M-03 | F27·H-02 | 2026-11-30 | T272 | `packages/shared/src/movimiento.ts:38` | Propiedades obligatorias en el contrato declaradas como opcionales en `packages/shared` | revision-F27.md | No aplica · Las cuatro propiedades ya son obligatorias en packages/shared |
| M-04 | F27·H-03 | 2026-11-30 | T273 | `git log:8e1a1a6` | Mensaje del commit de corrección sin el identificador de la tarea ni la nota de revisión de AGENTS.md | verificacion-F27-r1.md | No aplica · el historial no se reescribe |
| M-05 | T279·H-03 | 2026-11-30 | T279 | `apps/api/src/recurrentes/recurrentes.repository.ts:445` | El contador movimientosGenerados se incrementa aunque ON CONFLICT DO NOTHING descarte la fila | control-T279.md | Corregido · 2607ccc |
| M-06 | T279·H-04 | 2026-11-30 | T276 | `git log:2607ccc` | Un solo commit de corrección agrupa arreglos de tres tareas distintas bajo el identificador T279 | verificacion-T279-r1.md | No aplica · el historial no se reescribe |
| M-07 | T282·H-02 | 2026-11-30 | T282 | `apps/api/test/analisis.spec.ts:395` | Falta la prueba de empate en importe y `orden` que se resuelve por nombre | control-T282.md | Corregido · 6ede8c0 |
| M-08 | T282·H-03 | 2026-11-30 | T282 | `apps/api/test/analisis.spec.ts:337` | Ninguna prueba de aislamiento entre personas para `/analisis/grupos` | control-T282.md | Corregido · 6860569 |
| M-09 | T282·H-04 | 2026-11-30 | T281 | `apps/api/src/analisis/analisis.repository.ts:22` | `formatearImporte` acepta un `number` y lo formatea con `toFixed` | control-T282.md | Corregido · 14f8209 |
| M-10 | T282·H-05 | 2026-11-30 | T281 | `apps/api/src/analisis/analisis.controller.spec.ts:5` | Aviso de lint por un import sin usar en la prueba del controlador | control-T282.md | Corregido · 5d35ce8 |
| M-11 | F29·H-02 | 2026-11-30 | T284 | `apps/api/test/refresh.limpieza.spec.ts:137` | La prueba de la limpieza depende del estado global de la base | revision-F29.md | Corregido · 579279e |
| M-12 | F29·H-03 | 2026-11-30 | T281 | commit `5d35ce8` | El commit de corrección de un hallazgo no lleva la nota de revisión | revision-F29.md | No aplica · el historial no se reescribe |
| M-13 | T287·H-02 | 2026-11-30 | T287 | `apps/web/src/styles.css:277-283` | La etiqueta flotante no lleva la «sombra de menú» y usa valores literales | control-T287.md | Corregido · e9671e1 |
| M-14 | T287·H-03 | 2026-11-30 | T287 | `apps/web/src/app/shared/grafico/grafico.component.ts:35-36` y `:49-51` | Elemento con foco dentro de un subárbol `aria-hidden` | control-T287.md | Corregido · b2877d4, d4fc02c |
| M-15 | T287·H-04 | 2026-11-30 | T287 | `apps/web/src/app/shared/grafico/grafico.component.ts:152-180` | El teclado hace más de lo que pide §8.6 | control-T287.md | Corregido · 39d54c2, b6aaf34 |
| M-16 | T287·H-07 | 2026-11-30 | T287 | `apps/web/src/app/shared/grafico/conversor-geometria.ts:7` | El símbolo de moneda de la etiqueta se resuelve aparte de `ImportePipe` | verificacion-T287-r1.md | Corregido · 62ce093 |
| M-17 | T287·H-08 | 2026-11-30 | T287 | `apps/web/src/app/shared/grafico/conversor-geometria.ts:39-44` | Un porcentaje «0.00» se muestra como «0 %» y no como «<1 %» | verificacion-T287-r2.md | Corregido · b29055f |
| M-18 | F30·H-02 | 2026-11-30 | T292 | `apps/web/src/app/shared/iconos.ts:409-425` | Vuelven los alias de iconos en inglés que retiró una revisión de la V4 | revision-F30.md | Corregido · 51a5415 |
| M-19 | F30·H-03 | 2026-11-30 | T289 | `apps/web/src/app/shared/interruptor/interruptor.component.ts:83` y `:94` | Valores arbitrarios sin justificar en `Interruptor` | revision-F30.md | Corregido · 9092477 |
| M-20 | F30·H-04 | 2026-11-30 | T291 | `apps/web/src/app/shared/colores-grupo.ts:101-143` y `:174-179` | La asignación de colores acepta datos parciales y busca por nombre | revision-F30.md | Corregido · a9047c9, fc29e07 |
| M-21 | F30·H-05 | 2026-11-30 | T291 | `apps/web/src/styles.css:32-47` y `:144-161` | Los colores de grupo quedan declarados dos veces y sin prueba | verificacion-F30-r2.md | Corregido · e360d7e |
| M-22 | manual·1 | 2026-11-30 | T290, T293, T294 | En `apps/web/src/app/`: `shared/fechas.ts:76`, `shared/ventanas-analisis.ts:43-44`, `features/movimientos/analisis.store.ts:234` y `:267`, `features/movimientos/dashboard/analisis-movimientos.component.ts:72`, `:79`, `:114`, `:121` y `:130` | Año `2026` (y mes `1`) escritos a fuego como valor por defecto si la fecha llega mal, en nueve sitios: debería fallar o no admitirse, no inventar una fecha. Incluye los de M-25 | Anotado por la responsable tras las sesiones 4 y 5 | Corregido · 2d45924 |
| M-23 | F31·H-06 | 2026-11-30 | T297 | - `apps/web/src/app/features/movimientos/dashboard/dashboard.component.ts:192-211` | Carga y error se presentan como «sin datos» | revision-F31.md | Corregido · 8c3e0ca |
| M-24 | F31·H-07 | 2026-11-30 | T294 | `apps/web/src/app/shared/chip/chip.component.ts:20-23`; grupos en `analisis-movimientos.component.ts:216-246` y `:295-319` | Chips con `role="radio"` sin navegación con flechas | revision-F31.md | Corregido · 21e030a |
| M-25 | F31·H-08 | 2026-11-30 | T293 | - `apps/web/src/app/features/movimientos/analisis.store.ts:234` y `:267` | Año `2026` escrito a fuego como valor por defecto | revision-F31.md | No aplica · corregido con M-22 (2d45924) |
| M-26 | F31·H-09 | 2026-11-30 | T295 | - `apps/web/src/app/features/movimientos/dashboard/analisis-movimientos.component.ts:332`, `:354`, `:397` | Valores arbitrarios con token equivalente | revision-F31.md | Corregido · bac68bd |
| M-27 | F31·H-10 | 2026-11-30 | T294 | `apps/web/src/app/features/movimientos/dashboard/analisis-movimientos.component.ts:661-677` | La etiqueta flotante no se confina al gráfico y provoca desbordamiento horizontal | revision-F31.md | Corregido · 41fc214 |
| M-28 | F31·H-11 | 2026-11-30 | T294 | `apps/web/src/app/features/movimientos/dashboard/analisis-movimientos.component.ts:617-619` | Al señalar un periodo del balance aparece la franja gris por defecto de ECharts | verificacion-F31-r1.md | Corregido · d218877 |
| M-29 | F32·H-03 | 2026-12-02 | T298 | `apps/web/src/app/features/recurrentes/recurrentes.store.ts:113-119` y `:124-136` | Un fallo al recargar la lista se presenta como fallo al guardar | revision-F32.md | Corregido · 3d49199 |
| M-30 | F32·H-04 | 2026-12-02 | T299, T300 | `recurrente-formulario.component.html:167` y `:265`; `recurrentes.component.html:19` y `:26` | Textos que no siguen `DESIGN.md` §11 ni el formulario de movimiento | revision-F32.md | Corregido · 9b2aec8 |
| M-31 | F32·H-05 | 2026-12-02 | T301 | `apps/web/src/app/features/movimientos/formulario/formulario.component.ts:992-998` | El comentario de `puedeGuardar` ha quedado encima de `alCambiarRepetir` | revision-F32.md | Corregido · 1022ad6 |
| M-32 | F32·H-06 | 2026-12-02 | T298 | `git log:88c2bd4` | Commit de T298 posterior a T303 que arregla una prueba rota por T298 | revision-F32.md | No aplica · el historial no se reescribe |
| M-33 | T279·H-02 | 2026-12-02 | T279 | `apps/api/test/recurrentes.spec.ts:1493-1494` | Una prueba sigue comprobando el contador global de `generarPendientes` | control-T279.md | Corregido · c4906d2 |
| M-34 | T279·H-03 (2.º control) | 2026-12-02 | T276 | `apps/api/src/recurrentes/recurrentes.repository.ts:302-305` | Pausar y reanudar el mismo día hace retroceder la marca y puede devolver un movimiento borrado. Decidido: `GREATEST(generado_hasta, ayer)` (`data-model.md` §5.5). Anotado a mano: la clave T279·H-03 ya era la de M-05 | control-T279.md | Corregido · afd7ac3 |
| M-35 | F33·H-02 | 2026-12-02 | T310 | `specs/005-gastos-V5/plan.md` §8, fila del Principio I | `plan.md` §8 da por probado el aislamiento de todo el análisis, y `/analisis/grupos` no tiene esa prueba | revision-F33.md | Corregido · cc9fc8d |
| M-36 | F33·H-03 | 2026-12-02 | T308 | `specs/005-gastos-V5/tasks.md:306` y `:308` | La auditoría final declara «Cero hallazgos pendientes» con hallazgos de diseño abiertos | revision-F33.md | Corregido · 1ec93f5 |
| M-37 | F33·H-04 | 2026-12-02 | T311 | `README.md:101` y `README.md:265` | El README sigue apuntando a la ruta antigua del inventario | revision-F33.md | Corregido · ac3458d |
