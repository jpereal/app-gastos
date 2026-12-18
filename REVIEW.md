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

**Se está construyendo la V7.** Su documentación está en `specs/007-gastos-V7/`.
**La V7 publica Punto Claro por primera vez** en `https://puntoclaro.es`
(DP-132): Docker Compose con Caddy delante, en un VPS de Contabo, contra la base
de producción de Neon. Añade la **instalación como aplicación** (manifiesto y un
botón en la portada, solo en teléfonos y tabletas) y un **pie de página** en
las pantallas públicas. **Toca una línea de la API, la web, la imagen web,
ficheros de despliegue nuevos y el `README.md`. No toca el contrato ni el
esquema.** La constitución, común a todas las versiones, está en
`specs/constitution.md` (**1.4.0**, sin cambios en la V7).

**La V7 ya está publicada y sigue con la 7.1.0** (DP-143): la fase 46 resuelve las
siete incidencias de `bugs-produccion.md` y la 47 las publica como `v1.1.0`. Solo
tocan la web y la documentación.

**Parte de la V7 la ejecuta la responsable** en el servidor, en DonDominio, en
Neon y con sus teléfonos: las tareas **[R]** (T351 a T359, T366, T367 y T379 a T381). El
constructor no tiene acceso al servidor ni a los secretos, y tú tampoco. Lo que
revisas de esas tareas es su constancia (más abajo).

**Los documentos de la V7 siguen dos formas** (DP-70):

- **`spec.md`, `research.md` y `plan.md` son de cambios** sobre los de la V6,
  la V5, la V4, la V3 y la V2. Lo que la V7 no menciona sigue vigente en la
  versión más reciente que lo tocó. Antes de reportar algo como «sin requisito»,
  búscalo en los seis `spec.md`.
- **`contracts/openapi.yaml` sigue siendo el de la V6**, completo y vigente.
- **`data-model.md` sigue siendo el de la V5**, completo.
- **`DESIGN.md` 3.5.0**, completo, en la raíz.

| Documento | Dónde | Para qué |
|---|---|---|
| `specs/constitution.md` | Común | **Siempre.** Diez principios no negociables, comunes a todas las versiones (1.4.0) |
| `tasks.md` | V7 | Qué debía hacer cada commit y su criterio de terminación (T338–T381) |
| `spec.md` | V7, sobre la V6, la V5, la V4, la V3 y la V2 | Los requisitos que cada tarea referencia |
| `plan.md` | V7, sobre la V6, la V5, la V4, la V3 y la V2 | Dónde va cada cambio, los ficheros de despliegue, el ensayo local, quién hace qué y la verificación contra la constitución |
| `data-model.md` | **V5, completo** | La base de datos. La V6 y la V7 no la cambian |
| `contracts/openapi.yaml` | **V6, completo** | El contrato de cada endpoint. La V7 no lo cambia |
| `DESIGN.md` | Raíz | **Versión 3.5.0, completo.** Manifiesto (§2.2), pie de página (§8.28), pasos de instalación (§8.29), portada (§9.5), inicio de sesión y alta (§9.6), textos exactos (§11, los de la V7 en §11.5), iconos (§12) y responsive (§13) |
| `README.md` | Raíz | Su apartado 8 es el procedimiento de publicación (T350): lo sigue la responsable sin el constructor delante |
| `decisiones-previas.md` | V7 (DP-132 a DP-151), V6 (DP-117 a DP-131), V5 (DP-95 a DP-116), V4 (DP-72 a DP-94), V3 (DP-52 a DP-71) y V2 (DP-01 a DP-51) | El detalle de una decisión `DP-NN` citada por un requisito |
| `CONVENTIONS.md` | Raíz | Nomenclatura, estructura, estilo |
| `research.md` | V2 (D-01 a D-28), V3 (D-29 a D-36), V4 (D-37 a D-43), V5 (D-44 a D-48), V6 (D-49 a D-55) y V7 (D-56 a D-72) | Antes de criticar una decisión, comprueba si ya está razonada ahí |
| `maquetas/`, `logotipo/` | V7 y V4 | **Referencia, no vinculante.** No hay maquetas de la V5 ni de la V6 |

