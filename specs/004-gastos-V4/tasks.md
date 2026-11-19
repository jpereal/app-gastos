# Tareas — App de Control de Gastos, V4

**Feature:** `004-gastos-V4`
**Versión:** 4.0.0
**Fecha:** 2026-11-16
**Estado:** aprobado por la responsable del proyecto el 2026-11-16
**Documentos de referencia:** `spec.md` v4.0.0, `research.md` v4.0.0,
`plan.md` v4.0.0 y `decisiones-previas.md` de esta carpeta; `DESIGN.md` 3.0.0.
Para lo que la V4 no cambia, los documentos de la V3 y la V2 (DP-70, DP-75).

---

## Cómo leer este documento

Cada tarea tiene la forma de las versiones anteriores:

```
- [ ] **T226** [P] · Título de la tarea
  `ruta/al/fichero.ts` · Req: RF-XXX · Dep: T000
  ✓ Criterio comprobable de que está terminada
```

- **[P]** señala que la tarea no depende de la inmediatamente anterior y puede
  abordarse en paralelo o en otro orden dentro de su fase.
- **Req** es el requisito de `spec.md` que satisface. Una tarea sin requisito es
  infraestructura o base de estilos, y cita entre paréntesis la decisión o el
  apartado de `DESIGN.md` que la justifica (Principio VIII).
- **Dep** son las tareas que deben estar terminadas antes. Las de la V1 a la V3
  (T001–T225) se dan por terminadas.
- **✓** es el criterio de terminación.

**La numeración continúa la de la V3** (DP-74): tareas desde T226 y fases desde
la 20.

| Fase | Al terminarla tienes | Tareas |
|---|---|---|
| 20 · Base | Tailwind 4, dependencias, tokens, fuente, iconos y marca en la cabecera del documento | T226–T233 |
| 21 · Componentes compartidos | Botones, campos, chips, menús, logotipo, controles propios, ventana y diálogos | T234–T241 |
| 22 · Navegación | Las ventanas sobre la pantalla principal, con sus direcciones y la confirmación de descartar | T242–T245 |
| 23 · Pantalla principal | Indicadores, ranking, dos vistas, lista, análisis, botones flotantes y filtros | T246–T253 |
| 24 · Ventanas | Movimiento, «Mis categorías» con su alta y Mi perfil, con su diseño nuevo | T254–T258 |
| 25 · Páginas públicas y retirada | Portada, inicio de sesión y registro; sin restos del diseño anterior | T259–T262 |
| 26 · Cierre | V4 verificada | T263–T269 |

**44 tareas.** Ninguna está bloqueada: el diseño, los textos y las decisiones
técnicas están cerrados en `DESIGN.md` 3.0.0 y `research.md` D-37 a D-43.

**Entorno.** Como en la V2 y la V3, se desarrolla contra el PostgreSQL local de
`docker-compose.yml`. **La V4 no toca el backend ni tiene migraciones** (S-08):
si una tarea parece necesitar cambiar la API, se para y se señala. No se toca
Neon (DP-73).

**Dependencias:** solo las de `plan.md` §1, ya aprobadas, y en las tareas que
las instalan (T226, T227). Cualquier otra, se para y se propone (`AGENTS.md`).

**Diseño:** cada tarea de pantalla sigue `DESIGN.md` 3.0.0 al pie de la letra,
con los tokens nuevos y sin valores arbitrarios. Hasta T261 conviven los tokens
heredados; **ninguna tarea a partir de T234 añade usos nuevos de un token
heredado**.

**Comprobación de cada pantalla:** a 360, 1024 y 1280 px (constitución 1.2.0,
Principio VI), con teclado y con movimiento reducido. Al cerrar cada fase de
frontend, el revisor pasa además la auditoría de web-design-guidelines sobre la
aplicación real (DP-92).

---

## Fase 20 · Base

Primero el cambio de versión de Tailwind, solo, para saber que no rompe nada.
Después, lo que usan todas las pantallas.

- [ ] **T226** · Tailwind 4 con la configuración heredada
  `apps/web/package.json`, `apps/web/.postcssrc.json`, `apps/web/src/styles.css` · Req: — (D-39, paso 1) · Dep: —
  ✓ `tailwindcss` 3.4 sustituido por `tailwindcss` y `@tailwindcss/postcss` 4.3.5 con versión exacta; `styles.css` usa `@import "tailwindcss"` y `@config`; **ninguna clase de ninguna plantilla cambia**; `ng build` compila; el CSS generado contiene una muestra de utilidades del proyecto, anotada debajo de esta tarea; `pnpm --filter web typecheck` pasa; el número de pruebas de la web, anotado antes de empezar, es el mismo y todas pasan; recorrido visual sin diferencias en la pantalla principal, el formulario y «Mis categorías»
  - *Evidencia T226:*
    - Dependencias: `tailwindcss: "4.3.5"` y `@tailwindcss/postcss: "4.3.5"` con versión exacta; `tailwindcss` 3.4 retirado.
    - Configuración: `apps/web/.postcssrc.json` con plugin `@tailwindcss/postcss`; `apps/web/src/styles.css` usa `@import "tailwindcss"` y `@config "../tailwind.config.js"`. Ninguna clase ni plantilla de la aplicación ha sido alterada.
    - Compilación: `ng build` compila con éxito (`styles-*.css`).
    - Muestra de utilidades en CSS generado: `bg-surface`, `rounded-xl`, `active:scale-95` (`active\:scale-95`), `pb-safe`, `text-on-surface`, `text-primary`, variantes `lg:`.
    - Typecheck: `pnpm --filter web typecheck` pasa (0 errores).
    - Pruebas: 483 pasadas (37 ficheros) antes de empezar; 483 pasadas (37 ficheros) al terminar.
    - Recorrido visual: verificado en navegador real (playwright-cli con Chrome) en pantalla principal, formulario y Mis categorías. Para garantizar la fidelidad visual frente a los valores por defecto de Tailwind 4 (H-01), se restituyeron en `styles.css`: cursor pointer en botones no deshabilitados (`button:not(:disabled), [role="button"]:not(:disabled)`), valor de `shadow-sm` idéntico a Tailwind 3 (`--shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05)`) y contorno transparente en `.outline-none` y `.focus:outline-none:focus`. Comprobado con `getComputedStyle` en navegador real: `cursor: pointer` en botones, sombra `rgba(0, 0, 0, 0.05) 0px 1px 2px 0px` en tarjetas `.shadow-sm`, y contorno `outlineStyle: "solid"`, `outlineWidth: "2px"`, `outlineColor: "rgba(0, 0, 0, 0)"`, `outlineOffset: "2px"` en elementos con `focus:outline-none` al recibir el foco. Diferencia conocida aceptada (H-02): En Tailwind 4, `transition-colors` anima también `outline-color` durante 150 ms, transicionando desde el color del texto hasta el contorno transparente medido al reposar; resuelto en T233/revisión F20 restringiendo transition-property en `.outline-none` y `.focus:outline-none` para excluir `outline-color` hasta la sustitución definitiva de los controles en las Fases 21 y 23. Capturas registradas en `specs/004-gastos-V4/revisiones-v4/`: `captura-T226-movimientos.png`, `captura-T226-formulario.png`, `captura-T226-categorias.png` y `captura-T226-principal-1280.png`.

