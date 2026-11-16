# Investigación y decisiones técnicas — App de Control de Gastos, V4

**Feature:** `004-gastos-v4`
**Versión:** 4.0.0
**Fecha:** 2026-11-16
**Estado:** aprobado por la responsable del proyecto el 2026-11-16, junto con
las dependencias de D-39 y D-40
**Base:** `specs/003-gastos-V3/research.md` v3.0.0, que a su vez se apoya en
`specs/002-gastos-V2/research.md` v2.0.1
**Documentos de referencia:** `spec.md` v4.0.0, `decisiones-previas.md`
(DP-72 a DP-92) y `DESIGN.md` 3.0.0

> **Documento de cambios** (DP-70, DP-75). Recoge solo las decisiones técnicas
> nuevas de la V4, de D-37 en adelante, y las revisiones de decisiones
> anteriores. **Las decisiones D-01 a D-36 siguen vigentes** tal como están en
> los `research.md` de la V2 y la V3, salvo lo que diga el apartado
> «Revisiones». Donde este documento dice algo, manda sobre los anteriores.
>
> `plan.md` recoge **qué** se ha decidido; este documento, **por qué**, qué
> alternativas se descartaron y cuándo conviene revisar cada decisión.

---

## Resumen

| ID | Ámbito | Decisión | Principal descartada | Origen |
|---|---|---|---|---|
| D-37 | Iconos | SVG de Phosphor copiados a la constante del frontend | Instalar una biblioteca de iconos | DP-79 |
| D-38 | Tipografía | Plus Jakarta Sans servida por la aplicación: un fichero variable `woff2` | Google Fonts | DP-78, CA-V4-01 |
| D-39 | Estilos | Tailwind 4, en dos pasos: primero con la configuración heredada, después con los tokens nuevos | Seguir en Tailwind 3.4 | DP-91 (revisada) |
| D-40 | Controles | Desplegable y calendario sobre `@spartan-ng/brain`, con estilos propios | CDK + `flatpickr`; Angular ARIA | DP-91 (revisada), CA-V4-06 |
| D-41 | Navegación | Las ventanas son rutas hijas de una ruta de diseño que contiene la pantalla principal | Salidas con nombre; servicio de diálogos | DP-86, CA-V4-04 |
| D-42 | Confirmación | Un guardián `canDeactivate` común a las ventanas con formulario | Escuchar cada salida por separado | DP-87 |
| D-43 | Vistas | El cambio de vista se hace con CSS (`lg:`); una señal del CDK solo para la conducta | Componentes distintos por vista | DP-81, CA-V4-05 |

**Revisiones de decisiones anteriores:** D-13 (Tailwind), por D-39; D-23
(iconos), por D-37. Ninguna queda sustituida.

---

## D-37 · SVG de Phosphor copiados a la constante del frontend

**Contexto.** Desde la V2 los iconos se dibujan a mano en una constante del
frontend indexada por `codIcono` (D-23). Dibujarlos es lento y el resultado es
desigual. DP-79 decide tomar los de Phosphor, peso regular.

| Opción | Valoración |
|---|---|
| **Copiar los SVG a la constante** | Nada nuevo en tiempo de ejecución. Se conserva todo lo que justificaba D-23: la constante indexada por `codIcono`, la prueba que la compara con `d_icono` y el pintado sin HTML de fuera |
| Instalar `@phosphor-icons/*` o similar | Una dependencia y un mecanismo de carga para unos cuarenta dibujos. `AGENTS.md` lo prohíbe expresamente |
| Seguir dibujando | Es lo que se quiere dejar atrás |

**Decisión.**

- La constante `apps/web/src/app/shared/iconos.ts` cambia sus dibujos por los de
  Phosphor 2.1.1, peso regular. **Los `codIcono` no cambian**: no hay migración.
  La tabla de equivalencias está en `DESIGN.md` §12.
- Los dibujos de Phosphor son **relleno** sobre un lienzo de 256 × 256, no trazo
  sobre 24 × 24. La constante pasa a guardar el trazado y el `viewBox`, y el
  componente que los pinta usa `fill="currentColor"`.
