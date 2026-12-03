# Tareas — App de Control de Gastos, V5

**Feature:** `005-gastos-V5`
**Versión:** 5.0.0
**Fecha:** 2026-11-27
**Estado:** aprobado por la responsable del proyecto el 2026-11-27
**Documentos de referencia:** `spec.md` v5.3.0, `research.md` v5.0.0,
`plan.md` v5.0.0, `data-model.md` v5.0.0, `contracts/openapi.yaml` v5.1.0 y
`decisiones-previas.md` de esta carpeta; `DESIGN.md` 3.2.0;
`specs/constitution.md` 1.3.0. Para lo que la V5 no cambia, los documentos de
la V4, la V3 y la V2 (DP-70, DP-98).

---

## Cómo leer este documento

Cada tarea tiene la forma de las versiones anteriores:

```
- [ ] **T270** [P] · Título de la tarea
  `ruta/al/fichero.ts` · Req: RF-XXX · Dep: T000
  ✓ Criterio comprobable de que está terminada
```

- **[P]** señala que la tarea no depende de la inmediatamente anterior y puede
  abordarse en paralelo o en otro orden dentro de su fase.
- **Req** es el requisito de `spec.md` que satisface. Una tarea sin requisito es
  infraestructura, y cita entre paréntesis la decisión o el apartado que la
  justifica (Principio VIII).
- **Dep** son las tareas que deben estar terminadas antes. Las de la V1 a la V4
  (T001–T269) se dan por terminadas.
- **✓** es el criterio de terminación.

**La numeración continúa la de la V4** (DP-97): tareas desde T270 y fases desde
la 27.

| Fase | Al terminarla tienes | Tareas |
|---|---|---|
| 27 · Datos y base | Esquema con recurrentes, tipos compartidos, dependencia del proceso y la función de fechas | T270–T274 |
| 28 · API de recurrentes | Recurrentes completos en la API, «Repetir» en el alta, categorías con recurrentes y generación diaria | T275–T280 |
| 29 · API de análisis y proceso | Series, reparto por grupo, limpieza de sesiones y proceso programado | T281–T285 |
| 30 · Base del frontend | ECharts y los componentes nuevos de `shared/` | T286–T292 |
| 31 · Pantalla principal | «Análisis» con sus dos gráficos, minigráfico y ranking real | T293–T297 |
| 32 · Recurrentes en la web | «Mis recurrentes», «Repetir» y los movimientos generados a la vista | T298–T303 |
| 33 · Cierre | V5 verificada | T304–T311 |

**42 tareas.** Ninguna está bloqueada: el diseño, los textos, el esquema, el
contrato y las decisiones técnicas están cerrados.

**Entorno.** Se desarrolla contra el PostgreSQL local de `docker-compose.yml`.
**Las migraciones de la V5 se aplican sin reset**, sobre la base de desarrollo
tal como esté (`data-model.md` §11.3): si una tarea parece necesitar
`prisma migrate reset`, se para y se pregunta. No se toca Neon (DP-96).

**Dependencias:** solo las de `plan.md` §1, ya aprobadas, y en las tareas que
las instalan (T273, T286). Cualquier otra, se para y se propone (`AGENTS.md`).

**Contrato y tipos:** `contracts/openapi.yaml` de esta carpeta es el contrato.
Todo tipo que cruza la frontera va en `packages/shared` (Principio V).

**Diseño:** cada tarea de pantalla sigue `DESIGN.md` 3.2.0, con los tokens por
nombre y sin valores arbitrarios. Se comprueba a 360, 1024 y 1280 px
(Principio VI), con teclado y con movimiento reducido. Al cerrar cada fase de
frontend, el revisor pasa la auditoría de web-design-guidelines (DP-92).

---

## Fase 27 · Datos y base

Primero el esquema y los tipos, que usan todas las demás tareas.

- [ ] **T270** · Tabla `f_recurrente` (migración 22)
  `apps/api/prisma/schema.prisma`, `apps/api/prisma/migrations/…_v5_recurrentes/` · Req: RF-209 · Dep: —
  ✓ `schema.prisma` declara `Recurrente` y las relaciones inversas en `Usuario` y `Categoria` como en `data-model.md` §10; la migración crea la tabla, sus `CHECK`, `uq_recurrente_publico`, `idx_recurrente_usuario`, `idx_recurrente_vivo` (parcial, a mano) y `trg_recurrente_auditoria`; se aplica con `prisma migrate dev` sobre la base de desarrollo **con sus datos y sin reset**; después, `prisma migrate dev` no propone ninguna migración; `esquema.spec.ts` comprueba cada `CHECK` (estado, motivo con pausa, fechas, importe, periodicidad) y el disparador

- [ ] **T271** · Enlace del movimiento con su recurrente (migración 23)
  `apps/api/prisma/schema.prisma`, `apps/api/prisma/migrations/…_v5_movimiento_generado/` · Req: RF-207, RN-029 · Dep: T270
  ✓ Columnas `id_recurrente` y `fecha_generacion`, clave foránea `NO ACTION`, `chk_movimiento_generado` y `uq_movimiento_generado` (parcial, a mano), como en `data-model.md` §5.2; se aplica sin reset y los movimientos existentes quedan con las dos columnas a `NULL`; `prisma migrate dev` no propone nada después; `esquema.spec.ts` comprueba la restricción conjunta y que un segundo movimiento con el mismo recurrente y fecha falla; las 23 migraciones en orden sobre una base vacía dan el esquema de `data-model.md` (Principio VII)

- [ ] **T272** [P] · Tipos compartidos de la V5
  `packages/shared/src/` · Req: RF-201, RF-202, RF-207 a RF-217, RN-030 · Dep: —
  ✓ `recurrente.ts` y `analisis.ts` nuevos; `movimiento.ts` con `generadoPorRecurrente` y `repetir`; `categoria.ts` con `tieneRecurrentesEnRama` y los contadores nuevos; `api.ts` con `LIMITE_RECURRENTES`; todos con los mismos nombres y formas que `contracts/openapi.yaml`; los importes y porcentajes, como cadena; `pnpm --filter api typecheck` y `pnpm --filter web typecheck` pasan

