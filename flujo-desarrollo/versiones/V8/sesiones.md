# Sesiones de la V8

Lo lee la skill `construir-sesion` (apartado 1), con la V8 como versión activa
en `flujo-desarrollo/flujo.config.json`. Las rutas son relativas al
repositorio. Las fases van de la 48 a la 55 y las tareas de T382 a T436
(`specs/008-gastos-V8/tasks.md`).

**Formas de los documentos** (DP-70):

- `spec.md`, `research.md` y `plan.md` de `specs/008-gastos-V8/` **solo recogen
  lo que cambia** respecto a la V7 (`specs/007-gastos-V7/`), que se apoya en la
  V6, la V5, la V4, la V3 y la V2. Lo que no aparece en la V8 búscalo en esas
  versiones antes de suponer que no existe.
- **El contrato vigente es el de la V8** (`specs/008-gastos-V8/contracts/`),
  completo.
- **`data-model.md` vigente es el de la V8**, completo.
- **`DESIGN.md` 3.7.0**, completo, es la referencia de todo lo visual, textos
  incluidos (§11; los de la V8, en §11.6, también los de los correos, y los de
  la 8.1, en §11.7).

**En toda la V8:**

- La V8 **prepara la aplicación para abrirla a personas usuarias**:
  verificación del correo, recuperación de la contraseña con Brevo, cuentas de
  demostración, foco de los campos en una línea e IPv6.
- **Dos migraciones, la 24 y la 25**, exactamente como `data-model.md` §11.4.
  **No marcan, borran ni modifican filas.** Si algo te pide otra, o `prisma
  migrate reset`, para y díselo a la persona.
- **Ninguna dependencia nueva**: el correo va con el `fetch` de Node a la API
  REST de Brevo. Ni el SDK de Brevo ni `nodemailer`.
- **Ningún correo real** desde el desarrollo ni las pruebas:
  `CORREO_TRANSPORTE=simulado`. En desarrollo, el enlace de cada correo sale en
  el registro de la API.
- **Los enlaces:** el secreto solo como resumen en la base, en el fragmento de
  la URL y en el cuerpo de un `POST`; se gasta en una sola sentencia y nunca al
  abrirlo; la URL se construye con `URL_PUBLICA`, nunca con `Host`. **Ningún
  secreto de enlace en un registro**, salvo la línea del transporte simulado en
  desarrollo.
- **La recuperación responde `202` antes de buscar la cuenta** y envía
  después. Los cinco casos de RF-252, idénticos.
- **No tienes acceso al servidor, a Brevo ni a los secretos, y no los pides.**
  Las tareas **[R]** (T409, T412 a T418, T422, T425, T426, T429 y T434 a
  T436) las ejecuta la persona: tú
  preparas las órdenes, compruebas desde fuera lo que se pueda y anotas la
  constancia que ella te dé.
- **No abres el fichero de las cuentas de demostración** (`demostracion.local.json`):
  lleva sus contraseñas, que escribe la persona.
- **Ningún secreto, IP, contraseña ni correo de persona** en un fichero, en un
  commit, en un registro ni en una constancia. Si la persona te pega uno por
  error, no lo repitas ni lo escribas, y díselo.
- **Antes de sondear el servidor desde fuera**, pide permiso a la persona.
- **Sin push ni etiquetas**: los hace la persona.
- **Neon no se toca desde tu equipo.** El ensayo de T410 y la carga de
  demostración en local van contra el PostgreSQL local. Las pruebas, nunca
  contra Neon.
- Lo que tocas en la web sigue `DESIGN.md` 3.7.0, sin valores arbitrarios, y se
  comprueba a 360, 1024 y 1280 px, con teclado y con movimiento reducido.

