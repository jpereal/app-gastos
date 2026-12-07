# Tareas — App de Control de Gastos, V6

**Feature:** `006-gastos-V6`
**Versión:** 6.0.0
**Fecha:** 2026-12-06
**Estado:** aprobado por la responsable del proyecto el 2026-12-06
**Documentos de referencia:** `spec.md` v6.0.0, `research.md` v6.0.0,
`plan.md` v6.0.0, `contracts/openapi.yaml` v6.0.0 y `decisiones-previas.md` de
esta carpeta; `specs/005-gastos-V5/data-model.md` v5.0.0; `DESIGN.md` 3.3.0;
`specs/constitution.md` 1.4.0. Para lo que la V6 no cambia, los documentos de
la V5, la V4, la V3 y la V2 (DP-70, DP-131).

---

## Cómo leer este documento

Cada tarea tiene la forma de las versiones anteriores:

```
- [ ] **T312** [P] · Título de la tarea
  `ruta/al/fichero.ts` · Req: RF-XXX · Dep: T000
  ✓ Criterio comprobable de que está terminada
```

- **[P]** señala que la tarea no depende de la inmediatamente anterior y puede
  abordarse en paralelo o en otro orden dentro de su fase.
- **Req** es el requisito de `spec.md` que satisface. Una tarea sin requisito es
  infraestructura, y cita entre paréntesis la decisión que la justifica
  (Principio VIII).
- **Dep** son las tareas que deben estar terminadas antes. Las de la V1 a la V5
  (T001–T311) se dan por terminadas.
- **✓** es el criterio de terminación.

**La numeración continúa la de la V5** (DP-118): tareas desde T312 y fases desde
la 34.

| Fase | Al terminarla tienes | Tareas |
|---|---|---|
| 34 · Base | Tipos, escritor de celdas, `formatearImporte` única y fecha más antigua | T312–T315 |
| 35 · API de desglose y exportación | Desglose y las dos exportaciones, aisladas por persona | T316–T319 |
| 36 · Periodo y teclado en la web | Periodo personalizable y chips con flechas en los formularios | T320–T323 |
| 37 · Tablón y exportación en la web | Tablón de detalle y las dos exportaciones desde la interfaz | T324–T327 |
| 38 · Preparación del despliegue | Servicio `db` único, migrador con su procedimiento y las dos bases de Neon listas | T328–T331 |
| 39 · Cierre | V6 verificada | T332–T337 |

**26 tareas.** Ninguna está bloqueada por documentación: el diseño, los textos,
el contrato y las decisiones técnicas están cerrados. **T330 y T331 necesitan,
cada una, la confirmación expresa de la responsable** antes de vaciar su base.

**Entorno.** Se desarrolla y se prueba contra el PostgreSQL local de
`docker-compose.yml`. **La V6 no tiene migraciones.** Neon solo se toca en T330
y T331, con las cadenas de conexión en variables de la terminal, nunca en el
`.env` (D-54). Las pruebas automáticas no se lanzan nunca contra Neon (DP-126).

**Dependencias:** solo `write-excel-file` 4.1.4, ya aprobada, en T313.
Cualquier otra, se para y se propone (`AGENTS.md`). Las pruebas leen los
ficheros Excel con `node:zlib`, sin biblioteca (`plan.md` §7).

**Contrato y tipos:** `contracts/openapi.yaml` de esta carpeta es el contrato.
Todo tipo que cruza la frontera va en `packages/shared` (Principio V).

**Importes:** la única conversión de un importe a número fuera del componente
de gráficos es `celdaImporte`, al escribir una celda de Excel (constitución
1.4.0, Principio III). Ninguna otra.

**Diseño:** cada tarea de pantalla sigue `DESIGN.md` 3.3.0, con los tokens por
nombre y sin valores arbitrarios. Se comprueba a 360, 1024 y 1280 px
(Principio VI), con teclado y con movimiento reducido. Al cerrar cada fase de
frontend, el revisor pasa la auditoría de web-design-guidelines (DP-92).

---

## Fase 34 · Base

- [ ] **T312** · Tipos compartidos de la V6
  `packages/shared/src/` · Req: RF-223, RF-226, RN-031 · Dep: —
  ✓ `analisis.ts` con `LineaDesglose` y `DesglosePorCategoria`; `movimiento.ts` con `FechaMasAntigua` y los parámetros de la exportación, que reutilizan el tipo de filtros de la lista; mismos nombres y formas que `contracts/openapi.yaml` 6.0.0; importes y porcentajes como cadena; `pnpm --filter api typecheck` y `pnpm --filter web typecheck` pasan

- [ ] **T313** [P] · Dependencia de Excel y escritor de celdas
  `apps/api/package.json`, `apps/api/src/exportacion/` · Req: RF-230 (D-49, D-50) · Dep: —
  ✓ `write-excel-file` 4.1.4 instalado con versión exacta y `pnpm`; `celdaImporte(cadena)` es la **única** función de la API que convierte un importe a número, con formato `#,##0.00`; `celdaFecha('YYYY-MM-DD')` da el número de serie de Excel **sin `Date`**, con año, mes y día como enteros, y formato `dd/mm/yyyy`; `celdaTexto` siempre con tipo `String`; utilidad de prueba `leer-xlsx.ts` con `node:zlib`; pruebas de la serie con días sueltos, fin de mes, 29 de febrero, 1 de marzo de un año no bisiesto y cambio de año, escritos a mano; un importe de 15 cifras significativas y uno negativo se leen del fichero exactamente igual que la cadena; un texto que empieza por `=` se lee como texto, no como fórmula