- [ ] **T273** [P] · Dependencia del proceso programado y configuración
  `apps/api/package.json`, `apps/api/src/config/`, `.env.example` · Req: — (D-45, D-48) · Dep: —
  ✓ `@nestjs/schedule` 12.0.4 instalado con versión exacta y `pnpm`; `PROCESO_PROGRAMADO_ACTIVO` en `env.ts` (opcional, `true` por defecto, valores no booleanos rechazados) con su prueba en `config.module.spec.ts`; en `.env.example`; las pruebas e2e la ponen a `false`; constantes `ZONA_HORARIA_PROCESO` y `DIAS_MARGEN_SESIONES` con nombre; la suite de la API pasa

- [ ] **T274** [P] · Las fechas que tocan
  `apps/api/src/recurrentes/fechas-que-tocan.ts` · Req: RN-028, CE-015 · Dep: —
  ✓ Función pura sobre cadenas `YYYY-MM-DD`, sin `Date` ni zona horaria (D-47), que devuelve las fechas de un recurrente en un intervalo; pruebas con un año simulado mensual y otro semanal, inicio en los días 29, 30 y 31, febrero bisiesto y no bisiesto, fecha de fin a mitad de periodo, intervalo vacío e inicio posterior al intervalo; cada caso esperado escrito a mano en la prueba

---

## Fase 28 · API de recurrentes

- [ ] **T275** · Listar y crear recurrentes
  `apps/api/src/recurrentes/` · Req: RF-209, RF-210, RF-211, RN-030 · Dep: T271, T272
  ✓ `GET /recurrentes` y `POST /recurrentes` según el contrato, con DTO validados; el listado excluye terminados y eliminados y sigue el orden del contrato; el alta no registra ningún movimiento y deja `generado_hasta` en ayer, hora de España; categoría ajena, inexistente o de otro tipo → `400` `CATEGORIA_NO_VALIDA`, desactivada → `409`; **el recurrente número 51 → `409` `LIMITE_RECURRENTES`**, contado con la fila de la persona bloqueada (D-26); una prueba con dos altas simultáneas en el recurrente 50 deja exactamente 50

- [ ] **T276** · Editar, pausar, reanudar y eliminar
  `apps/api/src/recurrentes/` · Req: RF-212, RF-213, RF-214 · Dep: T275
  ✓ `PATCH` y `DELETE /recurrentes/{codPublico}` según el contrato; `tipoMovimiento` en la entrada → `400`; editar no toca los movimientos generados ni `generado_hasta`; pausar pone `motivo_pausa = 'persona'`; reanudar pone `generado_hasta` en ayer, sin que retroceda si ya era posterior (`data-model.md` §5.5), y, con la categoría desactivada, exige un `codCategoria` activo en la misma petición o responde `409`; `fechaFin` anterior al inicio resultante → `400`; eliminar pasa a `eliminado` sin tocar sus movimientos; ajeno, inexistente, terminado o eliminado → `404`

- [ ] **T277** · «Repetir» en el alta y movimientos generados
  `apps/api/src/movimientos/` · Req: RF-207, RF-208, RN-030 · Dep: T275
  ✓ `POST /movimientos` con `repetir` crea en una transacción el recurrente (inicio = fecha del movimiento, `generado_hasta` = ayer) y el movimiento enlazado (`fecha_generacion` = su fecha); con el límite superado no crea nada y responde `409` `LIMITE_RECURRENTES`; `fechaFin` anterior → `400`; todo movimiento devuelve `generadoPorRecurrente`; el duplicado de un generado vuelve con `false`; editar un generado no cambia `id_recurrente` ni `fecha_generacion`; las pruebas existentes de movimientos se actualizan y pasan

- [ ] **T278** · Categorías propias con recurrentes
  `apps/api/src/categorias/` · Req: RF-166, RF-167, RF-168, RF-169 · Dep: T275
  ✓ `tieneRecurrentesEnRama` en cada categoría propia, contando solo activos y pausados; los tres casos de `DELETE` del contrato con recurrentes, más los terminados y eliminados según `data-model.md` §8 (a «Otros gastos» u «Otros ingresos» si la rama se borra sin preguntar; al destino si se recategoriza; sin cambios si se desactiva); al desactivar, los vivos quedan `pausado` con `motivo_pausa = 'categoria_desactivada'`; los contadores `recurrentesRecategorizados` y `recurrentesPausados`; todo en la misma transacción de la rama y atómico (RF-169)

- [ ] **T279** · Generación diaria de los movimientos
  `apps/api/src/recurrentes/` · Req: RF-215, RF-216, RN-028, RN-029, CE-014 · Dep: T274, T276
  ✓ `generarPendientes(hoy)` recorre los vivos con `FOR UPDATE SKIP LOCKED`, una transacción por recurrente, inserta con `ON CONFLICT DO NOTHING`, actualiza `generado_hasta` y termina los vencidos, también en pausa (D-47); pruebas: sin retroactivos al crear con fecha pasada y al reanudar; recuperación de varios días sin ejecutar; **un movimiento generado y borrado a mano no vuelve**; un recurrente en pausa no genera; **dos llamadas simultáneas no duplican ningún movimiento** (CE-014); **con recurrentes de dos personas, cada movimiento lleva la persona, la moneda y la categoría de su propio recurrente** (Principio I, 1.3.0)

- [ ] **T280** · Aislamiento y baja de cuenta
  `apps/api/test/aislamiento.spec.ts`, `apps/api/test/cascada.spec.ts` · Req: RF-218, RF-097, Principio I · Dep: T276, T277, T278
  ✓ `aislamiento.spec.ts` cubre `GET`, `POST`, `PATCH` y `DELETE` de `/recurrentes` y el alta con `repetir` con dos personas: lo ajeno responde `404` o `CATEGORIA_NO_VALIDA`, nunca `403`; `cascada.spec.ts` comprueba que la baja borra todos los recurrentes, terminados y eliminados incluidos, junto con sus movimientos, en una sentencia

---

## Fase 29 · API de análisis y proceso

- [ ] **T281** [P] · Balance por periodo
  `apps/api/src/analisis/` · Req: RF-201, RF-206, RN-026 · Dep: T272
  ✓ `GET /analisis/balance` según el contrato, con SQL parametrizado y `generate_series` (D-46); devuelve **todos** los periodos, también a cero; trimestres naturales con su etiqueta `2026-T3`; `acumulado=true` acumula desde `desde`; `agrupar` fuera de la lista y más de 8 trimestres, 24 meses o 62 días → `400`; importes como cadena; solo movimientos de la persona del token

