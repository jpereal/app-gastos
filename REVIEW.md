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

**Se está construyendo la V5.** Su documentación está en `specs/005-gastos-V5/`.
La V5 añade **«Análisis de movimientos»** con sus gráficos, el **minigráfico del
año**, **«Grupos con más gasto» real**, los **movimientos recurrentes** y el
**primer proceso programado**, que también limpia las sesiones caducadas.
**Toca la API, la base de datos, el contrato, `packages/shared` y la web.** No
se despliega (DP-96). La constitución, común a todas las versiones, está en
`specs/constitution.md` (**1.3.0**: el Principio I cubre también los procesos
del sistema sin sesión).

**Los documentos de la V5 siguen dos formas** (DP-98):

- **`spec.md`, `research.md` y `plan.md` son de cambios** sobre los de la V4, la
  V3 y la V2. Lo que la V5 no menciona sigue vigente en la versión más reciente
  que lo tocó. Antes de reportar algo como «sin requisito», búscalo en los
  cuatro `spec.md`.
- **`data-model.md` y `contracts/openapi.yaml` son completos** y están en
  `specs/005-gastos-V5/`. Son los vigentes; los de la V2 son histórico.
- **`DESIGN.md` 3.2.0**, completo, en la raíz.

| Documento | Dónde | Para qué |
|---|---|---|
| `specs/constitution.md` | Común | **Siempre.** Nueve principios no negociables, comunes a todas las versiones (1.3.0) |
| `tasks.md` | V5 | Qué debía hacer cada commit y su criterio de terminación (T270–T311) |
| `spec.md` | V5, sobre la V4, la V3 y la V2 | Los requisitos que cada tarea referencia |
| `plan.md` | V5, sobre la V4, la V3 y la V2 | Dónde va cada cambio, dependencias, rutas y la verificación contra la constitución |
| `data-model.md` | **V5, completo** | La base de datos, con `f_recurrente`, el enlace del movimiento generado y la limpieza de sesiones |
| `contracts/openapi.yaml` | **V5, completo** | El contrato de cada endpoint, con `/analisis` y `/recurrentes` |
| `DESIGN.md` | Raíz | **Versión 3.2.0, completo.** Tokens (y colores de grupo, §3.3), componentes (§8), pantallas (§9), accesibilidad (§10), textos exactos (§11), iconos (§12) y responsive (§13) |
| `decisiones-previas.md` | V5 (DP-95 a DP-113), V4 (DP-72 a DP-94), V3 (DP-52 a DP-71) y V2 (DP-01 a DP-51) | El detalle de una decisión `DP-NN` citada por un requisito |
| `CONVENTIONS.md` | Raíz | Nomenclatura, estructura, estilo |
| `research.md` | V2 (D-01 a D-28), V3 (D-29 a D-36), V4 (D-37 a D-43) y V5 (D-44 a D-48) | Antes de criticar una decisión, comprueba si ya está razonada ahí |
| `maquetas/`, `logotipo/` | V4 | **Referencia, no vinculante.** No hay maquetas de la V5 |

**Ese penúltimo importa.** Las 48 decisiones de `research.md` llevan su
alternativa descartada y su motivo. Señalar que «sería mejor usar X» cuando X
está documentado como descartado es ruido. Si tienes un argumento **nuevo**,
dilo explícitamente como tal.

**Decisiones de la V5 que parecen errores y no lo son:**

- **`echarts` 6.1.0, `ngx-echarts` 21.0.0 y `@nestjs/schedule` 12.0.4** son
  dependencias aprobadas, con versión exacta (`plan.md` §1). `ngx-echarts` 22
  no, porque exige Angular 22. Cualquier otra dependencia nueva sí es un
  hallazgo.
- **El componente `Grafico` convierte importes a número**, solo para la
  geometría de las barras, los sectores y las líneas (D-44, revisión de D-24).
  No es un hallazgo. **Sí lo es** que un texto que ve la persona (etiqueta,
  leyenda, tabla) salga de esa conversión, o que se calcule en el cliente un
  total, un «Resto» o un porcentaje.
- **Las ventanas de «Análisis» las calcula el cliente** con el día del
  dispositivo (RN-026), y el servidor las recibe como `desde` y `hasta`, como el
  resumen de la V2.
