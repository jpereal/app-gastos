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
| M-21 | T249·H-02 | 2026-11-18 | T249 | `apps/web/src/app/features/movimientos/dashboard/dashboard.component.ts:306-312` y `:318-325` | En escritorio quedan paneles de pestaña sin pestañas | control-T249.md | Pendiente |
| M-22 | T249·H-03 | 2026-11-18 | T249 (contenido de T250) | `apps/web/src/app/features/movimientos/dashboard/dashboard.component.ts:330-347` | El commit adelanta el contenido de T250 y sus huecos pueden recibir el foco | control-T249.md | Pendiente |
| M-23 | T249·H-04 | 2026-11-18 | T249 | `apps/web/src/app/core/auth/sesion.guard.spec.ts:84` y `apps/web/src/app/responsive.spec.ts:286-292` (commit `8f389e3`) | El commit de corrección incluye cambios de pruebas ajenos a H-01 | verificacion-T249-r1.md | Pendiente |
| M-24 | T249·H-05 | 2026-11-18 | T249 | `apps/web/src/app/features/movimientos/lista/lista.component.ts:494` | Referencia `contenedorScroll` declarada y sin usar | verificacion-T249-r1.md | Pendiente |
| M-25 | F23·H-09 | 2026-11-18 | T252 | `dashboard.component.ts:345`, `:364`, `:376` | `transition-all` y elevación de las píldoras del alta y de volver arriba | revision-F23.md | Pendiente |
| M-26 | F23·H-10 | 2026-11-18 | T248, T251 | - `dashboard.component.ts:183`: `<h3>` «Grupos con más gasto», después del `<h1>` y sin un `<h2>` antes | Saltos en la jerarquía de encabezados | revision-F23.md | Pendiente |
| M-27 | F23·H-11 | 2026-11-18 | T252 | `dashboard.component.ts:340-350` y `:716-728` | El foco se pierde al usar volver arriba con teclado | revision-F23.md | Pendiente |
| M-28 | F23·H-12 | 2026-11-18 | T253 | `filtros.component.ts:329-339` (`alCambiarNivel1`, `alCambiarNivel2`, `alCambiarNivel3`) | Métodos sin uso en los filtros | revision-F23.md | Pendiente |
| M-29 | F23·H-13 | 2026-11-18 | T251, T253 | - `lista.component.ts:65`, `:84`, `:106-150` (`disabled:opacity-40`), `:275` (`text-numeric-md font-medium`), `:189-192` y `:402` | Pequeñas desviaciones de §3.2, §4 y §8.11 en la lista y los filtros | revision-F23.md | Pendiente |
| M-30 | F23·H-14 | 2026-11-18 | T249, T252 | `dashboard.component.ts:102` y `:309-337` | Escritorio con muy poco espacio para la lista | revision-F23.md | Pendiente |
| M-31 | F23·H-15 | 2026-11-18 | T246, T249 | `dashboard.component.ts:76` y `:102` (`lg:max-w-7xl`) | Anchura máxima de 1280 px en lugar de 1440 px | revision-F23.md | Pendiente |
| M-32 | F23·H-16 | 2026-11-18 | T250 | `apps/web/src/app/features/movimientos/dashboard/dashboard.component.ts:418` y `:426` (commit `9fd7d2b`) | El borde de los huecos de análisis ha pasado de 1,5 px a 1 px | verificacion-F23-r1.md | Pendiente |
| M-33 | F23·H-17 | 2026-11-18 | T251, T253 | `apps/web/src/app/shared/iconos.ts:448-452`, `:460-464` y `:387-422`; `apps/web/src/app/shared/chip/chip.component.ts:28` y `:33` | Iconos fuera de §12.2 y alias en inglés que ocultan un nombre mal escrito | verificacion-F23-r1.md | Pendiente |
| M-34 | F23·H-18 | 2026-11-18 | T251 | - `apps/web/src/app/shared/menu/menu.component.ts:88-93` | Restos de la corrección del menú de acciones | verificacion-F23-r1.md | Pendiente |
| M-35 | F23·H-23 | 2026-11-19 | T251 | `apps/web/src/app/shared/menu/menu.component.ts` (`comprobarDisparadorVisible` y `alCambiarPosicion`, que llaman a `cerrar(false)`) | Al cerrarse por desplazamiento, el menú deja el foco en `body` | verificacion-F23-r5.md | Corregido · 617925a |
| M-36 | F23·H-24 | 2026-11-19 | T251 | `apps/web/src/app/shared/menu/menu.component.ts` (`obtenerContenedorScroll` y la rama `else` de `comprobarDisparadorVisible`) | El menú compartido depende de un `data-testid` de la lista y tiene una rama pensada solo para jsdom | verificacion-F23-r5.md | Corregido · 617925a |
| M-37 | F24·H-11 | 2026-11-19 | T257, T255, T258 | `categoria-formulario.component.html:33-70` y `:326-332`; `formulario.component.ts:449-456`; `perfil.component.html:271-278` | Chips y botón Cancelar que no siguen §8.11 y §8.8 | revision-F24.md | Pendiente |
| M-38 | F24·H-12 | 2026-11-19 | T255, T256, T257 | - `formulario.component.ts:184-206` | Iconos de interfaz dibujados a mano | revision-F24.md | Pendiente |
| M-39 | F24·H-13 | 2026-11-19 | T257 | `categoria-formulario.component.html:131`, `:146`, `:160` | Rejilla de iconos y tamaños fuera de §8.14 | revision-F24.md | Pendiente |
| M-40 | F24·H-14 | 2026-11-19 | T255, T256, T257, T258 | - `formulario.component.ts:223`, `:466`, `:489`; `perfil.component.html:287`; `baja-cuenta-modal.component.html:99` («Cargando...», «Guardando...», «Eliminando cuenta...») | Restos de la auditoría de web-design-guidelines en lo tocado | revision-F24.md | Pendiente |
| M-41 | F24·H-15 | 2026-11-19 | T258 | `perfil.component.html:1-4` | Encabezados redundantes en Mi perfil | revision-F24.md | Pendiente |
| M-42 | F24·H-16 | 2026-11-19 | T254, T255 | `categoria-selector.component.ts:304-309`, `:503-506`; `selector.component.ts:224` | El modo consulta del detalle sale atenuado y quedan miembros sin uso | revision-F24.md | Pendiente |
| M-43 | F24·H-19 | 2026-11-19 | T255 | `apps/web/src/app/shared/ventana/ventana-pie.directive.ts:13-17` y `:39-44` | El pie de ventana guarda en producción una conducta pensada solo para las pruebas | verificacion-F24-r1.md | Pendiente |
| M-44 | F24·H-21 | 2026-11-19 | T258 | - `apps/web/src/app/features/perfil/password/cambio-password-modal.component.html:13` | La justificación del ancho de los diálogos de Mi perfil cita una medida que DESIGN.md no da | verificacion-F24-r2.md | Pendiente |
| M-45 | F24·H-22 | 2026-11-19 | T255, T258 | - `e1e1766`: quita `(click)="guardarEdicion()"` en `perfil.component.html:284`. | Un cambio de conducta va escondido en commits de otros hallazgos | verificacion-F24-r2.md | Pendiente |
| M-46 | F24·H-23 | 2026-11-19 | T258 | - `apps/web/src/app/features/perfil/password/cambio-password-modal.component.html:13` | La corrección de H-21 va dentro del commit de H-20 y con el identificador de otra tarea | verificacion-F24-r3.md | Pendiente |
| M-47 | F25·H-01 | 2026-11-19 | T260 | `apps/web/src/app/features/auth/registro.component.ts:214` | Trazado SVG roto en el icono de mostrar contraseña del alta | revision-F25.md | Pendiente |
| M-48 | F25·H-02 | 2026-11-19 | T260 | `apps/web/src/app/features/auth/login.component.ts:64` y `apps/web/src/app/features/auth/registro.component.ts:107` | Sin `h1` en la vista de escritorio del inicio de sesión y del alta | revision-F25.md | Pendiente |
| M-49 | F25·H-03 | 2026-11-19 | T260 | `apps/web/src/app/features/auth/registro.component.ts:280-289` (con `shared/form-field/form-field.component.ts:158`) | La ayuda «No podrás cambiarla más adelante» ya no está asociada al selector de moneda | revision-F25.md | Pendiente |
| M-50 | F25·H-04 | 2026-11-19 | T259 | `apps/web/src/app/features/landing/landing.component.ts:47`, `:52` y `:60` | En la portada los botones van en fila desde 640 px, cuando en móvil deben ir apilados | revision-F25.md | Pendiente |
| M-51 | F25·H-05 | 2026-11-19 | T259 | `apps/web/src/app/features/landing/landing.component.ts:81-82` | Radios arbitrarios en la ilustración de la portada, con tokens que ya los cubren | revision-F25.md | Pendiente |
