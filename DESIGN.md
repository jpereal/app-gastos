---
name: Punto Claro
version: 3.7.0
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
  grupo-1: '#008C9E'
  grupo-2: '#D9733F'
  grupo-3: '#70318A'
  grupo-4: '#AC8FF8'
  grupo-5: '#865901'
  grupo-6: '#6566C9'
  grupo-7: '#65B282'
  grupo-8: '#3EAFC7'
  grupo-9: '#668CCC'
  grupo-10: '#B3A90F'
  grupo-11: '#0E5CAF'
  grupo-12: '#87528A'
  grupo-13: '#0FA05C'
  grupo-14: '#C265B0'
  grupo-resto: '#9AA5A8'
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
> **Versión 3.2.0 (V5).** Recoge el diseño de la V5
> (`specs/005-gastos-V5/spec.md` y `decisiones-previas.md`, DP-95 a DP-112):
> - «Análisis de movimientos» con un solo gráfico cada vez y sus selectores
>   (§8.6).
> - Colores de grupo, como excepción expresa a §3.2 (§3.3).
> - «Grupos con más gasto» real (§8.3).
> - Interruptor (§8.23), opción «Repetir» en el alta (§9.2) y ventana «Mis
>   recurrentes» (§8.24, §9.7), con su icono de repetición en la lista (§8.5).
> - Textos nuevos (§11.3), iconos (§12.2) y responsive (§13).
>
> Incluye los ajustes de las pruebas de la responsable sobre la V5 construida,
> registrados en `specs/005-gastos-V5/ajustes-V5.md`: «Análisis de
> movimientos» sin ningún movimiento (AJ-17, §8.6, §8.11, §8.18 y §11.3), botones de los diálogos de confirmación a todo el ancho (AJ-18, §8.10), retirada
> del minigráfico del año y recolocación del bloque del año en escritorio (AJ-19,
> §8.2 y §8.22), más espacio entre los bloques de «Análisis de movimientos» (AJ-20, §8.6), eje vertical del balance sin valores repetidos y con punto en los miles (AJ-21, §8.6), barras de ingresos y gastos pegadas en el balance (AJ-22, §8.6), año debajo del trimestre en el eje del balance (AJ-23, §8.6), círculo más grande en «Análisis por grupo», con la leyenda de escritorio sin importes (AJ-24, §8.6 y §13) y más espacio entre los selectores de «Análisis» en móvil (AJ-25, §8.6).
>
> **Versión 3.3.0 (V6).** Recoge el diseño de la V6
> (`specs/006-gastos-V6/spec.md` y `decisiones-previas.md`, DP-117 a DP-131):
> - Filtro de periodo de «Análisis de movimientos», que sustituye a los chips
>   de temporalidad (§8.6, §8.25).
> - Tablón de detalle de «Análisis por grupo» (§8.26).
> - Exportación a Excel desde la lista y desde el tablón (§8.5, §8.26, §8.27).
> - Textos nuevos (§11.4), iconos (§12.2) y responsive (§13).
>
> Los requisitos citados con número de la V6 (RF-219 en adelante, o los que la
> V6 modifica) son los de `specs/006-gastos-V6/spec.md`.
>
> **Versión 3.7.0 (8.1)** (2026-12-28, `spec.md` 8.1.0 de la V8, DP-174 a
> DP-179): enlace «Descubre Punto Claro» en la portada (§9.5) y vista
> «Descubre Punto Claro» (§9.10), con sus pestañas, el teléfono con los clips y
> el contenido de cada clip (§8.32). Textos (§11.7), iconos (§12.2) y responsive
> (§13.2). **Revisada el mismo día** (DP-179): sustituye al botón «Ver la demo»
> con su ventana y su vídeo de 30 segundos con música, que no llegaron a
> publicarse. Los clips se graban con la cuenta de la asalariada, que está en
> euros. **Corrección posterior:** en móvil, las pestañas pasan de chips con
> desplazamiento a cuatro columnas con icono y palabra, que caben a 360 px
> (§8.32, §12.2, §13.2), elegido por la responsable sobre una maqueta. Y, a
> petición de la responsable: «Apunta» pasa a «Registra», con su texto; en
> escritorio, el encabezado y las acciones van en la columna izquierda con las
> pestañas, que muestran siempre su texto, y la elegida lleva fondo
> `melocoton-suave`; en móvil se oculta la entrada; sin barra de progreso ni
> píldora en el teléfono; y el logotipo enlaza a la portada (§8.32, §9.10,
> §11.7, §12.2, §13.2). Después: el título de la pestaña elegida en móvil, en
> peso 700; en móvil, la flecha de volver en la cabecera en lugar del botón
> «Volver al inicio»; y el recurrente «Alquiler» de los clips, desde el día 1
> del mes siguiente (§8.32, §9.10, §13.2). Y en escritorio: columnas a 112 px
> para que el círculo no toque las tarjetas, la tarjeta elegida sin fondo y con
> borde de 2 px y título en 700, y el conjunto unos 16 px más arriba (§8.32,
> §9.10). En móvil, el título de la pestaña elegida pasa a 800 y su texto se
> centra entre la fila y el teléfono (§8.32, §9.10). En escritorio, sin relleno
> superior (§9.10). La cabecera es la del inicio de sesión y del alta, con el
> mismo componente, para que el logotipo no cambie de sitio (§9.10). Y en
> escritorio, sin relleno inferior en la vista ni relleno vertical alrededor del
> teléfono (salvo 12 px para la pausa), para que quepa sin desplazamiento a
> 1280 × 800 (§8.32, §9.10). En la portada, el enlace «Descubre Punto Claro»
> sale de la tarjeta `melocoton`, que vuelve a ser la de la 8.0, y pasa a la
> columna del texto, entre el texto y los botones (§9.5; M-26). Las fechas
> del filtro del clip «Encuentra» pasan a ser los tres meses completos
> anteriores al de la grabación, para poder regrabarlo en cualquier mes
> (§8.32; M-25).
>
> **Versión 3.6.0 (V8)** (2026-12-21). Recoge el diseño de la V8
> (`specs/008-gastos-V8/spec.md` 8.0.0 y `decisiones-previas.md`, DP-153 a
> DP-173):
> - Foco de los campos en una sola línea: solo el borde de 2 px, sin el
>   contorno, también en los compuestos y los desplegables (§8.12, §8.13, §10.2).
> - Aviso de las pantallas de acceso (§8.31) y enlace «¿Has olvidado tu
>   contraseña?» en el inicio de sesión (§9.6).
> - Pantallas de verificación y recuperación (§9.8), con el pie de página
>   (§8.28), y los dos correos de la aplicación (§9.9).
> - Tecla de acción de los formularios nuevos (§8.12), textos (§11.6) e iconos
>   (§12.2).
> - **Corrección del 2026-12-28** (revisión F53, M-21): el botón del aviso de
>   acceso (§8.31) pasa de 40 a 44 px de alto, para cumplir el objetivo táctil
>   mínimo de §5.2, que no admite excepciones.
>
> Los requisitos citados con número de la V8 (RF-248 en adelante, o los que la
> V8 modifica) son los de `specs/008-gastos-V8/spec.md`. Material de
> referencia, no vinculante: `specs/008-gastos-V8/maquetas/verificacion-y-recuperacion.html`,
> aprobada por la responsable el 2026-12-21.
>
> **Versión 3.5.0** (2026-12-18, `spec.md` 7.1.0 de la V7, incidencias vistas en
> producción):
> - Campos de la vista móvil con letra de 16 px (§8.12, §8.13) y tecla de acción
>   del teclado (§8.12).
> - Mensaje de error centrado en el inicio de sesión y el alta (§9.6).
> - «Instalar la aplicación» en el menú de la cuenta (§8.1) y cinco variantes de
>   los pasos de instalación (§8.29, §11.5).
> - Separación superior de la aplicación instalada (§8.30) e inicio de sesión en
>   móvil a 64 px de la cabecera (§9.6), elegidos en el iPhone (T367).
> - `touch-action: manipulation` en toda la página (§10.4).
> - Marcadores de categoría y subcategoría más cortos, para que quepan a 360 px
>   con la letra de 16 px (§11.1).
> - Alto de las pantallas según el alto visible, sin desplazamiento sobrante
>   (§5.1, RF-247).
>
> **Versión 3.4.2** (2026-12-17, revisión de menores, M-02): en una tableta en
> horizontal, «Instalar la aplicación» va en la fila de botones si cabe en la
> columna y, si no (como a 1024 px), en una segunda línea debajo, sin partir la
> etiqueta y a 24 px de la fila; decidido por la responsable (§9.5, §13).
>
> **Versión 3.4.1** (2026-12-08, `research.md` de la V7, D-66): la ventana de
> pasos de instalación tiene también los de Android, que se abren cuando el
> navegador aún no deja lanzar la instalación (§8.29, §9.5, §11.5, §12.2).
>
> **Versión 3.4.0 (V7).** Recoge el diseño de la V7
> (`specs/007-gastos-V7/spec.md` y `decisiones-previas.md`, DP-132 a DP-142):
> - Manifiesto de aplicación instalado (§2.2).
> - Botón «Instalar la aplicación» en la portada, solo en teléfonos y tabletas
>   (§9.5), y ventana con los pasos de instalación del iPhone y el iPad (§8.29).
> - Pie de página de las pantallas públicas (§8.28, §9.5, §9.6).
> - Más espacio entre la cabecera y la ilustración de la portada en móvil (§9.5).
> - Textos nuevos (§11.5), iconos (§12.2) y responsive (§13).
>
> Los requisitos citados con número de la V7 (RF-233 en adelante, o los que la
> V7 modifica) son los de `specs/007-gastos-V7/spec.md`. Material de referencia,
> no vinculante: `specs/007-gastos-V7/maquetas/instalar-y-pie.html`.
>
> **Versión 3.3.2** (2026-12-07, revisión de menores, M-10): en móvil, el campo
> cerrado de «Desde» y «Hasta» del filtro de periodo muestra el mes abreviado
> («sep 2026»); la lista desplegable y el escritorio siguen con el nombre
> completo (§8.25, §11.4).
>
> **Versión 3.3.1** (2026-12-06, revisión F37, M-13): en móvil, al recargar o
> abrir directamente la dirección del tablón, la pantalla principal queda en
> «Análisis» (§8.26).
>
> Retira de §1 los recurrentes, los gráficos con datos y la temporalidad de
> «Análisis» como cosas que no se diseñan. Los requisitos citados con número
> de la V5 (RF-200 en adelante, o los que la V5 modifica) son los de
> `specs/005-gastos-V5/spec.md`.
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
- Selectores de periodo, salvo la temporalidad de «Análisis» (§8.6): ni en los
  indicadores ni en la lista.
- Suscripciones gestionadas, avisos o alertas. Los recurrentes (§8.24) solo
  apuntan movimientos; no avisan de nada.
- Tarjetas bancarias, saldos o conexión con bancos.
- Notificaciones fuera de la aplicación.
- Barra de pestañas inferior o navegación lateral.
- Modo oscuro.
- Gráficos fuera de «Análisis» (§8.6).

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
| Web | `web/` | Favicon, `apple-touch-icon`, color del tema (`#0E3F4A`) y, desde la V7, manifiesto con sus iconos de 192, 512 y 512 adaptable |

- **En la cabecera** el símbolo pequeño va seguido del texto «Punto Claro» en
  `headline-md` peso 700 y `tinta`, separado 8 px. Es texto vivo, no imagen:
  se lee, se traduce y se adapta.
- Se respeta la guía del logotipo (`logotipo/guia-logotipo.md`): sin estirar,
  sin girar, sin efectos y sin cambiar los colores.
- El símbolo dentro de la interfaz es decorativo (`aria-hidden="true"`): el
  nombre escrito al lado es lo que se anuncia.
- Se instalan el favicon (`.ico` y `.svg`), el `apple-touch-icon` y
  `<meta name="theme-color" content="#0E3F4A">`.
- **Desde la V7 se instala también el manifiesto** (`web/site.webmanifest`) con
  sus iconos (RF-233, DP-140): nombre «Punto Claro», se abre sin la barra del
  navegador (`standalone`) y con `tinta` como color del tema y del fondo de
  arranque. Sin service worker. Los demás campos del manifiesto los fija
  `plan.md`.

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
  etiquetas de los indicadores y la marca de tipo de una ventana. Desde la V5,
  también en las barras de «Balance de movimientos», que distinguen el tipo
  (§8.6). **Todos los importes van
  en `tinta`**, también los balances y los de los gráficos.
- **Excepción expresa: los colores de grupo** (§3.3) solo se usan en los
  sectores de «Análisis por grupo» y en las muestras de su leyenda (DP-101,
  DP-111). En ningún otro sitio un grupo tiene color.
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

### 3.3 Colores de grupo

**Paleta definitiva** (DP-111): aprobada por la responsable el 2026-12-02 sobre
la aplicación con datos de prueba cubriendo los 14 grupos de gasto y los 9 de
ingreso, sin cambios de colores ni de orden.

