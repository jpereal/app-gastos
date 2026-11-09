# Decisiones previas — App de Control de Gastos, V3

**Feature:** `003-gastos-v3`
**Estado:** cerrado; pendiente de volcar en `spec.md` y en los documentos
técnicos de la V3
**Fecha:** 2026-11-05
**Documentos de referencia:** `specs/constitution.md`, `specs/002-gastos-V2/`
(`spec.md`, `research.md`, `plan.md`), `DESIGN.md` y
`specs/004-gastos-V4/pendientes-futuras-versiones.md`

> **Qué es este documento.** Recoge las decisiones de producto tomadas por la
> responsable del proyecto antes de redactar la especificación de la V3. **No
> es vinculante por sí mismo**: lo será cuando cada decisión se vuelque como
> requisito en `spec.md` y, si tiene razonamiento técnico, como decisión en
> `research.md`. Hasta entonces no se implementa nada a partir de aquí
> (Principio VIII).
>
> Las decisiones continúan la numeración de la V2 (DP-52 a DP-71). Las
> cuestiones abiertas del análisis (`CA-V3-01` a `CA-V3-19`) se resolvieron el
> 2026-11-05; cada decisión cita la cuestión de la que sale.

---

## 1. Alcance de la V3

Versión pequeña: correcciones ya detectadas y mejoras a partir de las pruebas
con usuarios.

### 1.1 Heredado de `pendientes-futuras-versiones.md`

| Ref. | Punto | Apartado de origen | Decisión |
|---|---|---|---|
| H-2 | URL de la API fijada en el frontend (`API_BASE_URL`) | §2 | DP-55, DP-56 |
| H-4 | Poda de utillaje en el `Dockerfile` de la API | §2 | DP-57 |
| H-5 | Observación humana de CE-001 | §2 | DP-58 |
| H-6 | Estructura ARIA de la lista agrupada por día | §2 | DP-59 |
| H-7 | Prueba intermitente de reconstrucción del esquema | §2 | DP-60 |
| H-8 | EM-006 · La configuración validada no se reutiliza | §5 | DP-61 |
| H-9 | EM-019 · `apps/web/vitest.config.ts` sin uso | §5 | DP-62 |

### 1.2 Mejoras detectadas por usuarios de prueba

| Ref. | Mejora | Decisión |
|---|---|---|
| M-1 | «Editar» en el menú ⋮ de cada movimiento | DP-63 |
| M-2 | Botón flotante para volver arriba | DP-64 |
| M-3 | Renombrado visual de los niveles: Grupo → Categoría → Subcategoría | DP-65 |
| M-4 | Dos selectores encadenados para elegir la madre | DP-66 |
| M-5 | Cabecera de «Nueva categoría» con el estilo del resto | DP-67 |
| M-6 | Árbol plegable en «Mis categorías» | DP-68 |
| M-7 | Una sola × en el buscador de la lista | DP-69 |
| M-8 | Recuperar la categoría al volver al tipo original en la edición. Añadida el 2026-11-09, durante la sesión 6 | DP-71 |

### 1.3 Considerado y aplazado

Ambos vuelven a `pendientes-futuras-versiones.md`.

| Ref. | Punto | Motivo |
|---|---|---|
| H-1 | Instalación como aplicación en el dispositivo | Aplazada entera por decisión de la responsable (CA-V3-03), aunque podía hacerse solo con un manifiesto web, sin service worker ni dependencias. Al retomarla siguen abiertas el icono de la aplicación (CA-V3-04) y si se ofrece un botón propio «Instalar» (CA-V3-05) |
| H-3 | Configurar las sondas de salud en el orquestador | Sin despliegue no hay orquestador que las consulte (CA-V3-07). Se aborda con la estrategia de despliegue en Kubernetes y EM-024 |

---

## 2. Decisiones

### 2.1 Generales

- **DP-52 · Alcance de la V3.** El de las tablas del apartado 1.1 y 1.2. Lo
  demás sigue fuera de alcance y está en `pendientes-futuras-versiones.md`.
- **DP-53 · La V3 no se despliega** (CA-V3-01). Como la V2, se desarrolla y se
  comprueba en local. Por eso no entran EM-024, el reset de Neon, el principio
  de conservación de datos ni la revisión de Angular 22, todos marcados «antes
  del primer despliegue o de la primera versión publicada».
- **DP-54 · Numeración** (CA-V3-02). Continúa la de la V2: decisiones desde
  DP-52, requisitos desde RF-177, reglas desde RN-023, decisiones técnicas desde
  D-29, tareas desde T192 y fases desde la 15.
