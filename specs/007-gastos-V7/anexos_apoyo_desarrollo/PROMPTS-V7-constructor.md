# Prompts de trabajo V7 · Constructor

> **Anexo de apoyo al desarrollo · no vinculante.** Es una guía visual para
> que la persona responsable vea, sesión a sesión, qué se va a hacer durante el
> desarrollo de la V7. No da instrucciones a ningún agente y no prevalece sobre
> nada: lo que hace el constructor lo deciden las skills de `.agents/skills/` y
> cómo funciona el flujo lo explica `flujo-desarrollo/README.md`. Si este
> fichero no coincide con ellos, mandan ellos. **Se puede borrar sin problema al
> cerrar la V7.**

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
| Revisor | Claude Code | `REVIEW.md` | No · ver `PROMPTS-V7-revisor.md` |

**Qué cambia respecto a la V6:**

- **La V7 publica la aplicación** en `https://puntoclaro.es`. Es la primera vez
  que hay un servidor, un dominio y datos reales.
- **Parte del trabajo lo haces tú** (tareas **[R]**, T351 a T359 y T366):
  contratar el VPS, los DNS, los secretos, las órdenes en el servidor y las
  pruebas con tus teléfonos. El constructor **no tiene acceso al servidor ni a
  los secretos**, ni debe pedírtelos: prepara las órdenes y comprueba desde
  fuera.
- **Sin migraciones y sin cambios en el contrato.** El contrato vigente sigue
  siendo el de la V6, y el `data-model.md`, el de la V5. `spec.md`,
  `research.md` y `plan.md` son de cambios, sobre la V6 y anteriores.
- Las tareas van de **T338 a T366** y las fases de la **40 a la 45**.
- **Una dependencia nueva, ya aprobada:** la imagen de Docker `caddy`, con
  etiqueta exacta (T347). Ningún paquete de npm.
- **Los pushes y las etiquetas los haces tú**, también las de publicación
  (`v1.0.0-rc.1`, `rc.2`, `v1.0.0`).

---

## Reparto en sesiones

Una sesión por fase, con contexto limpio. La fase 45 se parte en dos porque
sus pruebas en producción duran varios días (el recurrente de T358 se genera al
día siguiente).

| Sesión | Tareas | Qué queda hecho | Parada de revisión |
|---|---|---|---|
| 1 | T338–T342 | Fase 40: cabeceras sin versiones, manifiesto, detección y servicio de instalación, iconos y `Ventana` con alto natural | **Al cerrar T340** · cierre de fase 40 |
| 2 | T343–T346 | Fase 41: pie, portada con botón, ventana de pasos, pie en el inicio de sesión y el alta | Cierre de fase 41, con auditoría |
| 3 | T347–T349 | Fase 42: composición de producción, Caddy, recuperación automática y **ensayo local** | **Al cerrar T349** (punto de control y cierre de fase 42) |
| 4 | T350 | Fase 43: el procedimiento de publicación del `README.md`, **que lees tú antes de seguir** | **Al cerrar T350** (punto de control y cierre de fase 43) |
| 5 | T351–T356 | Fase 44: **contigo**. Servidor, DNS y secretos, `rc.1`, recuperación, `rc.2` y vuelta atrás, copia y restauración | Cierre de fase 44 (solo constancias) |
| 6 | T357–T359 | Fase 45, primera parte: **contigo y en tus teléfonos**. CE-001, recorrido en producción, instalación | — |
| 7 | T360–T366 | Fase 45, segunda parte: escenarios, CE-005, auditoría, constitución, inventario, `README.md` y `v1.0.0` | Cierre de fase 45, con auditoría (T362) |
| 8 | Registro de menores | Los hallazgos menores de toda la V7, corregidos | Verificación de menores |

**Una parada de revisión significa que el constructor se detiene** al hacer el
commit de esa tarea, se abre la revisión de punto de control y no se sigue hasta
corregir lo que salga.

