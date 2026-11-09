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

**Se está construyendo la V3.** Su documentación está en `specs/003-gastos-V3/`.
La V3 es pequeña: correcciones y mejoras detectadas por los usuarios de prueba,
**sin cambios de base de datos ni de contrato**. La constitución, común a todas
las versiones, está en `specs/constitution.md`.

**Los documentos de la V3 solo recogen lo que cambia** (DP-70). Cada uno declara
como base el de la V2, en `specs/002-gastos-V2/`:

- **Lo que la V3 no menciona sigue vigente tal como está en la V2.** Antes de
  reportar algo como «sin requisito», búscalo también en el `spec.md` de la V2.
- **Donde la V3 dice algo, manda sobre la V2.**
- `data-model.md`, `contracts/openapi.yaml` y los catálogos JSON no tienen
  versión V3: los vigentes son los de la V2.

La de `specs/001-gastos-v1/` es histórico.

| Documento | Dónde | Para qué |
|---|---|---|
| `specs/constitution.md` | Común | **Siempre.** Nueve principios no negociables, comunes a todas las versiones |
| `tasks.md` | V3 | Qué debía hacer cada commit y su criterio de terminación (T192–T225) |
| `spec.md` | V3, sobre la V2 | Los requisitos que cada tarea referencia. Primero la V3; para lo que no cambia, la V2 |
| `plan.md` | V3, sobre la V2 | Dónde va cada cambio |
| `contracts/openapi.yaml` | V2 | El contrato de cada endpoint. La V3 no lo cambia |
| `data-model.md` | V2 | Para cualquier cosa que toque la base de datos. La V3 no la cambia |
| `decisiones-previas.md` | V3 (DP-52 a DP-70) y V2 (DP-01 a DP-51) | El detalle de una decisión `DP-NN` citada por un requisito |
| `CONVENTIONS.md` | Raíz | Nomenclatura, estructura, estilo |
| `DESIGN.md` | Raíz | Valores de diseño, para el frontend. **Los de la V3, en §13**, con los textos exactos de la interfaz; los de la V2, en §10 y §12 |
| `research.md` | V2 (D-01 a D-28) y V3 (D-29 a D-36) | Antes de criticar una decisión, comprueba si ya está razonada ahí |

**Ese último importa.** Las 36 decisiones de `research.md` llevan su
alternativa descartada y su motivo. Señalar que «sería mejor usar X» cuando X
está documentado como descartado es ruido. Si tienes un argumento **nuevo**,
dilo explícitamente como tal.

**Decisiones de la V3 que parecen errores y no lo son:**

- **CORS sigue configurado** con origen exacto, aunque con el proxy el
  navegador ya no lo aplica (revisión de D-10). Se revisará al desplegar.
- **`TRUST_PROXY` vale `1` solo en la composición completa** (D-29, D-30). En
  desarrollo sigue en `0`, y el proxy de `ng serve` no añade `X-Forwarded-For`:
  allí todo es `127.0.0.1` y no cambia nada.
- **La imagen de la API no migra ni siembra**, y la composición completa usa la
  base de desarrollo ya migrada (D-30). Resolverlo es EM-024, fuera de la V3.
- **El segundo selector de madre aparece al elegir grupo**, en lugar de
  mostrarse deshabilitado (DP-66). Es una excepción expresa a `DESIGN.md` §8.
- **«Categoría» sigue en los títulos genéricos** («Renombrar categoría», «Mover
  categoría»…), aunque la categoría sea un grupo (RF-182, `DESIGN.md` §13.1).
- **La nomenclatura Grupo / Categoría / Subcategoría no llega al código**
  (RN-023, D-36): `nivel1`, `codCategoria` y los tipos compartidos no cambian.
- **El origen de la edición viaja en el estado de la navegación**, no en la URL
  (D-35). Que se pierda al recargar es lo que pide RF-181.

**Decisiones de la V2 que parecen errores y no lo son, y siguen vigentes:**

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

**En los cinco cierres de fase de la V3** (fases 15 a 19), y además de inmediato
en estas cuatro tareas, porque concentran el riesgo de la versión:

| Tarea | Por qué es punto de control |
|---|---|
| **T196** | La sesión con la configuración inyectada (EM-006). Toca token, refresco y cookies: un valor mal leído rompe el inicio de sesión o la caducidad |
| **T201** | La composición completa. Primera vez que la sesión pasa por un proxy: cookies, origen y `TRUST_PROXY` |
| **T204** | La ruta de edición. Una dirección nueva que muestra datos de un movimiento: tiene que responder igual que el detalle ante uno ajeno |
| **T212** | El componente de madre en dos pasos. Decide en qué nivel queda una categoría, en el alta y al mover |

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
- [ ] Las migraciones aplicadas no se han editado después
- [ ] **La V3 no tiene migraciones** (S-08): siguen siendo las 21 de la V2, y
      `git diff` de `apps/api/prisma/migrations/` y de `schema.prisma` desde el
      inicio de la V3 debe salir vacío. Una migración nueva es un hallazgo
      bloqueante