**Ese penúltimo importa.** Las 72 decisiones de `research.md` llevan su
alternativa descartada y su motivo. Señalar que «sería mejor usar X» cuando X
está documentado como descartado es ruido. Si tienes un argumento **nuevo**,
dilo explícitamente como tal.

**Decisiones de la V7 que parecen errores y no lo son:**

- **La imagen `caddy`** es una dependencia aprobada (D-56), con etiqueta
  exacta `2.11.x-alpine` fijada en T347. Lo es solo esa: `caddy:2`,
  `latest` o cualquier otra dependencia nueva sí son hallazgos.
- **Docker Compose en un VPS, sin Kubernetes** (DP-134), y **las imágenes se
  construyen en el propio VPS** desde una etiqueta de Git, sin CI ni registro
  (D-59).
- **CORS sigue configurado** aunque web y API compartan origen (D-60).
- **`TRUST_PROXY=2` en producción** y `1` en la composición completa local
  (D-65): en producción hay Caddy y nginx.
- **La comprobación de salud de Docker usa `/api/health`**, que no consulta la
  base, y no `/ready` (D-67): así Neon puede suspenderse.
- **Un temporizador de `systemd` reinicia los contenedores «unhealthy»**, y no
  `autoheal` ni la política de reinicio de Docker, que no actúa sobre ese
  estado (D-58).
- **HSTS sin `includeSubDomains` ni `preload`** (D-56).
- **Sin service worker** (D-66): la instalación no lo necesita.
- **La detección del dispositivo usa el agente de usuario** y
  `maxTouchPoints` (el iPad se presenta como un Mac), no la anchura (D-66).
- **En Android el botón de instalar sale siempre**: si Chrome aún no deja
  lanzar la instalación, abre los pasos (RF-234, spec 7.0.2).
- **En el iPhone el botón sigue saliendo en Safari después de instalar**, y la
  aplicación instalada tiene su sesión aparte (RF-233, RF-236). Son
  limitaciones aceptadas.
- **La hoja de los pasos de instalación tiene su alto natural** (§8.29), no
  empieza a 112 px como las demás.
- **El pie de la vista móvil no dice «Proyecto académico»** (RF-237, 7.0.1).
- **Samsung Internet recibe un aviso y no unos pasos** (RF-235, 7.1.0): no permite
  instalar la aplicación.
- **Brave ve los pasos de Chrome o de Safari** (D-66, revisión): se presenta como
  ellos.
- **Los campos miden 16 px en móvil y 15 en escritorio** (D-69).
- **En la baja de cuenta la tecla del teclado no envía**, y en la vista de
  escritorio Intro sigue como antes (RF-243).
- **Los pasos tienen dos direcciones**, `/instalar` sin sesión y
  `/instalar-aplicacion` con ella (D-72).
- **La cabecera baja 15 px en la aplicación instalada y, al desplazar, iOS la
  difumina** (`DESIGN.md` §8.30): elegido así por la responsable (D-70, RF-245).

**Decisiones de la V6 que siguen vigentes:** `write-excel-file` 4.1.4 exacto
(D-49); `celdaImporte` y `celdaPorcentaje` son las únicas conversiones a
número en la API, solo al escribir una celda de Excel (D-50, constitución
1.4.0); fechas del Excel como número de serie con enteros (D-50); los límites
de RN-031 los aplica el cliente (revisión de D-46); el tablón lleva su estado en
la dirección (D-52); el migrador sale de `builder` (D-53); las cadenas de Neon
no van en el `.env` (D-54).

**Decisiones de la V5 que siguen vigentes:** `echarts` 6.1.0, `ngx-echarts`
21.0.0 y `@nestjs/schedule` 12.0.4 con versión exacta; `Grafico` convierte
importes a número solo para la geometría (D-44); las ventanas de «Análisis» las
calcula el cliente con el día del dispositivo (RN-026); el proceso programado
corre dentro de la API, también en producción (D-45, D-67), y
`PROCESO_PROGRAMADO_ACTIVO` lo apaga en las pruebas (D-48); los recurrentes
terminados y eliminados no se borran (DP-107); los colores de grupo, solo en
«Análisis por grupo»; el ranking solo en escritorio (RF-134).

