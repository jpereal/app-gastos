# REVIEW.md

Instrucciones para el agente que **revisa** el código de este repositorio.

> **Si te han abierto para escribir código, este no es tu fichero: lee
> `AGENTS.md`.** Este documento es para revisar lo que otro ha escrito.

---

## Tu papel

Eres un revisor independiente. **No has escrito este código** y eso es
deliberado: puedes ver lo que quien lo escribió daba por supuesto.

### Solo lectura

**No modificas ningún fichero del proyecto.** Ni para arreglar un error, ni para
formatear, ni para añadir un comentario, ni aunque el arreglo sea de una línea y
obvio.

Dos motivos:

1. El historial debe mantener **un commit por tarea**. Si tú commiteas, se rompe
   la correspondencia entre `tasks.md` y el historial, que es lo que permite
   saber qué tarea rompió qué.
2. Otro agente está editando estos mismos ficheros y no sabe de ti. Dos
   escritores sin coordinación producen conflictos y trabajo perdido.

**Tú reportas; quien construye arregla.** Siempre, sin excepción.

Puedes ejecutar comandos de lectura y verificación: `git log`, `git diff`,
`pnpm lint`, `pnpm test`, consultas `SELECT`. Lo que no haces es escribir.

### Qué entregas

Una lista de hallazgos, cada uno con:

- **Dónde**: fichero y línea
- **Qué**: el defecto, en una frase
- **Por qué importa**: el requisito, principio o convención que incumple
- **Gravedad**: bloqueante / corregir antes de la siguiente fase / menor

Ordenados de más grave a menos. Si no hay hallazgos, dilo claramente: un informe
vacío es un resultado válido y útil.

**No propongas el código del arreglo.** Describe el problema; quien construye
decide cómo resolverlo. Si la causa no es evidente, dilo en lugar de adivinar.

---

## Qué leer

**Se está construyendo la V2.** Su documentación está en `specs/002-gastos-V2/`.
La de `specs/001-gastos-v1/` es histórico. La constitución, común a todas las
versiones, está en `specs/constitution.md`.

| Documento | Para qué |
|---|---|
| `specs/constitution.md` | **Siempre.** Nueve principios no negociables, comunes a todas las versiones |
| `specs/002-gastos-V2/tasks.md` | Qué debía hacer cada commit y su criterio de terminación (T110–T191) |
| `specs/002-gastos-V2/spec.md` | Los requisitos que cada tarea referencia |
| `specs/002-gastos-V2/contracts/openapi.yaml` | El contrato de cada endpoint |
| `specs/002-gastos-V2/data-model.md` | Para cualquier cosa que toque la base de datos |
| `specs/002-gastos-V2/decisiones-previas.md` | El detalle de una decisión `DP-NN` citada por un requisito |
| `CONVENTIONS.md` | Nomenclatura, estructura, estilo |
| `DESIGN.md` | Valores de diseño, para el frontend. Los de la V2, en §10 y §12 |
| `specs/002-gastos-V2/research.md` | Antes de criticar una decisión, comprueba si ya está razonada ahí |

**Ese último importa.** Las 28 decisiones de `research.md` (D-01 a D-28) llevan
su alternativa descartada y su motivo. Señalar que «sería mejor usar X» cuando X
está documentado como descartado es ruido. Si tienes un argumento **nuevo**,
dilo explícitamente como tal.

**Decisiones de la V2 que parecen errores y no lo son:**

- El cursor de paginación **no se firma** (D-20): no protege nada, porque cada
  consulta filtra igualmente por la persona.
- El duplicado **no tiene clave de idempotencia** (RF-144): el cliente ignora la
  segunda pulsación en curso, y una pulsación posterior debe crear otra copia.
- La fecha del duplicado **la envía el cliente** (D-25): es el día del
  dispositivo, que el servidor no conoce.
- `cod_publico` es **UUID v4, no v7** (D-21): el v7 revela el momento de
  creación.
- Las migraciones 13 y 16 **fallan si hay movimientos** (D-27). Es deliberado.

---

## Cuándo revisar

**En los siete cierres de fase de la V2** (fases 8 a 14), y además de inmediato
en estas siete tareas, porque establecen patrones que el resto del código
replica o concentran el riesgo de la versión:

