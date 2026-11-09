---
name: Nordic Warmth Personal Finance
version: 2.2.1
colors:
  surface: '#fdf8f6'
  surface-dim: '#ddd9d7'
  surface-bright: '#fdf8f6'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f7f3f0'
  surface-container: '#f2edeb'
  surface-container-high: '#ece7e5'
  surface-container-highest: '#e6e2df'
  on-surface: '#1c1b1a'
  on-surface-variant: '#58413d'
  inverse-surface: '#31302f'
  inverse-on-surface: '#f4f0ee'
  outline: '#8c716c'
  outline-variant: '#e0bfb9'
  surface-tint: '#ab3423'
  primary: '#a83221'
  on-primary: '#ffffff'
  primary-container: '#c94a36'
  on-primary-container: '#fffbff'
  inverse-primary: '#ffb4a7'
  secondary: '#29695c'
  on-secondary: '#ffffff'
  secondary-container: '#acecdc'
  on-secondary-container: '#2d6d60'
  tertiary: '#655956'
  on-tertiary: '#ffffff'
  tertiary-container: '#7f726e'
  on-tertiary-container: '#fffbff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdad4'
  primary-fixed-dim: '#ffb4a7'
  on-primary-fixed: '#400200'
  on-primary-fixed-variant: '#8a1c0e'
  secondary-fixed: '#afefdf'
  secondary-fixed-dim: '#93d3c3'
  on-secondary-fixed: '#00201a'
  on-secondary-fixed-variant: '#055045'
  tertiary-fixed: '#f0dfda'
  tertiary-fixed-dim: '#d3c3bf'
  on-tertiary-fixed: '#221a17'
  on-tertiary-fixed-variant: '#4f4441'
  background: '#fdf8f6'
  on-background: '#1c1b1a'
  surface-variant: '#e6e2df'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 34px
    fontWeight: '600'
    lineHeight: 42px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 26px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 26px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Inter
    fontSize: 17px
    fontWeight: '600'
    lineHeight: 22px
    letterSpacing: -0.005em
  body-lg:
    fontFamily: Inter
    fontSize: 17px
    fontWeight: '400'
    lineHeight: 24px
    letterSpacing: 0em
  body-md:
    fontFamily: Inter
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 22px
    letterSpacing: 0em
  body-sm:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
    letterSpacing: 0.01em
  numeric-hero:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 38px
    letterSpacing: -0.02em
  numeric-lg:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 26px
    letterSpacing: -0.01em
  numeric-md:
    fontFamily: Inter
    fontSize: 15px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0em
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 18px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.02em
  caption:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
    letterSpacing: 0.03em
rounded:
  DEFAULT: 0.25rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 1rem
  margin: 1.25rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

> **Este fichero es vinculante.** Los valores de aquí son los que se
> implementan. Si una pantalla exportada de Stitch contradice algo de este
> documento, manda este documento.
>
> **Versión 2.2.1.** El §13 pasa a «implementados»: la V3 está construida y
> revisada.
>
> **Versión 2.2.0.** Añade el §13.10: al volver al tipo guardado en la edición
> se recupera la categoría guardada (DP-71).
>
> **Versión 2.1.0.** Añade el §13 con los cambios de la V3, pendientes de
> implementar: denominación de los niveles (Grupo, Categoría, Subcategoría),
> Editar en el menú del movimiento, botón de volver arriba, madre en dos pasos y
> árbol plegable en «Mis categorías». Corrige la contradicción del §12.11 sobre
> el icono de las hijas de una categoría propia.
>
> **Versión 2.0.1.** El primer diálogo de eliminar una categoría con
> movimientos dice que la rama los tiene, sin dar la cifra: el contrato solo
> expone `tieneMovimientosEnRama` (§12.11).
>
> **Versión 2.0.0.** Añade el §12 con los cambios de la V2, pendientes de
> implementar; mientras no se implementen, el código sigue los apartados 1 a 11.
>
> **Versión 1.2.0.** Corregida respecto a la exportación original de Stitch:
> una sola paleta, escala de radios alineada con el código real, estados que
> faltaban, y eliminadas funcionalidades que no existen en este producto. En
> 1.2.0 se fija el orden de botones en los diálogos (§8), tras detectar que la
> pantalla de eliminar cuenta ponía la acción irreversible en primera posición.

---

## 1. Qué es este producto

Aplicación web de control de **gastos personales**, de uso principalmente móvil.
Una persona apunta lo que gasta, lo clasifica y ve cuánto lleva gastado este mes
y este año.

### Qué NO es, y por tanto qué no se diseña

Esta lista existe porque una herramienta generativa tiende a rellenar huecos con
lo que parece razonable en una app financiera. **Nada de esto forma parte del
producto. No se diseña ni se implementa:**

- ❌ Presupuestos, límites de gasto o barras de progreso de presupuesto
- ❌ Metas de ahorro, inversiones o patrimonio
- ❌ **Ingresos.** Todo importe es un gasto y es positivo. No existe el verde de
  entrada de dinero ni el prefijo `+`
- ❌ Selectores segmentados de periodo (Día / Semana / Mes / Año)
- ❌ Gastos recurrentes, suscripciones o alertas de cargo
- ❌ Gráficas de ningún tipo
- ❌ Tarjetas bancarias, saldos o conexión con bancos
- ❌ Notificaciones
- ❌ Barra de pestañas inferior
- ❌ Modo oscuro

Si una pantalla necesita algo de esta lista, el problema está en la pantalla.

---

## 2. Marca y tono

Minimalismo escandinavo contemporáneo aplicado a las finanzas personales
cotidianas. Ni hoja de cálculo clínica ni terminal de trading agresiva: el
lenguaje visual transmite calma, claridad y contención.

- **Claridad serena.** Se reduce la ansiedad asociada al dinero con espacio en
  blanco generoso y un orden de lectura disciplinado.
- **Calidez táctil.** Neutros cálidos de lino, nunca grises fríos ni blancos
  azulados.
- **Pragmatismo humano.** Comunicación directa y contenida en castellano
  auténtico, sin gamificación ni emojis.

El contenido es el protagonista. Las cifras se leen con la misma facilidad que
un recibo bien impreso.

---

## 3. Colores y su intención

