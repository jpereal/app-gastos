# Investigación y decisiones técnicas — App de Control de Gastos, V5

**Feature:** `005-gastos-v5`
**Versión:** 5.0.0
**Fecha:** 2026-11-27
**Estado:** aprobado por la responsable del proyecto el 2026-11-27.
Las dependencias de D-44 y D-45 ya están confirmadas (2026-11-27)
**Base:** `specs/004-gastos-V4/research.md` v4.0.0, que se apoya en los de la
V3 y la V2
**Documentos de referencia:** `spec.md` v5.4.0, `decisiones-previas.md`
(DP-95 a DP-116), `data-model.md` v5.0.0 y `contracts/openapi.yaml` v5.1.0 de
esta carpeta, y `DESIGN.md` 3.2.0

> **Documento de cambios** (DP-70, DP-98). Recoge solo las decisiones técnicas
> nuevas de la V5 y las revisiones de las anteriores. Lo que no aparece aquí
> sigue como está en los `research.md` de la V4, la V3 y la V2.
>
> Las versiones de las dependencias se consultaron en el registro de npm el
> 2026-11-27 (`pnpm view`) y se fijan **exactas**, como Spartan y el CDK en la
> V4 (D-39, D-40).

## Resumen

| ID | Ámbito | Decisión | Principal descartada | Origen |
|---|---|---|---|---|
| D-44 | Gráficos | Apache ECharts 6.1.0 con `ngx-echarts` 21.0.0, render en SVG, por piezas y cargado bajo demanda | Chart.js con `ng2-charts`; D3 por piezas | DP-103, DP-105 |
| D-45 | Proceso programado | `@nestjs/schedule` 12.0.4: un trabajo diario a las 00:15 de España y otro al arrancar | `setInterval` propio; `pg_cron` | DP-109, DP-110 |
| D-46 | Consultas de análisis | SQL parametrizado con `generate_series` y funciones de ventana; todo importe y porcentaje sale de la base | Agregar en el servicio; reutilizar `/movimientos/resumen` | DP-101, DP-104 a DP-106 |
| D-47 | Generación de recurrentes | Las fechas que tocan se calculan con una función pura sobre cadenas `YYYY-MM-DD`; cada recurrente, en su transacción con `FOR UPDATE SKIP LOCKED` | Calcular con `Date`; una sola transacción para todos | DP-107, DP-109 |
| D-48 | Configuración nueva | Zona horaria y margen de limpieza como constantes; una variable de entorno para apagar el proceso en las pruebas | Todo en variables de entorno | DP-110 |

**Revisiones de decisiones anteriores:** D-24 (totales en SQL), ampliada a las
series y los repartos por D-46; D-26 (bloqueo de la fila de la persona), que
también serializa el límite de recurrentes. Ninguna queda sustituida.

---

## D-44 · Apache ECharts con `ngx-echarts`, en SVG y por piezas

**Revisión del 2026-12-03 (AJ-19, DP-115).** Se retira el minigráfico y, con él,
las líneas: `LineChart` deja de registrarse. El resto de la decisión sigue
igual.

**Contexto.** DP-103 pide una biblioteca de gráficos, no SVG propio, para
«Balance de movimientos» (barras agrupadas), «Análisis por grupo» (circular) y,
preferiblemente, el minigráfico (dos líneas, DP-105). Tiene que funcionar sin
zona en Angular 21, vestirse con los tokens de `DESIGN.md`, admitir la tabla
oculta de DP-104 y no traer su propia tipografía.

**Alternativas** (registro de npm, 2026-11-27):

