# Sesiones de la V6

Lo lee la skill `construir-sesion` (apartado 1), con la V6 como versión activa
en `flujo-desarrollo/flujo.config.json`. Las rutas son relativas al
repositorio. Las fases van de la 34 a la 39 y las tareas de T312 a T337
(`specs/006-gastos-V6/tasks.md`).

**Formas de los documentos** (DP-70, DP-131):

- `spec.md`, `research.md` y `plan.md` de `specs/006-gastos-V6/` **solo recogen
  lo que cambia** respecto a la V5 (`specs/005-gastos-V5/`), que se apoya en la
  V4, la V3 y la V2. Lo que no aparece en la V6 búscalo en esas versiones antes
  de suponer que no existe.
- **`contracts/openapi.yaml` de la V6 es completo** y es el vigente. Los de la
  V5 y la V2 son histórico: no los uses.
- **`data-model.md` vigente es el de la V5**, completo. La V6 no lo cambia.
- **`DESIGN.md` 3.3.0**, completo, es la referencia de todo lo visual, textos
  incluidos (§11; los de la V6, en §11.4).

**En toda la V6:**

- Se tocan la API, el contrato, `packages/shared`, la web, el `Dockerfile` de la
  API y las composiciones.
- **No hay migraciones ni cambios en `schema.prisma`.** Si algo te pide una, o
  `prisma migrate reset`, para y díselo a la persona.
- Dependencias: solo `write-excel-file` 4.1.4, con versión exacta, en T313.
  Ninguna para leer Excel en las pruebas: `node:zlib`.
- **Ningún importe pasa a número**, salvo en `Grafico`, solo para la geometría
  (D-44), y en `celdaImporte`, solo para escribir la celda de un Excel
  (constitución 1.4.0, D-50). Totales, desglose, «Sin categoría» y porcentajes
  salen de SQL.
- **Fechas de negocio como cadena `YYYY-MM-DD`**; nunca `Date` ni
  `toISOString()` para una fecha de un periodo de «Análisis» ni de un Excel.
- **Neon solo en T330 y T331.** Sus cadenas de conexión las da la persona en la
  terminal; nunca en el `.env`, en un fichero del repositorio ni en una
  constancia. Las pruebas nunca contra Neon.
- Lo que tocas en la web sigue `DESIGN.md` 3.3.0, sin valores arbitrarios, y se
  comprueba a 360, 1024 y 1280 px, con teclado y con movimiento reducido.

| Sesión | Tareas | Fase | Puntos de control | ¿Cierra fase? |
|---|---|---|---|---|
| 1 | T312–T315 | 34 | T313 | **Sí, fase 34** |
| 2 | T316–T319 | 35 | T316 | **Sí, fase 35** |
| 3 | T320–T323 | 36 | T320 | **Sí, fase 36** · antes, la cuenta de revisión con datos |
| 4 | T324–T327 | 37 | — | **Sí, fase 37** |
| 5 | T328–T331 | 38 | T329 | **Sí, fase 38** · paradas de la persona en T330 y T331 |
| 6 | T332–T337 | 39 | — | **Sí, fase 39** |
| 7 | Registro de menores | — | — | Cierra la V6 |

---

## Sesión 1 · Fase 34, base (T312–T315)

**Leer:** `specs/006-gastos-V6/plan.md` §1, §2.1, §2.2 y §7, `research.md` de la
V6, D-49 y D-50, y en el contrato de la V6 las rutas nuevas y los esquemas
`FechaMasAntigua`, `LineaDesglose` y `DesglosePorCategoria`.

- T312: tipos de `packages/shared` con los nombres y formas del contrato de la
  V6; importes y porcentajes como cadena.
- T313: `write-excel-file` 4.1.4 con `pnpm --filter api add -E`.
  **`celdaImporte` es la única conversión de un importe a número en la API.**
  Fechas como número de serie con enteros, **sin `Date`**; los casos esperados
  de la prueba, escritos a mano. Un texto con `=` al principio sigue siendo
  texto. `leer-xlsx.ts` con `node:zlib`, sin biblioteca.
