# Plan técnico — App de Control de Gastos, V5

**Feature:** `005-gastos-v5`
**Versión:** 5.0.0
**Fecha:** 2026-11-27
**Estado:** aprobado por la responsable del proyecto el 2026-11-27
**Base:** `specs/004-gastos-V4/plan.md` v4.0.0, que se apoya en los de la V3 y
la V2
**Documentos de referencia:** `spec.md` v5.2.1, `research.md` v5.0.0
(D-44 a D-48), `data-model.md` v5.0.0, `contracts/openapi.yaml` v5.0.0 y
`decisiones-previas.md` (DP-95 a DP-113) de esta carpeta, `DESIGN.md` 3.2.0 y
`specs/constitution.md` 1.3.0

> **Documento de cambios** (DP-70, DP-98). Recoge solo lo que la V5 cambia en
> cómo se construye el sistema. **Todo lo que aquí no aparece sigue como en los
> `plan.md` de la V4, la V3 y la V2**: estructura del repositorio, arquitectura,
> persistencia, sesión, estado del frontend, ventanas, controles propios y
> estrategia general de pruebas. Donde este documento dice algo, manda sobre
> los anteriores.
>
> A diferencia de la V4, **la V5 toca la API, la base de datos, el contrato y
> `packages/shared`**. El modelo de datos y el contrato vigentes son los de esta
> carpeta, completos (DP-98).

---

## 1. Contexto técnico

**Dependencias nuevas**, aprobadas el 2026-11-27 (D-44, D-45), con versión
exacta:

| Paquete | Versión | Dónde | Tipo | Para qué | Decisión |
|---|---|---|---|---|---|
| `echarts` | 6.1.0 | `apps/web` | ejecución | Gráficos de «Análisis» y minigráfico | D-44 |
| `ngx-echarts` | 21.0.0 | `apps/web` | ejecución | Directiva de Angular para ECharts, sin zona | D-44 |
| `@nestjs/schedule` | 12.0.4 | `apps/api` | ejecución | Proceso programado diario y al arrancar | D-45 |

Se instalan con `pnpm --filter web add` y `pnpm --filter api add`, con la
versión exacta (`-E`). **`ngx-echarts` 22 no**, porque exige Angular 22.
**Ninguna otra dependencia entra sin proponerla antes** (`AGENTS.md`).

**Base de datos:** dos migraciones nuevas, la 22 y la 23 (`data-model.md`
§11.3). Solo añaden, así que se aplican sobre la base de desarrollo **sin
reset**.

**Configuración:** una variable de entorno nueva, `PROCESO_PROGRAMADO_ACTIVO`
(D-48).

---

## 2. Mapa de cambios

### 2.1 Base de datos y tipos compartidos

| Pieza | Cambio | Decisión |
|---|---|---|
| `apps/api/prisma/schema.prisma` | Modelo `Recurrente`; `idRecurrente` y `fechaGeneracion` en `Movimiento`; relaciones inversas en `Usuario` y `Categoria` | `data-model.md` §10 |
| Migración 22 `v5_recurrentes` | `f_recurrente`, `CHECK`, índices (el parcial a mano), disparador de auditoría | `data-model.md` §5.5, §11.3 |
| Migración 23 `v5_movimiento_generado` | Columnas, clave foránea, `chk_movimiento_generado`, `uq_movimiento_generado` (parcial, a mano) | `data-model.md` §5.2, §11.3 |
| `packages/shared/src/movimiento.ts` | `generadoPorRecurrente` en el movimiento; `repetir` en la entrada | Contrato, Principio V |
| `packages/shared/src/recurrente.ts` (nuevo) | `Recurrente`, `RecurrenteEntrada`, `RecurrenteActualizacion`, `Periodicidad`, `MotivoPausa` | Contrato |
| `packages/shared/src/analisis.ts` (nuevo) | `BalancePorPeriodo`, `RepartoPorGrupo`, `Agrupacion` | Contrato |
| `packages/shared/src/categoria.ts` | `tieneRecurrentesEnRama`; contadores nuevos del resultado de eliminar | Contrato |
| `packages/shared/src/api.ts` | Código de error `LIMITE_RECURRENTES` | Contrato |