- [ ] **T314** [P] · Una sola `formatearImporte`, sin `number`
  `apps/api/src/common/importes.ts`, `apps/api/src/movimientos/resumen.repository.ts`, `apps/api/src/analisis/analisis.repository.ts` · Req: — (DP-130, Principio III) · Dep: —
  ✓ La función vive en `common/importes.ts` y no admite `number` en su tipo; la usan el resumen y el análisis, sin copias; los tipos de las filas de `resumen.repository.ts` no admiten `number`; la prueba con `@ts-expect-error` pasa a la función compartida; las suites de resumen y análisis pasan sin cambios en sus resultados

- [ ] **T315** [P] · Fecha del movimiento más antiguo
  `apps/api/src/movimientos/` · Req: RF-226, RN-031 · Dep: T312
  ✓ `GET /movimientos/fecha-mas-antigua` según el contrato, declarado antes de `:codPublico`; devuelve la menor fecha de los dos tipos como `YYYY-MM-DD`, o `null` sin movimientos; pruebas con una persona sin movimientos, con varios de los dos tipos y con dos personas, donde cada una ve solo la suya

---

## Fase 35 · API de desglose y exportación

- [ ] **T316** · Desglose por Grupo, Categoría y Subcategoría
  `apps/api/src/analisis/` · Req: RF-223, RF-224, RN-032, CE-016 · Dep: T312, T314
  ✓ `GET /analisis/desglose` según el contrato, con una consulta parametrizada con `GROUPING SETS` sobre `v_categoria_plana` (D-51); importes, porcentajes, lo directo y el orden salen de SQL, y el servicio solo anida; `directo` solo en líneas con hijos; cuentan propias y desactivadas, y las ajenas no; más de 731 días o `desde` posterior a `hasta` → `400`; pruebas de empate, línea con todo directo (sin hijos y `directo` `null`), línea con hijos y directo, grupo propio y desactivado, persona sin movimientos; **CE-016**: en las tres temporalidades por defecto y en un periodo elegido, el total coincide al céntimo con el de `/analisis/grupos` y, en cada línea, `hijos` y `directo` suman su importe (comprobado en SQL con `NUMERIC`)

- [ ] **T317** · Exportación de la lista
  `apps/api/src/exportacion/`, `apps/api/src/movimientos/` · Req: RF-226, RF-227, RF-228, RF-230, RF-232 · Dep: T313, T315
  ✓ `GET /movimientos/exportacion` según el contrato, antes de `:codPublico`; reutiliza los fragmentos de filtro, búsqueda y orden de `lista.repository.ts`, extraídos sin cambiar la lista (sus pruebas pasan igual); `desde` y `hasta` obligatorios; sin cursor ni límite; el signo de los gastos se pone en SQL; las ocho columnas y los formatos de `DESIGN.md` §11.4; niveles sin usar, vacíos; cabeceras `Content-Disposition` y `Cache-Control: private, no-store`; sin filas → `204`; pruebas: con la misma búsqueda y filtros, la exportación tiene exactamente los movimientos de la lista y en su orden; una descripción con `=` se lee como texto; **CE-017**: cada importe del fichero coincide al céntimo con la base y la columna suma el balance

- [ ] **T318** · Exportación del desglose
  `apps/api/src/exportacion/`, `apps/api/src/analisis/` · Req: RF-229, RF-230, RF-232 · Dep: T313, T316
  ✓ `GET /analisis/desglose/exportacion` según el contrato; una fila por punto con movimientos clasificados directamente, sin subtotales; celdas de nivel sin usar vacías; importes en positivo; porcentaje con el valor de la API y formato `0.00" %"`, sin dividir; nombre `detalle-gastos_…` o `detalle-ingresos_…`; sin datos → `204`; **CE-017**: la columna de importes suma el `total` de `/analisis/desglose` al céntimo, y cada importe y porcentaje coincide con su línea

- [ ] **T319** · Aislamiento de las rutas nuevas
  `apps/api/test/aislamiento.spec.ts` · Req: RF-133, Principio I · Dep: T315, T316, T317, T318
  ✓ Con dos personas, cada una con categorías propias y movimientos: la fecha más antigua, el desglose y las dos exportaciones solo contienen datos propios; filtrar la exportación por una categoría ajena no devuelve nada (`204`) y nunca `403`; el desglose no muestra ni cuenta categorías ajenas

---

## Fase 36 · Periodo y teclado en la web

