---
tipo: fase
objetivo: F11
rango: T152-T163
veredicto: CORREGIR
bloqueantes: 0
antes_siguiente_fase: 2
menores: 3
---

# Revisión F11 · T152-T163

## Resumen
He revisado los 18 commits de la fase 11, de `f07bf37` a `3648c08`, incluidas las correcciones de los controles T154 y T161. La base es sólida: el bloqueo de `f_usuario` va dentro de la transacción en todas las escrituras y antes de leer cualquier regla, y ninguna consulta sobre `d_categoria` ni sobre `v_categoria_plana` deja pasar categorías de otra persona. Lint y las pruebas de los dos paquetes pasan. Quedan dos defectos que hay que corregir antes de la fase 12. Las propias se crean con un `orden` distinto del de `data-model.md`, y eso las coloca delante de las del sistema en los selectores. Además, el `PATCH` permite cambiar el icono sin mover la categoría, y eso no está en la especificación.

## Hallazgos

### H-01 · Corregir antes de la siguiente fase · Las categorías propias se crean con un `orden` distinto del del modelo de datos
- **Tarea:** T157
- **Dónde:** `apps/api/src/categorias/categorias.service.ts:53` y `apps/api/src/categorias/categorias.service.ts:83`
- **Qué falla:** la raíz se crea con `orden = 0` y las subcategorías con 1, 2, 3… según su posición en la petición. `data-model.md` §4.3 («Orden») dice que las propias se crean con `orden = 1000`, para que salgan detrás de sus hermanas del sistema y se ordenen entre ellas por nombre. En la base local, las propias tienen `orden` entre 0 y 2, y las del sistema entre 1 y 14.
- **Por qué importa:** `data-model.md` es vinculante. El frontend ordena por `orden` (`apps/web/src/app/core/catalogos.service.ts:117`). Cuando la fase 12 una propias y sistema en los selectores (T164), cada raíz propia (`orden` 0) aparecerá delante de todas las categorías del sistema de nivel 1, y las subcategorías saldrán en el orden en que se escribieron, no por nombre.
- **Propuesta de solución:** crear todas las propias con el `orden` que fija el modelo de datos. Si el constructor cree que el modelo está mal (allí figura como «supuesto»), que lo diga y se corrija `data-model.md` antes de tocar el código.

### H-02 · Corregir antes de la siguiente fase · El `PATCH` permite cambiar el icono de una categoría de nivel 1 sin moverla
- **Tarea:** T158
- **Dónde:** `apps/api/src/categorias/categorias.service.ts:239-261` y `apps/api/src/categorias/categorias.service.ts:178-189`
- **Qué falla:** un `PATCH` con solo `codIcono` sobre una propia de nivel 1 sustituye su icono. Pasa lo mismo con `codPadre: null` y `codIcono` sobre una que ya es de nivel 1.
- **Por qué importa:** ningún requisito lo pide. RF-160 es renombrar, RF-161 mover y RF-173 reactivar. `plan.md` y el contrato describen la ruta como «Renombra, mueve o reactiva». El contrato solo menciona `codIcono` para el caso en que la categoría pasa a nivel 1. Es alcance no acordado (Principio VIII), y en la fase 12 obligaría a decidir si la pantalla lo ofrece.
- **Propuesta de solución:** rechazar `codIcono` con `400` salvo cuando la petición deja la categoría en nivel 1 viniendo de otro nivel. Si se quiere permitir el cambio de icono, primero hay que añadir el requisito a `spec.md` y la tarea a `tasks.md`.

### H-03 · Menor · La regla de nombres compara en JavaScript de forma distinta a como lo hace el índice de la base
- **Tarea:** T156
- **Dónde:** `apps/api/src/categorias/categorias.reglas.ts:10-16`
- **Qué falla:** `normalizarNombre` usa NFD y quita solo los diacríticos combinantes. `f_unaccent`, que usan `uq_categoria_hermanas_propias` y la búsqueda, además convierte «ł», «ø», «ß» y «æ». Lo he comprobado en la base local: `f_unaccent(lower('Łodz')) = 'lodz'`. Dentro de `BEGIN … ROLLBACK`, dos propias hermanas «Łodz revision» y «Lodz revision» chocan con `uq_categoria_hermanas_propias`, mientras que el servicio las considera distintas.
- **Por qué importa:** en ese caso el alta llega a la base y sale `500 ERROR_INTERNO` en lugar de `409 NOMBRE_REPETIDO`. Frente a una hermana del sistema no hay índice que lo frene, así que pasaría un nombre que RN-016 da por repetido. Con el catálogo actual, que está en castellano, es improbable.
- **Propuesta de solución:** hacer la comparación con el mismo criterio que el índice, `f_unaccent(lower(…))` en la consulta de hermanas, en lugar de normalizar en JavaScript.

