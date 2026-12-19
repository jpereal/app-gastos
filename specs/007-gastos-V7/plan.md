# Plan técnico — App de Control de Gastos, V7

**Feature:** `007-gastos-v7`
**Versión:** 7.1.0 (§2.6, §5.1 y fases 46 y 47, 2026-12-18, aprobados
por la responsable)
**Fecha:** 2026-12-08
**Estado:** aprobado por la responsable del proyecto el 2026-12-08
**Base:** `specs/006-gastos-V6/plan.md` v6.0.0, que se apoya en los de la V5,
la V4, la V3 y la V2
**Documentos de referencia:** `spec.md` v7.0.2, `research.md` v7.0.0
(D-56 a D-67) y `decisiones-previas.md` (DP-132 a DP-142) de esta carpeta,
`specs/006-gastos-V6/contracts/openapi.yaml` v6.0.0,
`specs/005-gastos-V5/data-model.md` v5.0.0, `DESIGN.md` 3.4.1 y
`specs/constitution.md` 1.4.0

> **Documento de cambios** (DP-70). Recoge solo lo que la V7 cambia en cómo se
> construye y se publica el sistema. **Todo lo que aquí no aparece sigue como
> en los `plan.md` de la V6, la V5, la V4, la V3 y la V2.** Donde este documento
> dice algo, manda sobre los anteriores.
>
> La V7 **toca una línea de la API, la web (manifiesto, portada, pantallas de
> acceso y componentes compartidos), la imagen web, ficheros de despliegue
> nuevos y la documentación.** **No toca el contrato ni el esquema**: no hay
> migraciones, el contrato vigente sigue siendo el de la V6 y el modelo de
> datos, el de la V5.
>
> **Quién hace qué** (DP-139, S-09): el agente escribe el código, los ficheros
> de despliegue y el procedimiento, y comprueba lo que se ve desde fuera del
> servidor. **La responsable** contrata el VPS, configura los DNS y ejecuta los
> comandos en el servidor. El agente nunca tiene acceso al servidor ni a los
> secretos de producción.

---

## 1. Contexto técnico

**Dependencia nueva**, aprobada el 2026-12-08 (D-56):

| Pieza | Versión | Dónde | Para qué | Decisión |
|---|---|---|---|---|
| Imagen oficial de Docker `caddy` | `2.11.x-alpine` exacta, la más reciente al implementar | `docker-compose.produccion.yml` | HTTPS, redirecciones y cabeceras | D-56 |

La etiqueta exacta se consulta en Docker Hub en la tarea que escribe la
composición y se anota en su constancia. **No se usa `caddy:2` ni `latest`.**
No entra ningún paquete de npm. **Ninguna otra dependencia entra sin
proponerla antes** (`AGENTS.md`).

**Base de datos:** sin migraciones. La base de producción de Neon es la que
dejó preparada la V6 (CE-019). El migrador se ejecuta igualmente en la primera
publicación: no tiene nada que aplicar y sirve de ensayo (D-59).

**Servidor:** Contabo Cloud VPS 4, región Europa, Ubuntu 24.04 LTS (DP-134).

---

## 2. Mapa de cambios

### 2.1 API

| Pieza | Cambio | Decisión |
|---|---|---|
| `apps/api/src/main.ts` | `expressApp.disable('x-powered-by')` | D-64 |

Nada más en la API. **`TRUST_PROXY`, `CORS_ORIGIN` y
`PROCESO_PROGRAMADO_ACTIVO` ya existen**: cambian sus valores en producción
(§6), no el código.

### 2.2 Imagen web

| Pieza | Cambio | Decisión |
|---|---|---|
| `apps/web/nginx.conf.template` | `server_tokens off;`. `site.webmanifest` sin caché larga, como `index.html`, para que un cambio del manifiesto llegue enseguida | D-64, D-66 |

### 2.3 Frontend: base