| Token | Valor | Grupo de gasto | Grupo de ingreso |
|---|---|---|---|
| `grupo-1` | `#008C9E` | Hogar | Trabajo |
| `grupo-2` | `#D9733F` | Alimentación | Actividad profesional |
| `grupo-3` | `#70318A` | Ocio y cultura | Inversiones y ahorro |
| `grupo-4` | `#AC8FF8` | Compras y servicios digitales | Inmuebles |
| `grupo-5` | `#865901` | Finanzas y seguros | Prestaciones y ayudas |
| `grupo-6` | `#6566C9` | Transporte | Devoluciones y reembolsos |
| `grupo-7` | `#65B282` | Cuidado personal | Familia, regalos y herencias |
| `grupo-8` | `#3EAFC7` | Salud | Ventas |
| `grupo-9` | `#668CCC` | Educación y desarrollo | Otros ingresos |
| `grupo-10` | `#B3A90F` | Hijos y familia | — |
| `grupo-11` | `#0E5CAF` | Viajes y vacaciones | — |
| `grupo-12` | `#87528A` | Mascotas | — |
| `grupo-13` | `#0FA05C` | Donaciones y solidaridad | — |
| `grupo-14` | `#C265B0` | Otros gastos | — |
| `grupo-resto` | `#9AA5A8` | «Resto» | «Resto» |

- **Fijo por grupo:** cada grupo del sistema lleva siempre su token, en todas
  las temporalidades. La asignación va por el orden del catálogo y vive en la
  constante del frontend que asocia cada grupo a su token.
- **Ingresos:** reutilizan los nueve primeros tokens, porque un gráfico nunca
  muestra los dos tipos a la vez.
- **Grupos propios:** no tienen token fijo. Cada uno toma el primer token, de
  `grupo-1` a `grupo-14`, que no use otro grupo visible en ese gráfico,
  recorriéndolos en el orden del catálogo (RF-203).
- **Limitación conocida:** con 14 colores no todas las parejas se distinguen lo
  bastante para personas con daltonismo. La peor queda en ΔE 5,5, y el
  objetivo es 8. Por eso el color nunca va solo: la leyenda nombra cada sector
  y la tabla oculta lo repite (RF-203, RF-205). Los tokens 4, 7, 8 y 10 tienen
  menos de 3:1 sobre `tarjeta`, y se admiten por el mismo motivo.
- **Revisión aprobada (2026-12-02, T307):** tras revisar la aplicación con los
  14 grupos de gasto y los 9 de ingreso, la responsable da por buenos las tres
  parejas más justas (Salud y Otros gastos; Cuidado personal y Donaciones y
  solidaridad; Transporte y Viajes y vacaciones), el orden de Transporte y Salud
  y el verde de `grupo-7` en el gráfico de ingresos.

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
| `body-lg` | Texto de la portada; valor y marcador de los campos en móvil (§8.12) |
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

**Alto de la pantalla:** el mínimo es el alto **visible** (`min-h-dvh`), no
`min-h-screen`, que en el teléfono puede ser mayor y deja un desplazamiento
sobrante aunque el contenido quepa (RF-247). El alto mínimo no se repite en un
contenedor interior que ya tiene encima el margen del área segura.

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
  cuenta» que abre el menú: **Mi perfil**, **Mis categorías**, **Mis
  recurrentes**, **Instalar la aplicación** y **Cerrar sesión**, en ese orden,
  con el estilo de menú desplegable (§8.15) (RF-035, RF-246).
  - **«Instalar la aplicación»** lleva el icono de la portada (§12.2) y sigue su
    misma regla (§9.5): solo en teléfonos y tabletas y desde el navegador, nunca
    en un ordenador ni en la aplicación instalada. Cuando no se muestra, el menú
    queda como antes, sin hueco. Lanza la instalación si el navegador lo permite;
    si no, abre los pasos (§8.29) sobre la pantalla principal.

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
  con más gasto** (§8.3).
- **Reparto del ancho del año en escritorio** (AJ-19):
  - Usa las mismas dos columnas que la lista y «Análisis» (1,15 : 1, con 20 px
    entre ellas, §9.1). El divisor de los grupos queda en el borde izquierdo
    de la tarjeta de «Análisis», y los grupos, alineados con su contenido.
  - En la columna izquierda, las cifras ocupan dos quintas partes y el balance
    tres, con el divisor entre ellos.
  - El balance va **centrado en su espacio como un solo bloque**: la etiqueta
    «Balance» sigue alineada a la izquierda de su cifra, no centrada sobre ella.
  - Las dos líneas divisorias terminan a la misma altura, y las cifras y el balance van centrados en vertical en el espacio que queda bajo el año.
  - La fila del mes no cambia.
- **Móvil:** cifras a la izquierda y balance a la derecha, alineado a la
  derecha. Sin ranking. En el mes, cada cifra en una línea con
  la etiqueta a la izquierda y el importe a la derecha.
- Ingresos y gastos sin signo; el balance con el suyo (§3.2).

### 8.3 Grupos con más gasto

Solo en escritorio (RF-192).

- Título «Grupos con más gasto» en `label-sm` y `texto-2`.
- Lista ordenada (`<ol>`) de hasta cinco filas: insignia de posición de 22 px,
  radio `rounded-sm`, fondo `melocoton-suave` (`melocoton` en la primera),
  número en `caption` peso 700; y el nombre del grupo en `body-md` peso 500,
  recortado en una línea.
- **Sin importes ni iconos**, y sin el color del grupo (§3.2).
- **Contenido real** desde la V5 (RF-192, RN-025, RN-027): los cinco grupos
  con más gasto de la persona en el año en curso. Con menos de cinco, solo los
  que haya, sin filas vacías.
- **Sin gastos en el año:** en lugar de la lista, el texto de §11.3 en
  `body-sm` y `texto-2`, con el título visible.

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
- A la derecha, tres botones redondos de 40 px con borde 1 px `borde`, fondo
  `tarjeta` e icono de 19 px en `tinta`, separados 8 px: **Exportar**
  (descarga, §8.27), **Buscar** (lupa) y **Filtros** (deslizadores). Cada uno
  con su `aria-label` (§11.4). El título no se recorta: si no cabe a 360 px,
  pasa a dos líneas.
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
- **Movimiento generado por un recurrente** (RF-207): justo después de la
  descripción, en la misma línea, el icono de repetición (§12.2) de 14 px en
  `texto-2`, que no se recorta: si falta sitio, se recorta la descripción.
  Lleva un texto solo para lector de pantalla, «Recurrente», en lugar de
  `aria-hidden`.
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

Un solo gráfico cada vez (RF-189). Se dibuja con la biblioteca de gráficos que
elija `research.md` (DP-103), vestida con estos valores: ni su tipografía ni
sus colores ni su leyenda por defecto.

**Cabecera:**

- Título «Análisis de movimientos» en `headline-md`.
- Debajo, en una fila que salta a dos líneas si no cabe:
  - **Gráfico**, a la izquierda: desplegable propio (§8.13) de hasta 260 px,
    con «Balance de movimientos» y «Análisis por grupo». Etiqueta solo para
    lector de pantalla: «Gráfico».
  - **Periodo**, a la derecha: el botón del filtro de periodo (§8.25), que
    dice la temporalidad y el periodo que se ven (RF-221). Sustituye a los
    chips de temporalidad de la V5.
- En **móvil**, el desplegable ocupa el ancho entero y el botón de periodo va
  debajo.
- Al entrar: «Balance de movimientos», «Mensual» y su periodo por defecto
  (RN-026). Cambiar de gráfico conserva la temporalidad, el periodo y la opción
  Gastos | Ingresos (RF-189). Nada de esto se guarda en la dirección (§10.5),
  salvo con el tablón abierto (§8.26, RF-225).

**Espacio entre bloques** (AJ-20, AJ-25):
- En **móvil**: 20 px entre el desplegable de gráfico y el botón de periodo; 24 px entre este y lo que va debajo (la leyenda del balance, los chips de tipo o el mensaje de sin movimientos); 24 px entre los chips de tipo y el gráfico, y 20 px entre la leyenda del balance y el gráfico.
- En **escritorio**: 12 px entre el desplegable y el botón de periodo si saltan de línea; 16 px entre los selectores y lo que va debajo, y 20 px entre esto y el gráfico.

**«Balance de movimientos»** (RF-201):

- **Barras verticales agrupadas**: por cada periodo, la de ingresos (`ingreso`)
  y, a su derecha, la de gastos (`gasto`), pegadas, sin separación (AJ-22). Solo hay espacio entre un periodo y el siguiente. Ancho de barra
  hasta 14 px; en Diario, lo que dé el ancho, con un mínimo de 3 px. Esquinas
  superiores redondeadas a 3 px, base recta. Un periodo a cero no dibuja barra.
- **Eje vertical** a la izquierda, con 4 o 5 valores redondos en `caption` y
  `texto-2`, en la moneda de la persona y sin decimales. Sin valores repetidos:
  si los importes son muy pequeños o todos cero, salen menos valores (AJ-21).
  Los miles llevan siempre punto: «5.000 €». Líneas guía
  horizontales de 1 px en `divisor`. Sin líneas verticales.
- **Eje horizontal** en `caption` y `texto-2`:
  - Trimestral: «T1», «T2»…, con el año debajo solo en cada T1 y en el primer trimestre de la ventana (AJ-23).
  - Mensual: mes abreviado en minúsculas («ene», «feb»…), con el año debajo
    solo en enero y en el primer mes de la ventana.
  - Diario: el número del día, solo en uno de cada siete, empezando por hoy y
    hacia atrás (DP-101). En el primero de la ventana y en cada día 1, también
    el mes abreviado.
- **Leyenda** encima del gráfico, alineada a la izquierda: «↙ Ingresos» y
  «↗ Gastos» en `label-sm` y `texto-2`, con la flecha de color, como en los
  indicadores (§8.2).

**«Análisis por grupo»** (RF-202, RF-203):

- Encima del gráfico, los chips «↗ Gastos» y «↙ Ingresos» (§8.11), con
  «Gastos» elegido al entrar.
- **«Ver detalle»** (RF-223): botón secundario (§8.8) que abre el tablón
  (§8.26). En **escritorio**, en la fila de los chips de tipo, alineado a la
  derecha. En **móvil**, debajo de la leyenda, a todo el ancho y a 16 px de
  ella. No se muestra cuando no hay datos del tipo elegido en el periodo.
- **Gráfico circular** relleno, no anillo, de 220 px de diámetro en móvil,
  176 px entre 1024 y 1279 px, 232 px entre 1280 y 1535 px y 280 px desde
  1536 px (AJ-24). Es la medida del círculo dibujado, sin margen alrededor. Hasta seis sectores con el color de su grupo
  (§3.3) y, si hay más grupos, un séptimo, «Resto», en `grupo-resto`. Los
  sectores van de mayor a menor, empezando arriba y en el sentido de las
  agujas del reloj, y «Resto» siempre el último. Separación de 2 px en
  `tarjeta` entre sectores.
- **Leyenda** al lado del gráfico en escritorio, a 16 px, y debajo en móvil:
  una fila por sector con muestra de 12 px (radio 3 px), nombre en `body-sm` y
  `tinta` recortado en una línea, y porcentaje en `body-sm` y `texto-2`. **Solo
  en móvil**, también el importe, en `numeric-md` y `tinta` (AJ-24, RF-203).
  - En **móvil**, todo en una línea, con el porcentaje y el importe alineados a
    la derecha.
  - En **escritorio desde 1280 px**, en una línea, con los porcentajes alineados
    a la derecha de la leyenda y al menos 12 px entre el nombre y el porcentaje.
    La leyenda mide lo que su contenido, no el ancho que sobre.
  - En **escritorio entre 1024 y 1279 px**, en dos líneas: el nombre arriba y
    debajo el porcentaje, alineado a la izquierda con el nombre.
  - En **escritorio**, el gráfico y la leyenda van juntos y centrados en el ancho
    de la tarjeta. El importe se ve en la etiqueta flotante del sector.
  - El porcentaje y el importe **nunca se recortan**, y «Donaciones y
    solidaridad» se lee entero a 1024 px. La leyenda es lo que identifica cada
    sector cuando el color no basta (§3.3).
  - Si en una pantalla baja no cabe en alto, la leyenda se desplaza por dentro de
    la tarjeta; el gráfico queda quieto.

  Sin el color del grupo en el
  texto (§3.2). Porcentajes sin decimales, calculados por la API; un sector por
  debajo del 1 % muestra «<1 %».
- **Sin datos del tipo elegido en la ventana:** en lugar del gráfico y de la
  leyenda, el texto de §11.3 centrado, con el icono de gráfico circular de
  30 px en `borde` encima. Los chips siguen activos.

**Sin ningún movimiento** (RF-041, AJ-17), en móvil y en escritorio y con
cualquiera de los dos gráficos elegido:

- El desplegable de gráfico y el botón de periodo se quedan en su sitio,
  deshabilitados (§3.2), con la opción y el periodo que tengan.
- Debajo, en lugar de la leyenda, los chips de tipo y el gráfico, el mensaje de
  §11.3 con el mismo aspecto que el de la lista (§8.18) y el icono de gráfico
  circular. No hay tabla oculta.
- No lleva botón de alta: el de la lista sigue en su sitio (§8.7).
- Con movimientos fuera del periodo elegido no se aplica: los controles
  siguen activos.

