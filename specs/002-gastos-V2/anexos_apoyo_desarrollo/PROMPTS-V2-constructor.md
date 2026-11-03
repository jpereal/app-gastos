# Prompts de trabajo V2 · Constructor

> **Anexo de apoyo al desarrollo · no vinculante.** Es una guía visual para
> que la persona responsable vea, sesión a sesión, qué se va a hacer durante el
> desarrollo de la V2. No da instrucciones a ningún agente y no prevalece sobre
> nada: lo que hace el constructor lo deciden las skills de `.agents/skills/` y
> cómo funciona el flujo lo explica `flujo-desarrollo/README.md`. Si este
> fichero no coincide con ellos, mandan ellos. **Se puede borrar sin problema al
> cerrar la V2.**

Ayuda de trabajo para la persona que lleva el proyecto. **No son instrucciones
para ningún agente**: son los mensajes con los que abrir cada sesión del agente
que construye.

> **El ciclo normal ya es automático.** En Antigravity basta con
> `/construir-sesion` y el número de sesión: la skill, en `.agents/skills/` del
> repositorio, hace las tareas, lanza al revisor, corrige y verifica. Si
> necesitas corregir un informe concreto, usa `/corregir-informe`. Los prompts
> de este documento quedan como alternativa manual.

| | Herramienta | Lee | Escribe código |
|---|---|---|---|
| **Constructor** | Antigravity | `AGENTS.md` | Sí |
| Revisor | Claude Code | `REVIEW.md` | No · ver `PROMPTS-V2-revisor.md` |

**Qué cambia respecto a la V1:**

- La documentación vigente está en `specs/002-gastos-V2/`. La constitución está
  en `specs/constitution.md`, común a todas las versiones.
- Las tareas van de **T110 a T191** y las fases de la **8 a la 14**: la
  numeración continúa la de la V1.
- **Se desarrolla contra el PostgreSQL local** de `docker-compose`, no contra
  Neon. La rama `dev` de Neon no se toca en la V2.
- **No hay pantallas de referencia para la V2.** Los valores visuales nuevos
  están en `DESIGN.md` §12 y los iconos en §10. Las pantallas de
  `design/screens/` son de la V1 y solo sirven para lo que no cambia.

---

## Reparto en sesiones

Una sesión por bloque, con contexto limpio. Las fases 8, 9, 11 y 12 se parten
porque son demasiado grandes para una sola.

| Sesión | Tareas | Qué queda hecho | Parada de revisión |
|---|---|---|---|
| 1 | T110–T122 | Fase 8: base de datos de la V2 | **Al cerrar T115** |
| 2 | T123–T132 | Fase 8: la V1 funcionando sobre el esquema nuevo | **Al cerrar T126** · cierre de fase 8 |
| 3 | T133–T138 | Fase 9: backend del resumen, iconos e importe con signo | — |
| 4 | T139–T144 | Fase 9: panel, alta de ingresos y estado vacío | Cierre de fase 9 |
| 5 | T145–T151 | Fase 10: lista continua | **Al cerrar T146** · cierre de fase 10 |
| 6 | T152–T157 | Fase 11: tipos, iconos, bloqueo y alta de rama | **Al cerrar T154** |
| 7 | T158–T163 | Fase 11: renombrar, mover, reactivar, eliminar y filtros | **Al cerrar T161 y T163** · cierre de fase 11 |
| 8 | T164–T169 | Fase 12: servicio, selectores y pantalla «Mis categorías» | — |
| 9 | T170–T174 | Fase 12: acciones de «Mis categorías» y aviso de baja | Cierre de fase 12 |
| 10 | T175–T181 | Fase 13: detalle, edición y duplicado | Cierre de fase 13 |
| 11 | T182–T191 | Fase 14: pruebas obligatorias y cierre | **Al cerrar T182** · cierre de fase 14 |
| 12 | Registro de menores | Los hallazgos menores de toda la V2, corregidos | Verificación de menores |

**Una parada de revisión significa que el constructor se detiene** al hacer el
commit de esa tarea, se abre la revisión de punto de control y no se sigue hasta
corregir lo que salga. Por eso el prompt de esas sesiones le pide que se pare
ahí.

---

## Plantilla general

Para el primer mensaje de la V2:

```
Buenas. Vas a ser mi desarrollador para la versión 2 de una aplicación de
control de gastos que ya tiene la V1 terminada.

Lee AGENTS.md entero, luego specs/constitution.md y la sección de
specs/002-gastos-V2/tasks.md correspondiente a las tareas de abajo.

Vamos a trabajar las tareas por rangos.

Para cada una, en este orden:
1. Dime qué vas a hacer, en una frase.
2. Lee los requisitos que la tarea referencia en specs/002-gastos-V2/spec.md.
3. Impleméntala. Solo eso: nada que no esté en el requisito.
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
specs/002-gastos-V2/tasks.md correspondiente a las tareas de abajo.

Trabajamos las tareas [RANGO].

Para cada una, en este orden:
1. Dime qué vas a hacer, en una frase.
2. Lee los requisitos que la tarea referencia en specs/002-gastos-V2/spec.md.
3. Impleméntala. Solo eso: nada que no esté en el requisito.
4. Comprueba su criterio de terminación (la línea que empieza por ✓) y
   dime si se cumple o no.
5. Haz el commit con el identificador delante.

No pases a la siguiente tarea hasta cerrar la anterior.

Si algo no está especificado, PÁRATE y dímelo. No lo decidas por tu cuenta.

Cuando termines cada tarea y hagas su commit, explícame qué has hecho y por
qué. Es solo informativo, para que yo vaya viendo en qué punto estamos: déjame
el mensaje y sigue con la siguiente tarea.
```

---

## Sesión 1 · Fase 8, base de datos (T110–T122)

```
Lee AGENTS.md, specs/constitution.md, la Fase 8 de specs/002-gastos-V2/tasks.md
y specs/002-gastos-V2/data-model.md completo, en especial los apartados 4 y 11.

Montamos la base de datos de la V2: tareas T110 a T122.

El desarrollo va contra el PostgreSQL local de docker-compose. NO toques la
rama dev de Neon.

T110 incluye un prisma migrate reset sobre la base local. Borra todos sus
datos. Antes de ejecutarlo, PÁRATE, dime exactamente qué comando vas a lanzar
y contra qué base, y espera a que te diga que sí. Es el único reset previsto:
si Prisma propone otro en cualquier momento, párate y dímelo.

Cosas críticas en esta fase:
- Las doce migraciones de la V1 no se tocan. Las nueve nuevas se crean en el
  orden de data-model.md §11.2, una por tarea.
- Antes de cada migración, actualiza schema.prisma en lo que sea expresable;
  si no, Prisma propone después una migración que deshace lo escrito a mano.
- Lo que no es expresable va con --create-only y SQL escrito a mano.
- Las migraciones 13 y 16 deben FALLAR si hay movimientos. No les pongas un
  valor por defecto ni reasignes nada para que pasen.
- El catálogo de la migración 19 se genera a partir de los JSON de
  specs/002-gastos-V2/, no se transcribe a mano.
- Las migraciones usan DATABASE_URL_UNPOOLED.

Para y avísame al hacer el commit de T115: es un punto de control y el revisor
tiene que verla antes de seguir.

Una tarea cada vez, con su commit.

Cuando termines cada tarea y hagas su commit, explícame qué has hecho y por
qué. Es solo informativo: déjame el mensaje y sigue con la siguiente tarea.
```

**Al terminar, comprueba tú:**
- Que la rama `dev` de Neon sigue intacta y el `.env` apunta a la base local
- `prisma studio` muestra `f_movimiento`, `d_icono` con 34 filas y
  `d_categoria` con 222, y ya no existe `d_sexo`
- Insertar un gasto con una categoría de ingreso falla
- `git diff` de las doce migraciones de la V1 sale vacío

---

## Sesión 2 · Fase 8, adaptación de la V1 (T123–T132)