### 2.2 API

| Módulo | Dónde | Qué hace | Decisión |
|---|---|---|---|
| `recurrentes` (nuevo) | `apps/api/src/recurrentes/` | Controlador, servicio, repositorio y DTO de `/recurrentes`; límite de 50 con la fila de la persona bloqueada; `fechas-que-tocan.ts`, la función pura de RN-028; generación diaria | D-47, RF-209 a RF-217, RN-028 a RN-030 |
| `analisis` (nuevo) | `apps/api/src/analisis/` | Controlador y repositorio de `/analisis/balance` y `/analisis/grupos`, con SQL parametrizado | D-46, RF-192, RF-201, RF-202, RF-206 |
| `proceso-programado` (nuevo) | `apps/api/src/proceso-programado/` | `ScheduleModule.forRoot()` y `ProcesoProgramadoService` con las tareas de D-45; solo se registra con `PROCESO_PROGRAMADO_ACTIVO` | D-45, D-48 |
| `movimientos` | `apps/api/src/movimientos/` | «Repetir» en el alta, en la misma transacción que el recurrente; `generadoPorRecurrente` en el mapeador; el duplicado no hereda el enlace | RF-207, RF-208 |
| `categorias` | `apps/api/src/categorias/` | Los recurrentes cuentan como uso al eliminar; recategorizar, pasar los terminados a «Otros» y pausar al desactivar, en la transacción de la rama | RF-166 a RF-169, `data-model.md` §8 |
| `auth` | `apps/api/src/auth/refresh.repository.ts` | Método de limpieza de familias muertas de `refresh_token`, que llama el proceso | RF-200, D-45 |
| `config` | `apps/api/src/config/` | `PROCESO_PROGRAMADO_ACTIVO` en `env.ts` y `.env.example`; constantes `ZONA_HORARIA_PROCESO` y `DIAS_MARGEN_SESIONES` | D-48 |

### 2.3 Frontend: núcleo y compartidos

| Pieza | Dónde | Qué es | Decisión |
|---|---|---|---|
| Configuración de ECharts | `app.config.ts` | `provideEchartsCore({ echarts })` con las piezas de `echarts/core` de D-44 | D-44 |
| `Grafico` | `shared/grafico/` | Envoltorio de `ngx-echarts`: tokens leídos de las variables CSS, tipografía, sin animación, etiqueta flotante, teclado, `aria-hidden` | D-44, `DESIGN.md` §8.6 |
| `TablaOculta` | `shared/tabla-oculta/` | Tabla `sr-only` con `caption` | RF-205 |
| `Interruptor` | `shared/interruptor/` | `role="switch"` con `ControlValueAccessor` | `DESIGN.md` §8.23 |
| Ventanas de análisis | `shared/ventanas-analisis.ts` | Función pura: de la temporalidad y el día del dispositivo a `desde`, `hasta` y `agrupar` | RN-026, D-46 |
| Colores de grupo | `shared/colores-grupo.ts` | Token fijo por grupo del sistema y colores libres para los propios | RF-203, `DESIGN.md` §3.3 |
| Iconos | `shared/iconos.ts` | `arrows-clockwise`, `pause`, `play`, `chart-pie-slice` | `DESIGN.md` §12.2 |
| Estilos | `src/styles.css` | Tokens `grupo-1` a `grupo-14` y `grupo-resto` en `@theme` | `DESIGN.md` §3.3 |

### 2.4 Rutas

Se añaden a la ruta de diseño de la V4 (D-41), con las mismas reglas:

```
  ├─ 'recurrentes'                       → ventana: Mis recurrentes
  ├─ 'recurrentes/nuevo'                 → ventana: Mis recurrentes con el alta     [descarte]
  └─ 'recurrentes/:codPublico/editar'    → ventana: Mis recurrentes con la edición  [descarte]
```

`:codPublico` es el del recurrente. Un recurrente ajeno, inexistente o
terminado muestra la pantalla principal con la lista de «Mis recurrentes» y el
aviso de no encontrado, como el detalle de un movimiento (RF-194).

### 2.5 Pantallas

