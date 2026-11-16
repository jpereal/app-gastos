# Prompts de trabajo V4 · Constructor

> **Anexo de apoyo al desarrollo · no vinculante.** Es una guía visual para
> que la persona responsable vea, sesión a sesión, qué se va a hacer durante el
> desarrollo de la V4. No da instrucciones a ningún agente y no prevalece sobre
> nada: lo que hace el constructor lo deciden las skills de `.agents/skills/` y
> cómo funciona el flujo lo explica `flujo-desarrollo/README.md`. Si este
> fichero no coincide con ellos, mandan ellos. **Se puede borrar sin problema al
> cerrar la V4.**

Ayuda de trabajo para la persona que lleva el proyecto. **No son instrucciones
para ningún agente**: son los mensajes con los que abrir cada sesión del agente
que construye.

> **El ciclo normal es automático.** En Antigravity basta con
> `/construir-sesion` y el número de sesión: la skill hace las tareas, lanza al
> revisor, corrige y verifica. Si necesitas corregir un informe concreto, usa
> `/corregir-informe`. Los prompts de este documento quedan como alternativa
> manual.

| | Herramienta | Lee | Escribe código |
|---|---|---|---|
| **Constructor** | Antigravity | `AGENTS.md` | Sí |
| Revisor | Claude Code | `REVIEW.md` | No · ver `PROMPTS-V4-revisor.md` |

**Qué cambia respecto a la V3:**

- **La V4 es un rediseño de la interfaz y solo toca el frontend.** Ni backend,
  ni base de datos, ni contrato, ni `packages/shared`. Si el agente propone
  tocar la API, algo va mal.
- La documentación de la V4 solo recoge lo que cambia (DP-70) y se apoya en la
  V3 y la V2. **Excepción: `DESIGN.md` 3.0.0 se reescribió entero** y es la
  referencia de todo lo visual, textos incluidos (§11).
- Las tareas van de **T226 a T269** y las fases de la **20 a la 26**.
- **Hay dependencias nuevas, ya aprobadas**: Tailwind 4, `@spartan-ng/brain`,
  `@angular/cdk`, `clsx` y `tw-animate-css`, con versión exacta (`plan.md` §1).
  Cualquier otra, se para y se propone.
- **Los tokens antiguos conviven con los nuevos hasta T261.** Lo que se toca, se
  pasa a los nuevos; nunca se añade un uso de un token antiguo.
- Las maquetas de `specs/004-gastos-V4/maquetas/` son **referencia**: si
  discrepan de `DESIGN.md`, manda `DESIGN.md`.
- Cada pantalla se comprueba a **360, 1024 y 1280 px** (constitución 1.2.0).

---

## Reparto en sesiones

Una sesión por fase, con contexto limpio.

| Sesión | Tareas | Qué queda hecho | Parada de revisión |
|---|---|---|---|
| 1 | T226–T233 | Fase 20: Tailwind 4, dependencias, tokens, fuente, iconos y marca en el documento | **Al cerrar T226** · cierre de fase 20 |
| 2 | T234–T241 | Fase 21: componentes compartidos, `Selector`, `CampoFecha` y `Ventana` | **Al cerrar T239** · cierre de fase 21 |
| 3 | T242–T245 | Fase 22: ventanas sobre la pantalla principal y confirmación de descartar | **Al cerrar T243** · cierre de fase 22 |
| 4 | T246–T253 | Fase 23: pantalla principal en las dos vistas | **Al cerrar T249** · cierre de fase 23 |
| 5 | T254–T258 | Fase 24: formulario de movimiento, «Mis categorías» y Mi perfil | Cierre de fase 24 |
| 6 | T259–T262 | Fase 25: páginas públicas y retirada del diseño anterior | Cierre de fase 25 |
| 7 | T263–T269 | Fase 26: aceptación, 360/1024/1280 px, auditoría, constitución e inventario | Cierre de fase 26 |
| 8 | Registro de menores | Los hallazgos menores de toda la V4, corregidos | Verificación de menores |

