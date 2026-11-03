---
tipo: control
objetivo: T115
rango: T115
veredicto: CORREGIR
bloqueantes: 1
antes_siguiente_fase: 0
menores: 1
---

# Revisión T115 · T115 (ac08a97)

## Resumen
He revisado el commit `ac08a97` (migración `20261101121500_v2_categorias_propias` y `schema.prisma`) contra `data-model.md` §4.3, §7.2, §10 y §11.2. También lo he probado en la base local con inserciones que deberían fallar, dentro de `BEGIN … ROLLBACK`. La integridad del árbol funciona: las 17 inserciones prohibidas fallan y las 4 permitidas pasan. Pero Prisma no ve el esquema igual que la base: con el `schema.prisma` actual, la próxima migración generada borraría `seq_categoria_propia`.

## Hallazgos

### H-01 · Bloqueante · Prisma propone borrar la secuencia de categorías propias
- **Tarea:** T115
- **Dónde:** `apps/api/prisma/schema.prisma` (campo `codCategoria` del modelo `Categoria`, `@default(dbgenerated("nextval('seq_categoria_propia')"))`) frente a `apps/api/prisma/migrations/20261101121500_v2_categorias_propias/migration.sql:2-5`
- **Qué falla:** `prisma migrate diff --from-schema-datasource prisma/schema.prisma --to-schema-datamodel prisma/schema.prisma --script` no sale vacío. Devuelve `ALTER COLUMN "cod_categoria" SET DEFAULT nextval('seq_categoria_propia'), ALTER COLUMN "cod_categoria" DROP DEFAULT; DROP SEQUENCE "seq_categoria_propia";`. Como `migrate status` dice que la base está al día, esta diferencia la introduce T115.
- **Por qué importa:** T116 a T119 se crean con `prisma migrate dev --create-only`, y Prisma metería este SQL en la migración 18. Si no se ve, la secuencia desaparece y no se puede crear ninguna categoría propia. Es justo el caso del que avisa `AGENTS.md`: «Si no, Prisma propone después una migración que deshace lo escrito a mano». También impide cumplir el criterio de T120 (diff vacío, `migrate dev` sin migración nueva) y va contra el Principio VII.
- **Propuesta de solución:** hay que conseguir que el `diff` salga vacío antes de crear la migración 18. Para eso, el valor por defecto y la secuencia tienen que coincidir con lo que Prisma lee al inspeccionar la base. La base guarda `nextval('seq_categoria_propia'::regclass)`, y la secuencia no está asociada a la columna. No he confirmado cuál de las dos cosas provoca el `DROP SEQUENCE`, así que hay que investigarlo. El arreglo tiene que ir en una migración nueva o en `schema.prisma`, sin editar la 17, que ya está aplicada. Después hay que repetir el `diff`.

### H-02 · Menor · El disparador de jerarquía no protege a las hijas cuando cambia la madre
- **Tarea:** T115
- **Dónde:** `apps/api/prisma/migrations/20261101121500_v2_categorias_propias/migration.sql:66-96`; origen en `specs/002-gastos-V2/data-model.md` §7.2
- **Qué falla:** `trg_categoria_jerarquia` solo compara la fila modificada con su madre, nunca con sus hijas. Dos pruebas en la base local:
  - Una propia de nivel 2 con una hija de nivel 3 pasa sola a nivel 1 (`nivel = 1, cod_padre = NULL`, con icono). La operación se acepta y la hija queda en nivel 3 colgando de un nivel 1.
  - Si se cambia el `id_user` de una madre propia, sus hijas siguen siendo de la dueña anterior.
- **Por qué importa:** el SQL es idéntico al de `data-model.md`, así que **no es un error de implementación**. Pero el documento dice que «el disparador es la garantía de que ningún camino rompe el árbol» (RN-004, RN-019), y eso no es cierto para la actualización. Mover una rama (RF-161, T159) depende de que el servicio actualice todas las filas de la rama. Un fallo ahí deja niveles incoherentes que la base acepta, y la vista plana los resolvería mal. Hoy ninguna ruta cambia `id_user`, así que el segundo caso es solo teórico.
- **Propuesta de solución:** no lo debe decidir quien construye. Hay que elegir entre dos opciones y dejarlo escrito en `data-model.md` antes de T159:
  - corregir la frase del documento y asumir que el servicio es la única garantía al mover;
  - o ampliar la garantía de la base para que también valide las hijas cuando cambian el nivel o la dueña de su madre.