| Componente | Qué pasa |
|---|---|
| `dashboard`, sección «Análisis» | Pasa de dos huecos a la cabecera con selectores, «Balance de movimientos» y «Análisis por grupo» con sus chips, cada uno con su tabla oculta. El estado de los selectores vive en el componente, en señales, y no se guarda en la dirección |
| `dashboard`, indicadores | Minigráfico en la columna libre del año (solo escritorio) y ranking real desde `/analisis/grupos`, sin la constante de la V4 |
| Almacén de análisis (nuevo) | `features/movimientos/analisis.store.ts`, con señales: pide balance y reparto con las ventanas de RN-026 y descarta respuestas viejas con un contador de generación, como la lista (EM-031). Se recarga cuando el almacén de movimientos avisa de un cambio (RF-033) |
| `formulario` | Interruptor «Repetir» solo en el alta, con periodicidad, fecha de fin y ayuda; cuenta para los cambios sin guardar; error `LIMITE_RECURRENTES` |
| `lista` y detalle | Icono de repetición y línea «Registrado por un recurrente» |
| `recurrentes` (nueva) | `features/recurrentes/`: ventana con la lista por secciones, el menú ⋮, el alta y la edición en la misma ventana, pausa, reanudación con categoría desactivada y eliminación con confirmación; usa `Selector`, `CampoFecha`, `Chips`, `Menu`, `Insignia` y el guardián de descarte |
| Menú del avatar | «Mis recurrentes» entre «Mis categorías» y «Cerrar sesión» |
| `categorias`, eliminar | Textos según `tieneMovimientosEnRama` y `tieneRecurrentesEnRama` (`DESIGN.md` §11.1) |

---

## 3. Backend

### 3.1 Recurrentes (D-47)

- **CRUD** según el contrato. Todas las consultas filtran por `id_user` del
  token y por `cod_publico`. Uno ajeno, terminado o eliminado responde `404`.
- **Límite (RN-030):** crear, con «Repetir» o desde «Mis recurrentes», abre una
  transacción, bloquea la fila de la persona (`FOR NO KEY UPDATE`, D-26) y
  cuenta los recurrentes vivos antes de insertar.
- **Pausar y reanudar:** el `PATCH` con `enPausa`. Reanudar pone
  `generado_hasta` en ayer, según la hora de España y sin que retroceda si ya
  era posterior (`data-model.md` §5.5), y exige una categoría
  activa (RF-213).
- **Eliminar:** pasa a `eliminado`, sin tocar sus movimientos.
- **`fechas-que-tocan.ts`:** la función pura de D-47, sin `Date`, con su
  prueba de un año simulado (CE-015).
- **Generación:** el método `generarPendientes(hoy)` del servicio, que recorre
  los vivos con `SKIP LOCKED`, inserta con `ON CONFLICT DO NOTHING` y termina
  los vencidos. Recibe «hoy» para poder probarlo.

### 3.2 Análisis (D-46)

- `GET /analisis/balance`: valida `agrupar` contra una lista cerrada, comprueba
  el número de periodos y consulta con `generate_series`. Con `acumulado`, usa
  la función de ventana.
- `GET /analisis/grupos`: agrupa por `cod_categoria_n1` de `v_categoria_plana`
  con las categorías de la persona, numera con `ROW_NUMBER`, suma el «Resto» y
  calcula los porcentajes, todo en la misma consulta.
- Los importes y porcentajes salen como cadena (interceptor de decimales, como
  hasta ahora).

### 3.3 Proceso programado (D-45)

- Las tareas a las 00:15 de España y al arrancar llaman, por este orden, a
  `generarPendientes` y a la limpieza de sesiones, cada una en su `try`.
- **Registro de cada ejecución:** inicio, fin, cuántos movimientos generó,
  cuántos recurrentes terminó y cuántas familias borró. Sin datos de personas
  (Principio IV).
- Con `PROCESO_PROGRAMADO_ACTIVO=false`, el módulo no registra las tareas, y
  los métodos siguen disponibles para las pruebas.

### 3.4 Movimientos y categorías

- **Alta con `repetir`:** en una transacción, el bloqueo, el límite, el
  recurrente con `generado_hasta` igual a ayer y el movimiento enlazado con
  `fecha_generacion` igual a su fecha (`data-model.md` §5.5).
