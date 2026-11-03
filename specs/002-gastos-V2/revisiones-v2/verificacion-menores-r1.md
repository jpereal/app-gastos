---
tipo: verificacion
objetivo: menores
rango: M-01-M-49 (commits 897503d…f047917)
veredicto: CORREGIR
bloqueantes: 0
antes_siguiente_fase: 0
menores: 3
---

# Revisión menores · M-01-M-49 (commits 897503d…f047917)

## Resumen
He revisado las 49 filas del registro. Las 40 filas «Corregido» tienen su commit, salvo M-31, cuyo commit no lleva ni el identificador de tarea ni la nota de revisión. Los 9 «No aplica» dan un motivo cierto. Tres filas siguen pendientes. Dos están corregidas a medias: M-21 y M-24 solo acotan los códigos por arriba, así que un entero negativo fuera del rango de `int` sigue acabando en `500`. La tercera, M-31, está resuelta en el fondo pero sin trazabilidad. Lint, los dos typecheck y las dos suites pasan.

## Estado de los hallazgos anteriores
| Id | Estado | Commit | Nota |
|---|---|---|---|
| M-01 | Corregido | ef77239 | data-model §7.2 y criterio de T159 actualizados; la prueba existe (`categorias.propias.spec.ts:855`) y comprueba el `nivel` de cada descendiente en la base |
| M-02 | Corregido | 897503d | §10 alineado con `autoincrement()` |
| M-03 | No aplica, motivo cierto | — | `movimientos.repository.ts` ya no escribe `updatedAt` |
| M-04 | Corregido | 87fb8a8 | Criterio de T116 y data-model §6 |
| M-05 | Corregido | 0466ac5, 9feecc4 | Commits de T183 y T184; el typecheck de la API pasa |
| M-06 | No aplica, motivo cierto | — | `CategoriaPropia` está en `packages/shared/src/categoria.ts:18` y en el contrato (`openapi.yaml:1506`) |
| M-07 | Corregido | bc149e5 | |
| M-08 | No aplica, motivo cierto | — | `ListaMovimientos` = `datos` + `siguienteCursor`; `limite` existe en el contrato (`openapi.yaml:410`) |
| M-09 | No aplica, motivo cierto | — | T175 permite cambiar el tipo en la edición |
| M-10 | Corregido | 21a307d | |
| M-11 | Corregido | 70b055f | No quedan funciones de suma ni alias `acumulado*` |
| M-12 | Corregido | a0e2f26 | `bg-surface-container text-tertiary`, como pide `DESIGN.md:229` y `:498` |
| M-13 | Corregido | 0466ac5, 9feecc4 | Igual que M-05 |
| M-14 | No aplica, motivo cierto | — | El almacén ya no lee `total` |
| M-15 | Corregido | b372cb0 | Claves `f`/`c`/`p` sin duplicar |
| M-16 | Corregido | 9c6d710 | Error del bloque siguiente separado y reintento con el mismo cursor |
| M-17 | Corregido | 5c1f7b5 | |
| M-18 | Corregido | ab33d1e | |
| M-19 | Corregido | 6cef57c (spec), 5aeb355 (código) | `FOR NO KEY UPDATE` en `categorias.repository.ts:310` |
| M-20 | No aplica, motivo cierto | — | Nota de trazabilidad |
| M-21 | **Corregido a medias** | f44a26e | Ver H-01 |
| M-22 | Corregido | 5dc2924 | Normalización con `f_unaccent(lower())` de PostgreSQL |
| M-23 | Corregido | f413c30, fc3089a | El mensaje indica la posición o la ruta del nodo que falla |
| M-24 | **Corregido a medias** | e8b7e7a, 18ed52f, a43893e | Ver H-02 |
| M-25 | Corregido | abff7fe | |
| M-26 | Corregido | 752c6a5 | La trazabilidad queda anotada en M-40 |
| M-27 | Corregido | 9c82b73 | |
| M-28 | Corregido | 136672a | |
| M-29 | Corregido | b3bd1b3 | Guardar queda inactivo sin icono (`categoria-mover-modal.component.html:163`) |
| M-30 | Corregido | 89e59bb | |
| M-31 | **Corregido sin trazabilidad** | ec74a4d | Ver H-03 |
| M-32 | Corregido | 546d5a9 | El nodo se ubica por la posición que devuelve la API |
| M-33 | Corregido | 120f1e2 | |
| M-34 | Corregido | b653f47 | |
| M-35 | Corregido | eb3508f | No queda ningún color hexadecimal en `features/categorias` |
| M-36 | Corregido | ecba943 | |
| M-37 | Corregido | f047917 | `validarCampoNoVacio` en `shared/validacion.ts` |
| M-38 | Corregido | 752c6a5 | |
| M-39 | Corregido | 3e43627 | |
| M-40 | No aplica, motivo cierto | — | |
| M-41 | Corregido | 3f8b8eb | |
| M-42 | Corregido | 1faf3ce | B tiene movimientos en los tres niveles y se compara con un código inexistente |
| M-43 | Corregido | e5a651d | Las aserciones ya no van dentro de `if` |
| M-44 | Corregido | 98894c7 | Commit con «(revisión F14)» |
| M-45 | Corregido | d8b13c9 | Commit con «(revisión F14)» |
| M-46 | Corregido | 7a110e2 | Commit con «(revisión F14)»; pasa en esta ejecución |
| M-47 | No aplica, motivo cierto | — | |
| M-48 | Corregido | 35a86b6 | `pnpm --filter web test` termina con código 0 sin la API arrancada |
| M-49 | Corregido | aef11dd | `ORDER BY nombres.pos` |