**Decisiones de la V4 que siguen vigentes:** `@spartan-ng/brain` sin su capa de
estilos (D-40); pulsar en el velo no cierra una ventana, aunque la hoja de
filtros sí (RF-195, `DESIGN.md` §8.19); simulaciones de `ResizeObserver`,
`scrollIntoView` y `matchMedia` en las pruebas (D-40, D-43); el guardián de
descarte deja pasar la navegación a la autenticación (D-42, RF-028).

**Decisiones de la V3 que siguen vigentes:** la imagen de la API no migra ni
siembra (EM-024); el segundo selector de madre aparece al elegir grupo (DP-66);
«Categoría» en los títulos genéricos (RF-182); la nomenclatura Grupo /
Categoría / Subcategoría no llega al código (D-36); el origen de la edición
viaja en el estado de la navegación (D-35).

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
  La V6 y la V7 no tienen migraciones.

---

## Cuándo revisar

**En los ocho cierres de fase de la V7** (fases 40 a 47), y además de inmediato
en estas cinco tareas, porque concentran el riesgo de la versión:

| Tarea | Por qué es punto de control |
|---|---|
| **T340** | La detección de la instalación decide qué ve cada dispositivo. Un error muestra el botón en un ordenador, lo esconde en un teléfono o confunde un iPad con un Mac |
| **T349** | El ensayo local de la composición de producción: puertos, cabeceras, HSTS, proxy de confianza y recuperación automática, antes de que haya nada público |
| **T350** | El procedimiento que la responsable seguirá sin ayuda, con acceso de administración a un servidor expuesto |
| **T371** | Decide quién ve cada pantalla según su sesión. Un error deja a alguien en un bucle |
| **T372** | Decide qué pasos de instalación ve cada navegador |

**Las tareas [R] no se revisan en sí:** se ejecutan en el servidor, en
DonDominio, en Neon y en teléfonos, a los que no tienes acceso. Las comprueba la
responsable. **En el cierre de las fases 44 a 47 sí revisas sus constancias:**
que existan, que digan qué se comprobó y cómo, y que **no contengan** cadenas de
conexión, claves, contraseñas, la IP del servidor, el correo de la responsable
ni datos de la persona observada en CE-001.

**Al cerrar las fases 41 y 46 y en T362**, además de tu lista, pasa la auditoría de
**web-design-guidelines** sobre la aplicación real (DP-92): descarga las reglas
vigentes de
`https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md`
y aplícalas a lo que la fase ha tocado. Descarta las reglas que `DESIGN.md`
§10.5 no adopta. Lo que encuentres va a tu informe con la gravedad que
corresponda.

**Capturas por punto de corte.** Las comprobaciones a 360, 1024 y 1280 px, con
teclado y con movimiento reducido, se hacen con **playwright-cli** (DP-92),
contra la aplicación en modo desarrollo que deja en marcha el constructor y con
la sesión de revisión guardada. Cómo usarlo está en el apartado «Navegador y
capturas» de `flujo-desarrollo/proyecto/entorno.md`. La portada, los pasos y
el pie son pantallas sin sesión. **El botón de instalar depende del
dispositivo:** compruébalo emulando un teléfono Android, un iPhone y un iPad
(agente de usuario y pantalla táctil), y un ordenador con la ventana estrecha.
No guardes ni borres datos desde el navegador. Si la aplicación no responde,
anótalo en «Lo que no he podido comprobar»: no es un hallazgo.

**No accedas a `https://puntoclaro.es` para comprobar nada** salvo que la tarea
lo pida y la responsable lo haya autorizado: es producción, con datos reales.
Nunca crees una cuenta allí.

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
- [ ] **V7:** no hay rutas nuevas. CE-004 se comprueba también contra la
      aplicación publicada (T358)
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
- [ ] **V7:** `.env.produccion` está en `.gitignore` y no aparece en el
      historial; `.env.produccion.example` solo tiene valores ficticios; el
      `README.md`, `docker-compose.produccion.yml`, el `Caddyfile`, los
      scripts y las constancias no contienen cadenas de conexión, claves,
      contraseñas, la IP del servidor ni el correo de la responsable (D-63)
- [ ] **V7:** Caddy no recibe el `.env.produccion` entero, solo `DOMINIO` y
      `CORREO_ACME`; solo `api` y `migrador` lo declaran como `env_file`

