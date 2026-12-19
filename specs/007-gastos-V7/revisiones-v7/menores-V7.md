# Registro de hallazgos menores · V7

Lo rellena `flujo-desarrollo/revisar.mjs` con los hallazgos de gravedad Menor
de cada informe. Se corrigen todos en la sesión 8, al final de la V7. El
constructor solo cambia la columna Estado: «Corregido · <commit>» o
«No aplica · <motivo>».

| Id | Clave | Fecha | Tarea | Dónde | Hallazgo | Informe | Estado |
|---|---|---|---|---|---|---|---|
| M-01 | F40·H-02 | 2026-12-08 | T342 | `apps/web/src/app/shared/ventana/ventana.component.ts:63-64,150` | `Ventana` no admite el ancho de 480 px que T345 le pide, y T345 no lista `shared/ventana/` entre sus ficheros | revision-F40.md | Corregido · b47a756 |
| M-02 | F41·H-02 | 2026-12-08 | T344 | `apps/web/src/app/features/landing/landing.component.ts:81-92` | «Instalar la aplicación» se parte en dos líneas a 1024 px | revision-F41.md | Corregido · 1ff09a4, 3f5511d, 78f7f94 |
| M-03 | F41·H-03 | 2026-12-08 | T343 | `apps/web/src/app/shared/pie-publico/pie-publico.component.ts:23-27`; en `landing.component.ts:36` y en `login`/`registro` (`main`) se ha quitado `pb-safe` | El pie no respeta el área segura inferior en la vista de escritorio | revision-F41.md | Corregido · a8816e1 |
| M-04 | F41·H-04 | 2026-12-08 | T343, T345 | `apps/web/src/app/shared/pie-publico/pie-publico.component.ts:26`; `apps/web/src/app/features/landing/pasos-instalacion/pasos-instalacion.component.ts:46,49,53,56,70,73,100,103` | Valores arbitrarios sin la justificación habitual | revision-F41.md | Corregido · a8816e1, 2181448 |
| M-05 | F42·H-02 | 2026-12-08 | T347 | `docker-compose.produccion.yml:47-52` y `:63-67` | Los dos `env_file` opcionales aceptan el fichero dentro del clon y no avisan si falta | revision-F42.md | Corregido · b9d5533, 8fc7cba, df7bb36 |
| M-06 | F42·H-03 | 2026-12-08 | T347 | `docker-compose.produccion.yml:31,44,57` | Si falta `VERSION`, Compose solo avisa | revision-F42.md | Corregido · 75e6382 |
| M-07 | F42·H-04 | 2026-12-08 | T349 | `specs/007-gastos-V7/tasks.md:135` | La constancia de `TRUST_PROXY=2` no dice por dónde se inyectó `X-Forwarded-For` | revision-F42.md | Corregido · 8ddea4a |
| M-08 | T350·H-04 | 2026-12-08 | T350 | `README.md:256-257`, `README.md:344-345` y `README.md:563-564` | Faltan órdenes exactas en tres comprobaciones o pasos auxiliares (`authorized_keys`, DNS con `dig` y comprobación de puertos/SSH en el paso 8) | control-T350.md | Corregido · df3a295 |
| M-09 | T350·H-02 | 2026-12-08 | T350 | `README.md:549-570` | El volcado de producción se escribe en el directorio actual sin advertir que debe hacerse fuera del repositorio | control-T350.md | Corregido · c0b1a43 |
| M-10 | F43·H-02 | 2026-12-08 | T350 | commit `632c819` («T350: visto bueno de la responsable al procedimiento») | El commit de la corrección no lleva la nota «(revisión F43)» | verificacion-F43-r1.md | No aplica · el historial no se reescribe |
| M-11 | F44·H-02 | 2026-12-10 | T353, T355, T356 | `specs/007-gastos-V7/tasks.md:163,177,183,227-229`; `specs/007-gastos-V7/plan.md:198-202`; `specs/007-gastos-V7/research.md:174`; `AGENTS.md:239` | Las etiquetas publicadas (`v1.0.0-rc.N`) no coinciden con los documentos, que siguen diciendo `v7.0.0` | revision-F44.md | Corregido · 7c8861f |
| M-12 | F44·H-03 | 2026-12-10 | T351 | `README.md:282,284` y la orden de clonado de §8.3.2 (`git clone https://github.com/jpereal/app-gastos.git …`) | El `README.md` vuelve a llevar valores reales en lugar de marcadores | revision-F44.md | Corregido · 07a32a6 |
| M-13 | F44·H-04 | 2026-12-10 | T356 | `specs/007-gastos-V7/tasks.md:185` | La constancia de T356 no dice qué se hizo con el volcado | revision-F44.md | Corregido · 3f8750c |
| M-14 | F45·H-02 | 2026-12-15 | T359 | `specs/007-gastos-V7/tasks.md:207` | Faltan versiones de sistema y navegador en la constancia de CE-023 | revision-F45.md | Corregido · b27eb4e |
| M-15 | T372·H-01 | 2026-12-19 | T372 | `apps/web/src/app/core/instalacion/instalacion.service.ts:89` | Comentario que da por hecho que el modo vuelve siempre a pasos-android | control-T372.md | Corregido · 0cea6a6 |
| M-16 | F46·H-01 | 2026-12-19 | T378 | `bugs-produccion.md:93`, `bugs-produccion.md:112`, `bugs-produccion.md:125` | Líneas de «Estado» duplicadas y mal atribuidas en `bugs-produccion.md` | revision-F46.md | Corregido · fa9cfb4 |
| M-17 | F46·H-02 | 2026-12-19 | T378 | `specs/007-gastos-V7/plan.md:352` | La evidencia del Principio I en `plan.md` §6 atribuye al guardián algo que no hace | revision-F46.md | Corregido · fec7728 |
| M-18 | F47·H-02 | 2026-12-19 | T380 | `specs/007-gastos-V7/tasks.md`, constancia de T380 (puntos 1 a 5). | La constancia de CE-025 no da el resultado por navegador ni por formulario | revision-F47.md | Corregido · 44ad132 |
| M-19 | F47·H-03 | 2026-12-19 | T381 | `bugs-produccion.md`, incidencia 7, línea «Estado (2026-12-19)». | El estado de la incidencia 7 es ambiguo | revision-F47.md | Corregido · 44ad132 |
| M-20 | F47·H-04 | 2026-12-19 | T380, T381 | commits `44ad132` y `a9846f1`. | La corrección de F47 mezcla tres hallazgos en un solo commit | verificacion-F47-r1.md | No aplica · el historial no se reescribe; M-18 y M-19 se corrigieron en `44ad132` |