| Sesión | Tareas | Fase | Puntos de control | ¿Cierra fase? |
|---|---|---|---|---|
| 1 | T382–T385 | 48 (tipos, esquema y configuración) | — | No |
| 2 | T386–T389 | 48 (correo, enlaces y límites) | — | **Sí, fase 48** |
| 3 | T390–T393 | 49 (alta, inicio de sesión, verificación y reenvío) | — | No |
| 4 | T394–T397 | 49 (recuperación, borrado diario y aislamiento) | T397 | **Sí, fase 49** |
| 5 | T398–T402 | 50 (foco, aviso, sesión, inicio de sesión y alta) | — | No |
| 6 | T403–T406 | 50 (verificación, recuperación, contraseña nueva y rutas) | — | **Sí, fase 50**, con auditoría |
| 7 | T407–T409 | 51 | T408 | **Sí, fase 51** · T409 es [R] |
| 8 | Registro de menores de las fases 48 a 51 | — | — | Antes de publicar |
| 9 | T410–T411 | 52 (ensayo y procedimiento) | T411 | No · al terminar, la persona lee el `README.md` |
| 10 | T412–T416 | 52 (Brevo, copia, `rc.1`, envío real y demostración) | — | **Sí, fase 52** · todas [R], con la persona |
| 11 | T417–T418 | 53 (primera parte) | — | No · todas [R], con teléfonos |
| 12 | T419–T425 | 53 (segunda parte) | — | **Sí, fase 53**, con auditoría (T420) · T422 y T425 son [R]. Cierra la V8 |
| 13 | Registro de menores de las fases 52 y 53 | — | — | Terminada |
| 14 | T426–T428 | 54 (herramientas, ventana y botón) | — | No · T426 es [R] |
| 15 | T429–T431 | 54 (sesión de grabación, guion y montaje) | — | No · T429 es [R] y T431 lleva el visto bueno de la persona |
| 16 | T432–T433 | 54 (comprobación y documentos) | — | **Sí, fase 54**, con auditoría |
| 17 | Registro de menores de la fase 54 | — | — | Antes de publicar |
| 18 | T434–T436 | 55 | — | **Sí, fase 55** · todas [R]. Cierra la 8.1 |

Las sesiones 1 a 13 están terminadas: la V8 está publicada en `v1.2.0`. Las
sesiones 14 a 18 son la ampliación 8.1 (`spec.md` 8.1.0), que se publica como
`v1.3.0`.

---

## Sesión 1 · Fase 48, tipos, esquema y configuración (T382–T385)

**Leer:** `specs/008-gastos-V8/plan.md` §2.1 a §2.3 y §4,
`data-model.md` §5.1, §5.6 y §11.4, el contrato de la V8 (componentes nuevos),
`research.md` de la V8, D-74, D-75 y D-77.

- T382: los tres códigos y los cuatro tipos **como en el contrato**;
  `ENLACE_NO_VALIDO` en `410`, `DEMASIADOS_ENVIOS` en `429`.
- **T383 y T384:** `schema.prisma` **antes** de cada migración; el índice
  parcial y los `CHECK` a mano, exactamente como `data-model.md`. **Las
  migraciones no tocan filas.** Aplicadas sobre la base local con datos, sin
  reset. `prisma migrate dev` no debe proponer nada más.
- T385: la API **no arranca** con `brevo` sin clave, con `production` y
  `simulado`, ni sin `URL_PUBLICA`; el mensaje no muestra valores.
  `.env.example` con valores ficticios. Las pruebas e2e fijan `simulado`.

## Sesión 2 · Fase 48, correo, enlaces y límites (T386–T389)

**Leer:** `plan.md` §2.3, `research.md` de la V8, D-73 a D-75, D-79 y D-81,
`data-model.md` §5.6 y `DESIGN.md` §9.9 y §11.6.

- T386: **una llamada `fetch`**, 10 s, **sin reintentos**. El registro de
  errores **nunca** lleva el enlace, el cuerpo, la clave ni el correo del
  destinatario.
- T387: textos **exactos** de §11.6; **el nombre escapado**; sin `<img>`.
- **T388:** 32 bytes en `base64url`; solo el SHA-256 en la base; **gastar en una
  sola sentencia** y la prueba de dos a la vez; la caducidad con `now()` de la
  base; la URL con `URL_PUBLICA` y el secreto en el fragmento.
- T389: el límite de RN-002 **no cambia**.

## Sesión 3 · Fase 49, alta, inicio de sesión, verificación y reenvío (T390–T393)

