---
tipo: control
objetivo: T182
rango: T182
veredicto: CORREGIR
bloqueantes: 0
antes_siguiente_fase: 1
menores: 2
---

# Revisión T182 · T182

## Resumen
He revisado el commit `9444fb8`, que amplía `apps/api/test/aislamiento.spec.ts`. Lo he comparado con las rutas de `contracts/openapi.yaml` y con `plan.md` §10.1. La prueba ejerce todas las rutas que devuelven o modifican datos personales y los cuatro papeles de una categoría ajena, y pasa. Sin embargo, en tres de esos papeles las aserciones admiten varios códigos y no comprueban el `codigo` de error. Con eso no detectan una respuesta que distinga una categoría ajena de una inexistente, que es justo lo que la prueba tiene que vigilar. El código de producción que hay detrás se comporta según el contrato: `buscarMadre` y `buscarCategoria` filtran por `idUser IS NULL OR idUser = sujeto`.

**Rutas del contrato frente a la prueba:** `auth/register`, `login`, `refresh`, `logout` y `me`; `GET`, `PATCH` y `DELETE /usuarios/me`; `PATCH /usuarios/me/password`; `GET` y `POST /movimientos`; `GET /movimientos/resumen`; `GET`, `PATCH` y `DELETE /movimientos/{codPublico}`; `POST …/duplicado`; `GET` y `POST /categorias/propias`; `PATCH` y `DELETE /categorias/propias/{codCategoria}`; `GET /categorias`. Están todas. Faltan solo `/iconos`, `/paises`, `/monedas` y `/health`, que no tienen datos personales.

## Hallazgos

### H-01 · Corregir antes de la siguiente fase · Las aserciones de categoría ajena aceptan cualquier rechazo y no distinguen ajena de inexistente
- **Tarea:** T182
- **Dónde:** `apps/api/test/aislamiento.spec.ts:607`, `:849`, `:888`, `:897`, `:940`
- **Qué falla:** el uso de una categoría ajena se comprueba con `expect([400, 422])` o `expect([400, 404, 422])`, sin mirar el `codigo`. Afecta a tres papeles: categoría de un movimiento, madre (en el alta y al mover) y destino de recategorización. Además, el caso de mover sale de la prueba en silencio y la da por buena si no encuentra la subcategoría creada (`if (!subcatA) return;`).
- **Por qué importa:**
  - El contrato fija una única respuesta, `400 CATEGORIA_NO_VALIDA`, sin distinguir inexistente, ajena o de otro tipo. Así lo exigen `POST /movimientos`, `POST /categorias/propias` y `DELETE /categorias/propias/{codCategoria}`, el Principio IV, RF-176 y la línea roja de `AGENTS.md`: «Revelar que existe una categoría propia de otra persona».
  - Con las aserciones actuales pasaría una regresión que devolviera `404` para la ajena y `400` para la inexistente, lo que permite averiguar si existe.
  - También pasaría un `400 VALIDACION` causado por un cuerpo mal formado, y el papel quedaría sin ejercer de verdad.
  - El `422` no aparece en el contrato.
  - El criterio de T182 pide que A «no alcance» las categorías de B en esos papeles, y la prueba no lo fija.
- **Propuesta de solución:** en cada uno de los tres papeles, exigir el estado y el `codigo` exactos del contrato. Comprobar también que la respuesta a la categoría de B es igual a la que da un código propio inexistente. Que el caso de mover falle si no se crea la subcategoría, en vez de terminar sin aserción.

### H-02 · Menor · No se prueba la edición de un movimiento propio con una categoría ajena
- **Tarea:** T182
- **Dónde:** `apps/api/test/aislamiento.spec.ts:729-754`
- **Qué falla:** el papel «categoría de un movimiento» solo se ejerce en el alta. No hay ningún caso de `PATCH /movimientos/{codPublico}` sobre un movimiento propio de A con el `codCategoria` de B.
- **Por qué importa:** la edición es otra vía para asignar categoría (RF-092, RF-098). Hoy usa la misma validación que el alta (`movimientos.service.ts:337`), así que el riesgo actual es bajo, pero nada la protege si las dos vías se separan.
- **Propuesta de solución:** añadir el caso de editar un movimiento propio con una categoría ajena y exigir la misma respuesta que en el alta.

