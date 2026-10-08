# Diseños de referencia

Pantallas exportadas de Google Stitch. **Material de consulta, no código del
proyecto.**

> ## ⚠️ Lee esto antes de usar cualquier fichero de esta carpeta
>
> Los ficheros `08-*` se regeneraron el 2026-10-07 y **su contenido ya es
> correcto**, pero sus **valores de diseño no**: la paleta está desplazada un
> escalón y la escala de radios está rota, de modo que `rounded-full` significa
> 12px en lugar de círculo. Ver el apartado correspondiente.
>
> **`DESIGN.md` manda siempre.** Ante cualquier discrepancia entre un fichero de
> esta carpeta y `DESIGN.md`, gana `DESIGN.md`, sin excepción.

---

## Qué es esto

Cada fichero de `screens/` es una pantalla completa en HTML con Tailwind desde
CDN, tal como la generó la herramienta de diseño. Sirven para **ver la
composición de cada pantalla**: qué va arriba, qué va abajo y cómo se agrupan
los elementos.

Ábrelos en el navegador a 390px de ancho.

## Qué NO es

- **No es código fuente.** No se compila, no se importa, no se despliega.
- **No se copia y pega.**
- **No se edita a mano.** Si el diseño cambia, se regenera y se sustituye.
- **No es la autoridad sobre los valores de diseño.** Esa es `DESIGN.md`.

Esta carpeta está excluida de `tsconfig`, de ESLint y de Prettier.

---

## Estado de cada fichero

| Fichero | Estado | Uso |
|---|---|---|
| `03-registro.html` | 🟡 Utilizable con correcciones | Composición y valores |
| `04-panel.html` | 🟡 Utilizable con correcciones | Composición y valores |
| `05-panel-vacio.html` | 🟡 Utilizable con correcciones | Composición y valores |
| `06-nuevo-gasto.html` | 🟡 Utilizable con correcciones | Composición y valores. Categorías falsas |
| `07-detalle-gasto.html` | 🔴 **Incompleta** | Falta el modo consulta entero |
| `09-perfil.html` | 🟢 El más fiel al sistema | Composición y valores |
| `10-1-dialogos-change-pass.html` | 🟡 Utilizable con correcciones | Composición y valores |
| `10-2-dialogos-delete-expense.html` | 🟢 El más fiel al sistema | Composición y valores |
| `10-3-dialogos-delete-account.html` | 🟡 Utilizable con correcciones | Composición y valores |
| `08-1-filtros.html` | 🔴 **Solo disposición** | Contenido corregido. Nunca sus tokens |
| `08-2-filtros-search.html` | 🔴 **Solo disposición** | Contenido corregido. Nunca sus tokens |
| `08-3-filtros-search-empty.html` | 🔴 **Solo disposición** | Contenido corregido. Nunca sus tokens |

---

## 🔴 Los ficheros `08-*`: usar solo como croquis

Regenerados el 2026-10-07 con el sistema de diseño importado. **El contenido se
corrigió; los tokens no.** Stitch recalculó el sistema en lugar de aplicar el
importado.

Ya **sí** usan Material 3 como el resto y **sí** traen las once categorías
reales. Pero sus valores siguen sin servir.

### ⚠️ La escala de radios está rota

```
full: 0.75rem      ← debería ser 9999px
```

**`rounded-full` en estos ficheros significa 12px, no círculo.** El botón
flotante, los avatares, el campo de búsqueda y los chips se renderizan cuadrados
con esquinas redondeadas. Si al abrirlos algo parece raro, es esto.

Los tres escalones también están desplazados: `DEFAULT` 0,125rem, `lg` 0,25rem,
`xl` 0,5rem, frente a 0,25 / 0,5 / 0,75 en `DESIGN.md`.

### ⚠️ La paleta está desplazada un escalón

| Token | `DESIGN.md` | Estos ficheros |
|---|---|---|
| `primary` | `#a83221` | **`#871a0c`** |
| `primary-container` | `#c94a36` | **`#a83221`** |
| `tertiary` | `#655956` | **`#4e4340`** |
| `tertiary-container` | `#7f726e` | `#665a57` |