- **DP-70 · Los documentos de la V3 recogen solo lo que cambia** (2026-11-05).
  - La V2 hizo documentos completos porque cambiaba casi todo. Copiarlos en
    cada versión los vuelve intratables y caros de leer, y multiplica las
    copias de un mismo requisito.
  - Cada documento de la V3 declara su base, que es el de la V2. Lo que no
    menciona sigue vigente tal como está en la V2. Donde dice algo, manda sobre
    la V2.
  - Un requisito modificado se reproduce entero, con su texto nuevo, de modo
    que su texto vigente está completo en la versión más reciente que lo tocó.
    Un retirado se lista tachado, con su motivo.
  - `research.md` solo lleva las decisiones técnicas nuevas (D-29 en
    adelante), y `plan.md` solo lo que cambia. `data-model.md` y `openapi.yaml`
    no se crean en la V3 si no cambian. `DESIGN.md` sigue siendo uno solo, en
    la raíz.
  - `AGENTS.md` se actualiza antes de construir. La documentación de la V3 es
    vinculante, y la de la V2 lo sigue siendo en lo que la V3 no cambia.
  - Si en una versión futura hay que consultar tres o más documentos para
    saber cómo funciona algo, se hace una versión consolidada. Se decide
    entonces, no ahora.
  - Sustituye a la respuesta «documentos completos» dada al empezar el
    `spec.md` de la V3, que llegó a producir una copia completa descartada el
    mismo día.

### 2.2 Infraestructura y deuda técnica

- **DP-55 · La API se llama por ruta relativa, a través de un proxy**
  (CA-V3-06).
  - El frontend llama siempre a `/api/...`, y desaparece la URL fijada en
    `API_BASE_URL`.
  - En la imagen de la web, nginx reenvía `/api` a la API. El destino llega por
    variable de entorno, con las plantillas de la imagen
    `nginx-unprivileged`.
  - En desarrollo, el proxy de `ng serve` hace lo mismo.
  - Web y API quedan en el mismo origen: las cookies de sesión no dependen de
    dominios, y CORS deja de ser necesario cuando se despliegue.
  - Descartada: un fichero de configuración que el frontend lee al arrancar.
    Mantiene dos orígenes con CORS y añade una petición antes de iniciar la
    aplicación.
- **DP-56 · Composición de la aplicación completa en local** (CA-V3-07).
  - Un `docker-compose` levanta base, API y web con sus imágenes reales.
  - Es la herramienta para comprobar DP-55 y DP-57. No pretende cerrar la
    deuda de las sondas, que se aplaza (apartado 1.3).
  - El `docker-compose.yml` actual, solo con PostgreSQL para desarrollar,
    no cambia.
- **DP-57 · Se mantiene la poda de la imagen de la API, con comprobación**
  (CA-V3-08).
  - Una comprobación automática verifica que la imagen arranca y que no
    contiene la CLI de Prisma, `typescript` ni `@prisma/engines`.
  - La decisión se registra en `research.md`, lo que cierra la deuda N-01.
  - Descartado: empaquetar la API en un único fichero. Exige una dependencia
    nueva, y los binarios nativos de Prisma y argon2 lo complican.
- **DP-58 · Observación humana de CE-001** (CA-V3-09).
  - Es una tarea manual al final de la V3.
  - La responsable observa al menos a una persona que no conozca la
    aplicación, en móvil, desde la página de presentación hasta su primer
    movimiento, sin ayudarla.
  - El agente prepara antes un guion y una plantilla para anotar tiempo,
    dispositivo y dificultades.
  - CE-001 queda acreditado si el tiempo es inferior a 2 minutos.
- **DP-59 · Se quita el `role="feed"` de la lista** (CA-V3-10).
  - Con él desaparece su `aria-busy` fijo.
  - Cada día sigue siendo una sección con su encabezado (RF-069).
  - Descartado: mantener el patrón feed, porque obliga a reestructurar la
    lista y ningún requisito lo pide.
- **DP-60 · La prueba de reconstrucción del esquema no compite con las demás.**
  - Primero se mide cuánto tarda `esquema.spec.ts` sola y con la suite completa
    de la API.
  - Después se ejecuta sin concurrencia con las demás suites de integración.
  - Solo subir el límite de 90 s no se acepta como solución.
  - Va al principio de la V3, porque la autocomprobación del flujo de agentes
    tiene que dar siempre el mismo resultado.
