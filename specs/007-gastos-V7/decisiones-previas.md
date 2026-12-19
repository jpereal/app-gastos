# Decisiones previas — App de Control de Gastos, V7

**Feature:** `007-gastos-v7`
**Estado:** aprobado por la responsable el 2026-12-08, con el pie de página
(DP-142) y la segunda observación de CE-001 (DP-141). Quedan las cuestiones
técnicas para `research.md` (CA-V7-05, CA-V7-06 y CA-V7-08) y la forma del
botón de la Portada y del pie, con maqueta, para `DESIGN.md` (CA-V7-10)
**Fecha:** 2026-12-07 (aprobado el 2026-12-08)
**Documentos de referencia:** `specs/constitution.md`, `specs/002-gastos-V2/` a
`specs/006-gastos-V6/` (`spec.md`, `research.md`, `plan.md`,
`decisiones-previas.md`), `DESIGN.md`,
`specs/007-gastos-V7/pendientes-futuras-versiones.md`

> **Qué es este documento.** Recoge las decisiones de producto tomadas por la
> responsable del proyecto antes de redactar la especificación de la V7. **No
> es vinculante por sí mismo**: lo será cuando cada decisión se vuelque como
> requisito en `spec.md`, como valor de diseño en `DESIGN.md` y, si tiene
> razonamiento técnico, como decisión en `research.md`. Hasta entonces no se
> implementa nada a partir de aquí (Principio VIII).
>
> Las decisiones continúan la numeración de la V6 (DP-132 en adelante). Las
> cuestiones que quedan abiertas están en el apartado 4 (`CA-V7-01` en
> adelante).

---

## 1. Alcance de la V7

La V7 **publica la aplicación en producción** por primera vez (DP-117). Además
de lo necesario para publicar, entra la instalación como aplicación, con botón
en la Portada, y un pie de página con la autoría.

### 1.1 Despliegue

| Ref. | Punto | Origen | Decisión |
|---|---|---|---|
| I-1 | Estrategia de despliegue: dónde y con qué se ejecuta | Inventario §2 | DP-134 |
| I-2 | Dominio de la aplicación | Inventario §2 | DP-135 |
| I-3 | Sondas de salud en el entorno desplegado | Inventario §2 | DP-136 |
| I-4 | Proceso programado en producción | Inventario §2 | DP-137 |
| I-5 | CORS en la API | Inventario §2 | CA-V7-05 |
| I-6 | Secretos, seguridad del servidor y procedimiento de publicación | Nuevo, consecuencia de DP-134 | DP-138, DP-139 |

### 1.2 Funcionalidad y validación

| Ref. | Punto | Origen | Decisión |
|---|---|---|---|
| I-7 | Instalación como aplicación: manifiesto y botón en la Portada | Inventario §1 | DP-140 |
| I-8 | Observación de CE-001 en un teléfono físico | Inventario §2 | DP-141 |
| I-9 | Pie de página con la autoría y el carácter académico del proyecto | Nuevo (2026-12-08) | DP-142 |

### 1.3 Después de la V7

| Punto | Versión |
|---|---|
| Angular 22 | Después de publicar, antes de junio de 2027 (DP-119) |
| Botón «Instalar» dentro de la aplicación, con la sesión iniciada | Sin versión: se valorará más adelante (DP-140) |

El resto del inventario sigue fuera de alcance, sin versión prevista.

---

## 2. Decisiones

### 2.1 Generales

- **DP-132 · La V7 publica la aplicación.** Es la primera versión en
  producción. Modifica DP-117 en un punto: la V7 **sí lleva dos cambios
  visibles**, el botón de instalación de la Portada (DP-140, 2026-12-07) y el
  pie de página con la autoría (DP-142, 2026-12-08), por decisión de la
  responsable.
- **DP-133 · Numeración.** Continúa la de la V6: decisiones desde DP-132,
  requisitos desde RF-233, reglas desde RN-033, criterios desde CE-020,
  decisiones técnicas desde D-56, tareas desde T338 y fases desde la 40.

### 2.2 Alojamiento