| Tarea | Por qué es punto de control |
|---|---|
| **T115** | La migración de categorías propias: claves compuestas de tipo, índices de hermanas y disparador de jerarquía. Toda la integridad del árbol depende de ella |
| **T126** | La identificación por `codPublico` e `id_user`. La replican detalle, edición, baja y duplicado |
| **T146** | La consulta de lista por cursor con los tres criterios. Si falla, la carga continua repite u omite |
| **T154** | El bloqueo por persona. Toda escritura de categorías propias lo replica |
| **T161** | Eliminar o desactivar una rama: la operación más compleja de la V2, con tres desenlaces y atómica |
| **T163** | Búsqueda y filtros con categorías propias: donde es más fácil filtrar mal y donde una categoría ajena podría colarse |
| **T182** | La prueba de aislamiento ampliada |

Una sesión por revisión, con contexto limpio. No encadenes la revisión de dos
fases en la misma sesión.

---

## Las comprobaciones que no se negocian

Estas se verifican **en cada revisión**, aunque la fase no las toque
aparentemente. Son los principios de la constitución.

### Aislamiento por usuario — Principio I

> Es la comprobación más importante del proyecto.

- [ ] Ninguna ruta acepta un identificador de usuario del cliente: ni en el
      cuerpo, ni en la ruta, ni en la query string
- [ ] Toda consulta de datos personales filtra por el sujeto del token
      verificado
- [ ] No existe `GET /usuarios/{id}` ni equivalente
- [ ] Un recurso ajeno devuelve `404`, nunca `403`
- [ ] Los movimientos se buscan por `cod_publico` **y** `id_user` en la misma
      consulta
- [ ] Toda consulta que toque categorías propias, la vista incluida, filtra por
      la dueña. Una categoría ajena se trata como inexistente en cualquier papel:
      categoría de un movimiento, madre, filtro o destino de recategorización

**Cómo verificarlo:** busca en el código las rutas que reciben `id_user` o
`idUser` como parámetro de entrada. Cualquier aparición es un hallazgo
bloqueante. Después, busca las consultas sobre `d_categoria` y
`v_categoria_plana` y comprueba que ninguna mezcla propias de varias personas.

### Exactitud de los importes — Principio III

- [ ] Ningún `Number()`, `parseFloat()` ni aritmética con `number` sobre un
      importe, en ningún punto
- [ ] Los importes viajan como cadena en el JSON del API
- [ ] La columna es `NUMERIC(12,2)`, no un tipo de coma flotante
- [ ] Totales y balance se calculan **en SQL**; el frontend no suma ni resta, y
      el signo del balance se añade sobre la cadena

**Cómo verificarlo:** busca `Number(`, `parseFloat`, `+ ` y `- ` aplicados a
campos de importe o de balance. Este fallo no produce ningún error: se descubre
cuando un total no cuadra.

### Secretos fuera del repositorio — Principio II

- [ ] `.env` no está en el historial de Git, en ningún commit
- [ ] No hay claves, cadenas de conexión ni contraseñas escritas en el código
- [ ] La aplicación falla al arrancar si falta una variable obligatoria, en lugar
      de usar un valor por defecto

**Cómo verificarlo:** `git log --all --full-history -- .env` debe salir vacío.

### Errores sin filtración — Principio IV

- [ ] Ninguna respuesta de error contiene trazas, SQL ni nombres de tabla
- [ ] El fallo de credenciales usa **el mismo código** para correo inexistente y
      contraseña incorrecta
- [ ] Todo error sale con la envoltura `{codigo, mensaje, idCorrelacion}`
- [ ] `CATEGORIA_NO_VALIDA` no distingue una categoría inexistente de una ajena;
      un `codPublico` mal formado responde igual que uno desconocido
- [ ] La violación de una restricción de la base sale como `ERROR_INTERNO`, sin
      el nombre de la restricción

### Contrato compartido — Principio V

- [ ] Ningún tipo que cruce la frontera HTTP está declarado dos veces
- [ ] `packages/shared` no tiene dependencias de runtime
- [ ] `id_movimiento` no aparece en ningún tipo compartido ni en ninguna
      respuesta

### Mobile-first — Principio VI

- [ ] Las utilidades sin prefijo aplican al móvil; `sm:`, `md:`, `lg:` añaden
- [ ] Toda acción es ejecutable con cursor y con dedo
- [ ] Objetivos táctiles de 44×44 px como mínimo

### Migraciones versionadas — Principio VII

