# Investigación y decisiones técnicas — App de Control de Gastos, V7

**Feature:** `007-gastos-v7`
**Versión:** 7.1.0 (D-68 a D-72 y revisión de D-66, 2026-12-18, aprobadas
por la responsable)
**Fecha:** 2026-12-08
**Estado:** aprobado por la responsable el 2026-12-08. Las cuatro decisiones de la responsable (Caddy, imágenes en
el VPS, botón siempre en Android y limitaciones de iOS) se tomaron el
2026-12-08 sobre los hallazgos de este documento
**Base:** `specs/006-gastos-V6/research.md` v6.0.0, que se apoya en los de la
V5, la V4, la V3 y la V2
**Documentos de referencia:** `spec.md` v7.0.2, `decisiones-previas.md`
(DP-132 a DP-142) de esta carpeta, `contracts/openapi.yaml` v6.0.0 de
`specs/006-gastos-V6/`, `specs/005-gastos-V5/data-model.md` v5.0.0,
`DESIGN.md` 3.4.1 y `specs/constitution.md` 1.4.0

> **Documento de cambios** (DP-70). Recoge solo las decisiones técnicas nuevas
> de la V7 y las revisiones de las anteriores. Lo que no aparece aquí sigue como
> está en los `research.md` de la V6, la V5, la V4, la V3 y la V2.
>
> Las fuentes externas se consultaron el 2026-12-08. Donde no se pudo confirmar
> un dato en una fuente primaria, se dice.

## Resumen

| ID | Ámbito | Decisión | Principal descartada | Origen |
|---|---|---|---|---|
| D-56 | HTTPS y entrada | **Caddy** delante de la web: certificado de Let's Encrypt, `http`→`https`, `www`→sin `www`, sin cabecera `Server` | nginx con certbot | DP-135, RF-238 |
| D-57 | Composición de producción | `docker-compose.produccion.yml`: Caddy, web, API y migrador, sin `db`; solo Caddy publica puertos | Reutilizar la composición completa | DP-134 |
| D-58 | Recuperación automática | Comprobación de salud de la API en Compose y un temporizador de `systemd` en el servidor que reinicia lo que esté «unhealthy» | Contenedor `autoheal` con el socket de Docker | DP-136, RF-239 |
| D-59 | Imágenes y publicación | Se construyen **en el VPS** desde una etiqueta de Git y se etiquetan con la versión; volver atrás es arrancar la anterior | GitHub Actions y un registro | DP-139, RF-240 |
| D-60 | CORS | Se mantiene, con el origen de producción | Retirarlo | CA-V7-05 |
| D-61 | Copia antes de migrar | Rama de Neon justo antes de migrar y, además, un volcado `pg_dump` que guarda la responsable | Solo la restauración a un instante de Neon | DP-139, CA-V7-06, Principio X |
| D-62 | Servidor | Usuario propio, SSH solo con clave, sin `root`, `ufw` con 22, 80 y 443, actualizaciones de seguridad automáticas | — | DP-139, CE-024 |
| D-63 | Secretos de producción | Fichero `.env.produccion` en el servidor, con permisos `600`, y su ejemplo en el repositorio | Variables en el panel del proveedor | DP-138 |
| D-64 | Cabeceras | Sin `X-Powered-By` en la API, `server_tokens off` en nginx y sin `Server` en Caddy | — | CE-024, Principio IV |
| D-65 | Proxy de confianza | `TRUST_PROXY=2` (Caddy y nginx) | Dejar `1` | RF-238 |
| D-66 | Instalación como aplicación | Manifiesto sin service worker; detección de Android, iPhone/iPad y modo instalado; en Android, `beforeinstallprompt` o pasos | `navigator.install()`; un service worker | DP-140, CA-V7-12 |
| D-67 | Proceso programado y Neon | Dentro de la API, una réplica; la comprobación de salud no toca la base, para que Neon pueda suspenderse | Un `cron` del servidor | DP-137, RF-241 |

**Añadidas en 7.1.0** (2026-12-18, `bugs-produccion.md`): **D-68** tecla de
acción del teclado, **D-69** sin ampliaciones involuntarias, **D-70** separación
superior contra el difuminado de iOS, **D-71** redirección con sesión activa,
**D-72** instalación desde el menú de la cuenta, y la **revisión de D-66** con las
variantes por navegador.

**Revisiones de decisiones anteriores:** D-29 (CORS), D-30 (composición
completa), D-45 (proceso programado), D-53 (migrador) y D-54 (cadenas de Neon).
Ninguna queda sustituida.