**Leer:** `plan.md` §2.3 y §5, RF-016, RF-248, RF-249, RF-251, RF-262, RN-033 a
RN-035 de la spec de la V8, el contrato de la V8 (`/auth/register`,
`/auth/login`, `/auth/verificacion*`) y D-78.

- T390: **el alta no emite cookies** y envía **después** de responder. Las
  pruebas que esperaban sesión **se cambian, no se borran**.
- T391: `CORREO_SIN_VERIFICAR` **solo** con la contraseña correcta, y ese
  intento **no cuenta** para RN-002.
- T392: revoca la sesión de la cookie **antes**; un enlace que no vale **no la
  toca**.
- T393: la contraseña incorrecta cuenta como fallido; límites por cuenta (los
  dos tipos juntos) y por origen de red.

## Sesión 4 · Fase 49, recuperación, borrado diario y aislamiento (T394–T397)

**Leer:** RF-250, RF-252 a RF-256, RF-261, CE-026 y CE-028 de la spec de la V8,
el contrato (`/auth/recuperacion*`), D-78 y D-80, y `data-model.md` §5.1.

- **T394: `202` antes de buscar la cuenta.** Un `await` del envío antes de
  responder es el error más grave de la versión. Los cinco casos, idénticos.
- T395: la contraseña inválida **no gasta el enlace**; guardar revoca todas las
  sesiones y no abre ninguna; comprobar no gasta.
- T396: el borrado **una cuenta cada vez**, en su transacción, con la condición
  repetida; la prueba con dos personas y los cinco casos.
- **T397 es punto de control:** para y avisa al hacer su commit.

## Sesión 5 · Fase 50, foco, aviso, sesión, inicio de sesión y alta (T398–T402)

**Leer:** `plan.md` §2.5, `DESIGN.md` §8.12, §8.13, §8.31, §9.6, §9.8, §10.2,
§11.6 y §12.2, y la maqueta `specs/008-gastos-V8/maquetas/verificacion-y-recuperacion.html`
(solo referencia: manda `DESIGN.md`).

- **T398:** los campos **sin contorno** y con su borde de 2 px, con teclado y al
  tocar; **botones, chips y enlaces conservan el contorno**. Comprobado en
  Chrome real.
- T399: el aviso con `role="status"`, sin mover el foco.
- T400: el secreto se lee del fragmento y **se quita de la dirección**; el
  interceptor no renueva ante `CORREO_SIN_VERIFICAR`.
- T402: el correo va a «Revisa tu correo» en el **estado de la navegación**,
  nunca en la dirección.

## Sesión 6 · Fase 50, verificación, recuperación, contraseña nueva y rutas (T403–T406)

**Leer:** lo mismo que la sesión 5 y `plan.md` §2.5 (rutas).

- **`/verificar` y `/recuperar` sin `sinSesionGuard`**; `/revisa-tu-correo` y
  `/recuperar-contrasena`, con él.
- Textos **exactos** de §11.6; el pie en todas las pantallas nuevas.
- T406: `app.routes.spec.ts` demuestra que las rutas anteriores siguen
  llegando donde llegaban; `responsive.spec.ts` a 360, 1024 y 1280 px.

## Sesión 7 · Fase 51, demostración (T407–T409)

**Leer:** `plan.md` §2.4, RF-259 a RF-261 y CE-029 de la spec de la V8, D-82 y
`data-model.md` §9.

- T407: céntimos **enteros**, escritos como cadena; fechas `YYYY-MM-DD` sin
  `Date` para la aritmética; sin recurrentes.
- **T408 es punto de control:** una transacción; **se detiene** si un correo es
  de una cuenta normal; solo borra cuentas marcadas; **ninguna contraseña en la
  salida**. Para y avisa al hacer su commit.
- **T409 es [R]:** la persona te da nombres, correos de `example.com` y monedas,
  **sin contraseñas**. Preparas el fichero con marcadores; **ella escribe las
  contraseñas y lanza la carga**. Tú compruebas con consultas a la base, **sin
  abrir el fichero**.

## Sesión 8 · Registro de menores de las fases 48 a 51

