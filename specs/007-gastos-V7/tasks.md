# Tareas — App de Control de Gastos, V7

**Feature:** `007-gastos-V7`
**Versión:** 7.1.0
**Fecha:** 2026-12-18
**Estado:** T338 a T366, aprobadas por la responsable del proyecto el 2026-12-08 y
terminadas; T367 a T381 (7.1.0), aprobadas el 2026-12-18
**Documentos de referencia:** `spec.md` v7.1.0, `research.md` v7.1.0,
`plan.md` v7.1.0 y `decisiones-previas.md` de esta carpeta;
`specs/006-gastos-V6/contracts/openapi.yaml` v6.0.0;
`specs/005-gastos-V5/data-model.md` v5.0.0; `DESIGN.md` 3.5.0 (3.4.1 hasta T366);
`specs/constitution.md` 1.4.0. Para lo que la V7 no cambia, los documentos de
la V6, la V5, la V4, la V3 y la V2 (DP-70).

---

## Cómo leer este documento

Cada tarea tiene la forma de las versiones anteriores:

```
- [ ] **T338** [P] · Título de la tarea
  `ruta/al/fichero.ts` · Req: RF-XXX · Dep: T000
  ✓ Criterio comprobable de que está terminada
```

- **[P]** señala que la tarea no depende de la inmediatamente anterior y puede
  abordarse en paralelo o en otro orden dentro de su fase.
- **Req** es el requisito de `spec.md` que satisface. Una tarea sin requisito es
  infraestructura, y cita entre paréntesis la decisión que la justifica
  (Principio VIII).
- **Dep** son las tareas que deben estar terminadas antes. Las de la V1 a la V6
  (T001–T337) se dan por terminadas.
- **✓** es el criterio de terminación.
- **[R]** señala una tarea que **ejecuta la responsable** en el servidor, en
  DonDominio, en Neon o con un teléfono. El agente prepara las órdenes,
  comprueba desde fuera lo que se puede y anota la constancia que ella le dé.
  Nunca tiene acceso al servidor ni a los secretos (S-09).

**La numeración continúa la de la V6** (DP-133): tareas desde T338 y fases desde
la 40.

| Fase | Al terminarla tienes | Tareas |
|---|---|---|
| 40 · Base | Respuestas sin versiones, manifiesto, detección de la instalación, iconos y `Ventana` con alto natural | T338–T342 |
| 41 · Pantallas públicas | Portada con botón de instalar y pie, ventana de pasos, pie en el inicio de sesión y el alta | T343–T346 |
| 42 · Ficheros de despliegue | Composición de producción con Caddy y recuperación automática, ensayada en local | T347–T349 |
| 43 · Procedimiento | El apartado de publicación del `README.md` | T350 |
| 44 · Primera publicación | La aplicación en `https://puntoclaro.es`, con versión nueva, vuelta atrás y copia comprobadas | T351–T356 |
| 45 · Validación y cierre | V7 validada en producción y cerrada | T357–T366 |
| 46 · Incidencias de producción | Las siete incidencias de `bugs-produccion.md`, resueltas en `develop` | T367–T378 |
| 47 · Publicación de `v1.1.0` | Las correcciones publicadas y comprobadas en los teléfonos | T379–T381 |

**44 tareas**, 29 de la 7.0 y 15 de la 7.1.0. Ninguna está bloqueada por documentación: el diseño, los textos y
las decisiones técnicas están cerrados.

**Entorno.** Se desarrolla y se prueba contra el PostgreSQL local de
`docker-compose.yml`, también el ensayo de la composición de producción (T349).
**La V7 no tiene migraciones** ni cambia el contrato. Neon solo se toca desde
el servidor de producción, a partir de T353, y en T356 para la copia. Las
pruebas automáticas no se lanzan nunca contra Neon (DP-126).

**Dependencias:** solo la imagen oficial de Docker `caddy`, ya aprobada
(D-56), con etiqueta exacta en T347. Ningún paquete de npm. Cualquier otra, se
para y se propone (`AGENTS.md`).

**Secretos.** Ninguna cadena de conexión, clave, contraseña ni IP del servidor
se escribe en el repositorio, en una constancia ni en la conversación con el
agente. Las constancias de la fase 44 dicen qué se hizo y qué se comprobó, sin
valores (D-54, D-63).

**Pushes y etiquetas** los hace la responsable. El agente no hace push.

---

## Fase 40 · Base

- [ ] **T338** [P] · Respuestas sin tecnología ni versiones
  `apps/api/src/main.ts`, `apps/api/test/`, `apps/web/nginx.conf.template` · Req: CE-024 (D-64, Principio IV) · Dep: —
  ✓ `expressApp.disable('x-powered-by')` en `main.ts`; una prueba de la API comprueba que una respuesta de éxito, un `404` y un `401` no llevan `X-Powered-By`; `server_tokens off;` en la plantilla de nginx; en la composición completa, `curl -I http://localhost:8080/` y `/api/health` no muestran la versión de nginx ni `X-Powered-By`; las suites existentes pasan

- [ ] **T339** [P] · Manifiesto e iconos de instalación
  `apps/web/public/site.webmanifest`, `apps/web/public/icon-192.png`, `icon-512.png`, `maskable-512.png`, `apps/web/src/index.html`, `apps/web/nginx.conf.template` · Req: RF-233 (D-66; `DESIGN.md` §2.2) · Dep: —
  ✓ Iconos copiados de `specs/004-gastos-V4/logotipo/web/` sin modificar; el manifiesto con `id`, `start_url` y `scope` `/`, `display: standalone`, `lang: es`, `name` y `short_name` «Punto Claro», los tres iconos (el adaptable con `purpose: maskable`), `theme_color` y `background_color` `#0E3F4A`, `prefer_related_applications: false` y `related_applications` con `platform: webapp` y la dirección del propio manifiesto; `<link rel="manifest">` en `index.html`; nginx sirve el manifiesto como `application/manifest+json` y sin caché larga; una prueba lee el manifiesto, comprueba esos campos y que cada icono existe; en Chrome, el panel Application de DevTools no muestra errores del manifiesto

- [ ] **T340** · Detección de la instalación
  `apps/web/src/app/core/instalacion/detectar-instalacion.ts` · Req: RF-234, RF-235, RF-236 (D-66) · Dep: —
  ✓ Función pura que recibe el agente de usuario, `maxTouchPoints`, si se está usando instalada, si hay una instalación disponible del navegador y si consta instalada, y devuelve `oculto`, `lanzar`, `pasos-apple` o `pasos-android` según la tabla de D-66; **sin** leer `window` ni `navigator` dentro; una prueba por fila de la tabla, y además: iPad que se presenta como Mac (`pasos-apple`), Mac sin pantalla táctil (`oculto`), ordenador táctil con Windows (`oculto`), Chrome y Firefox en iPhone (`pasos-apple`), tableta Android (`lanzar` o `pasos-android`), Android ya instalada (`oculto`) y cualquier dispositivo usándose instalada (`oculto`); la anchura de la ventana no interviene

- [ ] **T341** · Servicio de instalación
  `apps/web/src/app/core/instalacion/instalacion.service.ts` · Req: RF-234, RF-236 (D-66) · Dep: T339, T340
  ✓ Se crea al arrancar la aplicación, para no perder `beforeinstallprompt`, que se guarda con `preventDefault`; consulta `getInstalledRelatedApps()` solo si existe; escucha `appinstalled`; expone una señal con el resultado de T340 y `instalar()`, que lanza `prompt()` y, si la persona lo rechaza, deja el botón como estaba; pruebas con eventos simulados para: evento recibido, sin evento, rechazo, aceptación, `appinstalled`, `getInstalledRelatedApps` con y sin resultado, y modo instalado; no usa `navigator.install()` (D-66)

- [ ] **T342** [P] · Iconos de interfaz y `Ventana` con alto natural
  `apps/web/src/app/shared/iconos.ts`, `apps/web/src/app/shared/ventana/` · Req: RF-235, RF-237 (`DESIGN.md` §8.29, §12.2) · Dep: —
  ✓ `device-mobile`, `export`, `dots-three`, `plus-square`, `linkedin-logo` y `github-logo` copiados de Phosphor regular en la constante, con su prueba de que existen; `Ventana` admite que la hoja móvil tenga su alto natural en lugar de empezar a 112 px, sin cambiar las ventanas existentes; una prueba comprueba las dos formas y que, sobre una pantalla que no es la principal, deja `inert` el contenido de detrás y devuelve el foco al cerrar

---

## Fase 41 · Pantallas públicas

- [ ] **T343** [P] · Pie de las pantallas públicas
  `apps/web/src/app/shared/pie-publico/` · Req: RF-237 (`DESIGN.md` §8.28, §11.5) · Dep: T342
  ✓ Componente `<footer>` sin divisor ni fondo, texto en `body-sm` y `texto-2`; en la vista móvil (`esEscritorio` falso, D-43) el texto corto de §11.5 en una línea y los dos iconos centrados debajo; en la de escritorio el texto largo centrado y los iconos a la derecha; enlaces reales con las direcciones de §11.5, `target="_blank"`, `rel="noopener noreferrer"`, `aria-label` de §11.5, áreas de 44 × 44 px y hover de §8.28; icono `aria-hidden`; pruebas de las dos vistas, los atributos de los enlaces y que el texto corto no contiene «Proyecto académico»; sin valores arbitrarios salvo los justificados como en el resto del código

- [ ] **T344** · Portada con botón de instalar y pie
  `apps/web/src/app/features/landing/` · Req: RF-234, RF-236, RF-237 (`DESIGN.md` §9.5) · Dep: T341, T343
  ✓ 40 px entre la cabecera y la ilustración en móvil, sin cambiar el escritorio; el botón de texto «Instalar la aplicación» con su icono, a 24 px de «Iniciar sesión» (apilado en móvil, en la fila en escritorio), visible según el servicio de T341: oculto, lanza `instalar()` o navega a `/instalar`; cuando no se muestra no deja hueco; el pie al final; un `<router-outlet>` para la ventana; pruebas de las cuatro salidas de la detección, de la navegación y del pie; la ilustración y los textos existentes no cambian