**Detalle al pasar o tocar** (RF-204):

- Al pasar el cursor o tocar una barra o un sector, una etiqueta flotante con
  fondo `tarjeta`, borde 1 px `divisor`, radio `rounded-sm`, sombra de menú y
  relleno 8 × 10 px.
  - En el balance: el periodo en `label-sm` («Noviembre 2026», «T3 2026»,
    «24 nov 2026») y debajo ingresos y gastos, cada uno con su flecha de color
    y su importe en `numeric-md`.
  - En el reparto: el nombre del grupo, su importe y su porcentaje.
- En escritorio, la barra o el sector señalado se resalta y el resto baja al
  60 % de opacidad. En móvil, tocar fuera del gráfico o en otro elemento quita
  la etiqueta.
- Con teclado, el gráfico recibe el foco como un solo elemento y las flechas
  izquierda y derecha recorren los periodos o los sectores, mostrando su
  etiqueta. Ninguna otra tecla la mueve: arriba y abajo siguen desplazando la
  página. **Escape la cierra, y también al perder el gráfico el foco**; en los
  dos casos se quita el resaltado. Es una comodidad: los datos para lector de
  pantalla están en la tabla oculta.

**Tabla oculta** (RF-205): junto a cada gráfico, una `<table>` oculta a la vista
(dentro de un contenedor `sr-only`) con un `<caption>` que nombra el gráfico, la temporalidad, el
periodo y, en el reparto, el tipo. En el balance, una fila por periodo con ingresos y
gastos; en el reparto, una fila por grupo, todos y no solo los seis, con
importe y porcentaje.

**El gráfico y el lector de pantalla:** el dibujo lleva `aria-hidden="true"`. El
contenedor que recibe el foco no puede llevarlo ni estar dentro de un elemento
que lo lleve: tiene `role="region"` y el nombre de §11.3, que remite a la tabla.

**Medidas:**

- **Móvil:** el área del gráfico mide 240 px de alto en el balance. En el
  reparto, el gráfico y la leyenda se apilan y la tarjeta crece lo que haga
  falta.
- **Escritorio:** el gráfico ocupa el alto disponible de la tarjeta, que tiene
  el tope y el mínimo de §9.1 (AJ-13, AJ-14).
- Mientras cargan los datos, el área del gráfico muestra un rectángulo en
  `lienzo` del mismo tamaño, sin animación de carga.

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

Alta, detalle y edición de un movimiento, «Mis categorías», «Mis recurrentes»,
Mi perfil y, desde la V6, el tablón de detalle (RF-193, RF-197, RF-217,
RF-225). Se abre sobre la pantalla principal, que
queda detrás con el `velo`.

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
máximo el de la pantalla menos 64 px. Anchura: 760 px (movimiento, perfil y
tablón de detalle) y 860 px («Mis categorías» y «Mis recurrentes»).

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
- **Ancho de los botones** (AJ-18): en fila, desde 640 px, llenan entre los dos el ancho del diálogo, a partes iguales y con 12 px entre ellos. Si un texto no cabe en su mitad, ese botón crece lo justo para no partirse. Por debajo de 640 px van apilados, a todo el ancho.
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
  (RF-098) y para el tipo en el alta de categoría. Desde la V5, también para el
  tipo de «Análisis» (§8.6) y para el tipo y la periodicidad de un recurrente
  (§8.24, §9.2), y desde la V6, para la temporalidad dentro del filtro de
  periodo (§8.25).
- Un grupo de chips del que siempre hay uno elegido (temporalidad, tipo y
  periodicidad) usa `role="radiogroup"` y cada chip `role="radio"` con
  `aria-checked`, en lugar de `aria-pressed`. Las flechas pasan de uno a otro
  y lo eligen, y el tabulador se detiene una sola vez en el grupo (RF-231).
  Desde la V6 vale también para el tipo y la periodicidad de un recurrente y la
  periodicidad de «Repetir», que pasan a usar este componente.
- En el estado sin movimientos se muestran deshabilitados (RF-041).

### 8.12 Campos

- **Campo de texto:** alto 44 px (48 px en la autenticación), fondo `tarjeta`,
  borde 1 px `borde`, radio `rounded-md`, relleno horizontal 12 px, texto
  **`body-lg` (16 px) en móvil** y `body-md` en escritorio, también el marcador.
  Etiqueta encima en `label-sm` y `texto-2`, asociada al campo. Con menos de
  16 px, iOS amplía la página al enfocar el campo (RF-244). Vale también para la
  descripción del movimiento y el buscador.
- **Foco: una sola línea** (V8, DP-162): el borde pasa a 2 px en `tinta` y
  **no se añade el contorno** de `:focus-visible`, ni al tocar ni con teclado.
  Es lo que ya se ve al tocar un desplegable (§8.13). Con error, el borde de 2 px
  va en `destructivo`. Antes de la V8 se veía una doble línea: el borde y, separado
  2 px, el contorno general (§10.2).
- **Campos compuestos (AJ-09, revisado en la V8):** cuando la caja de texto va
  dentro de un contenedor que hace de campo (el importe, la descripción del
  movimiento y el buscador), el foco se ve en el contenedor igual que en un
  campo de texto: **solo** su borde de 2 px en `tinta`, sin contorno. La caja
  interior no dibuja nada. En el importe, el borde rodea el bloque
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
- **Tecla de acción del teclado, en móvil** (RF-243): `enterkeyhint` según lo que
  sigue al campo. El teclado pone la palabra o el icono («Siguiente», «Ir»,
  «Hecho», «Buscar»…).

  | Formulario | Campo | Conducta | `enterkeyhint` |
  |---|---|---|---|
  | Inicio de sesión | Correo | Pasa a la contraseña | `next` |
  | | Contraseña | Envía | `go` |
  | Alta de cuenta | Correo, contraseña y nombre | Pasa al siguiente | `next` |
  | | Apellidos (sigue País) | Cierra el teclado | `done` |
  | Movimiento | Importe | Pasa a la descripción | `next` |
  | | Descripción (sigue la fecha) | Cierra el teclado | `done` |
  | Recurrente | Importe | Cierra el teclado si sigue el tipo (alta); pasa a la descripción si no (edición) | `done` o `next` |
  | | Descripción | Cierra el teclado | `done` |
  | Editar mis datos | Nombre | Pasa a los apellidos | `next` |
  | | Apellidos (sigue País) | Cierra el teclado | `done` |
  | Cambiar contraseña | Actual | Pasa a la nueva | `next` |
  | | Nueva | Envía | `go` |
  | Renombrar y reactivar una categoría | Nombre | Envía | `go` |
  | Nueva categoría | Todos menos el último | Pasa al siguiente | `next` |
  | | El último | Cierra el teclado: se puede seguir añadiendo | `done` |
  | Eliminar mi cuenta | Contraseña | **Cierra el teclado, nunca envía** | `done` |
  | Pedir la recuperación (V8) | Correo | Envía | `go` |
  | Contraseña nueva (V8) | Contraseña nueva | Envía | `go` |
  | Buscador | Búsqueda | Cierra el teclado | `search` |

- **Atributos:** `autocomplete` y `name` en todos los campos; `type="email"` y
  sin corrector en el correo; nunca se bloquea pegar.

### 8.13 Desplegables y calendario propios

Sustituyen a los nativos (RF-199, DP-91). Se construyen sobre
`@spartan-ng/brain`, sin sus estilos (`research.md` D-40).

- **Campo cerrado:** como el campo de texto (§8.12), también en el tamaño de la
  letra de cada vista, con un chevron de 18 px en
  `texto-2` a la derecha. El marcador va en `texto-2`. El foco, también con
  teclado, es el del campo de texto: solo el borde de 2 px en `tinta`, sin
  contorno (V8, DP-162).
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
- **Dónde se abre el calendario, en móvil** (M-22): **dentro del bloque**, no
  flotando. Se despliega debajo del campo, dentro del formulario, la hoja o la
  ventana en que está, y empuja hacia abajo lo que hay después; si no cabe, el
  cuerpo de la hoja se desplaza por dentro. Ocupa el ancho de la fila del campo:
  cuando dos campos de fecha van en la misma fila («Desde» y «Hasta»), el
  calendario va debajo de la fila, con el ancho de los dos. Tarjeta `tarjeta`
  con borde 1 px `divisor`, radio `rounded-xl` y relleno de 10 px, a 8 px del
  campo. Al elegir un día o «Hoy», se pliega y el formulario recupera su altura.
  Nunca se sale de la pantalla ni tapa otro campo. El campo abierto muestra el
  foco con su borde de 2 px (§8.12).
- **Dónde se abre el calendario, en escritorio** (M-22): **flotando**, con el
  tamaño de arriba (celdas de 40 px), pero **contenido en la ventana o el
  diálogo** en que está el campo. Se alinea con el borde del campo: con el
  izquierdo si el campo está en la mitad izquierda de su fila, y con el derecho
  si está en la mitad derecha («Hasta»). Se abre debajo, a 4 px del campo, y si
  no cabe dentro de la ventana, encima; nunca se sale de ella ni de la pantalla
  (16 px de margen). Con el estilo de menú desplegable (§8.15). Mientras está
  abierto puede tapar los campos de debajo; se cierra al elegir un día o «Hoy»,
  con Escape y al pulsar fuera, y el foco vuelve al campo.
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

Con el mismo estilo, la insignia **«En pausa»** de un recurrente en «Mis
recurrentes» (RF-210, §8.24).

### 8.18 Estados vacíos

| Estado | Cuándo | Contenido |
|---|---|---|
| **Sin movimientos** | No hay ni gastos ni ingresos (RF-040) | Bienvenida: icono de 40 px en `melocoton-suave`, título, mensaje y el botón de alta con sus dos opciones. Búsqueda, filtros y chips deshabilitados, no ocultos (RF-041) |
| **Sin movimientos, en «Análisis»** | El mismo caso, en «Análisis de movimientos» (RF-041, AJ-17) | Como el anterior, con el icono de gráfico circular, su propio título y mensaje (§11.3) y sin botón de alta. Selectores deshabilitados, no ocultos (§8.6) |
| **Sin coincidencias** | La búsqueda o los filtros no devuelven nada (RF-059, RF-045) | Mensaje breve y botón de texto «Restablecer filtros». Sin ilustración |
| **Nada que exportar** | El periodo, la búsqueda y los filtros elegidos no dejan ningún movimiento (RF-232) | Notificación (§8.20) con el texto de §11.4. La ventana de exportar sigue abierta para cambiar el periodo |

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

### 8.22 Minigráfico del año

**Retirado** (AJ-19, DP-115). El número no se reutiliza.

### 8.23 Interruptor

Control de encendido y apagado, de momento solo para «Repetir» (§9.2).

- Fila de al menos 44 px de alto: la etiqueta en `label-md` y `tinta` a la
  izquierda y el interruptor a la derecha. Toda la fila responde al toque.
- **Interruptor:** carril de 44 × 26 px, radio completo, con un círculo de
  20 px en `tarjeta` y sombra de menú.
  - Apagado: carril en `divisor` con borde 1 px `borde`, círculo a la
    izquierda.
  - Encendido: carril en `tinta`, círculo a la derecha.
- Cambio con un desplazamiento de 150 ms del círculo, sin animación con
  movimiento reducido.
- `<button role="switch" aria-checked>`, con la etiqueta asociada. Espacio e
  Intro lo cambian. Foco según §10.2.

### 8.24 Mis recurrentes

**Lista** (RF-210):

- Dos secciones, **Gastos** e **Ingresos**, con la misma cabecera que «Mis
  categorías» (§8.14). En escritorio, en dos columnas; en móvil, una debajo de
  la otra. Una sección sin recurrentes no se muestra. Los recurrentes
  terminados no aparecen (RF-216).
- Dentro de cada sección, por orden alfabético de descripción.
- Cada sección es una lista con radio `rounded-lg` y borde `divisor`. **Cada
  fila**, de al menos 56 px:
  - **Izquierda:** icono del grupo de su categoría, como en la lista de
    movimientos (§8.5).
  - **Centro:** descripción en `body-md` peso 600 y, debajo, la periodicidad
    en `body-sm` y `texto-2` (§11.3). Si está en pausa, la insignia «En pausa»
    (§8.17) junto a la descripción. Si la pausó el sistema porque su categoría
    se desactivó, debajo de la periodicidad, «Su categoría está desactivada»
    en `body-sm` y `texto-2`.
  - **Derecha:** importe en `numeric-md` y `tinta`, sin signo, con la señal de
    tipo debajo, como en §8.5.
  - **Extremo derecho:** menú ⋮ de 44 × 44 px, `aria-label` «Acciones de
    {descripción}», con **Editar** (lápiz), **Pausar** o **Reanudar** (según
    su estado) y **Eliminar** (en `destructivo`), con el estilo de §8.15.
  - Tocar la fila abre la edición. El menú es un botón aparte, no anidado.
- Un recurrente en pausa se muestra con la descripción y el importe en
  `texto-2`.
- **Pie de la ventana:** botón primario «Nuevo recurrente» con icono `+`.
- **Estado vacío:** icono de repetición de 40 px en `melocoton-suave`, título,
  texto y el mismo botón (§11.3), sin listas vacías.

