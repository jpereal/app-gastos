# Sesiones de la V7

Lo lee la skill `construir-sesion` (apartado 1), con la V7 como versión activa
en `flujo-desarrollo/flujo.config.json`. Las rutas son relativas al
repositorio. Las fases van de la 40 a la 47 y las tareas de T338 a T381
(`specs/007-gastos-V7/tasks.md`).

**Formas de los documentos** (DP-70):

- `spec.md`, `research.md` y `plan.md` de `specs/007-gastos-V7/` **solo recogen
  lo que cambia** respecto a la V6 (`specs/006-gastos-V6/`), que se apoya en la
  V5, la V4, la V3 y la V2. Lo que no aparece en la V7 búscalo en esas
  versiones antes de suponer que no existe.
- **El contrato vigente es el de la V6** (`specs/006-gastos-V6/contracts/`),
  completo. La V7 no lo cambia.
- **`data-model.md` vigente es el de la V5**, completo. La V7 no lo cambia.
- **`DESIGN.md` 3.5.0**, completo, es la referencia de todo lo visual, textos
  incluidos (§11; los de la V7, en §11.5).

**En toda la V7:**

- La V7 **publica la aplicación** en `https://puntoclaro.es`. Se tocan una
  línea de la API, la web, la imagen web, ficheros de despliegue nuevos y el
  `README.md`.
- **No hay migraciones ni cambios en `schema.prisma` ni en el contrato.** Si
  algo te pide una, o `prisma migrate reset`, para y díselo a la persona.
- Dependencias: solo la imagen de Docker `caddy`, con etiqueta exacta, en
  T347. Ningún paquete de npm.
- **No tienes acceso al servidor ni a los secretos de producción, y no los
  pides.** Las tareas **[R]** (T351 a T359, T366, T367 y T379 a T381) las ejecuta la persona:
  tú preparas las órdenes del `README.md`, compruebas desde fuera lo que se
  pueda y anotas la constancia que ella te dé.
- **Ningún secreto, IP del servidor ni correo de la persona** en un fichero,
  en un commit ni en una constancia. Si la persona te pega uno por error, no lo
  repitas ni lo escribas, y díselo.
- **Antes de sondear el servidor desde fuera** (puertos, SSH), pide permiso a
  la persona.
- **Sin push ni etiquetas**: los hace la persona.
- **Neon no se toca desde tu equipo.** El ensayo de T349 va contra el
  PostgreSQL local. Las pruebas, nunca contra Neon.
- Lo que tocas en la web sigue `DESIGN.md` 3.5.0, sin valores arbitrarios, y se
  comprueba a 360, 1024 y 1280 px, con teclado y con movimiento reducido. El
  botón de instalar, además, emulando un teléfono Android, un iPhone, un iPad y
  un ordenador con la ventana estrecha.

| Sesión | Tareas | Fase | Puntos de control | ¿Cierra fase? |
|---|---|---|---|---|
| 1 | T338–T342 | 40 | T340 | **Sí, fase 40** |
| 2 | T343–T346 | 41 | — | **Sí, fase 41** |
| 3 | T347–T349 | 42 | T349 | **Sí, fase 42** |
| 4 | T350 | 43 | T350 | **Sí, fase 43** · al terminar, la persona lee el `README.md` |
| 5 | T351–T356 | 44 | — | **Sí, fase 44** · todas [R], con la persona |
| 6 | T357–T359 | 45 (primera parte) | — | No · todas [R], durante varios días |
| 7 | T360–T366 | 45 (segunda parte) | — | **Sí, fase 45** · T366 es [R] |
| 8 | Registro de menores de las fases 40 a 45 | — | — | Cerrada |
| 9 | T367–T368 | 46 (diagnóstico) | — | No · T367 es [R], con la persona y su iPhone |
| 10 | T369–T371 | 46 (campos y sesión) | T371 | No |
| 11 | T372–T375 | 46 (instalación y mensaje) | T372 | No |
| 12 | T376–T378 | 46 (comprobación y documentos) | — | **Sí, fase 46** |
| 13 | Registro de menores de la fase 46 | — | — | Antes de publicar |
| 14 | T379–T381 | 47 | — | **Sí, fase 47** · todas [R]. Cierra la V7 |

Las sesiones 1 a 8 están terminadas: la aplicación está publicada en `v1.0.1`.

---

## Sesión 1 · Fase 40, base (T338–T342)

**Leer:** `specs/007-gastos-V7/plan.md` §2 y §5, `research.md` de la V7, D-64 y
D-66, RF-233 a RF-236 de la spec de la V7 y `DESIGN.md` §2.2, §8.9, §8.29 y
§12.2.

- T338: `X-Powered-By` fuera, probado en éxito, `404` y `401`;
  `server_tokens off`.
