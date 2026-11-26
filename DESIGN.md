---
name: Punto Claro
version: 3.1.0
colors:
  lienzo: '#FCFDFD'
  fondo-escritorio: '#EEF2F2'
  tarjeta: '#FFFFFF'
  tinta: '#0E3F4A'
  sobre-tinta: '#FCFDFD'
  texto-2: '#4D5E63'
  borde: '#7F8E92'
  divisor: '#E4EAEB'
  melocoton: '#F7DFD0'
  melocoton-suave: '#FBEFE7'
  ingreso: '#1E6B52'
  gasto: '#B23A48'
  destructivo: '#8E1B1B'
  destructivo-suave: '#FBE7E7'
  velo: 'rgba(14, 63, 74, 0.42)'
typography:
  display-xl:
    fontFamily: Plus Jakarta Sans
    fontSize: 52px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.03em
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 34px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  display-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 26px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 19px
    fontWeight: '700'
    lineHeight: 26px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 17px
    fontWeight: '600'
    lineHeight: 22px
    letterSpacing: -0.005em
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
    letterSpacing: 0em
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 22px
    letterSpacing: 0em
  body-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
    letterSpacing: 0em
  label-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 18px
    letterSpacing: 0em
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.01em
  caption:
    fontFamily: Plus Jakarta Sans
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.02em
  numeric-hero:
    fontFamily: Plus Jakarta Sans
    fontSize: 34px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  numeric-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 19px
    fontWeight: '600'
    lineHeight: 26px
    letterSpacing: -0.01em
  numeric-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 15px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: -0.01em
rounded:
  sm: 8px
  md: 12px
  lg: 14px
  xl: 18px
  ventana: 22px
  hoja: 24px
  full: 9999px
spacing:
  space-xs: 4px
  space-sm: 8px
  space-md: 16px
  space-lg: 24px
  space-xl: 32px
  margen-movil: 16px
  margen-escritorio: 40px
---

> **Este fichero es vinculante.** Los valores de aquí son los que se
> implementan. Si una maqueta contradice algo de este documento, manda este
> documento.
>
> **Versión 3.0.0 (V4).** Se reescribe entero (DP-75 de
> `specs/004-gastos-V4/decisiones-previas.md`): marca Punto Claro, paleta
> «Petróleo y melocotón», Plus Jakarta Sans, iconos de Phosphor, vista de
> escritorio y ventanas sobre la pantalla principal. Sustituye a la versión
> 2.2.1 («Nordic Warmth»), que queda en el historial de Git. **Mientras la V4 no
> esté construida, el código sigue la 2.2.1.**
>
> **Versión 3.1.0 (ajustes tras la V4).** Ajustes de las pruebas de la persona
> responsable sobre la V4 construida, registrados en
> `specs/004-gastos-V4/ajustes-V4.md`: logotipo de la cabecera a 32 px con el
> nombre en `headline-md` (AJ-03, §2.2, §4.1 y §8.1), y portada con más aire y
> movimientos de ejemplo en la ilustración (AJ-01, AJ-02 y AJ-04, §9.5);
> cabecera del inicio de sesión y del alta de cuenta (AJ-05 a AJ-07, §9.6) y
> menos espacio sobre el inicio de sesión en móvil (AJ-08, §9.6); foco de los
> campos compuestos en el contenedor, como en el resto de campos (AJ-09, §8.12
> y §10.2); selector de tipo en la hoja de filtros con el tipo en «Todos»
> (AJ-10, §8.19 y §11), que al filtrar pasa a ser el tipo de la lista (AJ-12,
> §8.19); alto máximo de 640 px para las dos columnas de escritorio (AJ-13, §8.6
> y §9.1) y mínimo de 400 px, con desplazamiento de página solo si no caben
> (AJ-14, §5.1, §9.1 y §13); fondo `fondo-escritorio` en la pantalla principal
> y la portada de escritorio (AJ-15, §3.1, §9.1 y §9.5); el mismo fondo y la
> misma cabecera que la portada en el inicio de sesión y el alta de escritorio
> (AJ-16, §3.1 y §9.6).
>
> Los requisitos citados son los de `specs/004-gastos-V4/spec.md` o, si la V4
> no los cambia, los de la V3 y la V2. Material de referencia, no vinculante:
> `specs/004-gastos-V4/maquetas/` (pantallas en móvil y escritorio) y
> `specs/004-gastos-V4/logotipo/` (kit y guía del logotipo).
>
> **Formato.** Sigue la estructura de los DESIGN.md de Google Stitch
> (referencia: awesome-design-md): tokens en la cabecera YAML y, después,
> visión general, colores, tipografía, disposición, elevación, formas,
> componentes, pantallas, accesibilidad, comportamiento responsive, guía para
> agentes y huecos conocidos.

---

## 1. Visión general

**Punto Claro** es una aplicación web para llevar los gastos e ingresos
personales, sin conectar con bancos. Una persona apunta lo que gasta y lo que
ingresa, lo clasifica y ve cómo va su año y su mes. Se usa sobre todo en el
móvil, y desde la V4 tiene también una vista de escritorio pensada para la
pantalla ancha.

**Carácter de la marca:** cercana, clara, tranquila, honesta, sencilla,
eficiente, fiable y efectiva. El dinero genera ansiedad; la interfaz la reduce
con espacio, orden de lectura y un único color de acento sobrio. Nada de
gamificación, emojis ni exclamaciones.

**Rasgos clave:**

- Tinta **petróleo** (`tinta`) para el texto, las acciones principales y el
  logotipo, sobre un lienzo casi blanco (`lienzo`).
- **Melocotón** (`melocoton`, `melocoton-suave`) como único color cálido, para
  lo seleccionado, los fondos de icono y los destacados suaves.
- **El color marca el tipo de movimiento, nunca el importe:** verde para el
  ingreso y rojo para el gasto, solo en flechas y etiquetas de tipo.
- **Plus Jakarta Sans** en toda la interfaz, con cifras tabulares.
- Iconos de **Phosphor**, peso regular, copiados como SVG.
- Botones en **píldora**; tarjetas con borde fino y sin sombra; ventanas con
  sombra amplia sobre un velo petróleo.
- Una sola estructura en las dos vistas: cabecera con la marca, módulo de
  indicadores y, debajo, movimientos y análisis.

### Qué NO es, y por tanto qué no se diseña

Una herramienta generativa tiende a rellenar huecos con lo que parece razonable
en una aplicación financiera. **Nada de esto forma parte del producto:**

- Presupuestos, límites de gasto o barras de progreso.
- Metas de ahorro, inversiones o patrimonio.
- Selectores segmentados de periodo (día, semana, mes, año).
- Gastos o ingresos recurrentes, suscripciones o alertas.
- Tarjetas bancarias, saldos o conexión con bancos.
- Notificaciones.
- Barra de pestañas inferior o navegación lateral.
- Modo oscuro.
- **Gráficos con datos.** La V4 solo reserva su sitio en «Análisis» (§8.6); los
  gráficos llegan en la V5.

Si una pantalla necesita algo de esta lista, el problema está en la pantalla.

---

## 2. Marca

### 2.1 Nombre

La aplicación se llama **Punto Claro** (RF-188). Ningún texto de la interfaz usa
el nombre anterior, «Cuentas claras». El título del navegador es «Punto Claro».

### 2.2 Logotipo

**Idea:** el punto cierra la C y completa el círculo: las cuentas cuadran. Una
teja redondeada `tinta` con una C abierta y un punto en `melocoton`.

| Pieza | Fichero en `specs/004-gastos-V4/logotipo/` | Uso |
|---|---|---|
| Símbolo pequeño | `punto-claro-simbolo-pequeno.svg` | **Cabecera de la aplicación**, a 32 px en las dos vistas (AJ-03), y favicon. Válido de 16 a 32 px |
| Símbolo | `punto-claro-simbolo.svg` | A partir de 48 px |
| Horizontal | `punto-claro-horizontal.svg` | Teja y nombre, cuando el nombre va en trazos |
| Nombre | `punto-claro-nombre.svg` | Solo el nombre |
| Web | `web/` | Favicon, `apple-touch-icon` y color del tema (`#0E3F4A`) |

- **En la cabecera** el símbolo pequeño va seguido del texto «Punto Claro» en
  `headline-md` peso 700 y `tinta`, separado 8 px. Es texto vivo, no imagen:
  se lee, se traduce y se adapta.
- Se respeta la guía del logotipo (`logotipo/guia-logotipo.md`): sin estirar,
  sin girar, sin efectos y sin cambiar los colores.
