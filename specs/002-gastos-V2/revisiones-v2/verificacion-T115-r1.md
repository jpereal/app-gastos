---
tipo: verificacion
objetivo: T115
rango: 270723d
veredicto: APROBADO
bloqueantes: 0
antes_siguiente_fase: 0
menores: 1
---

# Revisión T115 · 270723d

## Resumen
He revisado el commit de corrección `270723d`. Responde al único bloqueante del informe de control de T115 (H-01). En `schema.prisma`, el valor por defecto de `codCategoria` ha pasado de `dbgenerated("nextval('seq_categoria_propia')")` a `autoincrement()`. Ahora `prisma migrate diff` entre la base y el esquema sale vacío, y la secuencia ya no se borraría. H-01 queda corregido. La corrección introduce un problema menor: `schema.prisma` ya no coincide con lo que prescribe `data-model.md` §10, y el documento no se ha actualizado.

## Estado de los hallazgos anteriores
| Hallazgo | Gravedad | Estado | Commit | Nota |
|---|---|---|---|---|
| H-01 · Prisma propone borrar la secuencia de categorías propias | Bloqueante | Corregido | `270723d` | `pnpm --filter api exec prisma migrate diff --from-schema-datasource prisma/schema.prisma --to-schema-datamodel prisma/schema.prisma --script` devuelve «This is an empty migration». `migrate status`: «Database schema is up to date!», con 17 migraciones. `prisma validate` pasa. El valor por defecto de la base sigue siendo `nextval('seq_categoria_propia'::regclass)`: la corrección solo toca `schema.prisma` y no edita la migración 17 (`git diff --stat ac08a97 HEAD -- apps/api/prisma/migrations` sale vacío) |
| H-02 · El disparador de jerarquía no protege a las hijas cuando cambia la madre | Menor | No se cuenta en este ciclo | — | Va al registro de menores |

## Hallazgos

### H-03 · Menor · `schema.prisma` se aparta de `data-model.md` §10 sin actualizar el documento
- **Tarea:** T115
- **Dónde:** `apps/api/prisma/schema.prisma:53` frente a `specs/002-gastos-V2/data-model.md:719` y `:756`
- **Qué falla:** el código usa ahora `@default(autoincrement())`. `data-model.md` sigue diciendo, en la tabla de §10 y en el modelo `Categoria` de referencia, que el valor por defecto se declara con `dbgenerated`. Esa es justo la forma que provocaba el `DROP SEQUENCE` de H-01.
- **Por qué importa:** el documento vinculante y el código se contradicen. Si alguien regenera o revisa `schema.prisma` siguiendo `data-model.md`, por ejemplo al alinear el esquema en T120, vuelve a introducir H-01. `AGENTS.md` pide señalar el problema cuando un documento está equivocado, no apartarse de él en silencio. Además, `autoincrement()` en Prisma suele significar una secuencia propia de la columna, y aquí la secuencia es compartida y empieza en 10 000 000. Sin una nota, quien lea el esquema no entiende por qué se declara así.
- **Propuesta de solución:** corregir `data-model.md` §10, la fila de la tabla y el modelo de referencia, para que diga lo que funciona. Conviene anotar el motivo: Prisma interpreta cualquier `nextval` como `autoincrement()`, y `dbgenerated` le hace proponer el borrado de la secuencia. Si se considera útil, añadir también un comentario breve en `schema.prisma` que remita a la secuencia `seq_categoria_propia`.

## Comprobaciones de la constitución
- **I · Aislamiento por usuario:** no aplica. La corrección solo cambia el valor por defecto de una columna en `schema.prisma`, sin rutas ni consultas.
- **II · Secretos:** cumple. El commit solo toca `schema.prisma` y no contiene secretos.
- **III · Exactitud de los importes:** no aplica.
- **IV · Errores sin filtración:** no aplica.
- **V · Contrato compartido:** cumple. No toca `packages/shared` ni expone `id_movimiento`.
- **VI · Mobile-first:** no aplica.
- **VII · Migraciones versionadas:** cumple. El esquema de Prisma y la base coinciden (diff vacío). No se ha editado ninguna migración aplicada. `git diff --stat 382ed91~1 HEAD -- apps/api/prisma/migrations` sigue mostrando solo las cinco migraciones nuevas de la V2.
- **VIII · La especificación precede al código:** cumple. No añade funcionalidad; la desviación documental está en H-03.

**Commit propio:** cumple. `270723d` es un commit independiente, lleva `T115:` delante y la nota «(revisión T115)», como pide `AGENTS.md`.

## Criterios de terminación
| Tarea | ¿Se cumple? | Nota |
|---|---|---|
| T115 | Sí | Lo enumerado ya se había comprobado en el control y la corrección no lo toca. La autorrelación compuesta sigue resuelta (`prisma validate` pasa), y ahora el esquema está alineado con la base (diff vacío) |

## Lo que no he podido comprobar
- **Comparación entre las migraciones y `schema.prisma`** (`--from-migrations`): no la he hecho, porque necesita una base auxiliar (*shadow*) que no tengo permitida. He comparado la base contra el esquema y `migrate status` dice que la base está al día, así que tomo el resultado como equivalente.
- **`pnpm lint`:** pasa.
- **`pnpm --filter api test`:** 8 fallos, en `esquema.spec.ts` (5) y `cascada.spec.ts` (3). `aislamiento.spec.ts` e `importes.spec.ts` fallan en la preparación. Es el mismo conjunto que en el control: los fallos esperables antes de T122 y T125 que describe `entorno.md`. La corrección no añade ninguno.
- **`pnpm --filter web test`:** los mismos 2 fallos que en el control, en `apps/web/src/app/features/gastos/gastos.store.spec.ts:340` y `:482` (`acumuladoMes()` devuelve `'0.00'` en lugar de `'50.00'`). La corrección no toca `apps/web`. La causa sigue sin averiguar y queda para el cierre de F8.