- **Duplicado:** la copia no lleva `id_recurrente`.
- **Eliminar una categoría propia:** amplía la transacción de la rama con la
  tabla de `data-model.md` §8. Al recategorizar, mueve primero los movimientos
  y los recurrentes, y después borra la rama.

---

## 4. Frontend

### 4.1 Gráficos (D-44)

- `Grafico` recibe por señales los datos con los importes como **cadenas de la
  API**, sin convertir. Los componentes de la pantalla principal le pasan esas
  cadenas tal como llegan y no operan con importes ni los convierten a número.
- **Solo `Grafico` convierte a número**, y solo para la geometría de la serie
  (D-44, revisión de D-24). La etiqueta flotante, la leyenda y la tabla oculta
  salen de las cadenas, nunca del valor convertido.
- `@defer (on viewport)` alrededor de la sección «Análisis» y del minigráfico,
  con el marcador de `DESIGN.md` §8.6 como `@placeholder`.
- La tabla oculta y la leyenda se pintan con Angular, no con ECharts.
- **Comprobar al cerrar la fase:** que el paquete inicial no crece con ECharts
  (el presupuesto de `angular.json` no avisa), y cuánto pesa el paquete
  diferido.

### 4.2 Análisis en la pantalla principal

- **Selectores:** el desplegable de gráfico con `Selector`, y la temporalidad y
  el tipo con `Chips` en modo `radiogroup` (`DESIGN.md` §8.11).
- **Estado:** `grafico`, `temporalidad` y `tipo` en señales del componente,
  con sus valores iniciales de RF-189 y RF-202. Cambiar de gráfico no los
  reinicia. Cruzar los 1024 px tampoco.
- **«Análisis por grupo»:** colores con `colores-grupo.ts` y estado sin datos
  con el texto de §11.3.
- **Sin ningún movimiento** (RF-041, DP-114): se sabe por `estaVacio` de
  `MovimientosStore`, el mismo estado que usa la lista, no por los datos de
  `/analisis`, que solo cubren la ventana elegida.
- **Ranking:** `/analisis/grupos` con el año en curso y `principales=5`; los
  nombres de los cinco primeros de `grupos`.

### 4.3 Recurrentes

- `features/recurrentes/` con su almacén de señales, como «Mis categorías».
- Alta y edición en la misma ventana (rutas hijas, §2.4), con el botón de
  volver y el guardián de descarte.
- Reanudar con la categoría desactivada abre la edición con el aviso. Guardar
  envía en un solo `PATCH` la categoría nueva y `enPausa: false`.
- Pausar y reanudar desde el menú muestran la notificación de §11.3.

---

## 5. Empaquetado y comprobación local

- **Imagen de la API:** sigue sin la CLI de Prisma (T107). El proceso
  programado corre dentro de la propia API.
- **Imagen de la web:** se comprueba que el paquete diferido de ECharts se
  sirve.
- **Composición completa:** `PROCESO_PROGRAMADO_ACTIVO=true`. En el recorrido
  final se comprueba que, al arrancar, la API genera los recurrentes del día.

---

## 6. Configuración y secretos

- **Nueva:** `PROCESO_PROGRAMADO_ACTIVO`, opcional, `true` por defecto, en
  `.env.example` y en la validación de `env.ts`. No es un secreto.
- La zona horaria y el margen de limpieza son constantes (D-48).

---

## 7. Pruebas

**Sin pérdidas:** ninguna suite baja de número. Las pruebas que cambian por el
contrato (`generadoPorRecurrente`, `tieneRecurrentesEnRama`, contadores de la
eliminación) se actualizan en la tarea que lo cambia.

**API, nuevas:**

- `fechas-que-tocan`: mensual y semanal a lo largo de un año simulado, días 29
  a 31, febrero bisiesto y no bisiesto, inicio y fin (CE-015).
- `generarPendientes`:
  - sin retroactivos, al reanudar y al crear con fecha pasada;
  - recuperación de días sin ejecutar;
  - un movimiento borrado a mano no vuelve;
  - termina los vencidos, también en pausa;
  - **dos ejecuciones simultáneas sin duplicados** (CE-014);
  - **dos personas sin cruzarse** (Principio I, 1.3.0).