- [ ] **T227** · Dependencias de los controles y simulaciones de jsdom
  `apps/web/package.json`, configuración común de pruebas · Req: — (D-40, D-43) · Dep: T226
  ✓ Instalados con versión exacta `@spartan-ng/brain` 1.9.0, `@angular/cdk` 21.2.14, `clsx` y `tw-animate-css`; `pnpm install` sin dependencias declaradas sin resolver; la configuración común de pruebas simula `ResizeObserver`, `Element.prototype.scrollIntoView` y `matchMedia`; las suites de la web y la API pasan

- [ ] **T228** · Tokens nuevos conviviendo con los heredados
  `apps/web/src/styles.css`, `scripts/comprobar-tokens.*` · Req: — (D-39, paso 2; `DESIGN.md` cabecera, §3, §4, §7) · Dep: T226
  ✓ Los colores, tipografías, radios y espacios de la cabecera de `DESIGN.md` se declaran con `@theme` y generan sus utilidades (`bg-lienzo`, `text-tinta`, `rounded-xl`, `text-label-md`…), comprobado en el CSS generado; los tokens heredados siguen funcionando; el script de comprobación lista los usos de tokens heredados en `apps/web/src` y su total, y con la opción estricta termina con error si hay alguno; el total de partida queda anotado debajo de esta tarea
  - *Evidencia T228:*
    - Tokens declarados con `@theme` en `apps/web/src/styles.css`: colores (`lienzo`, `tarjeta`, `tinta`, `sobre-tinta`, `texto-2`, `borde`, `divisor`, `melocoton`, `melocoton-suave`, `ingreso`, `gasto`, `destructivo`, `destructivo-suave`, `velo`), tipografías (`display-xl` a `display-md`, `headline-md`, `headline-sm`, `body-lg` a `body-sm`, `label-md`, `label-sm`, `caption`, `numeric-hero`, `numeric-lg`, `numeric-md`), radios (`sm`, `md`, `lg`, `xl`, `ventana`, `hoja`, `full`), espacios (`space-xs` a `space-xl`, `margen-movil`, `margen-escritorio`) y sombras (`flotante`, `flotante-suave`, `menu`, `ventana`, `hoja`).
    - Convivencia y colisión de nombres: los tokens heredados que no colisionan en nombre o que no tienen homónimo en `@theme` siguen activos vía `@config "../tailwind.config.js"` (`text-headline-lg` de 26 px/32 px/peso 600 con 3 usos, `rounded-DEFAULT` de 0.25rem = 4 px). Los tokens homónimos con valores idénticos se mantienen sin variación (`text-headline-sm` de 17 px/22 px/peso 600 con 24 usos, `text-body-md` de 15 px/22 px/peso 400 con 56 usos, `rounded-full` de 9999px con 69 usos). En los nombres compartidos con diferencias, `@theme` prevalece según la precedencia de Tailwind 4, adoptando los valores de `DESIGN.md` 3.0.0. Comparación exhaustiva de todas las colisiones de `fontSize` y `borderRadius` de `tailwind.config.js` frente a `@theme`:
      - `rounded-xl`: radio de 12 px (0.75rem) a 18 px (`--radius-xl`, 62 usos en `apps/web/src`).
      - `rounded-lg`: radio de 8 px (0.5rem) a 14 px (`--radius-lg`, 11 usos).
      - `text-display-lg`: interlineado de 42 px a 40 px y peso de 600 a 700 (`--text-display-lg`, 1 uso).
      - `text-headline-md`: tamaño de 20 px a 19 px y peso de 600 a 700 (`--text-headline-md`, 3 usos).
      - `text-body-lg`: tamaño de 17 px a 16 px (`--text-body-lg`, 0 usos en código actual).
      - `text-body-sm`: espaciado entre letras de 0.01em a 0em (`--text-body-sm`, 32 usos).
      - `text-numeric-hero`: tamaño de 32 px a 34 px, interlineado de 38 px a 40 px y peso de 600 a 700 (`--text-numeric-hero`, 3 usos).
      - `text-numeric-lg`: tamaño de 20 px a 19 px (`--text-numeric-lg`, 2 usos).
      - `text-numeric-md`: espaciado de 0em a −0.01em y peso de 500 a 600 (`--text-numeric-md`, 2 usos).
      - `text-label-md`: espaciado de 0.01em a 0em y peso de 500 a 600 (`--text-label-md`, 44 usos).
      - `text-label-sm`: espaciado de 0.02em a 0.01em y peso de 500 a 600 (`--text-label-sm`, 24 usos).
      - `text-caption`: espaciado de 0.03em a 0.02em y peso de 500 a 600 (`--text-caption`, 22 usos).
      Por decisión de la persona responsable, estas diferencias de renderizado en las pantallas no migradas se aceptan formalmente para alinear la escala visual y tipográfica con `DESIGN.md` desde la base, asumiendo su convivencia temporal hasta la migración integral de cada pantalla en las fases 21 a 25.
    - Script de comprobación implementado en `scripts/comprobar-tokens.mjs` y `scripts/comprobar-tokens.sh`.
    - Total de partida de usos heredados en `apps/web/src`: 1047 usos en 38 ficheros (incluye prefijos de contorno como `outline-primary`, familias por token `font-*`, `border-outline`, `p-margin`/`px-margin`, opacidades y sombras heredadas; con `--estricto` finaliza con código 1).

