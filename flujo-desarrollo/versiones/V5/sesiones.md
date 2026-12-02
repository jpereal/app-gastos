# Sesiones de la V5

Lo lee la skill `construir-sesion` (apartado 1), con la V5 como versión activa
en `flujo-desarrollo/flujo.config.json`. Las rutas son relativas al
repositorio. Las fases van de la 27 a la 33 y las tareas de T270 a T311
(`specs/005-gastos-V5/tasks.md`).

**Dos formas de documento** (DP-70, DP-98):

- `spec.md`, `research.md` y `plan.md` de `specs/005-gastos-V5/` **solo recogen
  lo que cambia** respecto a la V4 (`specs/004-gastos-V4/`), que se apoya en la
  V3 y la V2. Lo que no aparece en la V5 búscalo en esas versiones antes de
  suponer que no existe.
- **`data-model.md` y `contracts/openapi.yaml` de la V5 son completos** y son
  los vigentes. Los de la V2 son histórico: no los uses.
- **`DESIGN.md` 3.2.0**, completo, es la referencia de todo lo visual, textos
  incluidos (§11).

**En toda la V5:**

- Se tocan la API, la base de datos, el contrato, `packages/shared` y la web.
- **Las migraciones solo añaden y se aplican sin reset**, sobre la base de
  desarrollo tal como esté. Si algo te pide `prisma migrate reset`, para y
  díselo a la persona.
- Dependencias: solo las de `plan.md` §1, con versión exacta, en T273 y T286.
- **Ningún importe pasa a número**, salvo dentro de `Grafico` y solo para la
  geometría (D-44). Totales, «Resto», porcentajes y acumulados salen de la API.
- **Fechas de negocio como cadena `YYYY-MM-DD`**; nunca `Date` ni
  `toISOString()` para una fecha de un recurrente o de una ventana de
  «Análisis».
- Lo que tocas en la web sigue `DESIGN.md` 3.2.0, sin valores arbitrarios, y se
  comprueba a 360, 1024 y 1280 px, con teclado y con movimiento reducido.

| Sesión | Tareas | Fase | Puntos de control | ¿Cierra fase? |
|---|---|---|---|---|
| 1 | T270–T274 | 27 | T274 | **Sí, fase 27** |
| 2 | T275–T280 | 28 | T279 | **Sí, fase 28** |
| 3 | T281–T285 | 29 | T282 | **Sí, fase 29** |
| 4 | T286–T292 | 30 | T287 | **Sí, fase 30** |
| 5 | T293–T297 | 31 | — | **Sí, fase 31** |
| 6 | T298–T303 | 32 | — | **Sí, fase 32** |
| 7 | T304–T311 | 33 | — | **Sí, fase 33** · parada de la persona en T307 |
| 8 | Registro de menores | — | — | Cierra la V5 |

---

## Sesión 1 · Fase 27, datos y base (T270–T274)

**Leer:** `specs/005-gastos-V5/data-model.md` §5.2, §5.5, §10 y §11.3,
`plan.md` §1 y §2.1, y `research.md` de la V5, D-45, D-47 y D-48.

- **T270 y T271: migraciones que solo añaden, sin reset.** Antes de cada una,
  `schema.prisma`. Los índices parciales (`idx_recurrente_vivo`,
  `uq_movimiento_generado`), a mano con `--create-only`. Después,
  `prisma migrate dev` no propone nada.
- T272: tipos de `packages/shared` con los nombres y formas del contrato de la
  V5; importes y porcentajes como cadena.
- T273: `@nestjs/schedule` 12.0.4 con `pnpm --filter api add -E`.
  `PROCESO_PROGRAMADO_ACTIVO` a `false` en las pruebas e2e.
- **T274: sin `Date` ni zona horaria**, con año, mes y día como enteros. Los
  casos esperados de la prueba, escritos a mano.

## Sesión 2 · Fase 28, API de recurrentes (T275–T280)

**Leer:** el contrato de la V5 (`/recurrentes` y el alta de `/movimientos`),
`data-model.md` §5.5 y §8, `plan.md` §3.1 y §3.4, `research.md` de la V5 D-47,
y RF-166 a RF-169, RF-207 a RF-218 y RN-028 a RN-030 de la spec de la V5.

- El límite de 50, con la fila de la persona bloqueada (D-26), y una prueba con
  dos altas **simultáneas**.
- «Repetir»: movimiento y recurrente en la misma transacción; con el límite
  superado, nada.
- Terminados y eliminados **no se borran**: se marcan con su estado.
- **T279: avanza desde `generado_hasta`, nunca busca huecos.** `SKIP LOCKED` y
  `ON CONFLICT DO NOTHING`. Las pruebas de dos ejecuciones simultáneas y de dos
  personas son obligatorias. «Hoy» sale de la base en hora de España.
- Categorías: los cuatro casos de `data-model.md` §8 con recurrentes, en la
  transacción de la rama.

## Sesión 3 · Fase 29, análisis y proceso (T281–T285)

**Leer:** el contrato de la V5 (`/analisis`), `data-model.md` §5.4, `plan.md`
§3.2 y §3.3, y `research.md` de la V5, D-45, D-46 y D-48.

- SQL parametrizado; la unidad de `date_trunc`, de una lista cerrada.
- El balance devuelve **todos** los periodos, también a cero.
- **T282: agrupa por `cod_categoria_n1`** de `v_categoria_plana`, nunca por la
  categoría del movimiento. «Resto» y porcentajes en SQL.