| Pieza | Dónde | Qué cambia | Decisión |
|---|---|---|---|
| Manifiesto | `apps/web/public/site.webmanifest` y los iconos `icon-192.png`, `icon-512.png` y `maskable-512.png`, copiados de `specs/004-gastos-V4/logotipo/web/` | Campos de D-66: `id`, `start_url`, `scope`, `display`, `lang`, `name`, `short_name`, iconos, `theme_color` y `background_color` en `tinta`, y `related_applications` con la propia aplicación | D-66, `DESIGN.md` §2.2 |
| `index.html` | `apps/web/src/index.html` | `<link rel="manifest" href="/site.webmanifest">` | D-66 |
| Detección | `core/instalacion/detectar-instalacion.ts` (nuevo) | **Función pura**: recibe el agente de usuario, `maxTouchPoints`, si está en modo instalado, si se recibió `beforeinstallprompt` y si consta instalada, y devuelve qué hace el botón: `oculto`, `lanzar`, `pasos-apple` o `pasos-android` (tabla de D-66) | D-66, RF-234 a RF-236 |
| Servicio | `core/instalacion/instalacion.service.ts` (nuevo) | Escucha `beforeinstallprompt` (con `preventDefault`) y `appinstalled` desde el arranque, consulta `getInstalledRelatedApps()` si existe y expone una señal con el resultado de la detección y una acción `instalar()` | D-66 |
| Iconos | `shared/iconos.ts` | `device-mobile`, `export`, `dots-three`, `plus-square`, `linkedin-logo` y `github-logo`; `dots-three-vertical` ya está | `DESIGN.md` §12.2 |
| `Ventana` | `shared/ventana/` | Una entrada para que la hoja móvil tenga su **alto natural**, en lugar de empezar a 112 px (§8.29). Comprobar que deja `inert` la portada igual que la pantalla principal | `DESIGN.md` §8.9, §8.29 |
| Pie | `shared/pie-publico/` (nuevo) | El pie de §8.28: texto corto en la vista móvil y largo en la de escritorio, con `esEscritorio` (D-43); los dos enlaces con su `aria-label` | RF-237, `DESIGN.md` §8.28 |

### 2.4 Rutas

La portada pasa a ser una ruta de diseño, como la pantalla principal (D-41),
para hospedar su ventana:

```
''           → portada (LandingComponent), con <router-outlet>
  └─ 'instalar'  → ventana: pasos de instalación (Apple o Android)
'login'      → sin cambios
'registro'   → sin cambios
''           → pantalla principal (sesionGuard), sin cambios
```

- La ruta de la portada deja `pathMatch: 'full'` y declara un hijo vacío y
  `instalar`. Cualquier otra dirección no casa con sus hijos y sigue hasta la
  pantalla principal, como ahora. **Se comprueba con `app.routes.spec.ts`** que
  `/`, `/instalar`, `/movimientos` y las demás llegan donde llegaban.
- Sin guardián de descarte: los pasos no tienen nada que guardar.
- Abierta directamente desde un ordenador, `/instalar` muestra los pasos de
  Android (§8.29: no hace daño).

### 2.5 Pantallas

| Componente | Qué pasa |
|---|---|
| Portada (`features/landing/`) | 40 px entre la cabecera y la ilustración en móvil. Botón de texto «Instalar la aplicación» según el servicio de §2.3: oculto, lanza la instalación o navega a `/instalar`. El pie al final. Un `<router-outlet>` para la ventana |
| Pasos de instalación (nuevo) | `features/landing/pasos-instalacion/`: `Ventana` con alto natural, la variante de Apple o de Android según la detección, y «Entendido», que cierra |
| Inicio de sesión y alta | `features/auth/`: el pie al final de la página, fuera de la caja de escritorio |

### 2.6 Cambios de la 7.1.0 (fase 46)

Solo la web. **Ni la API, ni el contrato, ni el esquema, ni los ficheros de
despliegue cambian.** Sin dependencias nuevas.

