# Registro de hallazgos menores · V7

Lo rellena `flujo-desarrollo/revisar.mjs` con los hallazgos de gravedad Menor
de cada informe. Se corrigen todos en la sesión 8, al final de la V7. El
constructor solo cambia la columna Estado: «Corregido · <commit>» o
«No aplica · <motivo>».

| Id | Clave | Fecha | Tarea | Dónde | Hallazgo | Informe | Estado |
|---|---|---|---|---|---|---|---|
| M-01 | F40·H-02 | 2026-12-08 | T342 | `apps/web/src/app/shared/ventana/ventana.component.ts:63-64,150` | `Ventana` no admite el ancho de 480 px que T345 le pide, y T345 no lista `shared/ventana/` entre sus ficheros | revision-F40.md | Pendiente |