- [ ] **T345** · Ruta y ventana de los pasos de instalación
  `apps/web/src/app/app.routes.ts`, `apps/web/src/app/features/landing/pasos-instalacion/`, `apps/web/src/app/shared/ventana/` · Req: RF-234, RF-235 (D-66; `DESIGN.md` §8.29, §11.5) · Dep: T342, T344
  ✓ La portada como ruta de diseño con un hijo vacío e `instalar`, sin `pathMatch: 'full'`; `app.routes.spec.ts` comprueba que `/`, `/instalar`, `/login`, `/registro`, `/movimientos`, `/perfil`, `/analisis/detalle` y una dirección inexistente llegan donde deben; la ventana usa `Ventana` con alto natural en móvil y 480 px en escritorio (`Ventana` admite un tercer ancho de 480 px, con su prueba, sin cambiar las ventanas existentes; M-01), título «Instalar Punto Claro», la entrada y los tres pasos de Apple o de Android según T340 (Android si se abre desde un ordenador), con los iconos en su caja de 22 px `aria-hidden`, y «Entendido»; se cierra con cerrar, «Entendido», Escape y Atrás, y no con el velo; pruebas de las dos variantes, el cierre, el foco y `inert`

- [ ] **T346** [P] · Pie en el inicio de sesión y el alta
  `apps/web/src/app/features/auth/` · Req: RF-237 (`DESIGN.md` §9.6) · Dep: T343
  ✓ El pie al final de la página en las dos pantallas, fuera de la caja de escritorio, empujado abajo cuando el contenido no llena la pantalla; los formularios, sus textos y su conducta no cambian; ninguna pantalla con sesión muestra el pie (prueba sobre la pantalla principal); `responsive.spec.ts` amplía portada, pasos, inicio de sesión y alta a 360, 1024 y 1280 px

---

## Fase 42 · Ficheros de despliegue

- [ ] **T347** · Composición de producción y `Caddyfile`
  `docker-compose.produccion.yml`, `despliegue/Caddyfile`, `.env.produccion.example`, `.gitignore` · Req: RF-238, RF-241 (D-56, D-57, D-60, D-63, D-65, D-67) · Dep: —
  ✓ Servicios `caddy`, `web`, `api` y `migrador` (perfil `migracion`) según D-57, sin `db`; **solo `caddy` publica puertos**; imágenes `puntoclaro-*:${VERSION}` sin valor por defecto; `restart: unless-stopped` y registro acotado en los tres servicios; `api` y `migrador` con `env_file`, `caddy` solo con `DOMINIO` y `CORREO_ACME` por interpolación; el `Caddyfile` con `{$DOMINIO}`, `header -Server`, HSTS sin `includeSubDomains` y la redirección de `www` conservando la ruta; **etiqueta exacta de `caddy:2.11.x-alpine` consultada en Docker Hub y anotada en la constancia, con la fecha**; `.env.produccion.example` con todas las variables de `plan.md` §4 y valores ficticios; `.gitignore` excluye `.env.produccion`; `docker compose -f docker-compose.produccion.yml --env-file .env.produccion.example config` es válido

  Constancia (2026-12-08): etiqueta exacta `caddy:2.11.9-alpine` (consultada en Docker Hub, última actualización `2026-11-13T08:52:38.2183Z`).

- [ ] **T348** · Recuperación automática de la API
  `docker-compose.produccion.yml`, `despliegue/reiniciar-unhealthy.sh`, `despliegue/puntoclaro-salud.service`, `despliegue/puntoclaro-salud.timer` · Req: RF-239 (D-58, D-67) · Dep: T347
  ✓ Comprobación de salud de `api` con Node contra `/api/health` (no `/ready`): cada 15 s, 5 s de margen, 3 reintentos y 30 s de gracia; el script reinicia con `docker restart` solo los contenedores del proyecto en estado `unhealthy` y lo registra; las dos unidades de `systemd` lo lanzan cada 30 s; `shellcheck` sin avisos sobre el script, o, si no está disponible, revisión anotada

  Revisión del script (2026-12-08, `shellcheck` no instalado en el equipo): `#!/bin/sh` con `set -eu`, `CDPATH=` y `--` en `cd`/`dirname`/`basename`, todas las expansiones entrecomilladas salvo `for id in $contenedores` (IDs hexadecimales separados por salto de línea), `printf` con formato literal en comillas simples.

- [ ] **T349** · Ensayo local de la composición de producción
  `docker-compose.produccion.yml` · Req: RF-238, RF-239, RF-240, CE-024 (`plan.md` §3.2) · Dep: T338, T339, T344, T345, T346, T348
  ✓ Con `DOMINIO=localhost`, `VERSION=ensayo` y un `.env.produccion` de ensayo **contra el PostgreSQL local** (nunca Neon): las tres imágenes se construyen; el migrador se lanza con `run --rm` y termina con código 0; `https://localhost` sirve la portada y `http://localhost` redirige a `https`; `/api/health` y `/api/health/ready` responden `200`; ninguna respuesta lleva `Server`, `X-Powered-By` ni versión; la cabecera HSTS está; `TRUST_PROXY=2` da límites de intento independientes a dos `X-Forwarded-For` distintos; con la API congelada desde fuera (`docker kill --signal=STOP`) pasa a `unhealthy` y el script, lanzado a mano, la devuelve a `healthy`; volver a otra `VERSION` ya construida funciona; los contenedores, imágenes de ensayo y el fichero de ensayo se borran al terminar; constancia anotada

  Constancia (2026-12-08): ensayado con `DOMINIO=localhost`, `VERSION=ensayo` y `.env.produccion` temporal contra `app-gastos-db` local. Construidas las tres imágenes (`puntoclaro-web:ensayo`, `puntoclaro-api:ensayo`, `puntoclaro-migrador:ensayo`). `run --rm migrador` salió con código 0 (23 migraciones, siembra completada). `http://localhost/` devolvió `301` hacia `https://localhost/`, `https://www.localhost/ruta-prueba` devolvió `301` hacia `https://localhost/ruta-prueba` y `https://localhost/` sirvió la portada (`200`), con `Strict-Transport-Security: max-age=31536000` y sin `Server`, `Via`, `X-Powered-By` ni versiones (se ajustó `despliegue/Caddyfile` con bloques `http://` explícitos y `-Via`). `/api/health` y `/api/health/ready` respondieron `200`. Con `TRUST_PROXY=2`, inyectando `X-Forwarded-For` directamente a `web` (nginx) para simular el salto tras Caddy (a través de Caddy el `X-Forwarded-For` del cliente se descarta, como se quiere), `198.51.100.1` recibió `429` al sexto intento de acceso y `198.51.100.2` recibió `401`. Tras `docker kill --signal=STOP app-gastos-api-1`, pasó a `unhealthy`; `despliegue/reiniciar-unhealthy.sh` lo reinició y volvió a `healthy`. Probado el cambio a `VERSION=ensayo-v2` y la vuelta atrás a `VERSION=ensayo` con `/api/health/ready` en `200`. Contenedores, volúmenes, imágenes de ensayo y `.env.produccion` eliminados al finalizar.

---

## Fase 43 · Procedimiento

- [ ] **T350** · Procedimiento de publicación en el `README.md`
  `README.md` · Req: CE-020, CE-021 (DP-139, D-59, D-61, D-62, D-63; `plan.md` §3.3) · Dep: T349
  ✓ Apartado «8. Publicar en producción (V7)» con los nueve puntos de `plan.md` §3.3; cada paso dice qué hace, la orden exacta y cómo se comprueba; ninguna orden lleva valores reales (dominio sí; cadenas, claves, contraseñas e IP, nunca); separa lo que se hace una vez de lo que se hace en cada versión; incluye volver atrás, la copia y su restauración (D-61) con el aviso de que el volcado tiene datos personales, y el apartado «Qué hacer si»; el resto del `README.md` dice que la V7 está en construcción y que la aplicación se publica en `https://puntoclaro.es`; **la responsable lo lee y lo da por bueno antes de T351**

  Constancia (2026-12-08): la responsable ha leído el apartado «8. Publicar en producción (V7)» del `README.md` entero y lo ha dado por bueno.

---

## Fase 44 · Primera publicación

- [ ] **T351** [R] · Preparar el servidor
  VPS de Contabo · Req: CE-024 (D-62; `README.md` §8) · Dep: T350
  ✓ La responsable sigue el `README.md`: usuario `despliegue` con clave SSH, SSH sin contraseña ni `root` comprobado en una segunda sesión antes de cerrar la primera, `ufw` con 22, 80 y 443, `unattended-upgrades`, Docker con arranque automático, Git y el temporizador de T348 activo; **desde fuera**, el agente comprueba (con el visto bueno de la responsable para sondear su servidor) que una conexión SSH sin clave se rechaza y que los puertos habituales distintos de 22, 80 y 443 no responden; cualquier paso del `README.md` que no funcione tal cual se corrige en el `README.md`; constancia sin IP ni valores

  Constancia (2026-12-09): servidor Ubuntu 24.04.5 LTS preparado siguiendo `README.md` §8.1; usuario `despliegue` con clave `ed25519` (`ssh puntoclaro`), `PasswordAuthentication no`, `KbdInteractiveAuthentication no` y `PermitRootLogin no` (`sshd -T`), comprobado en segunda sesión antes de cerrar `root`; `ufw` activo (`deny incoming`, `22/tcp`, `80/tcp`, `443/tcp`, `443/udp`); `unattended-upgrades` con `Automatic-Reboot` desactivado; Docker `29.10.1` + Compose `v5.8.1` (`enabled`), Git `2.43.0` y `/opt/puntoclaro` propiedad de `despliegue`. Comprobación desde fuera (ejecutada por la responsable): SSH sin clave rechazado para `despliegue` y `root`, puerto `22` abierto, `80`/`443` cerrados hasta levantar Caddy y `3000`/`5432`/`8080` cerrados (`False`). El temporizador de T348 se instala tras clonar el repositorio en T353 (`README.md` §8.1.7 y §8.3.3).