- T314: una sola `formatearImporte`, sin `number`.
- T315: la ruta, antes de `:codPublico` en el controlador.

## Sesión 2 · Fase 35, API de desglose y exportación (T316–T319)

**Leer:** el contrato de la V6 (`/analisis/desglose`,
`/analisis/desglose/exportacion` y `/movimientos/exportacion`), `plan.md` §3 y
§7, `research.md` de la V6, D-50 y D-51, y RF-223 a RF-230, RF-232 y RN-032 de
la spec de la V6.

**Antes de T317: corrige el menor M-01** del registro
`specs/006-gastos-V6/revisiones-v6/menores-V6.md` (decidido por la persona el
2026-12-06, sin esperar a la sesión 7). `leer-xlsx.ts` tiene que reconocer las
celdas autocerradas (`<c … />`) como vacías y colocar cada celda por la columna
de su atributo `r`, no por su orden de aparición, con una prueba de la propia
utilidad con una celda vacía en medio de una fila. Es lo que usan las pruebas de
T317 y T318 para comprobar las celdas vacías. Commit propio:
«T313: leer-xlsx reconoce las celdas vacías y las coloca por columna (revisión
menores)», y en el registro su Estado pasa a «Corregido · <hash corto>».

- **T316: `GROUPING SETS`** sobre los niveles de `v_categoria_plana`. Importes,
  lo directo, porcentajes y orden en SQL; **el servicio solo anida**. CE-016
  compara en SQL o con `Decimal`.
- **T317: reutiliza** los fragmentos de filtro, búsqueda y orden de
  `lista.repository.ts`; no copies la consulta. Las pruebas de la lista pasan
  sin cambios.
- El signo de los gastos, en SQL o sobre la cadena. Sin filas, `204`.
- CE-017, leyendo el fichero generado.
- T319: las cuatro rutas nuevas con dos personas.

## Sesión 3 · Fase 36, periodo y teclado en la web (T320–T323)

**Leer:** `DESIGN.md` §8.6, §8.11, §8.25, §11.4 y §13, `plan.md` §2.3, §2.5,
§4.1 y §4.4, `research.md` de la V6, D-52, y RF-189, RF-219 a RF-222, RF-231,
RN-026 y RN-031 de la spec de la V6.

**Antes de T320: llena la cuenta de revisión** (decidido el 2026-12-06, guía
de la V6). Con la sesión de `.playwright-cli/estado-revisor.json`, desde la
web o con la API en local, y sin escribir sus credenciales en ningún fichero:

- al menos **8 grupos de gasto y 4 de ingreso** con movimientos;
- en **3 grupos de gasto**, movimientos en varias categorías y subcategorías, y
  en uno de ellos, además, movimientos apuntados solo en el grupo (para ver
  «Sin categoría»);
- **un grupo con todo apuntado solo en el grupo** (no se despliega);
- **una categoría propia** con una subcategoría propia y movimientos;
- movimientos repartidos en **al menos 14 meses**, hasta hoy, y varios en los
  últimos 31 días;
- **una descripción que empiece por `=`**.

Son datos de la base local, solo para revisar. **No es una tarea**: no lleva
commit ni constancia en `tasks.md`. Al terminar, guarda de nuevo la sesión en
`.playwright-cli/estado-revisor.json` y dile a la persona que está hecho.

- **T320: funciones puras** con el día del dispositivo, sin `toISOString()`.
  Bordes de RN-031: 12 meses justos y 13, 31 días justos y 32.
- Los gráficos cambian **solo al aplicar**; cerrar el panel descarta.
- El periodo no se guarda en ningún sitio salvo en la dirección del tablón.
- T323: los grupos de los formularios pasan a `app-chip`, con el mismo aspecto
  y los mismos `data-testid`.