- [ ] **T282** [P] · Reparto por grupo
  `apps/api/src/analisis/` · Req: RF-192, RF-202, RF-203, RN-025, RN-027 · Dep: T272
  ✓ `GET /analisis/grupos` según el contrato: agrupa por `cod_categoria_n1` de `v_categoria_plana` con las categorías de la persona; cuentan propios y desactivados; orden por importe, `orden` y nombre; `resto` sumado en SQL con `principales`; porcentajes en SQL con dos decimales; sin movimientos, `grupos` vacío, `resto` `null` y total `0.00`; pruebas de empate, grupo propio, grupo desactivado, exactamente 6 grupos y más de 6

- [ ] **T283** · Coherencia entre balance y reparto
  `apps/api/test/analisis.spec.ts` · Req: CE-013 · Dep: T281, T282
  ✓ Con un conjunto de movimientos de importes conflictivos (decimales que no cuadran en coma flotante), en cada una de las tres temporalidades y para cada tipo, el `total` del reparto coincide al céntimo con la suma de las barras del balance de la misma ventana, comparando cadenas o `Decimal`, nunca `number` (Principio III)

- [ ] **T284** [P] · Limpieza de sesiones muertas
  `apps/api/src/auth/refresh.repository.ts` · Req: RF-200 · Dep: T273
  ✓ Método que borra las familias cuyo token más reciente lleva más de `DIAS_MARGEN_SESIONES` revocado o caducado, con el SQL de `data-model.md` §5.4 y el margen como parámetro; pruebas: borra una familia caducada hace 31 días y una revocada hace 31; **no toca una familia viva ni sus tokens usados** (la detección de reuso sigue funcionando, D-10); no toca una muerta hace 29 días; repetirlo no cambia nada

- [ ] **T285** · Proceso programado
  `apps/api/src/proceso-programado/` · Req: RF-215, RF-200 · Dep: T273, T279, T284
  ✓ `ProcesoProgramadoService` con `@Cron('15 0 * * *', { timeZone: 'Europe/Madrid' })` y la ejecución al arrancar, que llaman a `generarPendientes` y a la limpieza, cada una en su `try`; registra inicio, fin y recuentos sin datos de personas (Principio IV); con `PROCESO_PROGRAMADO_ACTIVO=false` no registra tareas; «hoy» sale de la base en hora de España; un fallo de una tarea no impide la otra ni tumba la API; la suite de la API pasa sin que el proceso se ejecute en las pruebas e2e

---

## Fase 30 · Base del frontend

- [ ] **T286** · ECharts en la web
  `apps/web/package.json`, `apps/web/src/app/app.config.ts` · Req: — (D-44) · Dep: —
  ✓ `echarts` 6.1.0 y `ngx-echarts` 21.0.0 con versión exacta y `pnpm`; `provideEchartsCore` con solo `BarChart`, `PieChart`, `LineChart`, `GridComponent`, `TooltipComponent` y `SVGRenderer` de `echarts/core`; **ningún import de `echarts` entero** (comprobado con una búsqueda en `apps/web/src`); `ng build` sin aviso del presupuesto inicial y con ECharts fuera del paquete inicial, con los tamaños anotados debajo de esta tarea
  - Paquete inicial (`Initial total`): 386.16 kB (transferencia estimada: 103.08 kB; presupuesto: 500 kB, sin avisos).
  - Paquetes diferidos de ECharts (`Lazy chunk files`): `components` (261.97 kB / 72.22 kB), `charts` (261.88 kB / 72.36 kB), `renderers` (34.14 kB / 12.13 kB).

- [ ] **T287** · Componente `Grafico`
  `apps/web/src/app/shared/grafico/` · Req: RF-204 · Dep: T286
  ✓ Envoltorio de `ngx-echarts` según D-44: colores leídos de las variables CSS del tema (ninguno escrito en TypeScript), tipografía de `DESIGN.md` §4, `animation: false`, render SVG, etiqueta flotante con el estilo de §8.6, lienzo con `aria-hidden="true"` y contenedor con foco y nombre accesible, recorrido con las flechas del teclado y `autoResize`; funciona sin zona con señales; pruebas de los tokens leídos, `aria-hidden` y teclado

- [ ] **T288** [P] · `TablaOculta`
  `apps/web/src/app/shared/tabla-oculta/` · Req: RF-205 · Dep: —
  ✓ Tabla `sr-only` con `caption`, cabeceras de columna y filas a partir de datos de entrada; los importes, con el formato de `ImportePipe` sobre la cadena; pruebas de estructura accesible y de que no se ve

- [ ] **T289** [P] · `Interruptor`
  `apps/web/src/app/shared/interruptor/` · Req: — (`DESIGN.md` §8.23; RF-208) · Dep: —
  ✓ `<button role="switch">` con `aria-checked`, etiqueta asociada, Espacio e Intro, animación de 150 ms sin movimiento reducido y `ControlValueAccessor`; pruebas de teclado, de accesibilidad y de uso en un formulario reactivo

- [ ] **T290** [P] · Ventanas de las temporalidades
  `apps/web/src/app/shared/ventanas-analisis.ts` · Req: RN-026 · Dep: T272
  ✓ Función pura que, a partir de la temporalidad y el día del dispositivo, da `desde`, `hasta` y `agrupar`, usando `shared/fechas.ts` y nunca `toISOString()`; pruebas a fin de año, en un 29 de febrero, en el primer y el último día de un trimestre y en el día 31

- [ ] **T291** [P] · Colores de grupo
  `apps/web/src/app/shared/colores-grupo.ts`, `apps/web/src/styles.css` · Req: RF-203 · Dep: T272
  ✓ Tokens `grupo-1` a `grupo-14` y `grupo-resto` en `@theme` con los valores de `DESIGN.md` §3.3; función que da el token de cada grupo visible: fijo por orden del catálogo en los del sistema, y el primero libre para los propios; ingresos con los nueve primeros; pruebas sin colores repetidos en un mismo gráfico, con varios grupos propios