- [ ] **T352** [R] · DNS y secretos
  DonDominio, `/opt/puntoclaro/.env.produccion` · Req: RF-238 (D-56, D-63) · Dep: T351
  ✓ Registros `A` de `puntoclaro.es` y `www.puntoclaro.es` hacia el VPS, **sin `AAAA`** (se decide en T354), y el agente comprueba desde fuera que resuelven y que no hay ningún `AAAA`; `.env.produccion` creado por la responsable desde el ejemplo, con permisos `600`, las cadenas de Neon producción y una `JWT_SECRET` nueva; ningún valor pasa por la conversación ni por el repositorio; constancia sin valores

  Constancia (2026-12-09): registros `A` de `puntoclaro.es` y `www.puntoclaro.es` configurados en DonDominio hacia el VPS y comprobados desde fuera con `Resolve-DnsName` (ambos resuelven a la IP del VPS confirmada por la responsable; consultas `AAAA` sin registros `AAAA`). Fichero `/opt/puntoclaro/.env.produccion` creado desde `.env.produccion.example` con permisos `-rw-------` (`600`) de `despliegue`, cadenas de Neon producción, `JWT_SECRET` nueva y correo ACME sin pasar ningún valor por la conversación ni por el repositorio.

- [ ] **T353** [R] · Primera publicación, `v1.0.0-rc.1`
  Servidor · Req: RF-238, RF-240, RF-241 (D-59, D-61) · Dep: T352
  ✓ La responsable crea y sube la etiqueta; en el servidor: clonado, imágenes construidas, **copia de ensayo** de D-61 (rama de Neon y volcado, aunque la base solo tenga catálogos), migrador sin migraciones pendientes, `up -d`, y `https://puntoclaro.es/api/health/ready` responde `200`; **desde fuera**, el agente comprueba: certificado válido de Let's Encrypt, `http://` y `www` redirigen conservando la ruta, HSTS presente, sin `Server` ni `X-Powered-By`, y la portada carga; el registro de la API muestra el proceso programado activo; nadie crea todavía una cuenta (CE-001, T357); constancia anotada

  Constancia (2026-12-10): por decisión de la responsable (al ser la primera etiqueta pública del repositorio), la etiqueta publicada es `v1.0.0-rc.1` (equivalente a `v7.0.0-rc.1`). Clonado en `/opt/puntoclaro/app`, `puntoclaro-salud.timer` activo (`active (waiting)`), imágenes `puntoclaro-web:v1.0.0-rc.1`, `puntoclaro-api:v1.0.0-rc.1` y `puntoclaro-migrador:v1.0.0-rc.1` construidas; copia de ensayo D-61 creada (rama `copia-antes-v1.0.0-rc.1` en Neon y volcado `copia-antes-v1.0.0-rc.1.dump` de 50 637 bytes fuera del repo); migrador sin migraciones pendientes (23 aplicadas, siembra idempotente 23 monedas y 249 países); `up -d` con `api` `(healthy)`, `caddy` y `web` arriba; `logs api` muestra `ProcesoProgramadoService` ejecutándose al arrancar (`zona: Europe/Madrid`). Comprobado desde fuera por el agente: `https://puntoclaro.es/api/health/ready` responde `200` (`{"estado":"ok","bbdd":"ok"}`), certificado Let's Encrypt válido (`CN=puntoclaro.es`, emisor `CN=YE2, O=Let's Encrypt, C=US`, expira `10/03/2027`), `http://puntoclaro.es/ruta-prueba` y `https://www.puntoclaro.es/ruta-prueba` devuelven `301` hacia `https://puntoclaro.es/ruta-prueba`, `Strict-Transport-Security: max-age=31536000` en `/` y `/api/health` sin `Server`, `Via` ni `X-Powered-By`, y la portada (`<title>Punto Claro</title>`) carga. Sin cuentas creadas en producción.

- [ ] **T354** [R] · Recuperación automática en producción
  Servidor · Req: RF-239, CE-024 (D-58, D-62) · Dep: T353
  ✓ Con la API congelada (`docker kill --signal=STOP`), el temporizador la reinicia en menos de dos minutos sin intervención; tras reiniciar el servidor, la aplicación vuelve a responder sola; **CE-024** completo desde fuera: solo 22, 80 y 443, SSH con contraseña o como `root` rechazado, y cabeceras sin versiones; **IPv6, al final** (decidido el 2026-12-09): se comprueba que el servidor tiene su dirección IPv6, que `ufw` la cubre, que Caddy escucha en `[::]:80` y `[::]:443` y que se llega desde una red con IPv6; solo si todo sale bien se crean los `AAAA` de `puntoclaro.es` y `www` y se comprueba de nuevo la web con candado por IPv6; si algo falla, no se crean (o se borran) y queda como pendiente; constancia anotada

  Constancia (2026-12-10): congelado `app-api-1` con `docker kill --signal=STOP`, el temporizador `puntoclaro-salud.timer` lo reinició automáticamente sin intervención en menos de dos minutos (medición cronometrada con `docker inspect`: `unhealthy` a `+51 s`, reinicio con nuevo `StartedAt` a `+92 s`, `healthy` a `+97 s`); tras `sudo reboot`, los tres contenedores arrancaron solos (`api` `(healthy)`) y `https://puntoclaro.es/api/health/ready` respondió `{"estado":"ok","bbdd":"ok"}`. Comprobado **CE-024** completo desde fuera (con permiso de la responsable): puertos `22, 80, 443` abiertos (`True`), `3000, 5432, 8080` cerrados (`False`), `ssh` sin clave rechazado (`Permission denied (publickey)`) para `despliegue` y `root`, y cabeceras sin versiones. IPv6: en el servidor, `eth0` tiene IPv6 global, `/etc/default/ufw` tiene `IPV6=yes` con reglas `(v6)` y `ss -tlnp` muestra escucha en `[::]:80` y `[::]:443`; al probar desde el equipo (red fija y datos compartidos del móvil), ninguna red local tenía salida IPv6 (`curl: (7) Failed to connect ... after 0 ms`), por lo que no se crean los registros `AAAA` y queda pendiente para cuando haya una red con IPv6.

- [ ] **T355** [R] · Versión nueva y vuelta atrás (CE-020)
  Servidor · Req: CE-020, RF-240 (D-59; `plan.md` §3.5) · Dep: T354
  ✓ Siguiendo solo el `README.md`: se publica `v1.0.0-rc.2` (con, al menos, la constancia de las tareas anteriores), se vuelve a `v1.0.0-rc.1` y se sube otra vez a `rc.2`; en cada paso `https://puntoclaro.es/api/health/ready` responde y la portada carga; las imágenes se limpian dejando las dos últimas; cualquier paso que no funcione tal cual se corrige en el `README.md`; constancia anotada

  Constancia (2026-12-10): siguiendo `README.md` §8.5 y §8.6 con las etiquetas `v1.0.0-rc.2` y `v1.0.0-rc.1` (decididas en T353), se publicó `v1.0.0-rc.2` (con las constancias de T353 y T354), se volvió a `v1.0.0-rc.1` y se volvió a subir a `v1.0.0-rc.2`. En los tres pasos `https://puntoclaro.es/api/health/ready` respondió `{"estado":"ok","bbdd":"ok"}` (`200`) y la portada cargó (`HTTP/1.1 200 OK`, `<title>Punto Claro</title>`). `docker image ls 'puntoclaro-*'` conserva las dos últimas versiones (`v1.0.0-rc.1` y `v1.0.0-rc.2`). El procedimiento funcionó sin correcciones necesarias en el `README.md`.

- [ ] **T356** [R] · Copia y restauración comprobadas (CE-021)
  Neon, equipo de la responsable · Req: CE-021 (D-61, Principio X) · Dep: T353
  ✓ Rama `copia-antes-v1.0.0-rc.1` creada en Neon; el volcado de T353 se restaura con `pg_restore` en el **PostgreSQL local de Docker** (nunca en Neon) y las cuentas de migraciones, catálogos, personas usuarias y movimientos coinciden con las de producción en ese momento; se anota cómo se restauraría la rama; el volcado se borra o se guarda con el cuidado de D-61; constancia anotada, sin valores

  Constancia (2026-12-10): rama `copia-antes-v1.0.0-rc.1` creada en Neon desde `production`. El volcado `copia-antes-v1.0.0-rc.1.dump` (50 637 bytes) se restauró en la base `copia_prueba` del PostgreSQL local (`app-gastos-db`, nunca en Neon) filtrando el parámetro `pg_attver` propio de Neon (`pg_restore ... | grep -v pg_attver | psql -v ON_ERROR_STOP=1`) y se corrigieron las órdenes en `README.md` §8.7 para evitar `pg_attver` y el anidado de comillas en PowerShell 5.1. Las cuentas en `copia_prueba` y en el editor SQL de Neon (`production`) coincidieron: `23` migraciones, `222` categorías, `0` personas usuarias y `0` movimientos. Restauración de la rama en Neon: en la consola de Neon, *Restore branch* sobre `production` eligiendo `copia-antes-v1.0.0-rc.1`. Base `copia_prueba` y `/tmp/copia.dump` eliminados de `app-gastos-db`; el volcado local se borró tras comprobar su restauración en el PostgreSQL local.

---

## Fase 45 · Validación y cierre

