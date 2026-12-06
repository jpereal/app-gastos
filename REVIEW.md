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

**Se está construyendo la V6.** Su documentación está en `specs/006-gastos-V6/`.
La V6 añade a «Análisis de movimientos» un **periodo personalizable** y un
**tablón de detalle** por Grupo, Categoría y Subcategoría; **exporta a Excel**
la lista y el tablón; y **prepara el despliegue**: un migrador, su
procedimiento y las dos bases de Neon listas. **Toca la API, el contrato,
`packages/shared`, la web, el `Dockerfile` de la API y las composiciones. No
toca el esquema.** No se publica: el despliegue es la V7 (DP-117). La
constitución, común a todas las versiones, está en `specs/constitution.md`
(**1.4.0**: el Principio III admite una única excepción, la celda de un importe
en un fichero Excel, y hay un **Principio X** sobre la conservación de los datos
en las migraciones).

**Los documentos de la V6 siguen dos formas** (DP-131):

- **`spec.md`, `research.md` y `plan.md` son de cambios** sobre los de la V5,
  la V4, la V3 y la V2. Lo que la V6 no menciona sigue vigente en la versión más
  reciente que lo tocó. Antes de reportar algo como «sin requisito», búscalo en
  los cinco `spec.md`.
- **`contracts/openapi.yaml` es completo** y está en `specs/006-gastos-V6/`.
  Es el vigente; el de la V5 es histórico.
- **`data-model.md` sigue siendo el de la V5**, completo: la V6 no cambia el
  esquema.
- **`DESIGN.md` 3.3.0**, completo, en la raíz.

| Documento | Dónde | Para qué |
|---|---|---|
| `specs/constitution.md` | Común | **Siempre.** Diez principios no negociables, comunes a todas las versiones (1.4.0) |
| `tasks.md` | V6 | Qué debía hacer cada commit y su criterio de terminación (T312–T337) |
| `spec.md` | V6, sobre la V5, la V4, la V3 y la V2 | Los requisitos que cada tarea referencia |
| `plan.md` | V6, sobre la V5, la V4, la V3 y la V2 | Dónde va cada cambio, dependencias, rutas y la verificación contra la constitución |
| `data-model.md` | **V5, completo** | La base de datos. La V6 no la cambia |
| `contracts/openapi.yaml` | **V6, completo** | El contrato de cada endpoint, con el desglose, la fecha más antigua y las dos exportaciones |
| `DESIGN.md` | Raíz | **Versión 3.3.0, completo.** Tokens (y colores de grupo, §3.3), componentes (§8, con el filtro de periodo, el tablón y exportar en §8.25 a §8.27), pantallas (§9), accesibilidad (§10), textos exactos (§11, los de la V6 en §11.4), iconos (§12) y responsive (§13) |
| `decisiones-previas.md` | V6 (DP-117 a DP-131), V5 (DP-95 a DP-116), V4 (DP-72 a DP-94), V3 (DP-52 a DP-71) y V2 (DP-01 a DP-51) | El detalle de una decisión `DP-NN` citada por un requisito |
| `CONVENTIONS.md` | Raíz | Nomenclatura, estructura, estilo |
| `research.md` | V2 (D-01 a D-28), V3 (D-29 a D-36), V4 (D-37 a D-43), V5 (D-44 a D-48) y V6 (D-49 a D-55) | Antes de criticar una decisión, comprueba si ya está razonada ahí |
| `maquetas/`, `logotipo/` | V4 | **Referencia, no vinculante.** No hay maquetas de la V5 ni de la V6 |

**Ese penúltimo importa.** Las 55 decisiones de `research.md` llevan su
alternativa descartada y su motivo. Señalar que «sería mejor usar X» cuando X
está documentado como descartado es ruido. Si tienes un argumento **nuevo**,
dilo explícitamente como tal.

**Decisiones de la V6 que parecen errores y no lo son:**