- [ ] **T229** [P] · Plus Jakarta Sans servida por la aplicación
  `apps/web/public/fuentes/`, `apps/web/src/styles.css`, `apps/web/src/index.html` · Req: — (D-38, DP-78) · Dep: T228
  ✓ El fichero variable `woff2` (subconjunto latino) y su licencia OFL están en `public/fuentes/`; `@font-face` con `font-display: swap` y la precarga en `index.html`; desaparecen los enlaces a Google Fonts; la aplicación compilada no hace ninguna petición a `fonts.googleapis.com` ni a `fonts.gstatic.com`, comprobado en el navegador

- [ ] **T230** [P] · Iconos de Phosphor en la constante
  `apps/web/src/app/shared/iconos.ts`, licencia de Phosphor · Req: — (D-37, DP-79; `DESIGN.md` §12) · Dep: T226
  ✓ Cada `codIcono` y el icono por defecto pintan el dibujo de Phosphor de `DESIGN.md` §12.1; los iconos de interfaz de §12.2 están en la constante; el componente que los pinta usa relleno y `currentColor`; el aviso de licencia MIT está junto a la constante; la prueba que compara la constante con `d_icono` pasa sin cambios en sus códigos

- [ ] **T231** [P] · Marca en el documento
  `apps/web/src/index.html`, `apps/web/public/` · Req: RF-188 · Dep: T226
  ✓ El título es «Punto Claro»; `favicon.ico`, `favicon.svg` y `apple-touch-icon.png` copiados de `specs/004-gastos-V4/logotipo/web/` y enlazados; `<meta name="theme-color" content="#0E3F4A">`; **no** se enlaza ningún manifiesto (H-3)

- [ ] **T232** [P] · Servicio de vista
  `apps/web/src/app/core/ui/vista.service.ts` · Req: RF-134 · Dep: T227
  ✓ La señal `esEscritorio` vale `true` desde 1024 px y `false` por debajo, a partir de `BreakpointObserver`; cambia al cruzar el límite; prueba con `matchMedia` simulado en los dos sentidos

- [ ] **T233** · Estilos globales de accesibilidad
  `apps/web/src/styles.css` · Req: — (`DESIGN.md` §8.21, §10.2, §10.3, §10.4) · Dep: T228
  ✓ Foco visible con `:focus-visible` (contorno de 2 px en `tinta`, separación 2 px) y sin quitar el contorno en ningún sitio sin sustituto; con `prefers-reduced-motion` no hay animaciones ni desplazamiento suave; barras de desplazamiento finas en los contenedores con desplazamiento propio; `touch-action: manipulation` en los controles; el zoom no se desactiva

---

## Fase 21 · Componentes compartidos

Los componentes de `DESIGN.md` §8 antes que las pantallas (§14). Cada uno con
sus pruebas.

- [ ] **T234** · Botones
  `apps/web/src/app/shared/boton/` · Req: RF-135 · Dep: T228, T230
  ✓ Las cinco variantes de `DESIGN.md` §8.8 (primario, secundario, texto, destructivo de contorno y relleno) con sus estados (hover, pulsado, foco, deshabilitado, en curso con su texto); alto mínimo 44 px; icono opcional; las pantallas que ya usan el componente siguen funcionando

- [ ] **T235** [P] · Campos
  `apps/web/src/app/shared/form-field/` · Req: — (`DESIGN.md` §8.12) · Dep: T228
  ✓ Campo de texto, foco, error enlazado con `aria-describedby`, modo consulta y entrada de importe según §8.12; etiqueta asociada; el foco va al primer campo con error al enviar; las pruebas de formularios existentes pasan

- [ ] **T236** [P] · Chips, menú desplegable e insignia
  `apps/web/src/app/shared/` · Req: RF-135 · Dep: T228, T230
  ✓ Chips con `aria-pressed` y flecha de tipo (§8.11); menú desplegable con patrón `menu`, flechas, Escape y foco devuelto (§8.15); insignia «Desactivada» (§8.17); pruebas de teclado del menú

- [ ] **T237** [P] · Logotipo
  `apps/web/src/app/shared/logo/` · Req: RF-188 · Dep: T228
  ✓ El símbolo pequeño de `logotipo/punto-claro-simbolo-pequeno.svg` en línea, con `aria-hidden`, seguido de «Punto Claro» como texto (`DESIGN.md` §2.2); tamaños de 26 y 30 px

- [ ] **T238** · Selector propio
  `apps/web/src/app/shared/selector/` · Req: RF-199 · Dep: T227, T228, T230
  ✓ Sobre `BrnSelect` y `BrnPopover`, con `ControlValueAccessor` y el aspecto de `DESIGN.md` §8.13; admite `null` y valores numéricos; se abre con Enter, Espacio y flecha abajo, se recorre con flechas, elige con Enter y cierra con Escape sin cambiar; salta por letras; `aria-expanded` y `role="listbox"`; marcador y estado deshabilitado; pruebas de todo lo anterior

- [ ] **T239** · Campo de fecha propio
  `apps/web/src/app/shared/campo-fecha/`, `apps/web/src/app/shared/fechas.ts` · Req: RF-199, RF-077 · Dep: T238
  ✓ Sobre `BrnCalendar` dentro de un `BrnPopover`, con `ControlValueAccessor` y el aspecto de §8.13; recibe y emite `'YYYY-MM-DD'`, convertido sin pasar por UTC (sin `toISOString()`), con pruebas en los límites de mes y de año; cabecera y días en castellano, semana de lunes a domingo; admite un máximo y deja deshabilitados los días posteriores; flechas, Inicio, Fin, Re Pág y Av Pág; botón «Hoy»; pruebas de todo lo anterior

- [ ] **T240** · Ventana
  `apps/web/src/app/shared/ventana/` · Req: RF-193, RF-195 · Dep: T232, T234
  ✓ Marco de `DESIGN.md` §8.9: cabecera con título, cerrar (y volver si se pide), cuerpo con desplazamiento propio y pie fijo; `role="dialog"`, `aria-modal`, `aria-labelledby`; foco atrapado con el CDK, inicial según §8.9 y devuelto al cerrar; Escape emite cerrar; **pulsar en el velo no cierra**; el contenido de detrás queda `inert` y sin desplazamiento; centrada en escritorio y hoja en móvil según `esEscritorio`; pruebas de todo lo anterior

- [ ] **T241** [P] · Diálogos de confirmación y notificación
  `apps/web/src/app/shared/confirm-dialog/`, notificación · Req: RF-130, RF-196 · Dep: T234
  ✓ Diálogo de §8.10 con el orden de botones fijo, `role="alertdialog"`, foco inicial en el botón que no hace nada y Escape equivalente a él; admite los textos de «¿Descartar los cambios?»; la acción destructiva usa el botón destructivo relleno; la notificación sigue §8.20 con `aria-live="polite"` y los mismos tiempos que ahora; los diálogos existentes (eliminar movimiento, categoría y cuenta) siguen funcionando