### H-04 · Menor · Si una subcategoría falla por profundidad o por longitud, el mensaje no dice cuál
- **Tarea:** T157
- **Dónde:** `apps/api/src/categorias/categorias.reglas.ts:125-134` y `apps/api/src/categorias/dto/crear-categoria-propia.dto.ts:18-20`
- **Qué falla:**
  - Solo el error de nombre repetido nombra el nodo.
  - Si se supera el nivel 3, el mensaje es genérico («La rama no puede superar el nivel 3»).
  - Un nombre vacío o de más de 60 caracteres en una subcategoría da «El nombre de la subcategoría debe tener…», sin decir cuál.
- **Por qué importa:** RF-158 y el criterio de T157 piden que, si un nodo falla, el mensaje lo nombre. La interfaz de la fase 12 debería evitar esos casos, por eso la gravedad es menor.
- **Propuesta de solución:** incluir el nombre de la subcategoría, o su posición en la rama, en los mensajes de profundidad y de validación de los nodos anidados.

### H-05 · Menor · Algunas entradas no válidas de categorías acaban en `500` en lugar de `400`
- **Tarea:** T157
- **Dónde:** `apps/api/src/categorias/categorias.service.ts:54` y `apps/api/src/categorias/categorias.controller.ts:51` y `:60`
- **Qué falla:**
  - Un `codIcono` que no está en `d_icono` no se valida en el servicio. Llega a la clave foránea y sale `500 ERROR_INTERNO`. Lo mismo pasa al mover a nivel 1.
  - Un `codCategoria` de ruta mayor que el rango de `int` pasa `ParseIntPipe` y lo rechaza Prisma. Es el mismo caso que M-21 en el filtro de la lista.
  - Ninguno filtra datos, así que el Principio IV se cumple.
- **Por qué importa:** el contrato declara `400` para los datos no válidos. RN-018 habla de una lista cerrada de iconos, que el servidor debería comprobar como regla y no dejar a la clave foránea.
- **Propuesta de solución:** validar `codIcono` contra el catálogo de iconos dentro de la transacción, con `400 VALIDACION`. Acotar el parámetro de ruta al rango de la columna (el contrato fija `minimum: 10000000`).

## Comprobaciones de la constitución
- **I · Aislamiento:** cumple. Todas las rutas toman `idUser` de `@Sujeto()`, y ningún DTO tiene `idUser`. He revisado todas las consultas sobre `d_categoria` y `v_categoria_plana`, y ninguna mezcla propias de dos personas:
  - `CategoriasTransaccional` filtra por la persona bloqueada en todos sus métodos.
  - `buscarMadre`, que se usa para la madre y para el destino, admite solo `idUser IS NULL` o la persona, del mismo tipo.
  - `listarPropias` y `obtenerRama` filtran por `id_user`, también en la subconsulta y en el `EXISTS`.
  - `listarCategorias` filtra `idUser: null`, y `buscarCategoria` admite el sistema o la persona.
  - `lista.repository.ts` exige `m.id_user` y `(v.id_user IS NULL OR v.id_user = sujeto)`.

  Una categoría ajena responde `404` si es la categoría de la ruta, y `400 CATEGORIA_NO_VALIDA` si se usa como madre o como destino. Como filtro devuelve una lista vacía. Nunca sale `403`.
- **II · Secretos:** cumple. `git log --all --full-history -- .env apps/api/.env` sale vacío.
- **III · Importes:** cumple. La fase no toca importes. La recategorización solo cambia `cod_categoria`.
- **IV · Errores:** cumple. Todo sale con la envoltura. `CATEGORIA_NO_VALIDA` no distingue entre inexistente, ajena y de otro tipo. Los `500` de H-03 y H-05 son genéricos y no muestran el nombre de la restricción.
- **V · Contrato compartido:** cumple. Los tipos de T152 están en `packages/shared/src/categoria.ts` y los DTO los implementan. Los códigos de error están en `api.ts`. No hay `id_movimiento` en ningún tipo compartido.
- **VI · Mobile-first:** no aplica. La fase es solo de backend.
- **VII · Migraciones:** cumple. La fase no toca `apps/api/prisma`, y `prisma migrate status` da 21 migraciones aplicadas sin diferencias.
- **VIII · Especificación primero:** no cumple. H-02: cambio de icono sin requisito.