- [ ] **T292** [P] · Iconos de la V5
  `apps/web/src/app/shared/iconos.ts` · Req: — (`DESIGN.md` §12.2) · Dep: —
  ✓ `arrows-clockwise`, `pause`, `play` y `chart-pie-slice` de Phosphor, peso regular, copiados en la constante (D-37); `chart-bar` sigue en la constante aunque no se use

---

## Fase 31 · Pantalla principal

- [ ] **T293** · Almacén de análisis
  `apps/web/src/app/features/movimientos/analisis.store.ts` · Req: RF-033, RF-189 · Dep: T281, T282, T290
  ✓ Señales para el balance, el reparto, el minigráfico y el ranking; pide con las ventanas de T290; descarta respuestas viejas con un contador de generación (EM-031); se recarga cuando el almacén de movimientos avisa de un alta, edición, eliminación o duplicado; pruebas de recarga y de respuestas descartadas

- [ ] **T294** · Cabecera de «Análisis» y «Balance de movimientos»
  `apps/web/src/app/features/movimientos/dashboard/` · Req: RF-189, RF-201, RF-204, RF-205 · Dep: T287, T288, T293
  ✓ Desplegable de gráfico con `Selector` y chips de temporalidad en `radiogroup`, como `DESIGN.md` §8.6; al entrar, «Balance de movimientos» y Mensual; barras, ejes, leyenda, etiqueta flotante y tabla oculta como §8.6, con los textos de §11.3; vista diaria en móvil con el eje cada siete días; `@defer` con el marcador; sin los huecos de la V4; pruebas de valores iniciales, cambio de temporalidad y tabla oculta

- [ ] **T295** · «Análisis por grupo»
  `apps/web/src/app/features/movimientos/dashboard/` · Req: RF-202, RF-203, RF-205 · Dep: T291, T294
  ✓ Chips Gastos | Ingresos con Gastos al entrar; circular con 6 sectores y «Resto», leyenda con nombre, porcentaje e importe, separación entre sectores y estado sin datos, como `DESIGN.md` §8.6 y §11.3; **cambiar de gráfico conserva la temporalidad y el tipo**, también al cruzar los 1024 px; tabla oculta con todos los grupos; pruebas de cada caso

- [ ] **T296** [P] · Minigráfico del año — **retirado después por AJ-19** (DP-115)
  `apps/web/src/app/features/movimientos/dashboard/` · Req: RF-206, RF-134 · Dep: T287, T293
  ✓ Dos líneas acumuladas del año en la columna libre del bloque del año, como `DESIGN.md` §8.22: sin ejes, valores ni interacción, `aria-hidden` y fuera del tabulador; solo con `esEscritorio`; en enero, un punto; pruebas de que no aparece en móvil ni se anuncia

- [ ] **T297** [P] · «Grupos con más gasto» real
  `apps/web/src/app/features/movimientos/dashboard/` · Req: RF-192, RN-025 · Dep: T293
  ✓ La constante estática de la V4 desaparece del código; la lista usa `/analisis/grupos` del año en curso con `principales=5`; menos de cinco grupos sin filas vacías; sin gastos, el texto de §11.3; solo en escritorio; pruebas de cada caso

---

## Fase 32 · Recurrentes en la web

- [ ] **T298** · Ventana «Mis recurrentes» y su acceso
  `apps/web/src/app/features/recurrentes/`, `apps/web/src/app/app.routes.ts` · Req: RF-035, RF-210, RF-217 · Dep: T272, T275
  ✓ Rutas `recurrentes`, `recurrentes/nuevo` y `recurrentes/:codPublico/editar` dentro de la ruta de diseño (D-41), las dos últimas con el guardián de descarte; abrirlas directamente muestra la pantalla principal con la ventana; un `codPublico` ajeno o inexistente muestra la lista con el aviso; «Mis recurrentes» en el menú del avatar, en su sitio (`DESIGN.md` §8.1); almacén de señales de la funcionalidad

- [ ] **T299** · Lista de «Mis recurrentes»
  `apps/web/src/app/features/recurrentes/` · Req: RF-210, RF-213, RF-214 · Dep: T276, T292, T298
  ✓ Secciones Gastos e Ingresos, filas, insignia «En pausa», motivo «Su categoría está desactivada», menú ⋮ con Editar, Pausar o Reanudar y Eliminar, estado vacío y pie, como `DESIGN.md` §8.24 y §11.3; pausar y reanudar con su notificación; eliminar con su confirmación; reanudar con la categoría desactivada abre la edición con el aviso; pruebas de cada acción

- [ ] **T300** · Alta y edición de un recurrente
  `apps/web/src/app/features/recurrentes/` · Req: RF-209, RF-211, RF-212, RF-213, RF-217, RN-030 · Dep: T289, T299
  ✓ Formulario en la misma ventana, con el botón de volver, como `DESIGN.md` §8.24: tipo solo en el alta, importe, descripción, niveles, periodicidad, fecha de inicio sin tope futuro, fecha de fin no anterior al inicio y ayuda que cambia con la fecha; dos columnas en escritorio; guardar con la categoría nueva reanuda en un solo `PATCH`; error `LIMITE_RECURRENTES` con su mensaje; confirmación de descartar con cada vía de salida (CE-012)

- [ ] **T301** [P] · «Repetir» en el alta de movimiento
  `apps/web/src/app/features/movimientos/formulario/` · Req: RF-208, RN-024, RN-030 · Dep: T277, T289
  ✓ Interruptor solo en el alta, apagado al abrir; encendido muestra periodicidad, fecha de fin y ayuda, como `DESIGN.md` §9.2; apagarlo los oculta y descarta; encenderlo cuenta como cambio sin guardar; no aparece en la edición ni al duplicar; error `LIMITE_RECURRENTES` sin perder lo escrito; pruebas de cada caso

- [ ] **T302** [P] · Los movimientos generados a la vista
  `apps/web/src/app/features/movimientos/lista/`, `apps/web/src/app/features/movimientos/formulario/` · Req: RF-207 · Dep: T277, T292
  ✓ Icono de repetición junto a la descripción, con su texto para lector de pantalla, sin recortarse, en la lista; línea «Registrado por un recurrente» en el detalle; nada en los movimientos con `generadoPorRecurrente: false`; pruebas de los dos casos

