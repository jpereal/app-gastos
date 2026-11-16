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

**Se está construyendo la V4.** Su documentación está en `specs/004-gastos-V4/`.
La V4 es un **rediseño integral de la interfaz** (marca Punto Claro, paleta,
tipografía, iconos, vista de escritorio y ventanas sobre la pantalla
principal) y **solo toca el frontend**: sin cambios de base de datos, de
contrato ni de backend. La constitución, común a todas las versiones, está en
`specs/constitution.md` (1.2.0).

**Los documentos de la V4 solo recogen lo que cambia** (DP-70, DP-75). Cada uno
declara como base el de la V3, que se apoya en el de la V2:

- **Lo que la V4 no menciona sigue vigente tal como está en la V3** o, si la V3
  no lo toca, en la V2. Antes de reportar algo como «sin requisito», búscalo en
  los tres `spec.md`.
- **Donde la V4 dice algo, manda sobre la V3 y la V2.**
- **`DESIGN.md` 3.0.0 se reescribió entero**: es completo, no de cambios.
- `data-model.md`, `contracts/openapi.yaml` y los catálogos JSON no tienen
  versión V3 ni V4: los vigentes son los de la V2.

La de `specs/001-gastos-v1/` es histórico.

| Documento | Dónde | Para qué |
|---|---|---|
| `specs/constitution.md` | Común | **Siempre.** Nueve principios no negociables, comunes a todas las versiones |
| `tasks.md` | V4 | Qué debía hacer cada commit y su criterio de terminación (T226–T269) |
| `spec.md` | V4, sobre la V3 y la V2 | Los requisitos que cada tarea referencia. Primero la V4; para lo que no cambia, la V3 y la V2 |
| `plan.md` | V4, sobre la V3 y la V2 | Dónde va cada cambio, dependencias y árbol de rutas |
| `DESIGN.md` | Raíz | **Versión 3.0.0, completo.** Tokens, componentes (§8), pantallas (§9), accesibilidad (§10), textos exactos (§11), iconos (§12) y responsive (§13) |
| `contracts/openapi.yaml` | V2 | El contrato de cada endpoint. La V4 no lo cambia |
| `data-model.md` | V2 | La base de datos. La V4 no la cambia |
| `decisiones-previas.md` | V4 (DP-72 a DP-92), V3 (DP-52 a DP-71) y V2 (DP-01 a DP-51) | El detalle de una decisión `DP-NN` citada por un requisito |
| `CONVENTIONS.md` | Raíz | Nomenclatura, estructura, estilo |
| `research.md` | V2 (D-01 a D-28), V3 (D-29 a D-36) y V4 (D-37 a D-43) | Antes de criticar una decisión, comprueba si ya está razonada ahí |
| `maquetas/`, `logotipo/` | V4 | **Referencia, no vinculante.** Si discrepan de `DESIGN.md`, manda `DESIGN.md`: no lo reportes como hallazgo salvo que el código siga a la maqueta contra `DESIGN.md` |

**Ese penúltimo importa.** Las 43 decisiones de `research.md` llevan su
alternativa descartada y su motivo. Señalar que «sería mejor usar X» cuando X
está documentado como descartado es ruido. Si tienes un argumento **nuevo**,
dilo explícitamente como tal.

**Decisiones de la V4 que parecen errores y no lo son:**

- **Tailwind 4 con `@config` y tokens heredados conviviendo** hasta T261 (D-39).
  No es un hallazgo que existan; sí lo es que una tarea a partir de T234 **añada**
  usos de tokens heredados en lo que toca.
- **`@spartan-ng/brain`, `@angular/cdk`, `clsx` y `tw-animate-css`** son
  dependencias aprobadas (D-40, `plan.md` §1). `clsx` y `tw-animate-css` las
  exige Spartan aunque el código no las importe. Cualquier otra dependencia
  nueva sí es un hallazgo.
- **No se usa la capa de estilos de Spartan (`helm`)** ni su CLI (D-40).
- **Pulsar en el velo no cierra una ventana** (RF-195), aunque la hoja de
  filtros sí se cierra así (`DESIGN.md` §8.19): no tiene datos que perder.
