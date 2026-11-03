---
tipo: control
objetivo: T154
rango: T154-T154
veredicto: CORREGIR
bloqueantes: 0
antes_siguiente_fase: 2
menores: 1
---

# Revisión T154 · T154-T154

## Resumen
He revisado el commit `d7e0c6b`. Añade `CategoriasModule`, `CategoriasRepository` con `ejecutarConBloqueo`, la clase `CategoriasTransaccional` y dos pruebas: una unitaria y otra de integración contra la base local. El bloqueo está bien hecho. Corre dentro de `$transaction`, es lo primero que se ejecuta, está parametrizado y serializa de verdad a la misma persona: la prueba de integración lo demuestra y pasa. El repositorio es la única capa que importa Prisma. Pero el patrón no **obliga** a leer las reglas después del bloqueo, porque deja dos vías para saltárselo. Esas dos vías deben cerrarse antes de que T155–T161 copien el patrón.

## Hallazgos

### H-01 · Corregir antes de la siguiente fase · Lecturas de reglas disponibles fuera del bloqueo
- **Tarea:** T154
- **Dónde:** `apps/api/src/categorias/categorias.repository.ts:168` (`CategoriasRepository.contarPorTipo`) y `:184` (`buscarPropiaPorCodigo`)
- **Qué falla:** el repositorio inyectable tiene un `contarPorTipo` y un `buscarPropiaPorCodigo` que leen con `this.prisma`, fuera de toda transacción y sin bloqueo. Además, ninguna tarea los necesita: la única lectura sin escritura del módulo es `GET /categorias/propias` (T155), y no usa ninguno de los dos.
- **Por qué importa:** D-26 y `plan.md` §4.4, paso 3, exigen comprobar el límite de 100 (RN-017) «leyendo con la transacción ya bloqueada». Con un `contarPorTipo` sin bloqueo junto al bloqueado, el servicio de T157 puede comprobar el límite antes de `ejecutarConBloqueo`. Así se reabre la carrera que D-26 cierra (REVIEW.md, error frecuente n.º 8), y el patrón deja de obligar a nada. Además, son métodos sin requisito ni tarea (Principio VIII).
- **Propuesta de solución:** dejar las lecturas que sirven para comprobar reglas solo en la clase transaccional, a la que solo se llega a través de `ejecutarConBloqueo`, y retirar del repositorio inyectable lo que ninguna tarea pide. Ajustar las pruebas que se apoyan en esos métodos.

### H-02 · Corregir antes de la siguiente fase · `CategoriasTransaccional.client` expone el cliente de Prisma sin filtro de dueña
- **Tarea:** T154
- **Dónde:** `apps/api/src/categorias/categorias.repository.ts:136-138`
- **Qué falla:** el getter público `client` entrega el `Prisma.TransactionClient` a quien reciba `txRepo`, es decir, al servicio.
- **Por qué importa:** con ese acceso, el servicio puede consultar `d_categoria`, `f_movimiento` o la vista sin pasar por los métodos que fijan `idUser`. Se rompe en la práctica que el repositorio sea la única capa que toca Prisma (`plan.md`, `CONVENTIONS.md`), y Principio I deja de estar garantizado por el diseño. Las consultas que vendrán (la rama con autouniones, el recuento de movimientos de T161, la recategorización) son las que tienen más riesgo de olvidar el filtro de dueña, y el getter las invita a escribirse fuera del repositorio.
- **Propuesta de solución:** retirar el acceso público al cliente transaccional. Cada consulta específica que necesiten las tareas siguientes, incluidas las de SQL a mano, va como método de `CategoriasTransaccional` con el filtro de la persona bloqueada.