- **DP-134 · Un VPS de Contabo con Docker Compose** (2026-12-08).
  - **Plan Cloud VPS 4 (gama Core):** 4 vCPU, 8 GB de RAM y 100 GB de SSD, con
    Ubuntu 24.04 LTS sin paneles ni aplicaciones preinstaladas y sin extras
    (ni copia automática ni almacenamiento adicional): la base está en Neon y
    el servidor se reconstruye desde el repositorio.
  - **Plazo de 12 meses, a unos 5,66 €/mes con IVA y sin cuota de alta.** El
    pago mes a mes salía a 6,66 €/mes con cuota de alta. Lo contrata la
    responsable.
  - **Se descartan:**
    - **Hetzner:** su plan económico no estaba disponible y los de la gama
      «Regular Performance» salían bastante más caros.
    - **Hostinger:** exigía 24 meses por adelantado y después se renovaba a
      11,99 €/mes.
    - **OVHcloud, Netcup e IONOS:** más caros sin permanencia, o con precios de
      entrada que suben al renovar.
  - **Contra:** Contabo comparte mucho la CPU y su soporte es lento. Para una
    aplicación personal con poco tráfico se acepta.
  - **Se descarta Kubernetes**, también en su versión ligera (k3s). Con un solo
    servidor y una aplicación personal, sus ventajas (repartir la carga entre
    máquinas, escalar, desplegar sin corte) no se aprovechan, y añade un
    sistema más que mantener y asegurar. **Cierra el pendiente «Estrategia de
    despliegue en Kubernetes»** del inventario (`research.md` de la V1,
    decisiones aplazadas).
  - **Se descartan los PaaS** (Fly.io, Railway, Render) y Cloud Run: la
    responsable prefiere un servidor propio, también para aprender a
    administrarlo.
  - **Se parte de la composición completa** (D-30, D-55), que ya ejecuta la
    API y la web detrás de nginx. En producción **no lleva el servicio `db`**:
    la base es la de Neon, producción (DP-125).
  - **Ubicación del servidor: región «Europa» de Contabo,** la más cercana a
    Neon (Fráncfort), porque cada petición de la API consulta la base
    (CA-V7-01). El carrito no dice el centro de datos: se comprueba en el
    panel una vez creado el servidor.
  - **Un solo servidor y una sola réplica de la API.** Si el servidor cae, la
    aplicación cae; para una aplicación personal es aceptable.
  - **Al publicar una versión nueva hay un corte de unos segundos** mientras se
    reinician los contenedores. Se acepta.
- **DP-135 · Dominio `puntoclaro.es`** (2026-12-07). Comprado por la
  responsable en DonDominio. **Cierra el pendiente del dominio.**
  - Los DNS del dominio apuntan al VPS.
  - **Solo HTTPS**, con certificado de Let's Encrypt que se renueva solo. Las
    cookies de sesión ya son `Secure` sin condiciones (`auth/cookies.ts`), así
    que la aplicación no funciona sin HTTPS.
  - **`www.puntoclaro.es` redirige a `puntoclaro.es`** (CA-V7-02). El
    certificado cubre los dos nombres.

### 2.3 Funcionamiento en producción

- **DP-136 · Sondas con el `healthcheck` de Compose.**
  - `/api/health` (vida) se usa como `healthcheck` del contenedor de la API, y
    Compose lo reinicia si deja de responder.
  - `/api/health/ready` (disponibilidad) se comprueba al terminar cada
    publicación, antes de darla por buena.
  - Sigue sin detectar una base sin migrar (EM-024). No hace falta: el
    migrador (D-53) se ejecuta siempre antes de arrancar la versión nueva.
  - **Cierra el pendiente de las sondas** del inventario.
- **DP-137 · El proceso programado sigue dentro de la API** (D-45). Con una sola
  réplica no hay ejecuciones simultáneas, y si algún día hubiera dos, ya están
  protegidas por `SKIP LOCKED` y `uq_movimiento_generado` (D-47). En producción,
  `PROCESO_PROGRAMADO_ACTIVO=true`. **Cierra el pendiente del proceso
  programado en producción**; la comprobación con varias réplicas reales deja
  de tener objeto.

### 2.4 Seguridad y publicación

- **DP-138 · Secretos de producción.**
  - Las cadenas de Neon de producción, la clave de sesión (`JWT_SECRET`) y el
    resto de variables van en un **fichero de entorno en el servidor**, fuera
    del repositorio y con permisos solo para su dueño.
  - **La clave de sesión de producción es nueva**, distinta de la de
    desarrollo, y no se escribe en ningún sitio más.
  - El `.env` local sigue sin apuntar a producción (DP-126, D-54).