- El símbolo dentro de la interfaz es decorativo (`aria-hidden="true"`): el
  nombre escrito al lado es lo que se anuncia.
- Se instalan el favicon (`.ico` y `.svg`), el `apple-touch-icon` y
  `<meta name="theme-color" content="#0E3F4A">`. **No** se instala el
  manifiesto de aplicación (V4, H-3).

### 2.3 Tono de los textos

- Castellano natural, en segunda persona del singular y en voz activa.
- Frases cortas. Ni exclamaciones ni texto de relleno.
- **Mayúscula solo al principio** de títulos, botones y etiquetas, como en
  castellano. No se usa el estilo de título inglés ni las mayúsculas
  sostenidas, salvo las cabeceras de sección de «Mis categorías» (§8.14).
- Puntos suspensivos con su carácter propio (`…`), comillas angulares («»)
  y el signo menos tipográfico (`−`, U+2212) en los balances negativos.
- Los estados de carga terminan en `…`: «Guardando…», «Cargando…».
- Los mensajes de error dicen qué ha pasado y qué hacer.

---

## 3. Colores

### 3.1 Papeles

| Token | Valor | Papel | Contraste sobre `lienzo` |
|---|---|---|---|
| `lienzo` | `#FCFDFD` | Fondo de la aplicación | — |
| `fondo-escritorio` | `#EEF2F2` | Fondo de la pantalla principal, la portada, el inicio de sesión y el alta en escritorio (AJ-15, AJ-16); en móvil siguen en `lienzo` | `tinta` encima: 10,2:1; `texto-2`: 6,0:1 |
| `tarjeta` | `#FFFFFF` | Tarjetas, ventanas, campos | — |
| `tinta` | `#0E3F4A` | Texto principal, acciones principales, logotipo, foco | 11,3:1 |
| `sobre-tinta` | `#FCFDFD` | Texto e iconos sobre `tinta` | 11,3:1 |
| `texto-2` | `#4D5E63` | Texto secundario, etiquetas, metadatos, iconos de interfaz | 6,7:1 |
| `borde` | `#7F8E92` | Borde de campos, botones de contorno y chips | 3,3:1 |
| `divisor` | `#E4EAEB` | Divisores y borde de tarjetas | decorativo |
| `melocoton` | `#F7DFD0` | Destacado suave: avatar, icono elegido en la rejilla, posición 1 del ranking, glifo del logotipo | `tinta` encima: 9,0:1 |
| `melocoton-suave` | `#FBEFE7` | Fondo de icono de categoría, bloque de importe, notas, fila seleccionada | `tinta` encima: 10,2:1 |
| `ingreso` | `#1E6B52` | Señal de ingreso | 6,3:1 |
| `gasto` | `#B23A48` | Señal de gasto | 5,7:1 |
| `destructivo` | `#8E1B1B` | Eliminar movimiento, categoría o cuenta | 8,9:1 |
| `destructivo-suave` | `#FBE7E7` | Fondo de aviso destructivo | `destructivo` encima: 7,6:1 |
| `velo` | `rgba(14,63,74,.42)` | Fondo atenuado detrás de ventanas y diálogos | — |

### 3.2 Reglas

- **`tinta` es el único acento.** Las acciones principales, el foco y lo
  activo usan `tinta`. El melocotón acompaña, nunca es una acción por sí solo.
- **El color marca el tipo, nunca el importe** (RF-039, RF-051). `ingreso` y
  `gasto` solo aparecen en las flechas y en las palabras de tipo: la señal de
  cada movimiento, los chips de tipo, las píldoras del botón de alta, las
  etiquetas de los indicadores y la marca de tipo de una ventana. **Todos los
  importes van en `tinta`**, también los balances.
- **El color nunca va solo.** Siempre lo acompaña la flecha (↙ hacia dentro
  para el ingreso, ↗ hacia fuera para el gasto) y, donde hay sitio, la palabra.
- **El balance no lleva color.** `tinta`, con `+` o `−`, y sin signo si es cero.
  Un balance negativo no es un error.
- **`destructivo` es exclusivamente destructivo.** Eliminar un movimiento, una
  categoría o la cuenta, y sus avisos. No se usa para gastos ni para errores de
  validación. Siempre va con su icono de papelera o con su confirmación.
- **Errores de validación:** texto en `destructivo` bajo el campo y borde del
  campo en `destructivo`. Es la única excepción a la regla anterior, porque el
  texto lo explica y no hay acción destructiva que confundir.
- **Lo deshabilitado** se muestra con opacidad 0,45 y no se oculta.
- El primer elemento de una lista no se destaca: todos reciben el mismo
  tratamiento.

---

## 4. Tipografía

**Plus Jakarta Sans** en toda la interfaz, con pesos 400, 500, 600 y 700. La
sirve la propia aplicación, sin pedirla a Google Fonts (DP-78). Su licencia
(SIL OFL 1.1) va con los ficheros. La pila de reserva es
`system-ui, -apple-system, "Segoe UI", sans-serif`.

### 4.1 Escala

| Token | Uso |
|---|---|
| `display-xl` | Titular de la portada en escritorio (34 px en móvil: `display-lg` sin cambiar el peso) |
| `display-lg` | Balance del año en escritorio |
| `display-md` | Balance del año en móvil; título de la caja de autenticación y alta de cuenta |
| `headline-md` | Título de ventana; título de la lista y de «Análisis de movimientos»; nombre de la marca en la cabecera (AJ-03) |
| `headline-sm` | Saludo, títulos de diálogo |
| `body-lg` | Texto de la portada |
| `body-md` | Texto general, descripciones, opciones |
| `body-sm` | Metadatos, rutas de categoría, ayudas |
| `label-md` | Botones, chips, pestañas |
| `label-sm` | Etiquetas de campo y de indicador, cabeceras de día |
| `caption` | Palabra de tipo bajo el importe, insignias |
| `numeric-hero` | Entrada de importe (30 px en móvil) |
| `numeric-lg` | Ingresos y gastos del año; balance del mes |
| `numeric-md` | Importe de cada movimiento; ingresos y gastos del mes |

### 4.2 Reglas numéricas

- **Todo token numérico lleva `font-variant-numeric: tabular-nums`**, y
  también cualquier cifra que se compare en columna.
- **Formato español:** `1.234,56 €`, con espacio irrompible antes del símbolo.
  Se formatea con `Intl.NumberFormat` sobre la cadena que llega del API.
- **Nunca se convierte un importe a número** para mostrarlo ni para calcular
  (Principio III). El signo del balance se añade sobre la cadena.
- Fechas con `Intl.DateTimeFormat`: «24 oct 2026» en las cabeceras de día.

### 4.3 Texto

- Los títulos llevan `text-wrap: balance`.
- Los textos que pueden ser largos (descripciones, nombres de categoría, rutas)
  se recortan con puntos suspensivos en una línea dentro de las filas, y se
  muestran enteros en el detalle.

---

## 5. Disposición

### 5.1 Vistas

| Vista | Anchura | Qué es |
|---|---|---|
| **Móvil** | < 1024 px | Una columna. Incluye la tableta en vertical |
| **Escritorio** | ≥ 1024 px (`lg`) | Pantalla principal en dos columnas, sin desplazamiento de página mientras quepa (§9.1). Incluye la tableta en horizontal |

**Mobile-first literal:** las utilidades sin prefijo son de la vista móvil y
`lg:` añade lo que cambia en la de escritorio. La vista de escritorio solo
reorganiza: no tiene funciones que no tenga la móvil, salvo la lista «Grupos
con más gasto» (RF-134, RF-192).

### 5.2 Retícula y espaciado

- Retícula base de 4 px; espacios con los tokens `space-*`.
- **Margen lateral:** 16 px en móvil (`margen-movil`) y 40 px en escritorio
  (`margen-escritorio`), más `env(safe-area-inset-left/right)`.
- **Entre bloques de la pantalla principal:** 14 px en móvil y 14-20 px en
  escritorio.
- **Relleno de tarjeta:** 16-18 px; 24 px en el bloque del año en escritorio.
- **Altura mínima de fila de lista:** 56 px.
- **Objetivo táctil mínimo: 44 × 44 px, sin excepciones.**
- **Áreas seguras:** `env(safe-area-inset-*)` arriba y abajo en la cabecera, los
  botones flotantes y el pie de las hojas.

### 5.3 Anchura máxima

En escritorio el contenido ocupa todo el ancho menos los márgenes, hasta
1440 px; a partir de ahí se centra. Las ventanas tienen su propia anchura (§8.9).

---

## 6. Elevación