**El contrato y el esquema no cambian.** La V7 toca la configuración de la API
(una línea en `main.ts`), la web (manifiesto, botón, pasos y pie), ficheros de
despliegue nuevos y la documentación.

---

## D-56 · Caddy delante de la aplicación

**Contexto.** RF-238 pide `https://puntoclaro.es`, redirigir `http` y `www`, y
que no pueda usarse sin cifrar. La imagen web es nginx sin privilegios en el
puerto 8080, sin certificado.

**Alternativas:**

| Opción | A favor | En contra |
|---|---|---|
| **Caddy** (imagen oficial `caddy`, Alpine) | Pide y renueva solo el certificado de Let's Encrypt. Redirige `http` a `https` sin configurarlo. La redirección de `www` y las cabeceras son tres líneas. Licencia Apache 2.0 | **Dependencia nueva** (una imagen de Docker) |
| nginx con certbot | Sin servidor nuevo | Un contenedor más para certbot, su renovación periódica y recargar nginx tras renovar; más configuración que mantener |
| Terminar TLS en la propia imagen web | Un contenedor menos | Mezcla los certificados con la imagen de la aplicación |

**Decisión** (aprobada por la responsable el 2026-12-08):

- Un servicio `caddy` en la composición de producción, **el único que publica
  puertos**: 80 y 443 (TCP y UDP, para HTTP/3).
- `despliegue/Caddyfile` en el repositorio:
  - `puntoclaro.es`: `reverse_proxy web:8080`, sin la cabecera `Server`
    (`header -Server`) y con `Strict-Transport-Security: max-age=31536000`,
    para que el navegador no vuelva a intentar `http` (RF-238). **Sin**
    `includeSubDomains` ni `preload`, para no comprometer otros subdominios que
    la responsable pueda querer.
  - `www.puntoclaro.es`: redirección permanente a `https://puntoclaro.es`
    conservando la ruta.
  - Correo de contacto para Let's Encrypt: una variable del `.env.produccion`
    (D-63), no el repositorio.
- Los certificados viven en el volumen `caddy_data`, que no se borra al
  publicar: Let's Encrypt limita cuántos se piden por semana.
- **Versión exacta:** se fija la etiqueta `caddy:2.11.x-alpine` más reciente
  de la imagen oficial al implementar, consultando Docker Hub, y se anota en la
  constancia de la tarea. Los registros de terceros consultados no coinciden
  sobre la última 2.11 publicada, y no se ha podido confirmar en Docker Hub. No
  se usa la etiqueta móvil `caddy:2`.
- **Requisito previo:** los registros DNS `A` (y `AAAA` si el VPS tiene IPv6)
  de `puntoclaro.es` y `www.puntoclaro.es` apuntan al VPS **antes** de arrancar
  Caddy, o la emisión del certificado falla.

---

## D-57 · Composición de producción

**Contexto.** DP-134. La composición completa (D-30, D-55) levanta su propia
base y publica la web en el 8080; en producción la base es Neon y la entrada es
Caddy.

**Decisión.** `docker-compose.produccion.yml` en la raíz, aparte de los otros
dos, que no cambian:

| Servicio | Imagen | Puertos | Notas |
|---|---|---|---|
| `caddy` | `caddy:2.11.x-alpine` (D-56) | 80, 443/tcp, 443/udp | Volúmenes `caddy_data` y `caddy_config`; `Caddyfile` montado de solo lectura |
| `web` | `puntoclaro-web:${VERSION}` | ninguno | `API_UPSTREAM=http://api:3000` |
| `api` | `puntoclaro-api:${VERSION}` | ninguno | `env_file: .env.produccion`; comprobación de salud (D-58) |
| `migrador` | `puntoclaro-migrador:${VERSION}` | ninguno | Perfil `migracion`: no arranca con `up`, solo con `run --rm migrador` (D-53) |

- **Sin servicio `db`.**
- **`restart: unless-stopped`** en `caddy`, `web` y `api`, y Docker habilitado
  al arrancar el sistema (`systemctl enable docker`): tras reiniciar el
  servidor, todo vuelve solo (RF-239).
- **Registro acotado:** `json-file` con `max-size: 10m` y `max-file: 3` en los
  tres servicios, para que los registros no llenen el disco.
- La red es la de Compose por defecto: `web` y `api` solo se alcanzan desde
  dentro.
- `VERSION` es la etiqueta de Git que se publica (D-59). Sin valor por defecto:
  si falta, Compose falla en lugar de arrancar una imagen indeterminada.

---

## D-58 · Recuperación automática de la API

**Contexto.** RF-239: si la API deja de responder a su comprobación de vida,
debe reiniciarse sola. **Docker no reinicia un contenedor por estar
«unhealthy»:** su política de reinicio solo actúa cuando el proceso principal
termina. La comprobación de salud por sí sola marca el estado, pero no actúa.

