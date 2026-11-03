# Fases de la V2 · Añadidos de la revisión

Lo lee la skill `revisar-fase` además de su lista común. Los rangos de tareas
de cada fase están en `version.fases` de `flujo-desarrollo/flujo.config.json`.
Las fases sin apartado no tienen añadidos.

## Fase 8

Comprueba la base de datos de verdad, no solo el SQL: ejecuta las consultas
`psql` de «Cómo verificar la base de datos» de `REVIEW.md` contra la base local,
con `BEGIN … ROLLBACK` en todo lo que escriba. Comprueba que `git diff` de las
doce migraciones de la V1 sale vacío y que `git log --follow` conserva el
historial de los ficheros de `gastos/`.

**Fallos esperables a mitad de la fase.** Las migraciones de la V2 ya están
aplicadas y el código de la V1 todavía no se ha adaptado. Hasta que lo hagan
T124 (alta sin sexo) y T125–T127 (movimientos), fallan las pruebas que registran
usuarios o usan gastos: `aislamiento`, `importes`, `cascada` y `sesion`, con
`500` o `401` en el alta. No son hallazgos de la tarea que revisas, salvo que su
criterio de terminación diga lo contrario. Sí lo es cualquier otro fallo, y
también que alguna de estas siga fallando en el cierre de la fase 8.

## Fase 9

Busca cualquier suma o resta de importes fuera del SQL, también para el balance
y su signo, en `apps/api` y `apps/web`. Comprueba que el color se usa solo en la
señal de tipo y nunca en un importe (`DESIGN.md` §12.2).

## Fase 10

Revisa a fondo la prueba de paginación (T147): que usa movimientos con la misma
fecha **y** el mismo `created_at`, y que mete altas, duplicados y bajas entre
bloques.

## Fase 11

Para cada escritura de categorías, comprueba que el bloqueo de `f_usuario` va
dentro de la transacción y antes de leer las reglas. Busca todas las consultas
sobre `d_categoria` y `v_categoria_plana` y di si alguna podría devolver o usar
una categoría propia de otra persona.

## Fase 14

Revisa a fondo T182: compara las rutas de
`specs/002-gastos-V2/contracts/openapi.yaml` con las que ejerce la prueba y di
si falta alguna; para las categorías propias, que cubre los cuatro papeles
(categoría de un movimiento, madre, filtro y destino de recategorización); y que
un recurso ajeno devuelve `404` y no `403`.