| Pieza | Dónde | Qué cambia | Decisión |
|---|---|---|---|
| Separación superior | `styles.css`, `movimientos/dashboard/` y `features/auth/login.component.ts` | `.pt-safe` con 15 px más en la aplicación instalada; en la pantalla principal, `pt-safe` y `pt-2` en elementos distintos; inicio de sesión en móvil a 64 px de la cabecera | D-70 |
| Alto visible | `index.html`, `app.component.html`, `features/landing/` y `movimientos/dashboard/` | `min-h-dvh` en lugar de `min-h-screen`; la portada no repite el alto en su contenedor interior | DP-152 |
| Letra de los campos | `shared/form-field/`, `shared/selector/`, `shared/campo-fecha/`, `movimientos/formulario/`, `movimientos/lista/buscador` | `text-body-lg lg:text-body-md` en el valor y en el marcador | D-69 |
| Doble toque | `styles.css` | `touch-action: manipulation` en `html` y `body` | D-69 |
| Tecla de acción | `shared/form-field/tecla-accion.directive.ts` (nuevo) y los formularios de la tabla de `DESIGN.md` §8.12 | Directiva con cuatro conductas, solo en la vista móvil | D-68 |
| Guardián | `core/auth/sin-sesion.guard.ts` (nuevo) y `app.routes.ts` | Con sesión, a `/movimientos` | D-71 |
| Detección | `core/instalacion/detectar-instalacion.ts` | Siete modos; sigue siendo una función pura | D-66, revisión |
| Pasos | `features/landing/pasos-instalacion/` y un componente de contenido en `shared/pasos-instalacion/` (nuevo) | Cinco variantes; el contenido sirve a las dos ventanas | D-66, D-72 |
| Ventana de la pantalla principal | `movimientos/dashboard/` | Admite el ancho estrecho y el alto natural para `/instalar-aplicacion`, sin marca de tipo | D-72 |
| Menú de la cuenta | `movimientos/dashboard/` | Opciones calculadas, con «Instalar la aplicación» antes de «Cerrar sesión» | D-72 |
| Mensaje de error | `features/auth/` | Centrado, en tres sitios. **`MensajeComponent` no cambia** para las notificaciones | `DESIGN.md` §9.6 |

**Rutas:**

```
''           → portada (sinSesionGuard)
  └─ 'instalar'             → pasos, sin sesión
'login'      → sinSesionGuard
'registro'   → sinSesionGuard
''           → pantalla principal (sesionGuard)
  └─ 'instalar-aplicacion'  → pasos, con sesión
```

---

## 3. Despliegue

### 3.1 Ficheros nuevos

| Fichero | Contenido | Decisión |
|---|---|---|
| `docker-compose.produccion.yml` | `caddy`, `web`, `api` y `migrador` (perfil `migracion`), sin `db`; imágenes `puntoclaro-*:${VERSION}`; `restart: unless-stopped`; registro acotado; comprobación de salud de la API | D-57, D-58 |
| `despliegue/Caddyfile` | `{$DOMINIO}`: `reverse_proxy web:8080`, `header -Server` y HSTS; `www.{$DOMINIO}`: redirección permanente | D-56 |
| `despliegue/reiniciar-unhealthy.sh` | Reinicia los contenedores del proyecto en estado `unhealthy` y lo escribe en el diario | D-58 |
| `despliegue/puntoclaro-salud.service` y `.timer` | Unidades de `systemd` que lanzan el script cada 30 s | D-58 |
| `.env.produccion.example` | Nombres y valores ficticios de §6 | D-63 |

- **El dominio es una variable (`DOMINIO`)**, para poder ensayar la composición
  en local con `DOMINIO=localhost`, donde Caddy usa su propia autoridad local
  en lugar de Let's Encrypt.
- **Caddy no recibe el `.env.produccion` entero**, que lleva las cadenas de la
  base y la clave de sesión: solo `DOMINIO` y `CORREO_ACME`, por
  interpolación. Las órdenes de Compose llevan
  `--env-file /opt/puntoclaro/.env.produccion` para esa interpolación, y solo
  `api` y `migrador`, que necesitan la base, lo declaran como `env_file`.