- **`write-excel-file` 4.1.4** es una dependencia aprobada, con versión exacta
  (D-49, `plan.md` §1). Cualquier otra dependencia nueva sí es un hallazgo,
  también un lector de Excel para las pruebas: se leen con `node:zlib`.
- **`celdaPorcentaje` convierte un porcentaje a número**, solo para escribir
  la celda de un Excel (D-50). Un porcentaje no es un importe: no es un hallazgo.
- **`celdaImporte` convierte un importe a número** para escribir la celda de
  un Excel. Es la excepción del Principio III (1.4.0) y no es un hallazgo. **Sí
  lo es** cualquier otra conversión de un importe en la API, o que el número
  convertido se use para algo más que escribir la celda.
- **El porcentaje del Excel va con formato `0.00" %"`** sobre el valor de la API
  (`38.20`), sin dividir entre cien (D-50).
- **Las fechas del Excel son números de serie** calculados con enteros, no
  celdas de tipo `Date` (D-50).
- **La API admite periodos más largos que el filtro** (62 días, 24 meses y 8
  trimestres frente a los 31, 12 y 8 de RN-031). Los límites de RN-031 los
  aplica el cliente (revisión de D-46).
- **El tablón lleva su estado en la dirección**, la única excepción a que
  «Análisis» no use la dirección (D-52, `DESIGN.md` §10.5).
- **El migrador se construye a partir de `builder`** y ejecuta la siembra con
  `ts-node`: no se compila aparte (D-53). La imagen de la API sigue sin la CLI
  de Prisma.
- **Las cadenas de Neon no van en el `.env`** (D-54): se pasan en la terminal.

**Decisiones de la V5 que siguen vigentes:** `echarts` 6.1.0, `ngx-echarts`
21.0.0 y `@nestjs/schedule` 12.0.4 con versión exacta; `Grafico` convierte
importes a número solo para la geometría (D-44); las ventanas de «Análisis» las
calcula el cliente con el día del dispositivo (RN-026); el proceso programado
corre dentro de la API, en cada instancia, también al arrancar (D-45), y
`PROCESO_PROGRAMADO_ACTIVO` lo apaga en las pruebas (D-48); los recurrentes
terminados y eliminados no se borran (DP-107); los colores de grupo, solo en
«Análisis por grupo» (no en el tablón), con la limitación de daltonismo anotada
en `DESIGN.md` §3.3; el ranking solo en escritorio (RF-134).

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
  Las de la V5, en cambio, se aplican sin reset. La V6 no tiene migraciones.

---

## Cuándo revisar

**En los seis cierres de fase de la V6** (fases 34 a 39), y además de inmediato
en estas cuatro tareas, porque concentran el riesgo de la versión:

| Tarea | Por qué es punto de control |
|---|---|
| **T313** | El escritor de celdas: la única excepción al Principio III y las fechas sin `Date`. Un error da ficheros con importes o días equivocados sin que la aplicación lo muestre |
| **T316** | El desglose: tiene que cuadrar al céntimo con «Análisis por grupo» en tres niveles, con lo directo y con categorías propias |
| **T320** | Las ventanas con periodo elegido: de ellas salen todas las fechas de «Análisis» y los límites de RN-031 |
| **T329** | El migrador y su procedimiento, que la V7 usará para publicar y que preparan las bases de Neon |

**T330 y T331 no se revisan:** preparan las bases de Neon, a las que no tienes
acceso. Las comprueba la responsable con la constancia anotada. En el cierre de
la fase 38 sí revisas que la constancia exista, que no contenga cadenas de
conexión y que el `.env` no aparezca en el rango.

**Al cerrar cada fase de frontend (36 y 37) y en T334**, además de tu lista,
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
- [ ] **V6:** el desglose, la fecha más antigua y las dos exportaciones solo
      contienen datos de la persona del token; una categoría ajena en los
      filtros de la exportación no devuelve nada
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
- [ ] **V5:** series, reparto, «Resto» y porcentajes salen de la
      API (D-46). En la web, la única conversión a número permitida está dentro
      de `Grafico`, para la geometría, y ningún texto visible sale de ella (D-44)