### H-03 · Menor · El caso del filtro no puede fallar por una fuga de la dueña
- **Tarea:** T182
- **Dónde:** `apps/api/test/aislamiento.spec.ts:944-953`
- **Qué falla:**
  - B no tiene ningún movimiento en `codCatPropiaB`, porque los suyos van a la `10000`.
  - La lista filtra siempre por el sujeto, así que «lista vacía» se cumple con cualquier implementación del filtro.
  - No se compara con la respuesta a un código inexistente, y solo se prueba `categoria_n1`.
- **Por qué importa:** el contrato de `GET /movimientos` dice que una categoría ajena «se trata como inexistente». Lo único observable desde fuera es que ambas respondan igual, y eso no se comprueba.
- **Propuesta de solución:** comparar la respuesta del filtro con la categoría de B con la de un código inexistente del mismo rango, y extenderlo a los niveles 2 y 3.

## Comprobaciones de la constitución
- **I · Aislamiento:** cumple en el código. No hay `@Param`, `@Query` ni `@Body` de identificador de usuario. Las búsquedas de categoría filtran por la dueña. Lo ajeno devuelve `404` en movimientos y en `PATCH` y `DELETE` de categorías propias. La prueba que lo vigila tiene la debilidad de H-01.
- **II · Secretos:** cumple. `git log --all --full-history -- .env` sale vacío, y el commit no añade secretos.
- **III · Importes:** cumple. La prueba compara los importes y el balance como cadenas (`'57.50'`, `'-57.50'`).
- **IV · Errores sin filtración:** el código cumple. La prueba no verifica que `CATEGORIA_NO_VALIDA` sea indistinguible entre inexistente y ajena (H-01).
- **V · Contrato compartido:** cumple. Los tipos se importan de `@gastos/shared`.
- **VI · Mobile-first:** no aplica; el commit no toca el frontend.
- **VII · Migraciones:** cumple; el commit no toca el esquema.
- **VIII · Especificación primero:** cumple. Solo cambia la prueba exigida por T182.

## Criterios de terminación
| Tarea | ¿Se cumple? | Nota |
|---|---|---|
| T182 | Parcialmente | Se ejercen todas las rutas con datos personales, incluido el duplicado. También las cuatro rutas de categorías propias y los cuatro papeles de una ajena. `GET /categorias` no devuelve ninguna propia (código menor de 10 000 000) y lo ajeno da `404`, no `403`. Pero tres papeles no fijan la respuesta del contrato (H-01) y el filtro no puede detectar una fuga (H-03). |

## Lo que no he podido comprobar
- **Pruebas:** `pnpm --filter api test -- aislamiento` ignoró el filtro y lanzó la batería completa de la API. Pasaron 49 ficheros y 498 pruebas, entre ellos `aislamiento.spec.ts`. No he lanzado `pnpm --filter web test`, porque T182 no toca la web.
- **Lint y typecheck:** `pnpm lint` pasa y el typecheck de la web pasa. El de la API falla solo en `lista.repository.spec.ts`, `cascada.spec.ts`, `importes.spec.ts` y `categorias.propias.spec.ts`, ya registrados como M-05, M-13, M-25 y M-27. Ninguno está en el fichero de T182.
- **Códigos devueltos:** no he visto los códigos exactos que devuelve cada caso de categoría ajena, porque la prueba no los registra. La conclusión de que el código de producción responde `400 CATEGORIA_NO_VALIDA` sale de leer `categorias.reglas.ts`, `categorias.service.ts` y `movimientos.service.ts`.