Profundidad con **bordes finos y separación tonal**; la sombra se reserva para
lo que flota.

| Capa | Tratamiento |
|---|---|
| Lienzo | `lienzo` |
| Tarjeta | `tarjeta` + borde 1 px `divisor`. **Sin sombra** |
| Botón flotante | `tinta` + `0 6px 16px rgba(14,63,74,.25)` |
| Botón de volver arriba y píldoras del alta | `tarjeta` + borde 1 px `borde` + `0 4px 12px rgba(14,63,74,.15)` |
| Menú desplegable | `tarjeta` + borde 1 px `divisor` + `0 10px 28px rgba(14,63,74,.18)` |
| Ventana y diálogo | `tarjeta` + `0 24px 60px rgba(14,63,74,.28)` |
| Hoja móvil | `tarjeta` + `0 -8px 30px rgba(14,63,74,.2)` |
| Fondo de ventana | `velo`, sin desenfoque |

---

## 7. Formas

| Elemento | Radio | Token |
|---|---|---|
| Tarjetas de la pantalla principal | 18 px | `rounded-xl` |
| Grupos de un día, listas de categorías, bloques internos | 14 px | `rounded-lg` |
| Campos, selectores, celdas de icono, acciones de perfil | 12 px | `rounded-md` |
| Opciones de menú, insignia de posición | 8 px | `rounded-sm` |
| Ventana y diálogo | 22 px | `rounded-ventana` |
| Hoja móvil (solo esquinas superiores) | 24 px | `rounded-hoja` |
| Botones, chips, pestañas, avatar, botones redondos | circular | `rounded-full` |
| Fondo de icono de categoría | 11 px en filas de 38 px; 9 px en filas de 32 px | — |
| Logotipo | el suyo: radio 60 sobre 256 | — |

Trazo de los divisores: 1 px.

---

## 8. Componentes

Todos viven en `shared/` y se construyen antes que las pantallas (§14).

### 8.1 Cabecera

- **Móvil:** arriba, centrados, el logotipo de 32 px y «Punto Claro». Debajo, a
  la izquierda «Hola, {nombre}» en `headline-sm` y a la derecha el avatar.
- **Escritorio:** la misma disposición, con el mismo logotipo de 32 px.
- No hay navegación lateral ni barra inferior en ninguna vista.
- **Avatar:** círculo de 40 px (36 px en móvil), fondo `melocoton`, inicial en
  `label-md` peso 700 y `tinta`. Es un `<button>` con `aria-label` «Menú de la
  cuenta» que abre el menú de siempre: **Mi perfil**, **Mis categorías** y
  **Cerrar sesión**, con el estilo de menú desplegable (§8.15).

### 8.2 Módulo de indicadores

Una sola tarjeta (RF-030, RF-036), con dos partes separadas por un divisor
horizontal.

- **Año (arriba):** etiqueta «2026» en `label-sm` y `texto-2`.
  - **Cifras:** «↙ Ingresos» y «↗ Gastos», cada una con su etiqueta en
    `label-sm` y `texto-2` precedida de su flecha de color de 14 px, y su cifra
    en `numeric-lg`.
  - **Balance:** etiqueta «Balance» en `label-sm` y `texto-2`, cifra en
    `display-lg` (escritorio) o `display-md` (móvil).
- **Mes (abajo):** fondo `lienzo`. Etiqueta con el nombre del mes («Noviembre»).
  Ingresos y gastos en `numeric-md`; balance en `numeric-lg`.
- **Escritorio:** cada parte en fila: cifras | divisor vertical | balance. En
  el año, a la derecha y separada por otro divisor vertical, la lista **Grupos
  con más gasto** (§8.3). Entre el balance y la lista queda una columna libre:
  es el sitio del minigráfico de la V5 y en la V4 no muestra nada.
- **Móvil:** cifras a la izquierda y balance a la derecha, alineado a la
  derecha. Sin ranking ni columna libre. En el mes, cada cifra en una línea con
  la etiqueta a la izquierda y el importe a la derecha.
- Ingresos y gastos sin signo; el balance con el suyo (§3.2).

### 8.3 Grupos con más gasto

Solo en escritorio (RF-192).

- Título «Grupos con más gasto» en `label-sm` y `texto-2`.
- Lista ordenada (`<ol>`) de cinco filas: insignia de posición de 22 px, radio
  `rounded-sm`, fondo `melocoton-suave` (`melocoton` en la primera), número en
  `caption` peso 700; y el nombre del grupo en `body-md` peso 500.
- **Sin importes ni iconos.**
- **V4:** contenido fijo e igual para todas las personas: Hogar, Alimentación,
  Transporte, Ocio y cultura, Salud (RN-025). Se muestra también si la persona
  no tiene movimientos.

### 8.4 Selector Movimientos | Análisis

Solo en móvil (RF-190).

- Píldora de ancho completo con borde 1 px `divisor`, fondo `tarjeta` y dos
  opciones de igual ancho, «Movimientos» y «Análisis», en `label-md`.
- La elegida: fondo `tinta` y texto `sobre-tinta`. La otra: transparente y
  texto `tinta`.
- Patrón de pestañas accesible: `role="tablist"`, cada opción `role="tab"` con
  `aria-selected` y `aria-controls`, y flechas izquierda y derecha para cambiar.
- Al entrar en la pantalla está elegida «Movimientos». No se guarda en la
  dirección.

### 8.5 Lista de movimientos

**Cabecera de la lista:**

- Título «Últimos movimientos» en `headline-md`.
- A la derecha, dos botones redondos de 40 px con borde 1 px `borde`, fondo
  `tarjeta` e icono de 19 px en `tinta`: **Buscar** (lupa) y **Filtros**
  (deslizadores). Cada uno con su `aria-label`.
- Debajo, los **chips de tipo** (§8.11): «Todos», «↙ Ingresos» y «↗ Gastos».

**Grupos por día** (RF-068, RF-069):

- Cabecera fuera de la tarjeta: fecha en `label-sm` y `texto-2`, con el
  formato «24 oct 2026» también para el día de hoy (RF-068). Es un encabezado
  (`<h3>`). Sin totales.
- Una tarjeta por día, radio `rounded-lg`, borde `divisor`; movimientos
  separados por divisores de 1 px.
- Si el bloque siguiente empieza por el último día pintado, sus movimientos se
  añaden a esa misma tarjeta.

**Elemento de movimiento:**

- Alto mínimo 56 px, relleno 11 px vertical y 12 px horizontal.
- **Izquierda:** icono de la categoría de nivel 1, de 20 px en `tinta`, dentro
  de un cuadrado de 38 px con radio 11 px y fondo `melocoton-suave`.
- **Centro:** descripción en `body-md` peso 600 y, debajo, la ruta de la
  categoría en `body-sm` y `texto-2` («Alimentación · Supermercado»). Las dos
  recortadas en una línea.
- **Derecha:** importe en `numeric-md` y `tinta`, sin signo; debajo, la señal
  de tipo: flecha de 14 px y palabra en `caption`, en `texto-2`, con la flecha
  del color del tipo.
- **Extremo derecho:** menú de acciones ⋮ de 44 × 44 px (§8.16).
- Toda la fila es un `<button>` (o enlace) que abre el detalle (RF-061); el menú
  es un botón aparte, no anidado.

**Escritorio:** la lista vive en su tarjeta de la columna izquierda (RF-191).
La cabecera de la lista queda fija arriba de la tarjeta y los grupos se
desplazan por debajo, con `overscroll-behavior: contain`. Los botones
flotantes (§8.7) van dentro de la tarjeta.

### 8.6 Análisis de movimientos

- Título «Análisis de movimientos» en `headline-md`.
- **Dos huecos** (RF-189): en escritorio, uno al lado del otro y ocupando el
  alto disponible de su tarjeta, que tiene el tope de §9.1 (AJ-13); en móvil, uno debajo del otro, de 220 px de
  alto.
- **Cada hueco:** borde discontinuo de 1,5 px en `borde`, radio `rounded-lg`,
  fondo `lienzo`, contenido centrado: icono de gráfico de barras de 30 px en
  `borde`, **«Aquí irá un gráfico»** en `label-md` y `tinta`, y debajo
  **«Llegará en una próxima versión.»** en `body-sm` y `texto-2`.
- Los huecos no son interactivos ni reciben el foco.

### 8.7 Botones flotantes