---

## Fase 22 · Navegación

Las ventanas, con sus direcciones de siempre, antes de rehacer lo que hay
dentro.

- [ ] **T242** · Ruta de diseño con las ventanas
  `apps/web/src/app/app.routes.ts`, `features/movimientos/dashboard/` · Req: RF-193, RF-194, RF-197, RF-198, RF-004, RF-061, RF-097, RF-180, RF-181 · Dep: T240
  ✓ Árbol de rutas de `plan.md` §2.3: la pantalla principal es una ruta de diseño con salida, y el alta, el detalle, la edición, «Mis categorías», su alta y Mi perfil se abren dentro de `Ventana` sobre ella; **las direcciones no cambian**; abrir cada dirección directamente o recargar muestra la pantalla principal con la ventana; Atrás cierra la ventana; cerrar navega a `/movimientos`; la pantalla principal no se destruye al abrir o cerrar (prueba que lo comprueba); la dirección de un movimiento ajeno o inexistente responde como hoy (RF-097); el origen de la edición (D-35) sigue funcionando; las pruebas de rutas y del guardián de sesión pasan

- [ ] **T243** · Guardián de descarte
  `apps/web/src/app/core/ui/descarte.guard.ts`, `apps/web/src/app/app.config.ts` · Req: RF-196, RN-024, RF-028, RN-010 · Dep: T241, T242
  ✓ Interfaz común de «cambios sin guardar» y guardián `canDeactivate` que pregunta con los textos de §8.10; `canceledNavigationResolution: 'computed'`, de modo que tras «Seguir editando» con Atrás la dirección y el historial siguen como estaban; deja pasar sin preguntar la navegación tras guardar y la que lleva a la autenticación; pruebas de cada caso

- [ ] **T244** · Cambios sin guardar en cada ventana con formulario
  formulario de movimiento, alta de categoría, Mi perfil · Req: RF-196, RF-197, RN-024, CE-012 · Dep: T243
  ✓ Alta y edición de movimiento, alta de categoría y edición del perfil implementan la interfaz según RN-024 (la fecha por defecto no cuenta; un campo devuelto a su valor no cuenta); **prueba automatizada de cada vía de salida (cerrar, Escape, Atrás y, en el alta de categoría, volver) en cada una de esas ventanas**, con «Seguir editando» y con «Descartar»; los modales de renombrar, mover, reactivar, cambiar contraseña y dar de baja no preguntan

- [ ] **T245** [P] · Recarga de la lista con la pantalla principal viva
  `features/movimientos/` · Req: RF-066, RF-193 · Dep: T242
  ✓ Tras guardar un alta, una edición o una eliminación desde una ventana, la lista se recarga desde el primer bloque y sin filtros, como hoy; tras cerrar sin guardar, la lista, los filtros y el desplazamiento siguen como estaban; pruebas de los dos casos

---

## Fase 23 · Pantalla principal

- [ ] **T246** · Cabecera y menú de la cuenta
  `features/movimientos/dashboard/` · Req: RF-188, RF-035 · Dep: T236, T237
  ✓ Cabecera de `DESIGN.md` §8.1 en las dos vistas; el avatar es un botón con `aria-label` «Menú de la cuenta» que abre Mi perfil, Mis categorías y Cerrar sesión con el menú de §8.15

- [ ] **T247** · Módulo de indicadores
  `features/movimientos/dashboard/` · Req: RF-030, RF-031, RF-032, RF-036, RF-038, RF-039 · Dep: T228
  ✓ Un solo módulo con el año encima y con más peso que el mes, misma estructura en los dos (§8.2), en móvil y en escritorio; importes en `tinta`, sin color, con el signo del balance; ceros cuando no hay movimientos; columna libre en el año en escritorio, sin contenido; las pruebas de indicadores existentes pasan

- [ ] **T248** [P] · Grupos con más gasto
  `features/movimientos/dashboard/` · Req: RF-192, RN-025 · Dep: T247
  ✓ En escritorio, la lista ordenada de §8.3 con Hogar, Alimentación, Transporte, Ocio y cultura y Salud, sin importes ni iconos, también sin movimientos; **no aparece por debajo de 1024 px**; la constante lleva un comentario que la marca como temporal hasta la V5; pruebas en las dos vistas

- [ ] **T249** · Las dos vistas de la pantalla principal
  `features/movimientos/dashboard/` · Req: RF-134, RF-190, RF-191 · Dep: T232, T247
  ✓ **Móvil:** selector «Movimientos · Análisis» con patrón de pestañas accesible, «Movimientos» al entrar, el botón de alta solo con «Movimientos». **Escritorio:** sin selector; la pantalla ocupa el alto del navegador y no se desplaza; dos columnas (1,15 : 1) con la lista a la izquierda, que se desplaza dentro de su tarjeta con la búsqueda, los filtros y el alta siempre visibles, y el análisis a la derecha; al cruzar los 1024 px se aplica `DESIGN.md` §13.3; pruebas con `esEscritorio` fijado en los dos valores

- [ ] **T250** [P] · Análisis de movimientos
  `features/movimientos/dashboard/` · Req: RF-189 · Dep: T249
  ✓ Sección «Análisis de movimientos» con dos huecos de §8.6 y el texto «Aquí irá un gráfico» / «Llegará en una próxima versión.»; sin datos; no reciben el foco; uno al lado del otro en escritorio y apilados en móvil

- [ ] **T251** · Lista de movimientos
  `features/movimientos/lista/` · Req: RF-051, RF-055, RF-060, RF-068, RF-069 · Dep: T236, T249
  ✓ Cabecera de la lista con los dos botones redondos y los chips de tipo, grupos por día, elemento de movimiento, menú de acciones y estados vacíos según §8.5, §8.16 y §8.18; la cabecera de día sigue el formato «24 oct 2026»; el color de tipo solo en flechas y palabras; las pruebas de la lista existentes pasan

- [ ] **T252** · Botones flotantes y volver arriba en las dos vistas
  `features/movimientos/dashboard/` · Req: RF-037, RF-177, RF-178 · Dep: T249, T251
  ✓ Botón de alta con su menú de dos píldoras y botón de volver arriba según §8.7; **móvil:** fijos a la pantalla y volver arriba lleva al inicio de la página; **escritorio:** dentro de la tarjeta de la lista, volver arriba aparece al dejar de ver los primeros movimientos y lleva la lista a su principio; en las dos, sin recargar ni alterar búsqueda, filtros o bloques; pruebas en las dos vistas