**Alta y edición dentro de la misma ventana** (RF-217), como el alta de
categoría (§8.14):

- La cabecera cambia a «Nuevo recurrente» o «Editar recurrente», con el botón
  de volver a la izquierda, `aria-label` «Volver a Mis recurrentes».
- **Campos:**
  - **Tipo**, solo en el alta: chips «↗ Gasto» y «↙ Ingreso». En la edición
    no se muestra, porque no se cambia (RF-212); el tipo aparece como marca
    junto al título, como en §9.2.
  - Importe, descripción y los tres niveles de categoría, iguales que en el
    formulario de movimiento (§9.2).
  - **Periodicidad:** chips «Mensual» y «Semanal», con «Mensual» elegido en
    el alta.
  - **Fecha de inicio:** calendario propio (§8.13). Sin tope de fecha futura
    (RF-211). En el alta propone hoy.
  - **Fecha de fin (opcional):** calendario propio, que no deja elegir una
    fecha anterior a la de inicio. Con botón de texto «Quitar» si tiene valor.
  - **Ayuda** bajo la periodicidad, en `body-sm` y `texto-2`, que cambia con
    la fecha de inicio y la periodicidad (§11.3).
- **Escritorio:** dos columnas, como el formulario de movimiento: a la
  izquierda, el importe, la periodicidad, las fechas y la ayuda; a la derecha,
  el tipo, la descripción y los niveles. **Móvil:** una columna en el orden
  importe, tipo, descripción, niveles, periodicidad, fechas y ayuda.
- **Pie:** «Cancelar» (secundario) y «Guardar» (primario). Los cambios sin
  guardar piden la confirmación de descartar (§8.10).
- **Reanudar con la categoría desactivada** (RF-213): «Reanudar» abre la
  edición con el aviso de §11.3 sobre los niveles y el grupo vacío. Al guardar
  con una categoría activa, el recurrente queda reanudado.

**Pausar y reanudar** no piden confirmación. Al hacerlo, la notificación de
§8.20 con el texto de §11.3.

**Eliminar** pide confirmación (RF-214) con el diálogo de §8.10 y los textos de
§11.3. El botón de la acción es destructivo relleno.

---

### 8.25 Filtro de periodo

De «Análisis de movimientos» (RF-219 a RF-222). Opción A, elegida por la
responsable el 2026-12-06 sobre una maqueta en móvil.

**Botón:**

- Píldora de 44 px de alto con borde 1 px `borde`, fondo `tarjeta`, relleno
  horizontal 14 px e icono de deslizadores de 18 px en `tinta` a la izquierda,
  separado 8 px.
- Texto en `label-md` y `tinta`: la temporalidad y el periodo, con el formato
  de §11.4 («Mensual · ene – jun 2026»). Es lo que cumple RF-221: no hay otro
  sitio que diga el periodo.
- En móvil puede ocupar el ancho entero si el texto no cabe; nunca se recorta.
- `aria-label` con el periodo completo y la acción (§11.4), y
  `aria-haspopup="dialog"`.
- Deshabilitado sin ningún movimiento (§8.6, RF-041).

**Panel:** con la forma de la hoja de filtros (§8.19): hoja desde abajo en
móvil y diálogo centrado de 480 px en escritorio, con el título «Periodo» y el
botón de cerrar.

- **Temporalidad:** etiqueta en `label-sm` y `texto-2` y los chips
  «Trimestral», «Mensual» y «Diario» en `role="radiogroup"` (§8.11). Cambiar
  de chip pone en «Desde» y «Hasta» el periodo por defecto de esa temporalidad
  (RF-222).
- **Desde** y **Hasta**, en dos columnas con 12 px entre ellas:
  - En trimestral y mensual, desplegables propios (§8.13) con los trimestres
    («T3 2025») o los meses («Enero 2026»), del más reciente al más antiguo.
  - En **móvil**, el campo cerrado muestra el mes **abreviado** con el formato
    del botón («sep 2026», §11.4), para que el año nunca se recorte, tampoco
    con el borde de 2 px del foco. La lista desplegable sigue mostrando el
    nombre completo («Septiembre 2026»), y en escritorio el campo también. Los
    trimestres no cambian. El nombre accesible del valor sigue siendo el
    completo.
  - En diario, el calendario propio (§8.13).
  - Solo se ofrecen los periodos que permite RN-031: ninguno futuro ni
    anterior al primero que se puede ver.
- **Ayuda** debajo, en `body-sm` y `texto-2`: cuántos periodos se han elegido
  y el máximo (§11.4). Si se pasa del máximo, o «Hasta» queda antes que
  «Desde», el texto de error de §11.4 en `destructivo`, como un error de campo
  (§8.12), y «Aplicar» no hace nada más que llevar el foco al error (RF-220).
- **Pie:** «Restablecer» como botón de texto a la izquierda y «Aplicar» como
  botón primario a la derecha. En móvil, «Aplicar» ocupa el ancho que sobra.
- Los gráficos solo cambian al pulsar «Aplicar» (RF-219). Cerrar el panel de
  cualquier forma, también tocando el velo, descarta lo elegido sin preguntar,
  como en la hoja de filtros: no hay datos que perder.

### 8.26 Tablón de detalle

Desglose de «Análisis por grupo» en sus tres niveles (RF-223 a RF-225). Es una
ventana (§8.9) de 760 px en escritorio y hoja en móvil, con el título «Detalle
por grupo».

**Cabecera del cuerpo:**

- En una línea, la flecha y la palabra del tipo con su color (§3.2) y el
  periodo, en `body-sm` y `texto-2` («↗ Gastos · ene – jun 2026»).
- El total del tipo en el periodo en `numeric-lg` y `tinta`: a la derecha de
  esa línea en escritorio, y debajo en móvil, a 2 px.
- 12 px entre esto y la lista.

**Lista:**

- Un solo bloque con radio `rounded-lg` y borde `divisor`; filas separadas por
  divisores de 1 px. Sin colores de grupo (§3.2).
- **Fila:** alto mínimo 48 px y relleno 6 × 14 px.
  - **Nombre**, recortado en una línea, con sangría de 24 px por nivel en
    escritorio y de 14 px en móvil. El Grupo en `body-md` peso 600; Categoría
    y Subcategoría, peso 400. Las filas de Subcategoría, con fondo `lienzo`.
  - **Escritorio:** importe en `numeric-md` y `tinta` en una columna de 120 px,
    y porcentaje en `body-sm` y `texto-2` en otra de 64 px, las dos alineadas a
    la derecha.
  - **Móvil:** el importe a la derecha y el porcentaje debajo, en `caption` y
    `texto-2`, para que quepan los nombres largos.
  - Porcentajes sin decimales y «<1 %» por debajo del 1 %, como en §8.6.
- **Desplegar y plegar:** a la izquierda del nombre, un chevron de 16 px en
  `texto-2`: `caret-right` plegado y `caret-down` desplegado. Una fila que se
  puede desplegar es entera un `<button>` con `aria-expanded`; las demás
  reservan el hueco del chevron, sin icono, para que los nombres se alineen.
  Se abre con todo plegado.
- **«Sin categoría» y «Sin subcategoría»** (RN-032): las últimas de su nivel,
  con el nombre en `texto-2`.
- La lista es una lista anidada (`<ul>` dentro de cada elemento desplegado),
  para que el lector de pantalla diga el nivel y cuántos hay.

**Pie:** botón secundario «Exportar a Excel» con el icono de descarga (§8.8), a
la derecha en escritorio y a todo el ancho en móvil. Descarga directamente, con
el tipo y el periodo del tablón (RF-229). Mientras se prepara, «Exportando…» y
bloqueado.

**Estados:** mientras carga, un rectángulo en `lienzo` en lugar de la lista,
sin animación; si falla, el texto de error de §11.4 con «Reintentar».

**Dirección:** lleva el tipo, la temporalidad y el periodo (RF-225). Es la única
excepción a que los selectores de «Análisis» no vayan en la dirección (§10.5).
Al recargar o abrir directamente esa dirección en **móvil**, el selector
Movimientos | Análisis (§8.4) queda en «Análisis», de modo que al cerrar el
tablón se ve el gráfico del que viene.

### 8.27 Exportar movimientos

Ventana para exportar la lista (RF-226, RF-227), con la forma de la hoja de
filtros (§8.19): hoja desde abajo en móvil y diálogo centrado de 480 px en
escritorio, con el título «Exportar movimientos» y el botón de cerrar. Se cierra
también tocando el velo: no hay datos que perder.

- **Desde** y **Hasta**, en dos columnas con 12 px entre ellas, con el
  calendario propio (§8.13). Se abren con la fecha del movimiento más antiguo y
  hoy. «Hasta» no admite días futuros, y si queda antes que «Desde», el error de
  §11.4 bajo el campo (§8.12).
- **Filtros que se aplican:** un bloque en `melocoton-suave` con radio
  `rounded-md` y relleno 12 px. Título en `label-sm` peso 600 y debajo una línea
  en `body-sm` por cada uno: tipo, grupo, categoría, subcategoría y búsqueda,
  solo los que estén activos. El filtro de fechas de la lista no aparece,
  porque lo sustituye el periodo. Sin filtros activos, el texto de §11.4 en
  lugar de la lista.
- **Pie:** botón primario «Descargar Excel» con el icono de descarga, a todo el
  ancho en móvil y a la derecha en escritorio. Mientras se prepara,
  «Preparando…» y bloqueado (RF-232). Al terminar, la ventana se cierra.
- **Errores:** si no hay nada que exportar o la exportación falla, la
  notificación de §11.4 (§8.20), y la ventana sigue abierta.
- Deshabilitado, con la búsqueda y los filtros, sin ningún movimiento (RF-041).

### 8.28 Pie de página

Pie de las pantallas públicas: la portada, el inicio de sesión, el alta de
cuenta y, desde la V8, las de verificación y recuperación (§9.8) (RF-237,
DP-142). **Nunca** en las pantallas con la sesión iniciada.

- **Integrado en la página:** sin divisor, sin fondo propio y sin borde. Va al
  final de la página, empujado hacia abajo cuando el contenido no la llena, y
  después del contenido cuando la página se desplaza. Respeta el área segura
  inferior.
- **Texto** en `body-sm` y `texto-2`, el mismo tamaño que «Tus datos solo
  tuyos.» (§9.5). Sin enlaces en el texto.
- **Enlaces:** los iconos de LinkedIn y GitHub (§12.2), de 18 px en `texto-2`,
  cada uno en un área de 44 × 44 px (§5.2) con `rounded-full`; al pasar por
  encima, en `tinta` y con fondo `melocoton-suave`. Son enlaces reales, se
  abren en una pestaña nueva con `rel="noopener noreferrer"` y llevan el
  `aria-label` de §11.5. El icono es decorativo dentro del enlace.
- **Vista móvil** (teléfono y tableta en vertical): el **texto corto** de §11.5
  en una línea, centrado, y debajo los dos iconos, centrados y juntos. Relleno
  de 16 px arriba y 12 px abajo, más el área segura.
- **Vista de escritorio:** una sola fila a todo el ancho del contenido (hasta
  1440 px, §5.3). El **texto largo** de §11.5, centrado en la página, y los
  iconos a la derecha, alineados con el margen. Relleno vertical de 12 px
  arriba y 16 px abajo.
- Es un `<footer>` de la página, fuera del `<main>`.

### 8.29 Pasos de instalación

Ventana que explica cómo añadir la aplicación a la pantalla de inicio cuando la
página no puede lanzar la instalación: siempre en el iPhone y el iPad (RF-235),
y en Android mientras el navegador aún no lo permite (RF-234). Se abre con el
botón «Instalar la aplicación» de la portada (§9.5) o con la opción del menú de
la cuenta (§8.1). Tiene **cinco variantes** con la misma forma y muestra solo la
del navegador que se usa (RF-235): Safari, otro navegador de Apple, Chrome,
Samsung Internet y otro navegador de Android.

- **Tiene su propia dirección,** hija de la pantalla desde la que se abre, para
  que el botón Atrás la cierre y vuelva a ella, como las demás ventanas
  (RF-194): una en la portada y otra en la pantalla principal. Las direcciones
  exactas las fija `plan.md`. Abierta directamente desde un ordenador o un
  navegador que no la necesita, se muestra igual: no hace daño.
- **Forma:** la estructura y el comportamiento de §8.9 (cabecera con título y
  botón de cerrar, cuerpo y pie; foco, Escape y Atrás; el velo no la cierra),
  sobre la portada o sobre la pantalla principal. **Móvil:** hoja desde
  abajo, con su alto natural, sin empezar a 112 px. **Escritorio** (el iPad en
  horizontal): diálogo centrado de 480 px, como §8.27.
- **Cuerpo:** una entrada en `body-md` y `texto-2` y los pasos numerados (tres;
  dos en Samsung Internet), separados 16 px. Cada paso lleva a la izquierda su número en un círculo de
  28 px en `melocoton`, con la cifra en `label-md` peso 700 y `tinta`, y a la
  derecha el texto en `body-md` y `tinta`, con 12 px entre ambos. Los textos
  exactos, en §11.5.