Los nombres de token siguen el sistema de Material 3 porque es lo que genera y
consume la herramienta de diseño. **Lo que importa no es el nombre sino el
papel.** Esta tabla es la que debe consultarse al decidir qué color usar:

| Papel | Token | Valor | Contraste |
|---|---|---|---|
| Lienzo de la aplicación | `surface` | `#fdf8f6` | — |
| Superficie de tarjeta | `surface-container-lowest` | `#ffffff` | — |
| Texto principal | `on-surface` | `#1c1b1a` | 16,3:1 AAA |
| **Texto secundario y metadatos** | `tertiary` | `#655956` | 6,4:1 AA |
| Acción primaria, foco, botón flotante | `primary` | `#a83221` | 6,7:1 AA sobre blanco |
| Estado pulsado de la acción primaria | `primary-container` | `#c94a36` | 4,7:1 AA |
| Fondo tintado de énfasis, chip activo | `primary-fixed` | `#ffdad4` | — |
| **Borde de campo de formulario** | `outline` | `#8c716c` | 4,3:1 — ver §9 |
| Divisores y separadores | `surface-container` | `#f2edeb` | decorativo |
| Fondo de icono de categoría | `surface-container` | `#f2edeb` | — |
| Icono de categoría | `tertiary` | `#655956` | 5,8:1 AA |
| **Destructivo: eliminar gasto, eliminar cuenta** | `error` | `#ba1a1a` | 6,5:1 AA |
| Fondo de aviso destructivo | `error-container` | `#ffdad6` | — |
| Texto sobre aviso destructivo | `on-error-container` | `#93000a` | — |
| Apoyo informativo | `secondary` | `#29695c` | 6,4:1 AA |

### Reglas de uso

**`tertiary` es el texto secundario.** No `on-surface-variant`, que queda sin uso
en esta versión.

**`error` es exclusivamente destructivo.** Se usa en el botón de eliminar gasto,
en el de eliminar cuenta y en los avisos de esos diálogos. No se usa para errores
de validación de formulario, que se comunican con texto y el borde de foco.

**No existe color de éxito para importes.** Todos los importes son gastos y van
en `on-surface`. El verde de "entrada de dinero" no tiene sentido aquí.

**El primer elemento de una lista no se destaca.** Todos los elementos reciben el
mismo tratamiento visual. Resaltar el más reciente no responde a ningún requisito
y genera la impresión de un estado seleccionado que no existe.

---

## 4. Tipografía

Inter en todo el producto. Escala completa en el bloque superior.

### Reglas numéricas

- **Todo token numérico lleva `font-variant-numeric: tabular-nums`.** Sin esto,
  los importes de una lista no se alinean y la columna de cifras baila al
  desplazar.
- **Formato de moneda español:** `1.234,56 €`. Punto para millares, coma para
  decimales, espacio irrompible antes del símbolo.
- **Nunca se formatea un importe convirtiéndolo a número.** Llega del API como
  cadena y se formatea como cadena. Es el Principio III de la constitución.

### Jerarquía de cifras

| Uso | Token |
|---|---|
| Indicador del mes en el panel | `display-lg` |
| Importe en detalle de gasto y entrada de importe | `numeric-hero` |
| Importe en elemento de lista | `numeric-md` |
| Indicador del año, secundario | `numeric-md` en `tertiary` |

### Texto

- Microcopia enteramente en castellano.
- **Sin mayúsculas sostenidas.** Las etiquetas pequeñas van en sentence case, no
  en versalitas. La exportación original usaba `ESTE MES` en mayúsculas,
  contradiciendo esta misma regla.
- Sin signos de exclamación.
- Sin texto de relleno. Un subtítulo que no aporta información es ruido.

---

## 5. Disposición y espaciado

Arquitectura mobile-first sobre una retícula base de 4px.

- **Margen de pantalla:** 20px (`margin`) a ambos lados.
- **Ritmo entre secciones:** 32px (`space-xl`).
- **Relleno interior de tarjeta:** 24px (`space-lg`) en tarjetas de indicador,
  16px (`space-md`) en filas de lista.
- **Altura mínima de fila de lista:** 56px.
- **Objetivo táctil mínimo: 44×44px, sin excepciones.** Incluye el menú de
  acciones de cada elemento de lista, que en la exportación original medía 40px.
- **Áreas seguras:** se respetan `env(safe-area-inset-*)` arriba y abajo.

**Mobile-first literal:** las utilidades sin prefijo aplican al móvil, y
`sm:`, `md:` y `lg:` añaden lo que cambia en pantallas mayores. Nunca al revés.

---

## 6. Elevación

La profundidad se consigue con **separación tonal y sombras muy tenues**. Sin
sombras marcadas ni biselados.

| Capa | Tratamiento |
|---|---|
| Lienzo | `surface` `#fdf8f6` |
| Tarjeta elevada | `#ffffff` + `0 2px 8px -2px rgba(28,27,26,.03), 0 1px 2px rgba(28,27,26,.02)` |
| Flotante y modal | `#ffffff` + `0 8px 24px -4px rgba(28,27,26,.06), 0 2px 6px -1px rgba(28,27,26,.03)` |
| Fondo de modal | `rgba(28,27,26,.35)` con desenfoque de 4px |

**Las tarjetas no llevan borde.** La separación la hace la sombra.

> **Limitación conocida.** El blanco de tarjeta sobre el lienzo da **1,05:1** de
> contraste: la separación depende enteramente de la sombra. Con brillo bajo o a
> plena luz, las tarjetas pueden desdibujarse. Es aceptable porque las tarjetas
> son contenedores decorativos, no controles. **No aplicar este criterio a los
> campos de formulario**, que sí necesitan un límite visible — ver §9.

---

## 7. Formas

Escala de radios del código real:

| Elemento | Radio | Token |
|---|---|---|
| Tarjetas, hojas inferiores, diálogos | 12px | `rounded-xl` |
| Botones, campos, selectores | 12px | `rounded-xl` |
| Chips, píldoras, avatares | circular | `rounded-full` |
| Casillas de verificación | 4px | `rounded` |

Trazo de líneas divisorias: 1px uniforme.