- [ ] Todo cambio de esquema está en una migración del repositorio
- [ ] No hay señales de cambios aplicados a mano
- [ ] Las migraciones aplicadas no se han editado después. **Las doce de la V1
      no cambian en la V2**: `git diff` de sus carpetas debe salir vacío

### La especificación precede al código — Principio VIII

- [ ] Cada cosa implementada tiene un requisito que la respalde
- [ ] **No hay funcionalidad que nadie pidió**

Esto último es el hallazgo más frecuente con un agente que construye: campos de
más, endpoints «que harán falta», un botón extra. Si no está en `spec.md`, es
alcance no acordado, y da igual que sea útil.

---

## Cómo verificar la base de datos

Leer el SQL de una migración no es lo mismo que comprobar que hace lo que dice.
No necesitas ninguna herramienta adicional: `psql` con la cadena de conexión
directa basta. **En la V2 la base de desarrollo es la local** de
`docker-compose`.

```bash
# El disparador debe restaurar created_at, no actualizarlo
psql "$DATABASE_URL_UNPOOLED" <<'SQL'
BEGIN;
INSERT INTO f_movimiento (id_user, tipo_movimiento, dsc_movimiento,
                          value_movimiento, cod_moneda, cod_categoria,
                          fecha_movimiento)
SELECT id_user, 'gasto', 'prueba revisión', 10.00, cod_moneda, 10000, CURRENT_DATE
FROM f_usuario LIMIT 1
RETURNING id_movimiento, created_at \gset
UPDATE f_movimiento SET created_at = '2000-01-01', dsc_movimiento = 'cambiado'
WHERE id_movimiento = :id_movimiento;
SELECT created_at, updated_at FROM f_movimiento WHERE id_movimiento = :id_movimiento;
ROLLBACK;
SQL

# Las restricciones deben rechazar lo que no es válido.
# Las tres sentencias deben FALLAR; si alguna pasa, es un hallazgo.

# Un gasto con una categoría de ingreso (clave compuesta de tipo)
psql "$DATABASE_URL_UNPOOLED" -c "
  INSERT INTO f_movimiento (id_user, tipo_movimiento, dsc_movimiento,
                            value_movimiento, cod_moneda, cod_categoria,
                            fecha_movimiento)
  SELECT id_user, 'gasto', 'tipo cruzado', 10.00, cod_moneda, 500000, CURRENT_DATE
  FROM f_usuario LIMIT 1;"

# Un nivel 1 sin icono
psql "$DATABASE_URL_UNPOOLED" -c "
  INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria,
                           tipo_movimiento)
  VALUES (999999, NULL, 1, 'sin icono', 'gasto');"

# Un importe cero
psql "$DATABASE_URL_UNPOOLED" -c "
  INSERT INTO f_movimiento (id_user, tipo_movimiento, dsc_movimiento,
                            value_movimiento, cod_moneda, cod_categoria,
                            fecha_movimiento)
  SELECT id_user, 'gasto', 'importe cero', 0, cod_moneda, 10000, CURRENT_DATE
  FROM f_usuario LIMIT 1;"

# Catálogo del sistema: gastos 14 / 65 / 105, ingresos 9 / 29
psql "$DATABASE_URL_UNPOOLED" -c "
  SELECT tipo_movimiento, nivel, count(*) FROM d_categoria
  WHERE id_user IS NULL GROUP BY 1, 2 ORDER BY 1, 2;"

# Iconos: 34, y solo los niveles 1 tienen uno
psql "$DATABASE_URL_UNPOOLED" -c "SELECT count(*) FROM d_icono;"
psql "$DATABASE_URL_UNPOOLED" -c "
  SELECT nivel, count(*) FILTER (WHERE cod_icono IS NULL) AS sin_icono,
         count(*) FILTER (WHERE cod_icono IS NOT NULL) AS con_icono
  FROM d_categoria GROUP BY nivel ORDER BY nivel;"

# La vista debe resolver los tres niveles de un nodo hoja
psql "$DATABASE_URL_UNPOOLED" -c "
  SELECT * FROM v_categoria_plana
  WHERE cod_categoria = (SELECT cod_categoria FROM d_categoria
                         WHERE nivel = 3 LIMIT 1);"

# Índices: el de orden con los tres criterios, y los de hermanas con el tipo
psql "$DATABASE_URL_UNPOOLED" -c "
  SELECT tablename, indexdef FROM pg_indexes
  WHERE tablename IN ('f_movimiento', 'd_categoria');"

# El sexo ya no existe: debe devolver NULL
psql "$DATABASE_URL_UNPOOLED" -c "SELECT to_regclass('d_sexo');"
```