- **El proceso programado corre dentro de la API, en cada instancia**, sin
  bloqueo global (D-45). Lo protegen `SKIP LOCKED` y `uq_movimiento_generado`.
- **Hay una tarea que se ejecuta al arrancar la API** (D-45), y la variable
  `PROCESO_PROGRAMADO_ACTIVO` la apaga en las pruebas (D-48).
- **La zona horaria y el margen de limpieza son constantes**, no variables de
  entorno (D-48).
- **Los recurrentes terminados y eliminados no se borran** (DP-107): su fila se
  conserva con su estado.
- **Los colores de grupo** se usan solo en «Análisis por grupo», como excepción
  expresa a `DESIGN.md` §3.2, y son **provisionales** hasta T307. Con 14
  colores, algunas parejas no llegan al mínimo de distinción para daltonismo:
  es una limitación anotada en §3.3, no un hallazgo, mientras la leyenda y la
  tabla oculta nombren cada sector.
- **El minigráfico y el ranking solo en escritorio** son la excepción de
  RF-134.

**Decisiones de la V4 que siguen vigentes:** `@spartan-ng/brain` sin su capa de
estilos (D-40); pulsar en el velo no cierra una ventana, aunque la hoja de
filtros sí (RF-195, `DESIGN.md` §8.19); simulaciones de `ResizeObserver`,
`scrollIntoView` y `matchMedia` en las pruebas (D-40, D-43); el guardián de
descarte deja pasar la navegación a la autenticación (D-42, RF-028).

**Decisiones de la V3 que siguen vigentes:** CORS configurado aunque el proxy lo
haga innecesario (revisión de D-10); `TRUST_PROXY=1` solo en la composición
completa; la imagen de la API no migra ni siembra (EM-024); el segundo selector
de madre aparece al elegir grupo (DP-66); «Categoría» en los títulos genéricos
(RF-182); la nomenclatura Grupo / Categoría / Subcategoría no llega al código
(D-36); el origen de la edición viaja en el estado de la navegación (D-35).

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
  Las de la V5, en cambio, se aplican sin reset.

---

## Cuándo revisar

**En los siete cierres de fase de la V5** (fases 27 a 33), y además de inmediato
en estas cuatro tareas, porque concentran el riesgo de la versión:

| Tarea | Por qué es punto de control |
|---|---|
| **T274** | La función de las fechas que tocan. Todas las fechas de los recurrentes salen de aquí, y un error de calendario genera movimientos en días equivocados sin que nadie lo note |
| **T279** | La generación diaria. Toca datos de todas las personas sin sesión: concurrencia, duplicados y el Principio I ampliado (1.3.0) |
| **T282** | El reparto por grupo, con el «Resto» y los porcentajes en SQL y los grupos propios y desactivados |
| **T287** | El componente de gráficos: tokens sin copiar, carga diferida, presupuesto y la regla de convertir a número solo para la geometría |

**Al cerrar cada fase de frontend (30 a 32) y en T308**, además de tu lista,
pasa la auditoría de **web-design-guidelines** sobre la aplicación real (DP-92):
descarga las reglas vigentes de
`https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md`
y aplícalas a lo que la fase ha tocado. Descarta las reglas que `DESIGN.md`
§10.5 no adopta. Lo que encuentres va a tu informe con la gravedad que
corresponda.

**Capturas por punto de corte.** Las comprobaciones a 360, 1024 y 1280 px, con
teclado y con movimiento reducido, se hacen con **playwright-cli** (DP-92),
contra la aplicación en modo desarrollo que deja en marcha el constructor y con
la sesión de revisión guardada. Cómo usarlo está en el apartado «Navegador y
capturas» de `flujo-desarrollo/proyecto/entorno.md`. No guardes ni borres datos
desde el navegador. Si la aplicación no responde, anótalo en «Lo que no he
podido comprobar»: no es un hallazgo.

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
- [ ] Los movimientos y los recurrentes se buscan por `cod_publico` **y**
      `id_user` en la misma consulta
- [ ] **El proceso programado** (1.3.0): cada movimiento generado toma
      `id_user`, moneda y categoría de su propio recurrente; la limpieza borra
      por familia; nada del proceso recibe a quién afecta desde una petición.
      Hay una prueba con dos personas que lo demuestra
