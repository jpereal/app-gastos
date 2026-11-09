# Plan técnico — App de Control de Gastos, V3

**Feature:** `003-gastos-v3`
**Versión:** 3.0.0
**Fecha:** 2026-11-05
**Estado:** borrador, pendiente de revisión por la responsable del proyecto
**Base:** `specs/002-gastos-V2/plan.md` v2.0.1
**Documentos de referencia:** `spec.md` v3.0.0, `research.md` v3.0.0 y
`decisiones-previas.md` (DP-52 a DP-70) de esta carpeta

> **Documento de cambios** (DP-70). Recoge solo lo que la V3 cambia en cómo se
> construye el sistema. **Todo lo que aquí no aparece sigue como en el
> `plan.md` de la V2**: stack, estructura del repositorio, arquitectura,
> módulos del backend, persistencia, sesión, contrato, estado del frontend y
> estrategia general de pruebas. Donde este documento dice algo, manda sobre la
> V2.
>
> `data-model.md` y `contracts/openapi.yaml` no tienen versión V3, porque la V3
> no cambia el esquema ni el contrato. Siguen vigentes los de la V2: `data-model.md`
> v2.0.3 y `openapi.yaml` v2.0.1.

---

## 1. Contexto técnico

Sin cambios de stack ni de versiones. **La V3 no añade dependencias.** Todo lo
que necesita ya está en el repositorio o en las imágenes base:

- El proxy de desarrollo lo da el servidor de `ng serve`.
- Las plantillas con variables las da la imagen `nginx-unprivileged`.
- Los proyectos de pruebas los da Vitest 4.
- La configuración inyectable se resuelve con un proveedor propio de Nest.

Si al implementar algo pareciera exigir una dependencia, se para y se propone
(`AGENTS.md`).

**Entorno.** Se desarrolla y se comprueba en local, contra el PostgreSQL de
`docker-compose.yml` (DP-53). No se toca Neon.

---

## 2. Mapa de cambios sobre el código de la V2

Dónde va cada cambio. Las rutas son las actuales del repositorio.

### 2.1 Infraestructura y deuda técnica

| Punto | Ficheros | Decisión |
|---|---|---|
| Prueba del esquema aislada | `apps/api/vitest.config.ts`, `apps/api/package.json` (script `test`), `apps/api/test/esquema.spec.ts` (solo si la medición justifica ajustar el límite) | D-32 |
| EM-019 | Borrar `apps/web/vitest.config.ts` | DP-62 |
| EM-006 | `apps/api/src/config/` (módulo y token nuevos), `app.module.ts`, `main.ts`, `auth/cookies.ts`, `auth/token.service.ts`, `auth/refresh.service.ts`, `catalogos/cache.ts` y quien llama a sus funciones | D-33 |
| Ruta relativa de la API | `apps/web/src/app/core/auth/auth.service.ts` (`API_BASE_URL`), `apps/web/proxy.conf.json` (nuevo), `apps/web/angular.json` (`serve.options.proxyConfig`), `apps/web/nginx.conf` → plantilla, `apps/web/Dockerfile` | D-29 |
| Composición completa local | Fichero nuevo en la raíz (§5) | D-30 |
| Comprobación de la imagen podada | Script nuevo (§5) | D-31 |
| Sin `role="feed"` | `apps/web/src/app/features/movimientos/lista/lista.component.ts` | D-34 |

### 2.2 Movimientos

| Punto | Ficheros | Decisión |
|---|---|---|
| Editar en el menú ⋮ | `features/movimientos/lista/lista.component.ts` (opción nueva, primera) | DP-63, RF-060 |
| Ruta de edición | `app.routes.ts` (ruta `movimientos/:codPublico/editar`), `features/movimientos/formulario/formulario.component.ts` (modo inicial, botón «Editar» del detalle, destino de «Cancelar») | D-35, RF-180, RF-181 |
| Volver arriba | `features/movimientos/dashboard/dashboard.component.ts` (botón en el `aside` del botón de alta), `features/movimientos/lista/lista.component.ts` (avisa de si la barra de búsqueda y filtros está a la vista) | DP-64, RF-177, RF-178 |
| Una sola × en el buscador | `features/movimientos/lista/buscador.component.html` o `styles.css` | DP-69, RF-179 |