- [ ] **T303** [P] · Eliminar una categoría con recurrentes
  `apps/web/src/app/features/categorias/` · Req: RF-166, RF-167, RF-168 · Dep: T278
  ✓ El diálogo de eliminar elige texto según `tieneMovimientosEnRama` y `tieneRecurrentesEnRama`, con los textos de `DESIGN.md` §11.1 y el aviso de que los recurrentes se pondrán en pausa al desactivar; una rama con solo recurrentes terminados se borra sin el paso de recategorizar; pruebas de las cuatro combinaciones

---

## Fase 33 · Cierre

- [ ] **T304** · Escenarios de aceptación de la V5 automatizados
  `apps/api/test/`, `apps/web/src/` · Req: CE-008 · Dep: T297, T303
  ✓ Los escenarios nuevos de HU-2 (11 a 14), HU-6 (13) y HU-8 (1 a 7) tienen al menos una prueba automatizada que pasa; la correspondencia queda anotada debajo de esta tarea, como en T263

  **Correspondencia de escenarios de aceptación de la V5 (CE-008, 2026-12-02):**

  | Historia | Escenario | Prueba automatizada | Estado |
  |---|---|---|---|
  | **HU-2** (P1) | 11. Análisis con ingresos y gastos de los últimos 12 meses y cambio a trimestral o diario | `apps/api/test/analisis.spec.ts` > «devuelve todos los periodos en orden, incluidos los vacíos a cero (mensual)» y «formatea trimestres naturales con etiqueta YYYY-TQ (trimestral)»; `apps/web/src/app/features/movimientos/dashboard/analisis-movimientos.component.spec.ts` > «al entrar tiene seleccionado «Balance de movimientos» y «Mensual»» y «al pulsar un chip de temporalidad llama a store.setTemporalidad» | ✅ Pasa |
  | **HU-2** (P1) | 12. Análisis por grupo con porcentaje e importe y cambio a ingresos | `apps/api/test/analisis.spec.ts` > «con más de 6 grupos devuelve todos en grupos y el resto sumado con principales=6»; `apps/web/src/app/features/movimientos/dashboard/analisis-movimientos.component.spec.ts` > «pulsar en el chip de Ingresos llama a store.setTipo(ingreso)» y «renderiza la leyenda con muestra de 12 px, nombre, porcentaje (<1 % si <1) e importe (DESIGN.md §8.6, §11.3)» | ✅ Pasa |
  | **HU-2** (P1) | 13. Tocar o seleccionar una barra o sector muestra su importe exacto | `apps/web/src/app/shared/grafico/grafico.component.spec.ts` > «construirEtiquetaFlotanteHtml formatea los importes desde la cadena original y nunca desde number» y «ArrowRight y ArrowDown avanzan secuencialmente y despachan highlight y showTip» | ✅ Pasa |
  | **HU-2** (P1) | 14. En el ordenador, minigráfico del año y cinco grupos con más gasto del año | `apps/web/src/app/features/movimientos/dashboard/dashboard.component.spec.ts` > «muestra el módulo de indicadores según DESIGN.md §8.2 con el año arriba y minigráfico en escritorio (T247, T296, RF-036, RF-206)» y «consume los grupos reales de AnalisisStore y los numera del 1 al 5» | ✅ Pasa |
  | **HU-6** (P2) | 13. Eliminar categoría propia usada por un recurrente ofrece pasar movimientos y recurrentes o desactivarla dejándolo en pausa | `apps/api/test/recurrentes.spec.ts` > «recategorizar y borrar con uso (RF-167, RF-168): mueve movimientos y todos los recurrentes a la categoría destino» y «desactivar rama con uso (RF-168): desactiva la rama y pausa recurrentes vivos con categoria_desactivada»; `apps/web/src/app/features/categorias/modales/categoria-eliminar-modal.component.spec.ts` > «solo recurrentes muestra texto de recurrente, aviso de pausa y etiqueta «Pasar los recurrentes a»» | ✅ Pasa |
  | **HU-8** (P2) | 1. Activar «Repetir» mensual al registrar un movimiento crea hoy el movimiento y genera los siguientes | `apps/api/test/recurrentes.spec.ts` > «alta con «Repetir» registra el movimiento inicial y el mes siguiente genera otro igual sin duplicar el primero (HU-8.1, RF-208, RF-215)»; `apps/web/src/app/features/movimientos/formulario/formulario.component.spec.ts` > «envía repetir al guardar y ante LIMITE_RECURRENTES muestra el aviso sin perder lo escrito» | ✅ Pasa |
  | **HU-8** (P2) | 2. Crear recurrente desde «Mis recurrentes» con fecha futura no registra nada hasta esa fecha | `apps/api/test/recurrentes.spec.ts` > «recurrente con fecha de inicio futura no genera antes de esa fecha y genera al llegar el día de inicio (HU-8.2, RF-211, RF-215)»; `apps/web/src/app/features/recurrentes/formulario/recurrente-formulario.component.spec.ts` > «en alta propone mensual y hoy, cambia la ayuda con la fecha y periodicidad, y detecta cambios sin guardar» | ✅ Pasa |
  | **HU-8** (P2) | 3. Cambiar el importe del recurrente afecta a próximos movimientos sin cambiar los ya registrados | `apps/api/test/recurrentes.spec.ts` > «al cambiar el importe de un recurrente, el movimiento ya generado conserva el suyo y el siguiente sale con el nuevo (HU-8.3, RF-212)» y «PATCH /recurrentes/{codPublico} modifica campos y no cambia tipoMovimiento» | ✅ Pasa |
  | **HU-8** (P2) | 4. Pausar un recurrente semanal no genera mientras está en pausa y al reanudar no recupera semanas pasadas | `apps/api/test/recurrentes.spec.ts` > «un recurrente en pausa no genera movimientos» y «al reanudar, generado_hasta no retrocede si ya era posterior a ayer y sube a ayer si era anterior (M-34, data-model.md §5.5)»; `apps/web/src/app/features/recurrentes/recurrentes.component.spec.ts` > «pausa un recurrente activo y muestra la notificación «Recurrente en pausa»» y «reanuda un recurrente pausado con categoría activa y muestra «Recurrente reanudado»» | ✅ Pasa |
  | **HU-8** (P2) | 5. Movimiento registrado por un recurrente se distingue con un icono en la lista | `apps/web/src/app/features/movimientos/lista/lista.component.spec.ts` > «muestra el icono de repetición con texto «Recurrente» solo cuando generadoPorRecurrente es true»; `apps/web/src/app/features/movimientos/formulario/formulario.component.spec.ts` > «muestra la línea «Registrado por un recurrente» solo cuando generadoPorRecurrente es true en consulta» | ✅ Pasa |
  | **HU-8** (P2) | 6. Corregir o eliminar un movimiento generado solo cambia ese movimiento | `apps/api/test/recurrentes.spec.ts` > «modificar un movimiento generado conserva id_recurrente y fecha_generacion intactos (RF-215)» y «la marca generado_hasta no retrocede y un movimiento borrado no vuelve (D-47, data-model.md §5.5)» | ✅ Pasa |
  | **HU-8** (P2) | 7. Eliminar un recurrente deja de registrarse y conserva los movimientos ya registrados | `apps/api/test/recurrentes.spec.ts` > «DELETE /recurrentes/{codPublico} realiza borrado lógico y no se vuelve a listar ni editar (RF-214, DP-107)»; `apps/web/src/app/features/recurrentes/recurrentes.component.spec.ts` > «elimina un recurrente tras confirmar el diálogo de DESIGN.md §11.3» | ✅ Pasa |