- [ ] **T320** · Ventanas de análisis con periodo elegido
  `apps/web/src/app/shared/ventanas-analisis.ts` · Req: RN-026, RN-031, RF-221, RF-222, RF-225 · Dep: T312
  ✓ Funciones puras, con el día del dispositivo y sin `toISOString()` (D-40): periodo por defecto de cada temporalidad; de un periodo elegido (`2025-T3`, `2026-01`, `2026-11-05`) a `desde`, `hasta` y `agrupar`, con el periodo en curso hasta hoy; validación de RN-031 (máximos, orden, nada futuro, nada antes del periodo del movimiento más antiguo o del primero por defecto); lista de periodos que ofrece el panel; textos del botón y del periodo completo de §11.4, en el mismo año, en años distintos y con un solo periodo; lectura y escritura de los parámetros del tablón, con los no válidos sustituidos por los de por defecto (D-52); pruebas en fin de año, 29 de febrero, cambio de trimestre, 12 meses justos y 13, 31 días justos y 32, y persona sin movimientos antiguos

- [ ] **T321** · Almacén de análisis con periodo
  `apps/web/src/app/features/movimientos/analisis.store.ts` · Req: RF-189, RF-219, RF-222, RN-026, RN-031 · Dep: T315, T320
  ✓ Guarda temporalidad y periodo; pide balance y reparto con el periodo elegido y descarta respuestas viejas (EM-031); pide la fecha más antigua y la vuelve a pedir tras un cambio en los movimientos (RF-033); acepta un estado completo desde el tablón; al cerrar sesión y al entrar en la pantalla principal sin tablón, vuelve a mensual y su periodo por defecto; las pruebas existentes del almacén se adaptan y pasan

- [ ] **T322** · Botón y panel de periodo
  `apps/web/src/app/features/movimientos/dashboard/` · Req: RF-219, RF-220, RF-221, RF-222, RF-041 · Dep: T321
  ✓ Botón y panel según `DESIGN.md` §8.25 y textos de §11.4; los chips de temporalidad salen de la cabecera; los gráficos cambian solo con «Aplicar»; cerrar de cualquier forma descarta sin preguntar; restablecer y cambiar de temporalidad proponen el periodo por defecto; errores de máximo y de orden en el campo, con el foco llevado al error; sin ningún movimiento, el botón deshabilitado y con movimientos solo fuera del periodo, activo; espacios de §8.6 en las dos vistas; comprobado a 360, 1024 y 1280 px y con teclado

- [ ] **T323** [P] · Flechas en los grupos de opciones de los formularios
  `apps/web/src/app/features/movimientos/formulario/`, `apps/web/src/app/features/recurrentes/formulario/` · Req: RF-231 · Dep: —
  ✓ La periodicidad de «Repetir», y el tipo y la periodicidad del recurrente, usan `app-chip` con `rol="radio"` dentro de su `radiogroup`; mismo aspecto y mismos `data-testid` que antes; con teclado, el tabulador se detiene una vez en cada grupo y las flechas pasan de una opción a otra y la eligen; las pruebas de los dos formularios pasan, con una nueva de teclado en cada grupo

---

## Fase 37 · Tablón y exportación en la web

- [ ] **T324** [P] · Servicio de descarga
  `apps/web/src/app/core/descargas.service.ts` · Req: RF-232 (D-50) · Dep: T312
  ✓ Pide el fichero con `HttpClient` (`responseType: 'blob'`, `observe: 'response'`), así que pasa por el interceptor de sesión; con `200`, descarga con el nombre de `Content-Disposition` y libera la URL de objeto; con `204`, devuelve «sin datos» sin descargar; con error, devuelve el error; pruebas de los tres casos y de que la URL se libera

- [ ] **T325** · Tablón de detalle
  `apps/web/src/app/features/movimientos/detalle-grupo/`, `apps/web/src/app/app.routes.ts` · Req: RF-223, RF-224, RF-225, RN-032 · Dep: T316, T321
  ✓ Ruta hija `analisis/detalle` con sus parámetros (`plan.md` §2.4); ventana según `DESIGN.md` §8.9 y §8.26, con los textos de §11.4; «Ver detalle» en «Análisis por grupo», colocado según §8.6 y oculto sin datos; abre con todo plegado; filas desplegables con `aria-expanded`, cursor, dedo y teclado; lista anidada; «Sin categoría» y «Sin subcategoría» al final de su nivel; importes y porcentajes salidos de las cadenas de la API, sin cálculos; al recargar con el tablón abierto se conservan tipo y periodo, también en el gráfico de debajo, y con parámetros no válidos, gastos y periodo por defecto sin aviso; carga y error con «Reintentar»; comprobado a 360, 1024 y 1280 px

- [ ] **T326** · Exportar desde el tablón
  `apps/web/src/app/features/movimientos/detalle-grupo/` · Req: RF-229, RF-232 · Dep: T318, T324, T325
  ✓ Botón «Exportar a Excel» del pie según §8.26; descarga con el tipo y el periodo del tablón, esté plegado o desplegado; «Exportando…» y bloqueado mientras dura; notificaciones de §11.4 con `204` y con error