- **La lista «Grupos con más gasto» es fija e igual para todas las personas**
  (RF-192, RN-025). Es deliberado en la V4; un cálculo o una petición a la API
  para obtenerla sí es un hallazgo.
- **Los huecos de «Análisis» no tienen datos** (RF-189).
- **Simulaciones de `ResizeObserver`, `scrollIntoView` y `matchMedia`** en la
  configuración de pruebas (D-40, D-43).
- **El guardián de descarte deja pasar la navegación a la autenticación** sin
  preguntar (D-42, RF-028).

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

---

## Cuándo revisar

**En los siete cierres de fase de la V4** (fases 20 a 26), y además de inmediato
en estas cuatro tareas, porque concentran el riesgo de la versión:

| Tarea | Por qué es punto de control |
|---|---|
| **T226** | Tailwind 4 en todo el frontend. Tiene que demostrar que no cambia nada (mismas pruebas, sin diferencias visuales) antes de construir encima |
| **T239** | Cierra el `Selector` y el `CampoFecha`, que justificaron la migración (D-40). Fechas sin desfase de UTC, teclado y accesibilidad |
| **T243** | El guardián de descarte. Toca todas las salidas de las ventanas, incluido el botón Atrás: un error pierde datos o atrapa a la persona |
| **T249** | La vista de escritorio de la pantalla principal, con la lista que se desplaza por dentro. La pieza nueva más grande |

**Al cerrar cada fase de frontend (21 a 25) y en T266**, además de tu lista,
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
- [ ] **Comprobado a 360, 1024 y 1280 px** (constitución 1.2.0): sin desbordamiento
      horizontal, y a 1024 px ya se ve la vista de escritorio
- [ ] Ninguna acción depende de un gesto: nada se cierra solo deslizando

### Migraciones versionadas — Principio VII

- [ ] Todo cambio de esquema está en una migración del repositorio
- [ ] No hay señales de cambios aplicados a mano
- [ ] Las migraciones aplicadas no se han editado después
- [ ] **La V4 no tiene migraciones** (S-08): siguen siendo las 21 de la V2, y
      `git diff` de `apps/api/prisma/migrations/` y de `schema.prisma` desde el
      inicio de la V4 debe salir vacío. Una migración nueva es un hallazgo
      bloqueante
- [ ] **La V4 no toca el backend ni el contrato**: `git diff` de `apps/api/`,
      `packages/shared/` y `specs/002-gastos-V2/contracts/` desde el inicio de
      la V4 debe salir vacío

### La especificación precede al código — Principio VIII

- [ ] Cada cosa implementada tiene un requisito que la respalde
- [ ] **No hay funcionalidad que nadie pidió**
- [ ] **El constructor no ha modificado ningún documento vinculante**: `git diff
      --stat` del rango sobre `specs/`, `AGENTS.md`, `CONVENTIONS.md`,
      `DESIGN.md`, `REVIEW.md`, `flujo-desarrollo/` y las skills solo puede
      mostrar evidencias anotadas debajo de su tarea en `tasks.md` o el
      documento que una tarea nombra como su fichero, en lo que pide su
      criterio (T268, T269). Cualquier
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
      revisión. En la V4 pesa más: casi todos los criterios de pantalla piden
      comprobación en navegador real a 360, 1024 y 1280 px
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

**Ni en la V3 ni en la V4 cambia el esquema**, así que estas consultas sirven para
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

Las listas de las fases 0 a 7 de la V1, de las fases 8 a 14 de la V2 y de las
fases 15 a 19 de la V3 están en el historial de este fichero. Lo que de ellas
sigue valiendo para todo el código está en las comprobaciones que no se
negocian.

**En todas las fases de la V4:**

- Ningún cambio en `apps/api/`, `packages/shared/`, las migraciones ni el
  contrato.
- Ninguna dependencia fuera de las de `plan.md` §1, y esas con **versión
  exacta**.
