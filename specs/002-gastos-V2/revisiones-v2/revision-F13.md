---
tipo: fase
objetivo: F13
rango: T175-T181
veredicto: CORREGIR
bloqueantes: 1
antes_siguiente_fase: 1
menores: 1
---

# Revisión F13 · T175-T181

## Resumen
Se han revisado los siete commits de la fase 13: edición con cambio de tipo y duplicado en la API, y detalle, edición, categoría desactivada y duplicado en el frontend. El comportamiento coincide en general con `spec.md`, el contrato y `DESIGN.md` §12.8–§12.10. Lint y las dos baterías de pruebas pasan. Hay dos problemas que corregir:
- El typecheck de la API falla en código de producción introducido por T175, así que la API no compila.
- El selector de categorías aún deja elegir una categoría desactivada al cambiar de nivel dentro de una rama desactivada.

## Hallazgos

### H-01 · Bloqueante · La API no compila: `codCategoria` puede ser `undefined` al validar la categoría
- **Tarea:** T175
- **Dónde:** `apps/api/src/movimientos/movimientos.service.ts:336-337`
- **Qué falla:** `pnpm --filter api typecheck` da `TS2345: Argument of type 'number | undefined' is not assignable to parameter of type 'number'` en la llamada a `validarCategoria(idUser, dto.codCategoria, tipoDestino)`. La condición pasó a ser `categoriaCambia || (dto.codCategoria !== undefined && tipoCambia)`, y TypeScript ya no puede deducir que `dto.codCategoria` está definido en la primera rama, porque esa comprobación se hace dentro de la constante `categoriaCambia`.
- **Por qué importa:** es código de `src/` que no es una prueba, así que `tsc`/`nest build` y la imagen Docker de la API fallan (`entorno.md`: Bloqueante). Las pruebas pasan solo porque Vitest no comprueba tipos.
- **Propuesta de solución:** que en la llamada el compilador pueda ver que `codCategoria` está definido. Por ejemplo, comprobarlo directamente en la condición del `if`, o guardarlo antes en una variable ya acotada. No hay que cambiar la lógica: cuándo se valida la categoría ya es correcto. Después, comprobar que el typecheck de la API solo muestra los errores ya registrados en `menores-V2.md` y el de H-03.

### H-02 · Corregir antes de la siguiente fase · En edición se puede elegir una categoría desactivada vaciando un nivel inferior
- **Tarea:** T179
- **Dónde:** `apps/web/src/app/features/movimientos/categoria-selector/categoria-selector.component.ts:303-353` (las listas añaden la desactivada seleccionada) y `:396-416` (`alCambiarNivel2` y `alCambiarNivel3` toman como valor el nivel superior)
- **Qué falla:** pongamos un movimiento clasificado en una categoría propia de nivel 3 cuya madre de nivel 2 también está desactivada, porque la rama se desactivó entera (RF-168). En edición, el selector de nivel 2 sigue mostrando esa madre desactivada como seleccionada. Si se elige la opción vacía del nivel 3, el valor del control pasa a ser esa madre: es un cambio de categoría hacia una desactivada, y el formulario lo ofrece y deja guardarlo. El servidor responde entonces `409 CATEGORIA_DESACTIVADA`. Con una propia de nivel 2 desactivada colgada de una propia de nivel 1 también desactivada pasa lo mismo, vaciando el nivel 2.
- **Por qué importa:** RF-099 y el criterio de T179 piden que, al cambiar la categoría, solo se ofrezcan las activas. Aquí se ofrece una desactivada y la persona solo se entera por un error del servidor después de guardar. La prueba de T179 solo cubre el caso de un nivel 2 desactivado bajo un nivel 1 activo.
- **Propuesta de solución:** que bajar a un nivel superior vaciando el inferior solo produzca un valor válido si esa categoría está activa. Si no lo está, se trata como «sin categoría elegida» y el formulario no deja guardar hasta elegir una activa. Hay que añadir a la prueba del selector el caso de la rama desactivada en dos niveles.

### H-03 · Menor · La prueba del controlador usa `duplicar` en un objeto simulado cuyo tipo no lo incluye
- **Tarea:** T176
- **Dónde:** `apps/api/src/movimientos/movimientos.controller.spec.ts:34`, `:223` y `:227`
- **Qué falla:** el typecheck de la API da `TS2353` y `TS2339`: la simulación del servicio declara su forma sin `duplicar` y la prueba se lo añade y lo usa igualmente.
- **Por qué importa:** es un error de tipos en un fichero de prueba, nuevo de esta fase; no está entre M-05, M-13 ni M-25 a M-27. La prueba se ejecuta y pasa, pero el typecheck de la API no queda limpio.
- **Propuesta de solución:** añadir `duplicar` a la forma declarada de la simulación del servicio.