**Tus paradas:**

1. **Al terminar la sesión 4**, lees el apartado 8 del `README.md` entero y lo
   das por bueno. Sin eso no se empieza la sesión 5.
2. **En la sesión 5**, cada tarea es tuya: el constructor te da las órdenes, tú
   las lanzas en el servidor y le cuentas qué ha pasado, **sin pegarle
   secretos, la IP ni tu correo**.
3. **Antes de que el constructor sondee tu servidor desde fuera** (puertos y
   SSH, T351 y T354), te pide permiso.
4. **En la sesión 6, nadie crea una cuenta en producción antes de CE-001**
   (T357). Tu cuenta real nace en la observación.

---

## Plantilla general

Para el primer mensaje de la V7:

```
Buenas. Vas a ser mi desarrollador para la versión 7 de una aplicación de
control de gastos que ya tiene la V6 terminada. La V7 publica la aplicación en
https://puntoclaro.es con Docker Compose y Caddy en un VPS, añade la
instalación como aplicación (manifiesto y un botón en la portada, solo en
teléfonos y tabletas) y un pie de página en las pantallas públicas. No toca el
contrato ni el esquema.

Parte del trabajo lo hago yo en el servidor: tú no tienes acceso a él ni a los
secretos de producción, y no me los pidas. En tasks.md esas tareas llevan [R].

Lee AGENTS.md entero, luego specs/constitution.md y la sección de
specs/007-gastos-V7/tasks.md correspondiente a las tareas de abajo.

Ojo: spec.md, research.md y plan.md de la V7 solo recogen lo que cambia
respecto a la V6 y anteriores. El contrato vigente es el de
specs/006-gastos-V6/. El data-model.md vigente es el de specs/005-gastos-V5/.

Vamos a trabajar las tareas por rangos.

Para cada una, en este orden:
1. Dime qué vas a hacer, en una frase.
2. Lee los requisitos que la tarea referencia (spec.md de la V7 y, si no
   están, los de la V6 a la V2) y, según toque, plan.md, research.md o el
   apartado de DESIGN.md.
3. Impleméntala. Solo eso: nada que no esté en el requisito.
4. Comprueba su criterio de terminación (la línea que empieza por ✓) y
   dime si se cumple o no.
5. Haz el commit con el identificador delante. Sin push.

No pases a la siguiente tarea hasta cerrar la anterior.

Si algo no está especificado, PÁRATE y dímelo. No lo decidas por tu cuenta.

Cuando hayas leído la documentación indicada y entendido cómo debes trabajar,
avísame para que te dé el OK y empecemos.
```

Para cada sesión siguiente, si no hay un prompt específico abajo:

```
Lee AGENTS.md entero, luego specs/constitution.md y la sección de
specs/007-gastos-V7/tasks.md correspondiente a las tareas de abajo.

Trabajamos las tareas [RANGO].

Para cada una, en este orden:
1. Dime qué vas a hacer, en una frase.
2. Lee los requisitos que la tarea referencia y, según toque, plan.md,
   research.md o el apartado de DESIGN.md.
3. Impleméntala. Solo eso.
4. Comprueba su criterio de terminación y dime si se cumple o no.
5. Haz el commit con el identificador delante. Sin push.

No pases a la siguiente tarea hasta cerrar la anterior.

Si algo no está especificado, PÁRATE y dímelo. No lo decidas por tu cuenta.

Cuando termines cada tarea y hagas su commit, explícame qué has hecho y por
qué. Es solo informativo: déjame el mensaje y sigue con la siguiente tarea.
```

---

## Sesión 1 · Fase 40, base (T338–T342)

