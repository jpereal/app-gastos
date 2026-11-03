---
tipo: verificacion
objetivo: menores
rango: M-01–M-49 · ef77239…806dcf7
veredicto: APROBADO
bloqueantes: 0
antes_siguiente_fase: 0
menores: 0
---

# Revisión menores · M-01–M-49 (ef77239…806dcf7)

## Resumen
He revisado las 49 filas de `menores-V2.md`. Las 39 marcadas como «Corregido» tienen un commit que existe y que corrige lo descrito. Las 10 marcadas como «No aplica» tienen un motivo cierto. No queda ninguna pendiente. Lint, los dos typecheck y las dos suites pasan: API, 556 pruebas en 51 ficheros; web, 418 en 35, sin rechazos no manejados. Las correcciones no rompen ninguna comprobación de la constitución. Hay tres desvíos de trazabilidad, recogidos en la tabla. No los cuento como hallazgos porque la fila ya lo dice o porque arreglarlos obligaría a reescribir el historial.

## Estado de los hallazgos anteriores

| Id | Estado | Commit | Nota |
|---|---|---|---|
| M-01 | Corregido | ef77239 | Se decide en la documentación (`data-model.md` §7.2) y se añade una prueba al criterio de T159. La prueba existe: `apps/api/test/categorias.propias.spec.ts:855` mueve una rama de tres niveles hacia arriba y hacia abajo |
| M-02 | Corregido | 897503d | `data-model.md` §10 coincide con `schema.prisma:44` (`autoincrement()`) |
| M-03 | No aplica · cierto | — | `movimientos.repository.ts` ya no escribe `updatedAt` |
| M-04 | Corregido | 87fb8a8 | Se corrige el criterio de T116 y se explica en `data-model.md` §6 |
| M-05 | Corregido | 0466ac5, 9feecc4 | No queda ningún tipo «Gasto*» importado en `test/`. Los dos commits son las tareas T183 y T184 y no llevan la nota «(revisión menores)»; la fila lo dice |
| M-06 | No aplica · cierto | — | `CategoriaPropia` está en el contrato (`openapi.yaml:1512`) |
| M-07 | Corregido | bc149e5 | Ya no hay `categoriasGastos` ni `categoriasIngresos` en `apps/web` |
| M-08 | No aplica · cierto | — | `packages/shared` ya no tiene `total` ni `desplazamiento`. `limite` sigue y está en el contrato (`openapi.yaml:410`) |
| M-09 | No aplica · cierto | — | RF-098 permite cambiar el tipo en la edición, así que el repositorio tiene que guardarlo |
| M-10 | Corregido | 21a307d | Ruta `gastos` retirada |
| M-11 | Corregido | 70b055f | Suma con BigInt y alias `acumulado*` retirados |
| M-12 | Corregido | a0e2f26 | `bg-surface-container text-tertiary`, como pide DESIGN.md:228 y :498 |
| M-13 | Corregido | 0466ac5, 9feecc4 | Igual que M-05 |
| M-14 | No aplica · cierto | — | El almacén ya no lee `total` |
| M-15 | Corregido | b372cb0 | El cursor solo lleva `{f, c, p}`. Rechaza las claves descriptivas, y una prueba comprueba la longitud máxima |
| M-16 | Corregido | 9c6d710 | Error del bloque siguiente separado del de la carga inicial |
| M-17 | Corregido | 5c1f7b5 | El resumen vuelve a quedar vacío cuando no hay periodos; `obtenerFechaHoy` se importa de `shared/fechas` |
| M-18 | Corregido | ab33d1e | `cargarSiguienteBloque` del componente retirado; prueba de la guarda con `siguienteCursor` |
| M-19 | Corregido | 5aeb355 (más 6cef57c en la documentación) | `categorias.repository.ts:310` usa `FOR NO KEY UPDATE` |
| M-20 | No aplica · cierto | — | Nota de trazabilidad |
| M-21 | Corregido | f44a26e, b6ed366 | `@Min(1)` y `@Max(2147483647)` en los tres niveles de filtro, con pruebas; contrato actualizado |
| M-22 | Corregido | 5dc2924 | Las reglas normalizan con `f_unaccent(lower())` en la base, igual que el índice |
| M-23 | Corregido | f413c30, fc3089a | Los mensajes de profundidad y de validación anidada dicen qué nodo falla y en qué posición |
| M-24 | Corregido | e8b7e7a, 18ed52f, 806dcf7 | Códigos de ruta y de cuerpo fuera del rango `int32` → `400`; un icono inexistente → `400 VALIDACION`. Las categorías del sistema siguen dando `404` en la ruta |
| M-25 | Corregido | abff7fe | `Object.hasOwn` en lugar de la conversión de tipo; el typecheck de la API pasa |
| M-26 | Corregido | 752c6a5 | Commit etiquetado «(revisión F13)» con el identificador de T176; la fila lo dice (M-40) |
| M-27 | Corregido | 9c82b73 | `beforeEach` importado |
| M-28 | Corregido | 136672a | Reactivar solo abre el diálogo con `codigo === 'NOMBRE_REPETIDO'` |
| M-29 | Corregido | b3bd1b3 | El icono empieza en `null` |
| M-30 | Corregido | 89e59bb | Se muestra el error con «Reintentar», como proponía F12·H-07; el estado vacío queda excluido cuando hay error |
| M-31 | No aplica · cierto | — | Nota de trazabilidad |
| M-32 | Corregido | 546d5a9 | El error se coloca bajo su campo por la posición que devuelve el servidor. El commit, con el identificador de T169, cambia también `apps/api/src/categorias/categorias.reglas.ts` (código de T156/T157): mezcla dos tareas en un commit. No se puede arreglar sin reescribir el historial |
| M-33 | Corregido | 120f1e2 | Parámetro `?tipo=` y acceso desde el perfil retirados |
| M-34 | Corregido | b653f47 | `sistemaDirecto`, la vía sin `CatalogosService`, los alias y `filtrarPorPadre` retirados |
| M-35 | Corregido | eb3508f | No queda `#8c716c` en las plantillas; solo en un comentario de `form-field.component.ts:6` |
| M-36 | Corregido | ecba943 | Carga en vuelo descartada al cerrar sesión |
| M-37 | Corregido | f047917 | `validarCampoNoVacio` compartido en `shared/validacion.ts` |
| M-38 | Corregido | 752c6a5 | — |
| M-39 | Corregido | 3e43627 | `valorAResolver` sigue la selección manual; hay prueba |
| M-40 | No aplica · cierto | — | Anotado en M-26 |
| M-41 | Corregido | 3f8b8eb | PATCH con una categoría ajena → `400 CATEGORIA_NO_VALIDA` y el movimiento no cambia |
| M-42 | Corregido | 1faf3ce | En los tres niveles, la respuesta con una categoría ajena es idéntica a la de una inexistente, y B tiene movimientos en esas categorías |
| M-43 | Corregido | e5a651d | Aserciones sin `if`; `not.toBeNull()` antes de comprobar las clases |
| M-44 | Corregido | 98894c7 | Commit etiquetado «(revisión F14)» |
| M-45 | Corregido | d8b13c9 | Los mensajes que quedan con «gasto» dependen del tipo y tienen su versión para «ingreso» |
| M-46 | Corregido | 7a110e2 | La suite web pasa entera |
| M-47 | No aplica · cierto | — | Nota de trazabilidad |
| M-48 | Corregido | 35a86b6 | `CategoriasService` simulado. La suite web sale con código 0 y sin peticiones a `localhost:3000` |
| M-49 | Corregido | aef11dd | `VALUES (pos, valor) … ORDER BY nombres.pos` |