**Una parada de revisión significa que el constructor se detiene** al hacer el
commit de esa tarea, se abre la revisión de punto de control y no se sigue hasta
corregir lo que salga.

---

## Plantilla general

Para el primer mensaje de la V4:

```
Buenas. Vas a ser mi desarrollador para la versión 4 de una aplicación de
control de gastos que ya tiene la V3 terminada. La V4 es un rediseño de la
interfaz: solo se toca el frontend.

Lee AGENTS.md entero, luego specs/constitution.md y la sección de
specs/004-gastos-V4/tasks.md correspondiente a las tareas de abajo.

Ojo: los documentos de la V4 solo recogen lo que cambia respecto a la V3 y la
V2, salvo DESIGN.md, que está completo. Si algo no aparece en
specs/004-gastos-V4/, búscalo en specs/003-gastos-V3/ y en specs/002-gastos-V2/
antes de suponer nada.

Vamos a trabajar las tareas por rangos.

Para cada una, en este orden:
1. Dime qué vas a hacer, en una frase.
2. Lee los requisitos que la tarea referencia (spec.md de la V4, luego V3 y V2)
   y, si es visual, su apartado de DESIGN.md.
3. Impleméntala. Solo eso: nada que no esté en el requisito o en DESIGN.md.
4. Comprueba su criterio de terminación (la línea que empieza por ✓) y
   dime si se cumple o no.
5. Haz el commit con el identificador delante.

No pases a la siguiente tarea hasta cerrar la anterior.

Si algo no está especificado, PÁRATE y dímelo. No lo decidas por tu cuenta.

Cuando hayas leído la documentación indicada y entendido cómo debes trabajar,
avísame para que te dé el OK y empecemos.
```

Para cada sesión siguiente, si no hay un prompt específico abajo:

```
Lee AGENTS.md entero, luego specs/constitution.md y la sección de
specs/004-gastos-V4/tasks.md correspondiente a las tareas de abajo.

Trabajamos las tareas [RANGO].

Para cada una, en este orden:
1. Dime qué vas a hacer, en una frase.
2. Lee los requisitos que la tarea referencia (spec.md de la V4, luego V3 y V2)
   y, si es visual, su apartado de DESIGN.md.
3. Impleméntala. Solo eso.
4. Comprueba su criterio de terminación y dime si se cumple o no.
5. Haz el commit con el identificador delante.

No pases a la siguiente tarea hasta cerrar la anterior.

Si algo no está especificado, PÁRATE y dímelo. No lo decidas por tu cuenta.

Cuando termines cada tarea y hagas su commit, explícame qué has hecho y por
qué. Es solo informativo: déjame el mensaje y sigue con la siguiente tarea.
```

---

## Sesión 1 · Fase 20, base (T226–T233)

```
Lee AGENTS.md, specs/constitution.md, la Fase 20 de specs/004-gastos-V4/tasks.md,
los apartados 1, 2.1 y 4.1 de specs/004-gastos-V4/plan.md y las decisiones D-37
a D-40 y D-43 de specs/004-gastos-V4/research.md.

Tareas T226 a T233.

Cosas críticas en esta fase:
- T226 cambia SOLO la versión de Tailwind, con @config apuntando a la
  configuración de siempre. No toques ninguna clase ni ninguna plantilla.
  Antes de empezar, anota cuántas pruebas tiene la web: al terminar tienen que
  ser las mismas y pasar todas.
- Instala con pnpm --filter web add y con versión EXACTA: tailwindcss y
  @tailwindcss/postcss 4.3.5, @spartan-ng/brain 1.9.0, @angular/cdk 21.2.14,
  clsx y tw-animate-css. Ninguna otra dependencia.
- En T228 los tokens nuevos conviven con los antiguos. No migres ninguna
  pantalla todavía. Anota el total de usos de tokens antiguos que da el script.
- En T229, nada de Google Fonts: la fuente va en public/fuentes/ con su
  licencia.
- En T230, los codIcono NO cambian: solo los dibujos.
- En T231, ningún manifiesto: solo favicon, apple-touch-icon y theme-color.

Para y avísame al hacer el commit de T226: es un punto de control y el revisor
tiene que verla antes de seguir.

Una tarea cada vez, con su commit.

Cuando termines cada tarea y hagas su commit, explícame qué has hecho y por
qué. Es solo informativo: déjame el mensaje y sigue con la siguiente tarea.
```