- Rutas de `/recurrentes`: validaciones, `404` de ajeno, terminado o eliminado,
  límite de 50 con dos altas simultáneas, pausa y reanudación, edición sin
  tocar los generados.
- Alta con `repetir`: el movimiento y el recurrente en la misma transacción; el
  movimiento del día no se duplica al generar; el límite no deja nada a
  medias.
- Eliminar categoría: los cuatro casos de `data-model.md` §8 con recurrentes.
- `/analisis/balance`: todos los periodos con ceros, acumulado, límites y bordes
  de trimestre.
- `/analisis/grupos`: orden y empates, grupos propios y desactivados, «Resto»,
  porcentajes, persona sin movimientos.
- **CE-013:** por cada temporalidad, el total del reparto coincide al céntimo
  con la suma del balance.
- Limpieza de `refresh_token`: borra familias muertas pasado el margen y no
  toca una familia viva ni sus tokens usados (D-10).
- `aislamiento.spec.ts`: las rutas nuevas, con dos personas.
- `esquema.spec.ts`: las 23 migraciones sobre base vacía (Principio VII).

**Web, nuevas:**

- `ventanas-analisis`: las tres temporalidades en fechas límite (fin de año, 29
  de febrero, cambio de trimestre).
- `colores-grupo`: color fijo, colores libres para los propios, sin
  repetidos.
- `Grafico`: tokens leídos, `aria-hidden`, teclado.
- `Interruptor`: teclado, `aria-checked`, uso en formulario.
- Pantalla principal: valores iniciales, conservación al cambiar de gráfico,
  estados sin datos, tabla oculta, minigráfico y ranking solo en escritorio.
- «Repetir»: solo en el alta, cuenta como cambio, error de límite.
- «Mis recurrentes»: secciones, menú, pausa, reanudación con categoría
  desactivada y eliminación; descarte en alta y edición (CE-012).
- Icono y línea de los movimientos generados.
- `responsive.spec.ts`: «Mis recurrentes» y «Análisis» a 360, 1024 y 1280 px
  (CE-005).

**En navegador real**, al cierre: CE-005 con las pantallas nuevas, teclado en
los gráficos, movimiento reducido. Auditoría con web-design-guidelines en cada
fase de frontend (DP-92). **Revisión de la paleta de grupos con datos**
(DP-111).

---

## 8. Verificación contra la constitución (post-implementación)

Revisión de **T310** realizada el **2026-12-02** al término de la fase 33 de la V5.
Se evalúan los nueve principios de `specs/constitution.md` (**versión 1.3.0**) con
las evidencias reales obtenidas tras la implementación completa de la V5.

