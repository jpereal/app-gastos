---
tipo: fase
objetivo: F8
rango: T110-T132
veredicto: CORREGIR
bloqueantes: 0
antes_siguiente_fase: 3
menores: 5
---

# Revisión F8 · T110-T132

## Resumen
He revisado los 25 commits de la fase 8, de `524be8d` (T110) a `3f35ade` (T132), con las dos correcciones de T115. El esquema de la V2 está bien. Lo he comprobado en la base local, con todas las escrituras dentro de `BEGIN … ROLLBACK`: restricciones, claves compuestas, índices de hermanas, disparador de jerarquía, catálogo 14/65/105 y 9/29, 34 iconos, sin `d_sexo` y Prisma sin diferencias con la base. `pnpm lint` y las pruebas de `api` (352) y `web` (288) pasan. Quedan tres defectos que hay que corregir antes de la fase 9:
- el renombrado de T125 y T123 no conserva el historial de cinco ficheros;
- el resumen inventa en TypeScript los campos `ingresos`, `gastos` y `balance`;
- T127 adelanta la edición con cambio de tipo, que es de T175.

## Hallazgos

### H-01 · Corregir antes de la siguiente fase · El renombrado no conserva el historial de cinco ficheros
- **Tarea:** T125 (y T123)
- **Dónde:** commit `f962562`: `apps/api/src/movimientos/movimientos.controller.ts`, `movimientos.module.ts`, `movimientos.repository.ts` y `movimiento-db.mapeador.ts`. Commit `d9fb3d3`: `packages/shared/src/movimiento.ts`.
- **Qué falla:**
  - `git log --follow` de los cuatro ficheros del backend empieza en T125.
  - El de `movimiento.ts` empieza en T123.
  - Git registra borrado más alta, no renombrado. El motivo es que el cambio de nombre y una reescritura grande van en el mismo commit, y la similitud queda por debajo del 50 % (R026–R045 con `-M20%`).
  - El resto de ficheros de `gastos/`, y toda la feature del frontend (T129), sí conservan su historial.
- **Por qué importa:** el criterio de T125 dice «`git log --follow` conserva el historial de cada fichero», y T123 pide `movimiento.ts` «antes `gasto.ts`, con `git mv`». También lo exigen la línea roja de `AGENTS.md` sobre `git mv` y la lista de la fase 8 de `REVIEW.md`. Se pierde la trazabilidad de la V1 justo en el controlador, el repositorio y los tipos del contrato.
- **Propuesta de solución:** separar el renombrado puro, sin cambios de contenido, de la adaptación, para que Git lo detecte como tal. `develop` va 25 commits por delante de `origin/develop`, así que aún se puede reescribir la historia local. Pero eso cambia los identificadores de commit que citan los informes y el registro de menores (por ejemplo `897503d`), así que la decisión es de la responsable. Si no se reescribe, hay que dejarlo anotado como excepción aceptada.

### H-02 · Corregir antes de la siguiente fase · El resumen inventa `ingresos`, `gastos` y `balance` fuera del SQL
- **Tarea:** T125 (consumido en T129)
- **Dónde:** `apps/api/src/movimientos/resumen.repository.ts:87-93` y `apps/web/src/app/features/movimientos/movimientos.store.ts:196-206`
- **Qué falla:**
  - La consulta suma todos los movimientos sin distinguir tipo.
  - Después, en TypeScript, rellena `ingresos: '0.00'`, `gastos: total` y `balance: \`-${total}\``.
  - El alta ya acepta `tipoMovimiento: 'ingreso'` con una categoría de ingreso (T127). Un ingreso creado por la API se contaría como gasto y daría un balance negativo falso.
  - El frontend consume `p.gastos ?? p.total` y sigue sumando los periodos con `sumarCadenasImporte`, que viene de la V1.
- **Por qué importa:**
  - Principio III y D-24: totales y balance se calculan en SQL, y el frontend no suma.
  - Principio VIII: el balance es de T133, en la fase 9, y la fase 8 «no añade funcionalidad».
  - La respuesta tiene la forma del contrato, pero su contenido es falso.