- [ ] **T305** [P] · CE-005 en navegador real
  `apps/web/` · Req: CE-005, Principio VI · Dep: T297, T303
  ✓ Medidas a 360, 1024 y 1280 px de la pantalla principal con «Análisis» en sus dos gráficos y tres temporalidades, y de «Mis recurrentes» con su alta y su edición: sin desbordamiento, controles de al menos 44 × 44 px, minigráfico y ranking solo en escritorio; recorrido con teclado, incluidas las flechas en los gráficos; movimiento reducido; constancia anotada

  **Constancia de medición con navegador real (CE-005, Principio VI, 2026-12-02):**
  - **Entorno y método:** Google Chrome en Windows automatizado con `playwright-cli` sobre `http://localhost:4200` (API en desarrollo; `.playwright-cli/estado-revisor.json` para `/movimientos` y `/recurrentes/nuevo`; `paleta-t307@puntoclaro.test` para «Análisis por grupo» con los 14+9 grupos y para `/recurrentes/:codPublico/editar` creando y eliminando después un recurrente temporal).
  - **«Análisis por grupo» (`paleta-t307@puntoclaro.test`) a `360×800`, `1024×800`, `1024×600`, `1280×800` y `1920×1080` (3 temporalidades × 2 tipos):**
    - Diámetro del gráfico circular: `200` px a `360` px, `160` px a `1024` px y `240` px a `1280` y `1920` px.
    - Ancho mínimo de los nombres en la leyenda: `181` px (`360×800`), `168` px (`1024×800` y `1024×600`, donde «Donaciones y solidaridad» se lee entero), `207` px (`1280×800`) y `281` px (`1920×1080`).
    - Porcentajes e importes: ningún porcentaje ni importe se recorta (`cualquierImporteCortado = false`) ni sale de la tarjeta (`cualquierImporteFuera = false`) en ninguna combinación.
    - Fila de chips `grupo-tipo-reparto`: `overflowY = visible`, sin barra de desplazamiento vertical ni horizontal.
    - Desplazamiento en `1024×600` y ausencia de desbordamiento horizontal: `leyenda-grupos` tiene `overflowY = auto` para desplazarse por dentro de la tarjeta sin mover el gráfico; `docOverflow = false` (`scrollWidth === clientWidth`) en `360×800` (en ambos gráficos, las 3 temporalidades y los 2 tipos, tras envolver la tabla oculta de `TablaOcultaComponent` en un `div.sr-only`), `1024×800`, `1024×600`, `1280×800` y `1920×1080`.
  - **Resto de pantallas a `360`, `1024` y `1280` px:**
    - `/movimientos` («Balance de movimientos» en las 3 temporalidades), `/recurrentes`, `/recurrentes/nuevo` y `/recurrentes/:codPublico/editar`: `overflow = false` en los tres anchos.
  - **Visibilidad solo en escritorio (punto de corte 1024 px):**
    - A `360` px: minigráfico (`[data-testid="minigrafico-anio"]`) no montado (`miniExists: false`) y «Grupos con más gasto» oculto (`rankingVisible: false`).
    - A `1024` px y `1280` px: ambos visibles (`miniVisible: true`, `rankingVisible: true`).
  - **Objetivos táctiles (≥ 44 × 44 px):**
    - Todos los controles interactivos (botones, pestañas, enlaces, selectores, campos de formulario, interruptores y chips) alcanzan ≥ 44 × 44 px (`smallControls = []` en los tres anchos). En `ChipComponent` se amplió el área táctil con `after:-inset-1.5` (46 px de alto efectivo sobre 36 px visuales, sin valores arbitrarios).
  - **Recorrido con teclado:** El contenedor del gráfico (`app-analisis-movimientos app-grafico [tabindex="0"]`) recibe foco (`focused: true`), `ArrowRight` / `ArrowLeft` desplazan la selección mostrando `.grafico-tooltip`, y `Escape` la cancela.
  - **Movimiento reducido:** Con `prefers-reduced-motion: reduce`, `scrollBehavior` es `auto` y `transitionDuration` en botones es `1e-05s` (`0.01ms`).
  - **Limitaciones del método:** Medición en Chrome de escritorio sobre Windows con emulación de viewport, sin dispositivo físico táctil.