| Principio | Estado | Evidencias comprobadas |
|---|---|---|
| **I** · Aislamiento por usuario | Verificado | Toda ruta nueva (`/recurrentes`, `/analisis/balance`, `/analisis/grupos`) toma el usuario del `sub` del token verificado (`@Sujeto()`) y filtra por `id_user` y `cod_publico`, devolviendo `404` ante recursos ajenos. `apps/api/test/aislamiento.spec.ts` (**36 casos**) verifica el aislamiento entre personas en recurrentes y categorías propias, y `apps/api/test/analisis.spec.ts` (**29 casos**) lo verifica tanto para `/analisis/balance` como para `/analisis/grupos` (prueba de aislamiento de grupos añadida en M-08). En el proceso programado (ampliación 1.3.0), `generarPendientes` toma `id_user`, `cod_moneda` y `cod_categoria` del propio recurrente; `apps/api/test/recurrentes.spec.ts` prueba dos personas sin cruzarse y concurrencia sin duplicados (`SKIP LOCKED` y `ON CONFLICT DO NOTHING` sobre `uq_movimiento_generado`). |
| **II** · Secretos fuera del repositorio | Verificado | `PROCESO_PROGRAMADO_ACTIVO` no es un secreto, tiene valor por defecto `true` en `env.ts` (`apps/api/test/env.spec.ts`, **37 casos**) y está documentada en `.env.example`. `.env` permanece ignorado por Git y no entra en el historial. |
| **III** · Exactitud en los importes | Verificado | Series, acumulados, repartos, «Resto» y porcentajes se calculan en SQL (`AnalisisRepository`) y viajan como cadenas decimales; `importes.spec.ts` (**7 casos**) y `analisis.spec.ts` (CE-013, coherencia al céntimo entre balance y reparto con importes conflictivos en las 3 temporalidades) pasan completos. En el frontend, la conversión a `number` ocurre únicamente dentro de `GraficoComponent` (`conversor-geometria.ts`) para la geometría de ECharts; la etiqueta flotante, la leyenda y `TablaOcultaComponent` leen siempre la cadena de la API. |
| **IV** · Errores sin filtración | Verificado | `ErrorFilter` devuelve `{ codigo, mensaje, idCorrelacion }` con identificador opaco y convierte `403` en `404`; `LIMITE_RECURRENTES` (`409`), `CATEGORIA_DESACTIVADA` (`409`) y `CATEGORIA_NO_VALIDA` (`400`) no revelan datos internos ni de otras personas. `ProcesoProgramadoService` (`proceso-programado.service.spec.ts`, **9 casos**) registra recuentos con identificador de correlación sin exponer datos personales. |
| **V** · Contrato compartido | Verificado | `specs/005-gastos-V5/contracts/openapi.yaml` es el contrato completo vigente. Los tipos nuevos y modificados (`Recurrente`, `CrearRecurrente`, `ActualizarRecurrente`, `RespuestaBalanceAnalisis`, `RespuestaGruposAnalisis`, `generadoPorRecurrente`, `tieneRecurrentesEnRama`) viven en `packages/shared/src/` y los importan API y web sin duplicación. |
| **VI** · Mobile-first | Medido en navegador real | Comprobado en Chrome real con `playwright-cli` (T305, CE-005) a **360, 1024, 1280 y 1920 px** (y `1024×600`): `scrollWidth === clientWidth` en todas las vistas, gráficos, temporalidades y tipos (tras envolver `TablaOcultaComponent` en `div.sr-only`), controles ≥ 44 × 44 px (`ChipComponent` ampliado a 46 px con `after:-inset-1.5`), minigráfico y ranking «Grupos con más gasto» visibles solo desde 1024 px, navegación por teclado con flechas en gráficos y `prefers-reduced-motion: reduce`. Ninguna acción depende de gestos táctiles exclusivos. |
| **VII** · Migraciones versionadas | Verificado | Las migraciones 22 y 23 (`20261126000000_v5_recurrentes` y `20261126000001_v5_movimiento_recurrente`) solo añaden la tabla `f_recurrente`, las columnas anulables de `f_movimiento`, los índices parciales (`idx_recurrente_vivo`, `uq_movimiento_generado`) y el disparador de auditoría. `apps/api/test/esquema.spec.ts` (**41 casos**) verifica la aplicación reproducible de las 23 migraciones desde una base vacía. |
| **VIII** · La especificación precede al código | Verificado | Todas las tareas de T270 a T311 enlazan con requisitos de `spec.md` (RF-200 a RF-218, RN-025 a RN-030) y decisiones (`DP-95` a `DP-113`, `D-44` a `D-48`). La paleta definitiva de grupos quedó aprobada el 2026-12-02 en `DESIGN.md` §3.3 y `DP-111` (T307), y los escenarios de aceptación de la V5 tienen correspondencia automatizada en T304 (CE-008). |
| **IX** · Alcance fuera de versión registrado | Comprobado | Las exclusiones nuevas de la V5 están en `spec.md` §8 y el inventario de pendientes se actualiza en T311 retirando los seis puntos de la V5 (H-1 a H-6) y el ranking estático al pasar a `specs/006-gastos-V6/pendientes-futuras-versiones.md`. |

**Conclusión:** los nueve principios de la constitución 1.3.0 se cumplen tras la
implementación de la V5. Pasan `pnpm lint`, `pnpm --filter api typecheck`,
`pnpm --filter web typecheck`, `node scripts/comprobar-tokens.mjs` (0 usos heredados),
la suite completa de la API (**61 ficheros, 741 pruebas**) y la suite completa de la web
(**64 ficheros, 883 pruebas**), junto con la auditoría final de diseño (T308) y el recorrido
en la composición completa con `PROCESO_PROGRAMADO_ACTIVO=true` (T309).