- [ ] **T357** [R] · Observación de CE-001 en teléfonos físicos
  Aplicación publicada · Req: CE-001 (DP-141) · Dep: T355
  ✓ Dos observaciones, cada una en un teléfono físico, desde la portada de `https://puntoclaro.es`, sin cuenta previa y sin ayuda: la responsable, con su cuenta real, que se queda; y una persona que no conoce la aplicación, observada sin ayudarla, que da de baja su cuenta al terminar; de cada una se anotan el tiempo hasta el primer movimiento registrado, el dispositivo y las dificultades; **CE-001 se acredita con la medida de la persona que no conoce la aplicación**; la limitación de la de la responsable queda anotada; sin datos personales de la otra persona en la constancia

  Constancia (2026-12-11): tres observaciones en teléfonos físicos sobre `https://puntoclaro.es`, sin datos personales en la constancia. Observación 1 (responsable, conocimiento previo): iPhone 16 Pro (app instalada desde menú de inicio), `1:32` hasta el primer movimiento registrado; dificultades: teclado móvil sin salto/aceptar entre campos, zoom automático en iOS al enfocar formularios y difuminado superior en la app instalada. Observación 2 (conocimiento previo): Samsung A36 (navegador propio de Samsung), `1:45`; dificultades: teclado móvil sin salto/aceptar entre campos. Observación 3 (persona sin conocimiento previo de la aplicación, observada sin ayuda — **acredita CE-001 < 2 min**): iPhone 18 Pro (Safari), `1:37`; dificultades: teclado móvil sin salto/aceptar entre campos y zoom automático en iOS al enfocar formularios. La responsable conserva una cuenta real en producción y las otras dos cuentas han sido dadas de baja. Dificultades recogidas en `bugs-produccion.md`.

- [ ] **T358** [R] · Recorrido completo en producción (CE-022)
  Aplicación publicada · Req: CE-022, CE-004, CE-007 (DP-141) · Dep: T357
  ✓ Con dos cuentas de prueba creadas para esto: alta, inicio de sesión, renovación de la sesión sin volver a pedir la contraseña, alta y consulta de movimientos, exportación a Excel, un recurrente que genera su movimiento **al día siguiente** por el proceso programado, y **CE-004**: una cuenta no puede leer ni modificar un movimiento de la otra (`404`); **CE-007**: los errores que se ven no contienen información técnica; al terminar, las dos cuentas se dan de baja y se comprueba que no queda nada suyo; constancia anotada

  Constancia (2026-12-14 a 2026-12-15): comprobado **CE-022**, **CE-004** y **CE-007** sobre `https://puntoclaro.es` con dos cuentas de prueba creadas para la validación (prueba ejecutada desde ordenador en navegador Google Chrome). Verificados: alta e inicio de sesión, renovación automática de la sesión tras caducar el token de acceso (`15 min`) sin volver a pedir contraseña, alta y consulta de movimientos, exportación a Excel (`.xlsx`), generación automática al día siguiente del movimiento recurrente por el proceso programado en producción, aislamiento entre cuentas (**CE-004**: comprobados tanto el intento de lectura como el de modificación sobre un movimiento de la otra cuenta, devolviendo ambos `404`) y mensajes de error sin información técnica (**CE-007**). Al terminar, ambas cuentas de prueba han sido dadas de baja y se ha verificado en base de datos que no queda rastro suyo.

- [ ] **T359** [R] · Instalación en Android y en iPhone (CE-023)
  Aplicación publicada · Req: CE-023, RF-233 a RF-236, HU-10 · Dep: T355
  ✓ En un teléfono Android con Chrome: primera visita a la portada (el botón abre los pasos de Android) y, tras interactuar, el botón lanza la instalación; instalada, se abre desde la pantalla de inicio sin barra del navegador, con nombre e icono, y la portada ya no muestra el botón; en un iPhone: el botón abre los pasos de Apple, siguiéndolos se instala y se abre igual; dentro de la aplicación instalada en el iPhone, iniciar sesión funciona; en un ordenador, la portada no muestra el botón; constancia anotada con modelos y versiones de sistema y navegador

  Constancia (2026-12-14): comprobado **CE-023** sobre `https://puntoclaro.es` sin incidencias. Android (Samsung A36, Android 17, Chrome `158.0.8127.125`): en primera visita a la portada el botón abre los pasos de Android; tras interactuar lanza la instalación nativa; instalada, se abre desde la pantalla de inicio sin barra del navegador, con nombre («Punto Claro») e icono, y la portada deja de mostrar el botón. iPhone (iPhone 16 Pro, iOS `27.2.1`, Safari del sistema —versión ligada a iOS `27.2.1`—): el botón abre los pasos de Apple, se instala siguiendo los pasos, se abre sin barra del navegador con nombre e icono, y el inicio de sesión dentro de la app instalada funciona. Ordenador (PC portátil con Windows 11, Brave `1.101.63`): la portada no muestra el botón de instalar.

- [ ] **T360** · Escenarios de aceptación de la V7 automatizados
  `apps/web/src/` · Req: CE-008 · Dep: T346
  ✓ Los cuatro escenarios de HU-10 tienen al menos una prueba automatizada que pasa, con su correspondencia anotada debajo de esta tarea, como en T332

  **Correspondencia de escenarios de aceptación de la V7 (CE-008, 2026-12-14):**

  | Historia | Escenario | Prueba automatizada | Estado |
  |---|---|---|---|
  | **HU-10** (P3) | 1. Pulsar el botón de instalar en Chrome en Android ofrece instalarla y, si se acepta, aparece en la pantalla de inicio | `apps/web/src/app/core/instalacion/detectar-instalacion.spec.ts` > «fila 4: Android con instalación disponible devuelve lanzar»; `apps/web/src/app/core/instalacion/instalacion.service.spec.ts` > «al recibir beforeinstallprompt llama a preventDefault y cambia modo a lanzar» y «instalar() lanza prompt() y, si la persona acepta, oculta el botón»; `apps/web/src/app/features/landing/landing.component.spec.ts` > «cuando el modo es lanzar, muestra «Instalar la aplicación» a 24 px y lanza instalar() al pulsarlo (T344, RF-234)» | ✅ Pasa |
  | **HU-10** (P3) | 2. Pulsar el botón de instalar en iPhone muestra los pasos para añadirla a la pantalla de inicio | `apps/web/src/app/core/instalacion/detectar-instalacion.spec.ts` > «fila 2: iPhone o iPad devuelve pasos-apple»; `apps/web/src/app/features/landing/landing.component.spec.ts` > «cuando el modo es pasos-apple, muestra el botón y navega a /instalar al pulsarlo (T344, RF-234, RF-235)»; `apps/web/src/app/features/landing/pasos-instalacion/pasos-instalacion.component.spec.ts` > «muestra los tres pasos exactos de Apple con sus iconos en caja de 22 px aria-hidden cuando modo es pasos-apple» | ✅ Pasa |
  | **HU-10** (P3) | 3. Ya instalada, al abrirla desde la pantalla de inicio se abre a pantalla completa, sin barra del navegador, y no ofrece instalarla otra vez | `apps/web/src/app/core/instalacion/manifiesto.spec.ts` > «el manifiesto existe y contiene todos los campos obligatorios de D-66»; `apps/web/src/app/core/instalacion/detectar-instalacion.spec.ts` > «fila 1: usándose instalada devuelve oculto en cualquier dispositivo» y «fila 3: Android ya instalada devuelve oculto incluso si hubiera evento disponible»; `apps/web/src/app/core/instalacion/instalacion.service.spec.ts` > «en modo instalado (display-mode: standalone o navigator.standalone) devuelve oculto»; `apps/web/src/app/features/landing/landing.component.spec.ts` > «oculta el botón «Instalar la aplicación» sin dejar hueco cuando el modo es oculto (T344, RF-236)» | ✅ Pasa |
  | **HU-10** (P3) | 4. En un navegador que no permite instalarla, no se muestra el botón de instalar | `apps/web/src/app/core/instalacion/detectar-instalacion.spec.ts` > «fila 6: cualquier ordenador devuelve oculto aunque haya instalación disponible» y «Mac sin pantalla táctil devuelve oculto»; `apps/web/src/app/core/instalacion/instalacion.service.spec.ts` > «sin evento beforeinstallprompt devuelve pasos-android en Android, pasos-apple en iPhone y oculto en ordenador»; `apps/web/src/app/features/landing/landing.component.spec.ts` > «oculta el botón «Instalar la aplicación» sin dejar hueco cuando el modo es oculto (T344, RF-236)» | ✅ Pasa |

- [ ] **T361** [P] · CE-005 en navegador real
  `apps/web/` · Req: CE-005, Principio VI · Dep: T346
  ✓ Medidas a 360, 1024 y 1280 px de la portada (con y sin botón), la ventana de pasos (las dos variantes) y el inicio de sesión y el alta con el pie: sin desbordamiento, controles de al menos 44 × 44 px, texto corto del pie en una sola línea a 360 px; recorrido con teclado de la portada, los pasos y los enlaces del pie; movimiento reducido; constancia anotada

  **Constancia de medición en navegador real (CE-005, Principio VI, 2026-12-14):**
  - **Entorno y método:** Google Chrome en Windows automatizado con `playwright-cli` (`run-code`) sobre `http://localhost:4200` (API y web en desarrollo), emulando escritorio, Android (Pixel 8) e iPhone (iOS 18.1) a `360×800`, `1024×800` y `1280×800` px.
  - **Sin desbordamiento:** `scrollWidth === clientWidth` (`overflow: false`) en los tres cortes en `/` (sin botón en escritorio y con botón en Android/iPhone), `/instalar` (variantes `pasos-android` y `pasos-apple`), `/login` y `/registro`.
  - **Medidas de controles (≥ 44 × 44 px):**
    - Portada (`/`): «Crear cuenta» e «Iniciar sesión» `328×50` (`360`) / `150×50` (`1024`/`1280`); botón «Instalar la aplicación» (en Android/iPhone) `328×44` (`360`), `139×58` (`1024`), `205×44` (`1280`); enlaces LinkedIn y GitHub del pie `44×44` en los tres cortes.
    - Ventana de pasos (`/instalar`, variantes `pasos-android` y `pasos-apple`): diálogo de `360` px (`360`) y `480` px (`1024`/`1280`); botón «Cerrar» `38×38` visible con área táctil efectiva `46×46` px (`::after` absoluto); «Entendido» `316×44` (`360`) / `116×44` (`1024`/`1280`).
    - `/login` y `/registro` con pie: «Volver» `44×44` (`360`), enlace logotipo `146×44`, «Mostrar u ocultar contraseña» `44×44`, «Entrar» `328×48` (`360`) / `358×48` (`1024`/`1280`), «Crear una» `73×44`, selectores País/Moneda `328×44` (`360`) / `271×44` (`1024`/`1280`), «Crear cuenta» `328×48` (`360`) / `558×48` (`1024`/`1280`), «Entrar» (enlace) `49×44`, enlaces del pie `44×44`.
  - **Pie de página:** a `360` px muestra el texto corto (`© 2026 Jesús Pérez Algaba • Punto Claro`) en una sola línea (`getClientRects().length === 1`); a `1024` y `1280` px muestra el texto largo (`© 2026 Jesús Pérez Algaba • Proyecto académico Punto Claro`) en una sola línea.
  - **Teclado y movimiento reducido:** `Tab` en portada recorre «Crear cuenta» → «Iniciar sesión» → «Instalar la aplicación» → enlace LinkedIn → enlace GitHub; `Enter` sobre «Instalar la aplicación» abre `/instalar` con foco inicial en `H2` («Instalar Punto Claro»), `Tab` recorre «Cerrar» y «Entendido», y `Escape` cierra la ventana y devuelve a `/`. Con `emulateMedia({ reducedMotion: 'reduce' })`, `matchMedia('(prefers-reduced-motion: reduce)').matches === true`.