- **Propuesta de solución:** que el resumen no fabrique campos en la aplicación. O bien se calculan ingresos, gastos y balance en SQL por tipo, que es adelantar T133 y debería acordarse, o bien se mantiene en esta fase la forma de la V1 hasta T133. La suma del frontend debe desaparecer con T138. Conviene que su criterio lo diga expresamente.

### H-03 · Corregir antes de la siguiente fase · T127 adelanta la edición con cambio de tipo (T175)
- **Tarea:** T127
- **Dónde:** `apps/api/src/movimientos/movimientos.service.ts:316-334`
- **Qué falla:**
  - La edición ya acepta cambiar `tipoMovimiento`, exige categoría al cambiarlo y revalida la categoría (RF-098, RF-099).
  - Es el contenido de T175, en la fase 13, y el criterio de T127 solo habla de alta y lectura.
  - Además, la condición `dto.tipoMovimiento !== undefined` revalida la categoría aunque el tipo enviado sea el mismo y la categoría no cambie. Con una categoría desactivada, eso respondería `409`, en contra de RF-099 («una desactivada se conserva»). Hoy no se puede dar, porque aún no hay categorías propias.
- **Por qué importa:** Principio VIII y la lista de la fase 8 de `REVIEW.md` («No hay funcionalidad nueva»). Además, el comportamiento adelantado no cumple el criterio de la tarea que le corresponde.
- **Propuesta de solución:** limitar la edición de esta fase a lo que hacía la V1, con la categoría validada contra el tipo actual del movimiento, y dejar el cambio de tipo para T175. Si la responsable prefiere conservarlo, que se reasigne a T175 de forma explícita y se corrija la condición de revalidación.

### H-04 · Menor · La vista no tiene «`activo` de cada nivel», como pide el criterio de T116
- **Tarea:** T116
- **Dónde:** `apps/api/prisma/migrations/20261101122000_v2_vista_categorias/migration.sql`; `specs/002-gastos-V2/data-model.md:533-561` frente a `tasks.md:98`
- **Qué falla:** `v_categoria_plana` tiene una sola columna `activo`, la del nodo. El criterio de T116 pide `activo` de cada nivel. La migración sigue fielmente `data-model.md` §6, que tampoco lo tiene, así que los dos documentos se contradicen.
- **Por qué importa:** la contradicción tiene que resolverla la responsable, no quien construye (`AGENTS.md`, «Cuando algo no encaja»). Si las fases 11 y 12 necesitan saber si un ancestro está desactivado, la vista se quedará corta.
- **Propuesta de solución:** que la responsable decida qué documento manda y se corrija el otro. Si hacen falta las columnas por nivel, se añaden en una migración nueva.

### H-05 · Menor · Las pruebas importan tipos de «gasto» que ya no existen
- **Tarea:** T125 (los ficheros se tocaron también en T132)
- **Dónde:** `apps/api/test/importes.spec.ts:27,209,221,227` y `apps/api/test/cascada.spec.ts:27,236`
- **Qué falla:** importan `Gasto` y `ListaGastos` de `@gastos/shared`, que ya no los exporta. Vitest no comprueba tipos y por eso las pruebas pasan. Pero una comprobación de tipos de `apps/api`, cuyo `tsconfig.json` incluye `test/`, fallaría. Quedan además nombres como `resGasto` y `numGastos`.
- **Por qué importa:** son restos de «gasto» después del renombrado, contra el criterio de T125. Y dejan sin comprobación de tipos la prueba obligatoria de exactitud de importes.
- **Propuesta de solución:** importar `Movimiento` y `ListaMovimientos` y renombrar las variables al dominio de movimiento.

### H-06 · Menor · Tipo `CategoriaPropia` añadido sin tarea
- **Tarea:** T128
- **Dónde:** `packages/shared/src/catalogo.ts:29-32`
- **Qué falla:** T128 añade `CategoriaPropia`, con `activo` y `tieneMovimientosEnRama`. No lo usa nadie y no está entre los tipos que pide T123 ni T128. Es de la fase 11.
- **Por qué importa:** Principio VIII, alcance adelantado sin tarea.
- **Propuesta de solución:** retirarlo y que lo cree la tarea de la fase 11 que lo necesite.

