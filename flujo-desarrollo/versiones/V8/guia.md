# Guía de la persona responsable · V8

Lo que el apartado 10 de `flujo-desarrollo/README.md` deja a cada versión.

## Antes de empezar la V8

- **La especificación está cerrada y en `develop`** (del `59b8fd8` al
  `1b7a217`, 2026-12-21). `develop` va por delante de `main` y del remoto: el
  push y el merge son tuyos.
- **En tu `.env` local**, cuando la sesión 1 lo pida (T385), añade
  `CORREO_TRANSPORTE=simulado` y `URL_PUBLICA=http://localhost:4200`. **La clave
  de Brevo no va nunca en el `.env`.**
- **Para la sesión 7:** los nombres, apellidos, países, monedas (una distinta
  del euro) y correos de `example.com` de las cuatro cuentas de demostración, y
  las contraseñas que vas a usar, **que escribes tú en el fichero y no le das al
  constructor**.
- **Para la sesión 10, no antes:** la cuenta de Brevo (la creas en esa sesión)
  y acceso a DonDominio y a Neon.
- **Para la sesión 11:** una persona que no conozca la aplicación, para CE-001,
  y tus teléfonos.

## Orden de las sesiones

`/construir-sesion <N>`, una sesión cada vez y con contexto limpio, en este
orden. El detalle de cada una está en `sesiones.md`.

| Sesión | Tareas | Fase | Puntos de control | Cierra fase |
|---|---|---|---|---|
| 1 | T382–T385 | 48 | — | No |
| 2 | T386–T389 | 48 | — | Sí |
| 3 | T390–T393 | 49 | — | No |
| 4 | T394–T397 | 49 | T397 | Sí |
| 5 | T398–T402 | 50 | — | No |
| 6 | T403–T406 | 50 | — | Sí, con auditoría |
| 7 | T407–T409 | 51 | T408 | Sí · **T409 la haces tú: escribes las contraseñas** |
| 8 | Registro de menores de las fases 48 a 51 | — | — | Antes de publicar |
| 9 | T410–T411 | 52 | T411 | No · **lees tú el `README.md` antes de seguir** |
| 10 | T412–T416 | 52 | — | Sí · **la haces tú: Brevo, DNS, copia, servidor** |
| 11 | T417–T418 | 53 | — | No · **tú, con tus teléfonos** |
| 12 | T419–T425 | 53 | — | Sí, con auditoría (T420) · T422 y T425 los haces tú. Cierra la V8 |
| 13 | Registro de menores de las fases 52 y 53 | — | — | Terminada |
| 14 | T426–T428 | 54 | — | Terminada · la ventana y el botón se descartan (DP-179) |
| 15 | T429–T430 | 54 | — | Terminada · el guion se sustituye (DP-179) |
| 16 | T431–T434 | 54 | — | No · retira la ventana y construye el enlace, las pestañas y la vista |
| 17 | T435–T436 | 54 | — | No · **das el visto bueno a los cuatro clips**; si la sesión de grabación ha caducado, la guardas otra vez |
| 18 | T437–T438 | 54 | — | Sí, con auditoría |
| 19 | Registro de menores de la fase 54 | — | — | Antes de publicar |
| 20 | T439–T441 | 55 | — | Sí · **la haces tú: servidor, correo real y teléfonos**. Cierra la 8.1 |

## La revisión de la 8.1 (DP-179, 2026-12-28)

Tras la sesión 15, el vídeo de 30 segundos con música en una ventana se
descartó por anticuado. La portada lleva ahora el enlace «Descubre Punto
Claro» a una vista con cuatro pestañas y clips cortos sin sonido. **La música
ya no se usa:** puedes borrar `scripts/demo-video/musica.local.mp3`. La sesión
16 retira lo que quedó de la primera versión.

## Antes de empezar la 8.1 (sesiones 14 a 20)

- **La especificación 8.1.0 está aprobada y en `develop`** (`1d3bc2e`,
  2026-12-28). Las correcciones de la sesión 13 no se publicaron como `v1.2.1`:
  salen con la `v1.3.0`.
- **Para la sesión 14:** instalar `ffmpeg` (por ejemplo, `winget install
  Gyan.FFmpeg`) y elegir y descargar la música: instrumental, sin voz, en
  dominio público (CC0) o con una licencia que permita usarla en un vídeo sin
  pagar ni atribuir, como la de Pixabay. **No vale CC BY ni NC.** Apunta el
  título, la autoría, la dirección y la licencia, y guarda el fichero como
  `scripts/demo-video/musica.local.mp3`.