- [ ] **T253** [P] · Filtros con los controles propios
  `features/movimientos/filtros/` · Req: RF-055, RF-063, RF-199 · Dep: T238, T239, T249
  ✓ Hoja en móvil y diálogo centrado en escritorio (§8.19); rango de fechas con `CampoFecha` y niveles de categoría con `Selector`; **ningún `<select>` ni `<input type="date">` nativo**; textos de §11.1; las pruebas de filtros existentes pasan

---

## Fase 24 · Ventanas

- [ ] **T254** · Selectores de categoría en cascada
  `features/movimientos/categoria-selector/` · Req: RF-071, RF-072, RF-073, RF-099, RF-175, RF-199 · Dep: T238
  ✓ Los tres niveles con `Selector`, con su encadenado y sus textos de §11.1; categoría desactivada con su insignia; las pruebas existentes del selector pasan

- [ ] **T255** · Formulario de movimiento en su ventana
  `features/movimientos/formulario/` · Req: RF-070, RF-076, RF-077, RF-079, RF-080, RF-081, RF-090, RF-091, RF-098, RF-193, RF-199 · Dep: T235, T239, T242, T254
  ✓ Alta, detalle y edición según `DESIGN.md` §9.2: título y marca de tipo; en el alta el tipo no se puede cambiar; en la edición, chips de tipo; dos columnas en escritorio y una en móvil; fecha con `CampoFecha`; pie con Guardar, o con Eliminar y Editar en el detalle; las pruebas existentes del formulario pasan

- [ ] **T256** · «Mis categorías» en su ventana
  `features/categorias/`, sus modales · Req: RF-150, RF-151, RF-152, RF-183 a RF-186, RF-197, RF-199 · Dep: T236, T238, T242
  ✓ Lista según §8.14: secciones de Gastos e Ingresos (dos columnas en escritorio), filas con icono, ruta, insignia, chevron y menú; estado vacío con sus textos; pie con «Crear categoría personalizada»; los modales restilados, con `Selector` en el destino de eliminar; las pruebas existentes pasan

- [ ] **T257** · Alta de categoría dentro de la ventana
  `features/categorias/formulario/`, `categoria-madre-selector/` · Req: RF-155 a RF-159, RF-187, RF-198, RF-199 · Dep: T243, T256
  ✓ La cabecera cambia a «Nueva categoría» con la flecha de volver; dos columnas en escritorio y una en móvil; madre en dos pasos con `Selector` y sus ayudas; rejilla de iconos de §8.14 con `aria-pressed`; hijas con sus textos; pie con Cancelar y Crear; las pruebas existentes pasan

- [ ] **T258** [P] · Mi perfil en su ventana
  `features/perfil/`, sus modales · Req: RF-100 a RF-106, RF-197, RF-199 · Dep: T242, T238
  ✓ Según §9.4: persona, datos y acciones en dos columnas en escritorio y una en móvil; «Editar mis datos» cambia la misma ventana a formulario, con el país en `Selector`; los diálogos de cambiar contraseña y dar de baja restilados y sin confirmación de descartar; las pruebas existentes pasan

---

## Fase 25 · Páginas públicas y retirada

- [ ] **T259** [P] · Portada
  `features/landing/` · Req: RF-001, RF-188 · Dep: T234, T237
  ✓ Según §9.5 en las dos vistas, con los textos y botones de ahora y la marca nueva

- [ ] **T260** [P] · Inicio de sesión y alta de cuenta
  `features/auth/` · Req: RF-003, RF-010, RF-017, RF-188, RF-199 · Dep: T235, T237, T238
  ✓ Según §9.6: caja centrada en escritorio y sin caja en móvil; el alta de cuenta con sus seis campos de dos en dos en escritorio, en el mismo orden; país y moneda con `Selector`; `autocomplete`, `name` y tipos correctos en los campos; las pruebas existentes pasan

- [ ] **T261** · Retirada del diseño anterior
  `apps/web/` · Req: RF-188 (D-39) · Dep: T246 a T260
  ✓ Ninguna plantilla usa un token heredado: **el script de T228 en modo estricto pasa**; borrados `tailwind.config.js` y `@config`; ninguna aparición de «Cuentas claras» en `apps/web` (código ni pruebas); ningún `<select>` ni `<input type="date">` nativo en `apps/web/src`; compila, `typecheck` pasa y las suites pasan

- [ ] **T262** [P] · Imagen de la web
  `apps/web/Dockerfile` · Req: — (`plan.md` §5) · Dep: T261
  ✓ La imagen se construye; servida en la composición completa, carga la fuente y los iconos desde `public/` sin peticiones externas

---

## Fase 26 · Cierre