**Alternativas:**

| Opción | A favor | En contra |
|---|---|---|
| **Temporizador de `systemd` en el servidor** que reinicia los contenedores «unhealthy» | Sin contenedores extra; actúa desde fuera, así que funciona aunque el proceso esté colgado (`docker restart` acaba con `SIGKILL`) | Un fichero de servicio y otro de temporizador en el servidor |
| Que la comprobación termine el proceso principal (`kill 1`) | Todo dentro de Compose | Si el bucle de eventos de Node está colgado, no atiende `SIGTERM`, y el núcleo no entrega `SIGKILL` al proceso 1 desde su propio espacio de nombres: no sirve justo en el caso que importa |
| Contenedor `autoheal` | Muy usado | Necesita el socket de Docker, que equivale a ser `root` en el servidor |

**Decisión.**

- **Comprobación de salud de la API** en Compose: `GET /api/health` con el
  propio Node, porque la imagen no trae `curl` (D-31): cada 15 s, 5 s de
  margen, 3 reintentos y 30 s de gracia al arrancar.
- Usa `/api/health`, **que no toca la base** (D-67).
- **`despliegue/reiniciar-unhealthy.sh`**, lanzado cada 30 s por un
  temporizador de `systemd`: reinicia con `docker restart` los contenedores del
  proyecto en estado «unhealthy» y lo deja en el diario del sistema.
- **Comprobación:** congelar la API desde fuera con `docker kill --signal=STOP` (desde dentro del contenedor no se puede: el núcleo no entrega `SIGSTOP` al proceso 1 desde su propio espacio de nombres)
  simula un cuelgue; antes de dos minutos la API vuelve a responder sola.
- **Por qué esos tiempos** (2026-12-08, revisión F42): con la comprobación cada
  30 s y el temporizador cada minuto, el peor caso superaba los tres minutos
  (hasta 30 s hasta la siguiente comprobación, unos 95 s hasta quedar
  «unhealthy», hasta 60 s hasta el temporizador y unos 15 s de reinicio). Con
  15 s y 30 s queda por debajo de dos minutos. Comprobar más a menudo no tiene
  coste: `/api/health` no consulta la base (D-67). Y hacen falta tres fallos
  seguidos, unos 45 s sin respuesta, para reiniciar, así que un fallo pasajero
  no basta.

---

## D-59 · Construir en el VPS y publicar por versiones

**Contexto.** CA-V7-08 y RF-240. El VPS tiene 4 vCPU y 8 GB (DP-134), de sobra
para compilar Angular y la API.

**Alternativas:**

| Opción | A favor | En contra |
|---|---|---|
| **Construir en el VPS desde una etiqueta de Git** | Sin registro ni secretos en GitHub; las imágenes anteriores siguen en el servidor para volver atrás | El servidor necesita Git y acceso de lectura al repositorio; la compilación usa la CPU un par de minutos |
| GitHub Actions y GitHub Container Registry | Imágenes construidas fuera; base para publicar automáticamente | Un flujo de CI que mantener y un token del registro en el servidor |

**Decisión** (aprobada por la responsable el 2026-12-08):

- El repositorio se clona en el servidor (`/opt/puntoclaro/app`). Si es
  privado, con una **clave de despliegue de solo lectura**; si es público, por
  `https`, sin credenciales.
- **Cada publicación es una etiqueta de Git** (`v1.0.0`, `v1.0.1`…) en `main`,
  con numeración propia de producción, distinta de la de las especificaciones
  (`plan.md` §3.5, decisión de la responsable del 2026-12-10).
  Las imágenes se etiquetan con ella: `puntoclaro-api`, `puntoclaro-web` y
  `puntoclaro-migrador`.
- **Publicar una versión** (RF-240), en este orden:
  1. `git fetch --tags` y `git checkout <versión>`.
  2. Construir las tres imágenes con `VERSION=<versión>`.
  3. Si la versión trae migraciones nuevas, la **copia** de D-61.
  4. Migrar con `docker compose run --rm migrador`. Si falla, se para aquí: la
     versión anterior sigue en marcha; si la migración quedó a medias, se
     restaura la copia.
  5. `docker compose up -d` con la versión nueva.
  6. Comprobar `https://puntoclaro.es/api/health/ready`. Hasta que no responda
     bien, la versión no está publicada.
- **Volver atrás:** `VERSION=<anterior> docker compose up -d`. Si la versión
  nueva migró la base y la anterior no es compatible con el esquema nuevo, se
  restaura la copia de D-61. Hasta ahora todas las migraciones del proyecto
  añaden y no quitan, pero eso se comprueba en cada versión.