## Hallazgos

### H-01 · Menor · M-21: un código de categoría negativo fuera del rango de `int` sigue dando error interno
- **Tarea:** T163
- **Dónde:** `apps/api/src/movimientos/dto/lista-movimientos-consulta.dto.ts:42-58`; `apps/api/src/movimientos/lista.repository.ts:92-94`
- **Qué falla:** f44a26e solo añade `@Max(2_147_483_647)` a `categoria_n1/n2/n3`, sin límite inferior. Un valor como `-2147483649` pasa `@IsInt` y llega al cast `::int`, que PostgreSQL rechaza con *integer out of range*. Lo he comprobado con `psql -c "SELECT (-2147483649)::int;"`.
- **Por qué importa:** el hallazgo original hablaba de valores «fuera del rango de `int`» y pedía acotarlos «al rango que admite la columna». El contrato declara `400` para los parámetros no válidos. El propio constructor sí acotó los dos extremos en `ParseCodigoCategoriaPipe` (`categorias.controller.ts:28`), así que los dos sitios no son coherentes.
- **Propuesta de solución:** acotar también por abajo los tres filtros, al mínimo de `int` o al mínimo de código válido, para que respondan `400 VALIDACION`.

### H-02 · Menor · M-24: los códigos del cuerpo de categorías siguen sin límite inferior
- **Tarea:** T157
- **Dónde:** `apps/api/src/categorias/dto/crear-categoria-propia.dto.ts` (`codPadre`, `codIcono`), `dto/actualizar-categoria-propia.dto.ts` (`codPadre`, `codIcono`) y `dto/eliminar-categoria-propia.dto.ts` (`recategorizarEn`)
- **Qué falla:** e8b7e7a añade solo `@Max(2_147_483_647)`. Un `codIcono` de `-3000000000` no está en `d_icono`, que es justo el primer caso de M-24. Pasa la validación, llega a `existeIcono` y Prisma no puede representarlo como `INT4`. Por la misma vía que el defecto original, sale `500 ERROR_INTERNO`. Lo mismo pasa con `codPadre` y `recategorizarEn`.
- **Por qué importa:** M-24 pedía que las entradas no válidas de categorías respondieran `400`, como declara el contrato, y no `500`.
- **Propuesta de solución:** dar a estos campos del cuerpo el mismo rango por los dos extremos que ya tiene el código de la ruta.