**Al terminar, comprueba tú:**
- Que la aplicación se ve igual que antes tras T226
- Que en el navegador ya no hay peticiones a Google Fonts y la pestaña dice
  «Punto Claro»
- Que `apps/web/package.json` tiene las versiones exactas, sin `^`

---

## Sesión 2 · Fase 21, componentes compartidos (T234–T241)

```
Lee AGENTS.md, specs/constitution.md, la Fase 21 de specs/004-gastos-V4/tasks.md,
el apartado 8 de DESIGN.md, el 2.2 y el 4.4 de specs/004-gastos-V4/plan.md y las
decisiones D-40 y D-41 de specs/004-gastos-V4/research.md.

Tareas T234 a T241.

Cosas críticas en esta fase:
- Cada componente sigue su apartado de DESIGN.md §8 al pie de la letra, con los
  tokens nuevos y sin valores arbitrarios.
- Selector y CampoFecha se construyen sobre @spartan-ng/brain, sin su capa de
  estilos (helm) ni su CLI.
- CampoFecha recibe y emite 'YYYY-MM-DD'. NUNCA uses toISOString() ni
  new Date('YYYY-MM-DD'): los dos pasan por UTC y pueden cambiar el día.
  Pruébalo en límites de mes y de año.
- Ventana: el velo NO cierra. Solo cerrar, Escape y Atrás.
- Las pantallas existentes que ya usan Botón, FormField o el diálogo tienen que
  seguir funcionando.

Para y avísame al hacer el commit de T239: es un punto de control.

Una tarea cada vez, con su commit.
```

**Al terminar, comprueba tú:**
- Que puedes manejar el desplegable y el calendario solo con el teclado
- Que el calendario empieza en lunes y no deja elegir días futuros

---

## Sesión 3 · Fase 22, navegación (T242–T245)

```
Lee AGENTS.md, specs/constitution.md, la Fase 22 de specs/004-gastos-V4/tasks.md,
los apartados 2.3 y 4.3 de specs/004-gastos-V4/plan.md, las decisiones D-35,
D-41 y D-42 de los research.md de la V3 y la V4, y RF-193 a RF-198 y RN-024 de
specs/004-gastos-V4/spec.md.

Tareas T242 a T245.

Cosas críticas en esta fase:
- Las direcciones NO cambian. Compara con el árbol de plan.md §2.3.
- La pantalla principal no se destruye al abrir o cerrar una ventana: tiene que
  haber una prueba que lo demuestre.
- El guardián de descarte es el ÚNICO sitio que pregunta. Ninguna pantalla
  escucha Escape ni pregunta por su cuenta.
- canceledNavigationResolution: 'computed', para que Atrás con «Seguir
  editando» deje la dirección como estaba.
- La navegación tras guardar y la que va a la autenticación no preguntan.
- T244: una prueba por cada vía de salida en cada ventana con formulario.

Para y avísame al hacer el commit de T243: es un punto de control.

Una tarea cada vez, con su commit.
```

**Al terminar, comprueba tú:**
- Que `/movimientos/nuevo`, `/perfil` y `/categorias/nueva` abiertos
  directamente muestran la pantalla principal con la ventana encima
- Que con algo escrito, Atrás pregunta y «Seguir editando» no pierde nada
- Que al cerrar una ventana sin guardar la lista sigue donde la dejaste

---

## Sesión 4 · Fase 23, pantalla principal (T246–T253)