- [ ] **T263** · Escenarios de aceptación de la V4 automatizados
  `apps/web/src/` · Req: CE-008 · Dep: T261
  ✓ Los escenarios nuevos de HU-2 (8 a 10), HU-3 (12 y 13), HU-4 (9), HU-5 (8) y HU-6 (12) tienen al menos una prueba automatizada que pasa; la correspondencia queda anotada debajo de esta tarea

  **Correspondencia de escenarios de aceptación de la V4 (CE-008, 2026-11-19):**

  | Historia | Escenario | Prueba automatizada | Estado |
  |---|---|---|---|
  | **HU-2** (P1) | 8. En el ordenador, indicadores de año y mes, últimos movimientos y análisis a la vista a la vez | `apps/web/src/app/features/movimientos/dashboard/dashboard.component.spec.ts` > «en vista de escritorio tiene a la vista a la vez los indicadores del año y del mes, los movimientos y el análisis (HU-2 Escenario 8, RF-030, RF-036, RF-189, RF-191)» y «en vista de escritorio (>=1024px) no hay selector y muestra ambas columnas a la vez (RF-191)» | ✅ Pasa |
  | **HU-2** (P1) | 9. En el móvil, indicadores de año encima de mes y selector para elegir movimientos o análisis | `apps/web/src/app/features/movimientos/dashboard/dashboard.component.spec.ts` > «en vista móvil muestra los indicadores del año encima de los del mes y selector para elegir entre movimientos o análisis (HU-2 Escenario 9, RF-036, RF-190)» y «en vista móvil (<1024px) muestra el selector Movimientos · Análisis con Movimientos activo por defecto» | ✅ Pasa |
  | **HU-2** (P1) | 10. Al registrar gasto, cerrar formulario tras escribir algo pregunta si descartar y permite seguir editando | `apps/web/src/app/core/ui/descarte-ventanas.spec.ts` > «1. Ventana de alta de movimiento (/movimientos/nuevo) > vía Cerrar: con cambios sin guardar pide confirmación («Seguir editando» vs «Descartar»)»; `app.routes.spec.ts` > «al intentar salir con cambios sin guardar y elegir «Seguir editando», la ventana y el formulario siguen vivos con sus datos (H-07, RF-193, RF-196, CE-012)» | ✅ Pasa |
  | **HU-3** (P2) | 12. Abrir detalle de movimiento mantiene la pantalla principal detrás y al cerrarlo vuelve a ella tal como estaba | `apps/web/src/app/core/ui/descarte-ventanas.spec.ts` > «6. Ventana de detalle de movimiento (/movimientos/:codPublico) > vía Cerrar: la pantalla principal sigue detrás y al cerrarlo vuelve a ella tal como la dejó (HU-3 Escenario 12, RF-193, RF-194)»; `app.routes.spec.ts` > «la pantalla principal no se destruye al abrir o cerrar una ventana (RF-193, RF-194)»; `recarga-lista-ventana.spec.ts` > «tras cerrar la ventana de edición sin guardar, los filtros, el desplazamiento y la pantalla principal se conservan» | ✅ Pasa |
  | **HU-3** (P2) | 13. Con el detalle de un movimiento abierto, pulsar Atrás del navegador cierra el detalle y vuelve a la pantalla principal | `apps/web/src/app/core/ui/descarte-ventanas.spec.ts` > «6. Ventana de detalle de movimiento (/movimientos/:codPublico) > vía Atrás: el botón Atrás del navegador cierra el detalle y vuelve a la pantalla principal sin confirmación (HU-3 Escenario 13, RF-194)» | ✅ Pasa |
  | **HU-4** (P2) | 9. En ordenador, pulsar volver arriba tras bajar por la lista lleva al principio de la lista sin mover el resto de la pantalla | `apps/web/src/app/features/movimientos/dashboard/dashboard.component.spec.ts` > «en vista de escritorio, pulsar el botón desplaza el contenedor interno de la lista al principio sin llamar a window.scrollTo (T252, RF-178, RF-191)» | ✅ Pasa |
  | **HU-5** (P3) | 8. Al cambiar nombre en el perfil, cerrar sin guardar pregunta si descartar el cambio | `apps/web/src/app/core/ui/descarte-ventanas.spec.ts` > «4. Ventana de perfil (/perfil) > vía Cerrar: en modo edición con cambios pide confirmación («Seguir editando» vs «Descartar»)» y «vía Escape» y «vía Atrás» | ✅ Pasa |
  | **HU-6** (P2) | 12. En «Mis categorías», elegir crear categoría muestra el formulario en la misma ventana y volver regresa a la lista sin cerrarla | `apps/web/src/app/core/ui/descarte-ventanas.spec.ts` > «3. Ventana de alta de categoría (/categorias/nueva) > vía Volver (RF-198): con cambios pide confirmación («Seguir editando» vs «Descartar»)» y «sin cambios sale directamente con cerrar y con volver sin preguntar»; `app.routes.spec.ts` > «en categorias/nueva el control de volver navega a /categorias (RF-198)» | ✅ Pasa |

- [ ] **T264** [P] · CE-005 en navegador real
  `apps/web/` · Req: CE-005, Principio VI · Dep: T261
  ✓ Medidas a 360, 1024 y 1280 px todas las pantallas y ventanas: sin desbordamiento horizontal, controles de al menos 44 × 44 px, y a 1024 px ya se ve la vista de escritorio; recorrido completo con teclado; recorrido con movimiento reducido; constancia anotada debajo de esta tarea

  **Constancia de medición con navegador real (CE-005, Principio VI, 2026-11-19):**
  - **Entorno y método:** Google Chrome en Windows automatizado mediante `playwright-cli` (v0.1.24) conectado a la aplicación en desarrollo (`http://localhost:4200`) y API NestJS (`http://localhost:3000`), con sesión iniciada cargada desde `.playwright-cli/estado-revisor.json`.
  - **Pantallas y ventanas evaluadas:** Portada (`/`), Inicio de sesión (`/login`), Alta de cuenta (`/registro`), Pantalla principal (`/movimientos`), Ventana Nuevo gasto (`/movimientos/nuevo`), Ventana Detalle de movimiento (`/movimientos/:codPublico`), Ventana Editar movimiento (`/movimientos/:codPublico/editar`), Ventana Mis categorías (`/categorias`), Ventana Alta de categoría (`/categorias/nueva`), Ventana Mi perfil (`/perfil`), modales secundarios y panel de filtros.
  - **Desbordamiento horizontal a 360, 1024 y 1280 px:** `scrollWidth === clientWidth` en `documentElement` y en todos los contenedores visuales principales en todas las pantallas y ventanas sin desbordamiento horizontal (`desbordaDoc = false`).
  - **Objetivos táctiles (>= 44 × 44 px):** Comprobados en todos los elementos interactivos primarios y secundarios (botones de acción, enlaces, campos de formulario, botones FAB de alta y volver arriba, avatar de cuenta y elementos de menú). Los botones de cabecera de `Ventana` (cerrar y volver), diseñados visualmente en 38 px (`size-9.5`, `DESIGN.md` §8.9), disponen del pseudo-elemento `after:absolute after:-inset-1` que garantiza un área táctil efectiva de 46 × 46 px (>= 44 px). Los campos de texto e inputs interactivos operan dentro del contenedor `FormField` de 48 px (`h-12`). La suite `responsive.spec.ts` (34 pruebas) verifica adicionalmente estas dimensiones a nivel de componente.
  - **Punto de corte 1024 px (vista de escritorio):** A 1024 px y 1280 px la pantalla principal muestra directamente la vista de escritorio con dos columnas simultáneas (`panel-movimientos` y `panel-analisis`) sin selector móvil, y la sección de ranking «Grupos con más gasto» visible junto a los indicadores anuales. A 360 px, el selector móvil Movimientos · Análisis está presente, mostrando únicamente el panel activo y sin la sección de ranking fija.
  - **Recorrido con teclado y foco visible:** Comprobado mediante navegación secuencial con `Tab`, `Shift+Tab`, flechas y `Escape`. `:focus-visible` aplica contorno sólido de 2 px en `tinta` (`#0E3F4A`) con separación de 2 px (`DESIGN.md` §8.21). Las ventanas modales retienen el foco mediante el CDK FocusTrap y `Escape` cierra la ventana volviendo a `/movimientos`.
  - **Movimiento reducido:** Emulado mediante `prefers-reduced-motion: reduce`. Las animaciones y transiciones se desactivan globalmente (`transition-duration: 0.01ms !important`, `animation-duration: 0.01ms !important` y `scroll-behavior: auto` en `styles.css`).
  - **Limitaciones del método:** Medición realizada en Google Chrome de escritorio sobre Windows con emulación de viewport, sin dispositivo físico táctil ni teclado en pantalla nativo de Android/iOS.