```
Lee AGENTS.md, CONVENTIONS.md, la Fase 8 de specs/002-gastos-V2/tasks.md, el
apartado 14 de specs/002-gastos-V2/plan.md y las rutas de movimientos y
catálogos de specs/002-gastos-V2/contracts/openapi.yaml.

Tareas T123 a T132.

Esta parte no añade funcionalidad: deja la V1 funcionando igual que antes,
pero sobre el esquema nuevo, con codPublico en las direcciones y sin sexo.

Cosas críticas:
- Los ficheros y carpetas se renombran con git mv, no copiando y borrando:
  gastos/ pasa a movimientos/ y categoria-iconos.ts a shared/iconos.ts.
- Después del renombrado no puede quedar «gasto» en ningún nombre de dominio,
  salvo el valor de tipo 'gasto'.
- Un movimiento se busca por cod_publico Y id_user en la misma consulta.
  Inexistente, ajeno y codPublico mal formado responden el mismo 404.
- id_movimiento no sale en ninguna respuesta.
- GET /categorias solo devuelve las del sistema: filtra id_user IS NULL.
- Hasta la fase 9, el alta envía tipoMovimiento 'gasto'.

Para y avísame al hacer el commit de T126: es un punto de control.

Una tarea cada vez, con su commit.

Cuando termines cada tarea y hagas su commit, explícame qué has hecho y por
qué. Es solo informativo: déjame el mensaje y sigue con la siguiente tarea.
```

**Al terminar, comprueba tú:**
- Que puedes registrarte, entrar, dar de alta un gasto, verlo en la lista,
  abrir su detalle, editarlo y borrarlo, igual que en la V1
- Que la dirección del detalle lleva un UUID y no un número
- Que el registro y el perfil ya no tienen el campo de sexo

---

## Sesión 3 · Fase 9, backend del resumen e iconos (T133–T138)

```
Lee AGENTS.md, la Fase 9 de specs/002-gastos-V2/tasks.md, la ruta
/movimientos/resumen de specs/002-gastos-V2/contracts/openapi.yaml, el
apartado 4.3 de specs/002-gastos-V2/plan.md y el apartado 10 de DESIGN.md.

Tareas T133 a T138.

Cosas críticas:
- El balance se resta EN SQL. Ni el backend en TypeScript ni el frontend suman
  ni restan importes: todo viaja como cadena.
- Con agrupar=total el resumen devuelve siempre un periodo, con "0.00" si no
  hay datos. Un balance negativo sale negativo.
- El signo del balance se pone sobre la cadena: + si es positivo, − (U+2212)
  si es negativo y ninguno si es cero. Nada de Number() ni parseFloat().
- T136 son los 34 iconos de DESIGN.md §10: trazo de 1,75 px salvo la anilla
  del llavero, a 1,1 px, y la etiqueta de Ventas sin símbolo de moneda. Lleva
  dos pruebas: icono.ts frente a d_icono, y la constante frente a icono.ts.
  No añadas ninguna biblioteca de iconos.

Una tarea cada vez, con su commit.

Cuando termines cada tarea y hagas su commit, explícame qué has hecho y por
qué. Es solo informativo: déjame el mensaje y sigue con la siguiente tarea.
```

---

## Sesión 4 · Fase 9, panel e ingresos (T139–T144)

```
Lee AGENTS.md, DESIGN.md completo (en especial el §12), la Fase 9 de
specs/002-gastos-V2/tasks.md y el apartado 8.5 de specs/002-gastos-V2/plan.md.

Tareas T139 a T144.

No hay pantallas de referencia de la V2. Los valores salen de DESIGN.md §12:
§12.3 elemento de lista, §12.5 indicadores, §12.6 filtro de tipo, §12.7 botón
de alta, §12.8 formulario y §12.12 estado vacío. Las pantallas de
design/screens/ son de la V1: úsalas solo para lo que no cambia.

Cosas críticas:
- El color marca el TIPO, nunca el importe. Todos los importes en on-surface.
  El color de error no se usa para gastos.
- El balance es la cifra protagonista y lleva signo; ingresos y gastos no.
- Las opciones del botón de alta son <button> reales de al menos 44 px. El
  menú se cierra al pulsarlo otra vez, al tocar fuera y con Escape.
- En el alta, el tipo viene fijado por la opción elegida y no se puede cambiar.
- El estado vacío solo aparece si no hay NINGÚN movimiento. Un mes sin
  movimientos no es estado vacío.

Una tarea cada vez, con su commit.

Cuando termines cada tarea y hagas su commit, explícame qué has hecho y por
qué. Es solo informativo: déjame el mensaje y sigue con la siguiente tarea.
```