- **Iconos dentro del texto:** el botón al que se refiere cada paso (en Apple,
  Compartir, Más y Añadir a pantalla de inicio; en Chrome, el menú del
  navegador, §12.2; en las demás variantes, los que indica §11.5) se dibuja a 15 px dentro de una
  caja de 22 × 22 px con borde 1 px `divisor` y radio 6 px, alineada con la
  línea de texto. Es ilustrativo: `aria-hidden="true"`, porque el texto ya
  nombra el botón.
- **Pie:** un solo botón primario «Entendido», que cierra la ventana; a todo el
  ancho en móvil y a la derecha en escritorio.

### 8.30 Separación superior de la aplicación instalada

iOS difumina lo que hay junto a la barra de estado en una aplicación instalada, y
ese difuminado alcanza a la cabecera (RF-245; `research.md` de la V7, D-70). Se
evita bajando la cabecera:

- **Solo en la aplicación instalada** (`display-mode: standalone`): la separación
  superior de la cabecera, `.pt-safe`, es la zona segura superior **más 15 px**. En
  el navegador es solo la zona segura.
- Vale para la portada, el inicio de sesión, el alta de cuenta y la pantalla
  principal. En la pantalla principal se suma a los 8 px que ya tiene su cabecera.
- Con la pantalla sin desplazar, el logotipo, «Punto Claro» y la flecha de volver
  se ven nítidos. Al desplazar, pasan bajo el difuminado de iOS, que se acepta.
- Sin franjas ni otros elementos fijos arriba.

### 8.31 Aviso de las pantallas de acceso

Mensaje dentro del formulario del inicio de sesión (V8, RF-249, RF-251,
RF-255). No es un error ni una notificación flotante: explica un estado y, si
hace falta, ofrece la acción.

- **Caja** de fondo `melocoton-suave`, radio `rounded-lg`, relleno 14 px, sin
  borde, a todo el ancho del formulario.
- **Icono** de 20 px en `tinta`, dentro de una celda de 38 × 38 px con fondo
  `melocoton` y radio 11 px, a la izquierda, alineada arriba, a 12 px del texto.
  El icono es decorativo.
- **Título** en `body-md` peso 600 y `tinta`; debajo, el **texto** en `body-sm`
  y `texto-2`.
- **Acción** (si la hay): botón secundario (§8.8) de 44 px de alto (objetivo
  táctil mínimo, §5.2) y `body-sm` peso 600, ajustado a su texto, a 10 px del
  texto. Mientras se envía, muestra
  «Enviando…» y se bloquea.
- Se anuncia con `role="status"` (`aria-live="polite"`). Al aparecer, el foco no
  se mueve.
- **Dónde va:** el de cuenta sin verificar, encima del botón «Entrar», en el
  sitio del mensaje de error (§9.6); el de contraseña cambiada, encima del
  primer campo.
- **Variantes:**

  | Caso | Icono | Acción |
  |---|---|---|
  | Cuenta sin verificar, con la contraseña correcta (RF-251) | Correo | «Reenviar el enlace» |
  | Enlace reenviado (RF-249) | Correo | — |
  | Límite de reenvíos superado (RN-035) | Correo | «Reenviar el enlace», deshabilitado (§3.2) |
  | Contraseña cambiada, tras la recuperación (RF-255) | Hecho | — |

  Textos en §11.6.

### 8.32 Pestañas de demostración (8.1)

El bloque central de «Descubre Punto Claro» (§9.10): cuatro pestañas y, a su
lado, la imagen de un teléfono que reproduce el clip de la pestaña elegida
(RF-263 a RF-266).

**Pestañas**

- Un `tablist` con `aria-label` (§11.7) y cuatro `tab`, en este orden:
  «Registra», «Encuentra», «Analiza» y «Automatiza». El teléfono es el
  `tabpanel` de la pestaña elegida. Las flechas izquierda y derecha (arriba y
  abajo en escritorio) mueven entre pestañas; Inicio y Fin van a la primera y a
  la última.
- **Escritorio:** una columna de tarjetas `tarjeta` con borde 1 px `divisor`,
  radio `rounded-xl` y relleno de 16 × 18 px, separadas 10 px. Cada una lleva el
  título en `headline-sm` y `tinta` y, debajo, a 4 px, **siempre** su texto en
  `body-md` y `texto-2`. La elegida, sin cambiar de fondo, lleva el borde de
  **2 px** en `tinta` y el título en peso **700** (las demás, en el 600 de
  `headline-sm`); el tamaño de la tarjeta no cambia al elegirla.
- **Móvil:** cuatro columnas iguales a todo el ancho, **sin desplazamiento
  horizontal**, con un divisor de 1 px en `divisor` debajo de la fila. Cada
  pestaña lleva, centrados, su icono de 20 px (§12.2) y, a 4 px debajo, el
  título en `body-sm`; alto mínimo de 56 px. La elegida, con el icono y el
  título en `tinta` y el título en peso **800**; las demás, en `texto-2` y peso
  400. El texto de la elegida va **centrado en el hueco entre la fila y el
  teléfono**: 30 px por debajo del divisor de la fila y 30 px por encima del
  marco del teléfono, en `body-md` y `texto-2`, centrado, con alto mínimo de dos
  líneas para que no salte al cambiar.
  Iconos: `plus` («Registra»), `magnifying-glass` («Encuentra»),
  `chart-pie-slice` («Analiza») y `arrows-clockwise` («Automatiza»).
- **Sin barra de progreso**, en ninguna de las dos vistas: la elegida se
  distingue por su color, su borde y el grosor de su título.
- **Avance** (RF-264): al abrirse la vista se elige la primera y su clip empieza
  solo. Al terminar un clip, se elige la siguiente; tras la última, la primera.
  Al pulsar una pestaña, o al enfocar con teclado cualquier pestaña, dejan de
  avanzar solas y el clip elegido se repite en bucle. Con movimiento reducido no
  avanzan nunca solas.

**Teléfono**

- Marco en `tinta` de radio 46 px, relleno de 10 px y sombra de ventana; la
  pantalla, con radio 36 px, sin nada encima del clip. Proporción de la
  pantalla, la del clip (390 × 844).
- Ancho: **260 px en móvil** y **290 px en escritorio**.
- **Sin relleno vertical alrededor del teléfono en escritorio**, salvo 12 px
  abajo para el botón de pausa, que sobresale: el círculo de detrás cabe dentro
  del alto del teléfono.
- Detrás, centrado, un círculo de 440 px en `melocoton-suave` (360 px en
  móvil), decorativo.
- **Clip:** `<video>` sin sonido (`muted`), `playsinline`, sin controles del
  navegador, con su imagen fija (`poster`) y `aria-label` (§11.7). Solo el de
  la pestaña elegida tiene fuente; los demás no se descargan (RF-265).
- **Control de pausa:** botón circular de 44 px, fondo `tarjeta`, borde 1 px
  `borde`, con el icono de pausa o de reproducir de 18 px en `tinta` y su
  `aria-label` (§11.7). Va abajo a la derecha del teléfono, solapando 12 px su
  borde. Pausa el clip y el avance; al reanudar, siguen los dos. Con movimiento
  reducido empieza en «reproducir».
- **Si el clip no carga:** en la pantalla del teléfono, sobre `lienzo`, el
  icono de aviso (§12.2) de 30 px en `texto-2` y debajo, a 12 px, el texto de
  §11.7 en `body-sm` y `texto-2`, centrados. Las pestañas siguen funcionando.

**Contenido de los clips**

Se graban en la vista de **390 × 844 px**, con la cuenta de demostración de la
**asalariada** (en euros), cargada el mismo día para que el mes en curso tenga
movimientos. **Sin rótulos, sin tarjeta de cierre y sin sonido.** Cada clip
empieza en la pantalla principal y, en lo posible, termina en ella, para que
el bucle no salte.

| Pestaña | Duración | Qué se ve |
|---|---|---|
| Registra | 10–12 s | Pulsa el botón de alta y «↗ Gasto». Escribe el importe «18,75» y la descripción «Fruta y verdura», elige el grupo «Alimentación» y la categoría «Supermercado» y guarda. Se ve la notificación y el gasto arriba de la lista |
| Encuentra | 10–12 s | Desplaza la pantalla hasta dejar arriba la lista, con los chips de tipo y los botones de buscar y filtrar a la vista. Pulsa el chip «↙ Ingresos» y después «↗ Gastos», para que se vea la diferencia. Con «↗ Gastos» elegido, abre el buscador y escribe «Supermercado»; se ven los resultados. Abre la hoja de «Filtros», elige en el calendario los tres meses completos anteriores al mes de la grabación (del día 1 de hace tres meses al último día del mes anterior; grabado en diciembre, del 1 de septiembre al 30 de noviembre), navegando hacia atrás o hacia delante según haga falta, también de un año a otro, y pulsa «Filtrar»; termina con el resultado en pantalla, con la búsqueda y los dos filtros aplicados |
| Analiza | 10–12 s | Pasa a «Análisis», elige «Análisis por grupo», deja ver el gráfico y su leyenda, abre «Ver detalle» y despliega el grupo con más gasto. Cierra el tablón |
| Automatiza | 10–12 s | Pulsa el botón de alta y «↗ Gasto», escribe el importe «12,99» y la descripción «Plataforma de series», elige el grupo «Ocio y cultura», la categoría «Suscripciones digitales» y la subcategoría «Streaming de vídeo», activa «Repetir» (periodicidad «Mensual») y guarda. Abre el menú de la cuenta y «Mis recurrentes», donde se ven «Alquiler» (950,00 €, mensual desde el día 1 del mes siguiente, subcategoría «Alquiler») y «Plataforma de series» (12,99 €, mensual), y cierra |

- **Ritmo:** escritura letra a letra, a unos 80 ms por letra; cada resultado se
  deja ver al menos 1 s.
- **Pulsaciones:** sin cursor de ratón. Cada pulsación muestra un círculo de
  28 px en `velo` en el punto pulsado, que se desvanece en 500 ms.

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
- **Derecha:** tarjeta «Análisis de movimientos» con sus selectores, el botón
  de periodo y un solo gráfico (§8.6).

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
- **«Repetir», solo en el alta** (RF-208): un interruptor (§8.23) bajo la fecha,
  apagado al abrir.
  - Encendido, aparecen debajo los chips de periodicidad «Mensual» y
    «Semanal», con «Mensual» elegido, la fecha de fin opcional (calendario
    propio, sin fechas anteriores a la del movimiento) y la ayuda de §11.3, que
    toma el día de la fecha del movimiento.
  - Apagarlo vuelve a ocultar esos campos y descarta lo elegido en ellos.
  - En escritorio va en la columna izquierda, bajo la fecha; en móvil, después
    de la fecha.
  - Encenderlo cuenta como cambio sin guardar (RN-024).
  - No aparece en la edición ni al duplicar.
- **Detalle de un movimiento generado** (RF-207): bajo la descripción, una
  línea con el icono de repetición de 16 px y el texto de §11.3, en `body-sm`
  y `texto-2`. No enlaza al recurrente.

### 9.3 Mis categorías

Ventana de §8.9 con el contenido de §8.14.

Al eliminar una categoría, los recurrentes cuentan como uso, igual que los
movimientos, salvo los terminados (RF-166 a RF-168). Los textos del diálogo,
en §11.1.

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
- **Botón «Instalar la aplicación»** (RF-234 a RF-236, DP-140): botón de texto
  (§8.8) con el icono de instalar (§12.2) a la izquierda, después de «Iniciar
  sesión». **Solo en teléfonos y tabletas**, y solo cuando el navegador permite
  instalarla o es un iPhone o un iPad; nunca en un ordenador, aunque se vea la
  vista móvil. Cuando no se muestra, no deja hueco.
  - **Móvil:** apilado bajo «Iniciar sesión», a todo el ancho y a **24 px** de
    él (12 px más que entre los otros dos botones), de 44 px de alto.
  - **Escritorio** (una tableta en horizontal): en la fila de botones, a 24 px
    de «Iniciar sesión», si cabe en la columna; si no cabe (como ocurre a
    1024 px), pasa a una segunda línea debajo, sin partir la etiqueta, y a
    24 px del borde inferior de la fila.
  - En Android lanza la instalación del navegador si ya la permite; si no, y
    siempre en el iPhone y el iPad, abre los pasos de instalación (§8.29).
- **Pie de página** (§8.28) al final, en las dos vistas.
- **Espacio (AJ-01):**
  - **Escritorio:** el contenido llega hasta 1440 px (§5.3) y se centra a partir
    de ahí, con 80 px entre las dos columnas, centradas en vertical.
  - **Móvil:** el contenido empieza bajo la cabecera, sin centrarse en
    vertical, con **40 px entre la cabecera y la ilustración** (V7) y 32 px de
    la ilustración al titular.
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
- **Enlace «Descubre Punto Claro»** (8.1, RF-263): un enlace real (`<a>`) a
  la vista de §9.10, **en la columna del texto, entre el texto y los botones**,
  en las dos vistas y en todos los dispositivos (M-26). **No va en la tarjeta
  `melocoton`**, que queda como en la 8.0: solo el total y los movimientos de
  ejemplo.
  - Texto en `label-md` y `tinta`, con el icono `caret-right` de 16 px a la
    derecha, separado 6 px; 44 px de alto de zona pulsable.
  - **Alineado a la izquierda con el texto**, sin relleno lateral, para que la
    «D» empiece en el mismo borde que el párrafo; la zona pulsable mide lo que
    el texto y el icono, no todo el ancho.
  - **Espacio:** 12 px en móvil y 16 px en escritorio del texto a la zona
    pulsable del enlace, y 20 y 24 px de ella a los botones. Sustituyen, solo
    en este tramo, a los 40 y 48 px del texto a los botones (AJ-04).
  - Subrayado al pasar el ratón; foco según §10.2.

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
  centra en vertical: empieza 64 px por debajo de la cabecera (AJ-08, que fijaba
  96 px; cambiado en la 7.1.0 tras T367), en el navegador y en la aplicación
  instalada.