- [ ] **V6:** el desglose, lo directo y sus porcentajes salen de SQL; el servicio
      solo anida (D-51). En la API, las únicas conversiones a número son
      `celdaImporte`, para un importe (excepción de 1.4.0), y
      `celdaPorcentaje`, para un porcentaje, las dos solo al escribir una celda
      de Excel; el signo de los gastos se pone antes, en SQL o sobre la cadena
- [ ] `formatearImporte` es una sola, en `common/importes.ts`, y no admite
      `number`
- [ ] El importe de un recurrente pasa al movimiento generado como `Decimal`,
      sin pasar por `number`

**Cómo verificarlo:** busca `Number(`, `parseFloat`, `+ ` y `- ` aplicados a
campos de importe o de balance. Fuera de `shared/grafico/` en la web y de
`celdaImporte` y `celdaPorcentaje` en la API, cualquier aparición es un
hallazgo. Dentro, comprueba que el valor convertido solo va a la serie de
ECharts y no al `formatter`, la leyenda ni la tabla. Este fallo no produce
ningún error: se descubre cuando un total no cuadra. CE-013, CE-016 y CE-017 lo
vigilan.

### Secretos fuera del repositorio — Principio II

- [ ] `.env` no está en el historial de Git, en ningún commit
- [ ] No hay claves, cadenas de conexión ni contraseñas escritas en el código
- [ ] La aplicación falla al arrancar si falta una variable obligatoria, en lugar
      de usar un valor por defecto
- [ ] **V6:** ninguna cadena de conexión de Neon en el repositorio, en el
      `README.md`, en el `Dockerfile`, en las composiciones ni en las
      constancias de `tasks.md` (D-54). No abras el `.env`: no es tuyo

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
      la **V6**, no con los de la V5 o la V2

### Mobile-first — Principio VI

- [ ] Las utilidades sin prefijo aplican al móvil; `sm:`, `md:`, `lg:` añaden
- [ ] Toda acción es ejecutable con cursor y con dedo
- [ ] Objetivos táctiles de 44×44 px como mínimo
- [ ] **Comprobado a 360, 1024 y 1280 px** (constitución, desde la 1.2.0): sin
      desbordamiento horizontal, y a 1024 px ya se ve la vista de escritorio
- [ ] Los gráficos se usan con cursor, con dedo y con teclado (DP-102), y el
      tablón se despliega con los tres
- [ ] Ninguna acción depende de un gesto: nada se cierra solo deslizando

### Migraciones versionadas — Principio VII

- [ ] Todo cambio de esquema está en una migración del repositorio
- [ ] No hay señales de cambios aplicados a mano
- [ ] Las migraciones aplicadas no se han editado después
- [ ] **La V6 no tiene migraciones.** Siguen siendo 23. Cualquier migración
      nueva, o un cambio en `schema.prisma`, es un hallazgo bloqueante
- [ ] Los documentos de la V2 y la V5 que la V6 sustituye (el contrato de la V5,
      el `data-model.md` y el contrato de la V2) no se han tocado: son
      histórico. El `data-model.md` de la V5 sigue vigente y tampoco cambia

### Conservación de los datos — Principio X

- [ ] Ninguna migración destruye, reasigna ni altera datos de personas
      usuarias sin una decisión documentada
- [ ] El procedimiento de despliegue del `README.md` incluye la copia previa
      antes de migrar una base con datos reales y cómo restaurarla (T329)
- [ ] El migrador nunca ejecuta `migrate reset`; el `README.md` no lo propone
      para un entorno desplegado
- [ ] **T330 y T331** dejan constancia de la confirmación expresa de la
      responsable antes de cada vaciado

### La especificación precede al código — Principio VIII