```
Lee AGENTS.md, specs/constitution.md, la Fase 40 de specs/007-gastos-V7/tasks.md,
los apartados 2 y 5 de specs/007-gastos-V7/plan.md, las decisiones D-64 y D-66
de su research.md, RF-233 a RF-236 de su spec.md y DESIGN.md §2.2, §8.9, §8.29
y §12.2.

Tareas T338 a T342.

Cosas críticas en esta fase:
- T338: X-Powered-By fuera y probado en respuestas de éxito y de error;
  server_tokens off en nginx.
- T339: los iconos se COPIAN de specs/004-gastos-V4/logotipo/web/ sin tocarlos.
  El manifiesto con TODOS los campos de D-66, related_applications incluido.
- T340: función PURA, sin window ni navigator dentro. Decide por el
  dispositivo, NUNCA por la anchura. El iPad se presenta como un Mac: se
  distingue por la pantalla táctil. Una prueba por fila de D-66 y por cada caso
  de su criterio.
- T341: el servicio se crea al ARRANCAR la aplicación, no al entrar en la
  portada, o se pierde beforeinstallprompt. Sin service worker y sin
  navigator.install().
- T342: Ventana con alto natural sin cambiar las ventanas que ya existen.

Para y avísame al hacer el commit de T340: es un punto de control y el revisor
tiene que verla antes de seguir.

Una tarea cada vez, con su commit.

Cuando termines cada tarea y hagas su commit, explícame qué has hecho y por
qué. Es solo informativo: déjame el mensaje y sigue con la siguiente tarea.
```

**Al terminar, comprueba tú:**
- Que no ha aparecido ningún paquete nuevo en `package.json` ni ninguna
  migración
- En Chrome, DevTools › Application › Manifest: sin errores y con los iconos
- Que `curl -I` contra la API ya no muestra `X-Powered-By`

---

## Sesión 2 · Fase 41, pantallas públicas (T343–T346)

```
Lee AGENTS.md, specs/constitution.md, la Fase 41 de specs/007-gastos-V7/tasks.md,
los apartados 2.3 a 2.5 y 5 de specs/007-gastos-V7/plan.md, RF-234 a RF-237 de
su spec.md, la decisión D-66 de su research.md y DESIGN.md §8.28, §8.29, §9.5,
§9.6, §11.5 y §13. La maqueta specs/007-gastos-V7/maquetas/instalar-y-pie.html
es solo referencia: manda DESIGN.md.

Tareas T343 a T346.

Cosas críticas en esta fase:
- El pie: SIN línea ni fondo, del tamaño de «Tus datos solo tuyos.»; en móvil
  el texto corto (sin «Proyecto académico») con los iconos DEBAJO; en
  escritorio el largo centrado y los iconos a la derecha. Nunca con la sesión
  iniciada.
- La portada: 40 px entre la cabecera y la ilustración en móvil; el botón a
  24 px de «Iniciar sesión». Nada más de la portada cambia: la ilustración y
  sus movimientos de ejemplo se quedan como están.
- T345: la portada pasa a ruta de diseño. TODAS las direcciones que ya existen
  tienen que seguir llegando donde llegaban: pruébalo en app.routes.spec.ts.
- Los pasos de Apple y de Android con los textos EXACTOS de DESIGN.md §11.5.
- Comprueba a 360, 1024 y 1280 px, y el botón emulando Android, iPhone, iPad y
  un ordenador con la ventana estrecha.

Una tarea cada vez, con su commit.
```

**Al terminar, comprueba tú:**
- La portada en tu móvil (en desarrollo) y en el ordenador: con botón en el
  móvil, sin botón en el ordenador aunque estreches la ventana
- Los pasos de instalación: abrir, cerrar con «Entendido» y con Atrás
- El pie en la portada, el inicio de sesión y el alta, y que no sale dentro de
  la aplicación

---

## Sesión 3 · Fase 42, ficheros de despliegue (T347–T349)

