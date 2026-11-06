# Prompts de trabajo V3 · Constructor

> **Anexo de apoyo al desarrollo · no vinculante.** Es una guía visual para
> que la persona responsable vea, sesión a sesión, qué se va a hacer durante el
> desarrollo de la V3. No da instrucciones a ningún agente y no prevalece sobre
> nada: lo que hace el constructor lo deciden las skills de `.agents/skills/` y
> cómo funciona el flujo lo explica `flujo-desarrollo/README.md`. Si este
> fichero no coincide con ellos, mandan ellos. **Se puede borrar sin problema al
> cerrar la V3.**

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
| Revisor | Claude Code | `REVIEW.md` | No · ver `PROMPTS-V3-revisor.md` |

**Qué cambia respecto a la V2:**

- **La documentación de la V3 solo recoge lo que cambia** (DP-70). Está en
  `specs/003-gastos-V3/` y declara como base la de `specs/002-gastos-V2/`. Lo
  que la V3 no menciona sigue vigente en la V2. `data-model.md`, el contrato y
  los catálogos JSON siguen siendo los de la V2.
- Las tareas van de **T192 a T225** y las fases de la **15 a la 19**.
- **La V3 no tiene migraciones ni cambia el contrato.** Si el agente propone
  una migración, algo va mal.
- **La V3 no se despliega.** Se desarrolla contra el PostgreSQL local y no se
  toca Neon.
- **Los valores visuales y los textos exactos** de la V3 están en `DESIGN.md`
  §13. En particular, la nomenclatura Grupo / Categoría / Subcategoría es **solo
  de interfaz**: el código sigue hablando de niveles.
- **Sin dependencias nuevas.** Proxy, plantillas de nginx, proyectos de Vitest y
  configuración inyectable se resuelven con lo que ya hay.

---

## Reparto en sesiones

Una sesión por bloque, con contexto limpio. La fase 18 se parte porque es la
más larga.

| Sesión | Tareas | Qué queda hecho | Parada de revisión |
|---|---|---|---|
| 1 | T192–T197 | Fase 15: suite de la API estable y configuración inyectable | **Al cerrar T196** · cierre de fase 15 |
| 2 | T198–T203 | Fase 16: proxy `/api`, composición completa y comprobación de la imagen | **Al cerrar T201** · cierre de fase 16 |
| 3 | T204–T209 | Fase 17: editar desde la lista, volver arriba, una sola × y lista sin `feed` | **Al cerrar T204** · cierre de fase 17 |
| 4 | T210–T214 | Fase 18: denominaciones y madre en dos pasos | **Al cerrar T212** |
| 5 | T215–T218 | Fase 18: cabecera y árbol plegable | Cierre de fase 18 |
| 6 | T219–T225 | Fase 19: aceptación, responsive, composición, CE-001, constitución e inventario | **Parada en T223** (observación humana) · cierre de fase 19 |
| 7 | Registro de menores | Los hallazgos menores de toda la V3, corregidos | Verificación de menores |

**Una parada de revisión significa que el constructor se detiene** al hacer el
commit de esa tarea, se abre la revisión de punto de control y no se sigue hasta
corregir lo que salga.

**La parada de T223 es distinta**: no es una revisión, sino que te toca a ti
observar a una persona usando la aplicación. El constructor prepara el guion en
T222 y espera.

---

## Plantilla general

Para el primer mensaje de la V3:

