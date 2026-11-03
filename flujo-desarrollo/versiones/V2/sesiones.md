# Sesiones de la V2

Lo lee la skill `construir-sesion` (apartado 1), con la V2 como versión activa
en `flujo-desarrollo/flujo.config.json`. Las rutas son relativas al repositorio. Las fases van de la 8 a la 14 y las
tareas de T110 a T191 (`specs/002-gastos-V2/tasks.md`).

| Sesión | Tareas | Fase | Puntos de control | ¿Cierra fase? |
|---|---|---|---|---|
| 1 | T110–T122 | 8 | T115 | No |
| 2 | T123–T132 | 8 | T126 | **Sí, fase 8** |
| 3 | T133–T138 | 9 | — | No |
| 4 | T139–T144 | 9 | — | **Sí, fase 9** |
| 5 | T145–T151 | 10 | T146 | **Sí, fase 10** |
| 6 | T152–T157 | 11 | T154 | No |
| 7 | T158–T163 | 11 | T161, T163 | **Sí, fase 11** |
| 8 | T164–T169 | 12 | — | No |
| 9 | T170–T174 | 12 | — | **Sí, fase 12** |
| 10 | T175–T181 | 13 | — | **Sí, fase 13** |
| 11 | T182–T191 | 14 | T182 | **Sí, fase 14** |
| 12 | Registro de menores | — | — | Cierra la V2 |

---

## Sesión 1 · Fase 8, base de datos (T110–T122)

**Leer:** `specs/002-gastos-V2/data-model.md` completo, sobre todo §4 y §11.

- Se desarrolla contra el PostgreSQL local de `docker-compose`. **No toques la
  rama `dev` de Neon.**
- **T110 incluye un `prisma migrate reset`.** Para, di el comando y la base, y
  espera un sí expreso. Es el único reset previsto.
- Las doce migraciones de la V1 no se tocan. Las nueve nuevas, en el orden de
  `data-model.md` §11.2, una por tarea.
- Antes de cada migración, actualiza `schema.prisma` en lo expresable; lo demás
  con `--create-only` y SQL a mano.
- Las migraciones 13 y 16 deben **fallar** si hay movimientos: ni valores por
  defecto ni reasignaciones.
- El catálogo de la migración 19 se genera desde los JSON de
  `specs/002-gastos-V2/`, no a mano.
- Las migraciones usan `DATABASE_URL_UNPOOLED`.

## Sesión 2 · Fase 8, adaptación de la V1 (T123–T132)

**Leer:** `CONVENTIONS.md`, `specs/002-gastos-V2/plan.md` §14 y las rutas de
movimientos y catálogos del contrato.

- No añade funcionalidad: la V1 sigue funcionando igual sobre el esquema nuevo.
- Renombrar con `git mv`: `gastos/` → `movimientos/`, `categoria-iconos.ts` →
  `shared/iconos.ts`. Después no queda «gasto» en nombres de dominio, salvo el
  valor de tipo.
- Un movimiento se busca por `cod_publico` **y** `id_user` a la vez.
  Inexistente, ajeno y mal formado: el mismo `404`.
- `id_movimiento` no sale en ninguna respuesta.
- `GET /categorias` filtra `id_user IS NULL`.
- Hasta la fase 9, el alta envía `tipoMovimiento: 'gasto'`.

## Sesión 3 · Fase 9, backend del resumen e iconos (T133–T138)

**Leer:** la ruta `/movimientos/resumen` del contrato, `plan.md` §4.3 y
`DESIGN.md` §10.

- El balance se resta **en SQL**. Nadie más suma ni resta importes.
- `agrupar=total` devuelve siempre un periodo, con `"0.00"` si no hay datos.
- Signo sobre la cadena: `+`, `−` (U+2212) o ninguno si es cero. Nada de
  `Number()` ni `parseFloat()`.
- T136: los 34 iconos de `DESIGN.md` §10 (1,75 px; la anilla del llavero a
  1,1 px; Ventas sin símbolo de moneda) y sus dos pruebas. Sin bibliotecas.