- [ ] **T327** · Exportar la lista
  `apps/web/src/app/features/movimientos/exportar/`, `apps/web/src/app/features/movimientos/lista/` · Req: RF-226, RF-227, RF-232, RF-041 · Dep: T317, T324
  ✓ Botón «Exportar» en la cabecera de la lista (§8.5), deshabilitado sin ningún movimiento; ventana según §8.27 con los textos de §11.4; propone la fecha más antigua y hoy; «Hasta» sin días futuros y error de orden; muestra el tipo, el grupo, la categoría, la subcategoría y la búsqueda activos, y no el filtro de fechas; el filtro de fechas de la lista no cambia al exportar; «Preparando…» mientras dura; se cierra al descargar; con `204` o error, la notificación y la ventana abierta; el título de la lista a 360 px no se recorta; comprobado a 360, 1024 y 1280 px

---

## Fase 38 · Preparación del despliegue

- [ ] **T328** [P] · Un solo servicio `db`
  `docker-compose.db.yml`, `docker-compose.yml`, `docker-compose.completo.yml`, `README.md` · Req: — (DP-128, D-55) · Dep: —
  ✓ `docker-compose.db.yml` con el servicio `db` sin puertos; las otras dos lo heredan con `extends`, y solo `docker-compose.yml` publica el puerto; `docker compose config` de cada una muestra el mismo servicio `db` que antes salvo el puerto; tras `docker compose up -d`, la base de desarrollo conserva sus datos (mismo volumen); la composición completa arranca y la aplicación responde en `http://localhost:8080`; el `README.md` lo explica

  *Constancia T328 (2026-12-06):*
  - `docker compose config` y `docker compose -f docker-compose.completo.yml config` comparados antes y después del cambio: idénticos en el servicio `db` (misma imagen, `container_name`, variables y volumen `postgres_data`), publicando el puerto solo `docker-compose.yml`.
  - Levantada la composición completa con imágenes reconstruidas (`docker compose -f docker-compose.completo.yml up -d --build`) sobre la base de desarrollo: `http://localhost:8080/`, `http://localhost:8080/api/health` y `http://localhost:8080/api/categorias` respondieron `200`.
  - Tras `docker compose -f docker-compose.completo.yml down` y `docker compose up -d`, la base de desarrollo conservó sus datos (`36` usuarios, `697` movimientos en ese momento).

- [ ] **T329** · Migrador y procedimiento de despliegue de la base
  `apps/api/Dockerfile`, `README.md` · Req: CE-018 (DP-124, D-53, EM-024) · Dep: —
  ✓ Etapa `migrador` a partir de `builder`, que ejecuta `prisma migrate deploy` y después `prisma db seed` y termina con código 0, o distinto de 0 si algo falla; la etapa final de la API no cambia y sigue sin la CLI de Prisma; el `README.md` describe construir el migrador, pasar las cadenas por variables de la terminal (nunca la agrupada para migrar), lanzarlo, comprobar el resultado y, para una base con datos reales, crear antes la rama de copia en Neon y cómo restaurarla (Principio X); **CE-018**: siguiendo solo el `README.md`, una base vacía de Docker queda migrada y sembrada, y la API arrancada contra ella responde sin errores a `/categorias`, `/iconos`, `/paises` y `/monedas`; lanzarlo dos veces seguidas no cambia nada

  *Constancia CE-018 (2026-12-06):*
  - Base vacía nueva en Docker (`postgres:17`, contenedor `pg-ce018` en red aislada `red-ce018`, sin usar la base de desarrollo), alcanzando la base por nombre de contenedor en la misma red con `DATABASE_URL` y `DATABASE_URL_UNPOOLED` pasadas por `-e`.
  - Primera ejecución de `gastos-migrador`: código de salida `0`; aplicadas las 23 migraciones y sembrados `23 monedas, 249 países`.
  - Segunda ejecución de `gastos-migrador` (idempotencia): código de salida `0`; `No pending migrations to apply` y siembra idempotente (`23 monedas, 249 países`).
  - Ejecución de fallo (servidor inalcanzable): código de salida `1`.
  - Comprobación con `prisma migrate status` desde `gastos-migrador`: `23 migrations found in prisma/migrations`, `Database schema is up to date!`.
  - Contenedor `app-gastos-api:latest` arrancado contra `pg-ce018`: `/api/health`, `/api/categorias`, `/api/iconos`, `/api/paises` y `/api/monedas` respondieron `200`. Después se eliminaron los contenedores y la red temporales.