- [ ] **T306** [P] · CE-012 a CE-015
  `apps/api/`, `apps/web/` · Req: CE-012, CE-013, CE-014, CE-015 · Dep: T283, T279, T274, T300, T301
  ✓ Las pruebas de descarte cubren el alta y la edición de un recurrente y el alta con «Repetir»; las de T283, T279 y T274 pasan en la suite completa; constancia anotada con los nombres de las pruebas

  **Constancia de comprobación de CE-012 a CE-015 (2026-12-02):**
  - **CE-012 (descarte en recurrentes y «Repetir»):** `apps/web/src/app/core/ui/descarte-ventanas.spec.ts` (pasa en la suite completa: 64 archivos, 882 pruebas):
    - Alta con «Repetir» (`/movimientos/nuevo`): «vía Escape: encender «Repetir» como único cambio pide confirmación de descarte (T301, H-02)».
    - Alta de recurrente (`/recurrentes/nuevo`): bloque «7. Ventana de alta de recurrente (/recurrentes/nuevo) (T300, CE-012, H-02)» (vías Cerrar, Escape, Atrás, Volver y Cancelar).
    - Edición de recurrente (`/recurrentes/:codPublico/editar`): bloque «8. Ventana de edición de recurrente (/recurrentes/:codPublico/editar) (T300, CE-012, H-02)» (vías Cerrar, Escape, Atrás, Volver y Cancelar).
  - **CE-013 (exactitud al céntimo entre balance y reparto):** `apps/api/test/analisis.spec.ts` > bloque «T283 · Coherencia entre balance y reparto con importes conflictivos (CE-013, Principio III)» (pasa en la suite completa: 61 archivos, 740 pruebas).
  - **CE-014 (concurrencia en generación de recurrentes sin duplicados):** `apps/api/test/recurrentes.spec.ts` > «dos llamadas simultáneas no duplican ningún movimiento (CE-014, D-47)» y «con varios recurrentes de la misma persona, dos llamadas simultáneas generan exactamente uno de cada (H-01, CE-014, D-47)» (pasan en la suite completa).
  - **CE-015 (cálculo de fechas de recurrentes):** `apps/api/src/recurrentes/fechas-que-tocan.spec.ts` (21 pruebas de días 29–31, febrero bisiesto y no bisiesto, semanal y mensual, inicio y fin; pasa en la suite completa).

- [ ] **T307** · Revisión de la paleta de grupos con datos
  `DESIGN.md` §3.3 · Req: RF-203 (DP-111) · Dep: T295
  ✓ Con datos reales o de prueba que llenen los 14 grupos de gasto y los 9 de ingreso, la responsable revisa la paleta provisional sobre la aplicación, en especial las parejas, el orden y el verde anotados en §3.3; lo que decida queda en `DESIGN.md` y en DP-111, y si cambia algún color se vuelve a pasar el validador y se anotan sus resultados

- [ ] **T308** · Auditoría final de diseño
  `apps/web/` · Req: — (DP-92; `DESIGN.md` §10) · Dep: T305, T306, T307
  ✓ Auditoría con web-design-guidelines sobre la aplicación terminada; cada hallazgo, corregido o anotado con su motivo, salvo las reglas que `DESIGN.md` §10.5 no adopta

  **Constancia de auditoría final de diseño con web-design-guidelines (2026-12-02):**
  - **Alcance y método:** Auditoría completa sobre la aplicación terminada en `apps/web/src/app/` y en ejecución local (`http://localhost:4200`), contrastada con `DESIGN.md` §10 y las excepciones de §10.5.
  - **Reglas auditadas:**
    1. *Animaciones y transiciones:* `0` usos de `transition-all` en `apps/web/src/app/`; animaciones de gráficos desactivadas (`animation: false`, `DESIGN.md` §16) y `prefers-reduced-motion: reduce` activo globalmente.
    2. *Tipografía y microcopia:* Cifras comparables con `tabular-nums`, títulos con `text-wrap: balance` y capitalización estándar en castellano (§2.3). Corregido el único estado de carga nuevo con tres puntos ASCII en `recurrentes.component.html:19` («Cargando recurrentes...» → «Cargando recurrentes…», U+2026).
    3. *Objetivos táctiles y layout móvil:* Todos los controles ≥ 44 × 44 px (chips ampliados a 46 px en T305) y `scrollWidth === clientWidth` a 360, 1024 y 1280 px (verificado en T305 tras envolver `TablaOcultaComponent` en `div.sr-only`).
    4. *Accesibilidad:* Foco visible (`:focus-visible` 2 px `tinta`), trampas de foco en `Ventana`, `aria-hidden="true"` en gráficos con `TablaOcultaComponent`, `aria-checked` en `Interruptor` y `Chip`, `0` controles `<select>` o `<input type="date">` nativos.
    5. *Tokens de diseño:* `node scripts/comprobar-tokens.mjs` devuelve `0` usos heredados en 158 ficheros.
    6. *Hallazgos menores de diseño cerrados en la sesión 8 (`menores-V5.md`):*
       - `M-13` (`e9671e1`): sombra de menú y tokens CSS en `.grafico-tooltip`.
       - `M-14` (`b2877d4`, `d4fc02c`): contenedor enfocable de `GraficoComponent` fuera de `aria-hidden` y nombre accesible de §11.3.
       - `M-15` (`39d54c2`, `b6aaf34`): navegación con teclado de `GraficoComponent` ajustada a §8.6, cerrando con Escape y al perder el foco.
       - `M-16` (`62ce093`) y `M-17` (`b29055f`): símbolo de moneda unificado con `ImportePipe` y porcentaje `<1 %` en `conversor-geometria.ts`.
       - `M-18` (`51a5415`): retirados alias de iconos en inglés en `iconos.ts`.
       - `M-19` (`9092477`): valores arbitrarios eliminados en `InterruptorComponent`.
       - `M-20` (`a9047c9`, `fc29e07`) y `M-21` (`e360d7e`): asignación de colores de grupo y fuente única de tokens con prueba en `estilos.spec.ts`.
       - `M-23` (`8c3e0ca`): distinción entre carga (marcador en `lienzo`), error (mensaje y reintento) y vacío en análisis y ranking.
       - `M-24` (`21e030a`): tabulación única y navegación por flechas en chips `role="radio"`.
       - `M-26` (`bac68bd`): sustitución de tamaños arbitrarios por escala de Tailwind y justificación de `rounded-[3px]`.
       - `M-27` (`41fc214`): etiqueta flotante confinada al gráfico (`confine: true`) y oculta al redimensionar.
       - `M-28` (`d218877`): desactivado el puntero de sombra en `opcionesBalance` (`axisPointer.type: 'none'`).
       - `M-30` (`9b2aec8`): textos de validación y `aria-labelledby` en recurrentes ajustados a `DESIGN.md` §11.
  - **Reglas no adoptadas de §10.5 (descartadas formalmente):** Title case en botones y encabezados (§2.3); reflejar filtros, búsqueda y pestañas en URL (RF-066, RF-190); aviso `beforeunload` al cerrar pestaña; virtualización de listas (RF-052, S-03); marcadores de campo terminados en puntos suspensivos (`buscador.component.html`, `categoria-eliminar-modal.component.html`).
  - **Resultado (actualizado 2026-12-03, sesión 8):** Todos los hallazgos menores de diseño de `menores-V5.md` quedan cerrados (0 pendientes); `pnpm lint`, `pnpm --filter api typecheck`, `pnpm --filter web typecheck`, `node scripts/comprobar-tokens.mjs`, `pnpm --filter api test` (747 pruebas) y `pnpm --filter web test` (902 pruebas) pasan completos.