## Comprobaciones de la constitución
- **I · Aislamiento:** cumple.
  - El duplicado y la edición toman la persona con `@Sujeto()`.
  - El movimiento se busca por `cod_publico` e `id_user` en la misma consulta (`movimientos.repository.ts:85`) y se actualiza filtrando por ambos.
  - La validación de categoría usa `buscarCategoria(cod, idUser)`.
  - Un original ajeno o inexistente responde `404`.
- **II · Secretos:** cumple. `git log --all --full-history -- .env` sale vacío y la fase no añade secretos ni configuración.
- **III · Importes:** cumple. El duplicado copia `valueMovimiento` como cadena, y la edición compara y redondea con `redondearImporte` sobre cadena/BigInt. No hay `Number(` ni `parseFloat` sobre importes en el diff de la fase.
- **IV · Errores:** cumple. `404`, `409 CATEGORIA_DESACTIVADA` y `400 VALIDACION` llevan mensajes genéricos con la envoltura común, y el `409` de la lista muestra un texto propio sin detalle interno.
- **V · Contrato compartido:** cumple. `DuplicadoEntrada` y `MovimientoActualizacion.tipoMovimiento` están en `packages/shared` y los DTO los implementan. No aparece `id_movimiento`.
- **VI · Mobile-first:** cumple.
  - Los chips de tipo y la opción «Duplicar» son `<button>` de 44 px como mínimo.
  - El motivo de la opción deshabilitada se ve como texto, sin depender de un gesto.
- **VII · Migraciones:** cumple. La fase no toca `prisma/` ni ninguna migración.
- **VIII · Especificación primero:** cumple. Todo lo añadido responde a RF-060, RF-090 a RF-099 y RF-140 a RF-144, y no he encontrado funcionalidad sin requisito.

## Criterios de terminación
| Tarea | ¿Se cumple? | Nota |
|---|---|---|
| T175 | No | El comportamiento cumple: cambiar el tipo exige una categoría del árbol nuevo, una desactivada se conserva si no cambia, y una edición sin cambios no escribe ni toca `updated_at`. Pero el código no compila (H-01). |
| T176 | Sí | `POST /movimientos/{codPublico}/duplicado`: copia en el servidor, valida la fecha como en el alta, el `codPublico` lo genera la base, `409` si la categoría está desactivada y `404` si el original es ajeno o no existe. Error de tipos en la prueba (H-03). |
| T177 | Sí | En consulta se ven el tipo (título con flecha) y solo los niveles asignados (`soloConsulta`), con los campos bloqueados. El comportamiento ya venía de BU-003; el commit solo añade pruebas. |
| T178 | Sí | En edición se ven siempre los tres selectores. Los chips de §12.8 van encima de la descripción, cambian el tipo y vacían la categoría, y no se puede guardar sin una. |
| T179 | No | La píldora «Desactivada» aparece y la categoría se conserva si no se toca, pero al cambiarla aún puede ofrecerse una desactivada (H-02). |
| T180 | Sí | «Duplicar» va antes de «Eliminar» y usa la fecha del dispositivo. La lista vuelve al primer bloque conservando filtros y búsqueda, y se recalculan los indicadores. Una segunda pulsación en curso se ignora. |
| T181 | Sí | La opción aparece deshabilitada, con «Su categoría está desactivada» debajo en `body-sm`/`tertiary`. Ante un `409`, se avisa y se recarga el primer bloque. |

## Lo que no he podido comprobar
- **Pantallas a 360 px y 1280 px en un navegador real:** no he arrancado la aplicación; las medidas de 44 px las he comprobado en las clases del código.
- **Base de datos:** no he ejecutado consultas `psql`, porque la fase no cambia el esquema. La conservación de `updated_at` sin cambios reales la he comprobado en el código y en las pruebas unitarias, no contra la base.
- **Resultado de las comprobaciones ejecutadas:** `pnpm lint` sin errores, API con 487 pruebas en verde, web con 413 en verde, typecheck de web sin errores, y typecheck de la API con los errores de H-01 y H-03 más los ya registrados M-05, M-13, M-25, M-26 y M-27.