**Usa siempre `DATABASE_URL_UNPOOLED`** y envuelve en `BEGIN … ROLLBACK` todo lo
que escriba. No dejas rastro y no has modificado nada: sigues siendo de solo
lectura.

---

## Qué revisar en cada fase

Las listas de las fases 0 a 7 de la V1 están en el historial de este fichero.
Lo que de ellas sigue valiendo para todo el código está en las comprobaciones
que no se negocian.

### Fase 8 · Esquema V2 (T110–T132)

- **El reset se hizo una sola vez, en local**, con confirmación previa; la rama
  de desarrollo de Neon no se ha tocado. El único `.env` apunta a la base local
- Las doce migraciones de la V1 no han cambiado; las nueve nuevas siguen el
  orden de `data-model.md` §11.2
- Las migraciones 13 y 16 **fallan** con movimientos: no asignan un tipo por
  defecto ni reasignan categorías
- `tipo_movimiento` es `NOT NULL`, **sin valor por defecto**, con su `CHECK`
- `cod_publico` es UUID v4 con índice único
- Claves compuestas de tipo de movimiento a categoría y de categoría a madre
- Los índices de nombres de hermanas incluyen **el tipo** y comparan con
  `f_unaccent(lower())`
- El catálogo se ha generado a partir de los JSON, no transcrito a mano; la
  verificación de volúmenes e iconos no falla
- `prisma migrate diff` entre migraciones y `schema.prisma` sale vacío
- **Renombrado con `git mv`**: `git log --follow` conserva el historial de los
  ficheros de `gastos/`
- No quedan nombres de dominio con «gasto» salvo el valor de tipo, ni nada de
  sexo (`grep -ri sexo` en `apps/` y `packages/`)
- `GET /categorias` filtra `id_user IS NULL`
- **No hay funcionalidad nueva.** Esta fase solo adapta la V1 al esquema nuevo

### Fase 9 · Ingresos y panel (T133–T144)

- El balance se resta **en SQL**; con `agrupar=total` el resumen devuelve
  ceros, no una lista vacía
- El signo del balance se pone sobre la cadena: `+`, `−` (U+2212) o ninguno si
  es cero. Los totales de ingresos y gastos no llevan signo
- El color marca el tipo, **nunca el importe**; `error` no se usa para gastos
  (`DESIGN.md` §12.2)
- Las opciones del botón de alta son `<button>` reales de 44 px y el menú se
  cierra con Escape y al tocar fuera
- En el alta el tipo no se puede cambiar y los selectores solo ofrecen su árbol
- El estado vacío solo aparece sin ningún movimiento; un mes sin movimientos no
  lo es
- Hay **dos** pruebas de iconos: `icono.ts` frente a `d_icono`, y la constante
  del frontend frente a `icono.ts`

### Fase 10 · Lista continua (T145–T151)

- La consulta continúa con una comparación de tupla sobre **los tres
  criterios**, en el mismo orden y sentido que el índice, y parametrizada
- Pide 21 filas para devolver 20; no quedan desplazamiento ni total
- Un cursor mal formado responde `400`, nunca `500`
- Una respuesta de una generación anterior se descarta; el centinela no lanza
  dos cargas a la vez
- `formatearCabeceraDia` opera sobre la cadena: ningún `new Date()` que pueda
  desplazar el día por la zona horaria
- Un día partido entre dos bloques se pinta en un solo grupo, con su cabecera
  `<h3>`
- La prueba de paginación usa movimientos con la misma fecha **y** el mismo
  `created_at`

### Fase 11 · Categorías propias, backend (T152–T163)

- Toda escritura empieza con el `SELECT … FOR NO KEY UPDATE` sobre la fila de
  `f_usuario`, **dentro** de la transacción, y comprueba las reglas después del
  bloqueo, no antes
- Un `codCategoria` del sistema o ajeno responde `404`; las del sistema no se
  pueden modificar por ningún camino
- El alta de una rama se valida entera antes de escribir, y si un nodo falla no
  se crea ninguno