```
Lee AGENTS.md, specs/constitution.md, la Fase 42 de specs/007-gastos-V7/tasks.md,
los apartados 3.1, 3.2 y 4 de specs/007-gastos-V7/plan.md, las decisiones D-56
a D-58, D-60, D-63, D-65 y D-67 de su research.md, y RF-238, RF-239 y RF-241 de
su spec.md.

Tareas T347 a T349.

Cosas críticas en esta fase:
- T347: SOLO caddy publica puertos. Caddy recibe SOLO DOMINIO y CORREO_ACME,
  no el .env.produccion entero. Etiqueta EXACTA de caddy:2.11.x-alpine,
  consultada en Docker Hub y anotada con la fecha; nunca caddy:2 ni latest.
  .env.produccion.example con valores ficticios y .env.produccion en
  .gitignore.
- T348: la comprobación de salud va a /api/health, NO a /ready (Neon tiene que
  poder suspenderse).
- T349: el ensayo es contra el PostgreSQL LOCAL. Nunca contra Neon. El cuelgue
  se simula con docker kill --signal=STOP desde fuera del contenedor.
  Al terminar, borra los contenedores, las imágenes y el fichero de ensayo.

Para y avísame al hacer el commit de T349: es un punto de control.

Una tarea cada vez, con su commit.
```

**Al terminar, comprueba tú:**
- `git status`: ningún `.env.produccion` ni fichero de ensayo pendiente
- `docker ps`: nada del ensayo sigue corriendo
- Que `.env.produccion.example` no tiene ningún valor real

---

## Sesión 4 · Fase 43, procedimiento (T350)

```
Lee AGENTS.md, specs/constitution.md, la Fase 43 de specs/007-gastos-V7/tasks.md,
el apartado 3 de specs/007-gastos-V7/plan.md y las decisiones D-59, D-61, D-62
y D-63 de su research.md.

Tarea T350.

Cosas críticas:
- El apartado 8 del README.md lo voy a seguir yo, sin ayuda, en un servidor
  expuesto. Cada paso: qué hace, la orden exacta y cómo compruebo que ha ido
  bien.
- Ninguna orden con valores reales salvo el dominio. Donde haga falta un
  secreto, un marcador que relleno yo en mi terminal.
- SSH: comprobar en una SEGUNDA sesión antes de cerrar la primera, para no
  quedarme fuera.
- La copia de D-61 antes de migrar, con su restauración y el aviso de que el
  volcado tiene datos personales. Ningún migrate reset.
- Volver a la versión anterior, escrito.
- Un apartado «Qué hacer si»: el certificado no sale, la migración falla, la
  API no arranca, el disco se llena.

Para y avísame al hacer el commit de T350: es un punto de control, y además lo
tengo que leer yo antes de seguir.
```

**Al terminar, comprueba tú:**
- **Lee el apartado 8 entero**, como si no supieras nada del proyecto. Si una
  orden no la entiendes, pídele que la explique en el propio `README.md`.
- Que no hay ningún valor real salvo `puntoclaro.es`
- Dale el visto bueno por escrito: queda en la constancia de T350

---

## Sesión 5 · Fase 44, primera publicación, contigo (T351–T356)

Antes de empezar: el VPS de Contabo contratado y el acceso inicial que te
mandaron, a mano (no se lo des al agente).

```
Lee AGENTS.md, la Fase 44 de specs/007-gastos-V7/tasks.md, el apartado 8 del
README.md y el apartado 3 de specs/007-gastos-V7/plan.md.

Tareas T351 a T356. Son todas [R]: las ejecuto yo en el servidor, en
DonDominio y en Neon.

Cómo vamos a trabajar:
- Para cada paso, dame la orden exacta del README.md. Yo la lanzo y te cuento
  qué ha pasado.
- NO me pidas secretos, la IP del servidor ni mi correo. Si una orden los
  necesita, pon un marcador y lo relleno yo. Si te pego algo así por error, no
  lo repitas ni lo escribas en ningún sitio, y avísame.
- Antes de sondear mi servidor desde fuera (puertos, SSH), pídeme permiso.
- Lo que se pueda comprobar desde fuera (DNS, certificado, redirecciones,
  cabeceras), compruébalo tú y enséñame el resultado.
- Si un paso del README.md no funciona tal cual, corrígelo en el README.md en
  la misma tarea.
- Las etiquetas v1.0.0-rc.1 y rc.2 las creo y las subo yo.
- Constancia de cada tarea sin valores secretos, sin IP y sin mi correo.

Una tarea cada vez, con su commit (constancia y correcciones del README.md).
```