### H-03 · Menor · `FOR UPDATE` también bloquea las altas de movimientos de la misma persona (argumento nuevo sobre D-26)
- **Tarea:** T154
- **Dónde:** `apps/api/src/categorias/categorias.repository.ts:156`; el origen está en `plan.md` §4.4 y en el criterio de T154
- **Qué falla:** el código hace exactamente lo que piden la especificación y el criterio. Pero en PostgreSQL, `FOR UPDATE` entra en conflicto con el `FOR KEY SHARE` que toman las claves foráneas hacia `f_usuario` al insertar en `f_movimiento` o `f_refresh_token`. Mientras dura una operación de categorías, un alta de movimiento o un refresco de sesión de la misma persona espera. En la recategorización (T161), el alta de un movimiento ya habrá tomado `KEY SHARE` sobre la fila de la categoría y esperará por `f_usuario`. Si la transacción de categorías intenta entonces borrar esa misma categoría, se produce un interbloqueo, y PostgreSQL lo resuelve abortando una de las dos con un `500`.
- **Por qué importa:** D-26 dice que «las [operaciones] de personas distintas no se estorban», pero no tiene en cuenta las operaciones que no son de categorías de la misma persona. Con uso individual es improbable que ocurra, de ahí la gravedad menor. `FOR NO KEY UPDATE` serializaría igual las operaciones de categorías entre sí, sin conflicto con las claves foráneas. **No es un defecto de quien construye**: la especificación fija `FOR UPDATE` de forma literal. Lo señalo para que se valore en `research.md` y `plan.md`.
- **Propuesta de solución:** decidir en la especificación si se mantiene `FOR UPDATE` o se cambia por `FOR NO KEY UPDATE`, y documentarlo en D-26. Mientras no se decida, el código no debe cambiar.

## Comprobaciones de la constitución
- **Principio I · Aislamiento:** cumple en lo implementado. Todos los métodos filtran por `idUser`, y la madre se busca entre las del sistema o las de la persona bloqueada. Ningún controlador acepta un identificador de usuario: no hay `@Param`, `@Query` ni `@Body` con `idUser` en `apps/api/src`. Sin embargo, H-02 deja una vía abierta para saltárselo.
- **Principio II · Secretos:** cumple. `git log --all --full-history -- .env` sale vacío y el commit no contiene secretos.
- **Principio III · Importes:** no aplica; el commit no toca importes.
- **Principio IV · Errores:** no aplica. Todavía no hay rutas, y `ejecutarConBloqueo` propaga los errores sin capturarlos.
- **Principio V · Contrato compartido:** cumple. `TipoMovimiento` se importa de `@gastos/shared` y no se redeclara ningún tipo.
- **Principio VI · Mobile-first:** no aplica; es código del backend.
- **Principio VII · Migraciones:** cumple. El commit no toca el esquema.
- **Principio VIII · Especificación primero:** incumplido en parte. Hay dos métodos sin requisito (H-01).

## Criterios de terminación
| Tarea | ¿Se cumple? | Nota |
|---|---|---|
| T154 | Parcialmente | Toda escritura que pasa por `ejecutarConBloqueo` empieza con `SELECT 1 FROM f_usuario WHERE id_user = $1::uuid FOR UPDATE`, parametrizado y dentro de la transacción. La prueba de integración demuestra que serializa a la misma persona y no estorba a otra. Ninguna ruta acepta un identificador de usuario. Pero el patrón no obliga a leer las reglas después del bloqueo (H-01) y deja una vía para consultar sin filtro de dueña (H-02). `pnpm lint` pasa; `pnpm --filter api test` da 45 ficheros y 392 pruebas superadas, 15 de ellas de categorías. |

## Lo que no he podido comprobar
- El interbloqueo de H-03 está razonado a partir de la tabla de conflictos de bloqueos de fila de PostgreSQL. No lo he reproducido, porque requiere dos sesiones concurrentes y el entorno solo permite un `psql -c` cada vez. Sí he comprobado en la base local, dentro de `BEGIN … ROLLBACK`, que el `SELECT … FOR UPDATE` sobre `f_usuario` se ejecuta y toma el bloqueo de fila.
- `pnpm --filter web test` no lo he lanzado: el commit no toca el frontend.