> La exportación original declaraba una escala en la que `xl` valía 24px y las
> tarjetas 16px, mientras su propio código usaba 12px. Se adopta **12px**, que es
> lo que se ha visto y aprobado.

---

## 8. Componentes

### Botones

| Variante | Fondo | Texto | Notas |
|---|---|---|---|
| Primario | `primary` | `on-primary` | Alto 48px, radio 12px. Pulsado: `primary-container` |
| Secundario | `surface-container-lowest` | `on-surface` | Sombra tenue, sin borde |
| Texto | transparente | `tertiary` | Activo: `on-surface` |
| Destructivo | `error` | `on-error` | Solo eliminar gasto y eliminar cuenta |

Todos a ancho completo en móvil. Todos con `active:scale-95`.

### Botón de acción flotante

56px de diámetro, circular, `primary` con icono blanco de suma. Fijo abajo a la
derecha, a 20px del borde, por encima de la lista. **Solo existe en el panel
principal** y su única función es añadir un gasto.

### Campos y selectores

- Alto 48px, fondo `surface-container-lowest`, radio 12px, relleno horizontal
  16px.
- **Borde `1px solid outline` (`#8c716c`).** Ver §9: el campo necesita un límite
  visible y la sombra no basta.
- **Foco:** borde `1.5px solid primary`, sin resplandor.
- **Error de validación:** borde `1.5px solid error` y mensaje en `body-sm`
  debajo del campo, en `on-error-container`.
- **Deshabilitado:** opacidad 0,45 y cursor no permitido. **El elemento se
  mantiene visible, nunca se oculta.**
- **Entrada de importe:** tipografía `numeric-hero`, cifras tabulares, símbolo
  `€` como sufijo integrado. Sin selector de moneda.

### Selectores de categoría en cascada

Tres selectores apilados. El segundo está deshabilitado hasta que el primero
tiene valor, y el tercero hasta que lo tiene el segundo. Cambiar un nivel
descarta los inferiores. Los niveles 2 y 3 llevan la etiqueta `opcional`.

**Excepción en la vista de detalle (modo consulta).** No se muestra la etiqueta
`opcional`, porque solo tiene sentido al rellenar. Y solo se muestran los niveles
con dato guardado: el primero siempre, el segundo y el tercero únicamente si el
gasto los tiene. Es la excepción a «el elemento deshabilitado se mantiene visible»,
que sigue valiendo en alta y edición, donde se ven siempre los tres niveles.

### Tarjeta de indicador

Fondo `surface-container-lowest`, radio 12px, relleno 24px, sombra de tarjeta.
Contiene el acumulado del mes en `display-lg` y el del año en una fila
secundaria separada por un divisor de 1px.

### Elemento de lista de gasto

- Alto mínimo 56px, relleno 14px vertical y 16px horizontal.
- **Izquierda:** círculo de 40px con fondo `surface-container` e icono en
  `tertiary`.
- **Centro:** descripción en `body-md` sobre `on-surface`, categoría debajo en
  `body-sm` sobre `tertiary`.
- **Derecha:** importe en `numeric-md`, alineado a la derecha, en `on-surface`.
- **Extremo derecho:** menú de acciones ⋮, **44×44px**, que abre la opción de
  eliminar. Accesible con cursor y con dedo.
- Elementos separados por divisores de 1px en `surface-container`, dentro de una
  tarjeta blanca con esquinas redondeadas.

### Chips y píldoras de filtro

Píldora completa, relleno 8px 16px, alto 36px.

- **Normal:** fondo `surface-container-lowest`, texto `tertiary`, `label-sm`.
- **Seleccionado:** fondo `primary-fixed`, texto `on-primary-fixed-variant`
  (`#8a1c0e`), peso 600.

> El chip seleccionado usa `on-primary-fixed-variant` y no `primary`: el coral
> sobre el fondo tintado da 3,15:1 y no llega al mínimo.

### Diálogo modal

Tarjeta blanca centrada, radio 12px, relleno 24px, sombra de modal, fondo
oscurecido con desenfoque.

- Título en `headline-sm`, cuerpo en `body-md` sobre `tertiary`.
- **Dos botones, siempre en el mismo orden: secundario primero (izquierda o
  arriba), acción después (derecha o abajo).** Esto no es una preferencia
  estética: en un diálogo destructivo, la acción irreversible **nunca** ocupa la
  posición por defecto, que es donde el dedo va solo. El mismo orden se aplica en
  los tres diálogos, sin excepción.
- **El diálogo de eliminar cuenta lleva más peso visual que los demás**: más
  espacio, aviso en `error-container` con texto en `on-error-container`, y campo
  de contraseña obligatorio. Es irreversible y debe notarse.

### Hoja inferior

Para filtros. Radio 12px solo en las esquinas superiores, asa de arrastre
centrada, sombra de modal, fondo oscurecido.

**En pantallas de 768px o más (`md`)** deja de ser una hoja pegada abajo y pasa a
ser un diálogo centrado en la pantalla: radio de 12px en las cuatro esquinas, sin
asa de arrastre (no hay gesto táctil), con el mismo ancho máximo, sombra de modal y
fondo oscurecido. En móvil no cambia.

### Bloque de estado vacío

**Dos estados distintos que no deben confundirse:**

| Estado | Cuándo | Tono |
|---|---|---|
| **Sin gastos** | La persona acaba de registrarse | Bienvenida. Ilustración, mensaje cálido, botón de añadir destacado |
| **Sin coincidencias** | Hay gastos pero el filtro o la búsqueda no devuelve ninguno | Callejón sin salida. Sin ilustración, mensaje breve, botón de texto "Limpiar filtros" |

En el estado **sin gastos**, la búsqueda y los filtros se muestran
**deshabilitados**, no ocultos: con opacidad reducida y sin respuesta al toque.

### Cabecera

**Un solo avatar.** La exportación original tenía dos, uno en la barra fija y
otro en el saludo. Se conserva el del saludo: 44px, circular, fondo
`primary-fixed`, inicial en `primary`. Es el que abre el menú de perfil.

---

## 9. Accesibilidad

**Mínimos obligatorios:**

- Texto normal: 4,5:1. Texto grande y elementos no textuales: 3:1.
- Objetivo táctil: 44×44px.
- Todo control interactivo lleva `aria-label` cuando su contenido es solo un
  icono.