### H-03 · Menor · M-31: el commit que lo resuelve no lleva identificador de tarea ni nota de revisión
- **Tarea:** T172
- **Dónde:** commit `ec74a4d` («docs: DESIGN.md 2.0.1, el diálogo de eliminar no da la cifra de movimientos»)
- **Qué falla:** el fondo está resuelto: `DESIGN.md` §12.11 ya no pide la cifra y el diálogo no la muestra (`categoria-eliminar-modal.component.html:79`). Pero el mensaje empieza por `docs:`, sin `T172` y sin «(revisión menores)».
- **Por qué importa:** `AGENTS.md` pide que cada corrección vaya en un commit propio con el identificador de la tarea afectada y la nota de revisión. Sin ellos, el historial no permite relacionar el cambio con T172. Los otros dos cambios de documentación de este ciclo (6cef57c y a43893e) sí cumplen.
- **Propuesta de solución:** como el historial no se reescribe, anotar en la fila M-31 del registro que el commit no lleva identificador y que corresponde a T172, igual que se hizo con M-20 y M-40.

## Comprobaciones de la constitución
- **I · Aislamiento:** cumple. Ninguna corrección acepta un identificador de usuario. Las de T182 refuerzan la prueba (edición con una categoría ajena y filtros ajenos en los tres niveles), y la suite de la API pasa.
- **II · Secretos:** cumple. `git log --all --full-history -- .env` sale vacío.
- **III · Importes:** cumple. 70b055f retira del frontend la aritmética de importes. El único `Number(` nuevo convierte índices de posición (`categoria-formulario.component.ts`), no importes.
- **IV · Errores:** cumple. Los `500` residuales de H-01 y H-02 son `ERROR_INTERNO` genéricos, sin detalle.
- **V · Contrato compartido:** cumple. No hay tipos duplicados. `validarCampoNoVacio` es del frontend y no cruza HTTP.
- **VI · Mobile-first:** cumple. Los botones nuevos de reintento tienen `min-h-[44px]` o usan `app-boton`. Los campos usan el token `outline`.
- **VII · Migraciones:** cumple. Ningún commit del rango toca `apps/api/prisma`.
- **VIII · Especificación primero:** cumple. Las correcciones retiran funcionalidad sin requisito (M-10, M-33, M-34). Los reintentos de M-16 y M-30 son los que proponían los propios informes.

## Criterios de terminación
| Tarea | ¿Se cumple? | Nota |
|---|---|---|
| T115, T116, T132, T129, T138, T143, T145, T146, T148, T149, T154, T156, T162, T164, T168, T169, T170, T171, T173, T176, T179, T182, T183, T184, T185, T178, T189 | Sí | Las correcciones de sus menores no rompen su criterio. Lint, typecheck de API y web, `api test` (556/556) y `web test` (418/418) pasan |
| T163 | Sí, con H-01 | El filtro funciona; queda el `500` con negativos fuera de rango |
| T157 | Sí, con H-02 | El alta funciona; queda el `500` con códigos negativos fuera de rango en el cuerpo |
| T172 | Sí | El diálogo sigue `DESIGN.md` 2.0.1; la falta de trazabilidad es H-03 |

## Lo que no he podido comprobar
- No he lanzado por HTTP las peticiones de H-01 y H-02 contra la API arrancada. El `500` lo deduzco de dos cosas: que la validación no pone límite inferior, y el error de PostgreSQL al convertir a `int`, que sí he comprobado con `psql`. Para H-02, del límite `INT4` de Prisma. No lo he visto en una respuesta real.
- M-46 (prueba intermitente) solo la he comprobado en una ejecución de la suite web, que pasó.
- No he medido las pantallas a 360 px y a 1280 px en un navegador. Me baso en `responsive.spec.ts`, que pasa.
- Todo lo demás se ha comprobado.