- **DP-61 · EM-006: configuración validada inyectable.** La configuración
  validada se registra como proveedor de Nest y la reciben los cuatro ficheros
  que hoy leen `process.env` por su cuenta: `auth/cookies.ts`,
  `auth/token.service.ts`, `auth/refresh.service.ts` y `catalogos/cache.ts`.
  Se quitan las comprobaciones duplicadas.
  **Criterio:** ningún fichero de `apps/api/src` fuera de `config/` y `main.ts`
  lee `process.env`, y las pruebas de sesión y de `env.spec.ts` siguen pasando
  sin bajar en número.
- **DP-62 · EM-019: se borra `apps/web/vitest.config.ts`.** El builder de
  Angular no lo carga.
  **Criterio:** `pnpm --filter web test` ejecuta el mismo número de pruebas
  antes y después.

### 2.3 Mejoras de los usuarios

- **DP-63 · «Editar» en el menú de acciones del movimiento** (CA-V3-11,
  CA-V3-12).
  - El menú ⋮ queda **Editar · Duplicar · Eliminar**.
  - «Editar» abre el formulario directamente en modo edición, en una ruta
    propia, `/movimientos/:codPublico/editar`. Si se recarga la página, sigue
    en edición.
  - Se ofrece también si la categoría está desactivada, porque la edición ya
    lo admite (RF-099).
  - Si se entra desde la lista, «Guardar cambios» y «Cancelar» vuelven a la
    lista. Guardar la recarga según RF-066.
  - Si se entra desde el detalle, todo sigue como en la V2.
- **DP-64 · Botón flotante para volver arriba** (CA-V3-13, CA-V3-14).
  - **Cuándo aparece:** en el panel principal, cuando la barra de filtrado sale
    de la pantalla. Como está debajo de los indicadores, en ese momento
    tampoco se ven ellos. Desaparece al volver a verla.
  - **Dónde:** encima del botón de alta, alineado con él. Se oculta mientras el
    menú de alta (`DESIGN.md` §12.7) está abierto, porque sus píldoras ocupan
    ese sitio.
  - **Aspecto:** circular de 44 px, fondo `surface-container-lowest`, sombra de
    flotante y flecha hacia arriba en `primary`. Es más discreto que el de alta
    a propósito, para no competir con la acción principal.
  - **Qué hace:** sube al **inicio de la página**, con los indicadores a la
    vista. El desplazamiento es suave, salvo si la persona ha pedido reducir el
    movimiento.
  - **Accesibilidad:** es un `<button>` con `aria-label` «Volver arriba».
- **DP-65 · Renombrado visual de los niveles de categoría** (CA-V3-15).
  - En **toda la interfaz** (formulario, detalle y filtros de movimientos, y
    «Mis categorías» con su formulario y sus modales), los niveles se llaman:

    | Nivel | Etiqueta |
    |---|---|
    | 1 | **Grupo** |
    | 2 | **Categoría** |
    | 3 | **Subcategoría** |

  - Cambian solo los textos visibles. El API, la base, el código y los
    documentos técnicos siguen hablando de «categoría» y de «nivel N».
  - «Categoría» sigue siendo además la palabra genérica: «Mis categorías»,
    «Nueva categoría», «Crear categoría personalizada».
  - El texto exacto de cada sitio se fija al redactar `spec.md`, con la tabla
    de correspondencia como regla.
- **DP-66 · La madre se elige con dos selectores encadenados** (CA-V3-16,
  CA-V3-17).
  - **Dónde:** en el formulario de «Nueva categoría» y en el modal «Mover».
  - **Primer selector, «Grupo padre»:** opcional, solo con categorías de
    nivel 1, del sistema o propias.
  - **Segundo selector, «Categoría padre»:** opcional. **Aparece** al elegir
    grupo y solo ofrece las de nivel 2 de ese grupo. Es una excepción expresa a
    la regla de `DESIGN.md` §8 de no ocultar los controles deshabilitados.
  - Cambiar o quitar el grupo vacía el segundo selector.
  - **Resultado según lo elegido:**
    - Sin grupo: la nueva es un grupo, de nivel 1, y pide icono.
    - Solo grupo: es una categoría, de nivel 2.
    - Grupo y categoría: es una subcategoría, de nivel 3.
  - Las reglas de qué madres se ofrecen (RF-156: activas, del tipo elegido y
    sin superar el nivel 3) y la de RN-019 al mover no cambian.
- **DP-67 · Cabecera de «Nueva categoría».** Igual que la de «Mis categorías»:
  fija, fondo `surface` translúcido con desenfoque, sombra suave y título
  centrado.