- **`.gitignore`** añade `.env.produccion`.
- **Comprobación de salud** de la API en Compose: un `node -e` con `fetch` a
  `http://127.0.0.1:3000/api/health`; cada 15 s, 5 s de margen, 3 reintentos y
  30 s de gracia (D-58).

### 3.2 Ensayo local

Antes de tocar el servidor, la composición de producción se levanta en local
con `DOMINIO=localhost`, `VERSION` de prueba y un `.env.produccion` de ensayo
que apunta al **PostgreSQL local** (nunca a Neon, DP-126). Se comprueba:

- `https://localhost` sirve la portada y `http://localhost` redirige;
- `/api/health` y `/api/health/ready` responden;
- ninguna respuesta lleva `Server` ni `X-Powered-By`;
- el migrador se lanza con `run --rm` y termina;
- **RF-239:** con la API congelada desde fuera (`docker kill --signal=STOP`), el script de §3.1 la reinicia
  y vuelve a responder;
- `TRUST_PROXY=2`: dos peticiones con `X-Forwarded-For` distinto tienen
  límites de intento distintos.

En Windows, el temporizador de `systemd` no existe: el script se lanza a mano
para el ensayo.

### 3.3 Procedimiento (`README.md`)

Un apartado nuevo, **«8. Publicar en producción (V7)»**, que la responsable
sigue paso a paso (DP-139, CE-020). Cada paso dice qué hace, el comando y cómo
se comprueba:

1. **Preparar el servidor** (una vez, D-62): usuario `despliegue`, clave SSH,
   SSH sin contraseña ni `root` (comprobado en una segunda sesión), `ufw`,
   `unattended-upgrades`, Docker y su arranque con el sistema, Git, y el
   temporizador de §3.1.
2. **DNS** en DonDominio: registros `A` (y `AAAA` si hay IPv6) de
   `puntoclaro.es` y `www`; comprobar que resuelven antes de seguir.
3. **Clonar** en `/opt/puntoclaro/app` (por `https` si el repositorio es
   público; con una clave de despliegue de solo lectura si es privado).
4. **Secretos** (D-63): crear `/opt/puntoclaro/.env.produccion` desde el
   ejemplo, con permisos `600`, pegando ella las cadenas de Neon y la clave de
   sesión nueva.
5. **Publicar una versión** (D-59): `checkout` de la etiqueta, construir, copia
   si hay migraciones (§3.4), migrar, `up -d` y comprobar
   `/api/health/ready`.
6. **Volver a la versión anterior** (D-59).
7. **Copia y restauración** (§3.4).
8. **Comprobaciones** de CE-024 y RF-238 desde fuera.
9. **Qué hacer si**: el certificado no se emite, la migración falla, la API no
   arranca, el disco se llena.

### 3.4 Copia antes de migrar (D-61)

- Rama de Neon `copia-antes-<versión>` desde producción, en la consola de Neon.
- Volcado: `docker run --rm postgres:17 pg_dump -Fc` con la cadena directa,
  redirigido a un fichero en el equipo de la responsable. Se le recuerda que
  contiene datos personales.
- Restauración con la rama (consola de Neon) y con el volcado (`pg_restore
  --clean` sobre una base vacía).
- **CE-021:** el volcado se restaura en el PostgreSQL local de Docker y se
  comparan las cuentas de personas usuarias y movimientos.

### 3.5 Etiquetas y versiones

- **Numeración propia de producción** (decisión de la responsable,
  2026-12-10): las versiones publicadas siguen `vX.Y.Z` desde `v1.0.0`, la
  primera pública, y **no coinciden** con el número de versión de las
  especificaciones (la V7). Una corrección es `v1.0.1`; una versión con
  funciones nuevas, `v1.1.0`.
- La primera publicación es **`v1.0.0-rc.1`**. Para CE-020 hace falta publicar
  una versión nueva y volver atrás: se publica **`v1.0.0-rc.2`** con lo que haya
  cambiado entre medias (como mínimo, la constancia de la primera), se vuelve a
  `rc.1` y se sube otra vez a `rc.2`.