- **DP-139 · Seguridad del servidor y procedimiento escrito.**
  - **Mínimos del servidor:** acceso SSH solo con clave, sin contraseña y sin
    entrar como `root`; cortafuegos con solo los puertos 22, 80 y 443
    abiertos; actualizaciones de seguridad automáticas del sistema.
  - **El agente no tiene acceso al servidor** (CA-V7-09). Escribe los ficheros
    y el procedimiento; la responsable ejecuta los comandos en el servidor,
    contrata el VPS y configura los DNS en DonDominio.
  - **La publicación queda escrita en un procedimiento**, como el del migrador
    (D-53): preparar el servidor, primera publicación, publicar una versión
    nueva y volver a la anterior.
  - **Criterio:** siguiendo solo lo escrito, una persona con acceso al
    servidor publica una versión nueva y la aplicación responde en
    `https://puntoclaro.es`.
  - **Copia antes de migrar** (Principio X): desde la primera persona real,
    antes de aplicar una migración a producción hay una copia desde la que
    restaurar (CA-V7-06).

### 2.5 Instalación y validación

- **DP-140 · Instalación como aplicación, en dos niveles** (2026-12-07).
  - **Nivel 1, el manifiesto:** se instalan el manifiesto y los iconos que
    faltan, ya hechos en la V4 (`specs/004-gastos-V4/logotipo/web/`). La V4 solo
    instaló el favicon, el `apple-touch-icon` y el color del tema, de modo que
    hoy Android crea un acceso directo que se abre en el navegador, no una
    aplicación. Con el manifiesto, la instalación desde el menú del navegador
    da una aplicación a pantalla completa.
  - **Sin service worker:** iría con el funcionamiento sin conexión, que sigue
    aplazado.
  - **Nivel 2, un botón en la Portada** (`DESIGN.md` §9.5), la pantalla
    pública anterior al inicio de sesión (CA-V7-03).
    - **Solo en teléfonos y tabletas** (2026-12-08). En el ordenador no hay
      botón, aunque se vea la vista móvil: decide el dispositivo, no la
      anchura. Los navegadores de ordenador pueden seguir ofreciendo instalarla
      desde su propia barra de direcciones; eso no se puede evitar sin perder
      la instalación en el móvil.
    - En los navegadores que permiten lanzar la instalación desde la página
      (Chrome y Edge en Android), el botón la lanza.
    - **En Android, el botón se muestra siempre** (2026-12-08, `research.md`
      D-66): Chrome solo deja lanzar la instalación tras un toque y 30 segundos
      en la página, así que, mientras no lo permite, el botón abre los pasos de
      Android desde el menú del navegador.
    - **Limitaciones de iOS aceptadas** (2026-12-08): la página no puede saber
      si la aplicación ya está instalada, así que en Safari el botón sigue
      saliendo; y la aplicación instalada guarda su sesión aparte de Safari.
    - **En iOS y iPadOS no se puede lanzar:** el botón lleva a una vista con los pasos,
      «Compartir» y después «Añadir a pantalla de inicio» (CA-V7-04).
    - **No se muestra si la aplicación ya está instalada**, si se está usando
      como aplicación instalada o si el navegador no permite instalarla.
    - Su forma, su texto y su vista de iOS se añaden a `DESIGN.md` (§9.5 y
      §11) (CA-V7-10).
  - **Dentro de la aplicación, con la sesión iniciada, no hay botón.** Se
    valorará en una versión posterior y queda en el inventario.
- **DP-141 · Observación de CE-001 en un teléfono físico,** contra la aplicación
  publicada. Se repite la observación de T223 (V3) con una persona sin cuenta
  previa: registrar su primer movimiento en menos de 2 minutos, sin ayuda
  (CA-V7-07).
  - **Dos observaciones** (2026-12-08), cada una en un teléfono físico y sin
    cuenta previa en producción:
    - **La responsable.** Conoce la aplicación, así que su tiempo será
      optimista; comprueba que todo funciona en producción.
    - **Una persona sin conocimiento de la herramienta.** Es la medida
      representativa de CE-001. La responsable observa sin ayudar.
  - Las dos quedan en la constancia, cada una con su tiempo y su
    circunstancia.
  - **La cuenta de la responsable es su cuenta real** y se queda en
    producción. Es la primera persona usuaria real: desde ese momento rige el
    Principio X (DP-139).
  - **La otra persona da de baja su cuenta al terminar**, con la baja que ya
    ofrece la aplicación, que borra todos sus datos (CA-V7-07). Así se
    comprueba también la baja en producción.