- [ ] Las consultas de `/analisis` filtran por la persona del token, también al
      unir con `v_categoria_plana`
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
- [ ] **V5:** series, acumulados, reparto, «Resto» y porcentajes salen de la
      API (D-46). La única conversión a número permitida está dentro de
      `Grafico`, para la geometría, y ningún texto visible sale de ella (D-44)
- [ ] El importe de un recurrente pasa al movimiento generado como `Decimal`,
      sin pasar por `number`

**Cómo verificarlo:** busca `Number(`, `parseFloat`, `+ ` y `- ` aplicados a
campos de importe o de balance. Fuera de `shared/grafico/`, cualquier aparición
es un hallazgo. Dentro, comprueba que el valor convertido solo va a la serie de
ECharts y no al `formatter`, la leyenda ni la tabla. Este fallo no produce
ningún error: se descubre cuando un total no cuadra. CE-013 (T283) lo vigila.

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
- [ ] `id_movimiento`, `id_recurrente` y `generado_hasta` no aparecen en ningún
      tipo compartido ni en ninguna respuesta
- [ ] Los tipos de `packages/shared` coinciden con el `contracts/openapi.yaml` de
      la **V5**, no con el de la V2

### Mobile-first — Principio VI

- [ ] Las utilidades sin prefijo aplican al móvil; `sm:`, `md:`, `lg:` añaden
- [ ] Toda acción es ejecutable con cursor y con dedo
- [ ] Objetivos táctiles de 44×44 px como mínimo
- [ ] **Comprobado a 360, 1024 y 1280 px** (constitución, desde la 1.2.0): sin
      desbordamiento horizontal, y a 1024 px ya se ve la vista de escritorio
- [ ] Los gráficos se usan con cursor, con dedo y con teclado (DP-102)
- [ ] Ninguna acción depende de un gesto: nada se cierra solo deslizando

### Migraciones versionadas — Principio VII

- [ ] Todo cambio de esquema está en una migración del repositorio
- [ ] No hay señales de cambios aplicados a mano
- [ ] Las migraciones aplicadas no se han editado después
- [ ] **La V5 tiene dos migraciones, la 22 y la 23** (`data-model.md` §11.3), y
      solo añaden. Una tercera, o una que cambie o borre algo existente, es un
      hallazgo bloqueante
- [ ] `schema.prisma` se actualizó antes de cada migración, y
      `prisma migrate dev` no propone nada después (los índices parciales,
      escritos a mano, no se pierden)
- [ ] Las migraciones de la V5 se aplicaron sin `prisma migrate reset`
- [ ] Los documentos de la V2 (`data-model.md`, contrato) no se han tocado:
      son histórico

### La especificación precede al código — Principio VIII

- [ ] Cada cosa implementada tiene un requisito que la respalde
- [ ] **No hay funcionalidad que nadie pidió**
- [ ] **El constructor no ha modificado ningún documento vinculante**: `git diff
      --stat` del rango sobre `specs/`, `AGENTS.md`, `CONVENTIONS.md`,
      `DESIGN.md`, `REVIEW.md`, `flujo-desarrollo/` y las skills solo puede
      mostrar evidencias anotadas debajo de su tarea en `tasks.md` o el
      documento que una tarea nombra como su fichero, en lo que pide su
      criterio (T307, T310, T311). Cualquier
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
      revisión. En la V5 vale también al revés: un criterio de la API que pide
      dos ejecuciones simultáneas (T275, T279) no se acredita con dos
      ejecuciones seguidas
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

**La V5 añade dos migraciones**, la 22 y la 23, así que desde la fase 27 deben
ser **23**. Las consultas de debajo comprueban lo heredado de la V2 y, al final,
lo nuevo de la V5. Lo primero, cuántas hay:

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

**Desde la V5** (fase 27):