### 2.3 Categorías

| Punto | Ficheros | Decisión |
|---|---|---|
| Denominaciones de los niveles | Constante nueva en `shared/`; textos de `movimientos/categoria-selector`, `movimientos/filtros`, `categorias/categorias.component.html`, `categorias/formulario/*` y `categorias/modales/*` | D-36, RN-023, RF-182 |
| Madre en dos pasos | Componente nuevo en `features/categorias/`, usado por `formulario/categoria-formulario.component.*` y `modales/categoria-mover-modal.component.*` | DP-66, RF-187 |
| Cabecera de «Nueva categoría» | `features/categorias/formulario/categoria-formulario.component.html` | DP-67 |
| Árbol plegable, ruta e icono | `features/categorias/categorias.component.ts` y `.html` | DP-68, RF-183 a RF-186 |
| Despliegue tras crear o mover | `categorias/formulario/categoria-formulario.component.ts` (estado de navegación al volver), `categorias/categorias.component.ts` | RF-184 |

**El backend de categorías no cambia.** El alta y el movimiento siguen
recibiendo un único `codPadre`. Los dos pasos son solo la forma de elegirlo en
la interfaz.

---

## 3. Backend

### 3.1 Configuración inyectable (D-33)

- **`config/`** añade un módulo global que provee la `ConfiguracionEntorno`
  validada con un token de inyección propio. `main.ts` sigue llamando a
  `validarEntorno()` antes de crear Nest y entrega ese mismo objeto al módulo.
  No se valida dos veces.
- **`TokenService` y `RefreshService`** reciben la configuración por
  constructor.
- **`cookies.ts` y `cache.ts`** siguen siendo funciones. Reciben los valores
  que necesitan como parámetro desde el controlador o el servicio que las usa.
- **Las duraciones** (`JWT_ACCESS_TTL`, `JWT_REFRESH_TTL`) se convierten a
  milisegundos en un solo sitio, con `parsearDuracionMs`, y se reutilizan.
- **Las pruebas** que hoy manipulan `process.env` para estos servicios pasan a
  construirlos con una configuración de prueba.

### 3.2 Sin cambios en el contrato

Ninguna ruta, campo ni código de error cambia. La V3 no toca
`packages/shared` salvo que la configuración inyectable lo pidiera, y no lo
pide: `ConfiguracionEntorno` es interna de la API.

---

## 4. Frontend

### 4.1 Ruta de edición (D-35)

- **`/movimientos/:codPublico/editar`** carga `FormularioComponent`, que lee la
  ruta y entra directamente en modo edición tras cargar el movimiento. Con un
  movimiento inexistente o ajeno responde igual que el detalle (RF-097).
- **El botón «Editar» del detalle** navega a esa ruta con el estado
  `{ origen: 'detalle' }`, en lugar de cambiar el modo en memoria.
- **La opción «Editar» de la lista** navega con `{ origen: 'lista' }`.
- **«Guardar cambios»** vuelve siempre a `/movimientos`, como ya hace (RF-181).
- **«Cancelar»** vuelve a `/movimientos/:codPublico` si el origen es
  `detalle`, y a `/movimientos` en cualquier otro caso: origen `lista`,
  dirección abierta directamente o página recargada.
- El guardado sin cambios (RF-093) y el cambio de tipo (RF-098) no cambian.

### 4.2 Volver arriba (DP-64)

- `ListaComponent` observa con `IntersectionObserver` el bloque de título,
  búsqueda, filtros y chips de tipo, y expone si está a la vista con una señal
  de salida.
- `DashboardComponent` muestra el botón cuando ese bloque no está a la vista
  **y** el menú de alta está cerrado.
- Al pulsarlo se llama a `window.scrollTo` hacia el inicio. El desplazamiento
  es suave, salvo si `prefers-reduced-motion: reduce`.
- No toca el store: la lista, los bloques cargados, la búsqueda y los filtros
  se conservan (RF-178).

### 4.3 Buscador (DP-69)

Se oculta la × nativa con
`input[type="search"]::-webkit-search-cancel-button { appearance: none; }`, y
equivalentes si hiciera falta. El campo sigue siendo `type="search"`. Firefox no
dibuja la × nativa, así que no requiere nada.

### 4.4 Denominaciones de los niveles (D-36)