- Los iconos de interfaz (flechas de tipo, buscar, cerrar…) entran en la misma
  constante, en un apartado propio, y sustituyen a los SVG escritos dentro de
  las plantillas.
- El aviso de licencia MIT de Phosphor se guarda junto a la constante.
- La prueba de D-23 que compara la constante con `d_icono` se mantiene.

**Cuándo revisarla.** Si hicieran falta iconos que Phosphor no tiene, o muchos
más de los actuales.

---

## D-38 · Plus Jakarta Sans servida por la aplicación

**Contexto.** Hoy Inter se pide a Google Fonts desde `index.html`. DP-78 decide
que la nueva tipografía la sirva la propia aplicación (CA-V4-01).

| Opción | Valoración |
|---|---|
| **Un fichero variable `woff2`, subconjunto latino** | Un solo fichero cubre los pesos 400 a 700 y los caracteres del castellano. Unos 50 kB |
| Cuatro ficheros estáticos, uno por peso | Cuatro peticiones y más peso total |
| Paquete `@fontsource/*` | Una dependencia para copiar un fichero |
| Google Fonts | Envía la IP de cada visita a un tercero; descartado en DP-78 |

**Decisión.**

- El fichero variable de Plus Jakarta Sans en `woff2`, subconjunto latino, va en
  `apps/web/public/fuentes/` junto a su licencia (SIL OFL 1.1).
- Se declara con `@font-face` (`font-weight: 200 800`,
  `font-display: swap`) y se precarga en `index.html` con
  `<link rel="preload" as="font" type="font/woff2" crossorigin>`.
- Desaparecen de `index.html` los enlaces a Google Fonts.
- Reserva: `system-ui, -apple-system, "Segoe UI", sans-serif`.

**Cuándo revisarla.** Si la aplicación se tradujera a idiomas fuera del
alfabeto latino.

---

## D-39 · Tailwind 4, en dos pasos

**Contexto.** DP-91 elegía `@spartan-ng/brain` para los controles a condición de
que no exigiera Tailwind 4. Al preparar este documento se comprobó en el
registro de paquetes que **todas sus versiones 1.x, de la 1.0.0 a la 1.9.0,
declaran `tailwindcss >= 4.0.0`** como dependencia. El inventario de pendientes
decía lo contrario. La responsable decidió el 2026-11-16 migrar a Tailwind 4
(revisión de DP-91), aprovechando que la V4 rehace todos los estilos.

| Opción | Valoración |
|---|---|
| **Tailwind 4, en dos pasos** | Primero el cambio de versión, sin tocar ningún estilo; después, los tokens nuevos. Cada paso se comprueba por separado |
| Tailwind 4 y tokens nuevos a la vez | Si algo se ve mal, no se sabe si es la versión o el token |
| Seguir en 3.4 | Obliga a descartar Spartan (D-40) |

**Prueba** (rama `spike/controles`, 2026-11-16):

- Se instalaron `tailwindcss` 4.3.5 y `@tailwindcss/postcss`, con un
  `.postcssrc.json` y `@import "tailwindcss"` más
  `@config "../tailwind.config.js"` en `styles.css`, **sin cambiar ninguna
  clase**.
- `ng build` compila; el CSS generado contiene las utilidades del proyecto
  (comprobadas `bg-surface`, `rounded-xl`, `lg:`, `active:scale-95`,
  `pb-safe`); `typecheck` pasa y **las 483 pruebas del frontend siguen
  pasando**.

**Decisión.**

1. **Paso 1, versión:** Tailwind 4 con la configuración heredada (`@config`),
   como en la prueba. No cambia nada visible.
2. **Paso 2, tokens:** los tokens de `DESIGN.md` 3.0.0 se declaran con `@theme`
   en `styles.css`, **conviviendo** con los heredados mientras se migran las
   pantallas. Cuando la última deja de usar los heredados, se retiran
   `tailwind.config.js` y `@config`. Una comprobación automática (búsqueda de
   clases heredadas en `src/`) impide cerrar la V4 con restos.