**Al terminar, comprueba tú:**
- Que puedes registrar un ingreso y el balance cambia
- Que con más gastos que ingresos el balance sale con `−` y sin color rojo
- Que una cuenta nueva ve «Sin movimientos» y una con movimientos antiguos,
  pero ninguno este mes, no

---

## Sesión 5 · Fase 10, lista continua (T145–T151)

```
Lee AGENTS.md, la Fase 10 de specs/002-gastos-V2/tasks.md, el apartado 7.2 de
specs/002-gastos-V2/plan.md, la decisión D-20 de specs/002-gastos-V2/research.md
y DESIGN.md §12.4.

Tareas T145 a T151.

Cosas críticas:
- El orden y el cursor usan los TRES criterios: fecha_movimiento, created_at y
  cod_publico. La continuación es una comparación de tupla sobre los tres,
  parametrizada.
- Se piden 21 filas para devolver 20. Ya no hay desplazamiento ni total.
- Un cursor mal formado responde 400, nunca 500. El cursor no se firma: está
  decidido en D-20.
- Si los filtros cambian mientras un bloque está en vuelo, su respuesta se
  descarta (contador de generación).
- formatearCabeceraDia opera sobre la cadena. Nada de new Date() que pueda
  mover el día por la zona horaria.
- Sin dependencias nuevas: el centinela usa IntersectionObserver.

Para y avísame al hacer el commit de T146: es un punto de control.

Una tarea cada vez, con su commit.

Cuando termines cada tarea y hagas su commit, explícame qué has hecho y por
qué. Es solo informativo: déjame el mensaje y sigue con la siguiente tarea.
```

**Al terminar, comprueba tú:**
- Que la lista carga sola al bajar, sin botón «ver más»
- Que un día con movimientos repartidos en dos bloques sale en una sola tarjeta

---

## Sesión 6 · Fase 11, base de categorías propias (T152–T157)

```
Lee AGENTS.md, la Fase 11 de specs/002-gastos-V2/tasks.md, las rutas de
/categorias/propias e /iconos de specs/002-gastos-V2/contracts/openapi.yaml, el
apartado 4.4 de specs/002-gastos-V2/plan.md y las decisiones D-22 y D-26 de
specs/002-gastos-V2/research.md.

Tareas T152 a T157.

Cosas críticas:
- Toda escritura de categorías empieza, dentro de la transacción, con
  SELECT 1 FROM f_usuario WHERE id_user = $1 FOR NO KEY UPDATE. Las reglas (límite,
  nombres, niveles, madre activa) se comprueban DESPUÉS del bloqueo.
- Ninguna ruta acepta un identificador de usuario. Una categoría ajena se trata
  como inexistente.
- El límite de 100 por tipo cuenta también las desactivadas.
- Los nombres se comparan con las hermanas del sistema y con las propias
  activas, sin distinguir mayúsculas ni acentos.
- El alta de una rama se valida entera antes de escribir. Si un nodo falla, no
  se crea ninguno y el mensaje dice cuál.

Para y avísame al hacer el commit de T154: es un punto de control.

Una tarea cada vez, con su commit.

Cuando termines cada tarea y hagas su commit, explícame qué has hecho y por
qué. Es solo informativo: déjame el mensaje y sigue con la siguiente tarea.
```

---

## Sesión 7 · Fase 11, operaciones de rama y filtros (T158–T163)

```
Lee AGENTS.md, la Fase 11 de specs/002-gastos-V2/tasks.md, las rutas PATCH y
DELETE de /categorias/propias en specs/002-gastos-V2/contracts/openapi.yaml y
el apartado 4.4 de specs/002-gastos-V2/plan.md.

Tareas T158 a T163.

Cosas críticas:
- Un codCategoria del sistema o ajeno responde 404. Las categorías del sistema
  no se modifican por ningún camino.
- Mover comprueba profundidad, tipo, madre activa y que la madre no sea de la
  propia rama. Al subir a nivel 1 exige icono; al bajar, lo descarta.
- Eliminar cuenta los movimientos DENTRO de la transacción y tiene tres
  desenlaces: borrar, recategorizar y borrar, o desactivar. Si algo falla, no
  cambia nada.
- No hay ruta para desactivar directamente: la desactivación solo es el
  resultado de eliminar una rama con movimientos.
- Búsqueda y filtros van contra las columnas de nivel de v_categoria_plana,
  nunca contra cod_categoria, y siempre filtrando por la dueña.

Para y avísame al hacer el commit de T161, y otra vez al de T163: las dos son
puntos de control.

Una tarea cada vez, con su commit.

Cuando termines cada tarea y hagas su commit, explícame qué has hecho y por
qué. Es solo informativo: déjame el mensaje y sigue con la siguiente tarea.
```