- Una constante en `shared/` con el nombre de cada nivel, en singular y en las
  formas que hagan falta (por ejemplo, para «Todos los grupos»).
- Se sustituyen los textos actuales:
  - «Categoría / Subcategoría / Detalle» de los selectores en cascada y de los
    filtros.
  - «Categoría madre», «categoría principal», «subcategoría» y
    «sub-subcategoría» de «Mis categorías».
  - Los avisos que nombran un nivel.
- El texto exacto de cada sitio se fija en `DESIGN.md` §13 antes de las tareas.
- Las pruebas que buscan los textos antiguos se actualizan en la misma tarea.

### 4.5 Madre en dos pasos (DP-66)

- **Un componente propio** con dos selectores, «Grupo padre» y «Categoría
  padre», que emite un único `codPadre` (o `null`). El segundo selector **no
  se renderiza** hasta elegir grupo, por la excepción de DP-66 a `DESIGN.md`
  §8. Cambiar o quitar el grupo lo vacía.
- **Qué ofrece:** se apoya en los datos que ya usan el formulario
  (`madresDisponibles`) y el modal «Mover». No hay consultas nuevas al API.
- **Dónde se usa:**
  - En el formulario de alta, sustituye al `<select>` actual. El nivel
    resultante decide si se pide icono y cuántos niveles de subcategorías
    caben (RF-157).
  - En el modal «Mover», sustituye al selector de destino. Conserva la petición
    de icono si la categoría pasa a nivel 1 (RF-161) y las reglas de RN-019.

### 4.6 «Mis categorías» (DP-67, DP-68)

- **Cabecera del formulario:** se sustituye por la misma estructura que la de
  `categorias.component.html` (fija, `bg-surface/80`, desenfoque, sombra y
  título centrado). El contenido de la página se desplaza para no quedar
  debajo.
- **Árbol:**
  - Las filas se siguen calculando en `categorias.component.ts`, pero sin
    `nivelSangria`.
  - Cada fila lleva su ruta completa: `obtenerRutaCategoria` de su madre, sea
    del sistema o propia.
  - Lleva también el icono del nivel 1 de su rama.
  - Indica además si tiene hijas.
  - Una señal del componente guarda el conjunto de categorías desplegadas.
    Vive y muere con el componente, así que no se recuerda entre visitas
    (RF-183).
  - Solo se pintan las filas cuyos superiores propios están todos
    desplegados.
- **Tras crear:**
  - El formulario vuelve a `/categorias` con el código de la raíz creada en el
    estado de la navegación. La respuesta del alta ya devuelve las categorías
    creadas.
  - Al recibirlo, el componente despliega sus superiores propios (RF-184).
- **Tras mover:** el modal está en la misma pantalla, así que basta con
  desplegar los superiores de la categoría movida al cerrarlo con éxito.

---

## 5. Empaquetado y comprobación local

| Pieza | Qué es | Decisión |
|---|---|---|
| `apps/web/nginx.conf` → `apps/web/nginx.conf.template` | Añade `location /api/ { proxy_pass ${API_UPSTREAM}; … }` con las cabeceras `Host`, `X-Forwarded-For` y `X-Forwarded-Proto`. El `Dockerfile` lo copia a `/etc/nginx/templates/default.conf.template` | D-29 |
| `apps/web/proxy.conf.json` | `/api` → `http://localhost:3000`. Sin `xfwd`: en desarrollo todo es `127.0.0.1` y la IP original no aporta nada (ver §6) | D-29 |
| `docker-compose.completo.yml`, en la raíz | Servicios `db` (mismo servicio y volumen que `docker-compose.yml`), `api` y `web`. Solo se publica el puerto de la web | D-30 |
| `scripts/comprobar-imagen-api.sh`, en la raíz | Construye la imagen de la API y comprueba que no resuelve `prisma`, `typescript` ni `@prisma/engines`, que sí resuelve `@prisma/client`, y que con la composición completa levantada la API responde `200` en `/api/health` | D-31 |

**El renombrado del fichero de nginx** va en un commit propio con `git mv`, sin
cambios de contenido, y la adaptación en el siguiente (`AGENTS.md`).

**Uso.** Con la base de desarrollo ya migrada y sembrada:

```bash
docker compose -f docker-compose.completo.yml up --build
```

La aplicación queda en `http://localhost:8080`, con la API detrás del proxy.

---

## 6. Configuración y secretos

| Variable | Dónde | Valor |
|---|---|---|
| `API_UPSTREAM` | Solo en `docker-compose.completo.yml`, servicio `web` | `http://api:3000` |
| `TRUST_PROXY` | Solo en `docker-compose.completo.yml`, servicio `api`, junto con la cabecera `X-Forwarded-For` que añade nginx. El `.env` de desarrollo sigue en `0` | `1` |
| `DATABASE_URL`, `DATABASE_URL_UNPOOLED` | En la composición se fijan con el host `db`, a partir de `POSTGRES_*` del `.env` | — |
| `CORS_ORIGIN` | Se mantiene obligatoria (revisión de D-10). En la composición vale el origen de la web | `http://localhost:8080` |

**Por qué `TRUST_PROXY` solo en la composición.** Para que el límite de
intentos de RN-002 cuente por persona detrás de un proxy hacen falta dos
mitades a la vez: el proxy escribe la IP original en `X-Forwarded-For` y la API
la lee (`TRUST_PROXY=1`). En desarrollo, navegador, `ng serve` y API son todos
`127.0.0.1`, así que ninguna de las dos aporta nada y no se configuran. En la
composición completa se configuran las dos, para dejar montado y probado el
camino que el despliegue hará obligatorio. `TRUST_PROXY` nunca debe valer más
que el número real de proxies delante: si la API confía en la cabecera sin
proxy, cualquiera puede falsearla para saltarse el límite.

El `README.md` se actualiza con la composición completa. `.env.example` no
cambia. Sigue habiendo un único `.env`, en la raíz.

---

## 7. Pruebas

- **API:** dos proyectos de Vitest en `apps/api/vitest.config.ts`. El
  principal agrupa todos los ficheros menos `esquema.spec.ts` y se ejecuta en
  paralelo, como hoy. El segundo contiene solo `esquema.spec.ts` y se ejecuta
  después, sin otros ficheros a la vez (D-32). `pnpm --filter api test` lanza
  los dos y el total de pruebas no baja.
- **Configuración inyectable:** las pruebas de `env.spec.ts`, cookies, token,
  refresco y sesión no bajan en número (DP-61).
- **Web:** al borrar `vitest.config.ts`, `pnpm --filter web test` ejecuta el
  mismo número de pruebas (DP-62). Cada mejora añade sus pruebas de
  componente:
  - menú con Editar primero y navegación con su origen;
  - ruta de edición, que entra en edición, y destino de «Cancelar» según el
    origen;
  - el botón de volver arriba aparece y desaparece y no toca el store;
  - las denominaciones de RN-023 en selectores, filtros y «Mis categorías»;
  - los dos selectores de madre;
  - plegado, despliegue tras crear o mover, ruta e icono.
- **Sin pruebas nuevas en la API** salvo las de la configuración: el contrato
  no cambia.
- **Imagen y proxy:** `scripts/comprobar-imagen-api.sh` y un recorrido manual
  por la composición completa (inicio de sesión, alta y refresco de sesión
  pasando por el proxy). No entran en `pnpm test` (D-31).

---

## 8. Verificación contra la constitución (post-implementación)

Revisión de T224 realizada el **2026-11-09** al término de la fase 19 de la V3.
Se evalúan los nueve principios de `specs/constitution.md` con las evidencias
reales obtenidas tras la implementación. Se distinguen las evidencias del
código, las suites de pruebas automatizadas y las comprobaciones en navegador
real frente a los límites conocidos (como la emulación en la observación de
usabilidad). Los recuentos corresponden a casos reales ejecutados en los
ficheros citados.