**Cuándo revisarla.** No aplica: es un cambio de versión. Las clases cuyo nombre
cambia en Tailwind 4 se revisan al migrar cada pantalla.

---

## D-40 · Desplegable y calendario sobre `@spartan-ng/brain`

**Contexto.** RF-199 pide desplegables y calendarios con el estilo de la
aplicación también en el panel que se abre, utilizables con teclado y lector de
pantalla, en castellano y con la semana desde el lunes (BU-001, DP-91,
CA-V4-06).

| Opción | Valoración |
|---|---|
| **`@spartan-ng/brain`** | Piezas de Angular sin estilo: desplegable con `ControlValueAccessor`, calendario con navegación por teclado y ARIA, textos y primer día de la semana configurables. Exige Tailwind 4 (D-39) |
| CDK + `flatpickr` | `flatpickr` no publica versión desde abril de 2022 y su accesibilidad es floja: habría que reforzarla para RF-199 |
| Angular ARIA (`@angular/aria`) | Oficial y sin exigencias de Tailwind, pero en Angular 21 está en vista previa y el calendario habría que construirlo entero |

**Prueba** (rama `spike/controles`, 2026-11-16). Un componente mínimo con el
desplegable y el calendario de Spartan, sin sus estilos, y cuatro pruebas
automáticas, **todas pasadas**:

| Comprobación | Resultado |
|---|---|
| Cabecera en castellano | «noviembre de 2026», con `Intl` y `provideBrnCalendarI18n` |
| Semana desde el lunes | Primera columna «lun.», última «dom.»; el lunes 2 de noviembre abre fila |
| Sin fechas futuras (RF-077) | El 17 sale deshabilitado con `max` = 16 de noviembre |
| Teclado en el calendario | Flecha derecha mueve el foco del 11 al 12; elegirlo devuelve `2026-11-12` |
| Desplegable | Empieza en `null`, se abre con flecha abajo (`aria-expanded`, `role="listbox"`) y guarda el código numérico elegido (`20000`) |

Con la prueba dentro, la suite completa pasa (487 pruebas), y `typecheck` y
`ng build` también.

**Decisión.**

- **Dependencias**, en `apps/web`, con versión exacta:
  - `@spartan-ng/brain` 1.9.0;
  - sus dependencias declaradas: `@angular/cdk` 21.2.14 (la de Angular 21),
    `clsx` y `tw-animate-css`. `luxon` no hace falta: es opcional.
- **Solo la capa sin estilo.** No se usa la capa de estilos de Spartan (`helm`)
  ni su CLI, que arrastra Nx. Los estilos son los de `DESIGN.md` §8.13.
- **Dos componentes propios en `shared/`**, con `ControlValueAccessor`:
  - un **selector**, sobre `BrnSelect` y `BrnPopover`. Admite valores numéricos
    y `null`;
  - un **campo de fecha**, sobre `BrnCalendar` dentro de un `BrnPopover`.
- **Fechas.** El calendario trabaja con `Date` (`provideNativeDateAdapter`). El
  campo convierte de `'YYYY-MM-DD'` a `Date` local al recibir el valor y de
  vuelta al emitirlo, **sin pasar por UTC**: nunca `toISOString()`, que puede
  cambiar el día. Fuera del componente, todo sigue siendo `'YYYY-MM-DD'`.
- **Textos** con `provideBrnCalendarI18n` e `Intl.DateTimeFormat('es-ES')`.
- **Pruebas.** jsdom no tiene `ResizeObserver` ni `scrollIntoView`, que
  Spartan usa al abrir el panel: se simulan en la configuración común de las
  pruebas.
- El código de la prueba no se reutiliza tal cual: es la base del diseño de los
  componentes.

**Riesgos.** Spartan publica a menudo (1.8 y 1.9 en pocas semanas): se fija la
versión exacta y se actualiza a propósito, nunca de pasada. Admite Angular
`>=21 <23`, así que no bloquea la futura subida a Angular 22.