| Opción | A favor | En contra |
|---|---|---|
| **ECharts 6.1.0 + `ngx-echarts` 21.0.0** | Barras, circular y líneas en una sola biblioteca. Render en SVG. Se importa por piezas (`echarts/core`). `ngx-echarts` 21.0.0 declara `@angular/core >=21` y funciona sin zona desde su versión 20 | Pesada si se importa entera. El teclado (DESIGN §8.6) se programa aparte |
| Chart.js 4.6.2 + `ng2-charts` 10 | Más ligera y muy usada | Solo canvas. `ng2-charts` 11 ya exige Angular 22, y no consta que funcione sin zona |
| `d3-scale` 4.0.3 + `d3-shape` 3.2.1 | Mínima; Angular pinta el SVG con los tokens | Etiqueta, leyenda y teclado a mano: casi el SVG propio que DP-103 descartó |

**Decisión** (confirmada por la responsable el 2026-11-27).

- **Dependencias exactas:** `echarts` 6.1.0 y `ngx-echarts` 21.0.0, solo en
  `apps/web`. **`ngx-echarts` 22 no**, porque exige Angular 22 (D-11).
- **Por piezas** desde `echarts/core`: `BarChart`, `PieChart`, `GridComponent`,
  `TooltipComponent` y `SVGRenderer`, y nada más. Se registran
  con `provideEchartsCore({ echarts })` en la configuración de la aplicación.
- **Render en SVG** (`renderer: 'svg'`): más nítido a cualquier escala y fácil
  de inspeccionar en las pruebas.
- **Carga bajo demanda.** El componente del gráfico va dentro de un `@defer`
  (al entrar en la vista) en la sección «Análisis». Así ECharts sale del paquete inicial, que tiene un presupuesto de 500 kB
  (`angular.json`). Mientras carga, el marcador de `DESIGN.md` §8.6.
- **Tokens.** ECharts no lee clases de Tailwind. El componente lee los valores
  de las variables CSS del tema de Tailwind 4 (`--color-tinta`,
  `--color-ingreso`, `--color-grupo-1`…) con `getComputedStyle` al crearse y
  se los pasa a la configuración. Así hay **una sola fuente** de colores, la de
  `DESIGN.md`, y no se copian valores en TypeScript.
- **Tipografía:** `textStyle.fontFamily` es la pila de `DESIGN.md` §4, para no
  traer otra.
- **Sin animación** (`animation: false`, `DESIGN.md` §16).
- **La etiqueta flotante** usa el `tooltip` de ECharts con `renderMode: 'html'`,
  un `formatter` que construye el contenido de §8.6 y una clase propia con los
  estilos del componente. Los importes llegan formateados desde las cadenas de
  la API, nunca convertidos a `number` (Principio III).
- **Los datos de los ejes sí son números:** ECharts necesita números para
  dibujar. El componente convierte las cadenas a número **solo para la
  geometría**. Ningún importe que vea la persona sale de esa conversión: los
  textos de la etiqueta, la leyenda y la tabla oculta usan las cadenas de la
  API. Es la misma regla que en la V2: no calcular importes en el cliente.
- **Teclado** (§8.6): el contenedor del gráfico tiene `tabindex="0"` y escucha
  las flechas izquierda y derecha. Con `dispatchAction` (`highlight` y
  `showTip`) recorre los periodos o los sectores; con Escape y al perder el
  foco, `downplay` y `hideTip`.
- **Accesibilidad:** el lienzo de ECharts lleva `aria-hidden="true"`, pero no el
  contenedor que recibe el foco, que tiene nombre accesible (`DESIGN.md` §8.6 y
  §11.3). La tabla oculta (RF-205) la pinta Angular aparte. No se usa el componente
  `aria` de ECharts.
- **Separación entre sectores:** `itemStyle.borderColor` en `tarjeta` y
  `borderWidth: 2`.
- **Tamaño del círculo** (AJ-24): `radius: ['0%', '100%']`, para que el diámetro
  sea el de su contenedor, que es el que fija §8.6. Por eso lleva
  `emphasis.scale: false`: el sector señalado no crece, porque se cortaría en el
  borde. Lo distingue la opacidad de los demás.
- **Barras:** `barMaxWidth: 14` y `barGap: '0%'` (AJ-22). `barGap` solo admite
  porcentajes del ancho de barra: un valor en píxeles se lee como una
  proporción.