- Título en `display-md`, subtítulo en `body-md` y `texto-2`, botón primario de
  ancho completo y el enlace para cambiar de pantalla debajo, centrado.
- **Mensaje de error del formulario** (incidencia 7): el componente de §8.20
  dentro del formulario, encima del botón, **centrado en horizontal** en las dos
  vistas. Si ocupa más de una línea, el texto también va centrado. En el alta
  vale para el error del servidor y para el de carga de los catálogos. Las
  notificaciones flotantes no cambian.
- **Pie de página** (§8.28) al final de la página, en las dos vistas, fuera de
  la caja de escritorio.
- **Enlace «¿Has olvidado tu contraseña?»** (V8, RF-252), solo en el inicio de
  sesión: botón de texto en `label-md` y `tinta`, alineado a la derecha, justo
  debajo del campo de la contraseña, con un área de 44 px de alto. Lleva a la
  petición de recuperación (§9.8), con el correo ya escrito si lo había.
- **Avisos** (V8): cuenta sin verificar y contraseña cambiada, con el componente
  de §8.31. Cuando se ve el de cuenta sin verificar, no se ve el mensaje de error.
- **Alta de cuenta (V8, RF-016):** al terminar no se entra en la aplicación: se
  pasa a «Revisa tu correo» (§9.8).

### 9.7 Mis recurrentes

Ventana de §8.9 con el contenido de §8.24, que se abre desde el menú del
avatar (§8.1). Conducta según RF-209 a RF-217. Como «Mis categorías», tiene su
propia dirección, y el alta y la edición también; las direcciones exactas las
fija `plan.md`.

### 9.8 Verificación y recuperación

Pantallas públicas de la V8 (RF-016, RF-248 a RF-256). Usan el **marco del
inicio de sesión** (§9.6): la misma cabecera, con Volver en móvil; en móvil, sin
caja y empezando 64 px por debajo de la cabecera; en escritorio, la caja
`tarjeta` de 420 px sobre `fondo-escritorio`; y el pie de página (§8.28). Las
direcciones las fija `plan.md`. Con la sesión activa, siguen RF-242 y RF-262.

**Pantallas de formulario.** Título en `display-md`, subtítulo en `body-md` y
`texto-2`, campos de §8.12 en su tamaño de autenticación (48 px) y botón
primario de ancho completo, como en §9.6:

- **Pedir la recuperación** (RF-252): un campo de correo y el botón «Enviar el
  enlace». Debajo, centrado, el enlace al inicio de sesión, con la forma de «¿No
  tienes cuenta? Crear una». Al enviarla se pasa a la pantalla de petición
  enviada, sea cual sea el correo.
- **Contraseña nueva** (RF-254): un campo de contraseña con el botón de mostrar,
  como en el inicio de sesión, y la ayuda de la contraseña del alta (RN-001)
  debajo, en `body-sm` y `texto-2`. Errores de validación como en el alta.
  Botón «Guardar la contraseña». Al guardarla, se va al inicio de sesión con el
  aviso de contraseña cambiada (§8.31).

**Pantallas de estado** (revisa tu correo, petición enviada y enlace que ya no
vale):

- Una columna alineada a la izquierda: **icono** de 28 px en `tinta` dentro de
  una celda de 56 × 56 px con fondo `melocoton` y radio 16 px; a 20 px, el
  **título** en `display-md`; debajo, uno o dos **párrafos** en `body-md` y
  `texto-2`, separados 12 px, con el correo de la persona, si aparece, en `tinta`
  y peso 600; y a 28 px, los **botones**, apilados, a todo el ancho y a 12 px
  entre ellos.
- En escritorio, la misma columna dentro de la caja de 420 px.
- **Revisa tu correo** (RF-016): icono de correo y botón secundario «Ir a
  iniciar sesión». No ofrece reenviar: para eso hay que acertar la contraseña
  (RF-249).
- **Petición enviada** (RF-252): icono de correo, botón primario «Ir a iniciar
  sesión» y botón de texto «Pedir otro enlace», que vuelve a la petición. No
  repite el correo escrito.
- **Enlace que ya no vale** (RF-256), con dos variantes: la de verificación, con
  el botón primario «Ir a iniciar sesión»; y la de recuperación, con el botón
  primario «Pedir otro enlace» y el de texto «Ir a iniciar sesión». Icono de
  aviso.
- Al abrir un enlace de verificación válido no hay pantalla propia: se entra en
  la pantalla principal con la notificación de §8.20 (RF-248).
- Mientras se comprueba un enlace, la pantalla muestra «Comprobando el
  enlace…» en `body-md` y `texto-2`, en el sitio del título.

### 9.9 Correos

Los dos correos de la aplicación, de verificación y de recuperación (RF-257,
DP-171). Siguen la marca, pero no la interfaz: un correo no carga la fuente ni
las variables de la aplicación.

- **Remitente:** «Punto Claro» `<no-responder@puntoclaro.es>`. Asuntos en §11.6.
- **HTML sin imágenes,** con los estilos dentro de cada elemento. Fondo de la
  página `#EEF2F2` (`fondo-escritorio`) y una caja blanca de 560 px de ancho
  como máximo, radio 16 px y relleno 28 px. Pila tipográfica
  `"Plus Jakarta Sans", -apple-system, "Segoe UI", Roboto, Arial, sans-serif`:
  la fuente de la marca solo se ve si la persona la tiene instalada.
- **Cabecera:** «Punto Claro» como texto en 19 px, peso 700 y `#0E3F4A`
  (`tinta`). Sin logotipo.
- **Texto** en 15 px, altura de línea 22 px y `#4D5E63` (`texto-2`); el saludo,
  en `tinta`. Saludo con el nombre de la persona.
- **Botón:** enlace con forma de botón primario (§8.8): fondo `tinta`, texto
  `#FCFDFD`, 48 px de alto, radio de píldora, 14 px y peso 600.
- **Enlace escrito** debajo del botón, en 13 px, `tinta` y subrayado, partido
  donde haga falta para no desbordar.
- Tras una línea de 1 px `#E4EAEB` (`divisor`), las notas en 13 px: qué hacer si
  no lo ha pedido y que la dirección no recibe respuestas.
- **Texto plano:** el mismo contenido y en el mismo orden, sin el botón: el
  enlace escrito en su propia línea.
- Si el plan gratuito de Brevo añade su pie, va debajo de la caja y se acepta
  (DP-171).
- Textos en §11.6.

---

### 9.10 Descubre Punto Claro (8.1)

Vista pública a la que lleva el enlace de la portada (RF-263). Con la sesión
activa, lleva a la pantalla principal (RF-242).

- **Cabecera:** **la misma del inicio de sesión y del alta** (§9.6), con el
  mismo componente, para que el logotipo quede en el mismo sitio en las cuatro
  pantallas públicas: logotipo y «Punto Claro» a la izquierda, como enlace real
  a la portada, y en móvil, antes, el botón Volver (flecha de 20 px en un área
  de 44 × 44 px), que lleva a la portada; en escritorio no hay flecha.
- **Fondo:** `fondo-escritorio` en escritorio y `lienzo` en móvil.
- **Acciones:** «Crear cuenta» (primario) y, **solo en escritorio**, «Volver al
  inicio» (secundario), de 50 px de alto, como los de la portada. Son enlaces
  reales al alta de cuenta y a la portada, con aspecto de botón. En móvil se
  vuelve con la flecha de la cabecera.
- **Escritorio:** dos columnas centradas, con ancho máximo de 1200 px y
  **112 px** entre ellas, para que el círculo de detrás del teléfono (§8.32), que
  sobresale 75 px a cada lado, no llegue a las tarjetas. En vertical, el
  conjunto se centra entre la cabecera y el pie, **sin relleno superior ni
  inferior**, para que a 1280 × 800 la vista quepa sin desplazamiento.
  - **Columna izquierda**, todo alineado a la izquierda: el título en
    `display-lg` y `tinta`; a 12 px, la entrada en `body-lg` y `texto-2`; a
    32 px, las pestañas de demostración (§8.32); y a 32 px, las acciones en una
    fila con 12 px entre ellas.
  - **Columna derecha:** el teléfono.
- **Móvil:** el título en `display-md` y `tinta`, centrado, **sin la entrada**;
  a 24 px, la fila de pestañas (§8.32); el texto de la elegida, centrado entre
  la fila y el teléfono (30 px por arriba y 30 px por abajo); el teléfono
  centrado; y a 40 px, «Crear cuenta» a todo el ancho.
  Textos en §11.7.
- **Pie de página** (§8.28) al final, en las dos vistas (RF-237).
- **Espacio:** márgenes de §5.2; 32 px entre la cabecera y el contenido en
  móvil, y en escritorio ninguno, porque el contenido se centra; y entre el
  contenido y el pie, 48 px en móvil y ninguno en escritorio.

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
  2 px de separación, con `:focus-visible` (no al tocar o hacer clic). Vale
  para botones, chips, enlaces, pestañas, interruptores y el resto de
  controles **que no son campos**.
- **Los campos son la excepción** (V8, DP-162): los de texto, los compuestos y
  el campo cerrado de los desplegables y del calendario muestran el foco con su
  borde de 2 px en `tinta` (§8.12, §8.13), **sin el contorno**, ni al tocar ni con
  teclado. Ese borde es el sustituto del contorno: contrasta 11,3:1 con
  `tarjeta`.
- Nunca se quita el contorno sin un sustituto.
- En los controles compuestos (chips en grupo, pestañas) se usa
  `:focus-within` cuando corresponde. En los campos compuestos (§8.12, AJ-09)
  el borde de foco va en el contenedor, nunca en la caja de texto interior.
- Las cabeceras y pies fijos no tapan el elemento con foco.

### 10.3 Movimiento

- Se respeta `prefers-reduced-motion`: sin animaciones y con desplazamientos
  instantáneos.
- Solo se animan `transform` y `opacity`, nunca `transition: all`.
- Las animaciones se pueden interrumpir.

### 10.4 Tacto e interacción

- `touch-action: manipulation` en toda la página: tocar dos veces no amplía y
  ampliar con los dedos sigue funcionando (RF-244).
- `overscroll-behavior: contain` en ventanas, hojas, menús y en la lista de
  escritorio.
- Ningún gesto es la única vía: no se cierra nada deslizando.
- Nunca se desactiva el zoom (`user-scalable=no` ni `maximum-scale=1`), tampoco
  en la aplicación instalada.
- Nada recibe el foco solo al cargar, salvo el primer campo al abrir un alta en
  escritorio.

### 10.5 Reglas de las guías que no se adoptan

| Regla | Por qué no |
|---|---|
| Títulos y botones en estilo de título inglés | En castellano solo va mayúscula al principio (§2.3) |
| Reflejar filtros y pestañas en la dirección | La búsqueda, los filtros, la pestaña Movimientos o Análisis y los selectores de «Análisis» no se guardan en la dirección por decisión de producto (RF-066, RF-190, RF-189, RF-222). La única excepción es el tablón de detalle, que lleva su tipo y su periodo (RF-225) |
| Aviso del navegador al salir con cambios (`beforeunload`) | Fuera de alcance: solo se confirma dentro de la aplicación (RF-196) |
| Virtualizar listas largas | La lista carga bloques de 20 (RF-052) y el volumen por persona es bajo (S-03) |
| Marcadores de campo terminados en `…` | Los marcadores de este proyecto son ejemplos o instrucciones («tu@correo.com», «Selecciona un grupo») |

---

## 11. Textos de la interfaz

Los textos que este documento no recoge **no cambian** respecto a la V3. Aquí
están los que nombra un nivel de categoría (de la V3, vigentes) y los nuevos de
la V4 y la V5.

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
| Marcador nivel 2 | Elige una (opcional) |
| Marcador nivel 2 sin opciones | Sin categorías |
| Etiqueta nivel 3 | Subcategoría |
| Marcador nivel 3 | Elige una (opcional) |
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
| Eliminar, con recurrentes y sin movimientos (paso 1, V5) | Igual, con el texto: esta categoría o alguna de las que contiene la usa un recurrente. Si tiene las dos cosas: la usan movimientos registrados y recurrentes. Debajo, en `body-sm` y `texto-2`: «Si la desactivas, sus recurrentes se pondrán en pausa.» |
| Eliminar, con movimientos (paso 2) | Selector «Pasar los movimientos a» («Pasar los movimientos y recurrentes a» o «Pasar los recurrentes a», según lo que tenga, V5), botones «Cancelar» y «Pasar y eliminar» (destructivo relleno, activo al elegir destino) |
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
| Hueco de gráfico | Aquí irá un gráfico · Llegará en una próxima versión. **Retirado en la V5** (§8.6) |
| Ranking (escritorio) | Grupos con más gasto |
| Cerrar una ventana | `aria-label` «Cerrar» |
| Volver en el alta de categoría | `aria-label` «Volver a Mis categorías» |
| Confirmación de descartar | ¿Descartar los cambios? · Lo que has escrito no se guardará. · Seguir editando · Descartar |

