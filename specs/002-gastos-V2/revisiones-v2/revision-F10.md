---
tipo: fase
objetivo: F10
rango: T145-T151
veredicto: CORREGIR
bloqueantes: 0
antes_siguiente_fase: 1
menores: 4
---

# Revisión F10 · T145-T151

## Resumen
He revisado los diez commits de la fase 10: de `50de37a` a `b892cb0`, incluidas las tres correcciones del punto de control T146. La consulta por cursor, el almacén con generaciones, el centinela, la cabecera de día y la agrupación cumplen lo que se les pide. `pnpm lint` pasa, `api test` pasa (375/375) y `web test` también (332/332). Queda un defecto real en la prueba de paginación (T147): no combina empates de fecha y `created_at` con mutaciones entre bloques, y su «duplicado» no se parece a un duplicado. Hay además cuatro menores.

## Hallazgos

### H-01 · Corregir antes de la siguiente fase · La prueba de paginación no combina empates totales con mutaciones, y su «duplicado» no es un duplicado
- **Tarea:** T147
- **Dónde:** `apps/api/test/paginacion.spec.ts:160-272` (en especial `:185-186`, `:224-228` y `:230-248`)
- **Qué falla:** son dos escenarios separados.
  - El primero (`:95-158`) usa 50 movimientos con la misma fecha y el mismo `created_at`, pero no hace ninguna escritura entre bloques.
  - El segundo sí escribe entre bloques, pero sus 40 movimientos tienen un `created_at` distinto cada uno (`NOW() - i minutes`). Por eso el desempate por `cod_publico` nunca se pone a prueba mientras hay mutaciones.

  Además:
  - El «duplicado» (`:230-248`) es un alta con fecha `2026-10-01` y `created_at` de hace 30 días. Un duplicado real (D-25) lleva la fecha del dispositivo y `created_at = now()`, y un `created_at` pasado no puede darse en una fila nueva.
  - La única baja borra el primer elemento del bloque 1. No se borra la fila que hace de cursor, ni una del grupo empatado, que son los casos propios del keyset.
- **Por qué importa:** el criterio de T147 y `plan.md` §10, conjunto 5, piden un único escenario: «con muchos movimientos de la misma fecha y el mismo `created_at`, y con altas, duplicados y bajas entre bloques, ningún movimiento existente se repite ni se omite» (RF-067, CE-010). La lista de la fase 10 de `REVIEW.md` y la propia habilidad de revisión piden comprobar justo esa combinación. Es uno de los conjuntos obligatorios que se vuelven a exigir en la fase 14.
- **Propuesta de solución:**
  - Hacer las mutaciones sobre un lote de movimientos que compartan fecha y `created_at`, con el cursor del bloque 1 cayendo dentro del grupo empatado.
  - Entre bloques, meter:
    - un alta y un duplicado con la forma real (la misma fecha del grupo o la de hoy, y `created_at` actual);
    - la baja de la fila que hace de cursor;
    - la baja de otra fila del grupo ya mostrada.
  - Recorrer hasta `siguienteCursor = null` y comprobar que todos los preexistentes que no se borraron aparecen exactamente una vez.

### H-02 · Menor · El cursor lleva las claves por duplicado y queda a 2 caracteres del máximo del contrato
- **Tarea:** T145
- **Dónde:** `apps/api/src/movimientos/cursor.ts:57-64` (codificación) y `:112-114` (decodificación)
- **Qué falla:** `codificarCursor` escribe cada valor dos veces, con las claves `f`/`c`/`p` y también con `fecha_movimiento`/`created_at`/`cod_publico`. `decodificarCursor` acepta además una tercera forma en camelCase.
  - Con `created_at` en el formato fijo de 27 caracteres que devuelve la consulta, el JSON ocupa 223 bytes y el cursor en base64url, 298 caracteres.
  - El contrato y el DTO fijan `maxLength: 300`. Cualquier cambio en el formato del instante (una zona `+00:00` en vez de `Z`, por ejemplo) haría que el servidor rechazara su propio cursor con `400`.