- T339: los iconos se **copian** de `specs/004-gastos-V4/logotipo/web/` sin
  tocarlos. El manifiesto con **todos** los campos de D-66,
  `related_applications` incluido.
- **T340: función pura**, sin `window` ni `navigator` dentro. Decide por el
  dispositivo, **nunca por la anchura**. El iPad se presenta como un Mac: se
  distingue por `maxTouchPoints`. Una prueba por fila de D-66 y por cada caso
  del criterio.
- T341: el servicio se crea **al arrancar la aplicación**, no al entrar en la
  portada, o se pierde `beforeinstallprompt`. Sin service worker y sin
  `navigator.install()`.
- T342: `Ventana` con alto natural sin cambiar las ventanas existentes.

## Sesión 2 · Fase 41, pantallas públicas (T343–T346)

**Leer:** `plan.md` §2.3 a §2.5 y §5, `research.md` de la V7, D-66, RF-234 a
RF-237 de la spec de la V7 y `DESIGN.md` §8.28, §8.29, §9.5, §9.6, §11.5 y §13.
La maqueta `specs/007-gastos-V7/maquetas/instalar-y-pie.html` es solo
referencia: manda `DESIGN.md`.

- El pie: **sin línea ni fondo**, del tamaño de «Tus datos solo tuyos.»; en
  móvil el texto corto (sin «Proyecto académico») con los iconos **debajo**; en
  escritorio el largo centrado y los iconos a la derecha. **Nunca con la sesión
  iniciada.**
- La portada: 40 px entre la cabecera y la ilustración en móvil; el botón a
  24 px de «Iniciar sesión». **Nada más de la portada cambia**: la ilustración
  y sus movimientos de ejemplo se quedan como están.
- **T345:** la portada pasa a ruta de diseño. **Todas las direcciones que ya
  existen tienen que seguir llegando donde llegaban**, probado en
  `app.routes.spec.ts`.
- Los pasos de Apple y de Android con los textos **exactos** de §11.5.
- **M-01 del registro de menores se resuelve en T345** (decidido por la persona
  el 2026-12-08): `Ventana` admite un tercer ancho de 480 px para los pasos en
  escritorio, con su prueba y sin cambiar las ventanas existentes. T345 ya
  incluye `shared/ventana/` entre sus ficheros. En el registro, su Estado pasa a
  «Corregido · <hash corto>» en el mismo commit de T345.

## Sesión 3 · Fase 42, ficheros de despliegue (T347–T349)

**Leer:** `plan.md` §3.1, §3.2 y §4, `research.md` de la V7, D-56 a D-58, D-60,
D-63, D-65 y D-67, y RF-238, RF-239 y RF-241 de la spec de la V7.

- T347: **solo `caddy` publica puertos.** Caddy recibe **solo** `DOMINIO` y
  `CORREO_ACME`, no el `.env.produccion` entero. Etiqueta **exacta** de
  `caddy:2.11.x-alpine`, consultada en Docker Hub y anotada con la fecha;
  nunca `caddy:2` ni `latest`. `.env.produccion.example` con valores
  ficticios; `.env.produccion` en `.gitignore`.
- T348: la comprobación de salud va a `/api/health`, **no** a `/ready`.
- **T349: el ensayo es contra el PostgreSQL local. Nunca contra Neon.** El
  cuelgue se simula con `docker kill --signal=STOP` desde fuera del
  contenedor. Imágenes construidas después del último commit de código. Al
  terminar, borra los contenedores, las imágenes y el fichero de ensayo.

## Sesión 4 · Fase 43, procedimiento (T350)

**Leer:** `plan.md` §3, `research.md` de la V7, D-59, D-61, D-62 y D-63.

- El apartado 8 del `README.md` lo seguirá la persona, sin ayuda, en un
  servidor expuesto. Cada paso: qué hace, la orden exacta y cómo se comprueba.
- Ninguna orden con valores reales salvo el dominio. Donde haga falta un
  secreto, un marcador que la persona rellena en su terminal.
- SSH: comprobar en una **segunda sesión antes de cerrar la primera**.
- La copia de D-61 antes de migrar, con su restauración y el aviso de que el
  volcado tiene datos personales. **Ningún `migrate reset`.**
- Volver a la versión anterior, escrito. Un apartado «Qué hacer si».
- **Al terminar, para:** la persona lee el apartado 8 entero y lo da por bueno.
  Su visto bueno va a la constancia de T350, en el mismo commit o en uno
  posterior con «T350:». Sin él no se empieza la sesión 5.

## Sesión 5 · Fase 44, primera publicación (T351–T356)

**Leer:** `plan.md` §3, el apartado 8 del `README.md` y la fase 44 de
`tasks.md`.

**Todas las tareas son [R].** Cómo se trabaja:

- Para cada paso, da a la persona la orden exacta del `README.md`. Ella la
  lanza y te cuenta qué ha pasado.