**Cuándo revisarla.** Al subir a Angular 22, que trae Angular ARIA estable: si
entonces cubriera el calendario, se valoraría cambiar a lo oficial.

---

## D-41 · Las ventanas son rutas hijas de una ruta de diseño

**Contexto.** RF-193 a RF-198 piden que el alta, el detalle, la edición, «Mis
categorías» y el perfil se abran como ventanas sobre la pantalla principal,
**conservando sus direcciones** (`/movimientos/nuevo`, `/perfil`…), que el
botón Atrás las cierre y que la pantalla principal siga como estaba. Hoy cada
una es una ruta de primer nivel con su propio componente (CA-V4-04).

| Opción | Valoración |
|---|---|
| **Ruta de diseño sin dirección propia, con la pantalla principal y una salida para la ventana** | Las direcciones no cambian. La pantalla principal no se destruye al abrir o cerrar ventanas, así que conserva la lista, los filtros y el desplazamiento. Atrás y la apertura directa los resuelve el enrutador |
| Salidas con nombre (`/movimientos(ventana:nuevo)`) | Cambia las direcciones, en contra de RF-194 |
| Servicio de diálogos abierto desde cada ruta | Dos fuentes de verdad, la ruta y el diálogo, que hay que mantener sincronizadas a mano |
| Mantener pantallas aparte | No cumple RF-193 |

**Decisión.**

- Una **ruta de diseño** sin `path` propio, protegida por `sesionGuard`, cuyo
  componente es la pantalla principal (el panel actual) con un
  `<router-outlet>` para la ventana. Cuelgan de ella:
  - `movimientos`: sin ventana;
  - `movimientos/nuevo`, `movimientos/:codPublico` y
    `movimientos/:codPublico/editar`: el formulario de movimiento;
  - `perfil`: Mi perfil;
  - `categorias` y `categorias/nueva`: «Mis categorías» y su alta.
- La portada, el inicio de sesión y el registro no cambian de ruta.
- **Un componente `Ventana` en `shared/`** pone el marco común (`DESIGN.md`
  §8.9): cabecera, cuerpo con desplazamiento propio, pie, velo, foco atrapado
  (con el `FocusTrap` del CDK, que ya llega por D-40), `inert` sobre la pantalla
  principal, bloqueo del desplazamiento de detrás y Escape.
- **Cerrar** navega a `/movimientos`. **Atrás** es la navegación normal del
  navegador. Pulsar en el velo no hace nada.
- **El origen de la edición** (D-35) sigue viajando en el estado de la
  navegación, sin cambios.
- **El alta de una categoría** es la ruta hija `categorias/nueva`, que
  sustituye el contenido de la ventana de «Mis categorías» (RF-198). La flecha
  de volver navega a `/categorias`.
- **Recargar la lista tras guardar** (RF-066) sigue siendo cosa del almacén de
  movimientos: la pantalla principal no se destruye, así que hay que comprobar
  que el aviso de recarga llega igual que hoy.

**Cuándo revisarla.** Si una ventana necesitara abrirse sobre otra pantalla que
no sea la principal.

---

## D-42 · Un guardián `canDeactivate` para descartar cambios

**Contexto.** RF-196 y RN-024 piden confirmar antes de perder cambios por
cualquier salida sin guardar: el botón de cerrar, Escape, Atrás y la flecha de
volver. Todas acaban siendo una navegación del enrutador (D-41).

| Opción | Valoración |
|---|---|
| **Un guardián común `canDeactivate`** | Un solo sitio cubre las cuatro salidas, porque todas navegan. Cada ventana solo dice si tiene cambios |
| Escuchar cada salida por separado | Cuatro caminos que mantener por ventana; Atrás es difícil de interceptar fuera del enrutador |

**Decisión.**

- Las ventanas con formulario implementan una interfaz común con un método que
  dice si hay **cambios sin guardar** (RN-024): compara el valor actual del
  formulario con el inicial o el guardado.