- **Lo tocado usa los tokens de `DESIGN.md` 3.0.0**, sin valores arbitrarios ni
  usos nuevos de tokens heredados. Ejecuta el script de tokens (T228) y compara
  el total con el de la revisión anterior: solo puede bajar.
- Textos que coinciden con `DESIGN.md` §11, o con los de la V3 si §11 no los
  recoge. Nada de «Cuentas claras» en lo tocado.
- Ninguna prueba borrada sin sustituto; el número de pruebas de la web no baja.

### Fase 20 · Base (T226–T233)

- **T226 no cambia ninguna clase ni ninguna plantilla**: su diff solo toca
  dependencias, `.postcssrc.json` y la cabecera de `styles.css`. Mismo número de
  pruebas, todas pasan, y la constancia visual está anotada
- Versiones exactas: `tailwindcss` y `@tailwindcss/postcss` 4.3.5,
  `@spartan-ng/brain` 1.9.0, `@angular/cdk` 21.2.14; `clsx` y `tw-animate-css`
  fijadas; `tailwindcss` 3 retirado
- Los tokens de la cabecera de `DESIGN.md` están en `@theme` con sus valores
  exactos; el script de tokens existe, cuenta y tiene modo estricto
- Ninguna petición a Google Fonts; la fuente y su licencia están en
  `public/fuentes/`
- Los dibujos de iconos son los de `DESIGN.md` §12 y **los `codIcono` no han
  cambiado**; la prueba contra `d_icono` pasa; el aviso de licencia de Phosphor
  está
- `index.html`: título «Punto Claro», favicon, `apple-touch-icon` y
  `theme-color`; **ningún manifiesto** (H-3)
- Foco visible con `:focus-visible` en todo; ningún `outline: none` sin
  sustituto; movimiento reducido respetado

### Fase 21 · Componentes compartidos (T234–T241)

- Cada componente sigue su apartado de `DESIGN.md` §8 y tiene sus pruebas
- **`Selector`**: `ControlValueAccessor`, admite `null` y números, teclado
  completo (§8.13), `aria-expanded` y `role="listbox"`; sin estilos de Spartan
- **`CampoFecha`**: entra y sale `'YYYY-MM-DD'`; **ningún `toISOString()`** en la
  conversión, con pruebas en límites de mes y de año; castellano; lunes; días
  futuros deshabilitados con un máximo
- **`Ventana`**: foco atrapado y devuelto, Escape, **el velo no cierra**, `inert`
  sobre lo de detrás, desplazamiento bloqueado, hoja en móvil y centrada en
  escritorio
- Diálogo de confirmación: orden de botones fijo, `role="alertdialog"`, foco
  inicial en el botón que no hace nada
- Auditoría de web-design-guidelines sobre los componentes

### Fase 22 · Navegación (T242–T245)

- **Las direcciones no han cambiado** (compara con el árbol de `plan.md` §2.3) y
  abrir cada una directamente muestra la pantalla principal con su ventana
- **La pantalla principal no se destruye** al abrir o cerrar una ventana: hay una
  prueba que lo demuestra
- Un movimiento ajeno o inexistente responde igual que en la V3 (RF-097)
- `canceledNavigationResolution: 'computed'` está configurado; tras «Seguir
  editando» con Atrás, la dirección es la de la ventana
- **CE-012:** hay una prueba por cada vía de salida en cada ventana con
  formulario; los casos de RN-024 (fecha por defecto, campo devuelto) están
  probados; guardar y la sesión caducada no preguntan
- Ninguna pantalla escucha Escape ni pregunta por su cuenta: lo hacen `Ventana` y
  el guardián
- La recarga de la lista tras guardar sigue funcionando (RF-066)

### Fase 23 · Pantalla principal (T246–T253)

- Módulo de indicadores con el año encima; **importes en `tinta`**, color solo en
  flechas y palabras de tipo; ceros sin datos
- El ranking **solo en escritorio**, fijo, sin importes y **sin ninguna petición**
  para obtenerlo; su constante está marcada como temporal