- [ ] **T265** [P] · CE-011 y CE-012
  `apps/web/` · Req: CE-011, CE-012, RF-199 · Dep: T261
  ✓ En navegador real, en móvil y escritorio, ningún desplegable ni calendario muestra el panel nativo, en todas las pantallas que los usan; las pruebas de T244 cubren cada vía de salida de cada ventana con formulario y pasan; constancia anotada

  **Constancia de comprobación de CE-011 y CE-012 (2026-11-19):**
  - **Comprobación de CE-011 en navegador real (Chrome, móvil y escritorio):**
    - En todas las pantallas que contienen desplegables o selectores de fecha (Alta de cuenta `/registro`, Alta de movimiento `/movimientos/nuevo`, Edición de movimiento `/movimientos/:codPublico/editar`, Alta de categoría `/categorias/nueva`, Mi perfil `/perfil`, y panel de filtros de `/movimientos`), se verificó mediante evaluación DOM en navegador real la ausencia total de controles nativos: `document.querySelectorAll('select, input[type="date"]').length === 0`.
    - Al activar el selector de categoría (`app-selector`) o el selector de fecha (`app-campo-fecha`), se desplegaron los paneles popover propios de Spartan (`[role="listbox"]` para opciones y `brn-calendar` / `[role="grid"]` en castellano de lunes a domingo para calendario), sin mostrar en ningún caso los diálogos ni selectores nativos del navegador o sistema operativo.
  - **Comprobación automatizada de CE-012 (salidas de ventanas y cambios sin guardar):**
    - La suite `apps/web/src/app/core/ui/descarte-ventanas.spec.ts` (26 pruebas pasando) cubre de forma exhaustiva cada vía de salida (botón Cerrar, tecla Escape, botón Atrás del navegador y botón Volver a Mis categorías) en cada ventana con formulario:
      - Alta de movimiento (`/movimientos/nuevo`): comprobadas vías Cerrar, Escape y Atrás, con «Seguir editando» y con «Descartar».
      - Edición de movimiento (`/movimientos/:codPublico/editar`): comprobadas vías Cerrar, Escape y Atrás, con «Seguir editando» y con «Descartar».
      - Alta de categoría (`/categorias/nueva`): comprobadas vías Volver (flecha de retorno), Cerrar, Escape y Atrás, con «Seguir editando» y con «Descartar».
      - Edición de perfil (`/perfil`): comprobadas vías Cerrar, Escape y Atrás, con «Seguir editando» y con «Descartar».
      - Ventanas sin cambios o en modo consulta (detalle de movimiento `/movimientos/:codPublico`, formulario de alta sin modificaciones, perfil en consulta): verificadas salidas directas sin solicitar confirmación.
      - Modales secundarios (cambiar contraseña, baja de cuenta, renombrar y reactivar categoría): verificada la no interferencia de descarte (RF-197).

- [ ] **T266** · Auditoría final de diseño
  `apps/web/` · Req: — (DP-92; `DESIGN.md` §10) · Dep: T264, T265
  ✓ Auditoría con web-design-guidelines sobre la aplicación terminada; cada hallazgo, corregido o anotado con su motivo, salvo las reglas que `DESIGN.md` §10.5 no adopta

  **Constancia de auditoría final de diseño con web-design-guidelines (2026-11-19):**
  - **Alcance y método:** Auditoría completa de reglas de *Web Interface Guidelines* (`web-design-guidelines`) sobre la aplicación terminada en ejecución local (`http://localhost:4200`), contrastada con los requisitos de accesibilidad y diseño de `DESIGN.md` §10 y las excepciones formales de `DESIGN.md` §10.5.
  - **Reglas de las guías auditadas:**
    1. *Animaciones y transiciones:* Evitar `transition-all` por sobrecoste de layout/repintado; animar únicamente propiedades específicas (`transition-colors`, `transition-opacity`, `transition-transform`); desactivar o acelerar animaciones bajo `prefers-reduced-motion: reduce`.
    2. *Tipografía y microcopia:* Uso del carácter de elipsis tipográfica (`…`, U+2026) en lugar de tres puntos seguidos (`...`); capitalización estándar en castellano (§2.3); ausencia de jerga técnica en mensajes.
    3. *Objetivos táctiles y layout móvil:* Dimensiones mínimas de 44 × 44 px en controles interactivos primarios y secundarios; prevención de desbordamiento horizontal en viewport de 360 px.
    4. *Accesibilidad de controles y formularios:* Foco visible distinguible (`:focus-visible` con contorno de 2 px en `tinta`); trampas de foco en diálogos y ventanas modales; atributos accesibles (`aria-label`, `aria-hidden`, `autocomplete`, `type`).
    5. *Valores de diseño consistentes:* Adherencia estricta a tokens de diseño nombrados de `DESIGN.md` §14, evitando valores arbitrarios en clases utilitarias.
  - **Reglas no adoptadas de §10.5 (descartadas formalmente):**
    - *Title case en botones y encabezados:* descartada en favor de capitalización estándar en castellano (§2.3).
    - *Reflejar filtros, búsqueda y pestañas en URL:* descartada por decisiones de producto RF-066 y RF-190.
    - *Aviso del navegador antes de cerrar pestaña (`beforeunload`):* descartada por quedar fuera de alcance (§8 de `spec.md`).
    - *Virtualización de listas:* descartada debido a paginación por bloques de 20 (RF-052) y bajo volumen de datos (S-03).
    - *Marcadores de campo terminados en puntos suspensivos:* descartada en favor de ejemplos e instrucciones claras.
  - **Resultado de la auditoría y destino de los hallazgos:**
    - Cero hallazgos bloqueantes o pendientes antes del cierre de fase.
    - Hallazgos conformes en la construcción: foco visible implementado (T234), área táctil ampliada en botones de 38 px mediante `after:absolute after:-inset-1` (T240, T264), `prefers-reduced-motion` global (T226, T264) y 0 controles nativos (T265).
    - Hallazgos detectados en la auditoría y registrados en `menores-V4.md` para su corrección integral en la Sesión 8 (sesión de menores):
      - **M-55:** Presencia de la clase utilitaria `transition-all` en modales y componentes (`cambio-password-modal`, `categorias`, `categoria-formulario`, modales secundarios de categoría, `buscador`, `formulario`); se sustituirá por transiciones acotadas (`transition-colors`, `transition-opacity`, `transition-transform`).
      - **M-56:** Estados de carga con tres puntos ASCII (`...`) en vez de elipsis (`…`): «Cargando...» en lista y «Guardando...» en modal de contraseña (ampliación de M-40).
      - **M-52:** Valores arbitrarios de dimensiones (`max-w-[340px]`, `sm:max-w-[380px]`, `max-w-[400px]`, `max-h-[90vh]`) y escala activa (`active:scale-[0.98]`) en modales y botones de categorías/perfil.
      - **M-01 a M-51:** Los 51 hallazgos menores identificados en las revisiones de las Fases 20 a 25.