- **Por qué importa:** `plan.md` §7.2 y D-20 definen el cursor como `{"f", "c", "p"}`. Las claves de más y la tolerancia a tres nomenclaturas no tienen requisito (Principio VIII) y dejan el cursor con un margen de 2 caracteres frente al contrato.
- **Propuesta de solución:** codificar solo `f`, `c` y `p`, aceptar solo esas claves al decodificar y quitar de `DatosCursor` y `CursorMovimiento` las variantes que dejan de usarse.

### H-03 · Menor · Un fallo al cargar el bloque siguiente oculta la lista ya cargada, y «Reintentar» la descarta
- **Tarea:** T148
- **Dónde:** `apps/web/src/app/features/movimientos/movimientos.store.ts:320-322`; `apps/web/src/app/features/movimientos/lista/lista.component.ts:175` y `:514-516`
- **Qué falla:**
  - Si falla `cargarSiguienteBloque`, el almacén usa el mismo `error` que el primer bloque.
  - La plantilla, con `@if (error())`, sustituye entonces toda la lista por la tarjeta de error.
  - «Reintentar» llama a `reintentarPrimerBloque`, que vuelve al primer bloque y pierde los ya cargados.
- **Por qué importa:** RF-053 y el criterio de T149 piden que la carga continua no descarte los bloques ya mostrados. Un corte de red puntual al desplazarse deja al usuario sin la lista y le obliga a empezar de nuevo.
- **Propuesta de solución:** separar el error del bloque siguiente del error del primer bloque. Mantener la lista visible y ofrecer el reintento del bloque siguiente junto al centinela, con el mismo cursor.

### H-04 · Menor · T148 cambia de paso el resumen y vuelve a declarar `obtenerFechaHoy` dentro del almacén
- **Tarea:** T148
- **Dónde:** `apps/web/src/app/features/movimientos/movimientos.store.ts:228-244` y `:544-550`
- **Qué falla:**
  - El commit reescribe `cargarResumen`, que no forma parte de T148. Antes, si faltaba el periodo, ponía ceros; ahora conserva el valor anterior.
  - Quita la importación de `obtenerFechaHoy` de `shared/fechas.ts` y declara una copia privada idéntica al final del almacén.
- **Por qué importa:** `AGENTS.md` pide no refactorizar fuera del alcance de la tarea ni duplicar utilidades. Hoy no tiene efecto, porque con `agrupar=total` la API siempre devuelve un periodo, pero cambia un comportamiento ya revisado en F9 sin tarea que lo respalde.
- **Propuesta de solución:** dejar `cargarResumen` como estaba antes de T148 y volver a importar `obtenerFechaHoy` de `shared/fechas.ts`.

### H-05 · Menor · Restos de la paginación por botón y por desplazamiento
- **Tarea:** T149
- **Dónde:** `apps/web/src/app/features/movimientos/lista/lista.component.ts:537-539`; `apps/web/src/app/core/auth/sesion.guard.spec.ts:92`
- **Qué falla:**
  - El método `cargarSiguienteBloque()` del componente ya no lo usa nadie, porque T149 quitó el botón «Cargar más».
  - La prueba del guard sigue simulando la respuesta de la lista con `total`, `limite` y `desplazamiento`, que ya no existen en `ListaMovimientos`.
- **Por qué importa:** la lista de la fase 10 de `REVIEW.md` pide que no queden ni desplazamiento ni total. El código muerto confunde sobre cómo se pide el bloque siguiente.
- **Propuesta de solución:** quitar el método sin uso y ajustar el simulacro de la prueba del guard a `{ datos, siguienteCursor }`.

## Comprobaciones de la constitución
- **I · Aislamiento:** cumple.
  - Ninguna ruta recibe `idUser` por `@Param`, `@Query` ni `@Body`.
  - `listar` filtra por `m.id_user` del token y restringe la vista a `v.id_user IS NULL OR v.id_user = sujeto`.
  - El cursor no se firma (D-20), pero no abre nada: la consulta sigue filtrando por la persona.
- **II · Secretos:** cumple. `git log --all --full-history -- .env apps/api/.env` sale vacío y la fase no añade secretos.
- **III · Importes:** cumple en lo que toca la fase.
  - No hay `Number()` ni `parseFloat` sobre importes en `apps/*/src`.
  - La fase no añade aritmética. Siguen en el almacén las funciones de suma ya registradas como M-11, sin uso en producción.