Lo que debería ser `primary` aquí es `primary-container`. Visualmente queda bien
porque los botones usan `bg-primary-container`, pero **escribir `bg-primary` al
implementar daría un ladrillo mucho más oscuro del previsto.**

### Lo que todavía está mal en `08-1`

| Problema | Realidad |
|---|---|
| Icono de notificaciones en el fondo difuminado | No hay notificaciones |
| Importes negativos `-54,20 €`, `-29,50 €` | Todo importe es positivo (RN-009) |
| «34 movimientos registrados» | Métrica inventada |
| «GASTOS ACUMULADOS» en mayúsculas | Sentence case, y son «Este mes» / «Este año» |
| Los selectores 2 y 3 **no están deshabilitados** en cascada | El 2 se habilita con el 1, el 3 con el 2 (§8) |
| Fechas de ejemplo de 2024 | — |
| Bordes de campo con `#eae4dc` a mano: **1,26:1** | `outline` `#8c716c`, que da 4,47:1 (§8, §9) |

### Las subcategorías de `08-1` siguen sin cuadrar

El primer nivel ya es correcto. El segundo y el tercero no:

| En el HTML | En `categorias_gastos.json` |
|---|---|
| «Supermercado y despensa» | «Supermercado» |
| «Restaurantes y cafés» | «Restauración» |
| «Panadería y frescos» | «Panadería» es nivel 3 y cuelga de «Supermercado» |
| «Compra semanal habitual», «Almuerzo de trabajo», «Cena de fin de semana» | Inventados |

**El catálogo real es `categorias_gastos.json`.** Nada más.

### Otros problemas

- **`08-2` tiene clases rotas**: `text-text-label-md`, `text-text-headline-sm`,
  `text-text-numeric-md`. Doble prefijo `text-`, así que esas clases no existen y
  la tipografía **no se aplica** en ese fichero.
- **`08-2` usa `font-headline-sm`** (17px semibold) para la descripción del
  gasto. Debe ser `body-md` (15px), como en `04-panel`.
- **`08-2` y `08-3` no tienen el menú ⋮** en las filas de resultado. RF-060 lo
  exige en todo elemento de lista.
- **`08-3`** usa `outline` `#8c716c` como color de texto de párrafo: da
  **4,25:1** y no llega al 4,5:1 mínimo. `outline` es color de borde, no de texto.
- **Los tres** siguen cargando la tipografía de iconos de Material.

### Qué sí se puede aprovechar

La **disposición**, que ahora es buena:

- `08-1`: hoja inferior con asa, cabecera con «Limpiar», fechas en dos columnas,
  tres selectores en cascada y pie con «Aplicar filtros».
- `08-2`: búsqueda activa con resultados, con el contador «2 coincidencias para
  "cafe"».
- `08-3`: búsqueda sin coincidencias, con icono de lupa, mensaje breve y
  «Limpiar filtros». Claramente distinto del estado vacío de `05`, que es lo que
  exige RF-043.

**`08-2` y `08-3` no son duplicados:** son dos estados distintos de la misma
pantalla y los dos hacen falta.

### Por qué no se regeneran otra vez

Se hizo una segunda vuelta con el `DESIGN.md` importado y el sistema volvió a
recalcularse. Una tercera tiene bastantes posibilidades de devolver un sistema
distinto otra vez. El contenido —que era el problema real— ya está corregido, y
los valores salen de `DESIGN.md`, no de aquí.

## 🟡 Correcciones aplicables a todos los ficheros

Aparecen en el HTML y **no deben implementarse**.

| En el HTML | Lo correcto según `DESIGN.md` |
|---|---|
| Carga la tipografía de iconos de Material además de SVG en línea | **Solo SVG en línea.** Un único sistema (§10) |
| Texto secundario con `on-surface-variant` (`05`, `10-2`, `10-3`) | **`tertiary` `#655956`** (§3). `04-panel` sí lo hace bien |
| Etiqueta `ESTE MES` en mayúsculas sostenidas | **Sentence case** (§4) |
| Subtítulo de relleno «Gestión financiera serena» | Sin texto de relleno (§4) |
| Campos de formulario sin borde visible | Borde `outline` `#8c716c` (§8, §9) |
| Dos avatares: barra fija y saludo | **Un solo avatar**, el del saludo (§8) |
| Menú ⋮ de 40×40px (`04-panel`) | **44×44px** (§5) |
| Primer gasto de la lista resaltado en coral (`04-panel`) | Todos los elementos iguales (§3) |

