# Diseños de referencia

Pantallas exportadas de Google Stitch. **Material de consulta, no código del
proyecto.**

---

## Qué es esto

Cada fichero de `screens/` es una pantalla completa en HTML con Tailwind desde
CDN, tal como la generó la herramienta de diseño. Sirven para **ver cómo queda
cada pantalla**: qué va arriba, qué va abajo, cómo se agrupan los elementos y qué
aspecto tiene el conjunto.

Ábrelos en el navegador a 390px de ancho. Están pensados para móvil.

## Qué NO es

- **No es código fuente.** No se compila, no se importa, no se despliega.
- **No se copia y pega.** Ver el apartado siguiente.
- **No se edita a mano.** Si el diseño cambia, se regenera y se sustituye el
  fichero entero.
- **No es la autoridad sobre los valores de diseño.** Esa es `DESIGN.md`.

Esta carpeta está excluida de `tsconfig`, de ESLint y de Prettier.

---

## ⚠️ No implementes copiando este HTML

Es tentador y sale mal. Lo que hay aquí es HTML plano: cada pantalla repite el
mismo botón, la misma fila de lista y el mismo campo. Pegarlo en el proyecto
significa:

- Ocho copias del mismo componente, que al tercer cambio ya han divergido
- Marcado sin componentes Angular, sin signals y sin formularios reactivos
- Clases de Tailwind improvisadas en lugar de los tokens de `DESIGN.md`
- Saltarse `CONVENTIONS.md` entero

**La forma correcta:** se construyen primero los componentes base en `shared/`
según el apartado 8 de `DESIGN.md`, y después se componen las pantallas usando
estos ficheros como referencia de **disposición**, no de marcado.

---

## El HTML contiene errores ya corregidos

La exportación es anterior a la revisión del sistema de diseño. **Estas cosas
aparecen en el HTML y NO deben implementarse.** `DESIGN.md` manda siempre.

| En el HTML | Lo correcto, según `DESIGN.md` |
|---|---|
| Menú de acciones ⋮ de 40×40px | **44×44px** mínimo (§5) |
| Dos avatares: uno en la barra fija y otro en el saludo | **Un solo avatar**, el del saludo (§8) |
| Carga la tipografía de iconos de Material además de usar SVG en línea | **Solo SVG en línea.** Un único sistema (§10) |
| El primer gasto de la lista resaltado en coral | **Todos los elementos iguales** (§3) |
| Etiqueta `ESTE MES` en mayúsculas sostenidas | **Sentence case** (§4) |
| Subtítulo de relleno «Gestión financiera serena» | Sin texto de relleno (§4) |
| Campos de formulario sin borde visible | Borde `outline` `#8c716c` (§8, §9) |
| Chip seleccionado con texto en `primary` | Texto en `on-primary-fixed-variant` (§8) |

Si encuentras alguna discrepancia más entre el HTML y `DESIGN.md`, **gana
`DESIGN.md`**. Y conviene anotarla aquí.

---

## Cómo usarlos al implementar

Al abordar una tarea de `tasks.md` que construye una pantalla, adjunta el fichero
correspondiente junto a la tarea. Es mucho más preciso que describir el diseño
con palabras.

Una indicación útil al agente:

> «Este HTML es la referencia visual objetivo. Implementa la pantalla como
> componentes Angular siguiendo `CONVENTIONS.md`, usando los tokens de
> `DESIGN.md` y los componentes de `shared/`. No copies el marcado. Ten en cuenta
> las correcciones listadas en `design/README.md`.»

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
| `08-filtros.html` | Filtros y búsqueda | RF-054 a RF-066 | T088 a T091 |
| `09-perfil.html` | Perfil | RF-100 a RF-106 | T096, T097 |
| `10-dialogos.html` | Diálogos de confirmación | RF-095, RF-110, RF-120 | T079, T098, T099 |

---

## Procedencia

- **Herramienta:** Google Stitch
- **Sistema de diseño:** `DESIGN.md` en la raíz del repositorio, versión 1.1.0
- **Prompts originales:** `specs/001-gastos-v1/prompt-stitch.md`

Si hay que regenerar una pantalla, parte de esos prompts para mantener la
coherencia con el resto.