```bash
# Índices de la V5, los parciales incluidos
psql "$DATABASE_URL_UNPOOLED" -c "
  SELECT indexname, indexdef FROM pg_indexes
  WHERE indexname IN ('uq_recurrente_publico', 'idx_recurrente_usuario',
                      'idx_recurrente_vivo', 'uq_movimiento_generado');"

# Las cuatro sentencias deben FALLAR; si alguna pasa, es un hallazgo.
# Cada una va en su propia transacción, que se deshace.

# Un recurrente en pausa sin motivo (chk_recurrente_pausa)
psql "$DATABASE_URL_UNPOOLED" <<'SQL'
BEGIN;
INSERT INTO f_recurrente (id_user, tipo_movimiento, dsc_recurrente,
                          value_recurrente, cod_categoria, periodicidad,
                          fecha_inicio, estado, generado_hasta)
SELECT id_user, 'gasto', 'pausa sin motivo', 10.00, 10000, 'mensual',
       CURRENT_DATE, 'pausado', CURRENT_DATE - 1
FROM f_usuario LIMIT 1;
ROLLBACK;
SQL

# Una fecha de fin anterior a la de inicio (chk_recurrente_fechas)
psql "$DATABASE_URL_UNPOOLED" <<'SQL'
BEGIN;
INSERT INTO f_recurrente (id_user, tipo_movimiento, dsc_recurrente,
                          value_recurrente, cod_categoria, periodicidad,
                          fecha_inicio, fecha_fin, generado_hasta)
SELECT id_user, 'gasto', 'fin antes', 10.00, 10000, 'semanal',
       CURRENT_DATE, CURRENT_DATE - 1, CURRENT_DATE - 1
FROM f_usuario LIMIT 1;
ROLLBACK;
SQL

# Un movimiento con recurrente y sin fecha de generación (chk_movimiento_generado)
psql "$DATABASE_URL_UNPOOLED" <<'SQL'
BEGIN;
INSERT INTO f_movimiento (id_user, tipo_movimiento, dsc_movimiento,
                          value_movimiento, cod_moneda, cod_categoria,
                          fecha_movimiento, id_recurrente)
SELECT u.id_user, 'gasto', 'sin fecha', 10.00, u.cod_moneda, 10000,
       CURRENT_DATE, r.id_recurrente
FROM f_usuario u JOIN f_recurrente r ON r.id_user = u.id_user LIMIT 1;
ROLLBACK;
SQL

# Dos movimientos del mismo recurrente y fecha (uq_movimiento_generado):
# el segundo INSERT debe fallar
psql "$DATABASE_URL_UNPOOLED" <<'SQL'
BEGIN;
INSERT INTO f_movimiento (id_user, tipo_movimiento, dsc_movimiento,
                          value_movimiento, cod_moneda, cod_categoria,
                          fecha_movimiento, id_recurrente, fecha_generacion)
SELECT u.id_user, r.tipo_movimiento, 'doble', 10.00, u.cod_moneda,
       r.cod_categoria, DATE '2000-01-01', r.id_recurrente, DATE '2000-01-01'
FROM f_usuario u JOIN f_recurrente r ON r.id_user = u.id_user LIMIT 1;
INSERT INTO f_movimiento (id_user, tipo_movimiento, dsc_movimiento,
                          value_movimiento, cod_moneda, cod_categoria,
                          fecha_movimiento, id_recurrente, fecha_generacion)
SELECT u.id_user, r.tipo_movimiento, 'doble', 10.00, u.cod_moneda,
       r.cod_categoria, DATE '2000-01-02', r.id_recurrente, DATE '2000-01-01'
FROM f_usuario u JOIN f_recurrente r ON r.id_user = u.id_user LIMIT 1;
ROLLBACK;
SQL

# Ningún movimiento generado es de una persona distinta de la de su recurrente:
# debe devolver 0
psql "$DATABASE_URL_UNPOOLED" -c "
  SELECT count(*) FROM f_movimiento m
  JOIN f_recurrente r ON r.id_recurrente = m.id_recurrente
  WHERE m.id_user <> r.id_user;"
```

Las tres últimas necesitan al menos un recurrente en la base de desarrollo. Si
no hay ninguno, anótalo en «Lo que no he podido comprobar».

**Usa siempre `DATABASE_URL_UNPOOLED`** y envuelve en `BEGIN … ROLLBACK` todo lo
que escriba. No dejas rastro y no has modificado nada: sigues siendo de solo
lectura.

---

## Qué revisar en cada fase