```
Buenas. Vas a ser mi desarrollador para la versión 3 de una aplicación de
control de gastos que ya tiene la V2 terminada.

Lee AGENTS.md entero, luego specs/constitution.md y la sección de
specs/003-gastos-V3/tasks.md correspondiente a las tareas de abajo.

Ojo: los documentos de la V3 solo recogen lo que cambia respecto a la V2. Si
algo no aparece en specs/003-gastos-V3/, búscalo en specs/002-gastos-V2/ antes
de suponer nada.

Vamos a trabajar las tareas por rangos.

Para cada una, en este orden:
1. Dime qué vas a hacer, en una frase.
2. Lee los requisitos que la tarea referencia: primero en
   specs/003-gastos-V3/spec.md y, si no están, en specs/002-gastos-V2/spec.md.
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
specs/003-gastos-V3/tasks.md correspondiente a las tareas de abajo.

Trabajamos las tareas [RANGO].

Para cada una, en este orden:
1. Dime qué vas a hacer, en una frase.
2. Lee los requisitos que la tarea referencia: primero en
   specs/003-gastos-V3/spec.md y, si no están, en specs/002-gastos-V2/spec.md.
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

## Sesión 1 · Fase 15, fiabilidad de la base (T192–T197)

```
Lee AGENTS.md, specs/constitution.md, la Fase 15 de specs/003-gastos-V3/tasks.md,
los apartados 3.1 y 7 de specs/003-gastos-V3/plan.md y las decisiones D-32 y
D-33 de specs/003-gastos-V3/research.md.

Tareas T192 a T197.

Cosas críticas en esta fase:
- T192 es SOLO medir: no cambies código. Anota las duraciones y el número
  total de pruebas debajo de la tarea.
- En T193, la prueba del esquema pasa a su propio proyecto de Vitest y se
  ejecuta después del resto, sin otros ficheros a la vez. El total de pruebas
  no puede bajar. Subir el límite de 90 s NO es la solución; solo se toca si
  la medición de T192 lo justifica.
- Para dar T193 por buena hacen falta CINCO ejecuciones seguidas sin fallo.
- En T194 anota el número de pruebas de la web antes y después de borrar
  vitest.config.ts.
- La configuración inyectable es un proveedor PROPIO. No añadas
  @nestjs/config ni ninguna otra dependencia.
- validarEntorno() se sigue llamando una sola vez, en main.ts.
- T196 toca la sesión y las cookies. Antes de empezar, anota cuántas pruebas
  hay de env, cookies, token, refresco y sesión: al terminar no pueden ser
  menos.

Para y avísame al hacer el commit de T196: es un punto de control y el revisor
tiene que verla antes de seguir.

Una tarea cada vez, con su commit.

Cuando termines cada tarea y hagas su commit, explícame qué has hecho y por
qué. Es solo informativo: déjame el mensaje y sigue con la siguiente tarea.
```

**Al terminar, comprueba tú:**
- Que `pnpm --filter api test` pasa varias veces seguidas
- Que `grep -rn "process.env" apps/api/src` solo encuentra `config/` y `main.ts`
- Que puedes iniciar sesión, cerrar sesión y que la sesión se refresca, igual
  que antes

---

## Sesión 2 · Fase 16, infraestructura local (T198–T203)

```
Lee AGENTS.md, la Fase 16 de specs/003-gastos-V3/tasks.md, los apartados 5 y 6
de specs/003-gastos-V3/plan.md y las decisiones D-29, D-30 y D-31 y la
revisión de D-10 de specs/003-gastos-V3/research.md.

Tareas T198 a T203.

Esta fase no añade funcionalidad: la aplicación tiene que hacer lo mismo,
pero llamando a la API por /api y pudiendo levantarse entera en Docker.

Cosas críticas:
- El frontend llama a '/api' por ruta relativa. No quedes ninguna dirección
  absoluta de la API en el frontend.
- En desarrollo, el proxy de ng serve reenvía /api a localhost:3000, SIN xfwd.
  El .env de desarrollo NO cambia: TRUST_PROXY sigue en 0.
- T199 es un commit de SOLO renombrado (git mv de nginx.conf a
  nginx.conf.template), sin tocar el contenido. La adaptación va en T200.
- En la plantilla de nginx, conserva intactas las reglas de caché y de SPA que
  ya existen.
- La composición completa reutiliza el servicio y el volumen de la base de
  docker-compose.yml, que no se toca. No crees un segundo .env.