- Móvil: pestañas accesibles, «Movimientos» al entrar, alta solo con
  «Movimientos». Escritorio: sin desplazamiento de página y la lista con el
  suyo, búsqueda y filtros siempre visibles
- Volver arriba en las dos vistas, sin tocar el almacén ni lanzar peticiones
- Los filtros **sin ningún control nativo**
- Comprobado en navegador real a 360, 1024 y 1280 px, con teclado
- Auditoría de web-design-guidelines

### Fase 24 · Ventanas (T254–T258)

- Formulario de movimiento: en el alta **el tipo no se puede cambiar** (RF-081);
  en la edición, chips de tipo; dos columnas en escritorio
- «Mis categorías» y su alta dentro de la misma ventana; la flecha de volver
  pasa por el guardián
- Mi perfil: los diálogos de contraseña y baja **no** piden confirmación de
  descartar (RF-197)
- Ningún control nativo; textos de `DESIGN.md` §11.1
- Las pruebas existentes de formulario, categorías y perfil siguen pasando
- Auditoría de web-design-guidelines

### Fase 25 · Páginas públicas y retirada (T259–T262)

- Portada, inicio de sesión y registro con los textos y campos de siempre; el
  registro de dos en dos en escritorio, en el mismo orden
- **El script de tokens en modo estricto pasa**; `tailwind.config.js` y
  `@config` ya no existen
- Ninguna aparición de «Cuentas claras» ni de `<select>` o
  `<input type="date">` nativos en `apps/web/src`
- La imagen de la web se construye y sirve la fuente y los iconos sin
  peticiones externas
- Auditoría de web-design-guidelines

### Fase 26 · Cierre (T263–T269)

- Cada escenario nuevo de la V4 (HU-2 8 a 10, HU-3 12 y 13, HU-4 9, HU-5 8 y
  HU-6 12) tiene al menos una prueba automatizada que pasa, con la
  correspondencia anotada
- CE-005 medido **en navegador real** a 360, 1024 y 1280 px, con teclado y con
  movimiento reducido; CE-011 comprobado en todas las pantallas con
  desplegables o fechas
- La auditoría final de web-design-guidelines (T266) tiene cada hallazgo
  corregido o anotado con su motivo
- La composición completa se probó con imágenes reconstruidas
- `plan.md` §8 se apoya en evidencias reales, principio por principio
- El inventario solo ha retirado BU-001 y los iconos, y añade el ranking
  estático como deuda que impide publicar
- Las suites completas y `pnpm lint` pasan; ninguna prueba marcada como
  pendiente ni desactivada

---

## Errores que vas a encontrar

Por frecuencia esperada en la V4:

1. **Tokens heredados o valores arbitrarios** en lo que se ha tocado, o un color
   o un tamaño que no está en `DESIGN.md`
2. **Diseño copiado de la maqueta en lugar de `DESIGN.md`** cuando discrepan (por
   ejemplo, un selector de tipo en el alta, que la maqueta tuvo y RF-081 prohíbe)
3. **Conducta de ventana repetida en una pantalla**: un Escape propio, un cierre
   al pulsar el velo, una pregunta de descarte fuera del guardián
4. **La vista de escritorio olvidada**, o una diferencia de conducta resuelta
   con CSS que no la resuelve (foco, contenedor que se desplaza)
5. **Fechas convertidas con `toISOString()`** o con `new Date('YYYY-MM-DD')`,
   que interpreta UTC y puede cambiar el día
6. **Un control nativo que sobrevive** en alguna pantalla
7. **Funcionalidad que nadie pidió**: un gráfico con datos, un ranking calculado,
   un botón «Instalar». Compruébalo contra los tres `spec.md`
8. **Un cambio en la API o en `packages/shared`**, que la V4 no prevé
9. **Una dependencia nueva o una versión sin fijar**
10. **Textos improvisados** que no coinciden con `DESIGN.md` §11 ni con la V3
11. **Mezcla de inglés y castellano** en los nombres. El dominio va en
    castellano; los sufijos de patrón del framework, en inglés
12. **Un importe convertido a `number`** o un balance calculado en el frontend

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