### H-07 · Menor · `categoriasGastos` y `categoriasIngresos` sin uso
- **Tarea:** T132
- **Dónde:** `apps/web/src/app/core/catalogos.service.ts:35-41`
- **Qué falla:** son dos `computed` nuevos que nadie usa ni prueba. Los selectores filtran con `filtrarCategoriasPorPadre`, con `'gasto'` por defecto. Las dos funciones de filtrado, la del servicio y la de `shared/iconos.ts`, conservan además la condición `!c.tipoMovimiento ||`, que no puede darse porque `Categoria.tipoMovimiento` es obligatorio.
- **Por qué importa:** Principio VIII («no añadas abstracciones por si acaso»). `categoriasIngresos` adelanta la fase 9.
- **Propuesta de solución:** retirar los dos `computed` y la condición, que nunca se cumple.

### H-08 · Menor · Los tipos compartidos tienen campos que no están en el contrato
- **Tarea:** T123
- **Dónde:** `packages/shared/src/movimiento.ts:77-79` y `:96`
- **Qué falla:** `ListaMovimientos` declara `total?`, `limite?` y `desplazamiento?`, y `PeriodoResumen` declara `total?`. Ninguno está en `openapi.yaml` (`ListaMovimientos` y `Resumen`). Son los de la V1, que el código todavía usa.
- **Por qué importa:** el criterio de T123 pide «nombres del contrato» (Principio V). El tipo compartido describe a la vez dos versiones de la API.
- **Propuesta de solución:** anotar en el propio tipo que esos campos son provisionales y que T133 y la fase 10 los retiran, o retirarlos en cuanto se resuelva H-02. Conviene que los criterios de T133 y T146 lo mencionen.

## Comprobaciones de la constitución
- **Aislamiento por usuario (I):** cumple.
  - Ninguna ruta recibe `idUser` del cliente.
  - Detalle, edición y baja filtran por `cod_publico` e `id_user` (control T126).
  - `buscarCategoria` limita a `id_user IS NULL OR id_user = :sub`, y `GET /categorias` filtra `idUser: null`.
  - En la base, el disparador rechaza colgar una categoría de una madre ajena.
  - Las consultas de lista y detalle no añaden el filtro de dueña sobre la vista que exige `data-model.md` §6. Hoy no filtran nada porque se unen a través de los movimientos de la persona. Debe resolverse en T163.
- **Exactitud de los importes (III):** incumple; ver H-02. El resto cumple: `NUMERIC(12,2)`, importes como cadena y ningún `Number()` sobre un importe en `apps/` (el de `lista.repository.ts:105` es un conteo).
- **Secretos fuera del repositorio (II):** cumple. `git log --all --full-history -- .env apps/api/.env` sale vacío. Hay un solo `.env`, en la raíz, y sus `DATABASE_URL*` activas apuntan a `localhost:1523`; las de Neon están comentadas.
- **Errores sin filtración (IV):** cumple en lo revisado. Ajena e inexistente dan el mismo `CATEGORIA_NO_VALIDA`, y un `codPublico` mal formado da el mismo `404` (control T126).
- **Contrato compartido (V):** cumple con la salvedad de H-08. `id_movimiento` no sale en ningún tipo ni respuesta, y los tipos no se redeclaran en el frontend.
- **Mobile-first (VI):** cumple en lo que toca la fase, que en el frontend solo retira el campo de sexo y renombra. `responsive.spec.ts` pasa.
- **Migraciones versionadas (VII):** cumple.
  - `git diff 524be8d^ HEAD` de las doce carpetas de la V1 sale vacío.
  - Las nueve nuevas siguen el orden de §11.2.
  - `prisma migrate status` está al día y `migrate diff` entre la base y `schema.prisma` no da diferencias.
- **La especificación precede al código (VIII):** incumple; ver H-02, H-03, H-06 y H-07.