- **No pidas secretos, la IP ni su correo.** Si una orden los necesita, pon un
  marcador.
- Lo que se pueda comprobar desde fuera (DNS, certificado, redirecciones,
  cabeceras, HSTS), compruébalo tú desde el equipo y enséñale el resultado.
  **Antes de sondear puertos o SSH, pide permiso.**
- Si un paso del `README.md` no funciona tal cual, corrígelo en el
  `README.md` en la misma tarea.
- Las etiquetas `v1.0.0-rc.1` y `rc.2` las crea y las sube la persona.
- Cada tarea, un commit con su constancia y las correcciones del `README.md`:
  **sin valores secretos, IP ni correo**.
- **No se crea ninguna cuenta en producción** en esta sesión (CE-001 va en la
  sesión 6).
- Si la persona tiene que parar a mitad (por ejemplo, esperando a que
  propaguen los DNS), deja la tarea sin commit y retómala con la skill.

## Sesión 6 · Fase 45, validación en producción (T357–T359)

**Leer:** las tareas T357 a T359 de `tasks.md`, CE-001, CE-022 y CE-023 de la
spec de la V7 y DP-141 de sus decisiones previas.

**Todas las tareas son [R]** y duran **varios días**: el recurrente de T358 se
genera al día siguiente. La persona puede cerrar la conversación entre medias y
retomarla con la skill.

- **T357 va primero: nadie crea una cuenta en producción antes.** Dos
  observaciones en teléfonos físicos: la persona, con su cuenta real, y una
  persona que no conoce la aplicación, observada sin ayudarla, que da de baja su
  cuenta al terminar. CE-001 se acredita con **su** medida. **En la
  constancia, ningún dato personal suyo.**
- Prepara a la persona una hoja para anotar cada observación (tiempo,
  dispositivo, dificultades) y una lista de pasos para T358 y T359.
- T358 con **dos cuentas de prueba**, que se dan de baja al terminar.
- T359 en un Android y un iPhone reales, y en un ordenador sin botón.
- **No cierra fase**: el cierre de la fase 45 es al final de la sesión 7. No
  lances al revisor al terminar esta sesión.

## Sesión 7 · Fase 45, cierre (T360–T366)

**Leer:** las tareas T360 a T366 de `tasks.md` y `plan.md` §5 y §6.

- T360: cada escenario de HU-10 con al menos una prueba que pase y la
  correspondencia anotada.
- T361 se mide **en navegador real**; anota el método.
- T362: auditoría de web-design-guidelines; descarta solo las reglas de
  `DESIGN.md` §10.5.
- T363 rehace `plan.md` §6 con evidencias reales, también de producción,
  contra la constitución 1.4.0, con los diez principios.
- T364: el inventario pasa a `specs/008-gastos-V8/` con `git mv`, en un commit
  propio, y después se actualiza.
- **T366 es [R]:** la persona crea y publica `v1.0.0` siguiendo el `README.md`;
  tú compruebas desde fuera.
- Al terminar, el cierre de la fase 45 cubre `T357-T366`.

## Sesión 8 · Hallazgos menores

**Leer:** `specs/007-gastos-V7/revisiones-v7/menores-V7.md` y, para cada fila,
el informe de su columna Informe.

**Decisiones de la persona sobre menores ya registrados:**

- **M-01:** se resuelve en T345 (sesión 2). Si llega aquí sin corregir, es un
  olvido de esa sesión.
- **M-11:** «Corregido · 7c8861f» (documentos actualizados a `v1.0.x` por la
  persona el 2026-12-10).
- **M-12:** la dirección real del repositorio en el `README.md` es correcta
  (repositorio público, decisión de la persona); solo se cambia la ruta fija
  `C:\Users\Usuario\.ssh\config` por `$env:USERPROFILE\.ssh\config`.
- **M-02** (decidido el 2026-12-17, tras `verificacion-menores-r1.md`): en una
  tableta en horizontal, «Instalar la aplicación» va en la fila de botones, a
  24 px de «Iniciar sesión», si cabe en la columna; si no cabe (como a 1024 px),
  pasa a una segunda línea debajo, sin partir la etiqueta y a 24 px de la fila.
  Recogido en `DESIGN.md` 3.4.2 (§9.5 y §13).
- **M-05** (decidido el 2026-12-17): `../.env.produccion` sigue siendo opcional en
  la composición, para que el `config` del revisor funcione con el ejemplo; el
  `README.md`, apartado 8, explica por qué y cómo se reconoce que falta.

- Solo después de que la sesión 7 haya quedado aprobada.
- El procedimiento está en el apartado 8 de la skill `construir-sesion`.
- Cada corrección en el commit de la tarea afectada, con `(revisión menores)`.
  No es alcance nuevo: no hay tareas nuevas en `tasks.md`.
