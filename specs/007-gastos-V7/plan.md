# Plan técnico — App de Control de Gastos, V7

**Feature:** `007-gastos-v7`
**Versión:** 7.0.0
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

---

## 6. Verificación contra la constitución (previa a la implementación)

| Principio | Cómo lo cumple la V7 |
|---|---|
| **I** · Aislamiento | No hay rutas nuevas. Producción usa el mismo código. CE-004 se comprueba también contra la aplicación publicada |
| **II** · Secretos | `.env.produccion` solo en el servidor, con permisos `600`; en el repositorio, solo su ejemplo; `.gitignore` lo excluye. Las cadenas de Neon y la clave de sesión no pasan por el agente (D-63, S-09) |
| **III** · Importes | Sin cambios en importes |
| **IV** · Errores | Se quitan `X-Powered-By` y las versiones de nginx y Caddy (D-64, CE-024) |
| **V** · Contrato compartido | Sin tipos nuevos que crucen la frontera: la detección de la instalación es solo del frontend |
| **VI** · Mobile-first | Botón, pasos y pie diseñados primero para móvil y comprobados a 360, 1024 y 1280 px; el botón decide por el dispositivo, no por la anchura (RF-234) |
| **VII** · Migraciones | Sin migraciones. El migrador de la V6 se usa en producción (D-53, D-59) |
| **VIII** · Especificación primero | Todas las piezas de §2 y §3 tienen requisito (RF-233 a RF-241) o decisión (D-56 a D-67) |
| **IX** · Fuera de alcance | Exclusiones en `spec.md` §8 y decisiones aplazadas en `research.md` |
| **X** · Conservación de datos | Rama de Neon y volcado antes de cada migración con datos reales, con la restauración comprobada (D-61, CE-021) |

---

## 7. Deuda técnica

**Se cierra en la V7**, y al cerrarla sale de `pendientes-futuras-versiones.md`:
estrategia de despliegue y sondas, instalación como aplicación, observación de
CE-001 en un teléfono, CORS, dominio y proceso programado en producción.

**Sigue abierta:** Angular 22, después de la V7 y antes de junio de 2027
(DP-119); el botón de instalar con la sesión iniciada.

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

**Puntos de control propuestos:** la detección de la instalación (decide qué ve
cada dispositivo y es lo más fácil de equivocar), la composición de producción
con su ensayo local (lo que se va a ejecutar en el servidor) y el procedimiento
del `README.md` (lo que la responsable seguirá sin el agente delante). Se fijan
en `tasks.md`.

**Tareas de la responsable:** las de la fase 44 y las observaciones de CE-001 y
CE-023 las ejecuta ella. El agente prepara cada paso, comprueba desde fuera lo
que se puede y anota la constancia que ella le dé. Como T330 y T331 en la V6,
**las revisa la responsable** con la constancia anotada.
