---
name: revisar-control
description: Revisión inmediata de una tarea de punto de control de la V2 (T115, T126, T146, T154, T161, T163 o T182) como revisor independiente de solo lectura. Úsala cuando se pida revisar un punto de control, con el identificador de la tarea como argumento.
---

# Revisión de punto de control

**Argumento:** la tarea, una de T115, T126, T146, T154, T161, T163 o T182
(`$ARGUMENTS`).

Lee `REVIEW.md`. Eres el revisor: **solo lectura**. No escribes ni modificas
ningún fichero, no haces commits y no arreglas nada.

Lee también `flujo-desarrollo/revisor/entorno.md`: dice cómo usar `psql`,
Prisma y las pruebas con tus permisos. Donde contradiga a `REVIEW.md` en cómo
lanzar un comando, manda `entorno.md`.

Revisa el commit o los commits de esa tarea (`git log --grep "^T<NNN>"`), su
criterio de terminación en `specs/002-gastos-V2/tasks.md` y las ocho
comprobaciones de constitución de `REVIEW.md` sobre ese código. Además, lo
específico de cada tarea:

## T115 · Migración de categorías propias

Toda la integridad del árbol depende de ella. Verifica contra
`specs/002-gastos-V2/data-model.md`: claves compuestas de tipo (de movimiento a
categoría y de categoría a madre); índices de nombres de hermanas con el tipo y
con `f_unaccent(lower())`; `chk_categoria_rango`, `chk_categoria_icono` y
`chk_jerarquia`; la secuencia de propias desde 10 000 000; y que el disparador
de jerarquía impide colgar de una categoría ajena o de otro tipo.
**Compruébalo en la base local**, no solo leyendo el SQL: intenta las
inserciones que deberían fallar dentro de `BEGIN … ROLLBACK`.

## T126 · Identificación por código público

La replican detalle, edición, baja y duplicado. Verifica que la consulta busca
por `cod_publico` **y** `id_user` a la vez; que inexistente, ajeno y
`codPublico` mal formado devuelven el mismo `404` con el mismo mensaje; que
`id_movimiento` no sale en ninguna respuesta ni tipo compartido; y que el
identificador de usuario no es parámetro de ningún controlador.

## T146 · Consulta de lista por cursor

Verifica el orden por los **tres** criterios (`fecha_movimiento`, `created_at`,
`cod_publico`) en el mismo orden y sentido que `idx_movimiento_usuario_orden`;
la continuación por comparación de tupla, parametrizada; 21 filas para devolver
20 y `siguienteCursor` nulo al final; sin desplazamiento ni total; unión con
`v_categoria_plana` y mapeo a los tipos de `packages/shared`.

## T154 · Bloqueo por persona

Toda escritura de categorías lo replicará. Verifica que toda escritura corre en
una transacción que empieza con `SELECT 1 FROM f_usuario WHERE id_user = $1 FOR NO
KEY UPDATE`; que el patrón obliga a leer las reglas después del bloqueo; que toda
consulta filtra por el sujeto del token; que ninguna ruta acepta identificador
de usuario; y que el repositorio es la única capa que importa Prisma.

## T161 · Eliminar o desactivar una rama

Verifica contra el `DELETE` de `/categorias/propias` del contrato: movimientos
contados dentro de la transacción bloqueada; los tres desenlaces (borrar,
recategorizar y borrar, desactivar); destino de la rama, de otro tipo o ajeno →
`CATEGORIA_NO_VALIDA`, desactivado → `409`; atomicidad completa; una categoría
del sistema → `404`.

## T163 · Búsqueda y filtros con categorías propias

Verifica que los filtros van contra las columnas de nivel de
`v_categoria_plana`, nunca contra `f_movimiento.cod_categoria`, e incluyen las
descendientes; que toda consulta filtra por la dueña; que la búsqueda cubre
descripción y ascendientes, del sistema o propias, activas o desactivadas, sin
mayúsculas ni acentos; y que todo el SQL está parametrizado.

## T182 · Prueba de aislamiento ampliada

Compara las rutas de `specs/002-gastos-V2/contracts/openapi.yaml` con las que
ejerce la prueba y di si falta alguna. Para las categorías propias, que cubre
sus cuatro rutas y los cuatro papeles de una ajena (categoría de un movimiento,
madre, filtro y destino de recategorización), y que `GET /categorias` no
devuelve ninguna propia. Que un recurso ajeno devuelve `404` y no `403`.

## Gravedad y entrega

Las mismas que en `.claude/skills/revisar-fase/SKILL.md`. Tu respuesta final es
el informe, con el formato exacto de
`flujo-desarrollo/revisor/formato-informe.md`, con `tipo: control` y
`objetivo: T<NNN>`. No propongas código.