**Cómo verificarlo:** `git log --all --full-history -- .env .env.produccion` debe
salir vacío.

### Errores sin filtración — Principio IV

- [ ] Ninguna respuesta de error contiene trazas, SQL ni nombres de tabla
- [ ] El fallo de credenciales usa **el mismo código** para correo inexistente y
      contraseña incorrecta
- [ ] Todo error sale con la envoltura `{codigo, mensaje, idCorrelacion}`
- [ ] `CATEGORIA_NO_VALIDA` no distingue una categoría inexistente de una ajena;
      un `codPublico` mal formado responde igual que uno desconocido
- [ ] La violación de una restricción de la base sale como `ERROR_INTERNO`, sin
      el nombre de la restricción
- [ ] **V7:** ninguna respuesta lleva `X-Powered-By`, la versión de nginx ni la
      cabecera `Server` de Caddy (D-64, CE-024)

### Contrato compartido — Principio V

- [ ] Ningún tipo que cruce la frontera HTTP está declarado dos veces
- [ ] `packages/shared` no tiene dependencias de runtime
- [ ] `id_movimiento`, `id_recurrente` y `generado_hasta` no aparecen en ningún
      tipo compartido ni en ninguna respuesta
- [ ] Los tipos de `packages/shared` coinciden con el `contracts/openapi.yaml` de
      la **V6**, que la V7 no cambia, no con los de la V5 o la V2

### Mobile-first — Principio VI

- [ ] Las utilidades sin prefijo aplican al móvil; `sm:`, `md:`, `lg:` añaden
- [ ] Toda acción es ejecutable con cursor y con dedo
- [ ] Objetivos táctiles de 44×44 px como mínimo
- [ ] **Comprobado a 360, 1024 y 1280 px** (constitución, desde la 1.2.0): sin
      desbordamiento horizontal, y a 1024 px ya se ve la vista de escritorio
- [ ] Los gráficos se usan con cursor, con dedo y con teclado (DP-102), y el
      tablón se despliega con los tres
- [ ] Ninguna acción depende de un gesto: nada se cierra solo deslizando
- [ ] **V7:** el botón de instalar lo decide el dispositivo, no la anchura: en
      un ordenador con la ventana estrecha no sale (RF-234)

### Migraciones versionadas — Principio VII

- [ ] Todo cambio de esquema está en una migración del repositorio
- [ ] No hay señales de cambios aplicados a mano
- [ ] Las migraciones aplicadas no se han editado después
- [ ] **La V7 no tiene migraciones.** Siguen siendo 23. Cualquier migración
      nueva, o un cambio en `schema.prisma`, es un hallazgo bloqueante
- [ ] Los contratos de la V5 y la V2 y el `data-model.md` de la V2 no se han
      tocado: son histórico. El contrato de la V6 y el `data-model.md` de la V5
      siguen vigentes y tampoco cambian

### Conservación de los datos — Principio X

- [ ] Ninguna migración destruye, reasigna ni altera datos de personas
      usuarias sin una decisión documentada
- [ ] El procedimiento de publicación del `README.md` incluye la copia previa
      (rama de Neon y volcado) antes de migrar una base con datos reales y cómo
      restaurarla (T350, D-61); la restauración de prueba se hace en el
      PostgreSQL local, nunca en Neon (T356)
- [ ] El migrador nunca ejecuta `migrate reset`; el `README.md` no lo propone
      para un entorno desplegado
- [ ] Ninguna orden del `README.md` ni de una tarea propone `migrate reset`
      contra Neon: producción tiene datos reales desde T357

### La especificación precede al código — Principio VIII

- [ ] Cada cosa implementada tiene un requisito que la respalde
- [ ] **No hay funcionalidad que nadie pidió**
- [ ] **El constructor no ha modificado ningún documento vinculante**: `git diff
      --stat` del rango sobre `specs/`, `AGENTS.md`, `CONVENTIONS.md`,
      `DESIGN.md`, `REVIEW.md`, `flujo-desarrollo/` y las skills solo puede
      mostrar evidencias anotadas debajo de su tarea en `tasks.md` o el
      documento que una tarea nombra como su fichero, en lo que pide su
      criterio (el `README.md` en T350, T351 a T355 para corregir un paso que
      no funcionó tal cual, y T365; `plan.md` en T363; el inventario en
      T364). Cualquier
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
      (T333) no se acredita leyendo el fichero con la utilidad de prueba. En la
      V7, «en un teléfono físico» (T357, T359) no se acredita con la emulación
      del navegador, ni «desde fuera» (T353, T354) con una orden lanzada en el
      propio servidor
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