- **Sin zona:** los datos llegan por señales y el componente pasa a
  `ngx-echarts` la configuración como señal derivada (`computed`).
  `autoResize` cubre el cambio de anchura (§13.3).

**Riesgos.**
- ECharts crece si alguien importa `echarts` entero: está prohibido, se
  importa siempre de `echarts/core`.
- Si al implementarlo el paquete diferido pasara de unos 150 kB comprimidos,
  se revisa.

**Cuándo revisarla.** Al subir a Angular 22: `ngx-echarts` 22. Si los gráficos
crecieran a algo que ECharts no cubre.

---

## D-45 · Proceso programado con `@nestjs/schedule`

**Contexto.** DP-109 y DP-110 piden el primer proceso programado del proyecto:
generar los movimientos de los recurrentes (RF-215, RF-216) y limpiar las
sesiones muertas (RF-200), una vez al día y a prueba de varias instancias.

**Alternativas:**

| Opción | A favor | En contra |
|---|---|---|
| **`@nestjs/schedule` 12.0.4** | Módulo oficial. Declara `@nestjs/common` y `@nestjs/core` `^11.0.0 \|\| ^12.0.0`. `@Cron` con `timeZone` | Corre dentro de cada instancia de la API |
| `setInterval` propio | Sin dependencia | Reinventa la planificación y es más difícil de probar |
| `pg_cron` en la base | Una sola ejecución, en la base | La lógica pasa a SQL dentro de PostgreSQL, lejos del resto del proyecto |

**Decisión** (confirmada por la responsable el 2026-11-27).

- **Dependencia exacta:** `@nestjs/schedule` 12.0.4, solo en `apps/api`. Trae
  `cron` 4.4.0.
- `ScheduleModule.forRoot()` en el módulo de la aplicación. Un servicio
  `ProcesoProgramadoService` con dos tareas:
  - `@Cron('15 0 * * *', { timeZone: 'Europe/Madrid' })`: todos los días a las
    00:15 de España, primero los recurrentes (D-47) y después la limpieza de
    `refresh_token`.
  - Al arrancar (`onApplicationBootstrap`), lo mismo, sin esperar: si la API
    estuvo parada a esa hora, recupera al arrancar lo que faltaba (RN-029).
- **Varias instancias.** Cada una ejecuta el proceso, y no pasa nada:
  - los recurrentes se reparten con `FOR UPDATE SKIP LOCKED` (D-47);
  - `uq_movimiento_generado` impide duplicar una fecha;
  - borrar dos veces las mismas sesiones no tiene efecto.

  No hace falta un bloqueo global.
- **Un fallo no tumba la API:** cada tarea captura y registra su error con un
  identificador de correlación (Principio IV), y la siguiente ejecución vuelve
  a intentarlo.
- **La lógica no vive en el decorador:** los métodos de generación y de
  limpieza son públicos y se prueban llamándolos directamente, con un «hoy»
  inyectado (CE-014, CE-015).

**Cuándo revisarla.** En la V6 (DP-96): si el despliegue lanza el proceso desde
el orquestador (un `CronJob` de Kubernetes) en lugar de desde la API, la lógica
se queda y solo cambia quién la llama.

---

## D-46 · Consultas de análisis en SQL

**Contexto.** RF-192, RF-201 y RF-202 piden series por periodo,
repartos por grupo con porcentajes y un «Resto». El Principio III y
D-24 prohíben sumar importes en el cliente. El contrato fija dos rutas:
`GET /analisis/balance` y `GET /analisis/grupos`.

**Decisión.**

- **SQL parametrizado** con `$queryRaw` (D-24), nunca concatenado, con la
  persona del token como primer filtro (Principio I).