- **Para la sesión 15:** la contraseña de la cuenta de demostración de la
  asalariada (en euros), que **escribes tú** en el navegador de `playwright-cli` y no le das
  al constructor. Y un rato para ver el vídeo y darle el visto bueno.
- **Para la sesión 17:** un rato para ver los cuatro clips y darles el visto
  bueno y, si la sesión de grabación ha caducado, la contraseña de la
  asalariada para guardarla otra vez.
- **Para la sesión 20:** acceso al servidor, tu correo en Gmail y en Outlook, y
  tus dos teléfonos.

## Las tareas [R]

T409, T412 a T418, T422, T425, T426, T429 y T439 a T441 las ejecutas tú. El constructor te da las
órdenes del `README.md`, comprueba desde fuera lo que puede (DNS, certificado,
redirecciones, cabeceras y, **con tu permiso**, puertos) y anota la constancia.

- **No le des la clave de Brevo, contraseñas, la IP del servidor ni tu correo.**
  Si una orden los necesita, los rellenas tú. Si se te escapa uno, díselo para
  que no lo use, y **cámbialo**: una clave de Brevo o una contraseña que ha
  salido de tu equipo se da por comprometida.
- **Las contraseñas de demostración las escribes tú** en
  `demostracion.local.json` (y en el servidor, en
  `/opt/puntoclaro/demostracion.json`, con permisos `600`). El constructor no
  abre ese fichero.
- **Antes de migrar producción (T413):** da de baja las dos cuentas de prueba
  con la aplicación, comprueba en Neon que no queda ninguna y haz la copia. Es
  la primera migración con datos reales.
- **El revisor no ve estas tareas.** En los cierres de las fases 51 a 53 solo
  revisa sus constancias. Las compruebas tú.
- **Las etiquetas** (`v1.2.0-rc.1`, `v1.2.0`, `v1.3.0-rc.1` y `v1.3.0`) y los
  pushes los haces tú.
- **Los clips no entran en `develop` sin tu visto bueno** (T436).

## Si se agota el uso

Como en la V7.

**Se agota Claude (el revisor):** el script lanza la reserva con opencode y
`google/gemini-4-neon` con esfuerzo medio (`#medium`). Solo sale
`VEREDICTO=LIMITE` si tampoco la reserva puede. Las revisiones de reserva se
pagan por uso: su coste queda en `consumo.jsonl`.

**Se agota Antigravity (el constructor):** sigue la misma sesión con opencode.

1. Cierra Antigravity: nunca dos constructores a la vez (README §13).
2. Mira con `git log --oneline -10` cuál fue la última tarea con commit, y
   comprueba con `git status` que no queda nada a medias.
3. Abre opencode en la carpeta del repositorio con el modelo de reserva del
   constructor:

   ```bash
   opencode -m google/gemini-3.8-flash
   ```

4. Pídele que siga la sesión desde la tarea siguiente: «Usa la skill
   construir-sesion para la sesión N, empezando por la tarea TNNN».
5. Cuando vuelva el uso de Antigravity, puedes seguir allí con el mismo paso 2.

**En la sesión 10, no cambies de constructor a mitad de una tarea en el
servidor**: termina el paso en curso y deja el servidor en un estado conocido.

## Medición del consumo del revisor

Se empieza la V8 como terminó la V7: etapas 2 y 5, sin la 1 (README §15.2).

| Fases | Etapa | Estado | Fecha | Nota |
|---|---|---|---|---|
| 54 y 55 | 2 y 5 | Prevista | 2026-12-28 | Como las anteriores. La fase 55 es solo de constancias |
| 48 a 53 | 2 y 5 | Prevista | 2026-12-21 | Como en la V7. La fase 52 es sobre todo de constancias y debería costar menos |

Se anota aquí, fase a fase, lo que cueste cada revisión.

## Herramientas

- **web-design-guidelines:** el revisor descarga las reglas en el cierre de la
  fase 50 y en T420.
- **playwright-cli:** como en la V7. Para las pantallas de un enlace, el revisor
  usa el enlace que el transporte simulado deja en el registro de la API.
- **Script de tokens heredados:** sigue en la autocomprobación.
- **Docker:** el ensayo de la sesión 9 construye las imágenes de producción en
  tu equipo; necesita Docker Desktop en marcha.