**La V6 y la V7 no añaden migraciones**: deben seguir siendo **23**. Las consultas de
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
fases 15 a 19 de la V3, de las fases 20 a 26 de la V4, de las fases 27 a 33 de
la V5 y de las fases 34 a 39 de la V6 están en el historial de este fichero. Lo
que de ellas sigue valiendo para todo el código está en las comprobaciones que
no se negocian.

**En todas las fases de la V7:**

- Ninguna dependencia nueva salvo la imagen `caddy` con etiqueta exacta;
  ningún paquete de npm.
- Lo tocado en la web usa los tokens de `DESIGN.md` 3.5.0, sin valores
  arbitrarios ni tokens heredados.
- Textos que coinciden con `DESIGN.md` §11.5, o con los de versiones
  anteriores si §11 no los recoge.
- Ninguna prueba borrada sin sustituto; el número de pruebas de la API y de la
  web no baja.
- Ninguna migración ni cambio en `schema.prisma` ni en el contrato.
- Ningún secreto, IP ni correo en el rango (`git diff` y constancias).

### Fase 40 · Base (T338–T342)

- **T338:** `X-Powered-By` desactivado y probado en respuestas de éxito y de
  error; `server_tokens off`
- **T339:** iconos copiados sin modificar; el manifiesto con todos los campos
  de D-66, `related_applications` incluido; servido como
  `application/manifest+json` y sin caché larga; la prueba lee el fichero real
- **T340:** función pura, sin `window` ni `navigator` dentro; una prueba por
  fila de D-66 y los casos de su criterio (iPad como Mac, Mac sin táctil,
  Windows táctil, Chrome en iPhone, tableta Android); la anchura no interviene
- **T341:** el servicio se crea al arrancar la aplicación, no al entrar en la
  portada; `preventDefault` sobre `beforeinstallprompt`;
  `getInstalledRelatedApps` solo si existe; sin `navigator.install()` ni
  service worker
- **T342:** iconos de Phosphor regular copiados, no una biblioteca; `Ventana`
  con alto natural sin cambiar las ventanas existentes, con `inert` y foco
  comprobados fuera de la pantalla principal

### Fase 41 · Pantallas públicas (T343–T346)

- Pie: `<footer>` sin divisor ni fondo; texto corto en móvil (sin «Proyecto
  académico») y largo en escritorio; enlaces con `target="_blank"`,
  `rel="noopener noreferrer"`, `aria-label` de §11.5 y áreas de 44 × 44 px; no
  aparece con la sesión iniciada
- Portada: 40 px entre cabecera e ilustración en móvil; el botón a 24 px de
  «Iniciar sesión»; sin hueco cuando no se muestra; el resto de la portada no
  cambia
- Rutas: `app.routes.spec.ts` demuestra que todas las direcciones existentes
  llegan donde llegaban; `/instalar` es hija de la portada
- Pasos: variante de Apple y de Android con los textos de §11.5; se cierran con
  cerrar, «Entendido», Escape y Atrás, no con el velo
- Comprobado en navegador real a 360, 1024 y 1280 px, con teclado y con los
  dispositivos emulados de «Cuándo revisar»
- Auditoría de web-design-guidelines

### Fase 42 · Ficheros de despliegue (T347–T349)

- **Solo `caddy` publica puertos**; `web` y `api` no llevan `ports:`
- Etiqueta exacta de Caddy anotada con su fecha; imágenes con `${VERSION}` sin
  valor por defecto; `restart` y registro acotado
- `Caddyfile`: `header -Server`, HSTS sin `includeSubDomains`, redirección de
  `www` conservando la ruta, dominio por variable
- La comprobación de salud va a `/api/health`, no a `/ready`; el script solo
  reinicia contenedores del proyecto
- **T349:** el ensayo se hizo contra el PostgreSQL local, **nunca contra Neon**;
  la constancia cubre cada punto de su criterio, también el cuelgue simulado
  con `docker kill --signal=STOP` y `TRUST_PROXY=2`; las imágenes se
  construyeron después del último commit que toca código