- [ ] **T330** · Base de desarrollo de Neon
  Neon, rama de desarrollo · Req: CE-019, S-06 (DP-125, DP-126, D-54) · Dep: T319, T322, T323, T326, T327, T328, T329
  ✓ **Antes de tocarla:** consulta de solo lectura de las dos bases de Neon (personas usuarias, movimientos, migraciones aplicadas) e informe a la responsable (CA-V6-13); **con su confirmación expresa**, vaciado de la de desarrollo con el migrador (`prisma migrate reset --force`), y antes una rama de copia si la consulta muestra algo que conservar; las 23 migraciones aplicadas y los catálogos sembrados; la aplicación en local, con las cadenas en variables de la terminal, recorre el registro, el alta de movimientos, «Análisis» con un periodo elegido, el tablón y las dos exportaciones sin errores; el `.env` no se ha modificado; constancia anotada, sin cadenas de conexión

  *Constancia T330 (2026-12-07):*
  - Consulta previa de solo lectura (CA-V6-13) sobre ambas ramas de Neon usando variables de entorno de la terminal (sin tocar `.env` ni imprimir cadenas): desarrollo tenía `11` migraciones aplicadas (esquema V1, `f_gasto`), `0` personas usuarias y `0` gastos; producción estaba vacía (`0` tablas en `public`).
  - Con la confirmación expresa de la responsable para la rama de desarrollo, se ejecutó `prisma migrate reset --force` desde `gastos-migrador`: aplicadas las 23 migraciones (`Database schema is up to date!`) y sembrados los catálogos (`222` categorías del sistema, `34` iconos, `249` países, `23` monedas).
  - Validación en local (**S-06**) con la API arrancada contra la rama de desarrollo de Neon (variables en la terminal) y la web en `http://localhost:4200` en navegador real: registro de cuenta nueva, alta de movimiento, «Análisis» con periodo elegido (`oct – dic 2026`), tablón de detalle y las dos exportaciones (`.xlsx` del tablón y de la lista, tras corregir en `36ef848` el `[formGroup]` del formulario de exportación) completados sin errores.
  - Después de validar, se detuvo la API contra Neon desarrollo; `.env` no se modificó.

- [ ] **T331** · Base de producción de Neon
  Neon, rama de producción · Req: CE-019 (DP-125, D-54) · Dep: T330
  ✓ **Con la confirmación expresa de la responsable**, distinta de la de T330, vaciado y preparación con el mismo migrador y el mismo procedimiento; **CE-019** comprobado solo con consultas de solo lectura: las 23 migraciones aplicadas, los catálogos con el mismo número de filas que en desarrollo, y cero personas usuarias, movimientos, recurrentes y sesiones; la aplicación no se arranca contra ella; constancia anotada, sin cadenas de conexión

  *Constancia T331 (2026-12-07):*
  - Con la confirmación expresa de la responsable para la rama de producción (distinta de la de T330), se ejecutó `prisma migrate reset --force` desde `gastos-migrador` con las variables de entorno de la terminal (sin tocar `.env` ni imprimir cadenas).
  - Comprobación de **CE-019** únicamente con `prisma migrate status` y consultas de solo lectura (sin arrancar la aplicación contra producción): `23` migraciones aplicadas (`Database schema is up to date!`), catálogos idénticos a desarrollo (`d_categoria`: `222`, `d_icono`: `34`, `d_pais`: `249`, `d_moneda`: `23`), y `0` filas en `f_usuario`, `f_movimiento`, `f_recurrente` y `refresh_token`.

---

## Fase 39 · Cierre