- Todo elemento accionable es un `<button>` real, no un `<div>` con escucha de
  clic.

**Decisión de contraste en campos de formulario.** Un campo cuyo único límite
fuera una línea muy clara sobre el lienzo quedaría en 1,2:1 e incumpliría la
norma de contraste de elementos no textuales. Por eso los campos usan `outline`
`#8c716c`, que da 4,3:1. Es el único sitio donde se aparta del tratamiento sin
borde del resto de superficies, y es deliberado.

**Foco visible siempre.** El borde de foco en `primary` tiene que verse también
al navegar con teclado, no solo al tocar.

---

## 10. Iconografía

**Un solo sistema: SVG en línea, estilo contorno.** Trazo uniforme de 1,75px,
sin relleno, extremos redondeados, retícula de 24×24px.

> La exportación original cargaba la tipografía de iconos de Material **y**
> además usaba SVG en línea. Se elimina la primera: dos familias de iconos en el
> mismo producto se notan, y una fuente externa es una petición de red evitable.

Cada icono de categoría va dentro de un círculo de 40px con fondo
`surface-container`, con el icono en `tertiary`.

### Las once categorías

| Código | Categoría | Icono |
|---|---|---|
| `10000` | Hogar | Casa |
| `20000` | Alimentación | Cesta de la compra |
| `30000` | Transporte | Autobús |
| `40000` | Cuidado personal | Tijeras |
| `50000` | Salud | Corazón con pulso |
| `60000` | Ocio y cultura | Entrada |
| `70000` | Viajes y vacaciones | Avión |
| `80000` | Compras y servicios digitales | Paquete |
| `90000` | Educación y desarrollo | Birrete |
| `100000` | Finanzas y seguros | Edificio con columnas |
| `110000` | Otros | Círculo discontinuo |
| — | **Por defecto** | **Recibo** |

**El icono por defecto no es decorativo.** Cubre el caso de una categoría sin
icono asignado, de modo que la lista nunca se rompe por eso. La constante vive en
el frontend, no en la base de datos.

### Iconos de la V2 · pendientes de implementar

> Decididos el 2026-10-31 (`specs/002-gastos-V2/decisiones-previas.md`,
> CA-V2-01). **Sustituyen a la tabla anterior cuando se implemente la V2**;
> hasta entonces, el código sigue la de la V1. Los códigos son los del catálogo
> de la V2, renumerado. Los iconos marcados como «cambia» o «nuevo» se
> acordaron sobre bocetos originales y su SVG definitivo se pule al
> implementarlos.

En la V2 el icono deja de indexarse por código de categoría: cada categoría de
nivel 1 guarda un `cod_icono` del catálogo `d_icono`, y la constante del
frontend se indexa por ese código (D-23). Las categorías de nivel 2 y 3
muestran el icono de su nivel 1.

**Gastos (14)**

| Código | Categoría | Icono | Estado |
|---|---|---|---|
| `10000` | Hogar | Casa | Se mantiene |
| `20000` | Alimentación | Cesta de la compra | Se mantiene |
| `30000` | Ocio y cultura | Máscaras de teatro | Cambia (antes, Entrada) |
| `40000` | Compras y servicios digitales | Bolsa de compras | Cambia (antes, Paquete) |
| `50000` | Finanzas y seguros | Calculadora | Cambia (antes, Edificio con columnas) |
| `60000` | Transporte | Autobús | Se mantiene |
| `70000` | Cuidado personal | Cabeza de perfil con un corazón dentro, cuello corto | Cambia (antes, Tijeras) |
| `80000` | Salud | Corazón con pulso | Se mantiene |
| `90000` | Educación y desarrollo | Birrete | Se mantiene |
| `100000` | Hijos y familia | Familia: dos adultos y un niño | Nuevo |
| `110000` | Viajes y vacaciones | Avión | Se mantiene |
| `120000` | Mascotas | Huella | Nuevo |
| `130000` | Donaciones y solidaridad | Mano con corazón | Nuevo |
| `140000` | Otros gastos | Círculo discontinuo | Se mantiene |

**Ingresos (9)**

| Código | Categoría | Icono |
|---|---|---|
| `500000` | Trabajo | Maletín |
| `510000` | Actividad profesional | Portátil |
| `520000` | Inversiones y ahorro | Gráfico ascendente |
| `530000` | Inmuebles | Llavero: anilla y dos llaves separadas que cuelgan de ella |
| `540000` | Prestaciones y ayudas | Mano con moneda |
| `550000` | Devoluciones y reembolsos | Flecha de retorno |
| `560000` | Familia, regalos y herencias | Regalo |
| `570000` | Ventas | Etiqueta de precio, sin símbolo de moneda |
| `580000` | Otros ingresos | Círculo discontinuo, el mismo que «Otros gastos» |

El icono por defecto sigue siendo **Recibo** y no forma parte de la lista que
pueden elegir las categorías propias.

**Excepción al trazo uniforme.** La anilla del llavero de Inmuebles va a
**1,1 px**, para que se lea más ligera que las llaves. Es la única excepción a
los 1,75 px de este apartado.

**Iconos con corazón.** Tres categorías llevan corazón: Cuidado personal, Salud
y Donaciones. Se asume conscientemente: en cada una el corazón va acompañado de
un elemento distinto (la cabeza, el pulso, la mano), y es ese elemento el que
las diferencia.

**Etiqueta sin moneda.** La de Ventas no lleva `€`: la aplicación admite varias
monedas y un símbolo fijo sería falso para quien use otra.

**Genéricos (12)**, solo para las categorías propias de nivel 1. Además de
estos, una categoría propia puede elegir cualquiera de los iconos de nivel 1 de
las tablas anteriores (RN-018).

| Icono | Para qué |
|---|---|
| Estrella | Lo favorito, lo importante |
| Bandera | Objetivos, proyectos |
| Marcador | Algo que seguir |
| Cartera | Dinero de bolsillo |
| Hucha | Ahorro con un fin |
| Calendario | Pagos de fecha fija |
| Llave inglesa | Arreglos, bricolaje |
| Hoja | Jardín, plantas |
| Nota musical | Música, instrumentos |
| Balón | Deporte de equipo |
| Taza de café | Caprichos diarios |
| Bombilla | Ideas, proyectos propios |