- **Limpieza:** se conservan las imágenes de las dos últimas versiones y se
  borran las demás.
- Todo el procedimiento se escribe en el `README.md` (DP-139, CE-020).

---

## D-60 · CORS se mantiene

**Contexto.** CA-V7-05. Con Caddy y nginx, la web y la API comparten origen, y
el navegador no aplica CORS. `configurarCors` (D-10) exige un origen sin
comodín y la API no arranca sin él.

**Decisión.** Se mantiene, con `CORS_ORIGIN=https://puntoclaro.es`. Retirarlo
exige tocar código y pruebas para no ganar nada, y deja la API preparada si
algún día se sirve desde otro origen. **Cierra la decisión aplazada de D-29.**

---

## D-61 · Copia antes de migrar producción

**Contexto.** Principio X, CE-021 y CA-V7-06. Neon permite volver la base a un
instante pasado, pero en el plan gratuito **solo dentro de las 6 últimas
horas**, y con un máximo de 1 GB de cambios ([documentación de Neon][neon-backups]).

**Decisión.** Antes de aplicar una migración a la base de producción con datos
reales, dos copias:

1. **Una rama de Neon** de producción, `copia-antes-<versión>`, creada justo
   antes de migrar. Es instantánea, no duplica datos y deja volver al estado
   anterior en minutos. Se borra al publicar la versión siguiente, para no
   acumular ramas.
2. **Un volcado** con `pg_dump -Fc`, lanzado desde la imagen `postgres:17` que
   ya usa el proyecto, con la cadena directa. Lo guarda la responsable fuera del
   servidor. No depende de Neon ni de su ventana de 6 horas.

- **Los volcados contienen datos personales.** Se guardan cifrados o en un
  sitio con el mismo cuidado que el gestor de contraseñas, y se borran cuando
  dejan de servir.
- **Restaurar:**
  - Con la rama: restaurar la rama principal desde `copia-antes-<versión>` en
    la consola de Neon.
  - Con el volcado: `pg_restore --clean` sobre una base vacía.
- **Comprobación (CE-021):** el volcado se restaura en el PostgreSQL local de
  Docker (nunca en Neon, DP-126), y las cuentas de personas usuarias y de
  movimientos coinciden con las de producción.
- En la primera publicación, la base de producción solo tiene catálogos (CE-019)
  y no hay datos reales que copiar, pero se hace igualmente, para ensayar el
  procedimiento.

[neon-backups]: https://neon.com/docs/postgres/backup-restore/backups

---

## D-62 · Seguridad del servidor

**Contexto.** DP-139 y CE-024.

**Decisión.** Se escribe en el procedimiento y lo ejecuta la responsable
(DP-139):

- **Usuario propio** (`despliegue`) con `sudo`. Pertenece al grupo `docker`, lo
  que equivale a ser administrador: es el usuario de trabajo, no uno
  restringido.
- **SSH:** clave `ed25519`, `PasswordAuthentication no`, `PermitRootLogin no`.
  Se comprueba en una segunda sesión antes de cerrar la primera, para no quedar
  fuera.
- **Cortafuegos `ufw`:** entrada denegada por defecto; abiertos 22/tcp, 80/tcp
  y 443/tcp y udp.
- **Docker publica sus puertos saltándose `ufw`.** Por eso solo Caddy publica
  puertos (D-57), y CE-024 se comprueba desde fuera del servidor, no mirando
  `ufw`.
- **Actualizaciones de seguridad automáticas** con `unattended-upgrades`, sin
  reinicio automático. Los reinicios los decide la responsable.
- **Comprobación (CE-024):** un escaneo desde fuera solo ve los puertos 22, 80
  y 443; una conexión SSH con contraseña o como `root` se rechaza.

---

## D-63 · Secretos de producción

**Contexto.** DP-138 y Principio II.

**Decisión.**

- **`/opt/puntoclaro/.env.produccion`** en el servidor, fuera del clon del
  repositorio, de la persona `despliegue` y con permisos `600`.
- **`.env.produccion.example`** en el repositorio, con los nombres y valores
  ficticios:
  - `DATABASE_URL` (agrupada) y `DATABASE_URL_UNPOOLED` (directa) de Neon,
    producción;
  - `JWT_SECRET`, **nueva** y solo de producción, generada con `openssl rand
    -base64 48`;
  - `JWT_ACCESS_TTL` y `JWT_REFRESH_TTL`, los mismos valores que en desarrollo;
  - `CORS_ORIGIN=https://puntoclaro.es` (D-60);
  - `TRUST_PROXY=2` (D-65);
  - `PROCESO_PROGRAMADO_ACTIVO=true` (D-67);
  - `CATALOGOS_MAX_AGE`, con el valor que fije `plan.md`;
  - `NODE_ENV=production`;
  - el correo de Let's Encrypt (D-56).