- **Botón de alta:** círculo de 56 px, `tinta`, icono `+` de 26 px en
  `sobre-tinta`, sombra de flotante. Abre el menú de alta (RF-037): **encima**
  de él, alineadas a la derecha y separadas 10 px, dos píldoras, **↙ Ingreso**
  arriba y **↗ Gasto** abajo, de al menos 44 px de alto, fondo `tarjeta`,
  texto `label-md` en `tinta` y flecha del color del tipo. Con el menú abierto,
  el `+` pasa a `×`; se cierra al pulsarlo, al tocar fuera o con Escape.
- **Botón de volver arriba** (RF-177, RF-178): círculo de 44 px, fondo
  `tarjeta`, borde 1 px `borde`, flecha hacia arriba de 20 px en `tinta`.
  Centrado sobre el botón de alta y 12 px por encima. Aparece con un fundido de
  150 ms (sin animación con movimiento reducido) y se oculta mientras el menú
  de alta está abierto. `aria-label` «Volver arriba».
- **Móvil:** fijos abajo a la derecha de la pantalla, a 20 px del borde más el
  área segura. Solo con «Movimientos» elegida.
- **Escritorio:** dentro de la tarjeta de la lista, abajo a la derecha, a 18 px
  de sus bordes. El de volver arriba lleva la lista a su principio.

### 8.8 Botones

| Variante | Fondo | Texto | Borde |
|---|---|---|---|
| Primario | `tinta` | `sobre-tinta` | — |
| Secundario | `tarjeta` | `tinta` | 1 px `tinta` |
| Texto | transparente | `tinta` | — |
| Destructivo de contorno | `tarjeta` | `destructivo` | 1 px `destructivo` |
| Destructivo relleno | `destructivo` | `sobre-tinta` | — |

- Píldora (`rounded-full`), alto mínimo 44 px (48 px en la autenticación),
  relleno horizontal 22 px, texto `label-md`. Icono opcional de 17 px a la
  izquierda, separado 6 px.
- **Estados:** hover con el fondo un 8 % más oscuro (primario) o
  `melocoton-suave` (secundario y texto); pulsado `scale(0.98)`; foco según
  §10.2; deshabilitado según §3.2.
- **El botón de enviar conserva su conducta actual:** solo se bloquea
  mientras la petición está en curso, y entonces muestra «Guardando…» (o el
  verbo que toque). Guardar el perfil solo se ofrece con cambios (RF-105).
- **Destructivo de contorno** en el pie de la ventana de detalle («Eliminar
  gasto», «Eliminar ingreso») y en «Eliminar mi cuenta». **Destructivo
  relleno** solo en el botón que confirma la eliminación dentro de su diálogo.
- En móvil, los botones del pie de una hoja se reparten el ancho.

### 8.9 Ventana sobre la pantalla principal

Alta, detalle y edición de un movimiento, «Mis categorías» y Mi perfil
(RF-193, RF-197). Se abre sobre la pantalla principal, que queda detrás con el
`velo`.

**Estructura común:**

- **Cabecera:** relleno 18 × 22 px y divisor inferior. A la izquierda, el botón
  de volver si lo hay (§8.14); después, el título en `headline-md`; a la
  derecha, el botón de cerrar: círculo de 38 px con borde 1 px `borde` e icono
  `x` de 18 px, `aria-label` «Cerrar».
- **Cuerpo:** relleno 20 × 22 px, con su propio desplazamiento
  (`overscroll-behavior: contain`).
- **Pie:** relleno 14 × 22 px y divisor superior, con los botones alineados a la
  derecha. **Siempre visible**, aunque el cuerpo se desplace.

**Escritorio:** centrada, radio `rounded-ventana`, sombra de ventana, alto
máximo el de la pantalla menos 64 px. Anchura: 760 px (movimiento y perfil) y
860 px («Mis categorías»).

**Móvil:** **hoja** desde abajo, de ancho completo, que deja ver la cabecera de
la pantalla principal atenuada (empieza a 112 px del borde superior más el área
segura). Radio `rounded-hoja` arriba. **Sin barrita de arrastre**: no se cierra
deslizando. Pie con relleno inferior de 30 px más el área segura.

**Comportamiento** (RF-194 a RF-196):

- Es un diálogo modal accesible: `role="dialog"`, `aria-modal="true"`,
  `aria-labelledby` con su título; el foco entra en la ventana al abrirse (en
  escritorio, en el primer campo del alta; en móvil y en el resto, en el
  título, para no abrir el teclado sin pedirlo), no puede
  salir de ella con el tabulador, y vuelve al elemento que la abrió al cerrarse.
  La pantalla principal queda `inert` detrás.
- **Se cierra solo** con el botón de cerrar, con Escape y con el botón Atrás.
  **Pulsar en el velo no la cierra.**
- Con cambios sin guardar, cualquier salida sin guardar pide la confirmación de
  descartar (§8.10).
- Apertura: aparece con un fundido de 150 ms y, en móvil, la hoja sube desde
  abajo en 200 ms. Sin animación con movimiento reducido.
- La página de detrás no se desplaza mientras la ventana está abierta.

### 8.10 Diálogos de confirmación

Tarjeta centrada de 340 px de ancho (ancho de pantalla menos 32 px en móvil),
radio `rounded-ventana`, relleno 22 px, sombra de ventana, sobre un `velo`.

- Título en `headline-sm`, texto en `body-md` y `texto-2`.
- **Dos botones, siempre en el mismo orden:** el que no hace nada primero
  (izquierda o arriba) y la acción después (derecha o abajo). La acción
  irreversible nunca ocupa la posición por defecto.
- `role="alertdialog"`, foco inicial en el botón que no hace nada. Escape
  equivale a ese botón.
- **Descartar cambios** (RF-196, DP-87):
  - Título: **«¿Descartar los cambios?»**
  - Texto: **«Lo que has escrito no se guardará.»**
  - Botones: **«Seguir editando»** (secundario) y **«Descartar»** (primario).
- **Eliminar un movimiento y otros diálogos destructivos:** sus textos no
  cambian; el botón de la acción es destructivo relleno.
- **Eliminar la cuenta** lleva más peso: aviso en `destructivo-suave` con texto
  en `destructivo` y el campo de contraseña obligatorio.

### 8.11 Chips

Píldora con borde 1 px `borde`, fondo `tarjeta`, relleno 6 × 14 px, alto
mínimo 36 px (el área pulsable llega a 44 px), texto `label-md` peso 500. Con
flecha de tipo de 14 px cuando corresponde.

- **Seleccionado:** fondo `tinta`, texto `sobre-tinta` y flecha en
  `sobre-tinta`. `aria-pressed="true"`.
- Se usan para el filtro de tipo de la lista (encima de la lista, fuera de la
  hoja de filtros, RF-055), para el tipo en la edición de un movimiento
  (RF-098) y para el tipo en el alta de categoría.
- En el estado sin movimientos se muestran deshabilitados (RF-041).

### 8.12 Campos

- **Campo de texto:** alto 44 px (48 px en la autenticación), fondo `tarjeta`,
  borde 1 px `borde`, radio `rounded-md`, relleno horizontal 12 px, texto
  `body-md`. Etiqueta encima en `label-sm` y `texto-2`, asociada al campo.
- **Foco:** borde de 2 px en `tinta` (§10.2).
- **Campos compuestos (AJ-09):** cuando la caja de texto va dentro de un
  contenedor que hace de campo (el importe, la descripción del movimiento y el
  buscador), el foco se ve en el contenedor, igual que en un campo de texto:
  borde de 2 px en `tinta` y contorno de 2 px separado 2 px. La caja interior
  no dibuja contorno propio. En el importe, el contorno rodea el bloque
  `melocoton-suave` entero.
- **Error:** borde en `destructivo` y mensaje bajo el campo en `body-sm` y
  `destructivo`, enlazado con `aria-describedby`. Al enviar con errores, el foco
  va al primer campo con error.
- **Modo consulta** (detalle): sin borde, fondo `lienzo`; solo se muestran los
  niveles de categoría con dato (RF-090).
- **Entrada de importe:** bloque de fondo `melocoton-suave`, radio
  `rounded-lg`, relleno 16 × 18 px; etiqueta «Importe del gasto» o «Importe del
  ingreso» en `label-sm` y `texto-2`; cifra en `numeric-hero` con el símbolo de
  la moneda como sufijo en 20 px y `texto-2`. Teclado decimal.
- **Atributos:** `autocomplete` y `name` en todos los campos; `type="email"` y
  sin corrector en el correo; nunca se bloquea pegar.

### 8.13 Desplegables y calendario propios

Sustituyen a los nativos (RF-199, DP-91). Se construyen sobre
`@spartan-ng/brain`, sin sus estilos (`research.md` D-40).

- **Campo cerrado:** como el campo de texto (§8.12), con un chevron de 18 px en
  `texto-2` a la derecha. El marcador va en `texto-2`.