- [ ] **T332** · Escenarios de aceptación de la V6 automatizados
  `apps/api/test/`, `apps/web/src/` · Req: CE-008 · Dep: T327
  ✓ Los escenarios nuevos de HU-2 (15 a 18) y HU-9 (1 a 5) tienen al menos una prueba automatizada que pasa; la correspondencia queda anotada debajo de esta tarea, como en T304

  **Correspondencia de escenarios de aceptación de la V6 (CE-008, 2026-12-07):**

  | Historia | Escenario | Prueba automatizada | Estado |
  |---|---|---|---|
  | **HU-2** (P1) | 15. Elegir de enero a junio del año pasado en análisis por meses muestra solo esos seis meses y el periodo visible | `apps/api/test/analisis.spec.ts` > «devuelve todos los periodos en orden, incluidos los vacíos a cero (mensual)»; `apps/web/src/app/features/movimientos/analisis.store.spec.ts` > «setPeriodo() guarda temporalidad y periodo y recarga balance y reparto con ese periodo (T321)»; `apps/web/src/app/features/movimientos/dashboard/analisis-movimientos.component.spec.ts` > «al aplicar un periodo llama a store.setPeriodo y cierra el panel» | ✅ Pasa |
  | **HU-2** (P1) | 16. Restablecer un periodo elegido vuelve al periodo habitual de esa temporalidad | `apps/web/src/app/features/movimientos/dashboard/periodo/panel-periodo.component.spec.ts` > «cambiar de temporalidad y Restablecer proponen el periodo por defecto»; `apps/web/src/app/features/movimientos/dashboard/analisis-movimientos.component.spec.ts` > «al aplicar un periodo llama a store.setPeriodo y cierra el panel» | ✅ Pasa |
  | **HU-2** (P1) | 17. Intentar elegir un periodo más largo de lo permitido indica el máximo y no cambia los gráficos | `apps/web/src/app/features/movimientos/dashboard/periodo/panel-periodo.component.spec.ts` > «muestra error de máximo y de orden, no aplica y lleva el foco al campo con error»; `apps/web/src/app/features/movimientos/dashboard/analisis-movimientos.component.spec.ts` > «al pulsar el botón de periodo abre el panel y solo aplica al pulsar «Aplicar»»; `apps/api/test/analisis.spec.ts` > «rechaza con 400 si se superan los 24 meses» | ✅ Pasa |
  | **HU-2** (P1) | 18. Abrir el detalle y desplegar un grupo muestra categorías y subcategorías con importe y porcentaje sobre el total | `apps/api/test/analisis.spec.ts` > «devuelve tres niveles, directo solo con hijos, empate por orden, propias y desactivadas, sin ajenas» y «CE-016: en las tres temporalidades por defecto y en un periodo elegido, coincide al céntimo con /analisis/grupos y cada línea suma hijos + directo (comprobado en SQL con NUMERIC)»; `apps/web/src/app/features/movimientos/detalle-grupo/detalle-grupo.component.spec.ts` > «abre con todo plegado y despliega grupos, categorías, subcategorías y «Sin categoría» / «Sin subcategoría»» | ✅ Pasa |
  | **HU-9** (P2) | 1. Pedir exportar la lista propone desde la fecha del movimiento más antiguo hasta hoy y permite cambiarlo | `apps/api/test/fecha-mas-antigua.spec.ts` > «devuelve la menor fecha entre gastos e ingresos como YYYY-MM-DD y aísla entre personas»; `apps/web/src/app/features/movimientos/exportar/exportar-movimientos.component.spec.ts` > «propone la fecha más antigua y hoy, y sin filtros activos muestra el texto de todos los movimientos» | ✅ Pasa |
  | **HU-9** (P2) | 2. Exportar con la lista filtrada por un grupo indica el filtro aplicado y el Excel solo incluye ese grupo | `apps/api/test/exportacion-movimientos.spec.ts` > «con búsqueda y filtros activos exporta exactamente los mismos movimientos y en el orden de la lista»; `apps/web/src/app/features/movimientos/exportar/exportar-movimientos.component.spec.ts` > «muestra tipo, grupo, categoría, subcategoría y búsqueda activos, pero nunca el filtro de fechas» | ✅ Pasa |
  | **HU-9** (P2) | 3. Sumar la columna de importes del Excel de la lista da el balance de esos movimientos | `apps/api/test/exportacion-movimientos.spec.ts` > «exporta la hoja Movimientos con las 8 columnas, cabeceras HTTP, niveles vacíos, = como texto y CE-017» | ✅ Pasa |
  | **HU-9** (P2) | 4. Exportar desde el detalle del análisis por grupo descarga el mismo reparto en tres niveles para el mismo tipo y periodo | `apps/api/test/exportacion-desglose.spec.ts` > «exporta gastos en hoja Detalle con una fila por punto directo, sin subtotales, celdas vacías y CE-017» y «exporta ingresos con el nombre de fichero detalle-ingresos_...»; `apps/web/src/app/features/movimientos/detalle-grupo/detalle-grupo.component.spec.ts` > «registra la plantilla de pie y descarga con el tipo y periodo del tablón manteniendo exportando mientras dura» | ✅ Pasa |
  | **HU-9** (P2) | 5. Pedir exportar en un periodo sin movimientos avisa y no descarga nada | `apps/api/test/exportacion-movimientos.spec.ts` > «devuelve 204 sin cuerpo cuando no hay movimientos en el periodo»; `apps/api/test/exportacion-desglose.spec.ts` > «devuelve 204 sin cuerpo cuando no hay datos en el periodo»; `apps/web/src/app/features/movimientos/exportar/exportar-movimientos.component.spec.ts` > «con 204 o error muestra la notificación de §11.4 y mantiene la ventana abierta»; `apps/web/src/app/features/movimientos/detalle-grupo/detalle-grupo.component.spec.ts` > «muestra la notificación de §11.4 cuando la API devuelve 204» | ✅ Pasa |