- **Las cadenas de Neon pasan de las variables de Windows de la responsable a
  ese fichero, copiándolas ella por SSH.** Nunca pasan por el repositorio, el
  `.env` local ni la conversación con el agente (D-54, S-09).

---

## D-64 · Respuestas sin versiones ni tecnologías

**Contexto.** CE-024 y Principio IV. Hoy la API responde con
`X-Powered-By: Express`, y nginx da su versión en la cabecera `Server` y en sus
páginas de error.

**Decisión.**

- API: `expressApp.disable('x-powered-by')` en `main.ts`, con su prueba.
- nginx: `server_tokens off;` en `nginx.conf.template`.
- Caddy: `header -Server` (D-56), que además oculta la de nginx.

---

## D-65 · Dos proxies de confianza

**Contexto.** El límite de intentos de inicio de sesión usa la IP de origen
(`throttle.ts`), que Express resuelve con `trust proxy`. En producción hay dos
saltos: Caddy y nginx. Con `TRUST_PROXY=1`, Express tomaría la IP de Caddy y
todas las personas compartirían el mismo límite.

**Decisión.** `TRUST_PROXY=2` en producción. Caddy añade la IP real a
`X-Forwarded-For` y nginx la suya. La composición completa local sigue con `1`,
porque allí solo está nginx. **Comprobación:** dos clientes con IP distinta
tienen límites independientes.

---

## D-66 · Instalación como aplicación

**Contexto.** DP-140, RF-233 a RF-236 y CA-V7-12.

**Hallazgos:**

- **Service worker:** Chrome dejó de exigirlo para instalar desde el menú (108
  en Android, 112 en escritorio) ([Chrome][chrome-criteria]). Los criterios
  actuales de `beforeinstallprompt` ([web.dev][web-dev-criteria]) piden HTTPS y
  un manifiesto con `name`, iconos de 192 y 512 px, `start_url` y `display`, y
  no lo mencionan. **CA-V7-12 queda resuelta: sin service worker**, como pide
  DP-140.
- **Pero `beforeinstallprompt` exige interacción:** que la persona haya tocado
  la página y lleve 30 segundos en ella. En la primera visita no está
  disponible al entrar. Por eso, en Android el botón se muestra siempre y, si
  aún no se puede lanzar la instalación, abre los pasos (decisión de la
  responsable, 2026-12-08; spec 7.0.2).
- **iPhone y iPad:**
  - La página no puede saber si la aplicación ya está instalada: en Safari el
    botón sigue saliendo después de instalarla.
  - Desde iOS 17.2, la aplicación instalada **copia las cookies de Safari al
    añadirla, y desde entonces van por separado** ([WWDC23][wwdc23]). Con la
    rotación de credenciales (D-10), usar a la vez Safari y la aplicación
    instalada puede hacer que una presente una credencial ya rotada; la
    detección de reuso cierra entonces la sesión y hay que volver a iniciarla.
    Es la conducta segura y no se cambia. La responsable acepta las dos
    limitaciones (spec 7.0.2).
  - Las cookies de la sesión ya llevan `Max-Age` (`cookies.ts`), que es lo que
    conservan las aplicaciones instaladas en iOS.

**Decisión.**

- **Manifiesto** `site.webmanifest`, el de la V4 completado: `id` y
  `start_url` `/`, `scope` `/`, `display: standalone`, `lang: es`, `name` y
  `short_name` «Punto Claro», sus iconos y los colores de `DESIGN.md` §2.2.
  Además, `related_applications` con la propia aplicación web
  (`platform: webapp`), para que Chrome en Android pueda decir si ya está
  instalada (`navigator.getInstalledRelatedApps()`).
- **Un servicio del frontend** que decide si mostrar el botón y qué hace:

  | Situación | Cómo se detecta | Botón |
  |---|---|---|
  | Usándose instalada | `matchMedia('(display-mode: standalone)')` o `navigator.standalone` | No se muestra |
  | iPhone o iPad | Agente de usuario con `iPhone`, `iPad` o `iPod`, o `Macintosh` con `navigator.maxTouchPoints > 1` (el iPad se presenta como un Mac) | Abre los pasos de Apple |
  | Android, instalada | `getInstalledRelatedApps()` devuelve la aplicación, o se recibió `appinstalled` | No se muestra |
  | Android, instalación disponible | Se recibió `beforeinstallprompt` (se guarda con `preventDefault`) | Lanza `prompt()` |
  | Android, aún no disponible | Ninguna de las anteriores | Abre los pasos de Android |
  | Cualquier otro (ordenador) | — | No se muestra |

  La detección es una función pura con su prueba por cada fila.