- [ ] **T362** · Auditoría final de diseño
  `apps/web/` · Req: — (DP-92; `DESIGN.md` §10) · Dep: T361
  ✓ Auditoría con web-design-guidelines sobre lo nuevo de la V7; cada hallazgo, corregido o anotado con su motivo, salvo las reglas que `DESIGN.md` §10.5 no adopta; `node scripts/comprobar-tokens.mjs` sin usos heredados

  **Constancia de auditoría final de diseño (T362, DP-92, 2026-12-14):**
  - **Tokens heredados (`node scripts/comprobar-tokens.mjs`):** `175` ficheros examinados en `apps/web/src`, `0` ficheros con tokens heredados, `0` usos heredados.
  - **Fuente y ámbito:** reglas vigentes de `web-interface-guidelines` (`https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md`, consultadas el 2026-12-14) pasadas sobre lo nuevo y modificado en la V7 (`pie-publico.component.ts`, `landing.component.ts`, `pasos-instalacion.component.ts`, `ventana.component.ts`, `login.component.ts`, `registro.component.ts`, `index.html`).
  - **Reglas excluidas por `DESIGN.md` §10.5:** títulos y botones en estilo de título inglés (§2.3), reflejar filtros y pestañas en la dirección (salvo el tablón de detalle, RF-225), aviso del navegador `beforeunload` al salir con cambios (RF-196), virtualización de listas largas (RF-052, S-03) y marcadores de campo terminados en `…`.
  - **Resultado de la auditoría:** sin hallazgos nuevos que corregir en la V7. `PiePublicoComponent` usa `<footer>` semántico, enlaces `<a>` reales con `target="_blank"`, `rel="noopener noreferrer"`, `aria-label` descriptivos, áreas `44 × 44 px` (`size-11`), foco `:focus-visible`, `transition-colors` (sin `transition-all`) y `env(safe-area-inset-bottom)`; `PasosInstalacionComponent` usa `<ol>`, `aria-hidden="true"` en iconos decorativos, comillas tipográficas `« »` y `VentanaComponent` (`role="dialog"`, `overscroll-contain`, `inert` y retorno de foco); `LandingComponent` mantiene `[text-wrap:balance]` en `h1`, `tabular-nums`, `min-w-0` + `truncate` y `pt-safe`.

- [ ] **T363** · Verificación contra la constitución
  `specs/007-gastos-V7/plan.md` §6 · Req: Principios I a X · Dep: T356, T358, T359, T360, T362
  ✓ `plan.md` §6 se rehace con evidencias posteriores a la implementación y a la publicación, principio por principio, contra la constitución 1.4.0; las suites completas, `pnpm lint` y los dos `typecheck` pasan

- [ ] **T364** · Inventario de pendientes actualizado
  `specs/007-gastos-V7/pendientes-futuras-versiones.md` · Req: — (Principio IX) · Dep: T363
  ✓ Salen del inventario, con fecha y tarea, los puntos de la V7 (estrategia de despliegue y sondas, instalación como aplicación, CE-001 en un teléfono, CORS, dominio y proceso programado en producción); se añaden las decisiones aplazadas de `research.md` que no estén ya; el inventario pasa a `specs/008-gastos-V8/` con `git mv` en un commit propio, con su nota de alcance

- [ ] **T365** · Documentación de cierre
  `README.md` · Req: — (DP-132) · Dep: T364
  ✓ El `README.md` dice que la versión implementada y publicada es la V7, en `https://puntoclaro.es`; el procedimiento refleja las correcciones de T351 a T355

- [ ] **T366** [R] · Publicación de `v1.0.0`
  Servidor · Req: RF-240, CE-020 (D-59) · Dep: T365
  ✓ La responsable crea y sube la etiqueta `v1.0.0` sobre el commit final y la publica siguiendo el `README.md`; `https://puntoclaro.es/api/health/ready` responde y la portada carga; el agente comprueba desde fuera las cabeceras y las redirecciones; constancia anotada

  Constancia (2026-12-15): la responsable creó y subió la etiqueta `v1.0.0` y la publicó en el servidor siguiendo `README.md` §8.5. Comprobado desde fuera por el agente: `https://puntoclaro.es/api/health/ready` responde `200` (`{"estado":"ok","bbdd":"ok"}`), `https://puntoclaro.es/api/health` responde `200` (`{"estado":"ok"}`), `https://puntoclaro.es/` carga (`200`, `<title>Punto Claro</title>`), `http://puntoclaro.es/ruta-prueba` y `https://www.puntoclaro.es/ruta-prueba` devuelven `301` hacia `https://puntoclaro.es/ruta-prueba`, y las respuestas incluyen `Strict-Transport-Security: max-age=31536000` sin `Server`, `Via` ni `X-Powered-By`.

---

## Fase 46 · Incidencias de producción

Especificación 7.1.0. Solo se toca la web y la documentación: **ni la API, ni el
contrato, ni el esquema, ni los ficheros de despliegue.** Sin dependencias
nuevas. El análisis de cada incidencia está en `bugs-produccion.md`.

- [ ] **T367** [R] · Diagnóstico del difuminado en el iPhone
  Aplicación en desarrollo, en la red de casa · Req: RF-245 (D-70, DP-149) · Dep: —
  ✓ El agente prepara la prueba sin dejar código en `develop` y da a la responsable las órdenes para servir la web en su red y abrirla en el iPhone; la responsable la instala en la pantalla de inicio y confirma que **sin cambios se reproduce el difuminado**; se prueban las variantes de D-70 en su orden y una cada vez, en la portada y en el inicio de sesión, sin desplazar y desplazando; se elige la primera con la cabecera nítida y el logotipo sin tapar; la constancia dice qué se probó, el resultado de cada variante y la versión de iOS, sin IP ni datos personales; si ninguna funciona, se para y decide la responsable. Al terminar, la responsable borra el icono de prueba y deja de servir la web en la red
  - **Constancia (2026-12-18, iOS 27.2.1, aplicación instalada en pantalla de inicio desde red local):**
    - Sin cambios: se reproduce el difuminado sobre la parte superior del logotipo, «Punto Claro» y la flecha de volver en `/login`.
    - Variante 1 (franja fija opaca de 12 px, `display-mode: standalone`): sin desplazar, cabecera nítida y sin tapar; al desplazar, el logotipo se oculta bajo la franja opaca en lugar de pasar por debajo del efecto translúcido de iOS. Descartada por la responsable.
    - Variante 2 (franja fija opaca de 44 px, `display-mode: standalone`): tapa por completo el logotipo y «Punto Claro» en `/` y `/login`. Descartada.
    - Opción de la responsable (sin franja fija, separando la cabecera con `padding-top: calc(env(safe-area-inset-top, 0px) + 15px)` en `.pt-safe` solo en `display-mode: standalone`, probada con +20 px, +10 px y +15 px, junto con `pt-16` —64 px— en `/login` móvil): aprobada por la responsable; cabecera nítida sin desplazar, aceptando el difuminado nativo de iOS al desplazar. Requiere actualizar `spec.md` (`RF-245`), `research.md` (`D-70`), `DESIGN.md` (§8.30 y §9.6) y `tasks.md` (`T368`) antes de implementar T368.

- [ ] **T368** · Separación superior de la aplicación instalada
  `apps/web/src/styles.css`, `apps/web/src/app/features/movimientos/dashboard/dashboard.component.ts`, `apps/web/src/app/features/auth/login.component.ts` y sus pruebas · Req: RF-245 (D-70; `DESIGN.md` §8.30 y §9.6) · Dep: T367
  ✓ Con `display-mode: standalone`, `.pt-safe` vale `calc(env(safe-area-inset-top, 0px) + 15px)`; en el navegador sigue igual; en la cabecera de la pantalla principal, `pt-safe` y `pt-2` van en elementos distintos y se suman (hoy `pt-2` anula a `pt-safe`), sin cambio visible en el navegador; el inicio de sesión en móvil empieza 64 px por debajo de la cabecera (`pt-16`) y en escritorio sigue centrado, con la prueba de AJ-08 actualizada; no queda código de las franjas; con pruebas. Que se vea nítida en la pantalla principal se comprueba en T380