**Lista de la fase 11 de `REVIEW.md`:**
- **Bloqueo:** se cumple. `ejecutarConBloqueo` lanza `SELECT 1 … FOR NO KEY UPDATE` como primera sentencia de `$transaction`, y `crear`, `actualizar` y `eliminar` leen todas las reglas después, con `txRepo`. Fuera del bloqueo solo hay una comprobación de que el cuerpo no viene vacío, que no lee la base.
- **404 del sistema y ajenas:** se cumple, por `buscarPropia`.
- **Rama validada entera antes de escribir:** se cumple.
- **Límite de 100 contando las desactivadas:** se cumple.
- **Regla de nombres:** se cumple, salvo la diferencia de normalización de H-03.
- **Mover:** se cumple. Comprueba profundidad, tipo, madre activa, madre fuera de la propia rama e icono.
- **Eliminar:** se cumple. Cuenta los movimientos dentro de la transacción y tiene tres desenlaces atómicos.
- **Sin ruta de desactivación:** se cumple. `activo` solo admite `true`.
- **Búsqueda y filtros:** se cumple. Van contra las columnas de nivel de la vista y filtran por la dueña.

## Criterios de terminación
| Tarea | ¿Se cumple? | Nota |
|---|---|---|
| T152 | Sí | Los ocho tipos tienen los nombres del contrato. `Icono` está en `icono.ts` y los cuatro códigos de error, en `api.ts` |
| T153 | Sí | `GET /iconos` responde sin sesión, con `aplicarCacheCatalogo` (la misma caché y el mismo `ETag`). Una prueba comprueba los 34 iconos en orden contra la base |
| T154 | Sí | `FOR NO KEY UPDATE` dentro de la transacción. `categorias.bloqueo.spec.ts` prueba que dos escrituras de la misma persona se serializan, y que un alta de movimiento no espera |
| T155 | Sí | Un solo `SELECT` con `EXISTS` sobre `v_categoria_plana` por niveles, filtrado por la persona, con activas y desactivadas |
| T156 | Sí | Reglas probadas una a una en `categorias.reglas.spec.ts`. Ver H-03 sobre la normalización |
| T157 | Parcial | La validación es completa y atómica, inserta de la raíz a las hojas y la regla de icono es correcta. Pero el `orden` no es el del modelo (H-01), y el mensaje no nombra el nodo en todos los fallos (H-04) |
| T158 | Sí | Aplica la regla de hermanas, y una categoría del sistema o ajena da `404`. El cambio de icono sin mover está fuera de alcance (H-02) |
| T159 | Sí | Las cuatro reglas de RN-019, el icono al subir y al bajar, y el `nivel` de toda la rama. Una prueba mueve una rama de tres niveles en los dos sentidos y comprueba el `nivel` de cada descendiente en la base |
| T160 | Sí | Reactiva toda la rama. Con la madre desactivada da `409 CATEGORIA_DESACTIVADA`, con un nombre que choca da `409 NOMBRE_REPETIDO`, y se puede combinar con `dscCategoria` |
| T161 | Sí | Cuenta dentro de la transacción y tiene tres desenlaces. Un destino de la rama, de otro tipo o ajeno da `400`, y uno desactivado `409`. Una prueba comprueba la atomicidad |
| T162 | Sí | Dos `POST` simultáneos con `Promise.all`, con el mismo nombre y contra el límite. Queda una creada y la otra se rechaza con su código. Sin el bloqueo, la del nombre acabaría en `500` por el índice, así que la prueba distingue los dos casos |
| T163 | Sí | Revisado en el control de T163. La búsqueda va contra la descripción y los tres niveles con `f_unaccent(lower())`, y los filtros contra las columnas de nivel. M-21 sigue pendiente en el registro |

## Lo que no he podido comprobar
- No he lanzado por HTTP los casos de `500` de H-05: el `codIcono` inexistente y el código de ruta fuera de rango. Los deduzco de la clave foránea `cod_icono → d_icono`, de que el servicio no valida el icono y de que `ParseIntPipe` no acota el valor. El choque de H-03 sí lo he comprobado en la base con `BEGIN … ROLLBACK`. Que el servicio responda entonces `500` lo deduzco de que nadie captura ese error.
- No he lanzado el typecheck de la API (`tsc --noEmit`); en una revisión anterior se denegó. `pnpm lint` pasa. `pnpm --filter api test` pasa: 49 ficheros y 476 pruebas. `pnpm --filter web test` pasa: 28 ficheros y 334 pruebas.
- En la base local hay 38 categorías propias de ejecuciones anteriores de las pruebas. No he investigado qué prueba las deja sin limpiar.
- Todo lo demás se ha comprobado.