| Principio | Estado | Evidencias comprobadas |
|---|---|---|
| **I** · Aislamiento por usuario | Verificado | La nueva ruta de edición `/movimientos/:codPublico/editar` (RF-179, T204) reutiliza el `codPublico` (UUID v4) y la comprobación de pertenencia al usuario del token verificado por `SesionGuard` (`@Sujeto()`). `apps/web/src/app/features/movimientos/formulario/formulario.component.spec.ts` (68 casos) comprueba que ante un movimiento ajeno o inexistente el formulario responde con `404`, muestra la notificación de error y redirige a la lista sin exponer datos. En la API, `apps/api/test/aislamiento.spec.ts` mantiene **30 casos** que verifican el aislamiento entre usuarios en autenticación, movimientos, categorías y resúmenes; ninguna consulta de la API acepta un identificador de usuario procedente del cliente. |
| **II** · Secretos fuera del repositorio | Comprobaciones conformes | `git check-ignore .env` confirma que `.env` está ignorado; `git log --all --format=oneline -- .env` devuelve cero commits. `.env.example` contiene únicamente variables de ejemplo con marcadores ficticios. La composición completa `docker-compose.completo.yml` (T201) toma las variables desde el único `.env` de la raíz sin duplicar secretos en el repositorio. `ConfigModule` y `ConfiguracionEntorno` (`apps/api/src/config/`, T195, D-33, DP-61) centralizan la lectura y validación obligatoria de variables en el arranque y se inyectan como proveedor de Nest; lo vigilan `config.module.spec.ts` (3 casos) y `env.spec.ts` (**37 casos**). |
| **III** · Exactitud en los importes | Verificado | La V3 no altera el esquema de base de datos ni la aritmética de importes. `f_movimiento.value_movimiento` se mantiene como `numeric(12,2)` y Prisma `Decimal`. Todo acumulado, balance y total se calcula en PostgreSQL mediante `SUM`, `FILTER` y `COALESCE` en `ResumenRepository.obtenerAcumulados`. El frontend no realiza ninguna operación aritmética sobre importes; `ImportePipe` (`apps/web/src/app/shared/importe.pipe.ts`, **13 casos**) da formato y añade el signo sobre cadenas. `apps/api/test/importes.spec.ts` mantiene sus **7 casos** verificando importes, balance y signos. |
| **IV** · Errores sin filtración | Verificado | Centralizado en `ErrorFilter` (`apps/api/src/common/error.filter.ts`), que emite `{ codigo, mensaje, idCorrelacion }` con identificadores hexadecimales de 8 caracteres generados con `randomBytes(4)`. Oculta las causas internas de errores `5xx` en cliente, registra la traza en servidor y transforma `403` en `404`. Comprobado por `error.filter.spec.ts` (**14 casos**) e `identificador.spec.ts` (**17 casos**). |
| **V** · Contrato compartido | Verificado | El contrato `contracts/openapi.yaml` se mantiene intacto en la versión **2.0.1** (S-08). Los tipos de dominio (`Movimiento`, `ListaMovimientos`, `Resumen`, `CategoriaPropia`, etc.) se importan desde `packages/shared/src/` tanto en API como en frontend, sin duplicación de definiciones ni dependencias de runtime. Las denominaciones de jerarquía de categorías introducidas en la V3 («Grupo», «Categoría», «Subcategoría», RN-023) son estrictamente de presentación en el frontend (`apps/web/src/app/shared/niveles.ts`, D-36, **3 casos** en `niveles.spec.ts`) y no cruzan la frontera del API ni alteran el contrato. |
| **VI** · Mobile-first | Medido en navegador real y componentes | Medición en navegador real Chromium/Edge mediante CDP en T220 (`tasks.md`) a **360×800 y 1280×800** px: se verificaron las novedades de la V3 (menú contextual con «Editar», ruta `/movimientos/:codPublico/editar`, botón flotante «Volver arriba», selectores independientes de madre e interfaz del árbol plegable de categorías), constatando que todos los objetivos táctiles superan los **44×44** px y ningún viewport presenta desbordamiento horizontal (`scrollWidth === clientWidth`). `responsive.spec.ts` contiene **32 casos de componentes**. El criterio de usabilidad CE-001 fue observado con participante humano en T223, completando el registro y alta de movimiento en 82 s (< 120 s) sin asistencia externa (con reserva por emulación móvil). |
| **VII** · Migraciones versionadas | Verificado | La V3 introduce **cero migraciones** (S-08). El historial de base de datos mantiene las 21 migraciones versionadas intactas. La prueba de reconstrucción de base de datos y esquema (`apps/api/test/esquema.spec.ts`, **31 casos**) se aisló en un proyecto Vitest secuencial independiente (D-32, T192), resolviendo la intermitencia por concurrencia y garantizando que la suite se ejecute de forma determinista. |
| **VIII** · La especificación precede al código | Verificado sin excepciones | Cada cambio de la V3 cuenta con su decisión previa documentada (DP-52 a DP-71), su requisito funcional en `spec.md` (RF-177 a RF-187, RN-023; RF-098 actualizado en DP-71) y su tarea en `tasks.md` (T192 a T225). No se ha implementado código ni funcionalidad sin requisito. Los hallazgos menores detectados durante las revisiones (M-01 a M-15) están catalogados en `menores-V3.md` para su tratamiento en la sesión 7. |
| **IX** · Alcance fuera de versión registrado | Comprobado | Las exclusiones y funcionalidades futuras se conservan en `specs/004-gastos-V4/pendientes-futuras-versiones.md`. La V3 cierra formalmente 6 deudas técnicas del inventario (URL de API relativa `/api`, poda de la imagen Docker de la API, estructura ARIA en lista, proyecto Vitest aislado para la prueba de esquema, configuración inyectable EM-006 y limpieza de `vitest.config.ts` EM-019). La observación de CE-001 se mantiene en el inventario con su estado actualizado. |