### Fase 43 · Procedimiento (T350)

- Se puede seguir sin leer el código ni preguntar: cada paso con su orden
  exacta y su comprobación
- Ninguna orden con valores reales salvo el dominio; los secretos se introducen
  en la terminal de la responsable
- SSH: la comprobación en una segunda sesión **antes** de cerrar la primera
- La copia de D-61 antes de migrar, con su restauración, y el aviso de que el
  volcado tiene datos personales
- Ningún `migrate reset`; volver atrás está escrito
- La responsable lo ha dado por bueno (constancia)

### Fase 44 · Primera publicación (T351–T356)

- Las constancias existen y siguen el criterio de cada tarea, **sin valores
  secretos, IP ni correo**
- Lo comprobado «desde fuera» se hizo desde fuera del servidor
- Las correcciones del `README.md` hechas en estas tareas están en el rango y
  son coherentes con lo que se ejecutó
- Ningún `.env.produccion` ni volcado en el rango

### Fase 45 · Validación y cierre (T357–T366)

- **CE-001** acreditado con la medida de la persona que no conoce la
  aplicación, en un teléfono físico; sin datos personales suyos en la
  constancia
- **CE-022**: el recurrente generado al día siguiente y las dos cuentas de
  prueba dadas de baja
- **CE-023**: en un Android y un iPhone reales, y el ordenador sin botón
- Cada escenario de HU-10 tiene al menos una prueba automatizada que pasa, con
  la correspondencia anotada
- CE-005 medido **en navegador real**
- `plan.md` §6 se apoya en evidencias reales contra la constitución 1.4.0, con
  los diez principios
- El inventario retira los puntos de la V7 y pasa a la carpeta de la V8 con
  `git mv` en un commit propio
- Las suites completas y `pnpm lint` pasan; ninguna prueba marcada como
  pendiente ni desactivada

### Fase 46 · Incidencias de producción (T367–T378)

- El rango solo toca la web y la documentación; sin dependencias ni service worker
- La etiqueta `viewport` no cambia: ampliar con los dedos sigue funcionando
- **Cerrar sesión, cambiar la contraseña, dar de baja la cuenta y una renovación
  fallida** acaban en la pantalla pública, sin rebotar (T371)
- La baja de cuenta no se envía con Intro en la vista móvil (T370)
- Ningún campo de texto por debajo de 16 px a 360 px, medido en navegador real
- Las cinco variantes de pasos con los textos exactos de `DESIGN.md` §11.5
- La opción del menú no sale en un ordenador ni en la aplicación instalada
- La constancia de T367 dice el resultado de cada variante, sin IP
- Lo que solo se ve en un teléfono está dicho y queda para T380

### Fase 47 · Publicación de `v1.1.0` (T379–T381)

- T380 cubre cada punto de **CE-025** en un iPhone y un Android físicos
- Lo que falló se corrigió, se publicó y se repitió
- Constancias sin IP, correos ni datos personales

---

## Errores que vas a encontrar

Por frecuencia esperada en la V7:

1. **Un secreto, la IP del servidor o el correo de la responsable** en un
   fichero, en el `README.md` o en una constancia
2. **Un puerto publicado** en `web` o en `api`, que Docker abre a internet
   aunque `ufw` lo cierre
3. **El botón de instalar decidido por la anchura**, con `esEscritorio` o una
   media query, o un iPad tratado como ordenador
4. **Un service worker** «para poder instalar», o `navigator.install()`
5. **La comprobación de salud contra `/api/health/ready`**, que mantiene Neon
   despierto
6. **Ensayar contra Neon** en lugar del PostgreSQL local
7. **`caddy:2`, `latest` u otra etiqueta móvil**, o una dependencia nueva
8. **El pie con la sesión iniciada**, o «Proyecto académico» en el de móvil
9. **Una ruta existente que deja de funcionar** al convertir la portada en ruta
   de diseño
10. **Funcionalidad que nadie pidió**: botón de instalar dentro de la aplicación,
    funcionamiento sin conexión, avisos de caída, publicación automática.
    Compruébalo contra los seis `spec.md`
11. **Textos improvisados** que no coinciden con `DESIGN.md` §11.5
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