Las listas de las fases 0 a 7 de la V1, de las fases 8 a 14 de la V2, de las
fases 15 a 19 de la V3 y de las fases 20 a 26 de la V4 están en el historial de
este fichero. Lo que de ellas sigue valiendo para todo el código está en las
comprobaciones que no se negocian.

**En todas las fases de la V5:**

- Ninguna dependencia fuera de las de `plan.md` §1, y esas con **versión
  exacta**.
- Los tipos de `packages/shared` coinciden con el contrato de la V5.
- Lo tocado en la web usa los tokens de `DESIGN.md` 3.2.0, sin valores
  arbitrarios ni tokens heredados.
- Textos que coinciden con `DESIGN.md` §11, o con los de versiones anteriores
  si §11 no los recoge.
- Ninguna prueba borrada sin sustituto; el número de pruebas de la API y de la
  web no baja.
- Ningún cambio en los documentos de la V2 que la V5 sustituye (`data-model.md`,
  contrato).

### Fase 27 · Datos y base (T270–T274)

- Las migraciones 22 y 23 coinciden con `data-model.md` §5.2, §5.5 y §11.3, se
  aplicaron **sin reset** y `prisma migrate dev` no propone nada después; las
  consultas de la V5 del apartado anterior dan lo esperado
- `esquema.spec.ts` prueba cada `CHECK` nuevo, el disparador y el índice único
  parcial; las 23 migraciones sobre base vacía dan el esquema
- Tipos de `packages/shared` contra el contrato, campo a campo, con importes y
  porcentajes como cadena
- `@nestjs/schedule` 12.0.4 exacto; `PROCESO_PROGRAMADO_ACTIVO` validado y a
  `false` en las pruebas e2e
- **T274:** la función de fechas no usa `Date` ni zona horaria; cubre los días
  29 a 31, los febreros y la fecha de fin; los casos esperados están escritos a
  mano, no calculados con la propia lógica

### Fase 28 · API de recurrentes (T275–T280)

- Rutas, códigos y formas según el contrato de la V5; lo ajeno, terminado o
  eliminado responde `404`
- **El límite de 50** se cuenta con la fila de la persona bloqueada, y hay una
  prueba con dos altas **simultáneas**
- «Repetir» crea movimiento y recurrente en una transacción; con el límite
  superado no queda nada a medias
- Editar no toca los generados ni `generado_hasta`; reanudar lo pone en ayer,
  sin que retroceda si ya era posterior (`data-model.md` §5.5)
- Categorías: los cuatro casos de `data-model.md` §8, en la transacción de la
  rama y atómicos
- **T279:** `SKIP LOCKED`, `ON CONFLICT DO NOTHING` y `generado_hasta`; **no hay
  búsqueda de huecos**; un generado borrado no vuelve; la prueba de dos
  ejecuciones simultáneas y la de dos personas existen y pasan; «hoy» sale de la
  base en hora de España
- `aislamiento.spec.ts` y `cascada.spec.ts` cubren lo nuevo

### Fase 29 · API de análisis y proceso (T281–T285)

- SQL parametrizado, sin concatenar nada del cliente; la unidad de
  `date_trunc` sale de una lista cerrada
- El balance devuelve todos los periodos, también a cero; límites de periodos
  comprobados
- **T282:** agrupa por `cod_categoria_n1` de la vista plana, nunca por la
  categoría del movimiento; filtra las categorías por la persona; orden y
  empates de RN-027; «Resto» y porcentajes calculados en SQL
- **CE-013** (T283) compara cadenas o `Decimal`, no `number`
- La limpieza no toca familias vivas ni sus tokens usados
- El proceso registra sin datos de personas; un fallo de una tarea no impide la
  otra; no se ejecuta en las pruebas e2e

### Fase 30 · Base del frontend (T286–T292)

- **T287:** solo piezas de `echarts/core`; **ningún import de `echarts`
  entero**; colores leídos de las variables CSS, sin valores escritos en
  TypeScript; sin animación; lienzo `aria-hidden`, pero no el contenedor con foco, que
  tiene nombre; flechas del teclado, con Escape y la pérdida del foco cerrando la
  etiqueta; la
  conversión a número no llega a ningún texto