### 11.3 Nuevos en la V5

*Análisis de movimientos (§8.6):*

| Sitio | Texto |
|---|---|
| Etiqueta del selector de gráfico (solo lector) | Gráfico |
| Nombre del gráfico al recibir el foco (solo lector) | Gráfico. Los datos están en la tabla siguiente. |
| Opciones del gráfico | Balance de movimientos · Análisis por grupo |
| Chips de temporalidad (en el filtro de periodo desde la V6, §8.25) | Trimestral · Mensual · Diario |
| `aria-label` del grupo de temporalidad | Temporalidad |
| Leyenda del balance | ↙ Ingresos · ↗ Gastos |
| Chips de tipo del reparto | ↗ Gastos · ↙ Ingresos |
| Sector de los demás grupos | Resto |
| Reparto sin datos, gastos | No hay gastos en este periodo. |
| Reparto sin datos, ingresos | No hay ingresos en este periodo. |
| Sin ningún movimiento, título | Aún no hay datos |
| Sin ningún movimiento, mensaje | Cuando registres tu primer movimiento, aquí verás los gráficos de tus ingresos y gastos. |
| Error al cargar el balance | No se ha podido cargar el balance de movimientos. |
| Error al cargar el reparto | No se ha podido cargar el análisis por grupo. |
| Botón junto a un error de carga | Reintentar |
| Porcentaje muy pequeño | <1 % |
| `caption` de la tabla oculta, balance | Ingresos y gastos por trimestre · por mes · por día, según la temporalidad |
| `caption` de la tabla oculta, reparto | Gastos por grupo · Ingresos por grupo, y el periodo como en §11.4 («de enero a junio de 2026»). Sustituye en la V6 a «de los últimos 12 meses» |
| Periodo en la etiqueta flotante | «T3 2026» · «Noviembre 2026» · «24 nov 2026» |

*Indicadores (§8.2, §8.3):*

| Sitio | Texto |
|---|---|
| «Grupos con más gasto» sin gastos en el año | Aún no hay gastos este año. |
| Error al cargar «Grupos con más gasto», con «Reintentar» | No se han podido cargar los grupos con más gasto. |

*Recurrentes (§8.24, §9.2, §9.7):*

| Sitio | Texto |
|---|---|
| Opción del menú del avatar y título de la ventana | Mis recurrentes |
| Interruptor del alta | Repetir |
| Chips de periodicidad | Mensual · Semanal |
| Ayuda, mensual | Se repetirá cada mes, el día {d}. |
| Ayuda, mensual, días 29 a 31 | Se repetirá cada mes, el día {d} o el último del mes si no lo tiene. |
| Ayuda, semanal | Se repetirá cada semana, los {día de la semana}. |
| Etiqueta de la fecha de fin | Fecha de fin (opcional) |
| Botón para vaciar la fecha de fin | Quitar |
| Error de la fecha de fin | La fecha de fin no puede ser anterior a la de inicio. |
| Etiqueta de la fecha de inicio | Fecha de inicio |
| Error de la fecha de inicio vacía | Selecciona una fecha de inicio. |
| Periodicidad en la lista, mensual | Cada mes, el día {d} |
| Periodicidad en la lista, semanal | Cada semana, los {día de la semana} |
| Insignia | En pausa |
| Pausado por el sistema | Su categoría está desactivada |
| Cabeceras de sección | Gastos · Ingresos |
| Botón del pie y del estado vacío | Nuevo recurrente |
| Estado vacío, título | Apunta una vez lo que se repite |
| Estado vacío, texto | Tus gastos e ingresos fijos, como el alquiler o la nómina, se registrarán solos cada mes o cada semana. |
| Títulos del alta y la edición | Nuevo recurrente · Editar recurrente |
| Volver a la lista | `aria-label` «Volver a Mis recurrentes» |
| Acciones del menú ⋮ | Editar · Pausar · Reanudar · Eliminar |
| `aria-label` del menú ⋮ | Acciones de {descripción} |
| Aviso al reanudar con la categoría desactivada | Su categoría está desactivada. Elige otra para reanudarlo. |
| Notificación al pausar | Recurrente en pausa |
| Notificación al reanudar | Recurrente reanudado |
| Confirmación de eliminar, título | ¿Eliminar este recurrente? |
| Confirmación de eliminar, texto | Dejará de registrarse. Los movimientos que ya registró no se borran. |
| Confirmación de eliminar, botones | Cancelar · Eliminar |
| Icono en la lista (solo lector) | Recurrente |
| Línea en el detalle de un movimiento generado | Registrado por un recurrente |

Los días de la semana van en minúscula y en plural («los lunes», «los
jueves»). Los nombres de mes en la etiqueta flotante, con mayúscula inicial y
completos; en el eje, abreviados y en minúscula (§8.6).

### 11.4 Nuevos en la V6

*Filtro de periodo (§8.25):*

| Sitio | Texto |
|---|---|
| Botón, mismo año | «Mensual · ene – jun 2026» · «Trimestral · T1 – T4 2026» · «Diario · 5 – 30 nov 2026» |
| Botón, años distintos | «Mensual · nov 2025 – abr 2026» · «Trimestral · T3 2025 – T4 2026» · «Diario · 5 nov – 4 dic 2026» |
| Botón, un solo periodo | «Mensual · jun 2026» · «Trimestral · T2 2026» · «Diario · 24 nov 2026» |
| `aria-label` del botón | Periodo: {temporalidad en minúscula}, {periodo completo}. Cambiar periodo |
| Periodo completo (lector y `caption`) | «de enero a junio de 2026» · «del tercer trimestre de 2025 al cuarto de 2026» · «del 5 de noviembre al 4 de diciembre de 2026» · «de junio de 2026» |
| Título del panel | Periodo |
| Etiquetas | Temporalidad · Desde · Hasta |
| Opciones, trimestral y mensual | «T3 2025» · «Enero 2026» |
| Campo cerrado de un mes, solo en móvil | «ene 2026» · «sep 2026», con los meses abreviados del botón |
| Ayuda | {n} trimestres. Puedes ver hasta 8. · {n} meses. Puedes ver hasta 12. · {n} días. Puedes ver hasta 31. (en singular con uno: «1 mes») |
| Error, demasiado largo | Puedes ver hasta 8 trimestres. · Puedes ver hasta 12 meses. · Puedes ver hasta 31 días. |
| Error, orden | «Hasta» no puede ser anterior a «Desde». |
| Botones | Restablecer · Aplicar |

*Tablón de detalle (§8.6, §8.26):*

| Sitio | Texto |
|---|---|
| Botón en «Análisis por grupo» | Ver detalle |
| Título de la ventana | Detalle por grupo |
| Línea de tipo y periodo | «↗ Gastos · ene – jun 2026» · «↙ Ingresos · ene – jun 2026», con el periodo como en el botón |
| `aria-label` del total | Total: {importe} |
| Líneas sin desglose | Sin categoría · Sin subcategoría |
| `aria-label` de una fila desplegable | {nombre}, {importe}, {porcentaje} (el estado lo dice `aria-expanded`) |
| Botón del pie | Exportar a Excel · mientras se prepara, Exportando… |
| Error al cargar, con «Reintentar» | No se ha podido cargar el detalle. |

*Exportar movimientos (§8.5, §8.27):*

| Sitio | Texto |
|---|---|
| `aria-label` del botón de la lista | Exportar movimientos |
| Título de la ventana | Exportar movimientos |
| Etiquetas | Desde · Hasta |
| Error, orden | La fecha «Hasta» no puede ser anterior a «Desde». |
| Título del bloque de filtros | Se aplican los filtros de la lista |
| Líneas del bloque | Tipo: Gastos · Grupo: {nombre} · Categoría: {nombre} · Subcategoría: {nombre} · Búsqueda: «{texto}» |
| Sin filtros activos | Se exportarán todos los movimientos del periodo. |
| Botón del pie | Descargar Excel · mientras se prepara, Preparando… |

*Notificaciones (§8.20):*

| Sitio | Texto |
|---|---|
| Nada que exportar desde la lista | No hay movimientos que exportar en este periodo. |
| Error al exportar | No se ha podido exportar. Inténtalo de nuevo. |

*Ficheros Excel (RF-228 a RF-230):*

| Sitio | Texto |
|---|---|
| Nombre, lista | `movimientos_{desde}_{hasta}.xlsx`, con fechas `AAAA-MM-DD` |
| Nombre, tablón | `detalle-gastos_{desde}_{hasta}.xlsx` o `detalle-ingresos_…`, con el primer día del primer periodo y el último del último |
| Hoja | Movimientos · Detalle |
| Cabeceras, lista | Fecha · Tipo · Descripción · Grupo · Categoría · Subcategoría · Importe · Moneda |
| Cabeceras, tablón | Grupo · Categoría · Subcategoría · Importe · Porcentaje |
| Valores de tipo | Gasto · Ingreso |
| Formatos | Fecha `dd/mm/aaaa`; importe con dos decimales y separador de miles; porcentaje con dos decimales y « %» como formato de la celda, sin dividir el valor |
| Filas sin desglose del tablón | Las celdas del nivel que no se usa, vacías: no se escribe «Sin categoría» |

### 11.5 Nuevos en la V7

*Portada (§9.5):*

| Sitio | Texto |
|---|---|
| Botón de instalar, y opción del menú de la cuenta (§8.1) | Instalar la aplicación |

*Pasos de instalación (§8.29):*

| Sitio | Texto |
|---|---|
| Título de la ventana | Instalar Punto Claro |
| Entrada, salvo en Samsung Internet | Añádela a tu pantalla de inicio para abrirla como una aplicación más. |
| Paso 1, Safari | Pulsa {icono} Compartir. Si no lo ves, está en el menú {icono}. |
| Paso 2, Safari | Elige {icono} «Añadir a pantalla de inicio». |
| Paso 3, Safari | Pulsa «Añadir». |
| Paso 1, otro navegador de Apple | Pulsa {icono} Compartir en tu navegador. |
| Paso 2, otro navegador de Apple | Elige {icono} «Añadir a pantalla de inicio». |
| Paso 3, otro navegador de Apple | Pulsa «Añadir». |
| Paso 1, Chrome | Abre el menú {icono} del navegador. |
| Paso 2, Chrome | Elige «Instalar aplicación» o «Añadir a pantalla de inicio». |
| Paso 3, Chrome | Pulsa «Instalar». |
| Entrada, Samsung Internet | Samsung Internet no permite instalar esta aplicación. Hazlo desde Chrome: |
| Paso 1, Samsung Internet | Abre puntoclaro.es en Chrome. |
| Paso 2, Samsung Internet | Pulsa «Instalar la aplicación». |
| Paso 1, otro navegador de Android | Abre el menú de tu navegador. |
| Paso 2, otro navegador de Android | Busca «Instalar aplicación» o «Añadir a pantalla de inicio». |
| Paso 3, otro navegador de Android | Confirma para añadirla. |
| Botón del pie | Entendido |

*Pie de página (§8.28):*

| Sitio | Texto |
|---|---|
| Texto corto, vista móvil | © 2026 Jesús Pérez Algaba • Punto Claro |
| Texto largo, vista de escritorio | © 2026 Jesús Pérez Algaba • Proyecto académico Punto Claro |
| `aria-label` del enlace a LinkedIn | LinkedIn de Jesús Pérez Algaba (se abre en una pestaña nueva) |
| `aria-label` del enlace a GitHub | GitHub de Jesús Pérez Algaba (se abre en una pestaña nueva) |
| Dirección de LinkedIn | `https://www.linkedin.com/in/jes%C3%BAs-p%C3%A9rez-algaba-006592143/` |
| Dirección de GitHub | `https://github.com/jpereal` |

### 11.6 Nuevos en la V8

*Inicio de sesión (§9.6, §8.31):*

| Sitio | Texto |
|---|---|
| Enlace bajo la contraseña | ¿Has olvidado tu contraseña? |
| Aviso de cuenta sin verificar: título | Falta verificar tu correo |
| Aviso de cuenta sin verificar: texto | Abre el enlace que te enviamos a {correo} para entrar. |
| Aviso de cuenta sin verificar: botón | Reenviar el enlace |
| Botón mientras se envía | Enviando… |
| Aviso de enlace reenviado: título | Te hemos enviado otro enlace |
| Aviso de enlace reenviado: texto | Revisa {correo}. Vale durante 24 horas. |
| Aviso de límite superado: texto, en lugar del anterior | Espera un minuto antes de pedir otro enlace. |
| Aviso de contraseña cambiada: título | Contraseña cambiada |
| Aviso de contraseña cambiada: texto | Ya puedes entrar con la nueva. |

*Verificación (§9.8):*