- **Panel de opciones:** con el estilo de menú desplegable (§8.15), del ancho del
  campo, alto máximo 280 px con desplazamiento. Opción en `body-md`, alto
  mínimo 44 px; la activa con fondo `melocoton-suave`; la elegida con una marca
  de verificación de 16 px en `tinta`. En móvil, si no cabe debajo, se abre
  encima.
- **Teclado:** se abre con Enter, Espacio o flecha abajo; flechas para moverse;
  Enter para elegir; Escape para cerrar sin cambiar; escribir salta a la opción
  que empieza por esas letras. Patrón *combobox* o *listbox* con sus atributos
  ARIA.
- **Calendario:** panel con el mes en `label-md`, flechas de mes anterior y
  siguiente, semana de **lunes a domingo**, días en `body-md` en celdas de
  40 px. Hoy con borde 1 px `tinta`; el día elegido con fondo `tinta` y texto
  `sobre-tinta`; los días posteriores a hoy, deshabilitados (RF-077). Debajo,
  «Hoy» como botón de texto. En castellano. Las fechas siguen viajando como
  `'YYYY-MM-DD'`.
- **Selectores en cascada** (Grupo, Categoría, Subcategoría): tres desplegables
  apilados, 12 px entre ellos. El segundo, deshabilitado hasta que el primero
  tiene valor, y el tercero, hasta que lo tiene el segundo; cambiar un nivel
  vacía los inferiores. Textos en §11.1.

### 8.14 Mis categorías

**Lista** (RF-150, RF-151, RF-183 a RF-186):

- Dos secciones, **Gastos** e **Ingresos**, con cabecera en `label-sm` peso 700,
  `texto-2` y **mayúsculas sostenidas con espaciado de 0,06 em** (la única
  excepción a §2.3, para separar las dos columnas). En escritorio, en dos
  columnas; en móvil, una debajo de la otra. Una sección sin categorías no se
  muestra.
- Cada sección es una lista con radio `rounded-lg` y borde `divisor`. **Cada
  fila:** icono del nivel 1 de su rama en un cuadrado de 32 px (radio 9 px,
  fondo `melocoton-suave`); encima del nombre, la ruta en `body-sm` y
  `texto-2` si es de nivel 2 o 3; el nombre en `body-md` peso 600; la insignia
  «Desactivada» si lo está (§8.17); el botón chevron si tiene hijas; y el menú ⋮.
- **Botón chevron:** 44 × 44 px, chevron de 16 px en `texto-2`, hacia abajo con
  la rama plegada y girado al desplegarla (150 ms, sin animación con
  movimiento reducido). `aria-expanded` y `aria-label` «Mostrar lo que contiene
  «Nombre»» u «Ocultar lo que contiene «Nombre»».
- Sin sangrado. Todo plegado al entrar, salvo al volver tras crear o mover, que
  despliega los superiores (RF-184).
- **Pie de la ventana:** botón primario «Crear categoría personalizada» con
  icono `+`.
- **Estado vacío** (RF-152): mensaje y botón, sin listas vacías (§11.2).

**Alta dentro de la misma ventana** (RF-198):

- La cabecera cambia a **«Nueva categoría»** con el botón de volver a la
  izquierda: círculo de 38 px con borde 1 px `borde`, flecha de 18 px y
  `aria-label` «Volver a Mis categorías».
- **Escritorio:** dos columnas. Izquierda: tipo, nombre, madre e icono. Derecha:
  las hijas. **Móvil:** una columna en ese orden.
- **Tipo:** chips «↗ Gasto» y «↙ Ingreso».
- **Nombre:** campo de texto.
- **Madre en dos pasos** (RF-187): textos en §11.1.
- **Icono**, solo si queda como grupo: rejilla de 8 columnas en escritorio y 6
  en móvil, en dos grupos con su cabecera, «Del sistema» y «Genéricos». Cada
  celda es un `<button>` cuadrado de al menos 44 px, radio `rounded-md`, borde
  1 px `divisor` e icono de 18 px en `tinta`; la elegida, fondo `melocoton` y
  borde `tinta`, con `aria-pressed`. `aria-label` con el nombre del icono.
- **Hijas:** cada una, un campo con botón de quitar de 36 px, junto a una línea
  vertical de 2 px en `melocoton`; las nietas, 14 px más adentro. Botones de
  texto para añadir. Textos en §11.1.
- **Pie:** «Cancelar» (secundario) y «Crear» (primario).

**Eliminar con movimientos en dos pasos** (RF-165 a RF-169): sin cambios de
conducta ni de texto (§11.1); con el estilo de §8.10.

### 8.15 Menú desplegable

Del avatar, de acciones de un movimiento y de acciones de una categoría.
Tarjeta con borde `divisor`, radio 12 px, sombra de menú, relleno 6 px, ancho
mínimo 150 px. Cada opción, alto mínimo 44 px, radio `rounded-sm`, texto
`body-md`, icono opcional de 18 px en `texto-2`; activa con fondo
`melocoton-suave`. La opción destructiva, en `destructivo`. Patrón `menu` con
flechas, Escape y foco devuelto al botón que lo abrió.

### 8.16 Menú de acciones del movimiento

Botón ⋮ de 44 × 44 px con `aria-label` «Acciones de {descripción}». Opciones,
en este orden (RF-060): **Editar** (lápiz), **Duplicar** y **Eliminar** (en
`destructivo`). Si la categoría está desactivada, «Duplicar» aparece
deshabilitado con el motivo debajo en `body-sm` y `texto-2`: «Su categoría está
desactivada» (RF-143). «Editar» siempre está habilitado (RF-180).

### 8.17 Insignia «Desactivada»

Píldora con fondo `divisor`, texto «Desactivada» en `caption` y `texto-2`. Se
usa en el detalle, en los filtros y en «Mis categorías» (RF-099, RF-151). Se
entiende sin depender del color.

### 8.18 Estados vacíos

| Estado | Cuándo | Contenido |
|---|---|---|
| **Sin movimientos** | No hay ni gastos ni ingresos (RF-040) | Bienvenida: icono de 40 px en `melocoton-suave`, título, mensaje y el botón de alta con sus dos opciones. Búsqueda, filtros y chips deshabilitados, no ocultos (RF-041) |
| **Sin coincidencias** | La búsqueda o los filtros no devuelven nada (RF-059, RF-045) | Mensaje breve y botón de texto «Restablecer filtros». Sin ilustración |

### 8.19 Hoja de filtros

- **Móvil:** hoja desde abajo, como la ventana (§8.9), con su título
  «Filtros», el botón de cerrar y «Limpiar» como botón de texto.
- **Escritorio:** diálogo centrado de 480 px, con el mismo contenido.
- Contiene el rango de fechas (calendario propio, §8.13) y los tres niveles de
  categoría en cascada.
- **Selector de tipo (AJ-10, AJ-12, RF-063):** solo con el tipo de la lista en
  «Todos». Va bajo las fechas y encima del grupo, con el desplegable de §8.13 y
  dos opciones, «Gasto» e «Ingreso». Hasta elegirlo, el grupo está
  deshabilitado con su marcador «Selecciona primero un tipo»; después ofrece
  solo los grupos de ese tipo, sin la marca de tipo. Cambiarlo vacía grupo,
  categoría y subcategoría. Al pulsar «Filtrar», el tipo elegido pasa a ser el
  de la lista y su chip queda activo («Gastos» o «Ingresos»), haya grupo o no;
  sin tipo elegido, la lista sigue en «Todos». Cerrar sin filtrar lo descarta. Se cierra con el botón, con Escape y tocando el velo:
  no tiene datos que perder.

### 8.20 Notificación

Mensaje breve abajo en el centro (por encima del área segura y de los botones
flotantes en móvil; abajo a la derecha en escritorio): fondo `tinta`, texto
`body-md` en `sobre-tinta`, radio `rounded-md`, sombra de menú. Anunciado con
`aria-live="polite"`. Desaparece con los mismos tiempos que ahora. Sin color
de éxito ni de error: lo dice el texto.

### 8.21 Barras de desplazamiento

En los contenedores que se desplazan por dentro (la lista de escritorio, el
cuerpo de las ventanas, los paneles de opciones): **finas** (6 px), pulgar en
`borde` con radio completo y **sin carril**. `scrollbar-width: thin` y
`scrollbar-color: #7F8E92 transparent`, con las reglas equivalentes de WebKit.
La página en móvil conserva la barra del sistema.

---

## 9. Pantallas

### 9.1 Pantalla principal