**Al terminar, comprueba tú:**
- `https://puntoclaro.es` desde tu móvil y tu ordenador, con candado
- `http://puntoclaro.es` y `www.puntoclaro.es` acaban en `https://puntoclaro.es`
- En las constancias de `tasks.md`: ninguna IP, cadena, clave ni correo
- La rama `copia-antes-v1.0.0-rc.1` en la consola de Neon y el volcado
  guardado o borrado con cuidado

---

## Sesión 6 · Fase 45, validación en producción, contigo (T357–T359)

Dura varios días: el recurrente de T358 se genera al día siguiente. Puedes
cerrar la sesión entre medias y retomarla con el prompt de «Retomar».

```
Lee AGENTS.md, specs/constitution.md, las tareas T357 a T359 de
specs/007-gastos-V7/tasks.md, CE-001, CE-022 y CE-023 de su spec.md y DP-141
de sus decisiones-previas.md.

Tareas T357 a T359. Son [R]: las hago yo en producción y con mis teléfonos.

Cosas críticas:
- T357 va PRIMERO: nadie crea una cuenta en producción antes. Dos
  observaciones en teléfonos físicos: yo, con mi cuenta real, y una persona
  que no conoce la aplicación, a la que observo sin ayudar y que da de baja su
  cuenta al terminar. CE-001 se acredita con SU medida. En la constancia,
  ningún dato personal suyo.
- T358 con DOS cuentas de prueba, que se dan de baja al terminar. El
  recurrente se comprueba al día siguiente.
- T359 en un Android y un iPhone reales, y en el ordenador sin botón.
- Prepárame una hoja para anotar cada observación (tiempo, dispositivo,
  dificultades) y una lista de pasos para T358 y T359.

Una tarea cada vez, con su commit (la constancia).
```

**Al terminar, comprueba tú:**
- Que la persona observada dio de baja su cuenta y que no queda nada suyo
- Que las dos cuentas de prueba de T358 ya no existen
- Que tu cuenta real sigue ahí, con tus datos

---

## Sesión 7 · Fase 45, cierre (T360–T366)

```
Lee AGENTS.md, specs/constitution.md, las tareas T360 a T366 de
specs/007-gastos-V7/tasks.md y los apartados 5 y 6 de
specs/007-gastos-V7/plan.md.

Tareas T360 a T366.

Cosas críticas:
- T361 se mide en navegador real; anota el método.
- T362: la auditoría descarta solo las reglas de DESIGN.md §10.5.
- T363 rehace plan.md §6 con evidencias reales, también de producción, contra
  la constitución 1.4.0, con los diez principios.
- T364: el inventario pasa a specs/008-gastos-V8/ con git mv, en un commit
  propio.
- T366 es [R]: la etiqueta v1.0.0 la creo y la publico yo siguiendo el
  README.md; tú compruebas desde fuera.

Una tarea cada vez, con su commit.
```

**Al terminar, comprueba tú:**
- Que `https://puntoclaro.es` sirve `v1.0.0`
- Que el inventario está en `specs/008-…/` y dice lo que tiene que decir

---

## Sesión 8 · Hallazgos menores

Solo después de que la sesión 7 haya quedado aprobada. Recorre el registro
`specs/007-gastos-V7/revisiones-v7/menores-V7.md`, que el script habrá ido
rellenando durante toda la V7.