| Sitio | Texto |
|---|---|
| Revisa tu correo: título | Revisa tu correo |
| Revisa tu correo: párrafo 1 | Te hemos enviado un enlace a {correo}. Ábrelo en las próximas 24 horas para entrar en Punto Claro. |
| Revisa tu correo: párrafo 2 | ¿No te llega? Mira en el correo no deseado. También puedes entrar con tu correo y tu contraseña y pedir otro enlace. |
| Revisa tu correo: botón | Ir a iniciar sesión |
| Notificación al entrar con el enlace (§8.20) | Correo verificado. Ya estás dentro. |
| Enlace de verificación que ya no vale: título | Este enlace ya no vale |
| Enlace de verificación que ya no vale: párrafo 1 | Los enlaces de verificación caducan a las 24 horas y solo se pueden usar una vez. |
| Enlace de verificación que ya no vale: párrafo 2 | Entra con tu correo y tu contraseña: si tu cuenta sigue sin verificar, podrás pedir otro. |
| Enlace de verificación que ya no vale: botón | Ir a iniciar sesión |
| Mientras se comprueba un enlace | Comprobando el enlace… |

*Recuperación (§9.8):*

| Sitio | Texto |
|---|---|
| Petición: título | Recupera tu contraseña |
| Petición: subtítulo | Escribe tu correo y te enviaremos un enlace para poner una nueva. |
| Petición: etiqueta del campo | Correo electrónico |
| Petición: botón | Enviar el enlace |
| Petición: enlace de abajo | ¿Te has acordado? Iniciar sesión |
| Petición enviada: título | Revisa tu correo |
| Petición enviada: párrafo 1 | Si ese correo tiene una cuenta en Punto Claro, te llegará un enlace en unos minutos. Vale durante 1 hora. |
| Petición enviada: párrafo 2 | ¿No te llega? Mira en el correo no deseado o vuelve a pedirlo. |
| Petición enviada: botones | Ir a iniciar sesión · Pedir otro enlace |
| Contraseña nueva: título | Pon una contraseña nueva |
| Contraseña nueva: subtítulo | Al guardarla, se cerrará tu sesión en todos tus dispositivos. |
| Contraseña nueva: etiqueta | Contraseña nueva |
| Contraseña nueva: ayuda | Mínimo 8 caracteres, con una letra, un número y un carácter especial |
| Contraseña nueva: botón | Guardar la contraseña |
| Botón mientras se guarda | Guardando… |
| Enlace de recuperación que ya no vale: título | Este enlace ya no vale |
| Enlace de recuperación que ya no vale: párrafo | Los enlaces para poner una contraseña nueva caducan a la hora y solo se pueden usar una vez. |
| Enlace de recuperación que ya no vale: botones | Pedir otro enlace · Ir a iniciar sesión |

*Correo de verificación (§9.9):*

| Sitio | Texto |
|---|---|
| Asunto | Confirma tu correo para entrar en Punto Claro |
| Saludo | Hola, {nombre}: |
| Párrafo | Para terminar de crear tu cuenta, confirma que este correo es tuyo. |
| Botón | Confirmar mi correo |
| Antes del enlace escrito | Si el botón no funciona, copia este enlace en tu navegador: |
| Plazo | El enlace vale durante 24 horas y solo se puede usar una vez. |
| Nota 1 | Si no has creado una cuenta en Punto Claro, ignora este correo: sin confirmar, la cuenta se borra sola en 7 días. |
| Nota 2 | Este correo se envía desde una dirección que no recibe respuestas. |
| Texto plano, en lugar de las dos líneas del botón | Abre este enlace en tu navegador: |

*Correo de recuperación (§9.9):*

| Sitio | Texto |
|---|---|
| Asunto | Pon una contraseña nueva en Punto Claro |
| Saludo | Hola, {nombre}: |
| Párrafo | Has pedido poner una contraseña nueva en tu cuenta. |
| Botón | Poner una contraseña nueva |
| Antes del enlace escrito | Si el botón no funciona, copia este enlace en tu navegador: |
| Plazo | El enlace vale durante 1 hora y solo se puede usar una vez. Al guardar la contraseña nueva, se cerrará tu sesión en todos tus dispositivos. |
| Nota 1 | Si no lo has pedido tú, ignora este correo: tu contraseña no cambia. |
| Nota 2 | Este correo se envía desde una dirección que no recibe respuestas. |
| Texto plano, en lugar de las dos líneas del botón | Abre este enlace en tu navegador: |

### 11.7 Nuevos en la 8.1

*Portada (§9.5) y «Descubre Punto Claro» (§9.10, §8.32):*

| Sitio | Texto |
|---|---|
| Enlace de la portada | Descubre Punto Claro |
| Título de la vista | Descubre Punto Claro |
| Entrada (solo en escritorio) | Así se usa Punto Claro en el móvil: registra, encuentra, analiza y automatiza tus gastos e ingresos. |
| `aria-label` de las pestañas | Funciones de Punto Claro |
| Pestaña 1, título | Registra |
| Pestaña 1, texto | Registra un movimiento en segundos: importe, descripción y categoría, y ya está en tu lista. |
| Pestaña 2, título | Encuentra |
| Pestaña 2, texto | Busca por palabra o filtra por tipo para dar con cualquier movimiento. |
| Pestaña 3, título | Analiza |
| Pestaña 3, texto | Mira en qué grupos se va tu dinero y entra al detalle de cada uno. |
| Pestaña 4, título | Automatiza |
| Pestaña 4, texto | El alquiler, la nómina o las suscripciones se apuntan solos cada mes o cada semana. |
| `aria-label` del clip | Demostración: {título de la pestaña} |
| `aria-label` del control, reproduciendo | Pausar la demostración |
| `aria-label` del control, en pausa | Reanudar la demostración |
| Si el clip no carga | No se ha podido cargar el vídeo. |
| Acción principal | Crear cuenta |
| Acción secundaria | Volver al inicio |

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
| Añadir; pestaña «Registra» de «Descubre Punto Claro», en móvil (8.1) | `plus` |
| Cerrar | `x` |
| Volver | `arrow-left` |
| Volver arriba | `arrow-up` |
| Buscar; pestaña «Encuentra», en móvil (8.1) | `magnifying-glass` |
| Filtros; filtro de periodo (V6) | `sliders-horizontal` |
| Editar | `pencil-simple` |
| Eliminar | `trash` |
| Más acciones; menú del navegador, en los pasos de instalación de Android (V7) | `dots-three-vertical` |
| Desplegar, abrir selector | `caret-down` |
| Ir a; fila plegada del tablón (V6); enlace «Descubre Punto Claro» (8.1) | `caret-right` |
| Exportar, descargar (V6) | `download-simple` |
| Opción elegida | `check` |
| Fecha | `calendar` |
| Cambiar contraseña | `key` |
| Mi perfil | `user` |
| Cerrar sesión | `sign-out` |
| Mis categorías | `tree-structure` |
| Mis recurrentes, recurrente, movimiento generado (V5); pestaña «Automatiza», en móvil (8.1) | `arrows-clockwise` |
| Pausar (V5); pausar la demostración (8.1) | `pause` |
| Reanudar (V5); reanudar la demostración (8.1) | `play` |
| Reparto sin datos y «Análisis» sin ningún movimiento (V5); pestaña «Analiza», en móvil (8.1) | `chart-pie-slice` |
| Hueco de gráfico | `chart-bar` (sin uso desde la V5) |
| Datos privados (portada) | `lock-simple` |
| Instalar la aplicación (V7) | `device-mobile` |
| Compartir, en los pasos de instalación de Apple (V7) | `export` |
| Más, en los pasos de instalación de Apple (V7) | `dots-three` |
| Añadir a pantalla de inicio, en los pasos de instalación de Apple (V7) | `plus-square` |
| LinkedIn, en el pie (V7) | `linkedin-logo` |
| GitHub, en el pie (V7) | `github-logo` |
| Correo: aviso de cuenta sin verificar, revisa tu correo y petición enviada (V8) | `envelope-simple` |
| Hecho: aviso de contraseña cambiada (V8) | `check-circle` |
| Aviso: enlace que ya no vale (V8) | `warning-circle` |

---

## 13. Comportamiento responsive

### 13.1 Puntos de corte

| Nombre | Anchura | Cambios |
|---|---|---|
| Móvil | < 1024 px | Una columna, página que se desplaza, selector «Movimientos · Análisis», botones flotantes fijos a la pantalla, ventanas como hojas, filtros en hoja, sin ranking |
| Escritorio | ≥ 1024 px | Pantalla principal sin desplazamiento mientras quepa (columnas de 400 a 640 px), dos columnas, ranking, lista con desplazamiento propio, ventanas centradas, filtros en diálogo |

Se comprueba cada vista a **360, 1024 y 1280 px** (Principio VI, CE-005).

### 13.2 Qué se reorganiza

| Elemento | Móvil | Escritorio |
|---|---|---|
| Indicadores | Cifras y balance enfrentados; mes en líneas | En fila, con divisores verticales; ranking a la derecha del año, sobre «Análisis» (§8.2) |
| Movimientos y análisis | Uno u otro, con el selector | Los dos a la vez |
| Cabecera de «Análisis» | Desplegable de gráfico a todo el ancho y botón de periodo debajo | Desplegable y botón de periodo en una fila |
| «Ver detalle» | Debajo de la leyenda, a todo el ancho | En la fila de los chips de tipo, a la derecha |
| Filtro de periodo y exportar movimientos | Hoja desde abajo | Diálogo centrado de 480 px |
| Tablón de detalle | Hoja; porcentaje debajo del importe | Ventana de 760 px; importe y porcentaje en columnas |
| «Análisis por grupo» | Leyenda debajo del gráfico, con importes | Leyenda al lado del gráfico, sin importes (AJ-24) |
| Mis recurrentes | Secciones apiladas; formulario en una columna | Gastos e Ingresos en dos columnas; formulario en dos columnas |
| Botones flotantes | Fijos a la pantalla | Dentro de la tarjeta de la lista |
| Ventanas | Hoja desde abajo | Centradas |
| Formulario de movimiento | Una columna | Dos columnas |
| Mis categorías | Secciones apiladas | Gastos e Ingresos en dos columnas |
| Mi perfil | Una columna | Dos columnas |
| Alta de cuenta | Una columna | Campos de dos en dos |
| Portada | Ilustración arriba, botones apilados; «Instalar la aplicación» debajo, solo en teléfonos y tabletas | Dos columnas; en una tableta en horizontal, «Instalar la aplicación» en la fila de botones si cabe y, si no, debajo sin partir el texto |
| Pie de las pantallas públicas | Texto corto en una línea y los iconos debajo, todo centrado | Texto largo centrado e iconos a la derecha |
| Pasos de instalación | Hoja desde abajo | Diálogo centrado de 480 px |
| Descubre Punto Claro (8.1) | Flecha de volver antes del logotipo; solo el título, centrado; pestañas en cuatro columnas con icono y palabra, sin desplazamiento; texto debajo y teléfono de 260 px; solo «Crear cuenta», a todo el ancho | Columna izquierda con título, entrada, pestañas y acciones, alineados a la izquierda; teléfono de 290 px a la derecha |

### 13.3 Al cruzar los 1024 px

Con una ventana abierta, sigue abierta con lo escrito y cambia de forma (hoja o
centrada). Con «Análisis» elegido en móvil, al pasar a escritorio se ven los
dos. Al volver a móvil se muestra «Movimientos». El gráfico, la temporalidad y
el tipo elegidos en «Análisis» se conservan al cruzar.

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
4. El color de tipo solo en flechas, palabras de tipo, y barras del
   balance; los importes, en `tinta`. Los colores de grupo
   (§3.3), solo en «Análisis por grupo».
5. Un gráfico se viste con estos tokens, no con los valores por defecto de la
   biblioteca, y siempre lleva su leyenda y su tabla oculta (§8.6).
6. Una pantalla nueva con un desplegable o una fecha usa los controles de §8.13,
   nunca los nativos.
7. Toda ventana sigue §8.9 entera: foco, Escape, Atrás, velo que no cierra y
   confirmación de descartar.
8. Comprueba a 360, 1024 y 1280 px, con teclado y con movimiento reducido.
9. Si algo no está aquí, para y pregúntalo (`AGENTS.md`, Principio VIII).

---

## 16. Huecos conocidos

- **Colores de grupo:** la paleta de §3.3 es provisional. Se revisa sobre la
  aplicación con datos reales antes de cerrar la V5 (DP-111).
- **Biblioteca de gráficos:** la elige `research.md` (DP-103). Si no permite
  algún valor de §8.6 (separación entre sectores, etiqueta flotante
  propia, foco con flechas), se ajusta aquí antes de implementar, no en el
  código.
- **Controles propios:** se construyen sobre `@spartan-ng/brain` (D-40). Si
  al implementarlos aparece alguna limitación visual, se ajusta §8.13.
- **Animaciones:** solo se fijan las de §8.7, §8.9, §8.14 y §8.23. Los
  gráficos no se animan al cargar ni al cambiar de temporalidad. Cualquier
  otra, 150-200 ms con `ease-out`, o ninguna.
- **Hover en escritorio:** fijado para botones, opciones y filas de lista
  (fondo `melocoton-suave`); el resto de elementos no lo necesita.