**Móvil (de arriba abajo):** cabecera (§8.1), módulo de indicadores (§8.2),
selector Movimientos | Análisis (§8.4) y, debajo, la lista (§8.5) o el análisis
(§8.6). La página entera se desplaza; los botones flotantes quedan fijos.

**Escritorio:** la pantalla ocupa exactamente el alto de la ventana del
navegador y **no se desplaza** mientras quepa. De arriba abajo: cabecera,
módulo de indicadores y, ocupando el resto, dos columnas con 20 px entre ellas.
Las columnas tienen un **alto máximo de 640 px** (`lg:max-h-160`, AJ-13): en
pantallas más altas se quedan en ese alto, alineadas arriba, y el sobrante queda
abajo en `lienzo`, sin desplazamiento de página. Tienen también un **alto mínimo
de 400 px** (`lg:min-h-100`, AJ-14): en pantallas bajas (escala de Windows al
125 % o más, portátiles de 768 px), si no caben, la página se desplaza lo justo
para mostrarlas enteras. La cabecera y los indicadores no se reducen.
El fondo de la pantalla es `fondo-escritorio` (AJ-15), y las tarjetas en
`tarjeta` se despegan de él; en móvil sigue en `lienzo`.

- **Izquierda (algo más ancha, 1,15 : 1):** tarjeta de la lista, que se
  desplaza por dentro (RF-191), con los botones flotantes.
- **Derecha:** tarjeta «Análisis de movimientos» con los dos huecos uno al lado
  del otro.

### 9.2 Alta, detalle y edición de un movimiento

Ventana de §8.9. Conducta según RF-061, RF-070 a RF-099, RF-180 y RF-181.

- **Título:** los de ahora: «Nuevo gasto» o «Nuevo ingreso» en el alta,
  «Detalle de gasto» o «Detalle de ingreso» en el detalle, y «Editar gasto» o
  «Editar ingreso» en la edición.
  Junto al título, la **marca de tipo**: píldora de fondo `melocoton-suave` con
  la flecha de color y la palabra en `caption` («↗ Gasto»).
- **En el alta el tipo no se puede cambiar** (RF-081): solo se muestra en la
  marca del título. **En la edición** aparecen los chips de tipo encima de la
  descripción para cambiarlo (RF-098, §11.1).
- **Escritorio, dos columnas** (260 px y el resto, 22 px entre ellas):
  izquierda, la entrada de importe y la fecha (y los chips de tipo en la
  edición); derecha, la descripción y los tres niveles de categoría.
- **Móvil, una columna** en el orden actual: importe, tipo (solo en edición),
  descripción, fecha y niveles.
- **Pie:** alta y edición, «Guardar» (primario); detalle, «Eliminar gasto» o
  «Eliminar ingreso» (destructivo de contorno, con papelera) y «Editar»
  (primario, con lápiz).
- Movimiento con categoría desactivada: insignia junto al nivel que lo está.

### 9.3 Mis categorías

Ventana de §8.9 con el contenido de §8.14.

### 9.4 Mi perfil

Ventana de §8.9. Conducta según RF-100 a RF-125.

- **Escritorio, dos columnas** (230 px y el resto): izquierda, la persona y sus
  acciones; derecha, sus datos.
- **Móvil, una columna:** persona, datos y acciones.
- **Persona:** avatar de 64 px con la inicial en 24 px, nombre en
  `headline-md` y correo en `body-sm` y `texto-2`, centrados.
- **Datos:** lista con fondo `lienzo`, borde `divisor` y radio `rounded-lg`;
  cada fila con la etiqueta en `texto-2` a la izquierda y el valor en
  `body-md` peso 600 a la derecha: Correo electrónico, Nombre, Apellidos, País,
  Moneda y Miembro desde.
- **Acciones:** filas de 44 px con borde `divisor`, radio `rounded-md`, icono de
  18 px, texto `label-md` y chevron al final: «Editar mis datos», «Cambiar
  contraseña» y «Eliminar mi cuenta» (en `destructivo`).
- **Editar mis datos** cambia la misma ventana a formulario (nombre, apellidos y
  país editables; correo y moneda no), con «Cancelar» y «Guardar cambios» en el
  pie. Aquí aplica la confirmación de descartar.
- Cambiar la contraseña y eliminar la cuenta abren sus diálogos de siempre,
  sin confirmación de descartar (RF-197).

### 9.5 Portada

Mismos textos y botones que ahora (DP-90).

- **Cabecera:** logotipo y «Punto Claro» a la izquierda.
- **Fondo:** `fondo-escritorio` en escritorio (AJ-15) y `lienzo` en móvil.
- **Escritorio:** dos columnas. Izquierda: titular «Sabes en qué se te va el
  dinero» en `display-xl`, texto en `body-lg` y `texto-2`, botones «Crear
  cuenta» (primario) e «Iniciar sesión» (secundario) de 50 px de alto, y «Tus
  datos solo tuyos.» con un candado de 15 px, en `body-sm` y `texto-2`. Derecha:
  la ilustración de ejemplo sobre una tarjeta `melocoton` de radio 28 px.
- **Móvil:** la ilustración arriba, el titular en 34 px y los botones apilados.
- **Espacio (AJ-01):**
  - **Escritorio:** el contenido llega hasta 1440 px (§5.3) y se centra a partir
    de ahí, con 80 px entre las dos columnas, centradas en vertical.
  - **Móvil:** el contenido empieza bajo la cabecera, sin centrarse en
    vertical, con 32 px de la ilustración al titular.
  - **Entre los textos (AJ-04), en móvil y en escritorio:** 28 y 36 px del
    titular al texto, 40 y 48 px del texto a los botones, y 24 y 32 px de los
    botones al candado. 12 px entre botones en las dos vistas. La tarjeta `melocoton` lleva 16 px de relleno en móvil y 32 px en
    escritorio, con 14 px entre sus piezas.
- **Ilustración de ejemplo (AJ-02):** dos tarjetas `tarjeta` (radio 18 px)
  sobre la `melocoton`:
  - **Total:** «Este mes», «412,80 €» en `numeric-hero` y «24 gastos
    anotados».
  - **Movimientos:** filas de ejemplo con el aspecto de la lista (§8.5): icono
    del grupo en su cuadrado de 38 px, descripción en `body-md` peso 600, «Grupo ·
    Categoría» en `body-sm` y `texto-2`, y a la derecha el importe en `tinta`
    con la señal «↗ Gasto», sin menú de acciones. Separadas por `divisor`. **Tres en escritorio y
    las dos primeras en móvil:**

    | Descripción | Grupo · Categoría | Importe |
    |---|---|---|
    | Compra semanal | Alimentación · Supermercado | 142,80 € |
    | Café con Lucía | Alimentación · Bares y copas | 3,40 € |
    | Abono transporte | Transporte · Transporte público | 20,00 € |
  - Las rutas son del catálogo del sistema: la maqueta ponía «Ocio y cultura ·
    Bares y cafeterías», que no existe.
  - Es texto fijo y decorativo: no se calcula ni se pide nada a la API. Se
    anuncia como una sola región «Ejemplo de la aplicación»; las filas no son
    interactivas.

### 9.6 Inicio de sesión y alta de cuenta

Mismos textos y campos que ahora (DP-90).

- **Cabecera (AJ-05, AJ-06 y AJ-07), la misma en las dos pantallas:**
  - **Móvil:** una franja `lienzo` de 64 px de alto, sin borde, a todo el
    ancho, que se funde con el `lienzo`. **Escritorio (AJ-16):** sin franja; el
    logotipo va sobre el fondo de la página, a la misma altura y en la misma
    posición que en la portada, para que las tres pantallas compartan marco y
    solo cambie el contenido.
  - El logotipo y «Punto Claro» (§2.2) a la izquierda, alineados con el margen
    de la página, como en la portada. Son un enlace a la portada con el nombre
    accesible «Punto Claro, ir a la portada». **Solo en estas dos pantallas**:
    en la pantalla principal el logotipo no es un enlace.
  - **Móvil:** antes del logotipo, el botón Volver (flecha de 20 px en un área
    de 44 × 44 px), que lleva a la portada. **Escritorio:** sin flecha; se
    vuelve con el logotipo.
  - No se repite el nombre de la pantalla: el título del formulario ya lo dice.
- **Escritorio:** fondo `fondo-escritorio`, el de la portada (AJ-16), y una caja `tarjeta` centrada, radio
  24 px, borde `divisor` y sombra de menú; 420 px de ancho en el inicio de
  sesión y 620 px en el alta de cuenta, que coloca sus seis campos **de dos en
  dos, en el mismo orden**: correo y contraseña, nombre y apellidos, país y
  moneda.