```
Lee AGENTS.md y specs/007-gastos-V7/revisiones-v7/menores-V7.md.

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
- que los «No aplica» tienen un motivo que te convence;
- **si una corrección toca código, publícala** como una versión nueva
  (`v1.0.1`) siguiendo el `README.md`: producción tiene que llevar lo
  corregido.

---

# Situaciones

## Arreglar hallazgos de revisión

Al constructor, pegando el informe:

```
El revisor ha encontrado esto:

[PEGAR EL INFORME]

Corrige los hallazgos de uno en uno, el más grave primero. Un commit por
hallazgo, con el identificador de la tarea afectada y nota de revisión:

  T344: el botón de instalar no deja hueco cuando no se muestra (revisión F41)

Si no estás de acuerdo con alguno, dilo antes de tocar nada en lugar de
arreglarlo a medias.
```

## Algo no está especificado

Si el constructor se para y pregunta, la decisión es tuya. Si cambia el alcance
o el diseño:

1. Decide tú qué quieres
2. Actualiza `specs/007-gastos-V7/spec.md` y, según toque, `DESIGN.md` o
   `plan.md`, **antes** de que escriba el código
3. Dile que continúe

Es el Principio VIII.

## El agente te pide un secreto, la IP o acceso al servidor

```
No. No tienes acceso al servidor ni a los secretos, y no los necesitas: dame
la orden con un marcador y la completo yo en mi terminal. Si necesitas saber
algo del resultado, te digo qué ha salido sin los valores.
```

## Pegaste un secreto en la conversación por error

```
Te acabo de pegar un dato que no debías ver. No lo repitas, no lo escribas en
ningún fichero ni en ninguna constancia, y sigue como si no lo tuvieras.
```

Después, según lo que fuera: cambia la contraseña en Neon, genera otra
`JWT_SECRET` o rota la clave SSH. Una cadena o una clave que ha salido de tu
equipo se da por comprometida.

## El agente propone una migración, `prisma migrate reset` o tocar Neon

```
No lo hagas. La V7 no tiene migraciones, y Neon producción tiene datos reales:
solo la tocan la API publicada y yo desde el servidor. El ensayo va contra la
base local. Dime qué tarea te ha llevado a pensar que hace falta.
```

## El agente quiere un service worker, Kubernetes u otra dependencia

```
Para. La única dependencia nueva de la V7 es la imagen caddy con etiqueta
exacta (plan.md §1). Sin service worker (D-66) y sin Kubernetes (DP-134).
Explícame qué problema resuelve lo que propones y lo decido yo.
```

## El agente decide el botón de instalar por la anchura

```
Para. El botón lo decide el dispositivo, con la función de detección de T340
(D-66), nunca esEscritorio ni una media query. En un ordenador con la ventana
estrecha no tiene que salir.
```

## Algo falla en el servidor

```
Ha fallado esto: [COPIA EL ERROR, QUITANDO IP, CADENAS Y CLAVES].

Busca en el apartado «Qué hacer si» del README.md. Si no está, dime qué
comprobarías y en qué orden, sin tocar nada aún, y añádelo al README.md cuando
lo resolvamos.
```

## Retomar una sesión interrumpida

```
Lee AGENTS.md y la fase correspondiente de specs/007-gastos-V7/tasks.md.