- **DP-68 · Árbol plegable en «Mis categorías»** (CA-V3-18, CA-V3-19).
  - **Plegado:**
    - Al entrar solo se ven las filas superiores de cada rama propia, y nada
      se recuerda de visitas anteriores.
    - Una fila con hijas lleva un botón chevron de 44 px entre el nombre y el
      menú ⋮: hacia abajo si está plegada, hacia arriba si está desplegada,
      con `aria-expanded`.
    - Despliega solo sus hijas directas; una hija con hijas tiene su propio
      chevron.
  - **Excepción:** al volver tras crear o mover una categoría, se despliegan
    sus antepasados para que quede a la vista.
  - **Ruta:** toda fila de nivel 2 o 3 lleva encima la cadena completa de sus
    superiores, sean del sistema o propios, en `body-sm` y `tertiary`. Por
    ejemplo, «Subs. Developer › IAs» sobre «open ai».
  - **Icono:** todas las filas muestran el icono del nivel 1 de su rama, sea
    del sistema o propio. Resuelve la contradicción de `DESIGN.md` §12.11, que
    pedía ese icono en cada fila y a la vez dejaba sin icono a las hijas de una
    propia.
  - **Sin sangrado:** todas las filas quedan alineadas, sin desplazamiento
    según el nivel.
- **DP-69 · Una sola × en el buscador.** Se oculta con CSS la × que Chrome y
  Edge añaden a los campos `type="search"` y se conserva la de la aplicación.
  El campo sigue siendo `type="search"`, que da la tecla «Buscar» del teclado
  móvil.
- **DP-71 · Recuperar la categoría al volver al tipo original.** Detectado por
  la responsable el 2026-11-09, al probar la aplicación junto a la observación
  de CE-001 (T223). Hoy, en la edición, cada cambio de tipo descarta la
  categoría (RF-098), también al volver al tipo con el que estaba guardado el
  movimiento, y la persona tiene que elegirla de nuevo.
  - **Decisión:** al pasar al otro tipo la categoría se sigue descartando,
    pero si, sin guardar, se vuelve al tipo guardado, se recupera la categoría
    **que tenía guardada el movimiento**, no la última elegida antes del
    cambio.
  - Si esa categoría está desactivada, se recupera igual y se aplica RF-099.
  - Sin cambios en el API ni en la base: es estado del formulario.
  - **Alcance:** entra en la V3 como corrección de la sesión de menores
    (M-15 del registro), en el commit de la tarea que implementó RF-098 en la
    V2 (T178), con sus pruebas. No genera tarea nueva.

---

## 3. Requisitos y documentos de la V2 afectados

| Elemento | Qué cambia | Decisión |
|---|---|---|
| RF-060, `DESIGN.md` §12.9 | El menú añade Editar, en primer lugar | DP-63 |
| RF-090, RF-091 | La edición tiene ruta propia y se abre también desde la lista | DP-63 |
| `DESIGN.md` §8 (botón flotante), §12.7 | Segundo botón flotante en el panel | DP-64 |
| RF-063, RF-071, RF-155, `DESIGN.md` §8 (selectores en cascada), §12.11 | Etiquetas de nivel | DP-65 |
| RF-155, RF-156, RF-161, `DESIGN.md` §8 (deshabilitado visible), §12.11 | Madre en dos selectores, también al mover | DP-66 |
| `DESIGN.md` §12.11 | Cabecera del formulario de alta | DP-67 |
| RF-151, `DESIGN.md` §12.11 | Árbol plegable, ruta, icono y sin sangrado | DP-68 |
| RF-098, `DESIGN.md` §12.8 | Al volver al tipo guardado se recupera la categoría guardada | DP-71 |
| CE-001 | Se acredita con observación humana | DP-58 |
| RF-069, S-07 | Sin `role="feed"` | DP-59 |
| `plan.md` §11 y §13, `research.md` N-01 | URL de la API, composición local y poda | DP-55, DP-56, DP-57 |
| `CONVENTIONS.md` o `plan.md` (configuración) | Configuración inyectable en la API | DP-61 |

---

## 4. Siguiente paso

Volcar estas decisiones en el orden de las versiones anteriores:

```
constitution.md (revisar)  →  spec.md  →  research.md  →  data-model.md
  →  contracts/openapi.yaml  →  plan.md  →  tasks.md
```

`DESIGN.md` se actualiza después de `spec.md` y antes de `tasks.md`.
`data-model.md` y `openapi.yaml` deberían quedar sin cambios: ninguna decisión
toca la base de datos, y con DP-55 las rutas del API no cambian, solo cómo las
llama el frontend.