- **Balance por periodo:**
  - `generate_series` sobre `date_trunc(:unidad, :desde)` hasta `:hasta`, para
    que salgan **todos** los periodos, también los que van a cero (RF-201). Una
    unión externa con las sumas por periodo de `f_movimiento` y
    `COALESCE(…, 0)`.
  - La unidad (`quarter`, `month`, `day`) sale de una tabla cerrada en el
    servicio a partir de `agrupar`, nunca del texto del cliente.
  - **Límites del contrato** (8 trimestres, 24 meses, 62 días) comprobados
    antes de consultar.
- **Reparto por grupo:**
  - Unión con `v_categoria_plana` agrupando por `cod_categoria_n1` y
    `dsc_categoria_n1` (`AGENTS.md`: nunca por el `cod_categoria` del
    movimiento), filtrando las categorías por la persona del token. El `orden`
    del grupo sale de su fila en `d_categoria`.
  - Orden con `ROW_NUMBER() OVER (ORDER BY importe DESC, orden, nombre)`
    (RN-027).
  - **«Resto»:** la suma de las filas con número mayor que `:principales`, en
    la misma consulta.
  - **Porcentajes:** `round(100 * importe / total, 2)`, con `NUMERIC`, y cero
    si el total es cero.
- **Índices:** `idx_movimiento_usuario_orden` ya empieza por `id_user` y
  `fecha_movimiento`, así que sirve para el rango de fechas. No se añade
  ninguno. Si `EXPLAIN ANALYZE` mostrara una degradación con el volumen de
  S-03, se añadiría en una migración.
- **Las ventanas las calcula el cliente** con la fecha del dispositivo
  (RN-026), con la conversión local de `shared/fechas.ts` (D-40), nunca con
  `toISOString()`. El cálculo de las ventanas de RN-026 vive en una función
  pura del frontend, probada por separado.
- **Tipos compartidos** (Principio V): las respuestas `BalancePorPeriodo` y
  `RepartoPorGrupo` y los tipos de recurrentes se declaran en
  `packages/shared`.

**Cuándo revisarla.** Si una consulta superara el objetivo de CE-006.

---

## D-47 · Generación de los recurrentes

**Contexto.** RN-028 y RN-029 fijan qué día toca y piden que nunca se duplique.
`data-model.md` §5.5 fija la marca `generado_hasta`. Las fechas son de negocio,
sin hora (D-06), y `AGENTS.md` prohíbe pasar por UTC.

**Decisión.**

- **«Hoy» para el proceso** sale de la base:
  `(now() AT TIME ZONE 'Europe/Madrid')::date` (RN-028), y se pasa como cadena
  `YYYY-MM-DD`. El servicio no usa la zona del servidor.
- **Las fechas que tocan** se calculan con una **función pura** en el backend,
  sobre cadenas `YYYY-MM-DD` y aritmética de calendario propia (año, mes y
  día como enteros):
  `fechasQueTocan(recurrente, desdeExclusive, hastaInclusive)`.
  - Mensual: el día de `fecha_inicio` de cada mes; si el mes no lo tiene, su
    último día.
  - Semanal: cada 7 días desde `fecha_inicio`.
  - Nunca antes de `fecha_inicio` ni después de `fecha_fin`.

  Sin `Date` ni zona horaria. Se prueba sola, con un año simulado, los meses
  sin 31 y los febreros, bisiestos incluidos (CE-015).
- **Una ejecución:**
  1. Se leen, sin bloquear, los `id_recurrente` vivos (`idx_recurrente_vivo`).
  2. Por cada uno, una transacción que lo vuelve a leer con
     `FOR UPDATE SKIP LOCKED`. Si otra instancia lo tiene, se salta.
  3. Si sigue `activo`, inserta los movimientos de `fechasQueTocan` con
     `INSERT … ON CONFLICT (id_recurrente, fecha_generacion) WHERE
     id_recurrente IS NOT NULL DO NOTHING`, con `id_user` y moneda de la
     propia dueña (Principio I, 1.3.0). Después,
     `generado_hasta = GREATEST(generado_hasta, hoy)`: la marca nunca
     retrocede, ni aquí ni en el paso 4 (`data-model.md` §5.5).
  4. Si `fecha_fin < hoy`, pasa a `terminado` (RF-216), aunque esté en pausa.