- TRUST_PROXY=1 va SOLO en la composición completa, en el servicio api.
- La imagen de la API no migra ni siembra: eso queda fuera de la V3 (EM-024).
  La composición usa la base de desarrollo ya migrada.
- El script de T202 hay que verlo FALLAR desactivando la poda a propósito, y
  después volver a dejarla. Esa prueba no se commitea.
- No añadas ninguna dependencia.

Para y avísame al hacer el commit de T201: es un punto de control.

Una tarea cada vez, con su commit.

Cuando termines cada tarea y hagas su commit, explícame qué has hecho y por
qué. Es solo informativo: déjame el mensaje y sigue con la siguiente tarea.
```

**Al terminar, comprueba tú:**
- Que con `pnpm --filter web start` todo funciona en `localhost:4200`, sin
  errores de CORS en la consola del navegador
- Que `docker compose -f docker-compose.completo.yml up --build` deja la
  aplicación funcionando en `localhost:8080`, y puedes iniciar sesión y dar de
  alta un movimiento
- Que `git log --follow apps/web/nginx.conf.template` muestra el historial
- Que tu `.env` no ha cambiado

---

## Sesión 3 · Fase 17, movimientos (T204–T209)

```
Lee AGENTS.md, DESIGN.md §13.2, §13.3, §13.4 y §13.9, la Fase 17 de
specs/003-gastos-V3/tasks.md, el apartado 4 de specs/003-gastos-V3/plan.md y
las decisiones D-34 y D-35 de specs/003-gastos-V3/research.md.

Tareas T204 a T209.

Cosas críticas:
- La ruta de edición es /movimientos/:codPublico/editar. Un movimiento
  inexistente o ajeno tiene que responder EXACTAMENTE igual que en el detalle.
- El origen de la edición (lista o detalle) viaja en el estado de la
  navegación, no en la URL. Al recargar no hay origen.
- Guardar vuelve SIEMPRE a la pantalla principal. Cancelar vuelve al detalle
  solo si se entró desde el detalle; en cualquier otro caso, incluida la
  recarga, a la pantalla principal.
- El botón Editar del detalle pasa a navegar a la ruta de edición.
- El menú queda Editar · Duplicar · Eliminar. Editar está habilitado también
  con la categoría desactivada.
- El botón de volver arriba NO toca el store ni lanza peticiones: solo
  desplaza la página. Se oculta mientras el menú de alta está abierto.
- La × que se quita es la del NAVEGADOR (la azul). La gris es la nuestra y se
  queda. El campo sigue siendo type="search".
- Quitar role="feed" no cambia nada visual.

Para y avísame al hacer el commit de T204: es un punto de control.

Una tarea cada vez, con su commit.

Cuando termines cada tarea y hagas su commit, explícame qué has hecho y por
qué. Es solo informativo: déjame el mensaje y sigue con la siguiente tarea.
```

**Al terminar, comprueba tú:**
- Que «Editar» desde el menú abre la edición directamente, y que al guardar y
  al cancelar vuelves a la lista
- Que desde el detalle, «Cancelar» te deja en el detalle
- Que recargando en plena edición sigues editando el mismo movimiento
- Que al bajar por la lista aparece la flecha y al pulsarla vuelves arriba sin
  que la lista se recargue
- Que en Chrome o Edge solo hay una × en el buscador

---

## Sesión 4 · Fase 18, denominaciones y madre (T210–T214)

```
Lee AGENTS.md, DESIGN.md §13.1, §13.6 y §13.7, la Fase 18 de
specs/003-gastos-V3/tasks.md, los apartados 4.4 y 4.5 de
specs/003-gastos-V3/plan.md y la decisión D-36 de
specs/003-gastos-V3/research.md.

Tareas T210 a T214.

Cosas críticas:
- La nomenclatura Grupo / Categoría / Subcategoría es SOLO de interfaz. No
  renombres nada en el código, en packages/shared ni en el API: nivel1,
  codCategoria, etc. se quedan como están.
