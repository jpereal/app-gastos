# Registro de hallazgos menores · V7

Lo rellena `flujo-desarrollo/revisar.mjs` con los hallazgos de gravedad Menor
de cada informe. Se corrigen todos en la sesión 8, al final de la V7. El
constructor solo cambia la columna Estado: «Corregido · <commit>» o
«No aplica · <motivo>».

| Id | Clave | Fecha | Tarea | Dónde | Hallazgo | Informe | Estado |
|---|---|---|---|---|---|---|---|
| M-01 | F40·H-02 | 2026-12-08 | T342 | `apps/web/src/app/shared/ventana/ventana.component.ts:63-64,150` | `Ventana` no admite el ancho de 480 px que T345 le pide, y T345 no lista `shared/ventana/` entre sus ficheros | revision-F40.md | Corregido · b47a756 |
| M-02 | F41·H-02 | 2026-12-08 | T344 | `apps/web/src/app/features/landing/landing.component.ts:81-92` | «Instalar la aplicación» se parte en dos líneas a 1024 px | revision-F41.md | Pendiente |
| M-03 | F41·H-03 | 2026-12-08 | T343 | `apps/web/src/app/shared/pie-publico/pie-publico.component.ts:23-27`; en `landing.component.ts:36` y en `login`/`registro` (`main`) se ha quitado `pb-safe` | El pie no respeta el área segura inferior en la vista de escritorio | revision-F41.md | Pendiente |
| M-04 | F41·H-04 | 2026-12-08 | T343, T345 | `apps/web/src/app/shared/pie-publico/pie-publico.component.ts:26`; `apps/web/src/app/features/landing/pasos-instalacion/pasos-instalacion.component.ts:46,49,53,56,70,73,100,103` | Valores arbitrarios sin la justificación habitual | revision-F41.md | Pendiente |
| M-05 | F42·H-02 | 2026-12-08 | T347 | `docker-compose.produccion.yml:47-52` y `:63-67` | Los dos `env_file` opcionales aceptan el fichero dentro del clon y no avisan si falta | revision-F42.md | Pendiente |
| M-06 | F42·H-03 | 2026-12-08 | T347 | `docker-compose.produccion.yml:31,44,57` | Si falta `VERSION`, Compose solo avisa | revision-F42.md | Pendiente |
| M-07 | F42·H-04 | 2026-12-08 | T349 | `specs/007-gastos-V7/tasks.md:135` | La constancia de `TRUST_PROXY=2` no dice por dónde se inyectó `X-Forwarded-For` | revision-F42.md | Pendiente |
| M-08 | T350·H-04 | 2026-12-08 | T350 | `README.md:256-257`, `README.md:344-345` y `README.md:563-564` | Faltan órdenes exactas en tres comprobaciones o pasos auxiliares (`authorized_keys`, DNS con `dig` y comprobación de puertos/SSH en el paso 8) | control-T350.md | Pendiente |
| M-09 | T350·H-02 | 2026-12-08 | T350 | `README.md:549-570` | El volcado de producción se escribe en el directorio actual sin advertir que debe hacerse fuera del repositorio | control-T350.md | Pendiente |
| M-10 | F43·H-02 | 2026-12-08 | T350 | commit `632c819` («T350: visto bueno de la responsable al procedimiento») | El commit de la corrección no lleva la nota «(revisión F43)» | verificacion-F43-r1.md | Pendiente |