---

## Sesión 8 · Fase 12, servicio y pantalla (T164–T169)

```
Lee AGENTS.md, DESIGN.md §12.10 y §12.11, la Fase 12 de
specs/002-gastos-V2/tasks.md y los apartados 8.2 y 8.3 de
specs/002-gastos-V2/plan.md.

Tareas T164 a T169.

No hay pantallas de referencia: «Mis categorías», su estado vacío y su
formulario se construyen con los valores de DESIGN.md §12.11.

Cosas críticas:
- CategoriasService va en core/ y se vacía al cerrar sesión.
- Los selectores siguen resolviéndose en memoria, sin peticiones por nivel.
  Una categoría desactivada solo aparece en los filtros, y solo si su rama
  tiene movimientos.
- La pantalla no muestra categorías del sistema como filas.
- La rejilla de 34 iconos solo aparece si la categoría queda en nivel 1. Cada
  celda es un <button> de 44 px con aria-label.
- Las subcategorías van con un FormArray anidado y solo se ofrecen los niveles
  que caben.
- Los errores de nombre repetido y de límite se muestran bajo su campo, sin
  perder lo escrito.

Una tarea cada vez, con su commit.

Cuando termines cada tarea y hagas su commit, explícame qué has hecho y por
qué. Es solo informativo: déjame el mensaje y sigue con la siguiente tarea.
```

---

## Sesión 9 · Fase 12, acciones (T170–T174)

```
Lee AGENTS.md, DESIGN.md §12.11, la Fase 12 de specs/002-gastos-V2/tasks.md y
el apartado 8.4 de specs/002-gastos-V2/plan.md.

Tareas T170 a T174.

Cosas críticas:
- Eliminar una categoría con movimientos son DOS diálogos, cada uno con dos
  botones. «Pasar y eliminar» no se activa hasta elegir destino.
- En todos los diálogos, el botón secundario va primero y la acción después.
  La acción irreversible nunca ocupa la posición por defecto.
- Al mover a nivel 1 se pide el icono antes de guardar; al dejar de serlo se
  avisa de que el icono se descarta.
- Ante NOMBRE_REPETIDO al reactivar, se pide un nombre nuevo y se repite la
  petición con él.
- El aviso de baja de cuenta tiene que mencionar las categorías propias.

Una tarea cada vez, con su commit.

Cuando termines cada tarea y hagas su commit, explícame qué has hecho y por
qué. Es solo informativo: déjame el mensaje y sigue con la siguiente tarea.
```

**Al terminar, comprueba tú:**
- Que puedes crear una categoría con subcategorías en un solo formulario y usarla
  en un movimiento
- Que eliminar una con movimientos ofrece pasarlos a otra o desactivarla
- Que una categoría desactivada sigue saliendo en sus movimientos

---

## Sesión 10 · Fase 13, detalle, edición y duplicado (T175–T181)

```
Lee AGENTS.md, DESIGN.md §12.8, §12.9 y §12.10, la Fase 13 de
specs/002-gastos-V2/tasks.md, la ruta /movimientos/{codPublico}/duplicado de
specs/002-gastos-V2/contracts/openapi.yaml y la decisión D-25 de
specs/002-gastos-V2/research.md.

Tareas T175 a T181.

Cosas críticas:
- Una edición sin cambios reales no escribe y no toca updated_at.
- Una categoría desactivada se conserva si no se cambia. Solo se comprueba
  que esté activa cuando la categoría cambia.
- Cambiar el tipo en edición vacía los selectores y no deja guardar sin elegir
  una categoría del otro árbol.
- El duplicado lo hace el servidor; la fecha la envía el cliente y es la del
  dispositivo. No hay clave de idempotencia: está decidido en RF-144.
- Tras duplicar, la lista CONSERVA búsqueda y filtros. Tras alta, edición o
  baja, NO.
- En consulta solo se ven los niveles de categoría asignados; en edición,
  siempre los tres.

Una tarea cada vez, con su commit.

Cuando termines cada tarea y hagas su commit, explícame qué has hecho y por
qué. Es solo informativo: déjame el mensaje y sigue con la siguiente tarea.
```