Antes de publicar. Recorre las filas pendientes de
`specs/008-gastos-V8/revisiones-v8/menores-V8.md` y lanza la verificación de
menores.

## Sesión 9 · Fase 52, ensayo y procedimiento (T410–T411)

**Leer:** `plan.md` §2.4, §2.6, §3 y §4, el `README.md` §7 y §8, D-61, D-63,
D-76, D-82 y D-83.

- T410: ensayo **contra el PostgreSQL local**, nunca Neon; las 25 migraciones
  sobre una base con datos de la V7 sin tocar sus filas; la API con una clave
  ficticia; la carga de demostración con `run --rm`. Todo lo de ensayo se borra.
- **T411 es punto de control:** la baja de las cuentas de prueba, su
  comprobación y la copia van **antes de migrar**. Ninguna orden con valores
  reales. Para y avisa al hacer su commit. **Al terminar, la persona lee el
  apartado 8 entero** y lo da por bueno: sin eso no se empieza la sesión 10.

## Sesión 10 · Fase 52, publicación de `v1.2.0-rc.1`, con la persona (T412–T416)

Todas [R]. Tú das las órdenes del `README.md`, compruebas desde fuera y anotas.

- T412: compruebas desde fuera que los registros DNS de Brevo responden, sin
  valores secretos.
- T413: **la baja de las dos cuentas de prueba y la copia antes de migrar.**
- T414: la persona publica `v1.2.0-rc.1`; tú compruebas las rutas nuevas y las
  cabeceras desde fuera. Si un paso del `README.md` no funciona, se corrige en
  esta tarea.
- **T415: si la redirección de Brevo pierde el fragmento, para** y decide la
  persona (D-76).
- T416: la carga de demostración en producción; ningún correo a esas cuentas.

## Sesión 11 · Fase 53, validación en producción, con la persona (T417–T418)

Todas [R], con teléfonos.

- T417: CE-001 con una persona que no conoce la aplicación: el tiempo total, el
  de ir al correo y la diferencia. Sin datos personales.
- T418: el recorrido con dos cuentas de prueba, que se dan de baja al terminar.

## Sesión 12 · Fase 53, cierre (T419–T425)

**Leer:** `tasks.md` de la V8, fase 53, y `plan.md` §6.

- T419: los ocho escenarios de HU-1 y los cuatro de HU-11, con su
  correspondencia.
- T420: CE-005 en navegador real y la auditoría.
- T422 es [R] y **no bloquea**: si no hay red con IPv6, se anota y vuelve al
  inventario.
- T423: el inventario a `specs/009-gastos-V9/` con `git mv` en un commit propio.
- T425 es [R]: la persona publica `v1.2.0`.

## Sesión 13 · Registro de menores de las fases 52 y 53

Terminada. Sus correcciones (M-14 a M-21) no se publicaron como `v1.2.1`:
salen con la `v1.3.0` de la 8.1 (DP-174).

---

## Fase 54 · Lo común a las sesiones 14 a 16

- Especificación **8.1.0**: HU-12, RF-242, RF-263 a RF-266 y CE-030 de la spec
  de la V8, D-84 y D-85, `plan.md` §9 y `DESIGN.md` 3.7.0 (§8.32, §9.5, §11.7).
- **Solo la web, `scripts/demo-video/` y la documentación.** Ni API, ni
  `packages/shared`, ni esquema, ni `nginx.conf.template`, ni ficheros de
  despliegue.
- **Ninguna dependencia nueva**, tampoco de vídeo, de reproductor ni de
  carrusel. `playwright-cli` y `ffmpeg` son herramientas del equipo y no entran
  en ningún `package.json`.
- **No descargas nada**: la música la elige y la descarga la persona. Su
  fichero no se sube al repositorio.
- La grabación va **contra la base local**, con la cuenta de demostración de la
  asalariada (en euros). **No abres `demostracion.local.json`:** la sesión de grabación la
  guarda la persona.
- La aplicación publicada no se usa hasta la sesión 18.

## Sesión 14 · Fase 54, herramientas, ventana y botón (T426–T428)