**Conclusión:** los nueve principios de la constitución se cumplen tras la
implementación de la V3. En la autocomprobación final, `pnpm lint`, `pnpm --filter api typecheck`
y `pnpm --filter web typecheck` terminan con cero advertencias y cero errores;
la suite de pruebas de la API ejecuta **559 pruebas** en 52 ficheros (todas pasan),
y la suite de la web ejecuta **479 pruebas** en 37 ficheros (todas pasan). La
observación de CE-001 (T223) se completó en 82 s cumpliendo el criterio,
manteniendo la reserva explícita sobre el entorno de emulación móvil para ser
revalidada en un dispositivo físico antes de la primera versión publicada.

---

## 9. Deuda técnica

**Se cierra en la V3**, y al cerrarla sale de
`pendientes-futuras-versiones.md`:

- URL de la API fijada en el frontend (D-29).
- Poda de la imagen de la API (D-31).
- Estructura ARIA de la lista agrupada por día (D-34).
- Prueba intermitente del esquema (D-32).
- EM-006 (D-33).
- EM-019 (DP-62).

**Sigue abierta**, sin cambios: Angular 21 fuera de soporte activo, sondas en
el orquestador, reset de Neon, principio de conservación de datos en las
migraciones, EM-024, Kubernetes, limpieza de `refresh_token` y BU-001.

**Nueva:** CORS configurado aunque el proxy lo hace innecesario. Se revisa al
desplegar (`research.md` de la V3, revisión de D-10).

---

## 10. Fases propuestas para `tasks.md`

Continúan la numeración de la V2 (DP-54).

| Fase | Contenido | Por qué en este orden |
|---|---|---|
| **15** · Fiabilidad de la base | Prueba del esquema aislada (D-32), EM-019, EM-006 | DP-60 pide resolver primero la prueba intermitente. EM-006 conviene antes de tocar la configuración del proxy |
| **16** · Infraestructura local | Ruta relativa y proxy (D-29), composición completa (D-30), comprobación de la imagen (D-31) | D-31 se comprueba con la composición de D-30 |
| **17** · Movimientos | Ruta de edición y Editar en el menú, volver arriba, una sola ×, sin `role="feed"` | Independiente de categorías |
| **18** · Categorías | Denominaciones (primero, porque las usan los demás), madre en dos pasos, cabecera, árbol plegable | Los selectores y el árbol nacen ya con las denominaciones nuevas |
| **19** · Cierre | Observación de CE-001 con su guion y plantilla, CE-005 a 360 y 1280 px, verificación contra la constitución, retirada de lo cerrado en `pendientes-futuras-versiones.md` | Al final, sobre la aplicación terminada |

Las fases 17 y 18 son independientes entre sí y podrían ir en cualquier orden.
Se proponen así para que la de categorías, la más larga, cierre la
construcción.

---

## 11. Qué no está en este documento

- Los textos y estilos exactos: `DESIGN.md` §13, que se escribe antes de
  `tasks.md`.
- El detalle de cada tarea y su criterio de terminación: `tasks.md`.
- Lo que no cambia: el `plan.md` de la V2.