- **Móvil:** sin caja, sobre `lienzo`, una columna. El inicio de sesión no se
  centra en vertical: empieza 96 px por debajo de la cabecera (AJ-08).
- Título en `display-md`, subtítulo en `body-md` y `texto-2`, botón primario de
  ancho completo y el enlace para cambiar de pantalla debajo, centrado.

---

## 10. Accesibilidad

Se adoptan como requisitos de diseño las *Web Interface Guidelines*
(web-design-guidelines, DP-92), adaptadas a este proyecto. La auditoría con esa
herramienta se pasa al cerrar cada fase de frontend, sobre la aplicación real.

### 10.1 Mínimos

- Contraste: texto normal 4,5:1; texto grande, iconos y bordes de control 3:1.
  Los valores de §3.1 los cumplen.
- Objetivo táctil: 44 × 44 px.
- Todo lo accionable es un `<button>` o un enlace real, nunca un `<div>` con
  escucha de clic. Los enlaces navegan; los botones actúan.
- Los botones solo de icono llevan `aria-label`; los iconos decorativos,
  `aria-hidden="true"`.
- Encabezados en orden jerárquico, sin saltos.
- Los mensajes que aparecen solos (notificaciones, errores de validación al
  enviar) se anuncian con `aria-live="polite"`.
- Todo campo tiene su etiqueta asociada.

### 10.2 Foco

- **Siempre visible al navegar con teclado:** contorno de 2 px en `tinta` con
  2 px de separación, con `:focus-visible` (no al tocar o hacer clic).
- Nunca se quita el contorno sin un sustituto.
- En los controles compuestos (chips en grupo, pestañas) se usa
  `:focus-within` cuando corresponde. En los campos compuestos (§8.12, AJ-09)
  el contorno va en el contenedor, nunca en la caja de texto interior.
- Las cabeceras y pies fijos no tapan el elemento con foco.

### 10.3 Movimiento

- Se respeta `prefers-reduced-motion`: sin animaciones y con desplazamientos
  instantáneos.
- Solo se animan `transform` y `opacity`, nunca `transition: all`.
- Las animaciones se pueden interrumpir.

### 10.4 Tacto e interacción

- `touch-action: manipulation` en los controles.
- `overscroll-behavior: contain` en ventanas, hojas, menús y en la lista de
  escritorio.
- Ningún gesto es la única vía: no se cierra nada deslizando.
- Nunca se desactiva el zoom (`user-scalable=no` ni `maximum-scale=1`).
- Nada recibe el foco solo al cargar, salvo el primer campo al abrir un alta en
  escritorio.

### 10.5 Reglas de las guías que no se adoptan

| Regla | Por qué no |
|---|---|
| Títulos y botones en estilo de título inglés | En castellano solo va mayúscula al principio (§2.3) |
| Reflejar filtros y pestañas en la dirección | La búsqueda, los filtros y la pestaña Movimientos o Análisis no se guardan en la dirección por decisión de producto (RF-066, RF-190) |
| Aviso del navegador al salir con cambios (`beforeunload`) | Fuera de alcance: solo se confirma dentro de la aplicación (RF-196) |
| Virtualizar listas largas | La lista carga bloques de 20 (RF-052) y el volumen por persona es bajo (S-03) |
| Marcadores de campo terminados en `…` | Los marcadores de este proyecto son ejemplos o instrucciones («tu@correo.com», «Selecciona un grupo») |

---

## 11. Textos de la interfaz

Los textos que este documento no recoge **no cambian** respecto a la V3. Aquí
están los que nombra un nivel de categoría (de la V3, vigentes) y los nuevos de
la V4.

### 11.1 Categorías y formularios

**Denominación de los niveles** (RN-023, RF-182): nivel 1 **Grupo**
(masculino), nivel 2 **Categoría** y nivel 3 **Subcategoría**. «Categoría» es
también la palabra genérica: «Mis categorías», «Nueva categoría», «Crear
categoría personalizada», «Renombrar categoría», «Mover categoría», «Reactivar
categoría», «Eliminar «…»», «Pasar a otra categoría».

*Formulario y detalle de movimiento:*

| Sitio | Texto |
|---|---|
| Etiqueta nivel 1 | Grupo |
| Marcador nivel 1 | Selecciona un grupo |
| Etiqueta nivel 2 | Categoría |
| Marcador nivel 2 | Selecciona una categoría (opcional) |
| Marcador nivel 2 sin opciones | Sin categorías |
| Etiqueta nivel 3 | Subcategoría |
| Marcador nivel 3 | Selecciona una subcategoría (opcional) |
| Marcador nivel 3 sin opciones | Sin subcategorías |
| Error sin nivel 1 | Debes seleccionar al menos un grupo. |
| Chips de tipo en la edición | ↗ Gasto · ↙ Ingreso |

*Filtros de la lista:*

| Sitio | Texto |
|---|---|
| Etiqueta del tipo (solo con «Todos», AJ-10) | Tipo |
| Marcador del tipo | Elige gasto o ingreso |
| Opciones del tipo | Gasto · Ingreso |
| Etiqueta nivel 1 | Grupo |
| Marcador nivel 1 sin tipo (AJ-10) | Selecciona primero un tipo |
| Marcador nivel 1 | Todos los grupos |
| Etiqueta nivel 2 | Categoría |
| Marcador nivel 2 sin nivel 1 | Selecciona primero un grupo |
| Marcador nivel 2 sin opciones | Sin categorías |
| Marcador nivel 2 | Todas las categorías |
| Etiqueta nivel 3 | Subcategoría |
| Marcador nivel 3 sin nivel 2 | Selecciona primero una categoría |
| Marcador nivel 3 sin opciones | Sin subcategorías |
| Marcador nivel 3 | Todas las subcategorías |

*Madre en dos pasos (alta de categoría y «Mover»):*

| Sitio | Texto |
|---|---|
| Primer selector | Grupo padre (opcional). Primera opción: «Ninguno (será un grupo)» |
| Segundo selector | Categoría padre (opcional), que **aparece al elegir un grupo** (no se muestra deshabilitado). Primera opción: «Ninguna (será una categoría de «Grupo»)» |
| Ayuda sin elección | La nueva categoría será un **grupo**. |
| Ayuda con grupo | La nueva categoría será una **categoría** dentro de «Grupo». |
| Ayuda con grupo y categoría | La nueva categoría será una **subcategoría** dentro de «Grupo › Categoría». |
| En «Mover» | Las mismas ayudas, empezando por «La categoría pasará a ser…» |

Una categoría de nivel 2 en la que no cabría la rama no aparece en el segundo
selector; si un grupo se queda sin categorías elegibles, el segundo selector
aparece con solo su primera opción.

*Hijas en el alta de categoría:*

| La raíz queda como | Sección | Botón | Marcador | Hijas de cada hija |
|---|---|---|---|---|
| Grupo | Categorías | + Añadir categoría | Nombre de la categoría | «+ Añadir subcategoría a «…»», marcador «Nombre de la subcategoría» |
| Categoría | Subcategorías | + Añadir subcategoría | Nombre de la subcategoría | — |
| Subcategoría | Sin sección; aviso: «Una subcategoría no admite más niveles.» | — | — | — |

Botones de quitar: `aria-label` «Quitar categoría» o «Quitar subcategoría».

*«Mis categorías»:*

| Sitio | Texto |
|---|---|
| Estado vacío | Título «Crea tus propias categorías». Texto: «Organiza tus gastos e ingresos a tu manera. Puedes crear tus propios grupos o añadir categorías y subcategorías dentro de los que ya existen.» Botón «Crear categoría personalizada» |
| Eliminar, sin movimientos | ¿Seguro que quieres eliminar esta categoría y todo lo que contiene? … |
| Eliminar, con movimientos (paso 1) | Título «Eliminar «Nombre»»: esta categoría o alguna de las que contiene tiene movimientos registrados. Botones «Desactivar y conservar» (secundario) y «Pasar a otra categoría» (primario) |
| Eliminar, con movimientos (paso 2) | Selector «Pasar los movimientos a», botones «Cancelar» y «Pasar y eliminar» (destructivo relleno, activo al elegir destino) |
| Mover, al dejar el nivel 1 | Al dejar de ser un grupo, su icono se descartará… |
| Mover, petición de icono | Elige un icono (obligatorio para un grupo) |
| Mover, rejilla | `aria-label` «Seleccionar icono del grupo» |

### 11.2 Nuevos en la V4