- [ ] Cada cosa implementada tiene un requisito que la respalde
- [ ] **No hay funcionalidad que nadie pidió**
- [ ] **El constructor no ha modificado ningún documento vinculante**: `git diff
      --stat` del rango sobre `specs/`, `AGENTS.md`, `CONVENTIONS.md`,
      `DESIGN.md`, `REVIEW.md`, `flujo-desarrollo/` y las skills solo puede
      mostrar evidencias anotadas debajo de su tarea en `tasks.md` o el
      documento que una tarea nombra como su fichero, en lo que pide su
      criterio (el `README.md` en T328 y T329; `plan.md` en T336; el
      inventario en T337). Cualquier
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
      revisión. Vale también al revés: un criterio de la API que pide dos
      ejecuciones simultáneas no se acredita con dos ejecuciones seguidas. En la
      V6, una constancia de «descarga real abierta en una hoja de cálculo»
      (T333) no se acredita leyendo el fichero con la utilidad de prueba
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

**La V6 no añade migraciones**: deben seguir siendo **23**. Las consultas de
debajo comprueban lo heredado de la V2 y, al final, lo de la V5. Lo primero,
cuántas hay:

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
lectura. **Solo contra la base local de `docker-compose`, nunca contra Neon.**

**Desde la V6** (T329), el migrador se comprueba contra una base **nueva y
local**, nunca contra la de desarrollo: si el constructor dejó anotado cómo la
creó, puedes repetirlo; si no, anótalo en «Lo que no he podido comprobar».

---

## Qué revisar en cada fase

Las listas de las fases 0 a 7 de la V1, de las fases 8 a 14 de la V2, de las
fases 15 a 19 de la V3, de las fases 20 a 26 de la V4 y de las fases 27 a 33 de
la V5 están en el historial de este fichero. Lo que de ellas sigue valiendo para
todo el código está en las comprobaciones que no se negocian.

**En todas las fases de la V6:**

- Ninguna dependencia fuera de `write-excel-file` 4.1.4, con **versión
  exacta**.
- Los tipos de `packages/shared` coinciden con el contrato de la V6.
- Lo tocado en la web usa los tokens de `DESIGN.md` 3.3.0, sin valores
  arbitrarios ni tokens heredados.
- Textos que coinciden con `DESIGN.md` §11, o con los de versiones anteriores
  si §11 no los recoge.
- Ninguna prueba borrada sin sustituto; el número de pruebas de la API y de la
  web no baja.
- Ninguna migración ni cambio en `schema.prisma`.

### Fase 34 · Base (T312–T315)

- Tipos de `packages/shared` contra el contrato, campo a campo, con importes y
  porcentajes como cadena
- `write-excel-file` 4.1.4 exacto, solo en `apps/api`
- **T313:** `celdaImporte` es la única conversión de un importe en la API; el
  número de serie de las fechas se calcula con enteros, sin `Date`; los casos
  esperados de las fechas están escritos a mano; la utilidad `leer-xlsx.ts` no
  usa ninguna biblioteca
- `formatearImporte` única, sin `number`; el resumen y el análisis dan lo mismo
  que antes
- La fecha más antigua, antes de `:codPublico` en el controlador

### Fase 35 · API de desglose y exportación (T316–T319)

- SQL parametrizado, sin concatenar nada del cliente
- **T316:** `GROUPING SETS` sobre los niveles de `v_categoria_plana`, nunca por
  `cod_categoria` solo; lo directo con `FILTER`; orden y porcentajes en SQL; el
  servicio no suma; **CE-016** compara cadenas o `Decimal`, no `number`
- La exportación de la lista **reutiliza** los fragmentos de filtro, búsqueda y
  orden de la lista, y la prueba lo demuestra con los mismos movimientos en el
  mismo orden; las pruebas de la lista no cambian
- Cabeceras de las descargas (`Content-Disposition`, `Cache-Control: private,
  no-store`) y `204` sin filas
- **CE-017** con los ficheros leídos de verdad, no con los datos antes de
  escribirlos
- `aislamiento.spec.ts` cubre las cuatro rutas nuevas

### Fase 36 · Periodo y teclado en la web (T320–T323)

- **T320:** sin `toISOString()` ni UTC; los límites de RN-031 con sus bordes
  (12 meses justos y 13, 31 días justos y 32); los textos de §11.4 en el mismo
  año y en años distintos; parámetros del tablón no válidos sustituidos sin
  error
