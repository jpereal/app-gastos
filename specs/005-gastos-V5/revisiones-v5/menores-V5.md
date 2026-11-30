# Registro de hallazgos menores · V5

Lo rellena `flujo-desarrollo/revisar.mjs` con los hallazgos de gravedad Menor
de cada informe. Se corrigen todos en la sesión 8, al final de la V5. El
constructor solo cambia la columna Estado: «Corregido · <commit>» o
«No aplica · <motivo>».

| Id | Clave | Fecha | Tarea | Dónde | Hallazgo | Informe | Estado |
|---|---|---|---|---|---|---|---|
| M-01 | T274·H-02 | 2026-11-30 | T274 | `apps/api/src/recurrentes/fechas-que-tocan.ts:9` | Identificadores internos en inglés dentro de lógica de dominio | control-T274.md | Pendiente |
| M-02 | T274·H-03 | 2026-11-30 | T274 | `git log:3e496a3` | Mensaje del commit de corrección sin el formato establecido en AGENTS.md | verificacion-T274-r1.md | Pendiente |
| M-03 | F27·H-02 | 2026-11-30 | T272 | `packages/shared/src/movimiento.ts:38` | Propiedades obligatorias en el contrato declaradas como opcionales en `packages/shared` | revision-F27.md | Pendiente |
| M-04 | F27·H-03 | 2026-11-30 | T273 | `git log:8e1a1a6` | Mensaje del commit de corrección sin el identificador de la tarea ni la nota de revisión de AGENTS.md | verificacion-F27-r1.md | Pendiente |
| M-05 | T279·H-03 | 2026-11-30 | T279 | `apps/api/src/recurrentes/recurrentes.repository.ts:445` | El contador movimientosGenerados se incrementa aunque ON CONFLICT DO NOTHING descarte la fila | control-T279.md | Pendiente |
| M-06 | T279·H-04 | 2026-11-30 | T276 | `git log:2607ccc` | Un solo commit de corrección agrupa arreglos de tres tareas distintas bajo el identificador T279 | verificacion-T279-r1.md | Pendiente |