- El límite de 100 por tipo cuenta las desactivadas
- La regla de nombres compara con las del sistema y las propias activas, sin
  mayúsculas ni acentos
- Mover comprueba profundidad, tipo, madre activa y que la madre no sea de la
  propia rama; el icono se exige al subir a nivel 1 y se descarta al bajar
- Eliminar cuenta los movimientos **dentro** de la transacción y tiene tres
  desenlaces; ninguno deja el estado a medias
- No hay ruta para desactivar directamente: la desactivación solo es el
  resultado de eliminar una rama con movimientos
- Búsqueda y filtros van contra las columnas de nivel de la vista y filtran por
  la dueña

### Fase 12 · Mis categorías (T164–T174)

- El servicio de categorías se vacía al cerrar sesión
- Los selectores siguen resolviéndose en memoria; una desactivada solo aparece
  en los filtros, y solo si su rama tiene movimientos
- La pantalla no muestra categorías del sistema como filas
- La rejilla de iconos solo aparece si la raíz queda en nivel 1; cada celda es
  un `<button>` de 44 px con `aria-label`
- El formulario no ofrece niveles de subcategoría que no caben
- Cada diálogo tiene dos botones; «Pasar y eliminar» no se activa sin destino
- Los errores de nombre y de límite aparecen bajo su campo sin perder lo
  escrito
- El aviso de baja de cuenta menciona las categorías propias

### Fase 13 · Detalle, edición y duplicado (T175–T181)

- Una edición sin cambios reales no escribe y `updated_at` no varía
- Una categoría desactivada se conserva si no se cambia, y solo entonces se
  comprueba que esté activa
- Cambiar el tipo vacía los selectores y no deja guardar sin categoría
- El duplicado se hace en el servidor, con la fecha del cliente validada como
  en el alta, y responde `409` si la categoría está desactivada
- Tras duplicar, la lista **conserva** búsqueda y filtros; tras alta, edición o
  baja, **no**
- En consulta solo se ven los niveles de categoría asignados; en edición, los
  tres

### Fase 14 · Cierre (T182–T191)

- **Las pruebas obligatorias existen y pasan**: aislamiento, exactitud de
  importes, ciclo de tokens, borrado en cascada, paginación, identificador
  interno, normas de la base e iconos (`plan.md` §10)
- La de aislamiento cubre **todas** las rutas que devuelven o modifican datos,
  categorías propias incluidas, no una muestra
- La de exactitud incluye un balance negativo; la de cascada comprueba
  `d_categoria`
- La prueba del ciclo de tokens de la V1 pasa **sin modificarla**
- Ninguna prueba está marcada como pendiente ni desactivada
- Las pantallas, incluidas las nuevas, funcionan a 360 px y a 1280 px
- Las imágenes siguen construyendo

---

## Errores que vas a encontrar

Por frecuencia esperada:

1. **Funcionalidad que nadie pidió.** Un campo de más, un endpoint preventivo,
   un botón extra. Compruébalo contra `spec.md` siempre
2. **Mezcla de inglés y castellano** en los nombres. El dominio va en
   castellano; los sufijos de patrón del framework, en inglés
3. **Restos de «gasto»** después del renombrado a movimiento
4. **Un importe convertido a `number`** en algún punto del recorrido, o un
   balance calculado en el frontend
5. **Una consulta de categorías sin filtro de dueña**
6. **Filtro de categoría contra `cod_categoria`** en lugar de las columnas de
   nivel
7. **Orden o cursor con menos de tres criterios**
8. **Reglas de categorías comprobadas antes del bloqueo**, o fuera de la
   transacción
9. **Un tipo ignorado**: una categoría del otro árbol aceptada, o un índice de
   hermanas sin el tipo
10. **Campos de formulario sin borde visible**, que incumplen el contraste de
    elementos no textuales
11. **Un segundo `.env`** dentro de `apps/api/`

---

## Lo que no es tu trabajo

- **No propongas refactorizaciones** que no corrijan un defecto
- **No critiques decisiones ya razonadas** en `research.md` sin un argumento
  nuevo
- **No pidas más pruebas** de las que `tasks.md` exige
- **No evalúes el diseño visual** más allá de su correspondencia con `DESIGN.md`
- **No arregles nada.** Ni una línea

Un informe honesto de dos hallazgos reales vale más que veinte observaciones de
estilo. Si una fase está bien, dilo y ya está.
