# Registro de hallazgos menores · V3

Lo rellena `flujo-desarrollo/revisar.mjs` con los hallazgos de gravedad Menor
de cada informe. Se corrigen todos en la sesión 7, al final de la V3. El
constructor solo cambia la columna Estado: «Corregido · <commit>» o
«No aplica · <motivo>».

| Id | Clave | Fecha | Tarea | Dónde | Hallazgo | Informe | Estado |
|---|---|---|---|---|---|---|---|
| M-01 | T196·H-03 | 2026-11-06 | T196 | `apps/api/src/auth/token.service.ts:22` y `apps/api/src/auth/refresh.service.ts:42` | Propiedades públicas añadidas solo para las pruebas | control-T196.md | Corregido · d797ac2 |
| M-02 | T201·H-02 | 2026-11-08 | T201 | `docker-compose.completo.yml:26` | Valor por defecto en la composición para `CATALOGOS_MAX_AGE` | control-T201.md | Corregido · 662b223 |
| M-03 | T201·H-03 | 2026-11-08 | T201 | commit `662b223` (`docker-compose.completo.yml:1-3` y `docker-compose.completo.yml:29`) | Un único commit de corrección para dos hallazgos | verificacion-T201-r1.md | No aplica · observación metodológica sobre commit ya revisado que no requiere cambio de código |
| M-04 | F16·H-02 | 2026-11-08 | T200 | `apps/web/nginx.conf.template:11` (frente a `apps/web/nginx.conf.template:23`) | `/api/` no tiene prioridad sobre la regla de estáticos por extensión | revision-F16.md | Corregido · d7b638d |
| M-05 | F16·H-03 | 2026-11-08 | T202 | `scripts/comprobar-imagen-api.sh:45-48` | El script da por levantada la composición completa si está levantada la de desarrollo | verificacion-F16-r1.md | Corregido · 10c06b8 |
| M-06 | F17·H-02 | 2026-11-08 | T205 | `apps/web/src/app/features/movimientos/formulario/formulario.component.ts:676` | Al cancelar con origen detalle se apila una entrada nueva en el historial | revision-F17.md | Corregido · a7be37d |
| M-07 | F17·H-03 | 2026-11-08 | T207 | `apps/web/src/app/features/movimientos/dashboard/dashboard.component.ts:251-257` | El botón de volver arriba aparece sin el fundido de 150 ms | revision-F17.md | Corregido · 953dce0 |
| M-08 | T212·H-02 | 2026-11-08 | T212 | `apps/web/src/app/features/categorias/categoria-madre-selector/categoria-madre-selector.component.ts:176`, `:223`, `:274` (`grupoSeleccionado`, `catGrupoSeleccionado`, `alCambiarGrupo`), y los `data-testid` `select-grupo-padre` (`:66`) | La denominación de interfaz «grupo» pasa a los nombres del código | control-T212.md | Corregido · 27cfa52 |
| M-09 | T212·H-03 | 2026-11-08 | T212 | `apps/web/src/app/features/categorias/categoria-madre-selector/categoria-madre-selector.component.ts:47`, `:100`, `:122`, `:264-271` | Los nombres de los niveles no salen de la constante de `shared/` | control-T212.md | Corregido · 227332c |
| M-10 | T212·H-04 | 2026-11-08 | T212 | `apps/web/src/app/features/categorias/categoria-madre-selector/categoria-madre-selector.component.ts:160-163` y `:166` | La documentación de las entradas no recoge el comportamiento corregido | verificacion-T212-r1.md | Corregido · f84b6c0 |
| M-11 | F18·H-01 | 2026-11-08 | T218 | `apps/web/src/app/features/categorias/categorias.component.ts:102-112` | El despliegue tras crear se repite al recargar o al volver con el navegador | revision-F18.md | Corregido · 1b5ea7c |
| M-12 | F18·H-02 | 2026-11-08 | T218 | `apps/web/src/app/features/categorias/categorias.component.ts:106-108` | Clave alternativa `categoriaCreadaCod` que nadie envía | revision-F18.md | Corregido · 5aff533 |
| M-13 | F18·H-03 | 2026-11-08 | T218 | `apps/web/src/app/features/categorias/categorias.component.spec.ts:585-611` | La prueba de «mover» no cambia la categoría de sitio | revision-F18.md | Corregido · ff5ae3c |
| M-14 | F18·H-04 | 2026-11-08 | T216 | `apps/web/src/app/features/categorias/categorias.component.ts:44` | El comentario de la clase sigue describiendo el sangrado retirado | revision-F18.md | Corregido · 2df3341 |
| M-15 | Responsable·T223 | 2026-11-09 | T178 | `apps/web/src/app/features/movimientos/formulario/formulario.component.ts:682` (`cambiarTipo`) | En la edición, al volver sin guardar al tipo con el que estaba guardado el movimiento no se recupera su categoría guardada; RF-098 modificado en la V3 (DP-71, `DESIGN.md` §13.10). Necesita pruebas del escenario 11 de HU-3 | `specs/003-gastos-V3/spec.md` RF-098 y `specs/003-gastos-V3/observacion-ce-001.md` | Corregido · 43237be |
| M-16 | F19·H-02 | 2026-11-09 | T224 | `specs/003-gastos-V3/plan.md` §8 (filas de los Principios I, VI y VII) | `plan.md` §8 cita evidencias inexactas | revision-F19.md | Corregido · f5cf499 |
| M-17 | F19·H-03 | 2026-11-09 | T225 | `specs/004-gastos-V4/pendientes-futuras-versiones.md:21` | Fecha de cierre equivocada de la URL de la API en el inventario | revision-F19.md | Corregido · 074461f |
| M-18 | F19·H-04 | 2026-11-09 | T220 | `apps/web/src/app/responsive.spec.ts:730-737` | El título de una prueba de T220 promete lo que no comprueba | revision-F19.md | Corregido · 3416afd |