---

## 🟡 Correcciones por fichero

### `03-registro.html`

**Sistema de diseño correcto.** De los mejores en contenido: los siete campos de
RF-010 y RF-011 en orden, Apellidos y Sexo marcados `opcional`, el texto de ayuda
de la contraseña coincide exactamente con RN-001, el aviso «No podrás cambiarla
más adelante» bajo Moneda (RN-007) y el enlace a login.

| Problema | Corrección |
|---|---|
| **La cabecera dice «Sign In»** | En inglés, y es el nombre de otra pantalla. Es «Crear cuenta» |
| **Avatar de perfil en una pantalla sin sesión** | No hay usuario todavía. Fuera |
| Opciones de sexo «Femenino», «Masculino», «No binario» | El catálogo es Mujer, Hombre, Otro (`data-model.md` §4.3) |
| «Prefiero no indicarlo» con valor `no_answer` | Debe ser `<option value="">` y guardar **`NULL`**. No existe código para la no respuesta (§4.3) |
| Campos **sin borde**, solo sombra: 1,05:1 contra el fondo | Borde `outline` `#8c716c`, que da 4,47:1 (§8, §9) |
| «CUENTAS CLARAS» en mayúsculas con punto pulsante | Sentence case, sin decoración (§4) |
| Tarjeta inventada «Espacio financiero personal» con icono `spa` | Texto de relleno (§4) |
| Subtítulo «Toma el control sereno e intuitivo…» | Texto de relleno (§4) |
| La flecha de volver es un `<a href="#">` | Debe ser `<button>` (§9) |
| Carga la tipografía de Material cuatro veces | Solo SVG en línea (§10) |

Los catálogos de país y moneda están recortados (9 y 6 entradas). Irrelevante en
una maqueta: en la aplicación vienen del API.

### `06-nuevo-gasto.html`

**Sistema de diseño correcto.** Lo que falla es el contenido.

Bien resuelto: no hay selector de moneda (el `€` es fijo), el importe es el
protagonista en `numeric-hero`, y los tres niveles están con el 2 y el 3
marcados como `opcional`.

| Problema | Corrección |
|---|---|
| **Categorías inventadas en los tres niveles.** Solo «Alimentación» es real; lista 6 de 11 | Las once de `categorias_gastos.json`, y los niveles 2 y 3 del catálogo real |
| **La cascada no funciona:** los tres selectores activos a la vez | El 2 deshabilitado hasta que el 1 tenga valor; el 3 hasta el 2 (RF-072) |
| **La fecha permite el futuro:** `type="date"` sin atributo `max` | Máximo el día actual (RF-077) |
| Fecha de ejemplo de 2024 | — |
| Avatar de perfil en la cabecera de una pantalla modal de alta | No va ahí |
| Etiqueta «Requerido» en Descripción | Se marca lo **opcional**, no lo requerido (§8) |
| Campos con `rounded-lg` (8px) y sin borde | `rounded-xl` (12px) y borde `outline` (§7, §8) |
| «IMPORTE DEL GASTO» en mayúsculas | Sentence case (§4) |
| Botón con `headline-sm` | `label-md` (§8) |

### `07-detalle-gasto.html`

🔴 **Falta la mitad de la pantalla.** No es un problema de estilo.

| Problema | Requisito |
|---|---|
| **No existe el modo consulta.** Llega titulada «Editar Gasto» con todos los campos ya editables | RF-090: el detalle se muestra primero bloqueado, y RF-091: un botón «Editar» lo desbloquea |
| **No hay botón de eliminar gasto** | RF-094 lo exige en esta vista |
| **El nivel 3 es un campo de texto libre** («Añade un matiz adicional…») | Es una categoría de catálogo. Texto libre rompe la jerarquía y el filtrado por nivel 3 |
| El nivel 2 son chips; en `06` y `08-1` es un selector | Un solo mecanismo en las tres pantallas |
| Banner inventado «Modo edición activo» con punto pulsante | No está en la especificación |
| **«ID #EXP-8942» expuesto al usuario** | El identificador interno no se muestra |
| «Pulsa para cambiar la cifra», «Clasificación · 3 niveles» | Texto de relleno (§4) |
| «Fecha de pago» | Es «Fecha» |
| Subcategorías «Restaurantes», «Cafetería» | «Restauración» es nivel 2; «Restaurantes» y «Cafeterías» son nivel 3 |
| «IMPORTE TOTAL» en mayúsculas | Sentence case (§4) |