- [ ] **T333** [P] · CE-005 en navegador real y descargas reales
  `apps/web/` · Req: CE-005, CE-017, Principio VI · Dep: T327
  ✓ Medidas a 360, 1024 y 1280 px del botón y el panel de periodo, del tablón con grupos desplegados y de la ventana de exportar: sin desbordamiento, controles de al menos 44 × 44 px, título de la lista sin recortar; recorrido con teclado de los tres y de los chips de los formularios; movimiento reducido; una descarga real de cada fichero, abierta en una hoja de cálculo, con fechas como fechas, importes sumables y una descripción con `=` como texto; constancia anotada

  **Constancia de medición en navegador real y descargas reales (CE-005, CE-017, Principio VI, 2026-12-07):**
  - **Entorno y método:** Google Chrome en Windows automatizado con `playwright-cli` sobre `http://localhost:4200` (API y web en desarrollo, sesión `.playwright-cli/estado-revisor.json`) y apertura de los dos `.xlsx` descargados en Microsoft Excel (Office 16 vía COM en modo solo lectura).
  - **Medidas a `360×800`, `1024×800` y `1280×800` px:**
    - Sin desbordamiento horizontal (`scrollWidth === clientWidth`, `overflow: false`) en ningún corte ni en la pantalla principal, ni con el panel de periodo abierto, ni con la ventana de exportar, ni con el tablón con grupos y categorías desplegados.
    - Botón de periodo (`btn-periodo-analisis`): `328×44` px (`360`), `218×44` px (`1024` y `1280`). En el panel de periodo: cerrar `44×44`, selectores Desde/Hasta `154×44` (`360`) / `214×44` (`1024`/`1280`), «Restablecer» `105×44`, «Aplicar» `215×44` (`360`) / `96×44` (`1024`/`1280`); chips de temporalidad `36` px de alto visible con área táctil efectiva de `48` px (`after:-inset-1.5` en `chip.component.ts:60`).
    - Ventana de exportar: botón `btn-exportar-lista` `44×44` px en los tres cortes; dentro del diálogo, cerrar de `VentanaComponent` `38×38` visible con área táctil efectiva de `46×46` px (`after:-inset-1` en `ventana.component.ts:108`), campos de fecha `154×44` (`360`) / `214×44` (`1024`/`1280`), «Descargar Excel» `320×44` (`360`) / `178×44` (`1024`/`1280`).
    - Tablón de detalle con grupos y categorías desplegados: filas de desglose `314×48` (`360`) / `714×48` (`1024`/`1280`), «Exportar a Excel» `316×44` (`360`) / `177×44` (`1024`/`1280`), botón cerrar de `VentanaComponent` `38×38` visible con área táctil efectiva de `46×46` px (`after:-inset-1` en `ventana.component.ts:108`).
    - Título de la lista («Últimos movimientos»): `172×52` px (`360`), `191×26` px (`1024` y `1280`), `scrollWidth === clientWidth` (`recorte: false`) en los tres cortes.
  - **Teclado y movimiento reducido:**
    - Panel de periodo: apertura con `Enter`, cambio de temporalidad con `ArrowLeft` (`aria-checked="true"` en Trimestral), cierre con `Escape`.
    - Exportar: apertura con `Enter` sobre `btn-exportar-lista`, cierre con `Escape`.
    - Tablón: apertura con `Enter`, despliegue de grupo con `Enter` (`aria-expanded`: `false` → `true`).
    - Chips de formularios (`/recurrentes/nuevo`): `tabIndex=0` en la opción activa y `-1` en la inactiva (una parada de `Tab` por grupo), `ArrowRight` pasa a la siguiente opción y la selecciona (`aria-checked="true"`).
    - Movimiento reducido: `matchMedia('(prefers-reduced-motion: reduce)').matches === true` con `emulateMedia({ reducedMotion: 'reduce' })`.
  - **Descargas reales abiertas en Microsoft Excel:**
    - `movimientos_2025-10-05_2026-12-07.xlsx` (`5.783` B): hoja `Movimientos`, `53` filas, `A2` como fecha numérica con formato `dd/mm/aaaa` (`06/12/2026`), suma `SUM(G2:G53) = 10358.23` € exacta, fila 4 con descripción `=SUMA(A1:A2) ajuste ticket` y `HasFormula === false` (texto literal).
    - `detalle-gastos_2026-01-01_2026-12-07.xlsx` (`3.964` B): hoja `Detalle`, `22` filas, suma `SUM(D2:D22) = 4326.37` € coincidente con el total del tablón.

- [ ] **T334** · Auditoría final de diseño
  `apps/web/` · Req: — (DP-92; `DESIGN.md` §10) · Dep: T333
  ✓ Auditoría con web-design-guidelines sobre la aplicación terminada; cada hallazgo, corregido o anotado con su motivo, salvo las reglas que `DESIGN.md` §10.5 no adopta; `node scripts/comprobar-tokens.mjs` sin usos heredados

  **Constancia de auditoría final de diseño (T334, DP-92, 2026-12-07):**
  - **Tokens heredados (`node scripts/comprobar-tokens.mjs`):** `166` ficheros examinados en `apps/web/src`, `0` ficheros con tokens heredados, `0` usos heredados.
  - **Fuente y ámbito:** reglas vigentes de `web-interface-guidelines` (`https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md`, consultadas el 2026-12-07) pasadas sobre la aplicación en marcha en `http://localhost:4200` (API y web en desarrollo, sesión `.playwright-cli/estado-revisor.json`) y sobre los componentes tocados en la V6.
  - **Reglas excluidas por `DESIGN.md` §10.5:** títulos y botones en estilo de título inglés (en castellano solo mayúscula inicial, §2.3), reflejar filtros y pestañas en la dirección (salvo el tablón de detalle, RF-225), aviso del navegador `beforeunload` al salir con cambios (RF-196), virtualización de listas largas (RF-052, S-03) y marcadores de campo terminados en `…`.
  - **Resultado de la auditoría:**
    - Accesibilidad, foco y formularios: botones de icono con `aria-label`, foco visible global en `styles.css` sobre `:focus-visible`, etiquetas `<label>` asociadas, `aria-live="polite"` en notificaciones y errores, `tabular-nums` en todos los importes y porcentajes de `detalle-grupo.component.ts`, `overscroll-contain` en `ventana.component.ts`, `…` tipográfico en estados de espera («Preparando…»), cero `transition-all`, cero `user-scalable=no`, cero `autofocus`.
    - Único elemento reseñable heredado de V4 (sin cambios en V6): `apps/web/src/app/shared/menu/menu.component.ts:63` envuelve el disparador con `<div (click)="alternar($event)">` (el disparador interno sigue siendo `<button>`). No requiere corrección en T334.