- **ffmpeg** (8.1): herramienta de tu equipo, no del proyecto. La instalas en
  la sesión 14; el constructor la usa en la 17 y el revisor, con `ffprobe`,
  para comprobar la duración y el peso de los clips.

## Antes de cada revisión

Como en la V7, antes de cada revisión tiene que estar en marcha la aplicación
**en modo desarrollo**:

1. La base de desarrollo: `docker compose up -d`.
2. La API: `pnpm --filter api start:dev`, con `CORREO_TRANSPORTE=simulado`
   (desde la sesión 1).
3. La web: `pnpm --filter web start`, en `http://localhost:4200`.
4. La sesión de revisión guardada en `.playwright-cli/estado-revisor.json`.

**Ojo con la base local:** desde la sesión 2, el proceso programado borra las
cuentas sin verificar de más de 7 días, también las de prueba que tuvieras de
antes. Si la sesión de revisión era de una de ellas, créala de nuevo y
verifícala con el enlace del registro.

## Al terminar cada sesión, comprueba tú

Además de lo común del README (10.3):

- **Sesión 1:** ningún paquete nuevo; dos migraciones nuevas que solo añaden;
  tu `.env` con `CORREO_TRANSPORTE=simulado` y sin clave de Brevo.
- **Sesión 2:** en el registro de la API no aparece ningún enlace salvo la línea
  del transporte simulado.
- **Sesión 3:** en desarrollo, date de alta: no entras, y el enlace del registro
  te verifica y te mete.
- **Sesión 4:** pide la recuperación con un correo que no existe y con uno que
  sí: ves lo mismo.
- **Sesión 5:** el foco en una línea en un campo y en un desplegable, y el
  contorno en un botón; el alta te lleva a «Revisa tu correo» sin tu correo en
  la dirección.
- **Sesión 6:** recorre la recuperación entera en desarrollo; abre un enlace ya
  usado.
- **Sesión 7:** entra con una cuenta de demostración en la web local.
- **Sesión 8:** ninguna fila pendiente en el registro de menores.
- **Sesión 9:** el apartado 8 del `README.md`, **leído entero por ti**, y tu
  visto bueno en la constancia.
- **Sesión 10:** el correo real llega autenticado; producción sirve
  `v1.2.0-rc.1`; las constancias sin clave, contraseñas, IP ni correo; la rama
  de copia en Neon y el volcado guardado o borrado.
- **Sesión 11:** la persona observada y las cuentas de prueba, dadas de baja.
- **Sesión 12:** producción sirve `v1.2.0`; el inventario en la carpeta de la
  V9. **Desde aquí puedes abrir la aplicación a personas usuarias.**
- **Sesión 13:** ninguna fila pendiente en el registro de menores. (Sus
  correcciones salen con la `v1.3.0`.)
- **Sesiones 14 y 15:** terminadas; su ventana, su botón y su vídeo se
  descartan (DP-179).
- **Sesión 16:** en desarrollo, «Descubre Punto Claro» lleva a `/descubre`, con
  las cuatro pestañas y los dos enlaces; `/demo` ya no existe y en
  `apps/web/public/` no hay carpeta `demo/`.
- **Sesión 17:** los cuatro clips, vistos por ti en la vista: solo datos de
  demostración, sin sonido ni rótulos, y sin saltos al repetirse.
- **Sesión 18:** fase 54 aprobada.
- **Sesión 19:** ninguna fila pendiente en el registro de menores.
- **Sesión 20:** el botón del correo, claro en Gmail y en Outlook; la vista en
  tus dos teléfonos; producción sirve `v1.3.0`.

## Lo que no delegues, propio de la V8

- **Que ninguna clave, contraseña, IP ni correo** está en el repositorio, en un
  registro o en una constancia.
- **Las contraseñas de demostración**, escritas por ti y en ningún otro sitio.
- **El procedimiento del `README.md`**, leído entero antes de la sesión 10.
- **La baja de las cuentas de prueba y la copia** antes de la primera migración
  con datos reales.
- **Los criterios de los puntos de control** (T397, T408 y T411).
- **Que la recuperación responde lo mismo** con un correo que existe y con uno
  que no, en desarrollo y en producción.
- **El correo real**, autenticado y con el enlace funcionando.
- **CE-001 con la persona que no conoce la aplicación**, sin ayudarla.
- **El visto bueno de los cuatro clips** (8.1) antes de que entren en `develop`.