- T283 compara cadenas o `Decimal`, nunca `number`.
- La limpieza no toca familias vivas ni sus tokens usados.
- El proceso no se ejecuta en las pruebas e2e.

## Sesión 4 · Fase 30, base del frontend (T286–T292)

**Leer:** `DESIGN.md` §3.3, §8.6, §8.22 y §8.23, `plan.md` §2.3 y §4.1, y
`research.md` de la V5, D-44.

- `echarts` 6.1.0 y `ngx-echarts` 21.0.0 con `pnpm --filter web add -E`.
  **`ngx-echarts` 22 no.**
- Solo piezas de `echarts/core`; **nunca** `import` de `echarts` entero. ECharts
  fuera del paquete inicial, con los tamaños de `ng build` anotados en T286.
- `Grafico` lee los colores de las variables CSS; ninguno escrito en
  TypeScript. Sin animación.
- **La conversión a número, solo para la geometría.** La etiqueta, la leyenda y
  la tabla usan la cadena de la API.
- `ventanas-analisis` sin `toISOString()`.

## Sesión 5 · Fase 31, pantalla principal (T293–T297)

**Leer:** `DESIGN.md` §8.2, §8.3, §8.6, §8.22, §11.3 y §13, `plan.md` §2.5 y
§4.2, y RF-033, RF-189, RF-192 y RF-201 a RF-206 de la spec de la V5.

- Al entrar: «Balance de movimientos», Mensual y Gastos. **Cambiar de gráfico
  no reinicia** la temporalidad ni el tipo. Nada en la dirección.
- Colores de grupo solo en el gráfico circular.
- El minigráfico y el ranking, solo en escritorio; el minigráfico no se anuncia
  ni recibe el foco.
- La constante estática del ranking de la V4 desaparece.

## Sesión 6 · Fase 32, recurrentes en la web (T298–T303)

**Leer:** `DESIGN.md` §8.1, §8.5, §8.24, §9.2, §9.3, §9.7, §11.1 y §11.3,
`plan.md` §2.4, §2.5 y §4.3, y RF-035, RF-166 a RF-168 y RF-207 a RF-217 de la
spec de la V5.

- Rutas de «Mis recurrentes» dentro de la ruta de diseño, con el guardián de
  descarte en el alta y la edición. Ninguna pantalla escucha Escape ni pregunta
  por su cuenta.
- «Repetir» solo en el alta; encenderlo cuenta como cambio sin guardar.
- Reanudar con la categoría desactivada: un solo `PATCH` con la categoría nueva
  y `enPausa: false`.
- Textos de `DESIGN.md` §11.1 y §11.3, sin improvisar.

## Sesión 7 · Fase 33, cierre (T304–T311)

**Leer:** `specs/005-gastos-V5/plan.md` §7 y §8.

- T304: cada escenario nuevo con al menos una prueba que pase y la
  correspondencia anotada.
- T305 se mide **en navegador real**; anota el método y lo que no has podido
  comprobar.
- **T307 la decide la persona responsable.** Prepara datos que llenen los 14
  grupos de gasto y los 9 de ingreso, deja la aplicación en marcha y **para**
  para que revise la paleta. Lo que decida, en `DESIGN.md` §3.3 y DP-111; si
  cambia algún color, se vuelve a pasar el validador.
- T308: auditoría de web-design-guidelines; descarta solo las reglas de
  `DESIGN.md` §10.5.
- T309: composición completa con `--build` y `PROCESO_PROGRAMADO_ACTIVO=true`.
- T310 rehace `plan.md` §8 con evidencias reales contra la constitución 1.3.0.
- T311: el inventario retira los seis puntos de la V5 y el ranking estático, y
  pasa a la carpeta de la V6.

## Sesión 8 · Hallazgos menores

**Leer:** `specs/005-gastos-V5/revisiones-v5/menores-V5.md` y, para cada fila,
el informe de su columna Informe.

- Solo después de que la sesión 7 haya quedado aprobada.
- El procedimiento está en el apartado 8 de la skill `construir-sesion`.
- Cada corrección en el commit de la tarea afectada, con `(revisión menores)`.
  No es alcance nuevo: no hay tareas nuevas en `tasks.md`.
- Un menor que ya no aplica se marca, no se «arregla».
- Cada corrección lleva sus pruebas en el mismo commit.
- **Va en tres bloques**, en este orden y cada uno en una conversación nueva.
  Solo el último lanza `verificacion menores`.

| Bloque | Zona | Menores, en orden |
|---|---|---|
| 1 | API, tipos compartidos y documentos | M-01, M-03, M-07, M-08, M-09, M-10, M-11, M-33, M-35, M-37 y los de formato de commit: M-02, M-04, M-06, M-12 y M-32 |
| 2 | Componentes compartidos de la web | M-13, M-14, M-15, M-16, M-17, M-18, M-19, M-20, M-21 y M-24 |
| 3 | Pantalla principal y recurrentes en la web | M-22 (con M-25), M-23, M-26, M-27, M-28, M-29, M-30, M-31 y, al final, M-36 |

- **Los cinco de formato de commit** se marcan «No aplica · el historial no se
  reescribe». No se cambia ningún commit ya hecho.
- **M-35 va después de M-08:** la prueba de M-08 es la evidencia que le falta.
- **M-36 va el último:** la constancia de T308 tiene que decir cómo ha quedado
  cada menor de diseño.
- **Ninguna prueba llama a `generarPendientes` con un día que no ha llegado:**
  recorre toda la base de desarrollo. Para eso está `procesarRecurrente`, con el
  recurrente de la propia prueba (revisión F33, H-05).