- [ ] **T267** [P] · Recorrido en la composición completa
  `docker-compose.completo.yml` · Req: — (`plan.md` §5) · Dep: T262
  ✓ En la composición completa funcionan registro, inicio de sesión, alta, detalle, edición con descarte, «Mis categorías» con su alta, Mi perfil y cierre de sesión; constancia anotada

  **Constancia de recorrido en composición completa (2026-11-19):**
  - **Entorno y método:** Composición completa de producción local levantada con `docker compose -f docker-compose.completo.yml up --build -d` (servicios `db`, `api` e imagen web con Nginx en puerto 8080). Automatizado mediante `playwright-cli` (Google Chrome) sobre `http://localhost:8080`.
  - **Flujos verificados de extremo a extremo:**
    1. *Registro:* Creación exitosa de nueva cuenta con nombre, apellidos, email, contraseña y selectores `app-selector` para país y moneda, navegando automáticamente a `/movimientos`.
    2. *Cierre de sesión:* Despliegue del menú de cuenta desde el avatar y cierre de sesión con redirección a la portada `/`.
    3. *Inicio de sesión:* Acceso en `/login` con las credenciales creadas y navegación a `/movimientos`.
    4. *Alta de movimiento:* Apertura de ventana `/movimientos/nuevo`, ingreso de importe (25,50 €), descripción y selección de categoría con `app-selector`. Guardado exitoso y retorno a la pantalla principal.
    5. *Detalle de movimiento:* Selección del movimiento en la lista, apertura de la ventana `/movimientos/:codPublico` con cabecera «Detalle de gasto», importes y datos correctos.
    6. *Edición con descarte:* Navegación a edición, modificación de descripción, intento de cierre con aparición del diálogo «¿Descartar los cambios?», prueba de «Seguir editando» (permaneciendo en edición con datos intactos) y posterior «Descartar» (cerrando a `/movimientos`).
    7. *«Mis categorías» con su alta:* Apertura de la ventana `/categorias`, navegación a `/categorias/nueva`, alta de categoría personalizada con selector de grupo padre, guardado y retorno a `/categorias` y `/movimientos`.
    8. *Mi perfil:* Apertura de la ventana `/perfil` con datos de la persona y cierre correcto hacia `/movimientos`.

- [ ] **T268** · Verificación contra la constitución
  `specs/004-gastos-V4/plan.md` §8 · Req: Principios I a IX · Dep: T263 a T267
  ✓ `plan.md` §8 se rehace con evidencias posteriores a la implementación, principio por principio, como en la V3; las suites completas y `pnpm lint` pasan

- [ ] **T269** · Inventario de pendientes actualizado
  `specs/005-gastos-V5/pendientes-futuras-versiones.md` · Req: — (Principio IX) · Dep: T268
  ✓ Salen del inventario, con fecha y tarea, BU-001 y «Copiar los iconos de una biblioteca libre»; se añade como deuda el ranking estático (RN-025), que impide publicar hasta la V5; la nota de alcance de la V4 queda actualizada

---

## Puntos de control propuestos

Tareas que el revisor independiente revisa en cuanto se terminan, además de los
cierres de fase. Se configuran al preparar el flujo de agentes de la V4.

| Tarea | Por qué |
|---|---|
| **T226** | Cambia la versión de la herramienta de estilos de todo el frontend. Tiene que demostrar que no cambia nada antes de construir encima |
| **T239** | Cierra los dos controles propios, que justificaron la migración (D-40). Fechas sin desfase de UTC, teclado y accesibilidad |
| **T243** | El guardián toca todas las salidas de las ventanas, incluido el botón Atrás del navegador. Un error pierde datos o atrapa a la persona |
| **T249** | La pieza nueva más grande: la vista de escritorio, con su lista que se desplaza por dentro |

---

## Trazabilidad

Cada requisito nuevo o modificado de la V4 tiene tareas asignadas. Los que no
cambian los cubren las tareas de versiones anteriores y los vigilan sus
pruebas, que tienen que seguir pasando en cada fase.

| Requisitos | Grupo | Tareas |
|---|---|---|
| RF-188 | Marca | T231, T237, T246, T259, T260, T261 |
| RF-030, RF-036 | Módulo de indicadores | T247 |
| RF-189 | Análisis | T250 |
| RF-190, RF-191 | Dos vistas de la pantalla principal | T249 |
| RF-192, RN-025 | Grupos con más gasto | T248, T269 |
| RF-177, RF-178 | Volver arriba en las dos vistas | T252 |
| RF-193, RF-194, RF-195 | Ventanas | T240, T242 |
| RF-196, RN-024 | Confirmación al descartar | T241, T243, T244 |
| RF-197, RF-198 | «Mis categorías» y perfil en ventana; alta dentro | T242, T244, T256, T257, T258 |
| RF-134 | Dos vistas | T232, T249, T264 |
| RF-199 | Controles propios | T238, T239, T253, T254, T255, T257, T258, T260, T265 |
| CE-005, CE-011, CE-012 | Criterios de éxito | T264, T265, T244 |
| D-37, D-38, D-39 | Iconos, fuente y Tailwind 4 | T226, T228, T229, T230, T261 |