- Los nombres de los niveles salen de una constante del frontend. Los textos
  exactos de cada sitio están en las tablas de DESIGN.md §13.1: cópialos, no
  los reescribas.
- Los títulos genéricos («Renombrar categoría», «Mover categoría»…) NO
  cambian.
- El componente de madre emite un único codPadre (o null). El backend no
  cambia: sigue recibiendo un solo codPadre.
- El segundo selector APARECE al elegir grupo; no se muestra deshabilitado.
  Es una excepción expresa a DESIGN.md §8.
- Cambiar o quitar el grupo vacía el segundo selector.
- En el modal Mover se conserva la petición de icono al pasar a grupo y el
  descarte al dejar de serlo.

Para y avísame al hacer el commit de T212: es un punto de control.

Una tarea cada vez, con su commit.

Cuando termines cada tarea y hagas su commit, explícame qué has hecho y por
qué. Es solo informativo: déjame el mensaje y sigue con la siguiente tarea.
```

**Al terminar, comprueba tú:**
- Que en el formulario de movimiento y en los filtros pone Grupo, Categoría y
  Subcategoría, y ya no «Detalle»
- Que en «Nueva categoría» puedes crear un grupo, una categoría dentro de un
  grupo y una subcategoría dentro de una categoría
- Que mover una categoría usa también los dos selectores

---

## Sesión 5 · Fase 18, cabecera y árbol (T215–T218)

```
Lee AGENTS.md, DESIGN.md §13.5 y §13.8, la Fase 18 de
specs/003-gastos-V3/tasks.md y el apartado 4.6 de specs/003-gastos-V3/plan.md.

Tareas T215 a T218.

Cosas críticas:
- La cabecera de «Nueva categoría» tiene que ser igual que la de «Mis
  categorías», con el título centrado.
- TODAS las filas llevan el icono del nivel 1 de su rama, sea del sistema o
  propio.
- La ruta va encima del nombre en toda fila de nivel 2 o 3, con la cadena
  completa de superiores.
- Ninguna fila lleva sangrado.
- Al entrar, todo plegado. Qué estaba desplegado NO se recuerda entre visitas:
  ni servicio, ni localStorage, ni nada. Vive en el componente.
- Plegar una fila oculta todo lo que hubiera desplegado debajo.
- La excepción: al volver tras crear o mover, se despliega lo necesario para
  ver la categoría afectada.

Una tarea cada vez, con su commit.

Cuando termines cada tarea y hagas su commit, explícame qué has hecho y por
qué. Es solo informativo: déjame el mensaje y sigue con la siguiente tarea.
```

**Al terminar, comprueba tú:**
- Que «Mis categorías» se abre plegado y se despliega con las flechas
- Que todas las filas tienen icono y las de nivel 2 y 3 su ruta encima
- Que al crear una categoría dentro de una rama plegada, al volver la ves

---

## Sesión 6 · Fase 19, cierre (T219–T225)

```
Lee AGENTS.md, specs/constitution.md completo, la Fase 19 de
specs/003-gastos-V3/tasks.md y el apartado 8 de specs/003-gastos-V3/plan.md.

Tareas T219 a T225.

Cosas críticas:
- T219: cada escenario nuevo de la V3 (HU-3 8 a 10, HU-4 8 y HU-6 9 a 11)
  necesita al menos una prueba automatizada que pase. Anota la
  correspondencia debajo de la tarea.
- T220 se mide en navegador real, a 360 y a 1280 px. Anota cómo lo has medido
  y qué no has podido comprobar.
- T222: prepara el guion y la plantilla de la observación de CE-001. Después
  PÁRATE. T223 no la haces tú: la hace la responsable con una persona real.
  No la simules ni la sustituyas por una medición automatizada.
- No sigas con T224 hasta que te diga que la plantilla de T223 está rellena.
- T224 rehace plan.md §8 con evidencias reales, principio por principio.
- T225 saca del inventario de pendientes solo los siete puntos que la V3 ha
  cerrado de verdad.

Una tarea cada vez, con su commit.

