---
tipo: verificacion
objetivo: F11
rango: f076f8e-a6e0540
veredicto: APROBADO
bloqueantes: 0
antes_siguiente_fase: 0
menores: 0
---

# Revisión F11 · f076f8e-a6e0540

## Resumen
He comprobado los dos commits de corrección posteriores a `3648c08`: `f076f8e` (H-01) y `a6e0540` (H-02). Los dos hallazgos que había que corregir antes de la fase 12 están corregidos. Cada uno va en su propio commit, con el identificador de la tarea afectada y la nota de revisión. Lint y las pruebas de los dos paquetes pasan, y las correcciones no han introducido ningún problema nuevo. Los menores H-03, H-04 y H-05 no se corrigen en este ciclo y no cuentan.

## Estado de los hallazgos anteriores
| Hallazgo | Gravedad | Estado | Commit |
|---|---|---|---|
| H-01 · Las propias se crean con un `orden` distinto del modelo de datos | Corregir antes de la siguiente fase | Corregido | `f076f8e` T157 |
| H-02 · El `PATCH` permite cambiar el icono de una nivel 1 sin moverla | Corregir antes de la siguiente fase | Corregido | `a6e0540` T158 |

- **H-01:**
  - `categorias.service.ts:53` y `:82` crean la raíz y todas las subcategorías con `orden: 1000`, como pide `data-model.md` §4.3.
  - El servicio de creación de ramas solo inserta en esos dos puntos.
  - La prueba de integración `categorias.propias.spec.ts:306-309` comprueba que los cuatro nodos de una rama salen con `orden = 1000`.
- **H-02:** `codIcono` se rechaza con `400` en dos casos:
  - Sin mover (`categorias.service.ts:236-245`).
  - Con `codPadre: null` sobre una categoría que ya es de nivel 1 (`:177-186`).

  Solo se admite cuando la categoría sube a nivel 1 desde otro nivel (`:168-176`), y al bajar se sigue descartando (`:226-234`). Las pruebas cubren los dos casos de rechazo:
  - La unitaria `categorias.service.spec.ts:211-240`.
  - La de integración `categorias.propias.spec.ts:622-661`, que además comprueba en la base que el icono no ha cambiado.

## Hallazgos
Sin hallazgos.

## Comprobaciones de la constitución
Sobre el código cambiado (`categorias.service.ts` y sus dos ficheros de pruebas):
- **I · Aislamiento:** cumple. Las correcciones no tocan ninguna consulta. `actualizar` sigue empezando por `buscarPropia` dentro de `ejecutarConBloqueo`, e `idUser` sigue saliendo del token.
- **II · Secretos:** cumple. Los dos commits solo tocan código y pruebas, sin secretos ni ficheros `.env`.
- **III · Importes:** no aplica. Las correcciones no tocan importes.
- **IV · Errores:** cumple. El rechazo nuevo sale con la envoltura, como `400` y sin datos internos. Usa `CATEGORIA_NO_VALIDA`, el mismo código que ya usaban las demás reglas de icono del servicio (`:171` y `:229`), que la revisión F11 dio por buenas.
- **V · Contrato compartido:** cumple. No se ha declarado ningún tipo nuevo.
- **VI · Mobile-first:** no aplica. Las correcciones son solo de backend.
- **VII · Migraciones:** cumple. Ninguno de los dos commits toca `apps/api/prisma`.
- **VIII · Especificación primero:** cumple. Con H-02 corregido, el `PATCH` se limita a renombrar, mover y reactivar (RF-160, RF-161, RF-173), y solo admite `codIcono` en el caso que describe el contrato.

## Criterios de terminación
| Tarea | ¿Se cumple? | Nota |
|---|---|---|
| T157 | Sí | Con H-01 corregido, el `orden` es el del modelo. H-04, sobre los mensajes que no nombran el nodo, es menor y sigue en el registro |
| T158 | Sí | Ya no hay cambio de icono fuera de alcance |

Las demás tareas de la fase no se han tocado y conservan el estado del informe anterior.

## Lo que no he podido comprobar
- `pnpm lint` pasa. `pnpm --filter api test` pasa: 49 ficheros y 478 pruebas, 2 más que en la revisión anterior. `pnpm --filter web test` pasa: 28 ficheros y 334 pruebas.
- No he lanzado el typecheck de la API (`tsc --noEmit`), por el mismo motivo que en la revisión anterior.
- No he comprobado que las propias se ordenen por nombre entre ellas cuando empatan en `orden = 1000`, como dice `data-model.md` §4.3. Hoy el frontend ordena solo por `orden` (`apps/web/src/app/core/catalogos.service.ts:117`) y todavía no recibe categorías propias. Ese desempate habrá que revisarlo en la fase 12, cuando T164 una propias y sistema en los selectores.
- Todo lo demás se ha comprobado.