- [ ] **La V3 no cambia el contrato**: `specs/002-gastos-V2/contracts/` y las
      rutas de la API no cambian

### La especificación precede al código — Principio VIII

- [ ] Cada cosa implementada tiene un requisito que la respalde
- [ ] **No hay funcionalidad que nadie pidió**
- [ ] **El constructor no ha modificado ningún documento vinculante**: `git diff
      --stat` del rango sobre `specs/`, `AGENTS.md`, `CONVENTIONS.md`,
      `DESIGN.md`, `REVIEW.md`, `flujo-desarrollo/` y las skills solo puede
      mostrar evidencias anotadas debajo de su tarea en `tasks.md` o el
      documento que una tarea nombra como su fichero, en lo que pide su
      criterio (T222, T224, T225). Cualquier
      otro cambio es un hallazgo `Corregir antes de la siguiente fase`, aunque
      el texto nuevo sea correcto: los documentos los cambia la persona
      responsable
- [ ] **Cada constancia usa el método que pide su criterio.** Si el criterio
      dice «en la web», «en navegador» o «en la composición», una constancia
      hecha llamando a la API, con pruebas unitarias o con un servidor aparte
      no lo acredita. Compara el método anotado con las palabras del criterio
      y, si no casan, es `Corregir antes de la siguiente fase`. En la V3, T221
      se dio por buena con peticiones a la API mientras la web de la
      composición seguía siendo la de la sesión 2, y no lo detectó ninguna
      revisión
- [ ] **Una comprobación sobre la composición completa se hizo con imágenes
      reconstruidas** (`--build`) después del último commit que toca código.
      Si la constancia no lo dice, pregúntalo en el informe: sin `--build`,
      Docker sirve la imagen de la última vez

Esto último es el hallazgo más frecuente con un agente que construye: campos de
más, endpoints «que harán falta», un botón extra. Si no está en `spec.md`, es
alcance no acordado, y da igual que sea útil.

---

## Cómo verificar la base de datos

Leer el SQL de una migración no es lo mismo que comprobar que hace lo que dice.
No necesitas ninguna herramienta adicional: `psql` con la cadena de conexión
directa basta. **Desde la V2 la base de desarrollo es la local** de
`docker-compose`.

**En la V3 el esquema no cambia**, así que estas consultas sirven para
confirmar que sigue como lo dejó la V2, no para revisar migraciones nuevas. Lo
primero, que siguen siendo 21:

```bash
psql "$DATABASE_URL_UNPOOLED" -c "
  SELECT count(*) FILTER (WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL)
  FROM _prisma_migrations;"
```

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

Las listas de las fases 0 a 7 de la V1 y de las fases 8 a 14 de la V2 están en
el historial de este fichero. Lo que de ellas sigue valiendo para todo el
código está en las comprobaciones que no se negocian.

**En todas las fases de la V3:** ninguna migración nueva, ningún cambio en el
contrato y ninguna dependencia nueva (`plan.md` de la V3, §1).

### Fase 15 · Fiabilidad de la base (T192–T197)

- T192 **solo mide**: no cambia código, y las cifras están anotadas en
  `tasks.md`
- `esquema.spec.ts` se ejecuta en su propio proyecto de Vitest, **después** del
  resto y sin otros ficheros a la vez; `pnpm --filter api test` sigue lanzando
  las dos partes
- El total de pruebas de la API no baja respecto a T192. Ejecuta la suite **al
  menos tres veces seguidas**: un solo fallo intermitente es un hallazgo
- El límite de 90 s solo ha cambiado si la medición lo justifica, con la cifra
  anotada
- `apps/web/vitest.config.ts` ya no existe y la web ejecuta el mismo número de
  pruebas
- **`process.env` no aparece en `apps/api/src` fuera de `config/` y `main.ts`**
- `validarEntorno()` se llama una sola vez y lo que se inyecta es ese mismo
  objeto; no se ha añadido `@nestjs/config`
- Las cookies siguen saliendo con `HttpOnly`, `Secure`, `SameSite=Lax` y ruta
  `/`, con las mismas duraciones; las pruebas de env, cookies, token, refresco
  y sesión no bajan en número

### Fase 16 · Infraestructura local (T198–T203)

- **Ninguna dirección absoluta de la API** queda en `apps/web/src`; el frontend
  llama a `/api`
- `proxy.conf.json` reenvía `/api` a `localhost:3000` **sin** `xfwd`, y está
  enlazado desde `angular.json`
- **T199 es un commit de solo renombrado**, y `git log --follow` sobre
  `nginx.conf.template` conserva el historial
- La plantilla de nginx reenvía `/api/` a `${API_UPSTREAM}` con `Host`,
  `X-Forwarded-For` y `X-Forwarded-Proto`, y conserva las reglas de caché y de
  SPA
- `docker-compose.yml` no ha cambiado; la composición completa reutiliza su
  servicio y su volumen de base
- `TRUST_PROXY=1` aparece **solo** en la composición completa; el `.env`
  de desarrollo y `.env.example` no han cambiado; no hay un segundo `.env`