---

## Sesión 11 · Fase 14, cierre (T182–T191)

```
Lee AGENTS.md, specs/constitution.md completo, la Fase 14 de
specs/002-gastos-V2/tasks.md y el apartado 10 de specs/002-gastos-V2/plan.md.

Tareas T182 a T191.

T182 a T186 verifican principios de la constitución, no funcionalidades. No se
desactivan, no se marcan como pendientes y no se simplifican.

T182 es la más importante de la V2: para CADA ruta que devuelve o modifica
datos, el usuario A no alcanza los recursos de B. Incluye las categorías
propias en todas sus rutas y en todos sus papeles: como categoría de un
movimiento, como madre, como filtro y como destino de recategorización. Todas
las rutas, no una muestra.

La prueba del ciclo de tokens de la V1 (T186) tiene que pasar SIN modificarla.

Para y avísame al hacer el commit de T182: es un punto de control.

Una tarea cada vez, con su commit.

Cuando termines cada tarea y hagas su commit, explícame qué has hecho y por
qué. Es solo informativo: déjame el mensaje y sigue con la siguiente tarea.
```

---

## Sesión 12 · Hallazgos menores

Solo después de que la sesión 11 haya quedado aprobada. No tiene tareas de
`tasks.md`: recorre el registro `specs/002-gastos-V2/revisiones-v2/menores-V2.md`,
que el script ha ido rellenando durante toda la V2.

```
Lee AGENTS.md y specs/002-gastos-V2/revisiones-v2/menores-V2.md.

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

  T146: corrige la comparación de tupla del cursor (revisión F10)

Si no estás de acuerdo con alguno, dilo antes de tocar nada en lugar de
arreglarlo a medias.
```

## Algo no está especificado

Si el constructor se para y pregunta, la decisión es tuya, no suya. Si cambia
el alcance:

1. Decide tú qué quieres
2. Actualiza `specs/002-gastos-V2/spec.md` **antes** de que escriba el código
3. Dile que continúe

Es el Principio VIII. En cuanto el código se adelanta a la especificación, los
documentos pasan a ser una descripción equivocada de lo que existe.

## Prisma propone un reset

Fuera de T110, un reset nunca es la salida. Si el constructor dice que Prisma
lo propone:

```
No ejecutes el reset. Dime qué derivación ha detectado Prisma, entre qué
migración y qué estado de la base, y qué cambio la ha causado. No toques nada
más hasta que lo veamos.
```

## Retomar una sesión interrumpida

```
Lee AGENTS.md y la fase correspondiente de specs/002-gastos-V2/tasks.md.

Mira git log para ver qué tareas están hechas. Dime en cuál nos quedamos y
sigue desde la siguiente.
```

## Si notas que el agente se ha perdido

Los síntomas: empieza a inventar funcionalidades, mezcla inglés y castellano en
los nombres, deja restos de «gasto» donde debería decir movimiento, o deja de
comprobar los criterios de terminación.

```
Párate. Vuelve a leer AGENTS.md y CONVENTIONS.md antes de seguir.
```

Si persiste, cierra la sesión y abre otra limpia desde la tarea en curso. Es más
rápido que corregir con el contexto degradado.

---

# Lo que no delegues

Cosas que conviene que compruebes tú, aunque el agente diga que están:

1. **El reset de T110.** Que se lanza contra la base local, una sola vez y
   después de que tú lo confirmes.
2. **Que `.env` no está en ningún commit.** `git log --all --full-history -- .env`
   debe salir vacío.
3. **Los criterios de terminación de las siete tareas de control** (T115, T126,
   T146, T154, T161, T163 y T182). Si el agente se marca sus propias tareas
   como hechas, `tasks.md` deja de servir.
4. **Que las pruebas obligatorias pasan de verdad.** Ejecútalas tú:
   `pnpm --filter api test` y `pnpm --filter web test`.
5. **Las pantallas a 360 px y a 1280 px**, sobre todo las nuevas: panel,
   botón de alta, «Mis categorías» y sus diálogos. Abre el navegador y míralas.