Mira git log para ver qué tareas están hechas. Dime en cuál nos quedamos y
sigue desde la siguiente.
```

## Si notas que el agente se ha perdido

Los síntomas:
- te pide secretos o la IP, o quiere entrar al servidor;
- usa Neon para ensayar;
- publica puertos en `web` o en `api`;
- decide el botón por la anchura;
- propone un service worker o una migración;
- inventa textos que no están en `DESIGN.md`;
- deja de comprobar los criterios.

```
Párate. Vuelve a leer AGENTS.md, CONVENTIONS.md y el apartado 15 de DESIGN.md
antes de seguir.
```

Si persiste, cierra la sesión y abre otra limpia desde la tarea en curso.

---

# Lo que no delegues

Cosas que conviene que compruebes tú, aunque el agente diga que están:

1. **Que ningún secreto, IP ni correo** está en el repositorio, en el
   `README.md` ni en una constancia. Míralo tú en cada fase.
2. **Que `.env.produccion` está en `.gitignore`** y que en el servidor tiene
   permisos `600`.
3. **Que no hay migraciones nuevas** ni cambios en el contrato.
4. **Las dependencias:** solo la imagen `caddy` con etiqueta exacta.
5. **Los criterios de los tres puntos de control** (T340, T349 y T350).
6. **Que las pruebas pasan de verdad.** Ejecútalas tú:
   `pnpm --filter api test` y `pnpm --filter web test`.
7. **El procedimiento del `README.md`**, leído entero por ti antes de la
   sesión 5.
8. **Que SSH sin contraseña funciona** en una segunda sesión antes de cerrar la
   primera.
9. **La copia antes de migrar**, cada vez que una versión traiga migraciones.
10. **La instalación en tus dos teléfonos** y el botón ausente en el ordenador.
11. **CE-001 con la persona que no conoce la aplicación**, sin ayudarla.

---

## Sesiones de la 7.1.0 (2026-12-18)

Las siete incidencias de `bugs-produccion.md`. Una sesión cada vez, con contexto
limpio y en orden. El detalle está en `flujo-desarrollo/versiones/V7/sesiones.md`.

| Sesión | Tareas | Qué queda hecho | Parada de revisión |
|---|---|---|---|
| 9 | T367–T368 | El difuminado de iOS, **contigo y tu iPhone** | — |
| 10 | T369–T371 | Letra de los campos, teclado y redirección con sesión | **Al cerrar T371** |
| 11 | T372–T375 | Pasos por navegador, menú de la cuenta y mensaje centrado | **Al cerrar T372** |
| 12 | T376–T378 | Pruebas, medidas, auditoría y documentos | Cierre de fase 46 |
| 13 | Menores de la fase 46 | Registro sin pendientes, antes de publicar | Verificación de menores |
| 14 | T379–T381 | `v1.1.0` publicada y comprobada, **contigo** | Cierre de fase 47 |

### Sesión 9

```
/construir-sesion 9

La responsable ha aprobado la especificación 7.1.0. T367 es [R]: la hacemos juntos, paso a paso, con mi iPhone. Prepara cada variante sin commit, dime qué abrir y qué mirar, y espera mi respuesta antes de la siguiente. Empieza por reproducir el difuminado sin cambios. No te voy a dar la IP de mi red: escríbela como <IP_DE_MI_PC>.
```

### Sesión 10

```
/construir-sesion 10

T367 y T368 están cerradas. Para al cerrar T371: es punto de control. No sigas con la sesión 11.
```

### Sesión 11

```
/construir-sesion 11

T371 está aprobada. Antes de T372, haz la corrección anotada en T369: los marcadores de categoría y subcategoría pasan a «Elige una (opcional)» (DESIGN.md §11.1), en un commit propio «T369: … (revisión sesión 10)». Después sigue con T372 y para al cerrarla, que es punto de control. Sigue con T373 cuando quede aprobada.
```

### Sesión 12

```
/construir-sesion 12

Al terminar T378, lanza el cierre de la fase 46. Lo que solo se puede ver en un teléfono, dilo y déjalo para T380. No publiques nada.
```

### Sesión 13

```
/construir-sesion 13

La fase 46 está aprobada. Recorre las filas pendientes del registro de menores y lanza su verificación. Cuando quede aprobada, dímelo: publico yo en la sesión 14.
```

### Sesión 14

```
/construir-sesion 14

Todas las tareas son [R]. Prepara las órdenes de v1.1.0-rc.1 con el README.md, apartado 8, y PARA antes de cada push y cada etiqueta: los hago yo. En T380 pídeme el resultado de CE-025 punto por punto.
```