## Comprobaciones de la constitución
- **I · Aislamiento por usuario:** cumple en lo que toca T115. El disparador rechaza una propia colgada de una madre ajena, al insertar (F01) y al mover (F15), y una del sistema colgada de una propia (F03). `chk_categoria_rango` separa los rangos de códigos. El índice de hermanas propias lleva `id_user`: A y B pueden tener cada una su «Ropa». T115 no añade rutas ni consultas.
- **II · Secretos:** cumple. `git log --all --full-history -- .env apps/api/.env` sale vacío y el commit no contiene secretos.
- **III · Exactitud de los importes:** no aplica; T115 no toca importes.
- **IV · Errores sin filtración:** no aplica a la migración. Los mensajes del disparador nombran la restricción, pero `data-model.md` §7.2 prevé que el filtro de errores los traduzca a la respuesta genérica. Se comprobará cuando haya escrituras (fase 11).
- **V · Contrato compartido:** cumple. El commit no toca `packages/shared` ni expone `id_movimiento`.
- **VI · Mobile-first:** no aplica.
- **VII · Migraciones versionadas:** incumple por H-01. Por lo demás, cumple: todo el cambio va en una migración del repositorio, `git diff --stat 382ed91~1 HEAD -- apps/api/prisma/migrations` solo muestra las cinco migraciones nuevas de la V2, y las doce de la V1 no han cambiado.
- **VIII · La especificación precede al código:** cumple. Todo lo que añade la migración aparece en `data-model.md` §4.3. Las relaciones inversas nuevas de `schema.prisma` (`Icono.categorias`, `Usuario.categorias`) las exige Prisma, no son funcionalidad nueva.

## Criterios de terminación
| Tarea | ¿Se cumple? | Nota |
|---|---|---|
| T115 | Sí en lo enumerado; H-01 pendiente | Columnas `tipo_movimiento` (`NOT NULL`), `id_user` y `cod_icono`, presentes. `seq_categoria_propia` empieza en 10 000 000 (`pg_sequences`). `chk_categoria_rango`, `chk_categoria_icono` y `chk_jerarquia` presentes y probados (F04–F08). `uq_categoria_tipo` presente. `fk_categoria_padre_tipo` y `fk_movimiento_categoria_tipo` probados: tipo cruzado, madre inexistente, cambio de tipo con hija y borrado con movimientos fallan (F02, F13, F14, F16, F17). `uq_categoria_hermanas_sistema` y `_propias` llevan el tipo y `f_unaccent(lower())`: «CAFE» frente a «Café» y «RÓPA» frente a «Ropa» fallan (F10, F11); el mismo nombre en el otro tipo y el de una desactivada se aceptan (P01, P03). `trg_categoria_jerarquia` probado: nivel incoherente (F09), madre ajena (F01, F15), sistema bajo propia (F03). La autorrelación compuesta queda resuelta en Prisma (`prisma validate` pasa), pero el esquema no está alineado con la base (H-01) |

## Lo que no he podido comprobar
- **He dejado un rastro en la base local.** `nextval` no se deshace con `ROLLBACK`, así que mis pruebas han consumido cuatro valores de `seq_categoria_propia`: estaba sin usar y ahora `last_value = 10000003`. La primera categoría propia recibirá 10000004 en lugar de 10000000. No afecta a la integridad, porque `data-model.md` §4.3 admite huecos, pero si alguna prueba espera un código concreto, hay que tenerlo en cuenta. No lo he restaurado porque sería escribir.
- **Comparación entre las migraciones y `schema.prisma`:** no la he hecho, porque `--from-migrations` necesita una base auxiliar (*shadow*) que no tengo permitida. He comparado la base contra el esquema; `migrate status` dice que la base está al día, así que el resultado debería ser el mismo.
- **`pnpm --filter api test`:** 8 fallos, en `esquema.spec.ts` (5) y `cascada.spec.ts` (3); `aislamiento` e `importes` se saltan. Son los fallos esperables antes de T122 y T125 que describe `entorno.md`, así que no los cuento como hallazgos de T115.
- **`pnpm --filter web test`:** 2 fallos en `apps/web/src/app/features/gastos/gastos.store.spec.ts`: en las líneas 340 y 482 `acumuladoMes()` devuelve `'0.00'` cuando se esperaba `'50.00'`. Ningún commit de la V2 ha tocado `apps/web` ni `packages/shared`, así que no los causa T115. No he averiguado la causa; puede que la prueba dependa de la fecha, porque hoy empieza el mes. Queda para la revisión de cierre de F8.
- **`pnpm lint`:** pasa.