- Al cerrar la V7, la etiqueta **`v1.0.0`** sobre el commit final, que se
  publica igual.
- **Las etiquetas las crea y las sube la responsable**, como el resto de pushes.
  El agente no hace push.

---

## 4. Configuración y secretos

**Sin variables nuevas en el código.** En producción, `.env.produccion`
(D-63):

| Variable | Valor en producción | Notas |
|---|---|---|
| `DATABASE_URL` | Cadena agrupada de Neon, producción | La copia la responsable |
| `DATABASE_URL_UNPOOLED` | Cadena directa de Neon, producción | Para el migrador |
| `JWT_SECRET` | Nueva, con `openssl rand -base64 48` | Solo en el servidor |
| `JWT_ACCESS_TTL`, `JWT_REFRESH_TTL` | `15m`, `7d` | Los de desarrollo |
| `CORS_ORIGIN` | `https://puntoclaro.es` | D-60 |
| `TRUST_PROXY` | `2` | D-65 |
| `PROCESO_PROGRAMADO_ACTIVO` | `true` | D-67 |
| `CATALOGOS_MAX_AGE` | `3600` | El valor por defecto de producción, escrito expresamente |
| `NODE_ENV` | `production` | — |
| `PORT` | `3000` | — |
| `DOMINIO` | `puntoclaro.es` | Para Caddy (§3.1) |
| `CORREO_ACME` | El de la responsable | Para Let's Encrypt; solo en el servidor |

`VERSION` no va en el fichero: se da en cada orden de publicación (D-57).

---

## 5. Pruebas

**Sin pérdidas:** ninguna suite baja de número.

**API, nuevas:** una prueba de que ninguna respuesta lleva `X-Powered-By`.

**Web, nuevas:**

- `detectar-instalacion`: una prueba por fila de la tabla de D-66, más el iPad
  que se presenta como Mac, un ordenador táctil con Windows (oculto) y Chrome
  en iPhone (pasos de Apple).
- `instalacion.service`: guarda `beforeinstallprompt`, `instalar()` lanza
  `prompt()`, un rechazo deja el botón y `appinstalled` lo oculta.
- Portada: el botón según la detección, la navegación a `/instalar`, el pie y
  los 40 px.
- Pasos: variante de Apple y de Android con los textos de §11.5, «Entendido»,
  Escape y Atrás, foco y `inert`.
- Pie: texto corto y largo según la vista, enlaces con `target`, `rel` y
  `aria-label`.
- `app.routes.spec.ts`: `/instalar` y las rutas existentes.
- `responsive.spec.ts`: portada con botón y pie, pasos, inicio de sesión y alta
  con pie, a 360, 1024 y 1280 px.
- Manifiesto: una prueba que lee `site.webmanifest` y comprueba los campos de
  D-66 y que sus iconos existen.

**Despliegue:** el ensayo local de §3.2, con su constancia.

**En producción**, con constancia en `tasks.md`:

- RF-238 y CE-024 desde fuera (el agente puede comprobarlo sin acceso al
  servidor: cabeceras, redirecciones y puertos).
- RF-239: la responsable detiene la API y comprueba que vuelve.
- CE-020, CE-021, CE-022 (con el recurrente del día siguiente) y CE-023 en un
  Android y un iPhone.
- **CE-001:** las dos observaciones de DP-141, con tiempo, dispositivo y
  dificultades. La persona que no conoce la aplicación da de baja su cuenta al
  terminar.
- CE-004 y CE-007 contra la aplicación publicada.

Auditoría con web-design-guidelines en la fase de frontend (DP-92).

### 5.1 Pruebas de la 7.1.0

- **Detección:** una prueba por fila de la tabla revisada, con agentes de usuario
  reales, y las de antes que siguen valiendo.
- **Pasos:** las cinco variantes con los textos de §11.5, en las dos direcciones;
  cerrar vuelve a la pantalla de origen.