- **IV · Errores:** cumple. Los cursores mal formados (base64 inválido, objeto vacío, fecha imposible, zona fuera de rango) responden `400 VALIDACION` con la envoltura. Lo he comprobado de punta a punta con la tercera prueba de `paginacion.spec.ts`.
- **V · Contrato compartido:** cumple. `ListaMovimientos` en `packages/shared` ya solo tiene `datos` y `siguienteCursor`, y `MovimientosConsulta` lleva `cursor` sin `desplazamiento`, como el contrato. Los tipos `ListaGastos` y `Gasto` de las pruebas siguen pendientes como M-05 y M-13.
- **VI · Mobile-first:** cumple.
  - Cabeceras y centinela sin prefijos de breakpoint.
  - Separaciones de `DESIGN.md` §12.4: 4px de margen, 8px y 20px.
  - Los objetivos táctiles de la fila no cambian (44px).
- **VII · Migraciones:** cumple. La fase no toca `prisma/`, y `prisma migrate status` dice «Database schema is up to date!» con las 21 migraciones.
- **VIII · Especificación primero:** cumple salvo los menores H-02 (claves de cursor sin requisito) y H-04 (cambios fuera de T148).

## Criterios de terminación
| Tarea | ¿Se cumple? | Nota |
|---|---|---|
| T145 | Sí | El cursor es base64url de un JSON con los tres valores; un cursor mal formado o manipulado responde `400`, comprobado en las pruebas unitaria y de integración. Claves de más en H-02 |
| T146 | Sí | Orden y tupla sobre los tres criterios, parametrizados y en el mismo sentido que `idx_movimiento_usuario_orden`; pide `limite + 1`; `siguienteCursor` es `null` al final; sin `OFFSET` ni `COUNT`. Con 20 000 filas, `EXPLAIN` usa el índice con la tupla como `Index Cond` |
| T147 | No del todo | Los empates de fecha y `created_at` y las mutaciones se prueban por separado, el «duplicado» no tiene la forma real y no se borra la fila del cursor (H-01) |
| T148 | Sí | Acumula bloques; el bloque siguiente no abre generación y se descarta si cambió; filtros y escrituras reinician; el `effect` reinicia al cerrar sesión. Error del bloque siguiente en H-03 y alcance de más en H-04 |
| T149 | Sí | Centinela con `IntersectionObserver`, guardas de `tieneMas` y `cargando` en el componente y en el almacén, sin botón ni dependencias. Resto muerto en H-05 |
| T150 | Sí | `formatearCabeceraDia('2026-10-24')` devuelve `24 oct 2026` operando sobre la cadena, sin `new Date()` |
| T151 | Sí | Un `computed` agrupa los consecutivos; una tarjeta por día con su `<h3>` encima y sin totales. Un día partido entre bloques queda en un solo grupo, porque se agrupa sobre la lista acumulada |

## Lo que no he podido comprobar
- **El plan de la consulta con un plan genérico.** Con un plan genérico forzado (`SET LOCAL plan_cache_mode = force_generic_plan` y `PREPARE`, como lanzaría Prisma una sentencia preparada), la comparación de tupla deja de ser `Index Cond` y pasa a `Filter`, porque la forma `($n IS NULL OR …)` se mantiene. En una página profunda descartó 16 048 filas: el coste crece como con el desplazamiento.
  - Con el modo `auto` por defecto, PostgreSQL debería quedarse con los planes a medida, porque el genérico estima un coste unas cinco veces mayor (45 frente a 8). No he podido comprobar qué plan acaba usando la conexión de Prisma con tráfico real.
  - No afecta a la corrección del cursor, solo al rendimiento. Lo dejo como observación y no como hallazgo, porque la forma de la consulta es la que prescribe `plan.md` §7.3.
- **El navegador.** No he ejecutado la carga continua en un navegador real, ni a 360 px ni a 1280 px. El comportamiento del centinela lo apoyo en el código y en las pruebas de componente.