- **DP-142 · Pie de página con la autoría** (2026-12-08). La web muestra un
  texto al pie que dice quién ha hecho la aplicación y que es un proyecto
  académico.
  - **Texto:** «© 2026 Jesús Pérez Algaba • Proyecto académico Punto Claro»,
    con el nombre del producto como en el resto de la interfaz (RF-188).
  - **En la vista móvil, texto corto** (2026-12-08, sobre maqueta): «© 2026
    Jesús Pérez Algaba • Punto Claro», en una línea y con los iconos debajo.
    En escritorio, el texto largo centrado y los iconos a la derecha. Sin línea
    de separación y con el tamaño de «Tus datos solo tuyos.» (`DESIGN.md`
    §8.28).
  - **Solo en las pantallas públicas:** Portada, inicio de sesión y alta de
    cuenta. Con la sesión iniciada no aparece: en móvil la barra de navegación
    inferior ya ocupa el pie.
  - **Dos enlaces con icono**, sin texto visible (CA-V7-11):
    - **LinkedIn:**
      `https://www.linkedin.com/in/jes%C3%BAs-p%C3%A9rez-algaba-006592143/`
    - **GitHub:** `https://github.com/jpereal`
    - Los iconos son los de Phosphor (`LinkedinLogo` y `GithubLogo`), copiados
      a la constante de iconos como el resto (D-23, D-37): sin biblioteca
      nueva.
    - Cada enlace lleva un nombre accesible, porque no tiene texto visible
      (`DESIGN.md` §10), y se abre en una pestaña nueva, sin dar acceso a la
      página de origen (`rel="noopener noreferrer"`).
  - Su forma y su texto exacto se añaden a `DESIGN.md` (§8 y §11).

### Decisiones de la 7.1.0 (2026-12-18)

Tomadas por la responsable sobre las incidencias vistas con la aplicación
publicada. El análisis y las evidencias están en `bugs-produccion.md`.

- **DP-143 · Organización.** Las siete incidencias se resuelven dentro de la V7,
  antes de empezar la V8, con especificación y el mismo flujo, y se publican
  juntas como `v1.1.0`. La **fase 46** las construye; la **47** las publica y
  las comprueba en los teléfonos (la separación en dos fases es una propuesta
  del plan, para que el revisor cierre el código antes de publicarlo).
- **DP-144 · Teclado** (incidencia 1). Siguiente, enviar o cerrar, según lo que
  sigue al campo.
- **DP-145 · Ampliación al enfocar** (incidencia 2). Letra de 16 px en los campos
  de la vista móvil; 15 px en la de escritorio.
- **DP-146 · Pasos según el navegador** (incidencia 4). Cinco variantes: Safari,
  Chrome en Android, Samsung Internet y dos genéricas. Samsung Internet no
  ofrece instalar la aplicación (comprobado en la versión 27.0.9.7): se avisa y
  se indica Chrome. Sigue descartado el service worker, también mínimo.
- **DP-147 · Sesión activa** (incidencia 5). La presentación, el inicio de sesión,
  el alta y `/instalar` llevan a la pantalla principal. Para no perder la
  instalación, el **menú de la cuenta** la ofrece con las mismas reglas que el
  botón de la portada: solo en teléfonos y tabletas, desde el navegador. No va
  dentro de «Mi perfil».
- **DP-148 · Ampliar con los dedos** (incidencia 6). Se mantiene, también en la
  aplicación instalada. Solo se quita la ampliación del doble toque.
- **DP-149 · Difuminado en iOS** (incidencia 3). Se diagnostica primero con la
  responsable probando en su iPhone y se aplica lo que funcione.
  **Resuelta con T367 (2026-12-18):** ninguna franja fija convence (la de 12 px
  oculta el logotipo al desplazar y la de 44 px lo tapa siempre). Se baja la
  cabecera 15 px en la aplicación instalada y se acepta el difuminado de iOS al
  desplazar. El inicio de sesión en móvil empieza 64 px por debajo de la cabecera,
  en vez de 96 (cambia AJ-08).
- **DP-150 · Mensaje de error** (incidencia 7). Centrado en el inicio de sesión y
  en el alta de cuenta.
- **DP-151 · Duración de las notificaciones** (decidido el 2026-12-15). Siguen en
  4 segundos las confirmaciones y 5 los errores.
- **DP-152 · Desplazamiento sobrante en el iPhone** (incidencia 8, decidido el
  2026-12-19). Vista en T380 con la `v1.1.0-rc.1`. Su corrección (`eb2743d`)
  entró en la `v1.1.0` sin requisito, sin tarea y sin otra `rc`, en contra del
  criterio de T380. Se mantiene publicada, se documenta en la 7.1.0 (RF-247,
  `DESIGN.md` §5.1) en lugar de en la V8, y se comprueba en el iPhone sobre la
  propia `v1.1.0`. Si falla, se corrige en una `v1.1.1`. Es una excepción, no un
  precedente.