- **Guardián:** con y sin sesión en las cuatro direcciones; cerrar sesión, cambiar
  la contraseña, dar de baja la cuenta y una renovación fallida acaban en la
  pantalla pública.
- **Menú:** la opción en cada modo, su posición, y el menú sin ella en un ordenador
  y en la aplicación instalada.
- **Tecla de acción:** cada conducta, la vista de escritorio sin cambios, y que
  la baja de cuenta no se envía con Intro en la vista móvil.
- **Letra:** 16 px calculados en todos los campos a 360 px, y 15 px a 1280 px, **en
  navegador real**.
- **En teléfonos físicos (T380):** lo que la emulación no reproduce: la ampliación
  de iOS, el teclado, el difuminado y los menús de cada navegador.

---

## 6. Verificación contra la constitución (posterior a la implementación y publicación)

Comprobación contra `specs/constitution.md` 1.4.0 tras completar T338–T362 y validar en producción (T351–T359). Comandos verificados en verde: `pnpm lint`, `pnpm --filter api typecheck`, `pnpm --filter web typecheck`, `node scripts/comprobar-tokens.mjs` (`175` ficheros, `0` usos heredados), `pnpm --filter api test` (`68` ficheros, `798` pruebas) y `pnpm --filter web test` (`73` ficheros, `1010` pruebas).

| Principio | Cómo lo cumple la V7 (evidencias) |
|---|---|
| **I** · Aislamiento | Sin rutas nuevas ni cambios en aislamiento. Pasan `test/aislamiento.spec.ts` (`40` pruebas), `test/categorias.propias.spec.ts` (`37`) y `test/recurrentes.spec.ts` (`42`). En `https://puntoclaro.es`, **CE-004** comprobado en T358 con dos cuentas de prueba (`404` al acceder a un movimiento ajeno; baja de ambas cuentas sin restos en BD) |
| **II** · Secretos | `.gitignore` excluye `.env` y `.env.produccion`; el repo solo contiene `.env.produccion.example` con valores ficticios (T347). `/opt/puntoclaro/.env.produccion` creado en el VPS por la responsable con permisos `600`, sin pasar secretos ni IP por conversación o repo (T352). Caddy recibe solo `DOMINIO` y `CORREO_ACME` por interpolación |
| **III** · Importes | Sin cambios en cálculo ni formato de importes. Pasan `test/importes.spec.ts` (`7`), `test/exportacion-movimientos.spec.ts` (`4`), `test/exportacion-desglose.spec.ts` (`4`) y `test/analisis.spec.ts` (`33`). Alta, consulta y exportación `.xlsx` comprobadas en producción en T358 |
| **IV** · Errores | `expressApp.disable('x-powered-by')` en `apps/api/src/main.ts`, `server_tokens off;` en `apps/web/nginx.conf.template` (T338) y `header -Server` / `-Via` en `despliegue/Caddyfile` (T347, T349). Verificado en ensayo local (T349), en producción (T353, T354, **CE-024**) y en **CE-007** en producción (T358) |
| **V** · Contrato compartido | Sin cambios en `packages/shared` ni en `specs/006-gastos-V6/contracts/openapi.yaml`. `pnpm --filter api typecheck`, `pnpm --filter web typecheck` y `pnpm lint` pasan sin errores |
| **VI** · Mobile-first | Pie público, botón de instalar y ventana de pasos siguen `DESIGN.md` 3.4.1 (`0` tokens heredados). `detectarInstalacion` decide por dispositivo y nunca por anchura (T340, `11` pruebas). Comprobado en Chrome real a `360`, `1024` y `1280 px` (T361, **CE-005**), en teléfonos físicos (T357, **CE-001**: `1:37` sin conocimiento previo) y en Android/iPhone reales (T359, **CE-023**) |
| **VII** · Migraciones | Sin migraciones nuevas ni cambios en `prisma/schema.prisma`. El `migrador` de la V6 (`apps/api/Dockerfile`) se comprobó en ensayo local (T349) y en producción (T353: `23` migraciones aplicadas, `0` pendientes, siembra idempotente) |
| **VIII** · Especificación primero | Todas las tareas T338–T366 trazan a `specs/007-gastos-V7/spec.md` (`RF-233` a `RF-241`, `HU-10`, `CE-001`, `CE-004`, `CE-005`, `CE-007`, `CE-008`, `CE-020` a `CE-024`) o a `research.md` (`D-56` a `D-67`) y `decisiones-previas.md` (`DP-132` a `DP-142`). Los 4 escenarios de `HU-10` tienen `46` pruebas pasando en `5` ficheros (T360) |
| **IX** · Fuera de alcance | Exclusiones en `spec.md` §8, decisiones aplazadas en `research.md` e inventario en `pendientes-futuras-versiones.md` (actualizado y movido a `specs/008-gastos-V8/` en T364) |
| **X** · Conservación de datos | Copia previa (rama Neon + `pg_dump -Fc`) y restauración documentadas en `README.md` §8.7 (T350) y comprobadas en T353 y T356 (**CE-021**): rama `copia-antes-v1.0.0-rc.1` en Neon y restauración en PostgreSQL local (`23` migraciones, `222` categorías, `0` usuarios, `0` movimientos) |

