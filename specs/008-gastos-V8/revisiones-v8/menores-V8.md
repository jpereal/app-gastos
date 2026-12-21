# Registro de hallazgos menores · V8

Lo rellena `flujo-desarrollo/revisar.mjs` con los hallazgos de gravedad Menor
de cada informe. Se corrigen todos en la sesión 13, al final de la V8. El
constructor solo cambia la columna Estado: «Corregido · <commit>» o
«No aplica · <motivo>».

| Id | Clave | Fecha | Tarea | Dónde | Hallazgo | Informe | Estado |
|---|---|---|---|---|---|---|---|
| M-01 | F48·H-01 | 2026-12-21 | T387 | `apps/api/test/correo-plantillas.spec.ts:10` | Falta la prueba de que los correos no contienen la contraseña | revision-F48.md | Pendiente |
| M-02 | F48·H-02 | 2026-12-21 | T389 | `apps/api/src/auth/throttle.ts:238` | El mensaje de `DEMASIADOS_ENVIOS` no coincide con el contrato ni con `DESIGN.md` | revision-F48.md | Pendiente |