- **No se usa `navigator.install()`:** solo existe en un motor y está marcada
  como experimental. Se puede añadir más adelante sin cambiar la interfaz.
- **Ventana de pasos** (`DESIGN.md` §8.29): una sola dirección, hija de la
  portada, que muestra los pasos de Apple o de Android según el dispositivo.

[chrome-criteria]: https://developer.chrome.com/blog/update-install-criteria
[web-dev-criteria]: https://web.dev/articles/install-criteria
[wwdc23]: https://developer.apple.com/videos/play/wwdc2023/10120/

---

## D-67 · Proceso programado y Neon en producción

**Contexto.** DP-137, RF-241 y la decisión aplazada de D-45.

**Decisión.**

- El proceso programado sigue **dentro de la API** (D-45), con
  `PROCESO_PROGRAMADO_ACTIVO=true` y una sola réplica. Ya está protegido contra
  ejecuciones simultáneas (D-47). **Cierra las dos decisiones aplazadas de
  D-45.**
- **Neon se suspende cuando no hay uso** y gasta horas de cómputo mientras está
  activo. Por eso la comprobación de salud de Docker usa `/api/health`, que no
  consulta la base, y `/api/health/ready` solo se consulta al publicar (D-59).
  Si cada 30 s se consultara la base, Neon no se suspendería nunca.
- La primera petición tras una suspensión tarda algo más mientras Neon
  despierta. Para una aplicación personal se acepta.

---

## D-68 · Tecla de acción del teclado

**Contexto.** RF-243, DP-144. Ningún campo lleva `enterkeyhint`, y hoy Intro
envía el formulario desde cualquier campo, porque es la conducta nativa de un
`<form>` con botón de enviar.

**Decisión.** Una directiva en `shared/form-field/` con cuatro conductas:
`siguiente`, `enviar`, `cerrar` y `buscar`.

- Pone `enterkeyhint` (`next`, `go`, `done`, `search`) y trata Intro.
- **Solo en la vista móvil** (`esEscritorio`, D-43): es un cambio de conducta. En
  la de escritorio no pone el atributo ni toca Intro.
- `siguiente` evita el envío y enfoca el siguiente campo de texto habilitado del
  formulario; `cerrar` y `buscar` evitan el envío y quitan el foco; `enviar` deja
  actuar al navegador. No hace nada durante la composición de texto
  (`isComposing`).
- **`enterkeyhint` solo cambia la etiqueta de la tecla**: sin tratar Intro,
  «Siguiente» enviaría el formulario.

**Límites.** La palabra la decide el teclado. El teclado numérico del iPhone
(`inputmode="decimal"`) no suele mostrar tecla de acción; no se ha confirmado en
una fuente primaria y se comprueba en T380. Algunos teclados de Android pueden
mover el foco por su cuenta con `next`: hay que comprobar en el teléfono que no
se salta un campo. La emulación no reproduce el teclado.

**Descartado:** cambiar el importe a un teclado con tecla de acción (perdería los
números grandes) y enviar desde la baja de cuenta.

## D-69 · Sin ampliaciones involuntarias

**Contexto.** RF-244, DP-145, DP-148.

**Decisión.**

- **Al enfocar:** iOS amplía la página si la letra del campo mide menos de 16 px.
  Los campos usan `body-md` (15 px). Pasan a `body-lg` en la vista móvil y siguen
  en `body-md` desde `lg:`. Se cambia en las clases compartidas
  (`obtenerClasesControlFormulario`, `Selector`, `CampoFecha`) y en los campos con
  clases propias (la descripción del movimiento y el buscador), no pantalla a
  pantalla. Los desplegables y las fechas no son campos de texto, pero cambian
  también para que los campos de un formulario midan lo mismo.
- **Al tocar dos veces:** `touch-action: manipulation` en `html` y `body`, además
  de en los controles.
- La etiqueta `viewport` no cambia.

**Límite:** un iPad en horizontal ve la vista de escritorio, con 15 px. No consta
que ahí se amplíe y no se ha podido comprobar.

**Descartado:** `maximum-scale=1`, que también evitaría la ampliación al enfocar,
porque quita a quien ve mal la única forma de agrandar el texto (DP-148).

## D-70 · Difuminado de iOS en la aplicación instalada

**Contexto.** RF-245, DP-149. En el iPhone de la responsable (iOS 27.2.1), una
banda borrosa baja desde la barra de estado hasta la cabecera. Pasa en la
aplicación instalada, también sin desplazar, y no en Safari.