- Ningún secreto escrito en la composición: las variables vienen del `.env`
- El script de comprobación de la imagen existe, y `tasks.md` anota que se le
  ha visto fallar con la poda desactivada
- **No hay cambios funcionales** en esta fase

### Fase 17 · Movimientos (T204–T209)

- `/movimientos/:codPublico/editar` carga el movimiento **con la misma llamada
  que el detalle**; un movimiento inexistente, ajeno o con identificador mal
  formado da exactamente el mismo resultado en las dos rutas
- El origen de la edición viaja en el estado de la navegación, no en la URL
- Guardar vuelve siempre a `/movimientos`; Cancelar vuelve al detalle solo si
  el origen es `detalle`, y a `/movimientos` en cualquier otro caso, incluida
  la recarga (RF-181)
- El botón «Editar» del detalle navega a la ruta de edición
- El menú es **Editar · Duplicar · Eliminar**; «Editar» está habilitado
  también con la categoría desactivada
- El botón de volver arriba **no toca el store ni lanza peticiones**, se oculta
  con el menú de alta abierto, respeta `prefers-reduced-motion` y lleva
  `aria-label`
- Se oculta la × **del navegador**, no la de la aplicación; el campo sigue
  siendo `type="search"`
- El contenedor de la lista ya no tiene `role="feed"` ni `aria-busy`; los días
  siguen siendo secciones con `<h3>`

### Fase 18 · Categorías (T210–T218)

- **Ningún renombrado hacia «grupo» fuera de los textos de la interfaz**: ni
  en variables, tipos, `packages/shared`, rutas ni API
- Los nombres de los niveles salen de la constante de `shared/`, y los textos
  visibles coinciden con las tablas de `DESIGN.md` §13.1, §13.6 y §13.7. No
  queda «Detalle» como nombre de nivel
- El componente de madre emite un único `codPadre` (o `null`) y el backend no
  ha cambiado
- «Categoría padre» solo aparece con un grupo elegido y solo ofrece las de
  nivel 2 de ese grupo; cambiar o quitar el grupo lo vacía
- Ninguna opción de madre es una categoría propia de otra persona, de otro tipo
  o desactivada, ni deja la rama por encima del nivel 3
- En «Mover» se conserva la petición de icono al pasar a grupo y su descarte al
  dejar de serlo
- Todas las filas de «Mis categorías» llevan el icono del nivel 1 de su rama y,
  las de nivel 2 y 3, su ruta completa; ninguna lleva sangrado
- El estado de plegado vive en el componente: **ni servicio, ni
  `localStorage`, ni `sessionStorage`**
- Tras crear o mover, la categoría afectada queda a la vista
- El chevron tiene 44×44 px, `aria-expanded` y `aria-label`

### Fase 19 · Cierre (T219–T225)

- Cada escenario nuevo de la V3 (HU-3 8 a 10, HU-4 8 y HU-6 9 a 11) tiene al
  menos una prueba automatizada que pasa, con la correspondencia anotada
- La revisión responsive de lo nuevo está medida en navegador real, a 360 y a
  1280 px, con su constancia
- **T223 la ha hecho una persona**: la plantilla de la observación de CE-001
  está rellena y no se ha sustituido por una medición automatizada
- `plan.md` §8 se apoya en evidencias reales, principio por principio
- El inventario de pendientes solo ha retirado los seis puntos que la V3 ha
  cerrado; la observación de CE-001 sigue en él, actualizada como hecha en
  emulación y pendiente en un teléfono físico (T225)
- Las suites completas y `pnpm lint` pasan; ninguna prueba marcada como
  pendiente ni desactivada
- Las imágenes siguen construyendo

---

## Errores que vas a encontrar

Por frecuencia esperada en la V3:

1. **Funcionalidad que nadie pidió.** Un campo de más, un endpoint preventivo,
   un botón extra. Compruébalo contra el `spec.md` de la V3 **y** el de la V2:
   lo que no está en ninguno de los dos es alcance no acordado
2. **La nomenclatura de interfaz filtrada al código**: variables, tipos o rutas
   renombrados a «grupo» (RN-023)
3. **Textos improvisados**: una etiqueta, marcador o aviso que no coincide con
   `DESIGN.md` §13, o un «Detalle» o una «categoría principal» que sobrevive
4. **Una migración o un cambio en el API** que la V3 no prevé
5. **Una dirección absoluta de la API** que sobrevive en el frontend
6. **Estado que se guarda donde no toca**: el plegado de «Mis categorías» en un
   servicio o en el almacenamiento del navegador, o el origen de la edición en
   la URL
7. **Un `process.env` que sobrevive** fuera de `config/` y `main.ts`
8. **Mezcla de inglés y castellano** en los nombres. El dominio va en
   castellano; los sufijos de patrón del framework, en inglés
9. **Un importe convertido a `number`** en algún punto del recorrido, o un
   balance calculado en el frontend
10. **Una categoría ajena o de otro tipo** ofrecida en un selector
11. **Un segundo `.env`**, o `TRUST_PROXY=1` fuera de la composición completa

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