---

## 3. Requisitos y documentos afectados

| Elemento | Qué cambia | Decisión |
|---|---|---|
| `spec.md` de la V7 | Requisitos de la instalación y criterios de la publicación | DP-135, DP-139 a DP-141 |
| `DESIGN.md` | Botón de instalación en la Portada (§9.5), vista de los pasos de iOS, pie de página y sus textos (§11) | DP-140, DP-142 |
| `contracts/openapi.yaml` | No se prevén cambios: sigue vigente el de la V6 | — |
| `data-model.md` | Sin cambios: sigue vigente el de la V5 | — |
| `research.md` de la V7 | Composición de producción, HTTPS, cómo llegan las imágenes al servidor, CORS, copias | DP-134 a DP-139 |
| `docker-compose` de producción | Composición nueva sin `db`, con HTTPS y `healthcheck` | DP-134 a DP-136 |
| `README.md` | Procedimiento de publicación | DP-139 |
| `AGENTS.md`, `REVIEW.md` | Versión activa y líneas rojas del servidor y de producción | DP-132, DP-138, DP-139 |
| `pendientes-futuras-versiones.md` | Alcance de la V7; salen los puntos al cerrar la V7 | DP-132 |

---

## 4. Cuestiones abiertas

Pendientes de decidir con la responsable. Las técnicas quedan para
`research.md`, con el código delante.

| Ref. | Cuestión | Estado |
|---|---|---|
| CA-V7-01 | Región de Neon de las bases, para elegir la ubicación del VPS. Se mira en la consola de Neon, no en las cadenas de conexión | **Resuelta:** Fráncfort; el VPS de Contabo va en su región «Europa» (DP-134) |
| CA-V7-02 | `www.puntoclaro.es`: redirigir al dominio sin `www`, o no atenderlo | **Resuelta:** redirige (DP-135) |
| CA-V7-03 | Dónde va el botón «Instalar» (cabecera, Perfil, aviso al entrar…) y si se puede descartar | **Resuelta:** en la Portada; dentro de la aplicación, en una versión posterior (DP-140) |
| CA-V7-04 | Cómo se muestran las instrucciones de iOS: ventana, aviso o texto en Perfil | **Resuelta:** el botón de la Portada lleva a una vista con los pasos (DP-140) |
| CA-V7-05 | CORS: mantenerlo con el origen de producción o retirarlo, ya que la web y la API comparten origen | Para `research.md` |
| CA-V7-06 | Cómo se hace la copia antes de migrar producción: la restauración a un instante de Neon o un volcado propio | Para `research.md` |
| CA-V7-07 | Quién hace la observación de CE-001 y si la cuenta que crea se queda en producción o se borra después | **Resuelta:** la hacen la responsable, con su cuenta real, y una persona sin conocimiento de la herramienta, que da de baja su cuenta al terminar (DP-141) |
| CA-V7-08 | Cómo llegan las imágenes al servidor: construirlas en el VPS desde git, o publicarlas en un registro (GitHub Container Registry) | Para `research.md`. Con 4 vCPU y 8 GB (DP-134) las dos vías son viables |
| CA-V7-10 | Forma y texto del botón de la Portada («Instalar la aplicación», «Descargar la app»…), dónde va entre los botones actuales, si aparece también en escritorio, y si la vista de iOS es una ventana o una página | Abierta: se decide con maqueta al redactar `DESIGN.md` |
| CA-V7-11 | Pie de página: texto exacto, en qué pantallas aparece y si lleva enlaces | **Resuelta:** texto fijado, solo en las pantallas públicas, con iconos de LinkedIn y GitHub (DP-142) |
| CA-V7-09 | Qué hace el agente y qué la responsable: contratar el VPS y configurar los DNS son de la responsable; falta decidir si el agente trabaja en el servidor por SSH | **Resuelta:** el agente guía y la responsable ejecuta (DP-139) |

---

## 5. Siguiente paso

Cerrar las cuestiones del apartado 4 y volcar las decisiones en este orden:

```
constitution.md (revisar)  →  spec.md  →  DESIGN.md  →  research.md
  →  plan.md  →  tasks.md  →  AGENTS.md y REVIEW.md
```

Después, los anexos PROMPTS y la preparación del flujo
(`flujo-desarrollo/README.md` §12.1).