**Hallazgos.** No hay documentación oficial de Apple. Dos fuentes de la comunidad
([análisis de WebKit con pruebas en iOS 26 y 27][ios-blur], [experimento en iOS
26][ios-blur-2]) coinciden en lo esencial: iOS pinta ese efecto en las
aplicaciones instaladas **salvo que haya arriba del todo un elemento fijo (o
`sticky`), opaco y de casi todo el ancho**. Nuestra cabecera se desplaza con la
página, así que no lo cumple. Según esas fuentes:

| Cambio | ¿Lo quita? |
|---|---|
| Elemento fijo, opaco y de todo el ancho arriba del todo | Sí |
| `theme-color`, o `theme_color` del manifiesto | No |
| `apple-mobile-web-app-status-bar-style` (`default` es lo que ya hay sin la etiqueta) | No |
| Más separación entre la barra de estado y la cabecera | No lo quita, pero saca la cabecera de la banda borrosa (T367) |
| Quitar `viewport-fit=cover` | No hay acuerdo |
| Franja con alto `env(safe-area-inset-top)` y nada más | No: ese valor puede ser 0 |
| Franja de 1 a 4 px | No |

Esto corrige la lista de pruebas de `bugs-produccion.md`, anterior a consultarlas.

**Pruebas en el iPhone (T367, 2026-12-18, iOS 27.2.1).** El difuminado se
reproduce sin cambios.

| Variante | Resultado |
|---|---|
| Franja fija opaca de 12 px | Nítida sin desplazar; al desplazar, el logotipo se oculta bajo la franja. Descartada por la responsable |
| Franja fija opaca de 44 px | Tapa el logotipo y «Punto Claro». Descartada |
| Cabecera 15 px más abajo, sin franja (probada con 10, 15 y 20 px) | Nítida sin desplazar; al desplazar queda el difuminado de iOS. **Elegida** |

La cabecera entera `sticky`, tercera de la lista inicial, no consta como probada:
la responsable eligió la separación.

**Decisión.** `.pt-safe` pasa a valer
`calc(env(safe-area-inset-top, 0px) + 15px)` solo con `display-mode: standalone`
(`DESIGN.md` §8.30). Fuera de ahí no cambia. No se intenta quitar el efecto al
desplazar (RF-245).

**La pantalla principal necesita un cambio propio.** Su cabecera lleva `pt-safe` y
`pt-2` en el mismo elemento, y gana `pt-2`: `.pt-safe` está en `@layer base` y las
utilidades de Tailwind van después. Cambiar solo `.pt-safe` la dejaría borrosa. Se
ponen en dos elementos, para que se sumen. Los diálogos tienen la misma mezcla con
`p-4`, pero van centrados y no se tocan.

**Consecuencias.** La regla vale para cualquier aplicación instalada, también en
Android y en un ordenador, donde la cabecera baja los mismos 15 px. La constancia
de T367 no recoge la pantalla principal: se comprueba en T380.

**Cómo se prueba.** La aplicación en desarrollo, servida desde el PC en la red de
casa e instalada en el iPhone. Basta con la portada y el inicio de sesión, sin
cuenta. Un cambio de estilos no exige reinstalar; uno en las etiquetas de
`index.html`, sí.

[ios-blur]: https://github.com/rexdotsh/ios-pwa-top-blur
[ios-blur-2]: https://quran-app.online/en/blog/ios-status-bar-blur

## D-71 · Redirección con sesión activa

**Contexto.** RF-242, DP-147.

**Hallazgo.** La sesión ya se comprueba al arrancar: `provideAppInitializer` llama
a `cargarSesionInicial()`, que renueva la credencial si ha caducado. Las pantallas
públicas no miran el resultado.

**Decisión.** Un guardián nuevo, `sinSesionGuard`, gemelo de `sesionGuard`, en las
rutas de la portada (con su hija `instalar`), `login` y `registro`: con sesión,
redirige a `/movimientos`. No añade peticiones ni espera, porque el resultado ya
está cargado. Si la comprobación falló, no hay persona cargada y la pantalla
pública se muestra.

- `start_url` del manifiesto sigue en `/`: cambiarlo no llega bien a quien ya la
  tiene instalada, y no hace falta.
- **Punto delicado:** cerrar sesión, cambiar la contraseña, dar de baja la cuenta y
  una renovación fallida navegan a una pantalla pública. La sesión tiene que
  estar limpia **antes** de navegar, o el guardián devolvería a la principal. Hoy
  los cuatro casos la limpian antes; se fija con pruebas.