## Sesión 4 · Fase 9, panel e ingresos (T139–T144)

**Leer:** `DESIGN.md` completo, sobre todo §12, y `plan.md` §8.5.

- No hay pantallas de referencia de la V2: los valores salen de `DESIGN.md` §12.
  Las de `design/screens/` son de la V1.
- El color marca el **tipo**, nunca el importe. El de error no se usa para
  gastos.
- El balance es la cifra protagonista, con signo; ingresos y gastos sin signo.
- El botón de alta abre dos `<button>` reales de 44 px; se cierra al pulsarlo,
  al tocar fuera y con Escape.
- En el alta el tipo no se puede cambiar.
- Estado vacío solo sin **ningún** movimiento.

## Sesión 5 · Fase 10, lista continua (T145–T151)

**Leer:** `plan.md` §7.2, `research.md` D-20 y `DESIGN.md` §12.4.

- Orden y cursor con los **tres** criterios: `fecha_movimiento`, `created_at`,
  `cod_publico`; continuación por comparación de tupla, parametrizada.
- 21 filas para devolver 20; sin desplazamiento ni total.
- Cursor mal formado → `400`, nunca `500`. El cursor no se firma (D-20).
- Respuestas de una generación anterior se descartan.
- `formatearCabeceraDia` opera sobre la cadena, sin `new Date()`.
- Sin dependencias: `IntersectionObserver`.

## Sesión 6 · Fase 11, base de categorías propias (T152–T157)

**Leer:** las rutas de `/categorias/propias` e `/iconos` del contrato,
`plan.md` §4.4 y `research.md` D-22 y D-26.

- Toda escritura empieza, dentro de la transacción, con
  `SELECT 1 FROM f_usuario WHERE id_user = $1 FOR NO KEY UPDATE`, y comprueba las
  reglas **después**.
- Ninguna ruta acepta identificador de usuario; una categoría ajena es
  inexistente.
- El límite de 100 por tipo cuenta las desactivadas.
- Nombres frente a las hermanas del sistema y las propias activas, sin
  mayúsculas ni acentos.
- El alta de una rama se valida entera antes de escribir.

## Sesión 7 · Fase 11, operaciones de rama y filtros (T158–T163)

**Leer:** el `PATCH` y el `DELETE` de `/categorias/propias` del contrato y
`plan.md` §4.4.

- Un `codCategoria` del sistema o ajeno → `404`.
- Mover: profundidad, tipo, madre activa y que no sea de la propia rama. Icono
  obligatorio al subir a nivel 1; se descarta al bajar.
- Eliminar cuenta los movimientos **dentro** de la transacción; tres
  desenlaces; atómico.
- No hay ruta para desactivar directamente.
- Búsqueda y filtros contra las columnas de nivel de `v_categoria_plana`,
  filtrando por la dueña.

## Sesión 8 · Fase 12, servicio y pantalla (T164–T169)

**Leer:** `DESIGN.md` §12.10 y §12.11, `plan.md` §8.2 y §8.3.

- `CategoriasService` en `core/`, vacío al cerrar sesión.
- Selectores en memoria; una desactivada solo en filtros y solo con
  movimientos.
- La pantalla no muestra categorías del sistema como filas.
- Rejilla de 34 iconos solo si queda en nivel 1; `<button>` de 44 px con
  `aria-label`.
- Subcategorías con `FormArray` anidado, solo los niveles que caben.
- Errores de nombre y de límite bajo su campo, sin perder lo escrito.

## Sesión 9 · Fase 12, acciones (T170–T174)

**Leer:** `DESIGN.md` §12.11 y `plan.md` §8.4.

- Eliminar con movimientos: dos diálogos de dos botones; «Pasar y eliminar»
  inactivo sin destino.