## Sesión 4 · Fase 37, tablón y exportación en la web (T324–T327)

**Leer:** `DESIGN.md` §8.5, §8.6, §8.9, §8.26, §8.27, §11.4 y §13, `plan.md`
§2.3, §2.4, §2.5, §4.2 y §4.3, `research.md` de la V6, D-50 y D-52, y RF-223 a
RF-229, RF-232 y RN-032 de la spec de la V6.

- La descarga, con `HttpClient`, para que pase por el interceptor de sesión.
- El tablón es una ruta hija (`analisis/detalle`) y al recargar conserva tipo y
  periodo, también en el gráfico de debajo.
- **El tablón no calcula nada** y no lleva colores de grupo.
- La ventana de exportar no muestra el filtro de fechas ni lo cambia.

## Sesión 5 · Fase 38, preparación del despliegue (T328–T331)

**Leer:** `plan.md` §5 y `research.md` de la V6, D-53, D-54 y D-55.

- T328: la base de desarrollo conserva sus datos; compara `docker compose
  config` antes y después.
- **T329: la etapa final de la API no cambia.** El migrador ejecuta
  `migrate deploy` y `db seed`, nunca `reset`. CE-018 sobre una base vacía
  **local y nueva**, no sobre la de desarrollo.
- **T330 y T331 tocan Neon. Para antes de empezar T330** y pide a la persona
  que te dé las cadenas de conexión en la terminal. No las escribas en ningún
  fichero ni en la constancia.
- **Antes de vaciar cada base**, enséñale lo que contiene con consultas de solo
  lectura y **para** hasta su confirmación expresa: una para desarrollo y otra,
  distinta, para producción. Anota en la constancia que la diste.
- Producción se comprueba solo con consultas de solo lectura. No arranques la
  aplicación contra ella.

## Sesión 6 · Fase 39, cierre (T332–T337)

**Leer:** `specs/006-gastos-V6/plan.md` §7 y §8.

- T332: cada escenario nuevo con al menos una prueba que pase y la
  correspondencia anotada.
- T333 se mide **en navegador real**, con una descarga real de cada fichero
  abierta en una hoja de cálculo; anota el método.
- T334: auditoría de web-design-guidelines; descarta solo las reglas de
  `DESIGN.md` §10.5.
- T335: composición completa con `--build`.
- T336 rehace `plan.md` §8 con evidencias reales contra la constitución 1.4.0,
  con los diez principios.
- T337: el inventario pasa a la carpeta de la V7 con `git mv`, en un commit
  propio, y después se actualiza.

## Sesión 7 · Hallazgos menores

**Leer:** `specs/006-gastos-V6/revisiones-v6/menores-V6.md` y, para cada fila,
el informe de su columna Informe.

**Decisiones de la persona sobre menores ya registrados:**

- **M-03:** «No aplica · arreglo de la prueba de la V5 pedido por la
  responsable el 2026-12-06».
- **M-08:** «No aplica · documentación corregida en ad44e99»; el código no
  cambia.
- **M-13:** se corrige. En móvil, al recargar o abrir directamente
  `analisis/detalle`, la pantalla principal queda en «Análisis» (RF-225 de la
  spec 6.0.1, `DESIGN.md` 3.3.1 §8.26), con su prueba.

- Solo después de que la sesión 6 haya quedado aprobada.
- El procedimiento está en el apartado 8 de la skill `construir-sesion`.
- Cada corrección en el commit de la tarea afectada, con `(revisión menores)`.
  No es alcance nuevo: no hay tareas nuevas en `tasks.md`.
- Un menor que ya no aplica se marca, no se «arregla».
- Cada corrección lleva sus pruebas en el mismo commit.
- Los de formato de commit se marcan «No aplica · el historial no se
  reescribe».
- Si el registro es largo, se parte en bloques por zonas, cada uno en una
  conversación nueva, y solo el último lanza `verificacion menores`. Los
  bloques se añaden aquí antes de empezar.