```
Lee AGENTS.md, specs/constitution.md, la Fase 23 de specs/004-gastos-V4/tasks.md,
los apartados 8.1 a 8.7, 8.19 y 9.1 de DESIGN.md, el 4.5 de
specs/004-gastos-V4/plan.md y RF-030, RF-036, RF-177, RF-178 y RF-189 a RF-192
de specs/004-gastos-V4/spec.md.

Tareas T246 a T253.

Cosas críticas en esta fase:
- Los importes van en tinta. El color de tipo solo en flechas y palabras.
- «Grupos con más gasto» es FIJO: ni lo calcules ni lo pidas a la API. Solo en
  escritorio.
- Lo que cambia de colocación va con lg:; lo que cambia de conducta (foco,
  qué se desplaza), con esEscritorio.
- En escritorio la página no se desplaza; la lista sí, dentro de su tarjeta.
- Volver arriba no toca el almacén ni lanza peticiones.
- Los filtros, sin ningún control nativo.
- Comprueba cada tarea a 360, 1024 y 1280 px.

Para y avísame al hacer el commit de T249: es un punto de control.

Una tarea cada vez, con su commit.
```

**Al terminar, comprueba tú:**
- La pantalla principal a 360, 1024 y 1280 px
- Que en móvil cambias entre Movimientos y Análisis, y en escritorio ves los dos

---

## Sesión 5 · Fase 24, ventanas (T254–T258)

```
Lee AGENTS.md, specs/constitution.md, la Fase 24 de specs/004-gastos-V4/tasks.md
y los apartados 8.12 a 8.14 y 9.2 a 9.4 de DESIGN.md.

Tareas T254 a T258.

Cosas críticas en esta fase:
- En el alta de un movimiento el tipo NO se puede cambiar (RF-081). Las
  maquetas tuvieron un selector de tipo en el alta: era un error, no lo copies.
- Los textos de los niveles, de la madre en dos pasos y de las hijas son los de
  DESIGN.md §11.1.
- Los diálogos de cambiar contraseña y dar de baja no preguntan al cerrar.
- Ningún control nativo.

Una tarea cada vez, con su commit.
```

**Al terminar, comprueba tú:**
- Un alta, una edición con cambio de tipo y un alta de categoría con hijas
- Mi perfil en móvil y en escritorio

---

## Sesión 6 · Fase 25, páginas públicas y retirada (T259–T262)

```
Lee AGENTS.md, specs/constitution.md, la Fase 25 de specs/004-gastos-V4/tasks.md,
los apartados 9.5 y 9.6 de DESIGN.md y D-39 de specs/004-gastos-V4/research.md.

Tareas T259 a T262.

Cosas críticas en esta fase:
- Portada, inicio de sesión y registro: mismos textos y campos de siempre.
- T261 solo se cierra con el script de tokens en modo estricto pasando, sin
  tailwind.config.js ni @config, sin «Cuentas claras» y sin controles nativos.
- T262: reconstruye la imagen de la web y comprueba que sirve la fuente y los
  iconos.

Una tarea cada vez, con su commit.
```

**Al terminar, comprueba tú:**
- Que `tailwind.config.js` ya no existe y la aplicación se ve igual
- La composición completa con `--build`

---

## Sesión 7 · Fase 26, cierre (T263–T269)

```
Lee AGENTS.md, specs/constitution.md, la Fase 26 de specs/004-gastos-V4/tasks.md
y los apartados 7 y 8 de specs/004-gastos-V4/plan.md.

Tareas T263 a T269.

Cosas críticas en esta fase:
- T264 y T265 se miden en navegador real, no con pruebas unitarias. Anota el
  método.
- T266: la auditoría de web-design-guidelines descarta las reglas de
  DESIGN.md §10.5. Cada hallazgo, corregido o anotado con su motivo.
- T267: la composición completa con imágenes reconstruidas (--build).
- T269: del inventario solo salen BU-001 y los iconos; el ranking estático
  entra como deuda que impide publicar.

Una tarea cada vez, con su commit.
```

**Al terminar, comprueba tú:**
- Que la auditoría no ha dejado nada sin decidir
- Que el inventario de pendientes dice lo que tiene que decir

---

## Sesión 8 · Hallazgos menores

Solo después de que la sesión 7 haya quedado aprobada. Recorre el registro
`specs/004-gastos-V4/revisiones-v4/menores-V4.md`, que el script ha ido
rellenando durante toda la V4.