Cuando termines cada tarea y hagas su commit, explícame qué has hecho y por
qué. Es solo informativo: déjame el mensaje y sigue con la siguiente tarea.
```

**Al terminar, comprueba tú:**
- Que has hecho tú la observación de T223 y la plantilla recoge lo que viste
- Que `pnpm lint` y las dos suites pasan
- Que `specs/004-gastos-V4/pendientes-futuras-versiones.md` ya no lista lo que
  se ha cerrado, y sigue listando lo demás

---

## Sesión 7 · Hallazgos menores

Solo después de que la sesión 6 haya quedado aprobada. No tiene tareas de
`tasks.md`: recorre el registro `specs/003-gastos-V3/revisiones-v3/menores-V3.md`,
que el script ha ido rellenando durante toda la V3.

```
Lee AGENTS.md y specs/003-gastos-V3/revisiones-v3/menores-V3.md.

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

  T204: el 404 de la ruta de edición coincide con el del detalle (revisión F17)

Si no estás de acuerdo con alguno, dilo antes de tocar nada en lugar de
arreglarlo a medias.
```

## Algo no está especificado

Si el constructor se para y pregunta, la decisión es tuya, no suya. Si cambia
el alcance:

1. Decide tú qué quieres
2. Actualiza `specs/003-gastos-V3/spec.md` (y `DESIGN.md` §13 si es visual)
   **antes** de que escriba el código
3. Dile que continúe

Es el Principio VIII.

## El agente propone una migración o un cambio en el API

La V3 no cambia ni el esquema ni el contrato. Si lo propone:

```
No lo hagas. La V3 no cambia la base de datos ni el contrato del API. Dime qué
tarea te ha llevado a pensar que hace falta y por qué, y lo vemos antes de
tocar nada.
```

## El agente renombra cosas a «grupo» en el código

```
Para. Grupo, Categoría y Subcategoría son solo los textos de la interfaz
(RN-023). En el código, el API y packages/shared se sigue hablando de
categorías y niveles. Deshaz ese renombrado.
```

## Retomar una sesión interrumpida

```
Lee AGENTS.md y la fase correspondiente de specs/003-gastos-V3/tasks.md.

Mira git log para ver qué tareas están hechas. Dime en cuál nos quedamos y
sigue desde la siguiente.
```

## Si notas que el agente se ha perdido

Los síntomas: empieza a inventar funcionalidades, mezcla inglés y castellano en
los nombres, improvisa textos que no están en `DESIGN.md` §13, busca en la V3
algo que solo está en la V2 y concluye que no existe, o deja de comprobar los
criterios de terminación.

```
Párate. Vuelve a leer AGENTS.md y CONVENTIONS.md antes de seguir.
```

Si persiste, cierra la sesión y abre otra limpia desde la tarea en curso.

---

# Lo que no delegues

Cosas que conviene que compruebes tú, aunque el agente diga que están:

1. **Que no hay migraciones nuevas ni cambios en el contrato.**
   `git diff` de `apps/api/prisma/migrations/` y de
   `specs/002-gastos-V2/contracts/` tiene que salir vacío al cerrar la V3.
2. **Que `.env` no está en ningún commit y no ha cambiado.**
   `git log --all --full-history -- .env` debe salir vacío.
3. **La observación de CE-001 (T223).** Es tuya. Ningún agente puede hacerla.
4. **Los criterios de terminación de las cuatro tareas de control** (T196,
   T201, T204 y T212).
5. **Que las pruebas pasan de verdad.** Ejecútalas tú:
   `pnpm --filter api test` y `pnpm --filter web test`, varias veces la de la
   API.
6. **Las pantallas a 360 px y a 1280 px**, sobre todo lo nuevo: menú con
   Editar, botón de volver arriba, los dos selectores de madre y el árbol de
   «Mis categorías».
7. **La composición completa en `localhost:8080`**, al menos una vez: inicio
   de sesión, alta y que la sesión se mantiene.