| Sitio | Texto |
|---|---|
| Título del navegador | Punto Claro |
| Cabecera | Punto Claro · Hola, {nombre} |
| Avatar | `aria-label` «Menú de la cuenta» |
| Selector de la pantalla principal (móvil) | Movimientos · Análisis |
| Título de la lista | Últimos movimientos |
| Sección de análisis | Análisis de movimientos |
| Hueco de gráfico | Aquí irá un gráfico · Llegará en una próxima versión. |
| Ranking (escritorio) | Grupos con más gasto |
| Cerrar una ventana | `aria-label` «Cerrar» |
| Volver en el alta de categoría | `aria-label` «Volver a Mis categorías» |
| Confirmación de descartar | ¿Descartar los cambios? · Lo que has escrito no se guardará. · Seguir editando · Descartar |

---

## 12. Iconografía

**Phosphor, peso regular** (DP-79, `research.md` D-37). Los SVG se copian en la
constante de iconos del frontend, que asocia cada `codIcono` a su dibujo; **no
se instala ninguna dependencia**. Licencia MIT, con su aviso en el repositorio.
Los `codIcono` no cambian.

- Dibujo sobre lienzo de 256 × 256 con relleno (`fill="currentColor"`), no
  trazo: el color sale del texto que lo rodea.
- Tamaños: 14 px en señales de tipo, 16-20 px en filas y botones, 30-40 px en
  huecos y estados vacíos.
- Siempre `aria-hidden="true"` salvo que el icono sea el único contenido de un
  botón, y entonces el botón lleva `aria-label`.

### 12.1 Iconos de categoría

| `codIcono` | Para | Icono Phosphor |
|---|---|---|
| Por defecto | Categoría sin icono | `receipt` |
| 1 | Hogar | `house` |
| 2 | Alimentación | `basket` |
| 3 | Ocio y cultura | `mask-happy` |
| 4 | Compras y servicios digitales | `shopping-bag` |
| 5 | Finanzas y seguros | `calculator` |
| 6 | Transporte | `bus` |
| 7 | Cuidado personal | `brain` |
| 8 | Salud | `heartbeat` |
| 9 | Educación y desarrollo | `graduation-cap` |
| 10 | Hijos y familia | `users-three` |
| 11 | Viajes y vacaciones | `airplane` |
| 12 | Mascotas | `paw-print` |
| 13 | Donaciones y solidaridad | `hand-heart` |
| 14 | Otros gastos y Otros ingresos | `circle-dashed` |
| 21 | Trabajo | `briefcase` |
| 22 | Actividad profesional | `laptop` |
| 23 | Inversiones y ahorro | `trend-up` |
| 24 | Inmuebles | `key` |
| 25 | Prestaciones y ayudas | `hand-coins` |
| 26 | Devoluciones y reembolsos | `arrow-u-up-left` |
| 27 | Familia, regalos y herencias | `gift` |
| 28 | Ventas | `tag` |
| 41 | Genérico: estrella | `star` |
| 42 | Genérico: bandera | `flag` |
| 43 | Genérico: marcador | `bookmark` |
| 44 | Genérico: cartera | `wallet` |
| 45 | Genérico: hucha | `piggy-bank` |
| 46 | Genérico: calendario | `calendar` |
| 47 | Genérico: llave inglesa | `wrench` |
| 48 | Genérico: hoja | `leaf` |
| 49 | Genérico: nota musical | `music-note` |
| 50 | Genérico: balón | `soccer-ball` |
| 51 | Genérico: taza de café | `coffee` |
| 52 | Genérico: bombilla | `lightbulb` |

Los códigos y a qué categoría corresponden por defecto son los del catálogo
(`specs/002-gastos-V2/data-model.md` §4.2); esta tabla solo cambia el dibujo.
El icono por defecto no lo pueden elegir las categorías propias.

### 12.2 Iconos de interfaz

| Para | Icono Phosphor |
|---|---|
| Ingreso | `arrow-down-left` |
| Gasto | `arrow-up-right` |
| Añadir | `plus` |
| Cerrar | `x` |
| Volver | `arrow-left` |
| Volver arriba | `arrow-up` |
| Buscar | `magnifying-glass` |
| Filtros | `sliders-horizontal` |
| Editar | `pencil-simple` |
| Eliminar | `trash` |
| Más acciones | `dots-three-vertical` |
| Desplegar, abrir selector | `caret-down` |
| Ir a | `caret-right` |
| Opción elegida | `check` |
| Fecha | `calendar` |
| Cambiar contraseña | `key` |
| Mi perfil | `user` |
| Cerrar sesión | `sign-out` |
| Mis categorías | `tree-structure` |
| Hueco de gráfico | `chart-bar` |
| Datos privados (portada) | `lock-simple` |

---

## 13. Comportamiento responsive

### 13.1 Puntos de corte

| Nombre | Anchura | Cambios |
|---|---|---|
| Móvil | < 1024 px | Una columna, página que se desplaza, selector «Movimientos · Análisis», botones flotantes fijos a la pantalla, ventanas como hojas, filtros en hoja |
| Escritorio | ≥ 1024 px | Pantalla principal sin desplazamiento mientras quepa (columnas de 400 a 640 px), dos columnas, ranking, lista con desplazamiento propio, ventanas centradas, filtros en diálogo |

Se comprueba cada vista a **360, 1024 y 1280 px** (Principio VI, CE-005).

### 13.2 Qué se reorganiza

| Elemento | Móvil | Escritorio |
|---|---|---|
| Indicadores | Cifras y balance enfrentados; mes en líneas | En fila, con divisores verticales; ranking a la derecha del año |
| Movimientos y análisis | Uno u otro, con el selector | Los dos a la vez |
| Botones flotantes | Fijos a la pantalla | Dentro de la tarjeta de la lista |
| Ventanas | Hoja desde abajo | Centradas |
| Formulario de movimiento | Una columna | Dos columnas |
| Mis categorías | Secciones apiladas | Gastos e Ingresos en dos columnas |
| Mi perfil | Una columna | Dos columnas |
| Alta de cuenta | Una columna | Campos de dos en dos |
| Portada | Ilustración arriba, botones apilados | Dos columnas |

### 13.3 Al cruzar los 1024 px

Con una ventana abierta, sigue abierta con lo escrito y cambia de forma (hoja o
centrada). Con «Análisis» elegido en móvil, al pasar a escritorio se ven los
dos. Al volver a móvil se muestra «Movimientos».

---

## 14. Correspondencia con el código

- Los tokens de la cabecera se declaran en la configuración de Tailwind y **se
  usan por nombre**. Prohibido un valor arbitrario (`text-[13.5px]`,
  `bg-[#0E3F4A]`) sin justificación escrita. Cómo se pasa de los tokens de la
  2.2.1 a estos se decide en `plan.md`.
- Los componentes de §8 viven en `shared/` y se construyen **antes** que las
  pantallas.
- Las maquetas de `specs/004-gastos-V4/maquetas/` son **referencia visual**, no
  código fuente. No se copian.

---

## 15. Guía para agentes

1. Antes de maquetar una pantalla, lee su apartado de §9 y los componentes de
   §8 que usa. No inventes colores, tamaños, radios ni textos: están aquí.
2. Usa los tokens por nombre: `tinta`, `texto-2`, `melocoton-suave`,
   `rounded-xl`, `label-md`…
3. Empieza por la vista móvil y añade con `lg:` lo que cambia en escritorio.
4. El color de tipo solo en flechas y palabras de tipo; los importes, en
   `tinta`.
5. Una pantalla nueva con un desplegable o una fecha usa los controles de §8.13,
   nunca los nativos.
6. Toda ventana sigue §8.9 entera: foco, Escape, Atrás, velo que no cierra y
   confirmación de descartar.
7. Comprueba a 360, 1024 y 1280 px, con teclado y con movimiento reducido.
8. Si algo no está aquí, para y pregúntalo (`AGENTS.md`, Principio VIII).

---

## 16. Huecos conocidos

- **Gráficos:** el aspecto de los gráficos de «Análisis» y de los minigráficos
  se define en la V5. La columna libre del bloque del año y los dos huecos son
  su sitio.
- **Controles propios:** se construyen sobre `@spartan-ng/brain` (D-40). Si
  al implementarlos aparece alguna limitación visual, se ajusta §8.13.
- **Animaciones:** solo se fijan las de §8.7, §8.9 y §8.14. Cualquier otra,
  150-200 ms con `ease-out`, o ninguna.
- **Hover en escritorio:** fijado para botones, opciones y filas de lista
  (fondo `melocoton-suave`); el resto de elementos no lo necesita.