Se eligieron para no parecerse a ningún icono del sistema. Los códigos de
`d_icono` están en `specs/002-gastos-V2/data-model.md` §4.2.

---

## 11. Correspondencia con el código

- Los tokens de color, tipografía, radio y espaciado se declaran en la
  configuración de Tailwind y **se usan siempre por nombre**. Prohibido un valor
  arbitrario tipo `text-[13.5px]` o `bg-[#a83221]` sin justificación escrita.
- Los componentes de §8 viven en `shared/` y se construyen **antes** que las
  pantallas. Si tres pantallas usan el mismo botón, es un componente, no tres
  bloques de clases repetidas.
- Los diseños exportados en `design/screens/` son **referencia visual**, no
  código fuente. No se copian ni se pegan: se implementan como componentes
  Angular siguiendo `CONVENTIONS.md`.

---

## 12. Cambios de la V2 · pendientes de implementar

> Decididos el 2026-10-31 con la responsable del proyecto, sobre maquetas
> (DP-31 de `specs/002-gastos-V2/decisiones-previas.md`). **Prevalecen sobre
> los apartados 1 a 10 cuando se implemente la V2**; hasta entonces, el código
> sigue lo anterior. Los requisitos citados son los de `specs/002-gastos-V2/spec.md`.

### 12.1 · Qué cambia en «Qué NO es este producto»

**Los ingresos pasan a existir.** Sale de la lista del §1 la línea de ingresos.
Todo lo demás sigue fuera: presupuestos, metas de ahorro, selectores de periodo,
recurrentes, gráficas, conexión con bancos, notificaciones, barra de pestañas y
modo oscuro.

### 12.2 · Color del tipo de movimiento

| Papel | Token | Valor | Contraste |
|---|---|---|---|
| Señal de **ingreso** | `secondary` | `#29695c` | 6,4:1 AA |
| Señal de **gasto** | `primary` | `#a83221` | 6,7:1 AA |

**Reglas:**

- **El color marca el tipo, nunca el importe.** Solo lo llevan las flechas y
  los textos de tipo: la señal de la lista, los chips del filtro, las píldoras
  del botón de alta y las etiquetas de los indicadores. Todos los importes van
  en `on-surface`, también los de los indicadores.
- **El balance no lleva color** (RF-039): `on-surface`, con signo `+` o `−`
  (U+2212), y sin signo si es cero. Un balance negativo no es un error.
- **`error` sigue siendo exclusivamente destructivo.** No se usa para gastos.
- **El color nunca va solo.** Siempre lo acompañan la flecha (↙ hacia dentro
  para ingreso, ↗ hacia fuera para gasto) y, donde hay sitio, la palabra.
- Sustituye a la regla del §3 «No existe color de éxito para importes»: sigue
  sin existir para los importes, pero sí para el tipo.

### 12.3 · Elemento de lista de movimiento

Igual que el elemento de lista del §8, con un cambio en la columna derecha:

- **Importe** en `numeric-md` y `on-surface`, sin signo, igual para gastos e
  ingresos.
- **Debajo del importe**, alineada a la derecha, la señal de tipo: flecha de
  13px y palabra en `caption` (11px, peso 500), las dos del color del tipo:
  **↗ Gasto** en `primary` y **↙ Ingreso** en `secondary` (RF-051).
- Las flechas son SVG del mismo estilo que el resto de iconos (§10).

### 12.4 · Lista agrupada por día

- **Una tarjeta por día** (RF-068). La cabecera va **fuera** de la tarjeta,
  encima: fecha completa en `label-md`, `tertiary`, con el formato
  `24 oct 2026`, a 4px del margen de la tarjeta.
- **Separación:** 8px entre la cabecera y su tarjeta, y 20px entre una tarjeta
  y la cabecera del día siguiente.
- La cabecera es un encabezado real (`<h3>`) (RF-069). Sin totales por día.
- Dentro de cada tarjeta, los movimientos se separan con divisores de 1px en
  `surface-container`, como en el §8.
- Al cargar el bloque siguiente, si su primer día coincide con el último ya
  pintado, sus movimientos se añaden a esa misma tarjeta.

### 12.5 · Tarjeta de indicadores

Sustituye a la «Tarjeta de indicador» del §8. Fondo, radio, relleno y sombra no
cambian.

- **Etiqueta del periodo** arriba, en `body-sm` y `tertiary`: «Octubre».
- **Dos columnas:**
  - **Izquierda**, separada de la derecha por un divisor vertical de 1px en
    `surface-container`: **Ingresos** arriba y **Gastos** debajo. Cada uno con
    su etiqueta en `label-sm` y `tertiary`, precedida de la flecha de su color,
    y la cifra en `numeric-lg` y `on-surface`.
  - **Derecha**, alineada a la derecha: **Balance**, con su etiqueta en
    `label-sm` y la cifra en `display-lg` y `on-surface`. Es la cifra
    protagonista (RF-030, RF-039).
- **Fila del año**, separada por un divisor horizontal de 1px, con la misma
  estructura en pequeño. A la izquierda, «2026» y los ingresos y gastos del año
  en `body-sm` y `tertiary`; a la derecha, el balance del año en `numeric-md` y
  `on-surface` (RF-036).
- Las cifras de ingresos y gastos no llevan signo; solo el balance.

### 12.6 · Filtro de tipo

Tres chips con el estilo del §8, **encima de la lista y fuera de la hoja de
filtros**, porque es el filtro más usado: «Todos», «↙ Ingresos» y «↗ Gastos»
(RF-055). La flecha va en el color del tipo; el chip seleccionado mantiene el
tratamiento del §8. En el estado vacío se muestran deshabilitados, como el resto
de filtros (RF-041).

### 12.7 · Botón de alta con dos opciones

El botón de acción flotante del §8 cambia de función: abre un menú en lugar de
ir directamente al alta (RF-037).

- Al pulsarlo, aparecen **encima de él**, alineadas a la derecha y separadas
  10px, dos píldoras: **↙ Ingreso** arriba y **↗ Gasto** abajo, la más cercana
  al pulgar.