- [ ] **T309** [P] · Recorrido en la composición completa
  `docker-compose.completo.yml` · Req: — (`plan.md` §5) · Dep: T285, T303
  ✓ En la composición completa, con `PROCESO_PROGRAMADO_ACTIVO=true`: un recurrente mensual con inicio hoy creado desde «Mis recurrentes» genera su movimiento al reiniciar la API; «Repetir» en el alta; «Análisis» con sus dos gráficos; pausar, reanudar y eliminar; constancia anotada

  **Constancia de recorrido en composición completa (2026-12-02):**
  - **Entorno y método:** Composición completa levantada con `docker compose -f docker-compose.completo.yml up --build -d` (`db`, `api` con `PROCESO_PROGRAMADO_ACTIVO=true` por defecto y `web` Nginx en `http://localhost:8080`). Automatizado con `playwright-cli` (Google Chrome) sobre una cuenta nueva de prueba (`t309-1796238440331@puntoclaro.test`).
  - **Flujos verificados:**
    1. *Alta desde «Mis recurrentes»:* creado el recurrente mensual `Suscripción T309` (`15,99 €`) con fecha de inicio hoy (`2026-12-02`).
    2. *Pausar y reanudar:* pausado (`En pausa` visible en la lista) y reanudado desde el menú contextual.
    3. *«Repetir» en el alta de movimiento:* creado el gasto `Alquiler T309` (`850,00 €`) con el interruptor «Repetir» activo.
    4. *«Análisis» con sus dos gráficos:* comprobados «Balance de movimientos» y «Análisis por grupo» con el paquete diferido de ECharts renderizado (`svg` y leyenda visibles).
    5. *Generación al reiniciar la API:* tras `docker compose -f docker-compose.completo.yml restart api`, el registro de `ProcesoProgramadoService` confirmó `1 movimientos generados` (sin duplicar `Alquiler T309`) y `Suscripción T309` apareció en `/movimientos`.
    6. *Eliminar:* eliminados los dos recurrentes (`eliminados: 2`) desde el menú contextual de «Mis recurrentes».
  - **Restauración:** Parada la composición completa (`docker compose -f docker-compose.completo.yml down`) y restablecido el entorno de desarrollo (`docker compose up -d`, API y web en desarrollo).

- [ ] **T310** · Verificación contra la constitución
  `specs/005-gastos-V5/plan.md` §8 · Req: Principios I a IX · Dep: T304 a T309
  ✓ `plan.md` §8 se rehace con evidencias posteriores a la implementación, principio por principio, contra la constitución 1.3.0, como en la V4; las suites completas y `pnpm lint` pasan

- [ ] **T311** · Inventario de pendientes actualizado
  `specs/005-gastos-V5/pendientes-futuras-versiones.md` · Req: — (Principio IX) · Dep: T310
  ✓ Salen del inventario, con fecha y tarea, los seis puntos de la V5 (H-1 a H-6) y el ranking estático; el inventario pasa a la carpeta de la V6, como al cerrar la V3 y la V4, con su nota de alcance actualizada

---

## Puntos de control propuestos

Tareas que el revisor independiente revisa en cuanto se terminan, además de los
cierres de fase. Se configuran al preparar el flujo de agentes de la V5.

| Tarea | Por qué |
|---|---|
| **T274** | Todas las fechas de los recurrentes salen de esta función. Un error de calendario genera movimientos en días equivocados sin que nadie lo note |
| **T279** | La generación toca datos de todas las personas sin sesión: concurrencia, duplicados y el Principio I ampliado (1.3.0) |
| **T282** | El «Resto» y los porcentajes en SQL, con grupos propios y desactivados: lo que más fácil empuja a sumar en el cliente |
| **T287** | El componente de gráficos fija cómo se viste ECharts, su carga diferida y el presupuesto, y la regla de convertir a número solo para la geometría |

---

## Trazabilidad

Cada requisito nuevo o modificado de la V5 tiene tareas asignadas. Los que no
cambian los cubren las tareas de versiones anteriores y los vigilan sus
pruebas, que tienen que seguir pasando en cada fase.

| Requisitos | Grupo | Tareas |
|---|---|---|
| RF-200 | Limpieza de sesiones | T284, T285 |
| RF-189 | Análisis con un gráfico cada vez | T293, T294, T295 |
| RF-201, RN-026 | Balance de movimientos | T281, T290, T294 |
| RF-202, RF-203 | Análisis por grupo | T282, T291, T295, T307 |
| RF-204, RF-205 | Detalle al tocar y tabla oculta | T287, T288, T294, T295 |
| RF-206 (retirado, AJ-19) | Minigráfico | T281, T296 |
| RF-192, RN-025, RN-027 | Grupos con más gasto | T282, T297, T311 |
| RF-033 | Recalcular tras cambios | T293 |
| RF-035 | Menú del avatar | T298 |
| RF-207 | Movimientos generados | T271, T277, T302 |
| RF-208 | «Repetir» | T277, T301 |
| RF-209 a RF-214 | Recurrentes | T270, T275, T276, T299, T300 |
| RF-215, RF-216, RN-028, RN-029 | Generación | T274, T279, T285 |
| RF-217 | Ventana «Mis recurrentes» | T298, T300 |
| RF-218 | Baja de cuenta | T280 |
| RF-166 a RF-169 | Categorías con recurrentes | T278, T303 |
| RF-134 | Excepciones de escritorio | T296, T297, T305 |
| RN-030 | Límite de recurrentes | T275, T277, T300, T301 |
| CE-005, CE-008, CE-012 a CE-015 | Criterios de éxito | T274, T279, T283, T304, T305, T306 |
| D-44 a D-48 | Decisiones técnicas | T273, T274, T279, T281, T282, T285, T286, T287 |
| Principio I (1.3.0) | Procesos del sistema | T279, T280 |