**Hay que regenerar esta pantalla en sus dos estados**, o implementar el modo
consulta sin referencia visual.

### `09-perfil.html`

🟢 **El mejor de todos.** Seis filas de datos en orden, correo y moneda con
candado y etiqueta «No editable», «Miembro desde», tres acciones con chevron, y
«Eliminar mi cuenta» separada con color destructivo.

| Problema | Corrección |
|---|---|
| **Falta la fila «Sexo»** | RF-100 la incluye |
| Subtítulo inventado «Gestión mindful activa» | Texto de relleno (§4) |
| Insignia `verified_user` en el avatar | No existe verificación de cuenta |
| Filas de acción con `headline-sm` | `body-md` (§4) |

### `05-panel-vacio.html`

| Problema | Corrección |
|---|---|
| Botones de búsqueda y filtro a 36×36px (`w-9 h-9`) | **44×44px**, aunque estén deshabilitados (§5) |
| `opacity-30` en los controles deshabilitados | **0,45** (§8). Al 30% parecen rotos, no deshabilitados |
| El avatar es un `<div>`, no un `<button>` | Debe ser `<button>`: es el acceso al perfil y tiene que llegarse con teclado (§9) |
| Avatar de 40×40px | **44×44px** (§5) |
| Píldora inventada «Tu espacio está listo y despejado» con icono `spa` | Texto de relleno. Fuera (§4) |

El resto está bien: ilustración propia, mensaje de bienvenida correcto, botón de
añadir como única acción activa, y el `pointer-events-none` más `tabindex="-1"`
es la forma correcta de deshabilitar.

### `10-1-dialogos-change-pass.html`

| Problema | Corrección |
|---|---|
| **Campo invisible:** relleno `#f7f3f0` sobre tarjeta blanca = **1,10:1** | Borde `outline` `#8c716c` (§8, §9) |
| «Guardar» usa `headline-sm` (17px) y «Cancelar» `label-md` (14px) | Misma tipografía en ambos botones (§8) |

Lo demás es correcto: aviso de cierre de sesión en todos los dispositivos, texto
de ayuda con los requisitos de contraseña, y mostrar/ocultar bien resuelto.

### `10-2-dialogos-delete-expense.html`

**El más fiel al sistema.** Solo el cambio de `on-surface-variant` a `tertiary`.

Orden de botones correcto —Cancelar izquierda, Eliminar derecha—, el aviso cita
la descripción y el importe del gasto, y el color destructivo está bien aplicado.
**Este es el patrón a replicar en los demás diálogos.**

### `10-3-dialogos-delete-account.html`

| Problema | Corrección |
|---|---|
| **El botón destructivo va arriba, en posición primaria** | Cancelar primero. La acción irreversible nunca ocupa la posición por defecto |
| Orden de botones distinto al de `10-2` | Mismo patrón en todos los diálogos (§8) |
| **Campo de contraseña blanco sobre tarjeta blanca = 1,00:1** | Borde `outline` `#8c716c`. Es el campo más crítico de la aplicación |

El resto está bien: el peso visual sí es mayor que el de `10-2` —icono de aviso
más grande, bloque de advertencia en `error-container`, más relleno—, que es
justo lo que pide `DESIGN.md`.

---

## ⚠️ No implementes copiando este HTML

Es tentador y sale mal. Lo que hay aquí es HTML plano: cada pantalla repite el
mismo botón, la misma fila de lista y el mismo campo. Pegarlo significa:

- Ocho copias del mismo componente, que al tercer cambio ya han divergido
- Marcado sin componentes Angular, sin signals y sin formularios reactivos
- Clases de Tailwind improvisadas en lugar de los tokens de `DESIGN.md`
- Cuatro paletas distintas conviviendo en la misma aplicación

**La forma correcta:** se construyen primero los componentes base en `shared/`
según §8 de `DESIGN.md`, y después se componen las pantallas usando estos
ficheros como referencia de **disposición**, no de marcado.