- [ ] **T335** [P] · Recorrido en la composición completa
  `docker-compose.completo.yml` · Req: — (`plan.md` §5) · Dep: T328, T327
  ✓ En la composición completa, sobre la base local: periodo elegido en «Análisis», tablón con recarga, exportación desde el tablón y desde la lista con filtros; constancia anotada

  **Constancia de recorrido en la composición completa (T335, 2026-12-07):**
  - `docker compose -f docker-compose.completo.yml up -d --build`: reconstruidas las imágenes `app-gastos-api:latest` y `app-gastos-web:latest` y levantados `app-gastos-db`, `app-gastos-api-1` y `app-gastos-web-1` en `http://localhost:8080` sobre el volumen local.
  - Recorrido en Chrome (`playwright-cli` con `.playwright-cli/estado-revisor.json`):
    - Periodo elegido en «Análisis»: cambio a temporalidad trimestral aplicado → botón de periodo `Trimestral · T3 2025 – T4 2026`.
    - Tablón con recarga: apertura de `/analisis/detalle?tipo=gasto&temporalidad=trimestral&desde=2025-T3&hasta=2026-T4`, recarga completa de página → mantiene la URL, el tablón visible y el total `5.291,77 €`.
    - Exportación desde el tablón: descarga `detalle-gastos_2025-07-01_2026-12-07.xlsx`.
    - Exportación desde la lista con filtro `Tipo: Gastos` activo: el diálogo muestra el filtro aplicado y descarga `movimientos_2025-10-05_2026-12-07.xlsx`.
  - Al terminar se detuvo la composición completa (`docker compose -f docker-compose.completo.yml down`) y se restauró el entorno de desarrollo (`docker compose up -d`).

- [ ] **T336** · Verificación contra la constitución
  `specs/006-gastos-V6/plan.md` §8 · Req: Principios I a X · Dep: T331, T332 a T335
  ✓ `plan.md` §8 se rehace con evidencias posteriores a la implementación, principio por principio, contra la constitución 1.4.0, incluida la excepción del Principio III y el Principio X; las suites completas, `pnpm lint` y los dos `typecheck` pasan

- [ ] **T337** · Inventario de pendientes actualizado
  `specs/006-gastos-V6/pendientes-futuras-versiones.md` · Req: — (Principio IX) · Dep: T336
  ✓ Salen del inventario, con fecha y tarea, los puntos de la V6 (exportación, EM-024, reset de Neon, conservación de datos, servicio `db`, flechas y `number` en el resumen); el inventario pasa a la carpeta de la V7 con `git mv` en un commit propio, como al cerrar la V5, con su nota de alcance actualizada

---

## Puntos de control propuestos

Tareas que el revisor independiente revisa en cuanto se terminan, además de los
cierres de fase. Se configuran al preparar el flujo de agentes de la V6.

| Tarea | Por qué |
|---|---|
| **T313** | El escritor de celdas es la única excepción al Principio III y convierte las fechas sin `Date`. Un error aquí da ficheros con importes o días equivocados sin que la aplicación lo muestre |
| **T316** | El desglose tiene que cuadrar al céntimo con «Análisis por grupo» en tres niveles, con lo directo y con categorías propias: lo que más fácil empuja a sumar en el servicio |
| **T320** | De estas funciones salen todas las fechas de «Análisis» y los límites de RN-031. Un error de calendario muestra periodos equivocados |
| **T329** | El migrador y su procedimiento son lo que la V7 usará para publicar, y lo que preparará las bases de Neon en T330 y T331 |

T330 y T331 no son puntos de control: el revisor es de solo lectura y no accede
a Neon. Las revisa la responsable con la constancia anotada.

---

## Trazabilidad

Cada requisito nuevo o modificado de la V6 tiene tareas asignadas. Los que no
cambian los cubren las tareas de versiones anteriores y los vigilan sus
pruebas, que tienen que seguir pasando en cada fase.

| Requisitos | Grupo | Tareas |
|---|---|---|
| RF-189, RF-219 a RF-222, RN-026, RN-031 | Periodo personalizable | T315, T320, T321, T322 |
| RF-041 | Estado vacío | T322, T327 |
| RF-223 a RF-225, RN-032 | Tablón de detalle | T312, T316, T320, T325 |
| RF-226 a RF-228 | Exportar la lista | T315, T317, T327 |
| RF-229 | Exportar el tablón | T318, T326 |
| RF-230 | Formato de los ficheros | T313, T317, T318 |
| RF-231 | Flechas en los formularios | T323 |
| RF-232 | Nada que exportar, espera y error | T317, T318, T324, T326, T327 |
| RF-133, Principio I | Aislamiento | T319 |
| CE-016 | Desglose al céntimo | T316 |
| CE-017 | Excel al céntimo | T313, T317, T318, T333 |
| CE-018 | Migrador | T329 |
| CE-019 | Bases de Neon | T330, T331 |
| CE-005, CE-008 | Criterios de las versiones anteriores | T332, T333 |
| DP-128, DP-130 | Deuda técnica | T314, T328 |
| Principio III (1.4.0), Principio X | Constitución | T313, T329, T330, T331, T336 |