- Los gráficos cambian solo al aplicar; cerrar descarta; nada del periodo se
  guarda fuera de la dirección del tablón
- El almacén descarta respuestas viejas y vuelve al periodo por defecto al
  entrar sin el tablón
- Los chips de los formularios mantienen su aspecto y sus `data-testid`; una
  sola parada del tabulador por grupo
- Comprobado en navegador real a 360, 1024 y 1280 px, con teclado
- Auditoría de web-design-guidelines

### Fase 37 · Tablón y exportación en la web (T324–T327)

- Ruta `analisis/detalle` dentro de la ruta de diseño; abrirla directamente
  muestra la pantalla principal con el tablón y el gráfico de debajo con el
  mismo tipo y periodo
- El tablón no calcula nada: importes y porcentajes de las cadenas de la API;
  sin colores de grupo
- Filas desplegables con `aria-expanded` y lista anidada
- La descarga pasa por `HttpClient` y el interceptor de sesión; la URL de
  objeto se libera
- La ventana de exportar no muestra el filtro de fechas y no lo cambia
- Textos de `DESIGN.md` §11.4, sin improvisar
- Auditoría de web-design-guidelines

### Fase 38 · Preparación del despliegue (T328–T331)

- `docker-compose.db.yml` sin puertos; solo `docker-compose.yml` publica el
  puerto; el volumen es el mismo y la base de desarrollo conserva sus datos
- **T329:** la etapa final de la API no cambia; el migrador termina con un
  código distinto de 0 si algo falla; el `README.md` se puede seguir sin leer
  el código; **CE-018** comprobado sobre una base vacía local
- T330 y T331: la constancia existe, cita la confirmación de la responsable y
  no contiene cadenas de conexión; el `.env` no está en el rango

### Fase 39 · Cierre (T332–T337)

- Cada escenario nuevo (HU-2 15 a 18 y HU-9 1 a 5) tiene al menos una prueba
  automatizada que pasa, con la correspondencia anotada
- CE-005 medido **en navegador real**, y una descarga real de cada fichero
  abierta en una hoja de cálculo
- La composición completa se probó con imágenes reconstruidas
- `plan.md` §8 se apoya en evidencias reales contra la constitución 1.4.0, con
  los diez principios
- El inventario retira los puntos de la V6 y pasa a la carpeta de la V7 con
  `git mv` en un commit propio
- Las suites completas y `pnpm lint` pasan; ninguna prueba marcada como
  pendiente ni desactivada

---

## Errores que vas a encontrar

Por frecuencia esperada en la V6:

1. **Un importe convertido a número fuera de `celdaImporte`** en la API, o fuera
   de la geometría de `Grafico` en la web, o un total, un «Sin categoría» o un
   porcentaje calculado en el servicio o en el cliente
2. **Fechas con `Date`**, `toISOString()` o la zona del servidor, en las celdas
   del Excel o en los periodos de «Análisis»
3. **Una exportación con filtros distintos de la lista**: consulta copiada en
   lugar de reutilizada, búsqueda sin acentos o categoría sin sus
   descendientes
4. **Agrupar el desglose por `cod_categoria`** en lugar de por los niveles de la
   vista, u olvidar filtrar las categorías propias por la persona
5. **Una descripción escrita como fórmula** en el Excel
6. **Una cadena de conexión de Neon** en un fichero del repositorio o en una
   constancia
7. **Funcionalidad que nadie pidió**: fechas sueltas en mensual, comparar
   periodos, recordar el periodo, exportar a CSV o el balance, cambiar el tipo
   dentro del tablón. Compruébalo contra los cinco `spec.md`
8. **Una migración**, o un `migrate reset` fuera de T330 y T331
9. **Una dependencia nueva o una versión sin fijar**, también solo para pruebas
10. **Textos improvisados** que no coinciden con `DESIGN.md` §11
11. **Mezcla de inglés y castellano** en los nombres. El dominio va en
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