```
Lee AGENTS.md y specs/004-gastos-V4/revisiones-v4/menores-V4.md.

Recorre las filas en estado Pendiente, de una en una. Para cada una, lee el
hallazgo completo en el informe de su columna Informe y:
- si sigue aplicando, corrígelo en un commit propio con el identificador de la
  tarea afectada y la nota (revisión menores), y cambia su Estado a
  «Corregido · <hash corto>»;
- si otra corrección ya lo resolvió, no toques código y cambia su Estado a
  «No aplica · <motivo>»;
- si no estás de acuerdo con el hallazgo, párate y dímelo.

Después ejecuta lint y pruebas, y lanza
node flujo-desarrollo/revisar.mjs verificacion menores, con un máximo de dos
rondas de corrección.
```

**Al terminar, comprueba tú:**
- que en el registro no queda ninguna fila «Pendiente»;
- que los «No aplica» tienen un motivo que te convence.

---

# Situaciones

## Arreglar hallazgos de revisión

Al constructor, pegando el informe:

```
El revisor ha encontrado esto:

[PEGAR EL INFORME]

Corrige los hallazgos de uno en uno, el más grave primero. Un commit por
hallazgo, con el identificador de la tarea afectada y nota de revisión:

  T249: la lista de escritorio conserva el desplazamiento al cerrar (revisión F23)

Si no estás de acuerdo con alguno, dilo antes de tocar nada en lugar de
arreglarlo a medias.
```

## Algo no está especificado

Si el constructor se para y pregunta, la decisión es tuya. Si cambia el alcance
o el diseño:

1. Decide tú qué quieres
2. Actualiza `specs/004-gastos-V4/spec.md` y, si es visual, `DESIGN.md`,
   **antes** de que escriba el código
3. Dile que continúe

Es el Principio VIII.

## El agente propone tocar la API, el contrato o una migración

```
No lo hagas. La V4 solo toca el frontend. Dime qué tarea te ha llevado a pensar
que hace falta y por qué, y lo vemos antes de tocar nada.
```

## El agente quiere instalar otra dependencia o subir una versión

```
Para. Las dependencias de la V4 están fijadas en plan.md §1, con versión exacta.
Explícame qué problema resuelve la que propones y lo decido yo.
```

## El agente copia de la maqueta algo que contradice DESIGN.md

```
Las maquetas son referencia, no vinculantes. Cuando discrepan, manda DESIGN.md.
Rehazlo según el apartado que corresponde.
```

## Retomar una sesión interrumpida

```
Lee AGENTS.md y la fase correspondiente de specs/004-gastos-V4/tasks.md.

Mira git log para ver qué tareas están hechas. Dime en cuál nos quedamos y
sigue desde la siguiente.
```

## Si notas que el agente se ha perdido

Los síntomas: inventa colores, tamaños o textos que no están en `DESIGN.md`,
vuelve a los tokens antiguos, resuelve Escape o el descarte en cada pantalla,
olvida la vista de escritorio o deja de comprobar los criterios.

```
Párate. Vuelve a leer AGENTS.md, CONVENTIONS.md y el apartado 15 de DESIGN.md
antes de seguir.
```

Si persiste, cierra la sesión y abre otra limpia desde la tarea en curso.

---

# Lo que no delegues

Cosas que conviene que compruebes tú, aunque el agente diga que están:

1. **Que la V4 no ha tocado el backend.** `git diff` de `apps/api/`,
   `packages/shared/` y `apps/api/prisma/migrations/` desde el inicio de la V4
   tiene que salir vacío.
2. **Que `.env` no está en ningún commit y no ha cambiado.**
3. **Las dependencias:** solo las de `plan.md` §1, con versión exacta.
4. **Los criterios de terminación de las cuatro tareas de control** (T226,
   T239, T243 y T249).
5. **Que las pruebas pasan de verdad.** Ejecútalas tú:
   `pnpm --filter web test` y `pnpm --filter api test`.
6. **La aplicación a 360, 1024 y 1280 px**, con teclado: ventanas, Atrás,
   confirmación de descartar, controles propios y la vista de escritorio.
7. **La composición completa en `localhost:8080`** con `--build`, al menos una
   vez al final.