### Evidencias de la 7.1.0 (fase 46, 2026-12-19)

Comprobación contra `specs/constitution.md` 1.4.0 tras completar T367–T377 (sin tocar API, contrato, esquema ni despliegue). Comandos verificados en verde: `pnpm lint`, `pnpm --filter api typecheck`, `pnpm --filter web typecheck`, `node scripts/comprobar-tokens.mjs` (`182` ficheros, `0` usos heredados), `pnpm --filter api test` (`68` ficheros, `798` pruebas) y `pnpm --filter web test` (`76` ficheros, `1063` pruebas).

| Principio | Cómo lo cumple la 7.1.0 (evidencias) |
|---|---|
| **I** · Aislamiento | `sinSesionGuard` consulta la sesión ya hidratada o `/auth/me` mediante `AuthService` (cookie `HttpOnly`, sin identificadores del cliente); los cuatro caminos de salida (`AuthService.cerrarSesion`, `PerfilService` e interceptor de renovación) limpian la sesión antes de navegar, y `sin-sesion.guard.spec.ts` (`9` pruebas, T371) lo comprueba. Pasan `test/aislamiento.spec.ts` (`40`) y `test/sesion.spec.ts` (`9`) |
| **II** · Secretos | Sin cambios en variables ni ficheros de despliegue; `.playwright-cli/estado-revisor.json` queda ignorado por Git |
| **III** · Importes | Sin cambios en cálculo ni formato de importes (`798` pruebas de API en verde) |
| **IV** · Errores | Centrado visual del mensaje de error en `/login` y `/registro` (`T375`) sin alterar el contenido ni el anuncio `role="alert"` |
| **V** · Contrato compartido | Sin cambios en `packages/shared` ni en `specs/006-gastos-V6/contracts/openapi.yaml`; ambos `typecheck` pasan |
| **VI** · Mobile-first | Letra de `16 px` en móvil (`15 px` en escritorio) y `touch-action: manipulation` sin restringir `user-scalable` (`T369`), `enterkeyhint` y conducta por campo solo en móvil (`T370`), `.pt-safe` + `15 px` en `standalone` (`T368`), cinco variantes de pasos (`T373`) y opción de menú (`T374`). Comprobado en Chrome real a `360`, `1024` y `1280 px` (T377, **CE-005**); pendiente en teléfonos físicos (**T380**, **CE-025**) |
| **VII** · Migraciones | Sin migraciones ni cambios en `prisma/schema.prisma` |
| **VIII** · Especificación primero | Todas las tareas T367–T378 trazan a `spec.md` 7.1.0 (`RF-234` a `RF-236`, `RF-242` a `RF-246`, `HU-10`, `CE-005`, `CE-008`, `CE-025`), `DESIGN.md` 3.5.0, `research.md` (`D-66`, `D-68` a `D-72`) y `decisiones-previas.md` (`DP-143` a `DP-151`). Los `6` escenarios de `HU-10` y `RF-242`–`RF-246` tienen correspondencia probada en T376 (`1063` pruebas de web) |
| **IX** · Fuera de alcance | Salen del inventario de `specs/008-gastos-V8/pendientes-futuras-versiones.md` el botón de instalación con sesión iniciada y las incidencias de producción (`T378`) |
| **X** · Conservación de datos | Sin cambios de esquema ni migraciones en la publicación prevista `v1.1.0` |