## Hallazgos
Sin hallazgos.

## Comprobaciones de la constitución
- **I · Aislamiento:** cumple. Ningún DTO recibe `idUser` ni `id_user`. La normalización y la comprobación del icono van dentro de la transacción con el bloqueo. Con 3f8b8eb y 1faf3ce la prueba de aislamiento cubre más casos.
- **II · Secretos:** cumple. `git log --all --full-history -- .env` sale vacío.
- **III · Importes:** cumple. 70b055f retira la aritmética de importes del frontend. Los `Number()` nuevos (546d5a9) son índices de posición, no importes.
- **IV · Errores:** cumple. Los códigos fuera de rango responden `400 VALIDACION` en lugar de `500`. Una categoría del sistema sigue siendo `404` en la ruta, y una ajena sigue siendo indistinguible de una inexistente.
- **V · Contrato compartido:** cumple. No hay tipos duplicados. `CursorMovimiento` es interno de la API.
- **VI · Mobile-first:** cumple. El botón «Reintentar» usa `app-boton`, y la prueba responsive comprueba ahora de verdad los objetivos de 44 px.
- **VII · Migraciones:** cumple. `git diff 0466ac5~1 HEAD -- apps/api/prisma/migrations` sale vacío.
- **VIII · Especificación primero:** cumple. Las correcciones retiran funcionalidad sin requisito (M-10, M-33, M-34) y no añaden ninguna nueva. El reintento de M-30 es lo que proponía el informe F12.

## Criterios de terminación
| Tarea | ¿Se cumple? | Nota |
|---|---|---|
| Registro de menores V2 | Sí | 39 corregidas y 10 «No aplica» justificadas; ninguna pendiente. Lint, typecheck de la API y de la web, y las dos suites de pruebas pasan |

## Lo que no he podido comprobar
- No he podido confirmar que la responsable aprobara los cambios del contrato hechos en commits de corrección. Son tres: a43893e, que sube el contrato a 2.0.1, y b6ed366 y 806dcf7, que añaden `minimum: 1` y `maximum: 2147483647` a filtros y cuerpos sin volver a subir la versión. Los tres concuerdan con el código. Se nota una pequeña asimetría: el parámetro de ruta `codCategoria` admite todo `int32`, para conservar el `404`, mientras que los cuerpos y los filtros exigen un valor de 1 o más.
- No he lanzado consultas `psql`: ninguna corrección de este ciclo toca el esquema.
