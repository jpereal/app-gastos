# Registro de hallazgos menores · V4

Lo rellena `flujo-desarrollo/revisar.mjs` con los hallazgos de gravedad Menor
de cada informe. Se corrigen todos en la sesión 8, al final de la V4. El
constructor solo cambia la columna Estado: «Corregido · <commit>» o
«No aplica · <motivo>».

| Id | Clave | Fecha | Tarea | Dónde | Hallazgo | Informe | Estado |
|---|---|---|---|---|---|---|---|
| M-01 | F20·H-05 | 2026-11-18 | T230 | `apps/web/src/app/shared/iconos.ts:252-463` | Cada icono de interfaz está repetido con su nombre en castellano y con el de Phosphor en inglés | revision-F20.md | Pendiente |
| M-02 | F20·H-06 | 2026-11-18 | T226, T233 | `apps/web/src/styles.css:233-237`; evidencia de T226 en `specs/004-gastos-V4/tasks.md` | El destello de contorno aceptado en T226 (H-02) sigue presente después de T233 | revision-F20.md | Pendiente |
| M-03 | F20·H-07 | 2026-11-18 | T226 | `apps/web/src/styles.css:233-239` | La corrección de H-06 anula las transiciones de transformación en los botones con `focus:outline-none` | verificacion-F20-r1.md | Pendiente |
| M-04 | T239·H-06 | 2026-11-18 | T238, T239 | - `apps/web/src/app/shared/selector/selector.component.ts:186-189` | `onTouched` solo se llama al cambiar el valor, nunca al perder el foco | control-T239.md | Pendiente |
| M-05 | T239·H-07 | 2026-11-18 | T238, T239 | - Commit `cd9c9fd`: corrige H-02, H-03, H-04, H-05 en su parte de T238, y H-06. | Varios hallazgos corregidos en un mismo commit, incluido un menor | verificacion-T239-r1.md | Pendiente |
| M-06 | F21·H-07 | 2026-11-18 | T234, T235, T236 | `boton.component.ts:62`, `chip.component.ts:55`, `entrada-importe.component.ts:25` | `transition-all` en botón, chip y entrada de importe | revision-F21.md | Pendiente |
| M-07 | F21·H-08 | 2026-11-18 | T234 | `boton.component.ts:71`, `:84` | El hover del primario aclara el fondo en lugar de oscurecerlo | revision-F21.md | Pendiente |
| M-08 | F21·H-09 | 2026-11-18 | T236 | `menu.component.ts:68-70`, `:195-199` | Las opciones deshabilitadas del menú no reciben el foco | revision-F21.md | Pendiente |
| M-09 | F21·H-10 | 2026-11-18 | T237 | `logo.component.ts:34` | El logotipo cambia el espaciado de letras de `headline-sm` | revision-F21.md | Pendiente |
| M-10 | F21·H-11 | 2026-11-18 | T235 | `entrada-importe.component.ts:36-50` | La entrada de importe no lleva `name` ni `autocomplete` | revision-F21.md | Pendiente |
| M-11 | T243·H-05 | 2026-11-18 | T242 | `apps/web/src/app/app.routes.ts:42-88`; `apps/web/src/app/features/movimientos/dashboard/dashboard.component.ts:392-450` | La configuración de cada ventana está duplicada entre `data` de las rutas y la pantalla principal | control-T243.md | Pendiente |
| M-12 | T243·H-06 | 2026-11-18 | T242 | `apps/web/src/app/features/movimientos/dashboard/dashboard.component.ts:509` (`ngOnDestroy(): void {}`) | `ngOnDestroy` vacío añadido solo para espiarlo en la prueba | control-T243.md | Pendiente |
| M-13 | T243·H-08 | 2026-11-18 | T242 | `apps/web/src/app/app.routes.spec.ts:297-351` | La prueba de títulos pasaría también sin el arreglo | verificacion-T243-r1.md | Pendiente |
| M-14 | T243·H-09 | 2026-11-18 | T242 | `apps/web/src/app/features/movimientos/formulario/formulario.component.ts:576-588` | Suscripción a `queryParamMap` con comprobaciones defensivas, sin hallazgo que la pida | verificacion-T243-r1.md | Pendiente |
| M-15 | T243·H-10 | 2026-11-18 | T242 | `apps/web/src/app/app.routes.spec.ts:360-413` | La prueba de H-07 no distingue el código corregido del anterior | verificacion-T243-r2.md | Pendiente |
| M-16 | T243·H-11 | 2026-11-18 | T242 | `814cfee` | Un mismo commit junta las correcciones de H-07, H-08 y H-09 | verificacion-T243-r2.md | Pendiente |
| M-17 | F22·H-02 | 2026-11-18 | T242 | `apps/web/src/app/features/movimientos/dashboard/dashboard.component.ts:409-427` (`urlActual`) y `:433-480` (título, «volver») | Mientras se pregunta, la cabecera de la ventana ya muestra el destino | revision-F22.md | Pendiente |
| M-18 | F22·H-03 | 2026-11-18 | T244 | `apps/web/src/app/features/movimientos/formulario/formulario.component.ts:696-711` | `activarEdicion` guarda un estado inicial que nadie usa | revision-F22.md | Pendiente |
| M-19 | F22·H-04 | 2026-11-18 | T245 | `apps/web/src/app/features/movimientos/recarga-lista-ventana.spec.ts:140-226` | Las pruebas de T245 no comprueban el desplazamiento | revision-F22.md | Pendiente |
| M-20 | F22·H-05 | 2026-11-18 | T242 | `apps/web/src/app/features/movimientos/dashboard/dashboard.component.ts:409-415` (`urlActual`) y `:470-473` (`focoEnPrimerCampoVentana`); `apps/web/src/app/shared/ventana/ventana.component.ts:159-161` y `:183-197` | El alta en escritorio pone el foco en el título, no en el primer campo | verificacion-F22-r1.md | Pendiente |