---

## 7. Deuda técnica

**Se cierra en la V7**, y al cerrarla sale de `pendientes-futuras-versiones.md`:
estrategia de despliegue y sondas, instalación como aplicación, observación de
CE-001 en un teléfono, CORS, dominio y proceso programado en producción.

**Sigue abierta:** Angular 22, después de la V7 y antes de junio de 2027
(DP-119). El botón de instalar con la sesión iniciada se cierra en la 7.1.0
(T374).

**Nueva:** la imagen de Caddy con versión fija, que se actualiza a propósito;
las actualizaciones de seguridad del sistema del servidor, automáticas, y las
de las imágenes base (`node`, `nginx`, `postgres`, `caddy`), que se revisan al
publicar cada versión.

---

## 8. Fases

Continúan la numeración de la V6 (DP-133): fases desde la 40 y tareas desde
T338.

| Fase | Contenido | Por qué en este orden |
|---|---|---|
| **40** · Base | `X-Powered-By`, `server_tokens`, manifiesto e iconos, detección y servicio de instalación, iconos de interfaz, `Ventana` con alto natural | Las pantallas se apoyan en ellos |
| **41** · Pantallas públicas | Pie, botón de instalar, ruta y ventana de pasos, inicio de sesión y alta | Depende de la fase 40 |
| **42** · Ficheros de despliegue | Composición de producción, `Caddyfile`, comprobación de salud y temporizador, `.env.produccion.example`, ensayo local | Se ensaya todo antes de tocar el servidor |
| **43** · Procedimiento | Apartado 8 del `README.md`, completo y revisado | La responsable lo sigue en la fase 44 |
| **44** · Primera publicación | Servidor, DNS, secretos, `v1.0.0-rc.1`, comprobaciones desde fuera, `rc.2` y vuelta atrás, copia y restauración | El servidor solo se toca con todo lo anterior revisado |
| **45** · Validación y cierre | CE-022, CE-023, CE-001, escenarios, CE-005, auditoría, constitución, inventario, `v1.0.0` | Al final, sobre la aplicación publicada |
| **46** · Incidencias de producción (7.1.0) | Diagnóstico en el iPhone, separación superior, campos, teclado, redirección, pasos por navegador, menú, mensaje de error, comprobación y documentos | El diagnóstico va primero porque es lo único incierto |
| **47** · Publicación de `v1.1.0` | `v1.1.0-rc.1`, comprobación en los teléfonos (CE-025) y `v1.1.0` | El código se revisa entero antes de publicarlo |

**Puntos de control de la 7.1.0:** T371 (el guardián: un error deja a alguien fuera
o en un bucle) y T372 (la detección, como T340).

**Puntos de control propuestos:** la detección de la instalación (decide qué ve
cada dispositivo y es lo más fácil de equivocar), la composición de producción
con su ensayo local (lo que se va a ejecutar en el servidor) y el procedimiento
del `README.md` (lo que la responsable seguirá sin el agente delante). Se fijan
en `tasks.md`.

**Tareas de la responsable:** las de la fase 44 y las observaciones de CE-001 y
CE-023 las ejecuta ella. El agente prepara cada paso, comprueba desde fuera lo
que se puede y anota la constancia que ella le dé. Como T330 y T331 en la V6,
**las revisa la responsable** con la constancia anotada.