- [ ] **T369** [P] · Letra de los campos y doble toque
  `apps/web/src/app/shared/form-field/`, `shared/selector/`, `shared/campo-fecha/`, `features/movimientos/formulario/`, `features/movimientos/lista/`, `apps/web/src/styles.css` · Req: RF-244 (D-69; `DESIGN.md` §8.12, §8.13, §10.4) · Dep: —
  ✓ En navegador real, **todos** los campos de texto miden 16 px o más a 360 px y conservan su tamaño de antes a 1280 px, también el marcador, la descripción del movimiento, el buscador y los de las ventanas de contraseña, baja y categorías; los desplegables y las fechas, igual; sin desbordamiento ni texto cortado a 360 px, con atención al filtro de periodo (§8.25); `touch-action: manipulation` en `html` y `body`; la etiqueta `viewport` no cambia; con pruebas
  - **Corrección (2026-12-19, revisión de la sesión 10):** a 360 px se cortaban los marcadores de categoría y de subcategoría en el alta de movimientos y de recurrentes (270 y 298 px en un hueco de 254). Pasan a «Elige una (opcional)» (`DESIGN.md` §11.1), en los cuatro sitios de `features/movimientos/categoria-selector/` (los dos marcadores y la primera opción de las dos listas) y sus pruebas. ✓ Medido a 360 px, no se cortan

- [ ] **T370** · Tecla de acción del teclado
  `apps/web/src/app/shared/form-field/tecla-accion.directive.ts` y los formularios de `DESIGN.md` §8.12 · Req: RF-243 (D-68) · Dep: T369
  ✓ Cada campo de la tabla de §8.12 lleva su `enterkeyhint` y su conducta en la vista móvil: `siguiente` enfoca el campo de texto siguiente sin enviar, `cerrar` y `buscar` quitan el foco sin enviar y `enviar` envía una sola vez; **la baja de cuenta no se envía con Intro en la vista móvil**; en la de escritorio no hay `enterkeyhint` e Intro sigue como antes en todos los formularios; no actúa durante la composición de texto; una prueba por conducta y por formulario

- [ ] **T371** · Las pantallas públicas con sesión activa
  `apps/web/src/app/core/auth/sin-sesion.guard.ts`, `apps/web/src/app/app.routes.ts` · Req: RF-242 (D-71) · Dep: —
  ✓ Con sesión, `/`, `/instalar`, `/login` y `/registro` llevan a `/movimientos` sin que la pantalla pública llegue a verse, también con la credencial de acceso caducada y la sesión renovable; sin sesión o con la comprobación fallida, se muestran como antes; sin peticiones nuevas a la API; cerrar sesión, cambiar la contraseña, dar de baja la cuenta y una renovación fallida terminan en la misma pantalla pública que antes, sin bucles; el resto de direcciones llega donde llegaba (`app.routes.spec.ts`); una prueba por caso

- [ ] **T372** · Detección del navegador
  `apps/web/src/app/core/instalacion/` · Req: RF-234 a RF-236 (D-66, revisión 7.1.0) · Dep: —
  ✓ `detectarInstalacion` sigue siendo una **función pura** y devuelve los siete modos según la tabla revisada, en su orden; una prueba por fila con agentes de usuario reales, y además: Chrome, Firefox y Edge en iPhone; Chrome en un iPad que se presenta como Mac; un navegador dentro de otra aplicación en iPhone y en Android; Samsung Internet con y sin instalación disponible; Firefox, Edge y Opera en Android; Xiaomi; y Windows táctil (oculto); los casos de T340 siguen pasando

- [ ] **T373** · Pasos de instalación por navegador
  `apps/web/src/app/shared/pasos-instalacion/` (nuevo), `apps/web/src/app/features/landing/pasos-instalacion/` · Req: RF-235 (D-66 y D-72; `DESIGN.md` §8.29, §11.5) · Dep: T371, T372
  ✓ Cinco variantes con los textos exactos de §11.5, cada una solo en su navegador; Samsung Internet, con su entrada y sus dos pasos; las de Safari y Chrome no cambian de texto ni de aspecto; el contenido va en un componente compartido, separado de la ventana; abierta directamente en un ordenador se comporta como antes; con pruebas

- [ ] **T374** · Instalar desde el menú de la cuenta
  `apps/web/src/app/features/movimientos/dashboard/`, `apps/web/src/app/app.routes.ts` · Req: RF-246, RF-236 (D-72; `DESIGN.md` §8.1) · Dep: T373
  ✓ «Instalar la aplicación» aparece entre «Mis recurrentes» y «Cerrar sesión» cuando el modo no es `oculto`, y en un ordenador o en la aplicación instalada el menú queda como antes; con instalación disponible, la lanza; si no, abre `/instalar-aplicacion` sobre la pantalla principal, que sigue viva detrás; una sola ventana, con su título, el ancho estrecho y el alto natural, **sin marca de «Gasto»**; cerrar, «Entendido», Escape y Atrás vuelven a `/movimientos`; sin sesión, la dirección lleva al inicio de sesión; las demás ventanas no cambian; con pruebas

- [ ] **T375** [P] · Mensaje de error centrado
  `apps/web/src/app/features/auth/login.component.ts`, `registro.component.ts` · Req: RF-130 (DP-150; `DESIGN.md` §9.6) · Dep: —
  ✓ El mensaje sale centrado en el inicio de sesión y, en el alta, en sus dos sitios (error del servidor y carga de los catálogos), a 360, 1024 y 1280 px, medido en navegador real; las notificaciones flotantes no cambian; se sigue anunciando con un lector de pantalla

- [ ] **T376** · Escenarios de aceptación de la 7.1.0
  `apps/web/src/` · Req: CE-008 · Dep: T368, T370, T374, T375
  ✓ Los seis escenarios de HU-10 y cada requisito de RF-242 a RF-246 tienen al menos una prueba automatizada que pasa, salvo lo que solo se puede ver en un teléfono, que se dice y se deja para T380; correspondencia anotada debajo de esta tarea, como en T360

  **Correspondencia de escenarios de aceptación y requisitos de la 7.1.0 (CE-008, 2026-12-19, `pnpm --filter web test`: 76 ficheros, 1063 pruebas pasando):**

  | Historia / Requisito | Escenario / Alcance | Prueba automatizada | Estado |
  |---|---|---|---|
  | **HU-10** (P3) | 1. Instalar desde la portada en Chrome Android | `detectar-instalacion.spec.ts` > «fila 5: Android con instalación disponible devuelve lanzar en cualquier navegador»; `instalacion.service.spec.ts` > «al recibir beforeinstallprompt llama a preventDefault y cambia modo a lanzar» y «instalar() lanza prompt() y, si la persona acepta, oculta el botón»; `landing.component.spec.ts` > «cuando el modo es lanzar, muestra «Instalar la aplicación» sin partir el texto y a 24 px en ambas direcciones (T344, RF-234)» | ✅ Pasa |
  | **HU-10** (P3) | 2. Instalar en iPhone (muestra pasos) | `detectar-instalacion.spec.ts` > «fila 3: iPhone o iPad con Safari devuelve pasos-apple» y «fila 2: iPhone o iPad con otro navegador devuelve pasos-apple-otro»; `pasos-instalacion-contenido.component.spec.ts` > «variante Safari (pasos-apple)...» y «variante otro navegador de Apple (pasos-apple-otro)...»; `landing.component.spec.ts` > «cuando el modo es pasos-apple, muestra el botón y navega a /instalar al pulsarlo (T344, RF-234, RF-235)» | ✅ Pasa |
  | **HU-10** (P3) | 3. Ya instalada, se abre a pantalla completa y no ofrece instalarla | `manifiesto.spec.ts` > «el manifiesto existe y contiene todos los campos obligatorios de D-66»; `detectar-instalacion.spec.ts` > «fila 1: usándose instalada devuelve oculto en cualquier dispositivo» y «fila 4: Android ya instalada devuelve oculto incluso si hubiera evento disponible»; `instalacion.service.spec.ts` > «en modo instalado (display-mode: standalone o navigator.standalone) devuelve oculto»; `landing.component.spec.ts` > «oculta el botón «Instalar la aplicación» sin dejar hueco cuando el modo es oculto (T344, RF-236)»; `dashboard.component.spec.ts` > «cuando el modo es oculto, el menú queda como antes sin la opción «Instalar la aplicación»» | ✅ Pasa |
  | **HU-10** (P3) | 4. Ordenador: no muestra el botón de instalar | `detectar-instalacion.spec.ts` > «fila 9: cualquier ordenador devuelve oculto aunque haya instalación disponible», «Mac sin pantalla táctil devuelve oculto» y «ordenador táctil con Windows devuelve oculto»; `landing.component.spec.ts` > «oculta el botón «Instalar la aplicación» sin dejar hueco cuando el modo es oculto (T344, RF-236)» | ✅ Pasa |
  | **HU-10** (P3) | 5. Con sesión en navegador móvil, opción «Instalar la aplicación» en el menú de la cuenta | `dashboard.component.spec.ts` > «T374 · Instalar desde el menú de la cuenta» («cuando el modo es oculto...», «con modo lanzar...», «sin instalación disponible, pulsar «Instalar la aplicación» navega a /instalar-aplicacion»); `app.routes.spec.ts` > «con sesión iniciada, /instalar-aplicacion abre una sola ventana estrecha y de alto natural sin marca de «Gasto» y vuelve a /movimientos al cerrar (T374, RF-246)» | ✅ Pasa |
  | **HU-10** (P3) | 6. Samsung Internet explica que no lo permite y cómo hacerlo desde Chrome | `detectar-instalacion.spec.ts` > «fila 6: Android con Samsung Internet sin instalación disponible devuelve pasos-samsung»; `pasos-instalacion-contenido.component.spec.ts` > «variante Samsung Internet (pasos-samsung): muestra su entrada propia y dos pasos exactos de §11.5» | ✅ Pasa |
  | **RF-242** | Pantallas públicas redirigen a `/movimientos` con sesión activa o renovable; sin bucles al salir | `sin-sesion.guard.spec.ts` (9 pruebas): redirección de `/`, `/instalar`, `/login` y `/registro`, hidratación inicial, credencial caducada renovable, fallo de API, y los 4 flujos de salida (`cerrarSesion()`, `CambioPasswordModalComponent`, `BajaCuentaModalComponent`, 401 con renovación fallida) | ✅ Pasa |
  | **RF-243** | Tecla de acción del teclado en móvil (`siguiente`, `cerrar`/`buscar`, `enviar`, baja de cuenta sin envío por Intro) y escritorio sin cambios | `tecla-accion.directive.spec.ts` (6 pruebas); `auth.spec.ts` > «asigna enterkeyhint en los campos de LoginComponent y RegistroComponent en móvil (T370, RF-243)»; `formulario.component.spec.ts` > «asigna enterkeyhint next en importe y done en descripción en móvil (T370, RF-243)»; `recurrente-formulario.component.spec.ts` > «asigna enterkeyhint done en importe en alta (sigue Tipo) y done en descripción (T370, RF-243)»; `baja-cuenta-modal.component.spec.ts` > «en vista móvil no envía la baja de cuenta al pulsar Intro y usa enterkeyhint="done" (T370, RF-243)»; `cambio-password-modal.component.spec.ts`; `categoria-formulario.component.spec.ts`; `categoria-renombrar-modal.component.spec.ts`; `categoria-reactivar-modal.component.spec.ts`. *Solo en teléfono físico (T380): comportamiento real del teclado del iPhone en el importe y que «Siguiente» en Android no se salta campos* | ✅ Pasa |
  | **RF-244** | Sin ampliación involuntaria al enfocar campos ni al tocar dos veces; zoom con dedos conservado | `form-field.component.spec.ts` > «usa body-lg en móvil y body-md desde lg: para evitar ampliación en iOS (T369, RF-244)»; `buscador.component.spec.ts` > «usa body-lg en móvil y body-md desde lg: para evitar ampliación en iOS (T369, RF-244)». *Solo en teléfono físico (T380): ausencia de zoom automático en iOS y ampliación con dedos en la aplicación instalada* | ✅ Pasa |
  | **RF-245** | Cabecera nítida bajo la barra de estado en aplicación instalada del iPhone | `estilos.spec.ts` > «.pt-safe suma 15 px solo con display-mode: standalone y mantiene env(safe-area-inset-top, 0px) en navegador (T368)»; `dashboard.component.spec.ts` > «separa pt-safe y pt-2 en elementos distintos de la cabecera para que se sumen en la app instalada (T368)». *Solo en teléfono físico (T380): nitidez visual real sin desplazar en iPhone instalado en portada, login, alta y pantalla principal* | ✅ Pasa |
  | **RF-246** | Instalar desde el menú de la cuenta con sesión iniciada | `dashboard.component.spec.ts` > «T374 · Instalar desde el menú de la cuenta»; `app.routes.spec.ts` > «con sesión iniciada, /instalar-aplicacion abre una sola ventana estrecha...» | ✅ Pasa |