- **«Repetir» en el alta** (RF-208) y la creación desde «Mis recurrentes»
  comprueban el límite de 50 (RN-030) contando los recurrentes vivos con la
  fila de la persona bloqueada (D-26). El alta con «Repetir» crea el
  recurrente y el movimiento en la misma transacción, que se deshace entera si
  se supera el límite.
- **Desactivar o recategorizar una categoría** aplica a los recurrentes la
  tabla de `data-model.md` §8, dentro de la transacción que ya existe para la
  rama (D-26).
- **Prueba de dos personas** (Principio I, 1.3.0): el proceso, con
  recurrentes de dos personas, solo crea para cada una movimientos de los
  suyos, con su moneda y sus categorías.
- **Prueba de concurrencia** (CE-014): dos llamadas simultáneas al método de
  generación sobre la misma base no duplican ningún movimiento.
- **Prueba de que la marca no retrocede:** con `generado_hasta` posterior al
  «hoy» fijado, no se genera nada y la marca no cambia. Un movimiento borrado a
  mano no vuelve en la ejecución siguiente.
- **Las pruebas cuentan solo lo suyo.** La generación recorre todos los
  recurrentes de la base, y los ficheros de prueba se ejecutan a la vez sobre
  la de desarrollo. Las pruebas comprueban los movimientos de las cuentas que
  ellas crean, nunca el contador global que devuelve `generarPendientes`.

**Cuándo revisarla.** Si se añadieran periodicidades (apartado 8 del
`spec.md`).

---

## D-48 · Configuración nueva

**Contexto.** DP-110 dejaba a este documento decidir si el margen de limpieza
va a la configuración. Además, la tarea al arrancar de D-45 se ejecutaría en
cada prueba e2e que levanta la aplicación entera.

**Decisión.**

- **Zona horaria `Europe/Madrid` y margen de 30 días: constantes** en el
  backend, con nombre (`ZONA_HORARIA_PROCESO`, `DIAS_MARGEN_SESIONES`). Son
  decisiones de producto (RN-028, RF-200), no datos de un entorno, y no son
  secretos.
- **Una variable de entorno nueva, `PROCESO_PROGRAMADO_ACTIVO`**, `true` por
  defecto. Con `false` no se registran las tareas de D-45: es lo que usan las
  pruebas e2e, que llaman a los métodos directamente cuando los prueban. Se
  añade a `.env.example` y a la validación de la configuración (EM-006),
  aunque no es obligatoria.

**Cuándo revisarla.** Si hiciera falta un margen distinto por entorno.

---

## Revisiones de decisiones anteriores

### D-24 · Totales calculados en SQL — Revisión V5

Se amplía a las series por periodo, los repartos por grupo, el
«Resto» y los porcentajes (D-46). El cliente solo convierte importes a número
para dibujar la geometría de un gráfico (D-44), nunca para mostrar ni para
operar.

### D-26 · Bloqueo de la fila de la persona — Revisión V5

También se toma para crear un recurrente, con «Repetir» o desde «Mis
recurrentes», porque el límite de RN-030 se cuenta igual que el de las
categorías propias (D-47).

---

## Decisiones aplazadas

Se añaden a las de los `research.md` de la V4, la V3 y la V2.

| Cuestión | Motivo | Cuándo |
|---|---|---|
| Quién lanza el proceso programado en producción | Sin despliegue no hay orquestador (DP-96) | V6 (D-45) |
| Comprobar el proceso con varias réplicas reales | Se prueba en local con dos ejecuciones a la vez (CE-014) | V6 |
| `ngx-echarts` 22 | Exige Angular 22 (D-11) | Al subir a Angular 22 |
| Paleta definitiva de los grupos | Es provisional (DP-111, `DESIGN.md` §3.3) | Al ver la aplicación con datos, antes de cerrar la V5 |