- Un guardián `canDeactivate` en esas rutas pregunta con el `ConfirmService`
  que ya existe, con los textos de `DESIGN.md` §8.10.
- **Guardar** no pasa por la pregunta: el formulario marca el guardado como hecho
  antes de navegar.
- **Atrás:** el enrutador se configura con
  `canceledNavigationResolution: 'computed'`, para que, al elegir «Seguir
  editando», el historial del navegador quede como estaba y la dirección siga
  siendo la de la ventana.
- **Sesión caducada** (RF-028): la navegación a la autenticación por caducidad
  no pregunta. El guardián deja pasar cualquier navegación cuyo destino sea la
  autenticación.
- Cerrar la pestaña o recargar no se intercepta (fuera de alcance).

**Cuándo revisarla.** Si se pidiera confirmar también al cerrar la pestaña.

---

## D-43 · El cambio de vista se hace con CSS; una señal del CDK para la conducta

**Contexto.** RF-134 fija dos vistas, con la frontera en 1024 px. Casi todo lo
que cambia es colocación, pero hay conducta que también cambia: dónde va el
foco al abrir un alta, qué contenedor se desplaza para volver arriba, o si la
ventana entra como hoja o centrada (CA-V4-05).

| Opción | Valoración |
|---|---|
| **CSS con `lg:` para la colocación y una señal para la conducta** | Un solo árbol de componentes. La señal solo se lee donde la conducta cambia |
| Componentes distintos para cada vista | Duplica plantillas y pruebas, y deja de cumplir «la vista de escritorio solo reorganiza» |
| Solo CSS | No resuelve el foco ni el contenedor que se desplaza |

**Decisión.**

- **Colocación:** utilidades de Tailwind sin prefijo para móvil y con `lg:` para
  escritorio, como ya pide el Principio VI. El selector Movimientos | Análisis
  oculta con CSS lo que no está elegido solo por debajo de `lg`.
- **Conducta:** un servicio pequeño en `core/` expone la señal `esEscritorio`,
  a partir de `BreakpointObserver` del CDK (`(min-width: 1024px)`) y `toSignal`.
  Se usa en el foco inicial de las ventanas, en el botón de volver arriba (la
  página o la lista) y en la forma de la ventana.
- En las pruebas, la señal se sustituye por un valor fijo.

**Cuándo revisarla.** Si apareciera una tercera vista.

---

## Revisiones de decisiones anteriores

### D-13 · Tailwind CSS — Revisión V4

Sigue vigente: Tailwind con componentes propios, sin bibliotecas de componentes
con estilo. Cambian dos cosas:

- **Versión 4** (D-39), en lugar de 3.4.
- **Una capa de comportamiento sin estilo** (`@spartan-ng/brain`, D-40) para el
  desplegable y el calendario. No contradice D-13: no trae estilos, y lo que
  descartaba D-13 era pelear con una estética ajena.

### D-23 · Catálogo de iconos — Revisión V4

Sigue vigente el catálogo en la base de datos y el dibujo en el frontend,
indexado por `codIcono`. Cambia el origen de los dibujos (D-37): Phosphor en
lugar de dibujados a mano, y relleno sobre 256 × 256 en lugar de trazo sobre
24 × 24.

---

## Decisiones aplazadas

Se añaden a las de los `research.md` de la V2 y la V3.

| Cuestión | Motivo | Cuándo |
|---|---|---|
| Instalación como aplicación (manifiesto web) | No se puede comprobar en un teléfono sin desplegar (H-3). Los iconos y el manifiesto ya están en `specs/004-gastos-V4/logotipo/web/` | Primera versión publicada |
| Servicio `db` duplicado en la composición completa | Decisión de la responsable (H-4) | Cuando cambie la definición de la base |
| Endpoints de series y de grupos con más gasto | Los minigráficos y el ranking real son de la V5 (DP-84, DP-85) | V5 |
| Sustituir Spartan por Angular ARIA | Angular ARIA es estable en Angular 22 | Al subir a Angular 22 (D-40) |