- [ ] **T377** · CE-005 en navegador real y auditoría de diseño
  `apps/web/` · Req: CE-005, Principio VI (DP-92) · Dep: T376
  ✓ Medidas a 360, 1024 y 1280 px de las cinco variantes de pasos en sus dos direcciones, el menú de la cuenta con y sin la opción, el inicio de sesión y el alta con error, y los formularios con la letra nueva: sin desbordamiento y con controles de al menos 44 × 44 px; recorrido con teclado y movimiento reducido; auditoría con web-design-guidelines sobre lo cambiado; `node scripts/comprobar-tokens.mjs` sin usos heredados; constancia anotada

  **Constancia de medición en navegador real y auditoría (CE-005, Principio VI, DP-92, 2026-12-19):**
  - **Entorno y método:** Google Chrome en Windows automatizado con `playwright-cli` (`run-code`) sobre `http://localhost:4200` (API y web en desarrollo), emulando escritorio, Android (Chrome, Samsung Internet, Firefox) e iPhone (Safari, Chrome `CriOS`) mediante `Network.setUserAgentOverride` a `360×800`, `1024×800` y `1280×800` px.
  - **Cinco variantes de pasos en sus dos direcciones (`/instalar` sin sesión y `/instalar-aplicacion` con sesión):** las cinco (`pasos-apple`, `pasos-apple-otro`, `pasos-android`, `pasos-samsung`, `pasos-android-otro`) muestran su texto propio en una sola ventana (`numDialogs: 1`), ancho `360` px (`360`) y `480` px (`1024`/`1280`), `overflow: false` en los tres cortes, «Cerrar» `38×38` visible (`46×46` px efectivos) y «Entendido» `316×44` (`360`) / `116×44` (`1024`/`1280`).
  - **Menú de la cuenta con y sin la opción:** en Android (`con-opcion-android`), «Instalar la aplicación» aparece entre «Mis recurrentes» y «Cerrar sesión» (`5` elementos `menuitem`, todos `194×44` px, `overflow: false` en los tres cortes); en ordenador (`sin-opcion-escritorio`), el menú mantiene solo `4` elementos (`160×44` px, `overflow: false`).
  - **Inicio de sesión y alta con error:** a `360`, `1024` y `1280` px, `overflow: false`. En `/login` (error de credenciales), el mensaje `[role="alert"]` tiene `textAlign: "center"`. En `/registro`, tanto el error de carga de catálogos como el error del servidor al enviar tienen `textAlign: "center"`.
  - **Formularios con la letra nueva (`360` y `1280` px):** en `/login`, `/registro`, `/movimientos/nuevo`, `/categorias/nueva` y `/recurrentes/nuevo`, `overflow: false`; los campos de texto y contraseña miden `16px` a `360` px y `15px` a `1280` px (el campo de importe mide `34px`); los controles de entrada y acción cumplen el área táctil mínima (`44`–`48` px, y el campo de descripción en movimiento tiene `42` px de caja dentro del `FormField` con área táctil suficiente).
  - **Teclado y movimiento reducido:** en `/instalar`, el foco inicial entra en `H2:Instalar Punto Claro`, `Tab` pasa a «Cerrar» y `Escape` cierra la ventana y devuelve a `/`. Con `emulateMedia({ reducedMotion: 'reduce' })`, `matchMedia('(prefers-reduced-motion: reduce)').matches === true`.
  - **Tokens heredados (`node scripts/comprobar-tokens.mjs`):** `182` ficheros examinados en `apps/web/src`, `0` ficheros con tokens heredados, `0` usos heredados.
  - **Auditoría de diseño (`web-interface-guidelines`, consultada el 2026-12-19):** revisados los ficheros nuevos y modificados de la fase 46 (`styles.css`, `dashboard.component.ts`, `instalar-aplicacion.component.ts`, `pasos-instalacion-contenido.component.ts`, `pasos-instalacion.component.ts`, `login.component.ts`, `registro.component.ts`, `form-field.component.ts`, `tecla-accion.directive.ts`, `selector.component.ts`, `campo-fecha.component.ts`, `categoria-selector.component.ts`, `buscador.component.html`, `formulario.component.ts`, `recurrente-formulario.component.html`, `categoria-formulario.component.html`, modales y perfil). Sin hallazgos nuevos que corregir: `touch-action: manipulation` en `html` y `body` sin restringir `user-scalable`, `<ol>` y `aria-hidden="true"` en pasos, `role="alert"` centrado y anunciado, y `isComposing` respetado en `TeclaAccionDirective`. Siguen excluidas las reglas descartadas en `DESIGN.md` §10.5.

- [ ] **T378** · Documentos de la 7.1.0
  `specs/007-gastos-V7/plan.md` §6, `specs/008-gastos-V8/pendientes-futuras-versiones.md`, `README.md`, `bugs-produccion.md` · Req: Principios I a X, IX (DP-143) · Dep: T377
  ✓ `plan.md` §6 recoge las evidencias de la 7.1.0 sin borrar las de la 7.0; salen del inventario, con fecha y tarea, el botón de instalar dentro de la aplicación y las incidencias de producción; cada incidencia de `bugs-produccion.md` dice qué tarea la resolvió y que falta comprobarla en producción; el `README.md` refleja lo que cambia para quien usa la aplicación; las suites, `pnpm lint` y los dos `typecheck` pasan

---

## Fase 47 · Publicación de `v1.1.0`

Empieza con la fase 46 aprobada y sus menores corregidos.

- [ ] **T379** [R] · Publicar `v1.1.0-rc.1`
  Servidor · Req: RF-240 (D-59) · Dep: T378
  ✓ La responsable crea y sube la etiqueta y la publica siguiendo el `README.md`, apartado 8, paso 5; no hay migraciones; el agente comprueba desde fuera `/api/health/ready`, la portada, las redirecciones, las cabeceras y que se sirve el código nuevo; constancia anotada

  **Constancia de publicación de `v1.1.0-rc.1` (2026-12-19):**
  - **Etiqueta y despliegue (`README.md`, apartado 8, paso 5, sin migraciones):** la responsable creó y subió `v1.1.0-rc.1`, construyó las imágenes y levantó los servicios en el servidor (`puntoclaro-api:v1.1.0-rc.1` `healthy`, `puntoclaro-web:v1.1.0-rc.1`, `caddy:2.11.9-alpine`).
  - **Comprobaciones desde fuera:**
    - `https://puntoclaro.es/api/health/ready`: `200`, `{"estado":"ok","bbdd":"ok"}`.
    - `https://puntoclaro.es/`: `200 OK`, `Strict-Transport-Security: max-age=31536000`, `Cache-Control: no-cache, no-store, must-revalidate`, sin cabeceras `Server`, `Via` ni `X-Powered-By`.
    - `https://puntoclaro.es/api/health`: `200 OK`, `Strict-Transport-Security: max-age=31536000`, sin `Server`, `Via` ni `X-Powered-By`.
    - Redirecciones: `http://puntoclaro.es/ruta-prueba` y `https://www.puntoclaro.es/ruta-prueba` devuelven `301 Moved Permanently` hacia `https://puntoclaro.es/ruta-prueba`.
    - Código nuevo servido: `main-HIUJLCLL.js` (incluye la ruta `instalar-aplicacion`) y `styles-6M6YS3OK.css` (incluye `.pt-safe` con `15px` en `display-mode: standalone`), compilados el `2026-12-19 14:00:49 GMT`.