**Excepción justificada:** ninguna. **Limitación conocida documentada:** paleta de 14
grupos aprobada con ΔE 5,5 en la pareja más justa para daltonismo, compensada por la
leyenda nominal de `DESIGN.md` §8.6 y la tabla oculta (`DP-111`, T307).

---

## 9. Deuda técnica

**Se cierra en la V5**, y al cerrarla sale de `pendientes-futuras-versiones.md`:

- Ranking estático (RN-025 de la V4).
- Limpieza periódica de `refresh_token` (EM-022).
- Informes gráficos, minigráficos, recurrentes y búsqueda de marcas (H-1 a
  H-6).

**Sigue abierta**, para la V6: Angular 21 fuera de soporte activo, sondas,
reset de Neon, conservación de datos en migraciones, EM-024, despliegue,
CORS, servicio `db` duplicado e instalación como aplicación.

**Nueva:**

- **Paleta de grupos provisional** (DP-111): se revisa con datos antes de
  cerrar la V5.
- **Versiones fijas** de ECharts, `ngx-echarts` y `@nestjs/schedule`: se
  actualizan a propósito, no de pasada.
- **El proceso corre dentro de la API:** en la V6 se decide si lo lanza el
  orquestador (D-45).

---

## 10. Fases propuestas para `tasks.md`

Continúan la numeración de la V4 (DP-97): fases desde la 27, tareas desde T270.

| Fase | Contenido | Por qué en este orden |
|---|---|---|
| **27** · Datos y base | `schema.prisma` y migraciones 22 y 23; tipos de `packages/shared`; `@nestjs/schedule`; `PROCESO_PROGRAMADO_ACTIVO`; `fechas-que-tocan` | Todo lo demás se apoya en el esquema y en los tipos |
| **28** · API de recurrentes | CRUD, límite, alta con `repetir`, `generadoPorRecurrente`, duplicado, categorías con recurrentes, `generarPendientes` | La pieza más grande de la API y la que más reglas tiene |
| **29** · API de análisis y proceso | `/analisis/balance` y `/analisis/grupos`; limpieza de sesiones; `ProcesoProgramadoService` | El proceso necesita la generación de la fase 28 |
| **30** · Base del frontend | ECharts y `ngx-echarts`; `Grafico`, `TablaOculta`, `Interruptor`; `ventanas-analisis`, `colores-grupo`; tokens de grupo; iconos | Los componentes antes que las pantallas (`DESIGN.md` §14) |
| **31** · Pantalla principal | «Análisis» con sus selectores y sus dos gráficos; minigráfico; ranking real; almacén de análisis | Depende de las fases 29 y 30 |
| **32** · Recurrentes en la web | «Mis recurrentes» con su alta, edición, pausa y eliminación; «Repetir» en el alta; icono y línea de los generados; menú del avatar; textos de eliminar categoría | Depende de las fases 28 y 30 |
| **33** · Cierre | CE-005 y CE-012 a CE-015; auditoría final; revisión de la paleta con datos; verificación contra la constitución; salida de los seis puntos del inventario | Al final, sobre la aplicación terminada |

**Puntos de control propuestos** (revisión inmediata de una tarea, como en la
V4):

- `fechas-que-tocan`, de la que dependen todas las fechas (CE-015).
- `generarPendientes`, con la concurrencia y las dos personas (CE-014,
  Principio I).
- `/analisis/grupos`, con el «Resto» y los porcentajes en SQL (CE-013).
- `Grafico` con ECharts: tokens, `@defer` y presupuesto.

Se fijan en `tasks.md`.

---

## 11. Qué no está en este documento

- Los valores visuales y los textos: `DESIGN.md` 3.2.0.
- El porqué de cada decisión técnica: `research.md` de esta carpeta.
- El esquema y el contrato: `data-model.md` y `contracts/openapi.yaml` de esta
  carpeta.
- El detalle de cada tarea y su criterio de terminación: `tasks.md`.
- Lo que no cambia: los `plan.md` de la V4, la V3 y la V2.