- Cada píldora es un `<button>` real de al menos 44px de alto, con fondo
  `surface-container-lowest`, sombra de flotante, texto `label-md` en
  `on-surface` y flecha del color del tipo.
- Mientras el menú está abierto, el icono del botón pasa de `+` a `×`, y
  pulsarlo lo cierra. También se cierra al tocar fuera o con Escape.
- Sigue existiendo solo en el panel principal.

### 12.8 · Formulario de movimiento

- **El título dice el tipo:** «Nuevo gasto» o «Nuevo ingreso», precedido de su
  flecha de color. En el alta el tipo no se puede cambiar (RF-081).
- **En edición** (RF-098), encima de la descripción aparecen dos chips, «↗
  Gasto» y «↙ Ingreso», para cambiar el tipo. Al cambiarlo, los selectores de
  categoría se vacían y muestran el árbol del otro tipo.
- **Categoría desactivada** (RF-099): en consulta y en edición, mientras no se
  cambie, se muestra con la etiqueta «Desactivada» (§12.10).
- La entrada de importe no cambia: `numeric-hero`, sin signo.

### 12.9 · Menú de acciones del movimiento

Añade **Duplicar** antes de **Eliminar** (RF-060). Si la categoría está
desactivada, «Duplicar» aparece deshabilitado según el §8 y debajo, en
`body-sm` y `tertiary`, el motivo: «Su categoría está desactivada» (RF-143).

### 12.10 · Categoría desactivada

En el detalle, en los filtros y en «Mis categorías»: el nombre en `tertiary` y,
junto a él, una píldora **«Desactivada»** en `caption`, con fondo
`surface-container` y texto `on-tertiary-fixed-variant` (`#4f4441`). Se entiende
sin depender del color.

### 12.11 · Mis categorías

**Pantalla** (RF-150, RF-151), accesible desde el menú de perfil:

- Dos secciones, **↗ Gastos** y **↙ Ingresos**, cada una con su cabecera en
  `label-md`, `tertiary` y la flecha de su color, y una tarjeta con sus
  categorías propias. Una sección sin categorías no se muestra.
- **Cada fila:** el icono que le corresponde (el suyo si es de nivel 1; si no,
  el de su nivel 1), el nombre en `body-md` y el menú de acciones ⋮ de
  44×44px: Renombrar, Mover, Eliminar y, si está desactivada, Reactivar.
- **Una categoría que cuelga de otra del sistema** lleva su ruta encima, en
  `body-sm` y `tertiary`: «Hogar › Vivienda».
- **Las hijas de una categoría propia** van debajo de su madre, sangradas 46px
  y sin icono.
- Al final, el botón primario **«Crear categoría personalizada»**.

**Estado vacío** (RF-152): bloque de bienvenida como el del §8, con un mensaje
que explica para qué sirven las categorías propias y el botón «Crear categoría
personalizada». Sin listas vacías.

**Formulario de alta** (RF-155 a RF-158):

1. **Tipo:** dos chips, «↗ Gasto» y «↙ Ingreso».
2. **Nombre:** campo de texto del §8.
3. **Categoría madre**, con la etiqueta `opcional`. Si no se elige, la
   categoría queda en nivel 1.
4. **Icono**, solo si queda en nivel 1: **rejilla completa** de los 34 iconos,
   en dos grupos con su cabecera, «Del sistema» y «Genéricos». Seis columnas en
   móvil; cada celda es un `<button>` de 44px, radio 12px, fondo
   `surface-container-lowest` e icono en `tertiary`. La seleccionada lleva fondo
   `primary-fixed`, borde de 1,5px en `primary` e icono en
   `on-primary-fixed-variant`. Cada celda tiene `aria-label` con el nombre del
   icono.
5. **Subcategorías:** cada una es un campo con un botón de quitar, sangrado con
   una línea vertical de 2px en `surface-container`. Debajo va el botón de texto
   «+ Añadir subcategoría», y bajo cada subcategoría, si cabe un nivel más,
   «+ Añadir subcategoría a «…»». Solo se ofrecen los niveles que caben
   (RF-157).
6. Botón primario **«Crear»**. Si un nombre falla, el error aparece bajo ese
   campo (RF-158).

**Eliminar una categoría con movimientos, en dos pasos** (RF-165 a RF-169). Se
mantiene la regla del §8 de dos botones por diálogo; el cierre con × de la
cabecera hace de cancelar.

1. **Primer diálogo**, «Eliminar «Tiendas»»: explica que la rama tiene
   movimientos, sin dar la cifra (el contrato solo expone
   `tieneMovimientosEnRama`), y las dos salidas. Botones: **«Desactivar y conservar»**
   (secundario, primero) y **«Pasar a otra categoría»** (primario, después).
2. **Segundo diálogo**, si elige pasar: el selector «Pasar los movimientos a»,
   que solo ofrece categorías válidas, y los botones **«Cancelar»**
   (secundario) y **«Pasar y eliminar»** (destructivo, `error`), que no se
   activa hasta elegir destino.

Una categoría sin movimientos en su rama se elimina con el diálogo de
confirmación normal del §8.

### 12.12 · Estado vacío del panel

El estado «Sin gastos» del §8 pasa a ser **«Sin movimientos»** (RF-040): solo
aparece si no hay ni gastos ni ingresos, y su única acción es el botón de alta
con sus dos opciones. «Sin coincidencias» no cambia y sirve también para el
filtro de tipo (RF-045).

---

## 13. Cambios de la V3 · implementados

> Decididos el 2026-11-05 con la responsable del proyecto (DP-63 a DP-69 de
> `specs/003-gastos-V3/decisiones-previas.md`), más el §13.10 (DP-71), añadido
> el 2026-11-09. **Implementados en la V3** (fases 17 a 19 y sesión de
> menores, cerrada el 2026-11-09) y **prevalecen sobre los apartados 1 a 12**.
> Los requisitos citados son los de `specs/003-gastos-V3/spec.md`, o
> los de la V2 cuando la V3 no los cambia. El §12 ya está implementado: su
> título conserva «pendientes de implementar» solo como registro.

### 13.1 · Denominación de los niveles

Regla general para toda la interfaz (RN-023, RF-182):