- Un menor que ya no aplica se marca, no se «arregla».
- Cada corrección lleva sus pruebas en el mismo commit.
- Los de formato de commit se marcan «No aplica · el historial no se
  reescribe».
- **Si alguna corrección toca código, díselo a la persona al terminar:** hay
  que publicarla como una versión nueva (`v1.0.1`) siguiendo el `README.md`.
- Si el registro es largo, se parte en bloques por zonas, cada uno en una
  conversación nueva, y solo el último lanza `verificacion menores`. Los
  bloques se añaden aquí antes de empezar.

---

## Fase 46 · Lo común a las sesiones 9 a 12

- Especificación **7.1.0**. Origen: `bugs-produccion.md`; si contradice a
  `spec.md`, `research.md` o `DESIGN.md`, mandan estos.
- **Solo la web y la documentación.** Ni API, ni contrato, ni esquema, ni
  ficheros de despliegue, ni dependencias, ni service worker.
- No se toca la etiqueta `viewport` para quitar el zoom.
- La aplicación publicada no se usa para probar hasta la sesión 14.

## Sesión 9 · Fase 46, diagnóstico y separación superior (T367–T368)

**Leer:** RF-245, D-70, `DESIGN.md` §8.30 y la incidencia 3 de
`bugs-produccion.md`.

- **T367 es [R]** y va paso a paso con la persona. Tú preparas cada variante en el
  árbol de trabajo, **sin commit**, y ella mira el iPhone. La web se sirve en la
  red de casa con `pnpm --filter web start --host 0.0.0.0`; la dirección la busca
  ella y **no te la dice ni la escribes**. Si Windows pregunta por el cortafuegos,
  solo redes privadas, y lo decide ella.
- Primero, reproducir el fallo **sin cambios**. Si no se reproduce así, para.
- Una variante cada vez y en el orden de D-70. No mezcles dos.
- Con la portada y `/login` basta: no hace falta la API ni una cuenta.
- T368: solo la variante elegida, la separación de 15 px, sin franjas. Retira lo
  que quede de las otras.
- **Cuidado con la pantalla principal:** `pt-2` anula a `pt-safe` en su cabecera.
  Ponlos en elementos distintos (D-70).

## Sesión 10 · Fase 46, campos y sesión (T369–T371)

**Leer:** RF-242 a RF-244, D-68, D-69 y D-71, y `DESIGN.md` §8.12, §8.13, §8.25 y
§10.4.

- T369: en las clases compartidas, no pantalla a pantalla. Busca después los campos
  con clases propias.
- T370: `enterkeyhint` solo cambia la etiqueta; sin tratar Intro, «Siguiente»
  **envía el formulario**. La tabla de §8.12 es la lista completa.
- **T371, punto de control:** la sesión tiene que estar limpia antes de navegar a una
  pantalla pública. Prueba los cuatro caminos de salida.

## Sesión 11 · Fase 46, instalación y mensaje (T372–T375)

**Leer:** RF-234 a RF-236 y RF-246, D-66 con su **revisión 7.1.0**, D-72 y
`DESIGN.md` §8.1, §8.29, §9.6 y §11.5.

- **T372, punto de control:** el orden de las filas decide. Casi todos los
  navegadores de Android llevan `Chrome/` en su agente de usuario, y los de Apple,
  `Safari/`.
- T373: los textos, los de §11.5, sin improvisar.
- T374: la pantalla principal **ya pone su ventana**; no metas otra dentro.
  `/instalar-aplicacion` no va bajo `/movimientos/`.
- T375: `MensajeComponent` lo usan también las notificaciones flotantes. Se centra
  en el formulario, no en el componente.

## Sesión 12 · Fase 46, comprobación y documentos (T376–T378)

**Leer:** `plan.md` §5.1 y §6, y CE-005, CE-008 y CE-025.

- T376: lo que solo se ve en un teléfono se dice, no se da por probado.
- T378: no borres las evidencias de la 7.0 en `plan.md` §6.
- Al terminar, cierre de la fase 46.

## Sesión 13 · Menores de la fase 46

Como la sesión 8, con las filas nuevas de `menores-V7.md`. Se hace **antes** de
publicar, para no necesitar otra versión. Los menores que salgan de la fase 47 se
resuelven en esa misma sesión.

## Sesión 14 · Fase 47, publicación (T379–T381)

**Leer:** `README.md`, apartado 8, pasos 5, 6 y 8, y CE-025.

- Todo lo ejecuta la persona. **Para antes de cada push y de cada etiqueta.**
- Antes de `v1.1.0-rc.1`, `menores-V7.md` tiene que estar en un commit.
- T380: pide el resultado punto por punto. Si algo falla, se corrige en la tarea que
  lo hizo, se publica otra `rc` y se repite ese punto.