- [ ] **T380** [R] · Comprobación en los teléfonos (CE-025)
  Aplicación publicada · Req: CE-025, RF-242 a RF-246, RF-235 · Dep: T379
  ✓ En un iPhone y un Android físicos, cada punto de CE-025, con modelo, sistema, navegador y resultado de cada uno; además: en el importe, qué tecla ofrece el teclado del iPhone; que «Siguiente» no se salta ningún campo en el Android; ampliar con los dedos en la aplicación instalada; la cabecera nítida sin desplazar en la aplicación instalada del iPhone, en la portada, el inicio de sesión, el alta y la pantalla principal; la opción del menú en el navegador y su ausencia en la aplicación instalada; y cerrar sesión desde la aplicación instalada. Lo que falle se corrige con su tarea y se publica otra `rc` antes de seguir. Constancia sin datos personales

  **Constancia de comprobación en teléfonos físicos sobre `v1.1.0-rc.1` (CE-025, 2026-12-19):**
  - **Dispositivos:**
    - **iPhone:** iPhone 16 Pro, iOS 27.2.1, navegadores Safari y Chrome (y aplicación instalada).
    - **Android:** Samsung Galaxy A36, Android 17, navegadores Chrome y Samsung Internet (y aplicación instalada).
  - **Resultados:**
    1. **Sesión en pantallas públicas y cierre de sesión (RF-242):** OK en iPhone y Android (tanto en `puntoclaro.es` como en la aplicación instalada, con cierre de sesión correcto).
    2. **Zoom al enfocar y zoom con los dedos (RF-244):** OK en iPhone y Android (no amplía al enfocar campos y el zoom con los dedos funciona en la aplicación instalada).
    3. **Tecla de acción del teclado (RF-243):** probada en los dos teléfonos, desde el navegador y con la aplicación instalada, y correcta en todos los casos:

       | Formulario | iPhone (Safari, Chrome e instalada) | Android (Chrome, Samsung Internet e instalada) |
       |---|---|---|
       | Inicio de sesión | OK | OK |
       | Alta de cuenta | OK | OK |
       | Alta de un movimiento | OK | OK |

       En Android, funcionamiento correcto y esperado («Siguiente» avanza sin saltarse campos). En iPhone, funcionamiento correcto; en el campo de importe el teclado numérico decimal no tiene tecla de acción propia y muestra la barra del sistema (`<`, `>`, `✓`), comportamiento previsto en RF-243.
    4. **Cabecera en la aplicación instalada del iPhone (RF-245):** OK, se ve nítida sin desplazar en portada, inicio de sesión, alta de cuenta y pantalla principal.
    5. **Instalación, pasos por navegador y menú de la cuenta (RF-235, RF-246):** OK en iPhone (Safari y Chrome) y Android (Chrome y Samsung Internet), incluyendo la opción en el menú de la cuenta desde el navegador y su ausencia en la aplicación instalada. Por navegador: en el iPhone, Safari y Chrome muestran cada uno sus pasos, y en el Android, Samsung Internet muestra su aviso, tal como los define `DESIGN.md` §11.5.
    6. **Incidencia adicional vista en el iPhone (app instalada):** en pantallas públicas cortas como `/login`, la página permite un desplazamiento vertical de unos 50–60 px hacia la barra de estado. Es la incidencia 8 de `bugs-produccion.md`. Se corrigió después, en `eb2743d`, sin publicar otra `rc` (DP-152, RF-247). **Repetido en el mismo iPhone con la `v1.1.0` instalada (2026-12-19):** el inicio de sesión se queda quieto al arrastrarlo, y la cabecera se ve nítida en la portada, el inicio de sesión, el alta y la pantalla principal.

- [ ] **T381** [R] · Publicación de `v1.1.0`
  Servidor, `bugs-produccion.md` · Req: RF-240, CE-020 (D-59) · Dep: T380
  ✓ La responsable crea, sube y publica la etiqueta `v1.1.0`; el agente comprueba desde fuera lo mismo que en T379; las siete incidencias de `bugs-produccion.md` quedan marcadas como comprobadas en producción, o con lo que falte; constancia anotada

  **Constancia de publicación de `v1.1.0` (2026-12-19):**
  - **Etiqueta y despliegue (`README.md`, apartado 8, paso 5, sin migraciones):** la responsable creó y subió `v1.1.0`, construyó las imágenes y levantó los servicios en el servidor (`puntoclaro-api:v1.1.0` `healthy`, `puntoclaro-web:v1.1.0`, `caddy:2.11.9-alpine`), y limpió las imágenes de `v1.1.0-rc.1`.
  - **Comprobaciones desde fuera:**
    - `https://puntoclaro.es/api/health/ready`: `200`, `{"estado":"ok","bbdd":"ok"}`.
    - `https://puntoclaro.es/`: `200 OK`, `Strict-Transport-Security: max-age=31536000`, `Cache-Control: no-cache, no-store, must-revalidate`, sin cabeceras `Server`, `Via` ni `X-Powered-By`.
    - `https://puntoclaro.es/api/health`: `200 OK`, `Strict-Transport-Security: max-age=31536000`, sin `Server`, `Via` ni `X-Powered-By`.
    - Redirecciones: `http://puntoclaro.es/ruta-prueba` y `https://www.puntoclaro.es/ruta-prueba` devuelven `301 Moved Permanently` hacia `https://puntoclaro.es/ruta-prueba`.
    - Código nuevo servido: `main-YJ5U2WNT.js` (incluye `instalar-aplicacion`) y `styles-SAMT2DWI.css` (incluye `.pt-safe` con `15px` en `display-mode: standalone`), compilados el `2026-12-19 17:04:46 GMT`.
  - **`bugs-produccion.md`:** incidencias 1 a 6 marcadas como comprobadas en producción (`T380`, `v1.1.0-rc.1`) y publicadas en `v1.1.0`; incidencia 7, comprobada en el iPhone con la `v1.1.0` (mensaje centrado en el inicio de sesión); e incidencia 8, comprobada en el iPhone con la `v1.1.0`.
  - **Alcance de `v1.1.0`:** incluye el commit `eb2743d` (`min-h-dvh` en `index.html`, `app.component.html`, `landing.component.ts` y `dashboard.component.ts`, más la nota en `specs/008-gastos-V8/pendientes-futuras-versiones.md`). Ese cambio no estaba en la `rc.1` ni se comprobó en un teléfono antes de publicar; se comprobó después, en el iPhone, con resultado correcto (T380, punto 6). Por decisión expresa de la responsable (2026-12-19), se mantiene `v1.1.0` tal cual y se documenta en la 7.1.0 (DP-152, RF-247, `DESIGN.md` §5.1). Medido en Chrome sobre la web publicada, a 360 × 800, 402 × 874, 1024 × 768 y 1280 × 800 px: `/login` no tiene desplazamiento sobrante, y `/` y `/registro` solo se desplazan cuando su contenido no cabe.

---

## Puntos de control propuestos

Tareas que el revisor independiente revisa en cuanto se terminan, además de los
cierres de fase. Se configuran al preparar el flujo de agentes de la V7.

| Tarea | Por qué |
|---|---|
| **T340** | Decide qué ve cada dispositivo. Un error muestra el botón en un ordenador, lo esconde en un teléfono o confunde un iPad con un Mac, y solo se nota con el dispositivo en la mano |
| **T349** | Es lo que se va a ejecutar en el servidor: puertos, cabeceras, HSTS, proxy de confianza y recuperación automática se comprueban aquí antes de que haya algo público |
| **T350** | La responsable seguirá el procedimiento sin el agente delante, con acceso de administración a un servidor expuesto. Un paso ambiguo o una orden equivocada se paga en producción |
| **T371** | Decide quién ve cada pantalla según su sesión. Un error deja a alguien en un bucle o le impide llegar al inicio de sesión |
| **T372** | Como T340: decide qué pasos ve cada navegador, y un error solo se nota con ese teléfono en la mano |

Las tareas **[R]** (T351 a T359, T366, T367 y T379 a T381) no son puntos de control: el revisor es
de solo lectura y no accede al servidor, a DonDominio ni a Neon. **Las revisa
la responsable** con la constancia anotada, como T330 y T331 en la V6.

---

## Trazabilidad

Cada requisito nuevo o modificado de la V7 tiene tareas asignadas. Los que no
cambian los cubren las tareas de versiones anteriores y los vigilan sus
pruebas, que tienen que seguir pasando en cada fase.

| Requisitos | Grupo | Tareas |
|---|---|---|
| RF-233 | Instalable | T339, T359 |
| RF-234 a RF-236 | Botón y pasos de instalación | T340, T341, T344, T345, T359, T372, T373, T374 |
| RF-242 | Pantallas públicas con sesión | T371, T380 |
| RF-243 | Tecla de acción del teclado | T370, T380 |
| RF-244 | Sin ampliaciones involuntarias | T369, T380 |
| RF-245 | Cabecera nítida en la aplicación instalada | T367, T368, T380 |
| RF-246 | Instalar desde el menú de la cuenta | T374, T380 |
| RF-247 | Sin desplazamiento sobrante | T380, T381 (DP-152) |
| RF-130 | Mensaje de error centrado | T375 |
| RF-237 | Pie de página | T342, T343, T344, T346 |
| RF-238 | HTTPS y redirecciones | T347, T349, T352, T353 |
| RF-239 | Recuperación automática | T348, T349, T354 |
| RF-240 | Publicar con la base migrada y volver atrás | T349, T353, T355, T366 |
| RF-241 | Proceso programado en producción | T347, T353, T358 |
| HU-10 | Escenarios | T359, T360, T376 |
| CE-025 | Comprobación en teléfonos de la 7.1.0 | T380 |
| CE-001 | Observación en teléfonos | T357 |
| CE-020 | Procedimiento de publicación | T350, T355, T366 |
| CE-021 | Copia y restauración | T350, T353, T356 |
| CE-022 | Recorrido en producción | T358 |
| CE-023 | Instalación en Android e iPhone | T359 |
| CE-024 | Servidor y cabeceras | T338, T349, T351, T354 |
| CE-004, CE-007 | Contra la aplicación publicada | T358 |
| CE-005, CE-008 | Criterios de las versiones anteriores | T360, T361, T376, T377 |
| Principio X | Constitución | T356, T363 |