| Nivel | Denominación | Género |
|---|---|---|
| 1 | **Grupo** | masculino: «un grupo», «todos los grupos» |
| 2 | **Categoría** | femenino |
| 3 | **Subcategoría** | femenino |

«Categoría» sigue siendo también la palabra genérica para cualquier elemento de
la jerarquía cuando no importa su nivel: «Mis categorías», «Nueva categoría»,
«Crear categoría personalizada», «Renombrar categoría», «Mover categoría»,
«Reactivar categoría», «Eliminar «…»», «Pasar a otra categoría». **Lo que
cambia es todo texto que nombra un nivel concreto**, y cualquier «subcategoría»
usada para decir «lo que cuelga de ella», porque ahora significa nivel 3.

**Textos que cambian.** La columna «Ahora» es el texto actual del código.

*Formulario y detalle de movimiento (selectores en cascada del §8):*

| Sitio | Ahora | Pasa a |
|---|---|---|
| Etiqueta nivel 1 | Categoría | **Grupo** |
| Marcador nivel 1 | Selecciona una categoría | **Selecciona un grupo** |
| Etiqueta nivel 2 | Subcategoría | **Categoría** |
| Marcador nivel 2 | Selecciona una subcategoría (opcional) | **Selecciona una categoría (opcional)** |
| Marcador nivel 2 sin opciones | Sin subcategorías | **Sin categorías** |
| Etiqueta nivel 3 | Detalle | **Subcategoría** |
| Marcador nivel 3 | Selecciona un detalle (opcional) | **Selecciona una subcategoría (opcional)** |
| Marcador nivel 3 sin opciones | Sin más detalle | **Sin subcategorías** |
| Error sin nivel 1 | Debes seleccionar al menos una categoría principal. | **Debes seleccionar al menos un grupo.** |

*Filtros de la lista:*

| Sitio | Ahora | Pasa a |
|---|---|---|
| Etiqueta nivel 1 | Categoría | **Grupo** |
| Marcador nivel 1 | Todas las categorías | **Todos los grupos** |
| Etiqueta nivel 2 | Subcategoría | **Categoría** |
| Marcador nivel 2 sin nivel 1 | Selecciona primero una categoría | **Selecciona primero un grupo** |
| Marcador nivel 2 sin opciones | Sin subcategorías | **Sin categorías** |
| Marcador nivel 2 | Todas las subcategorías | **Todas las categorías** |
| Etiqueta nivel 3 | Detalle | **Subcategoría** |
| Marcador nivel 3 sin nivel 2 | Selecciona primero una subcategoría | **Selecciona primero una categoría** |
| Marcador nivel 3 sin opciones | Sin más detalle | **Sin subcategorías** |
| Marcador nivel 3 | Todo el detalle | **Todas las subcategorías** |

*«Mis categorías»:*

| Sitio | Ahora | Pasa a |
|---|---|---|
| Texto del estado vacío | … Puedes crear categorías principales o añadir subcategorías a las ya existentes. | … **Puedes crear tus propios grupos o añadir categorías y subcategorías dentro de los que ya existen.** |
| Eliminar, sin movimientos | ¿Seguro que quieres eliminar esta categoría y sus subcategorías? … | ¿Seguro que quieres eliminar esta categoría **y todo lo que contiene**? … |
| Eliminar, con movimientos | Esta categoría o sus subcategorías tienen movimientos registrados. … | Esta categoría **o alguna de las que contiene** tiene movimientos registrados. … |
| Mover, texto al dejar el nivel 1 | Al dejar de ser una categoría principal, su icono se descartará… | Al dejar de ser **un grupo**, su icono se descartará… |
| Mover, petición de icono | Elige un icono (obligatorio para nivel 1) | Elige un icono (**obligatorio para un grupo**) |
| Mover, `aria-label` de la rejilla | Seleccionar icono para nivel 1 | Seleccionar icono **del grupo** |

El selector de madre del formulario de alta y del modal «Mover» se rehace
entero (§13.6), y sus textos están allí. La sección de hijas del formulario de
alta, también (§13.7).

**Implementación.** Los nombres de los niveles salen de la constante de
`shared/` (`research.md` D-36). Los textos con frase propia se escriben
completos, como en estas tablas.

### 13.2 · Menú de acciones del movimiento

Sustituye al §12.9. Tres opciones, en este orden (RF-060):

1. **Editar**, con icono de lápiz.
2. **Duplicar**, sin cambios respecto al §12.9, deshabilitado con su motivo si
   la categoría está desactivada.
3. **Eliminar**, en `error`, sin cambios.

«Editar» tiene el mismo aspecto que «Duplicar»: icono de contorno de 18px en
`tertiary` y texto `body-md` en `on-surface`, con al menos 44px de alto.
**Siempre está habilitado**, también con la categoría desactivada (RF-180).

El botón «Editar» de la vista de detalle no cambia de aspecto: solo pasa a
llevar a la ruta de edición.

### 13.3 · Botón de volver arriba

Excepción al §8, que dice que el botón de acción flotante es el único del
panel (RF-177, RF-178).

- **Forma:** circular de **44px**, fondo `surface-container-lowest`, sombra de
  flotante (la de las píldoras del §12.7) y flecha hacia arriba de contorno de
  20px en `primary`.
  Es deliberadamente más discreto que el botón de alta, que sigue siendo la
  acción principal.
- **Posición:** fija, en la misma columna que el botón de alta, centrado sobre
  él y **12px por encima**. Respeta el área segura inferior igual que el de
  alta.
- **Cuándo se ve:** cuando el bloque de título, búsqueda, filtros y chips de
  tipo de la lista sale de la pantalla. Desaparece al volver a verlo.
- **Se oculta mientras el menú de alta está abierto**, porque las píldoras
  «↙ Ingreso» y «↗ Gasto» ocupan ese sitio.
- **Aparición:** fundido de 150ms. Sin animación si la persona ha pedido
  reducir el movimiento, y en ese caso el desplazamiento hacia arriba también
  es instantáneo.
- **Accesibilidad:** `<button>` con `aria-label` «Volver arriba».

### 13.4 · Buscador de la lista