## Criterios de terminación
| Tarea | ¿Se cumple? | Nota |
|---|---|---|
| T110 | Parcial | El `.env` apunta a la base local, y esta tiene 0 usuarios y 0 movimientos. No he podido verificar que el reset se hiciera una sola vez con confirmación. El commit está vacío |
| T111 | Sí | `tipo_movimiento` `NOT NULL`, sin valor por defecto y con `chk_movimiento_tipo`. Un alta sin tipo se rechaza en la base |
| T112 | Sí | `cod_publico` UUID v4 (versión 4 comprobada) con `uq_movimiento_publico`, e `idx_movimiento_usuario_orden` sobre los cuatro campos |
| T113 | Sí | 34 iconos en `d_icono` |
| T114 | Sí | Catálogo de la V1 vaciado. No he reproducido el fallo con movimientos |
| T115 | Sí | Comprobado en la base: rango, icono, jerarquía, claves compuestas, hermanas sin acentos y madre ajena. M-01 sigue pendiente en el registro |
| T116 | Parcial | H-04 |
| T117 | Sí, con reserva | Volúmenes, códigos de ingreso e iconos de nivel 1 coinciden con los JSON. No hay script generador en el repositorio, así que no puedo confirmar que no se transcribiera a mano |
| T118 | Sí | Migración aplicada sin abortar, con volúmenes 184 y 38 |
| T119 | Sí | `to_regclass('d_sexo')` es NULL, y `f_usuario` no tiene `cod_sexo` |
| T120 | Sí | Sin diferencias entre la base y `schema.prisma`, y `migrate status` al día |
| T121 | Sí | Solo `upsert` de monedas y países. No he ejecutado la siembra |
| T122 | Sí | `esquema.spec.ts` pasa |
| T123 | Parcial | H-01 (historial de `movimiento.ts`) y H-08 |
| T124 | Sí | `codSexo` se rechaza como campo desconocido, y no queda ninguna constante de sexo |
| T125 | No | H-01, H-02 y H-05 |
| T126 | Sí | Control T126 aprobado. M-03 sigue pendiente |
| T127 | Sí, con H-03 | Alta con tipo obligatorio, `400`/`409` en el orden de §4.3 y moneda heredada del perfil. Adelanta T175 |
| T128 | Sí | Filtra `idUser: null` y devuelve `tipoMovimiento` y `codIcono`. H-06 |
| T129 | Sí | Rutas `/movimientos`, detalle por `codPublico`, alta con `'gasto'` e historial conservado |
| T130 | Sí | Constante indexada por `codIcono`, con Recibo por defecto, y la lista usa `categoria.codIcono` |
| T131 | Sí | Sin sexo en el alta ni en el perfil |
| T132 | Sí, con H-07 | Los selectores solo ofrecen gastos. Lint y pruebas de `api` y `web` pasan. El recorrido de punta a punta lo cubren las pruebas de integración, no una sesión real |

## Lo que no he podido comprobar
- **Que el reset de T110 se hiciera una sola vez, con confirmación, y que no se tocara la rama de Neon.** No queda rastro en el repositorio.
- **`prisma migrate diff --from-migrations`.** Necesita una base sombra de la que no tengo credenciales sin expandir variables. He comparado la base, ya creada desde las 21 migraciones, con `schema.prisma`: «No difference detected».
- **La comprobación de tipos de `apps/api` (`tsc --noEmit`) que confirmaría H-05.** El comando se ha denegado. Que esos tipos no existen sí lo he verificado: `@gastos/shared` no exporta `Gasto` ni `ListaGastos`.
- **La comparación completa del catálogo de gastos con su JSON.** El script de `node` se ha denegado. He comprobado los volúmenes, los 38 códigos de ingreso uno a uno y los iconos de nivel 1.
- **El fallo de las migraciones 13 y 16 con movimientos.** Habría que reaplicarlas.
- **La idempotencia de la siembra.** Habría que ejecutarla, y eso escribe en la base.
- **El recorrido de punta a punta en un navegador, a 360 y 1280 px.** No he arrancado la aplicación.