- ECharts fuera del paquete inicial: comprueba los tamaños anotados en T286 con
  un `ng build`
- `Interruptor` con `role="switch"` y teclado; `TablaOculta` legible por lector
  y no visible
- `ventanas-analisis` sin `toISOString()`, con pruebas en fechas límite
- `colores-grupo` sin repetidos en un mismo gráfico, con varios grupos propios
- Auditoría de web-design-guidelines sobre los componentes

### Fase 31 · Pantalla principal (T293–T297)

- Valores iniciales de RF-189 y RF-202; **cambiar de gráfico conserva** la
  temporalidad y el tipo; nada en la dirección
- Barras, circular, leyenda, etiqueta flotante y tabla oculta como `DESIGN.md`
  §8.6; importes en `tinta`; colores de grupo solo en el circular
- La constante estática del ranking de la V4 **ha desaparecido**
- El minigráfico y el ranking solo en escritorio; el minigráfico no se anuncia
  ni recibe el foco
- El almacén descarta respuestas viejas y se recarga tras cambios (RF-033)
- Comprobado en navegador real a 360, 1024 y 1280 px, con teclado en los
  gráficos
- Auditoría de web-design-guidelines

### Fase 32 · Recurrentes en la web (T298–T303)

- Rutas de `plan.md` §2.4 dentro de la ruta de diseño; abrir cada una
  directamente muestra la pantalla principal con la ventana
- Alta y edición en la misma ventana, con el guardián de descarte en **cada**
  vía de salida (CE-012)
- «Repetir» solo en el alta; cuenta como cambio sin guardar
- El icono de los generados lleva su texto para lector de pantalla
- Textos de `DESIGN.md` §11.1 y §11.3, sin improvisar
- Auditoría de web-design-guidelines

### Fase 33 · Cierre (T304–T311)

- Cada escenario nuevo (HU-2 11 a 14, HU-6 13, HU-8 1 a 7) tiene al menos una
  prueba automatizada que pasa, con la correspondencia anotada
- CE-005 medido **en navegador real**; CE-012 a CE-015 con sus pruebas citadas
- **T307:** la revisión de la paleta la hizo la responsable sobre la aplicación,
  y lo decidido está en `DESIGN.md` §3.3 y DP-111
- La composición completa se probó con imágenes reconstruidas, con el proceso
  activo
- `plan.md` §8 se apoya en evidencias reales contra la constitución 1.3.0
- El inventario retira los seis puntos de la V5 y el ranking estático, y pasa a
  la carpeta de la V6
- Las suites completas y `pnpm lint` pasan; ninguna prueba marcada como
  pendiente ni desactivada

---

## Errores que vas a encontrar

Por frecuencia esperada en la V5:

1. **Un importe convertido a `number` fuera de la geometría de un gráfico**, o un
   «Resto», un porcentaje o un acumulado calculado en el cliente
2. **Generar por huecos**, o comprobar «si existe» antes de insertar sin la
   restricción única: un generado borrado vuelve, o dos instancias duplican
3. **Fechas con `Date`**, `toISOString()` o la zona del servidor en los
   recurrentes o en las ventanas de «Análisis»
4. **Agrupar el reparto por `cod_categoria`** en lugar de por el nivel 1 de la
   vista, u olvidar filtrar las categorías propias por la persona
5. **Olvidar los recurrentes al tocar una categoría**, o contar como uso los
   terminados y eliminados
6. **Un dato de otra persona en el proceso programado**: moneda, categoría o
   `id_user` que no salen del propio recurrente
7. **ECharts importado entero**, colores escritos en TypeScript, animación
   activa o un gráfico sin su tabla oculta
8. **Funcionalidad que nadie pidió**: periodicidad anual, minigráfico del mes,
   ranking en móvil, temporalidad guardada, avisos al generar. Compruébalo
   contra los cuatro `spec.md`
9. **Una migración que no solo añade**, o un `prisma migrate reset` innecesario
10. **Una dependencia nueva o una versión sin fijar**
11. **Textos improvisados** que no coinciden con `DESIGN.md` §11
12. **Mezcla de inglés y castellano** en los nombres. El dominio va en
    castellano; los sufijos de patrón del framework, en inglés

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