Una sola ×, la de la aplicación (gris, `tertiary`), que ya existe (RF-179). La
que dibuja el navegador en los campos de búsqueda se oculta. El campo sigue
siendo de búsqueda, para que el teclado del móvil muestre la tecla «Buscar».

### 13.5 · Cabecera del formulario «Nueva categoría»

Igual que la de «Mis categorías» (§12.11), en lugar de la blanca con borde
actual:

- fija arriba, de 56px de alto;
- fondo `surface` translúcido con desenfoque y la misma sombra suave;
- flecha de volver a la izquierda y título «Nueva categoría» **centrado**, en
  `headline-sm`.

El contenido empieza por debajo de la cabecera, como en «Mis categorías».

### 13.6 · Elegir la madre en dos pasos

Sustituye al punto 3 del formulario de alta del §12.11 y al selector «Nueva
categoría madre» del modal «Mover» (RF-187, RF-155, RF-161).

**Dos selectores apilados**, con el aspecto de los campos y selectores del §8 y
16px entre ellos:

1. **«Grupo padre»**, con la etiqueta `opcional`. Solo ofrece categorías de
   nivel 1. Primera opción: **«Ninguno (será un grupo)»**.
2. **«Categoría padre»**, con la etiqueta `opcional`. **Aparece al elegir un
   grupo** y desaparece al quitarlo. Solo ofrece las categorías de nivel 2 de
   ese grupo. Primera opción: **«Ninguna (será una categoría de «Grupo»)»**,
   con el nombre del grupo elegido.

**Excepción expresa al §8.** «El elemento deshabilitado se mantiene visible,
nunca se oculta» no se aplica al segundo selector, que no se muestra
deshabilitado: aparece cuando tiene sentido (DP-66). Al aparecer no hay
animación que desplace el resto del formulario de forma brusca: entra en su
sitio sin más.

**Texto de ayuda** bajo los selectores, en `body-sm` y `tertiary`, según lo
elegido:

| Elección | Ayuda |
|---|---|
| Nada | La nueva categoría será un **grupo**. |
| Solo grupo | La nueva categoría será una **categoría** dentro de «Grupo». |
| Grupo y categoría | La nueva categoría será una **subcategoría** dentro de «Grupo › Categoría». |

En el modal «Mover», el mismo texto empieza por «La categoría pasará a ser…».
Sustituye a «Al no elegir madre, se creará en el nivel principal (nivel 1)».

**Si una categoría de nivel 2 no admite hijas**, por ejemplo porque la rama que
se crea o se mueve no cabría, no aparece en el segundo selector. Si un grupo se
queda sin categorías elegibles, el segundo selector aparece igualmente con solo
su primera opción.

### 13.7 · Hijas en el formulario de alta

Sustituye a los textos del punto 5 del formulario de alta del §12.11. La
estructura visual no cambia, pero los textos dicen el nivel que tendrá cada una
según dónde quede la raíz:

| La raíz queda como | Sección | Botón | Marcador del campo | Hijas de cada hija |
|---|---|---|---|---|
| Grupo | **Categorías** | **+ Añadir categoría** | Nombre de la categoría | Botón **+ Añadir subcategoría a «…»**, marcador **Nombre de la subcategoría** |
| Categoría | **Subcategorías** | **+ Añadir subcategoría** | Nombre de la subcategoría | — (no caben) |
| Subcategoría | No hay sección. En su lugar, el aviso: **Una subcategoría no admite más niveles.** | — | — | — |

Los botones de quitar llevan `aria-label` «Quitar categoría» o «Quitar
subcategoría», según el nivel.

### 13.8 · Árbol de «Mis categorías»

Sustituye a los puntos «Cada fila», «Una categoría que cuelga de otra del
sistema» y «Las hijas de una categoría propia» del §12.11 (RF-183 a RF-186).

- **Cada fila:**
  - A la izquierda, el círculo de 40px con el icono **del nivel 1 de su rama**,
    sea del sistema o propio. Lo llevan todas las filas.
  - A continuación, el nombre en `body-md`.
  - Si tiene hijas, un **botón chevron**.
  - A la derecha, el menú ⋮ de 44×44px, sin cambios.
- **La ruta** va encima del nombre, en `body-sm` y `tertiary`, en toda fila de
  nivel 2 o 3: la cadena completa de sus superiores, sean del sistema o
  propios. Por ejemplo, «Ocio y cultura › Aficiones» o «Subs. Developer › IAs».
  Las filas de nivel 1 no llevan ruta.
- **Sin sangrado.** Todas las filas quedan alineadas a la izquierda, sea cual
  sea su nivel. Se retira el sangrado de 46px.
- **Botón chevron:**
  - De 44×44px, justo a la izquierda del menú ⋮, con un chevron de contorno de
    20px en `tertiary`.
  - Apunta hacia abajo con la rama plegada y gira 180° al desplegarla, en
    150ms, sin animación si se ha pedido reducir el movimiento.
  - Lleva `aria-expanded`, y `aria-label` «Mostrar lo que contiene «Nombre»» u
    «Ocultar lo que contiene «Nombre»».
  - Las filas sin hijas no llevan chevron, y su nombre ocupa ese hueco.
- **Desplegar:** las hijas directas aparecen justo debajo de su madre, con el
  mismo aspecto que cualquier otra fila y separadas por el mismo divisor.
  Plegar una fila oculta también todo lo que hubiera desplegado debajo.
- **Estado inicial:** todo plegado. La excepción es la vuelta tras crear o
  mover una categoría, en la que se despliegan sus superiores (RF-184).

### 13.9 · Lista agrupada por día

Sin cambio visual. Se retira `role="feed"` del contenedor (`research.md` D-34),
y cada día sigue siendo una sección con su encabezado (§12.4).

### 13.10 · Cambio de tipo en la edición

Completa el punto «En edición» del §12.8 (RF-098, DP-71). Al pasar al otro tipo,
los selectores de categoría se siguen vaciando y muestran el árbol de ese tipo.
Si, sin guardar, se vuelve al tipo con el que estaba guardado el movimiento, los
selectores vuelven a mostrar **la categoría guardada**, con sus niveles, como al
abrir la edición, y con la etiqueta «Desactivada» si lo está (§12.10). No hay
aviso ni animación: los selectores aparecen rellenos sin más.