**Descartado:** redirigir desde cada pantalla, que la dejaría ver un instante.

## D-72 · Instalar desde el menú de la cuenta

**Contexto.** RF-246, DP-147.

**Decisión.** La pantalla principal lee el mismo `InstalacionService` que la
portada. La opción aparece cuando `modo()` no es `oculto`, así que las opciones del
menú pasan a ser un valor calculado.

- **Dirección de los pasos con sesión: `/instalar-aplicacion`**, hija de la
  pantalla principal, como `/perfil`. No va bajo `/movimientos/`, donde chocaría
  con `movimientos/:codPublico` y heredaría la marca de «Gasto» de la ventana.
- El contenido de los pasos se separa de su ventana: la pantalla principal ya
  aporta la suya (D-41) y no puede haber una dentro de otra.

## Revisiones de decisiones anteriores

### D-66 · Instalación como aplicación — Revisión 7.1.0

La tabla de detección distingue el navegador (RF-235, DP-146). `ModoInstalacion`
pasa a tener siete valores. **El orden importa:** la primera fila que se cumple
decide.

| Situación | Cómo se detecta | Modo |
|---|---|---|
| Usándose instalada | Sin cambios | `oculto` |
| iPhone o iPad, otro navegador | Dispositivo de Apple con `CriOS/`, `FxiOS/`, `EdgiOS/`, `OPT/`, `OPiOS/` o `DuckDuckGo/`, o sin `Version/` (navegador dentro de otra aplicación) | `pasos-apple-otro` |
| iPhone o iPad, Safari | Los demás de Apple | `pasos-apple` |
| Android, instalada | Sin cambios | `oculto` |
| Android, instalación disponible | Sin cambios, **en cualquier navegador** | `lanzar` |
| Android, Samsung Internet | `SamsungBrowser/` | `pasos-samsung` |
| Android, otro navegador | Sin `Chrome/`, o con `Firefox/`, `EdgA/`, `OPR/`, `DuckDuckGo/`, `Vivaldi/`, `YaBrowser/`, `MiuiBrowser/`, `HuaweiBrowser/`, `HeyTapBrowser/` o `; wv)` | `pasos-android-otro` |
| Android, Chrome | Los demás de Android | `pasos-android` |
| Cualquier otro (ordenador) | Sin cambios | `oculto` |

- **Brave se presenta como Chrome o Safari**, y recibe sus pasos: se acepta.
- **Samsung Internet no ofrece instalarla** (versión 27.0.9.7, comprobado por la
  responsable). Su [documentación][samsung-criteria] exige un service worker. Es
  la causa más probable; no se ha probado con uno.
- **Sigue sin service worker, también mínimo.** El motivo de Samsung Internet
  (3,7 % del uso en móvil en España, noviembre de 2026) no compensa el riesgo de
  dejar a la gente con una versión antigua, ni hay garantía de que funcione.

[samsung-criteria]: https://samsunginternet.github.io/docs/ambient-badging


### D-29 · CORS — Revisión V7

Se mantiene con el origen de producción (D-60). Sale de las decisiones
aplazadas.

### D-30 · Composición completa — Revisión V7

No cambia: sigue siendo el ensayo local. Producción tiene su propia composición
(D-57).

### D-45 · Proceso programado — Revisión V7

Dentro de la API también en producción, con una réplica (D-67). Las dos
decisiones aplazadas quedan cerradas.

### D-53 · Migrador — Revisión V7

En producción se lanza como servicio `migrador` de la composición, con perfil
propio, antes de cada `up` (D-57, D-59). Lo que hace no cambia.

### D-54 · Cadenas de Neon — Revisión V7

La de producción pasa al `.env.produccion` del servidor (D-63). Sigue sin
entrar en el repositorio ni en el `.env` local.

---

## Decisiones aplazadas

Se añaden a las de los `research.md` anteriores. Salen las cuatro que la V6
dejó para la V7: CORS, el proceso programado en producción y con varias
réplicas, y lanzar el migrador desde el orquestador.

| Cuestión | Motivo | Cuándo |
|---|---|---|
| Publicar automáticamente al etiquetar (CI) | Se publica a mano, siguiendo el procedimiento (D-59) | Por definir |
| Copias periódicas automáticas de producción | El Principio X solo exige la copia antes de migrar (D-61) | Por definir |
| Avisos cuando la aplicación deja de estar disponible | Fuera de alcance (spec §8) | Por definir |
| `navigator.install()` | Experimental y en un solo motor (D-66) | Cuando esté disponible en más navegadores |
| Angular 22 y `ngx-echarts` 22 | DP-119 | Después de la V7, antes de junio de 2027 |
