# Registro de hallazgos menores · V8

Lo rellena `flujo-desarrollo/revisar.mjs` con los hallazgos de gravedad Menor
de cada informe. Se corrigen todos en la sesión 13, al final de la V8. El
constructor solo cambia la columna Estado: «Corregido · <commit>» o
«No aplica · <motivo>».

| Id | Clave | Fecha | Tarea | Dónde | Hallazgo | Informe | Estado |
|---|---|---|---|---|---|---|---|
| M-01 | F48·H-01 | 2026-12-21 | T387 | `apps/api/test/correo-plantillas.spec.ts:10` | Falta la prueba de que los correos no contienen la contraseña | revision-F48.md | Corregido · ae1ff7b |
| M-02 | F48·H-02 | 2026-12-21 | T389 | `apps/api/src/auth/throttle.ts:238` | El mensaje de `DEMASIADOS_ENVIOS` no coincide con el contrato ni con `DESIGN.md` | revision-F48.md | Corregido · c8d36f1 |
| M-03 | Responsable·01 | 2026-12-22 | T392 | `apps/api/src/auth/auth.repository.ts:61` | `correo_verificado_en` se rellena con `new Date()` (hora de la API); `data-model.md` §5.1 dice que toma `now()` de la base | Revisión de la responsable tras la sesión 4 | Corregido · 0ed39e3 |
| M-04 | Responsable·02 | 2026-12-22 | T392 | `apps/api/src/auth/auth.service.ts:241` | Gastar el enlace de verificación y marcar la cuenta como verificada van en dos sentencias sin transacción: si falla la segunda, el enlace queda gastado y la cuenta sin verificar | Revisión de la responsable tras la sesión 4 | Corregido · 2742508 |
| M-05 | Responsable·03 | 2026-12-22 | T395 | `apps/api/src/auth/auth.service.ts:392` | Gastar el enlace de recuperación y guardar la contraseña nueva van en dos sentencias sin transacción: si falla la segunda, el enlace queda gastado y la contraseña sin cambiar | Revisión de la responsable tras la sesión 4 | Corregido · 0f564a9 |
| M-06 | F50·H-03 | 2026-12-22 | T401 | `apps/web/src/app/features/auth/login.component.ts:384` | El límite de intentos de contraseña se presenta como límite de reenvíos | revision-F50.md | Corregido · b300843 |
| M-07 | F50·H-04 | 2026-12-22 | T405 | `apps/web/src/app/features/auth/nueva-password/nueva-password.component.ts:33` y `apps/web/src/app/features/auth/recuperacion/recuperacion.component.ts:37` | La petición y la contraseña nueva no aplican la regla de foco de la validación | revision-F50.md | Corregido · cd65b76 |
| M-08 | F50·H-05 | 2026-12-22 | T399 | `apps/web/src/app/shared/aviso-acceso/aviso-acceso.component.ts:45` | El botón del aviso de acceso no tiene el borde del botón secundario | revision-F50.md | Corregido · 1ab62ea |
| M-09 | F50·H-06 | 2026-12-22 | T402 | `apps/web/src/app/features/auth/revisa-correo/revisa-correo.component.ts:30` (y lo mismo en `verificacion`, `recuperacion` y `nueva-password`) | Celda del icono de las pantallas de estado con un radio que no es de `DESIGN.md` | revision-F50.md | Corregido · 42d5ad7 |
| M-10 | F50·H-07 | 2026-12-22 | T404 | `apps/web/src/app/features/auth/recuperacion/recuperacion.component.ts:77` | El correo de la petición de recuperación no desactiva el corrector | revision-F50.md | Corregido · 1b0d438 |
| M-11 | F50·H-08 | 2026-12-22 | T401 | `apps/web/src/app/features/auth/login.component.ts:268` | El aviso de contraseña cambiada reaparece al recargar el inicio de sesión | revision-F50.md | Corregido · c625256 |
| M-12 | T408·H-03 | 2026-12-22 | T408 | `apps/api/test/demostracion-cargar.spec.ts:108` y `:187-193` | La comprobación de «ninguna contraseña en la salida» no ejercita el código que escribe | control-T408.md | Corregido · 1f9827c, dea73dd |
| M-13 | F51·H-02 | 2026-12-22 | T407 | `apps/api/test/demostracion-generador.spec.ts:48` y `:51` | La prueba del generador lee el catálogo con la ruta en minúsculas | revision-F51.md | Corregido · 6125c41 |
| M-14 | T411·H-02 | 2026-12-24 | T411 | `README.md:586` | El paso previo no dice qué hacer si quedan cuentas | control-T411.md | Pendiente |
| M-15 | T411·H-03 | 2026-12-24 | T411 | `README.md:620` | El fichero de demostración no tiene orden exacta de creación y se protege después de escribir las contraseñas | control-T411.md | Pendiente |
| M-16 | T411·H-04 | 2026-12-24 | T411 | `README.md:529`, `README.md:619`, `README.md:642` | Órdenes elididas y momento de los pasos 8 y 9 sin precisar | control-T411.md | Pendiente |
| M-17 | T411·H-05 | 2026-12-24 | T410 | `docker-compose.completo.yml:22` | `NODE_ENV=development` en la composición completa sin estar en el plan | control-T411.md | Corregido · 23f2488 |
| M-18 | F52·H-02 | 2026-12-27 | T415 | `apps/api/src/correo/plantillas/base.ts:60` | El texto del botón del correo sale con el color de enlace por defecto (azul y subrayado) en Gmail y en Outlook, así que es general: tiene que verse en blanco (`#FCFDFD`, §9.9) y sin subrayado. Corrección pedida por la responsable el 2026-12-27: envolver el texto del botón en un `<span style="color:#FCFDFD;text-decoration:none;">` dentro del `<a>` (los clientes que imponen su color de enlace respetan el del `span`), repetir `color:#FCFDFD` en la celda del botón y añadir a la prueba de plantillas que el texto del botón lleva ese color en el `span`; comprobarlo con un envío real en Gmail y en Outlook tras publicar | revision-F52.md | Pendiente |