- Botón secundario primero y acción después; la irreversible nunca por defecto.
- Al mover a nivel 1 se pide el icono; al dejarlo, se avisa de que se descarta.
- Ante `NOMBRE_REPETIDO` al reactivar, se pide otro nombre y se repite.
- El aviso de baja de cuenta menciona las categorías propias.

## Sesión 10 · Fase 13, detalle, edición y duplicado (T175–T181)

**Leer:** `DESIGN.md` §12.8 a §12.10, la ruta de duplicado del contrato y
`research.md` D-25.

- Edición sin cambios: no escribe ni toca `updated_at`.
- Una categoría desactivada se conserva si no se cambia.
- Cambiar el tipo vacía los selectores y no deja guardar sin categoría.
- El duplicado lo hace el servidor con la fecha del cliente; sin clave de
  idempotencia (RF-144).
- Tras duplicar se conservan búsqueda y filtros; tras alta, edición o baja, no.
- En consulta, solo los niveles asignados; en edición, los tres.

## Sesión 11 · Fase 14, cierre (T182–T191)

**Leer:** `specs/constitution.md` completo y `plan.md` §10.

- T182 a T186 verifican principios: no se desactivan, no se marcan como
  pendientes y no se simplifican.
- T182: **todas** las rutas, y las categorías propias en sus cuatro papeles.
- La prueba del ciclo de tokens de la V1 (T186) pasa **sin modificarla**.

## Sesión 12 · Hallazgos menores

**Leer:** `specs/002-gastos-V2/revisiones-v2/menores-V2.md` y, para cada fila,
el informe de su columna Informe.

- Solo después de que la sesión 11 haya quedado aprobada.
- El procedimiento está en el apartado 8 de la skill `construir-sesion`.
- Cada corrección en el commit de la tarea afectada, con `(revisión menores)`.
  No es alcance nuevo: no hay tareas nuevas en `tasks.md`.
- Un menor que ya no aplica se marca, no se «arregla».
- Cada corrección lleva sus pruebas en el mismo commit: ningún commit
  intermedio deja las pruebas rotas. Si una fila tiene varias tareas, usa la
  primera.
- **M-20 y M-47** solo señalan commits mal etiquetados: «No aplica · nota de
  trazabilidad; el historial no se reescribe».
- **M-03:** al quitar el `updatedAt` manual, una edición sin cambios sigue sin
  escribir ni tocar `updated_at` (T175) y una con cambios sí lo actualiza.
- **M-06, M-08, M-10 y M-33** son alcance sin requisito: se retiran, después de
  comprobar que nada los usa. De ellos depende que T191 quede sin excepciones.
- **M-23 antes que M-32:** primero la API dice qué nodo falla y después el
  formulario lo usa.

**Se hace en tres bloques**, cada uno en una conversación nueva. La persona
indica el bloque al invocarte («sesión 12, bloque 2»). Haz solo los menores de
tu bloque, en este orden, y deja los demás en Pendiente. Al terminar un bloque,
pasa la autocomprobación del paso 3 del apartado 8 y da el resumen del
apartado 7. **Solo el bloque 3 lanza `verificacion menores`.**

| Bloque | Área | Menores |
|---|---|---|
| 1 | API y `packages/shared` | M-06, M-08, M-03, M-09, M-15, M-21, M-22, M-23, M-24, M-25, M-27, M-41, M-42, M-20; M-49, añadido tras cerrar el bloque |
| 2 | Web: movimientos y núcleo | M-48, M-07, M-10, M-11, M-12, M-14, M-17, M-18, M-39, M-43, M-47 |
| 3 | Web: categorías y verificación | M-34, M-28, M-29, M-30, M-32, M-33, M-35, M-37; después, `verificacion menores` |

Si al empezar un bloque la autocomprobación no pasa, para y díselo a la
persona antes de tocar nada. Excepción conocida hasta que el bloque 2 corrija
M-48: sin la API arrancada, `pnpm --filter web test` termina con un rechazo no
manejado de `lista.component.spec.ts` aunque pasen todas las pruebas. Si es
ese el único error, no detiene los bloques 1 y 2.