**Leer:** D-84, `plan.md` §9.1 y §9.3, `DESIGN.md` §8.9, §8.29, §8.32, §9.5,
§11.7 y §13.2.

- **T426 es [R]:** la persona instala `ffmpeg` y te da la primera línea de
  `ffmpeg -version`; elige la música y te da título, autoría, dirección y
  licencia. Si la licencia es CC BY o NC, **para**: no vale. Tú escribes
  `MUSICA.md` y el `.gitignore`.
- T427: la ventana se construye **sin vídeo real**: en las pruebas, `play()` y
  `pause()` simulados. La ruta va **junto a `instalar`**, hija de la portada. Si
  `VentanaComponent` no admite la forma sin pie o la hoja a 24 px, se añade
  como variante; las demás ventanas no cambian.
- T427: **la portada no puede pedir el vídeo.** El `<video>` solo existe dentro
  de la ventana, cargada bajo demanda.
- T428: el botón va **dentro de la tarjeta `melocoton`**, no en la fila de
  «Crear cuenta». La ilustración no cambia.

## Sesión 15 · Fase 54, sesión de grabación, guion y montaje (T429–T431)

**Leer:** D-82 y D-85, `plan.md` §9.2 y `DESIGN.md` §8.32 y §11.7, y la
referencia de vídeo de la skill `playwright-cli`
(`.claude/skills/playwright-cli/references/video-recording.md`).

- **T429 es [R]:** tú escribes las órdenes en `scripts/demo-video/README.md`;
  **la persona carga la demostración, entra y guarda la sesión.** Tú compruebas
  con una consulta a la base que la cuenta tiene movimientos este mes.
- T430: prueba primero el recorrido con `playwright-cli` paso a paso y anota
  los localizadores; después escribe el guion entero. Los rótulos y el cierre
  van con los valores de los tokens **citados**, y los textos exactos de §11.7.
- T430: en la grabación **no puede aparecer ningún dato que no sea de la cuenta
  de demostración**: ni otra pestaña, ni tu usuario, ni la barra de
  direcciones.
- T431: `montar.mjs` con `spawn` y una lista de argumentos, **sin shell**. Falla
  si la duración o el peso no cumplen CE-030.
- **T431 termina con el visto bueno de la persona:** le enseñas el vídeo antes
  del commit. Si pide cambios, se hacen en el guion o en `DESIGN.md` §8.32 y se
  vuelve a grabar. **El MP4 no se edita a mano.**

## Sesión 16 · Fase 54, comprobación y documentos (T432–T433)

**Leer:** CE-005, CE-008 y CE-030, `plan.md` §6 y §9.3.

- T432: lo que solo se ve en un teléfono (el sonido al abrir en el iPhone, la
  pantalla completa) se dice, no se da por probado: va a T435.
- T432: en la pestaña de red, la portada **no** pide el MP4 ni el JPG.
- T433: no borres las evidencias de la 8.0 en `plan.md` §6.
- Al terminar, cierre de la fase 54, con la auditoría de web-design-guidelines.

## Sesión 17 · Menores de la fase 54

Como la sesión 8, con las filas nuevas de `menores-V8.md`. Se hace **antes** de
publicar, para no necesitar otra versión. Los menores que salgan de la fase 55
se resuelven en la sesión 18.

## Sesión 18 · Fase 55, publicación de `v1.3.0` (T434–T436)

**Leer:** `plan.md` §9.4, el `README.md` §8.5 y §8.6, y CE-030.

- Todo lo ejecuta la persona. **Para antes de cada push y de cada etiqueta.**
- Antes de `v1.3.0-rc.1`, `menores-V8.md` tiene que estar en un commit.
- **Sin migraciones:** no hace falta la copia; el paso 8 no se repite. **El paso
  9 sí** (M-18): el botón del correo, claro y sin subrayar en Gmail y en
  Outlook.
- T434: compruebas desde fuera que el MP4 se sirve como `video/mp4` y responde
  `206` a una petición por rangos, y que la portada no lo pide.
- T435: pide el resultado punto por punto, en los dos teléfonos. Si algo falla,
  se corrige en la tarea que lo hizo, se publica otra `rc` y se repite.
