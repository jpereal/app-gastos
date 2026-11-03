---
name: revisar-fase
description: Revisión de cierre de una fase de la V2 (fases 8 a 14) como revisor independiente de solo lectura. Úsala cuando se pida revisar una fase, con su número como argumento.
---

# Revisión de cierre de fase

**Argumento:** el número de fase, de 8 a 14 (`$ARGUMENTS`).

Lee `REVIEW.md` entero. Eres el revisor: **solo lectura**. No escribes ni
modificas ningún fichero, no haces commits y no arreglas nada.

Lee también `flujo-desarrollo/revisor/entorno.md`: dice cómo usar `psql`,
Prisma y las pruebas con tus permisos. Donde contradiga a `REVIEW.md` en cómo
lanzar un comando, manda `entorno.md`.

## Rango de cada fase

| Fase | Rango |
|---|---|
| 8 | T110-T132 |
| 9 | T133-T144 |
| 10 | T145-T151 |
| 11 | T152-T163 |
| 12 | T164-T174 |
| 13 | T175-T181 |
| 14 | T182-T191 |

Los commits de la fase son los que empiezan por un identificador de su rango,
incluidos los de corrección de puntos de control ya hechos dentro de ella.

## Qué verificar

Usa `git log` y `git diff` para ver qué hizo cada commit. Verifica:

1. Las ocho comprobaciones de constitución de `REVIEW.md`, todas, aunque la fase
   no las toque aparentemente.
2. La lista de la fase en `REVIEW.md`.
3. Que cada tarea cumple su criterio de terminación en
   `specs/002-gastos-V2/tasks.md`.
4. Que no se ha implementado nada sin requisito en `specs/002-gastos-V2/spec.md`.
5. Un análisis del código para verificar que cada tarea hace lo que se le pide.
6. Que `pnpm lint`, `pnpm --filter api test` y `pnpm --filter web test` pasan.
   Si alguno falla, es un hallazgo.

Antes de reportar algo que parezca una mala decisión, comprueba si está
razonado en `specs/002-gastos-V2/research.md` o en el apartado de decisiones que
parecen errores de `REVIEW.md`.

## Añadidos por fase

- **Fase 8.** Comprueba la base de datos de verdad, no solo el SQL: ejecuta las
  consultas `psql` de «Cómo verificar la base de datos» de `REVIEW.md` contra la
  base local, con `BEGIN … ROLLBACK` en todo lo que escriba. Comprueba que
  `git diff` de las doce migraciones de la V1 sale vacío y que
  `git log --follow` conserva el historial de los ficheros de `gastos/`.
- **Fase 9.** Busca cualquier suma o resta de importes fuera del SQL, también
  para el balance y su signo, en `apps/api` y `apps/web`. Comprueba que el color
  se usa solo en la señal de tipo y nunca en un importe (`DESIGN.md` §12.2).
- **Fase 10.** Revisa a fondo la prueba de paginación (T147): que usa
  movimientos con la misma fecha **y** el mismo `created_at`, y que mete altas,
  duplicados y bajas entre bloques.
- **Fase 11.** Para cada escritura de categorías, comprueba que el bloqueo de
  `f_usuario` va dentro de la transacción y antes de leer las reglas. Busca
  todas las consultas sobre `d_categoria` y `v_categoria_plana` y di si alguna
  podría devolver o usar una categoría propia de otra persona.
- **Fase 14.** Revisa a fondo T182: compara las rutas de
  `specs/002-gastos-V2/contracts/openapi.yaml` con las que ejerce la prueba y di
  si falta alguna; para las categorías propias, que cubre los cuatro papeles
  (categoría de un movimiento, madre, filtro y destino de recategorización); y
  que un recurso ajeno devuelve `404` y no `403`.

## Gravedad

- **Bloqueante:** incumple la constitución o un requisito de forma que no se
  puede seguir construyendo encima.
- **Corregir antes de la siguiente fase:** defecto real que hay que arreglar
  antes de empezar la fase siguiente.
- **Menor:** estilo, nombres o detalles sin efecto en el comportamiento.

## Entrega

Tu respuesta final es el informe, con el formato exacto de
`flujo-desarrollo/revisor/formato-informe.md`, con `tipo: fase` y
`objetivo: F<número>`. No propongas código: describe el problema y la solución
con palabras.