---

## Cómo usarlos al implementar

Al abordar una tarea de `tasks.md` que construye una pantalla, adjunta el
fichero correspondiente. Indicación recomendada al agente:

> «Este HTML es la referencia de **disposición**. Implementa la pantalla como
> componentes Angular siguiendo `CONVENTIONS.md`, usando exclusivamente los
> tokens de `DESIGN.md` y los componentes de `shared/`. No copies el marcado ni
> los colores del fichero. Aplica las correcciones listadas en
> `design/README.md` para esta pantalla.»

Para los ficheros `08-*`, añade:

> «Este fichero usa una paleta y unos nombres de token que **no son los del
> proyecto**, y contiene funcionalidades que no existen. Usa únicamente su
> estructura de disposición. Los colores salen de `DESIGN.md` y las categorías
> de `categorias_gastos.json`.»

---

## Índice de pantallas

| Fichero | Pantalla | Requisitos | Tareas |
|---|---|---|---|
| `01-landing.html` | Presentación | RF-001 a RF-003 | T059 |
| `02-login.html` | Iniciar sesión | RF-020, RF-021 | T059 |
| `03-registro.html` | Crear cuenta | RF-010 a RF-017 | T059 |
| `04-panel.html` | Panel principal | RF-030 a RF-035, RF-050 a RF-053 | T070, T071 |
| `05-panel-vacio.html` | Panel sin gastos | RF-040 a RF-043 | T072 |
| `06-nuevo-gasto.html` | Nuevo gasto | RF-070 a RF-080 | T073 a T075 |
| `07-detalle-gasto.html` | Detalle y edición | RF-090 a RF-096 | T080, T081 |
| `08-1-filtros.html` | Hoja de filtros | RF-055, RF-063 | T088 |
| `08-2-filtros-search.html` | Búsqueda con resultados | RF-054 | T089 |
| `08-3-filtros-search-empty.html` | Búsqueda sin coincidencias | RF-059, RF-043 | T091 |
| `09-perfil.html` | Perfil | RF-100 a RF-106 | T096, T097 |
| `10-1-dialogos-change-pass.html` | Cambio de contraseña | RF-110 a RF-114 | T098 |
| `10-2-dialogos-delete-expense.html` | Eliminar gasto | RF-095 | T079, T082 |
| `10-3-dialogos-delete-account.html` | Eliminar cuenta | RF-120, RF-121 | T099 |

---

## Pendiente

- ~~Regenerar los `08-*`~~ **Hecho el 2026-10-07.** Contenido corregido; los
  tokens no se importaron y no se intentará una tercera vuelta.
- ~~Elegir entre `08-2` y `08-3`~~ **No procede:** son dos estados distintos
  (con resultados y sin coincidencias) y los dos hacen falta.
- **Regenerar `07-detalle-gasto` en sus dos estados**: modo consulta con los
  campos bloqueados y botón «Editar», y modo edición. Ahora solo existe el
  segundo. Alternativamente, implementar el modo consulta sin referencia visual:
  es el mismo formulario con los campos bloqueados.
- ~~Decidir si «No binario» entra en el catálogo de sexo~~ **Resuelto el
  2026-10-08:** se mantienen tres valores (Mujer, Hombre, Otro). Ampliarlo queda
  para una versión posterior.
- Revisar `01-landing` y `02-login`, aún sin revisar en detalle. Son las más
  simples; las correcciones generales de arriba les aplican igualmente.

## Lección aprendida

Los ficheros `06`, `07` y `09` llevan el sistema de diseño **correcto** y aun así
inventan categorías. **`DESIGN.md` gobierna colores y formas, no contenido.**

Al regenerar cualquier pantalla con selectores de categoría, hay que pegar la
lista real de `categorias_gastos.json` **en el prompt de esa pantalla**, no
confiar en que el sistema de diseño la imponga.

---

## Procedencia

- **Herramienta:** Google Stitch
- **Sistema de diseño:** `DESIGN.md` en la raíz, versión 1.1.0
- **Catálogo de categorías:** `categorias_gastos.json` en la raíz
- **Prompts originales:** `specs/001-gastos-v1/prompt-stitch.md`
