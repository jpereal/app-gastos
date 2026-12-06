# Prompts de trabajo V6 · Constructor

> **Anexo de apoyo al desarrollo · no vinculante.** Es una guía visual para
> que la persona responsable vea, sesión a sesión, qué se va a hacer durante el
> desarrollo de la V6. No da instrucciones a ningún agente y no prevalece sobre
> nada: lo que hace el constructor lo deciden las skills de `.agents/skills/` y
> cómo funciona el flujo lo explica `flujo-desarrollo/README.md`. Si este
> fichero no coincide con ellos, mandan ellos. **Se puede borrar sin problema al
> cerrar la V6.**

Ayuda de trabajo para la persona que lleva el proyecto. **No son instrucciones
para ningún agente**: son los mensajes con los que abrir cada sesión del agente
que construye.

> **El ciclo normal es automático.** En Antigravity basta con
> `/construir-sesion` y el número de sesión: la skill hace las tareas, lanza al
> revisor, corrige y verifica. Si necesitas corregir un informe concreto, usa
> `/corregir-informe`. Los prompts de este documento quedan como alternativa
> manual.

| | Herramienta | Lee | Escribe código |
|---|---|---|---|
| **Constructor** | Antigravity | `AGENTS.md` | Sí |
| Revisor | Claude Code | `REVIEW.md` | No · ver `PROMPTS-V6-revisor.md` |

**Qué cambia respecto a la V5:**

- **La V6 no toca el esquema: no hay migraciones.** Si el agente propone una, o
  un cambio en `schema.prisma`, algo va mal.
- **El contrato es completo y está en `specs/006-gastos-V6/`.** El
  `data-model.md` vigente sigue siendo el de la V5. `spec.md`, `research.md` y
  `plan.md` son de cambios, sobre la V5 y anteriores.
- Las tareas van de **T312 a T337** y las fases de la **34 a la 39**.
- **Una dependencia nueva, ya aprobada:** `write-excel-file` 4.1.4, con
  versión exacta y solo en la API. Ninguna otra, tampoco para leer Excel en las
  pruebas.
- **Constitución 1.4.0:** una segunda excepción a «no convertir importes a
  número», `celdaImporte`, al escribir la celda de un Excel; y el Principio X,
  sobre la conservación de los datos en las migraciones.
- **Por primera vez se toca Neon**, en T330 y T331, al final, con tu
  confirmación para vaciar cada base. Sus cadenas de conexión no entran nunca
  en el `.env`.

---

## Reparto en sesiones

Una sesión por fase, con contexto limpio.

| Sesión | Tareas | Qué queda hecho | Parada de revisión |
|---|---|---|---|
| 1 | T312–T315 | Fase 34: tipos, `write-excel-file` y escritor de celdas, `formatearImporte` única y fecha más antigua | **Al cerrar T313** · cierre de fase 34 |
| 2 | T316–T319 | Fase 35: desglose, las dos exportaciones en la API y aislamiento | **Al cerrar T316** · cierre de fase 35 |
| 3 | T320–T323 | Fase 36: periodo personalizable y chips con flechas en los formularios | **Al cerrar T320** · cierre de fase 36 |
| 4 | T324–T327 | Fase 37: tablón de detalle y exportar desde la interfaz | Cierre de fase 37 |
| 5 | T328–T331 | Fase 38: servicio `db` único, migrador y **las dos bases de Neon, contigo** | **Al cerrar T329** · cierre de fase 38 |
| 6 | T332–T337 | Fase 39: aceptación, navegador real, auditoría, composición, constitución e inventario | Cierre de fase 39 |
| 7 | Registro de menores | Los hallazgos menores de toda la V6, corregidos | Verificación de menores |

**Una parada de revisión significa que el constructor se detiene** al hacer el
commit de esa tarea, se abre la revisión de punto de control y no se sigue hasta
corregir lo que salga.

**Tres paradas tuyas en la sesión 5:**

1. **Antes de T330**, el constructor te enseña lo que hay en las dos bases de
   Neon, con consultas de solo lectura, y te pide las cadenas de conexión en la
   terminal.
2. **Antes de vaciar la base de desarrollo**, te pide confirmación expresa.
3. **Antes de vaciar la de producción (T331)**, otra confirmación, distinta de
   la anterior.

---

## Plantilla general

Para el primer mensaje de la V6:

```
Buenas. Vas a ser mi desarrollador para la versión 6 de una aplicación de
control de gastos que ya tiene la V5 terminada. La V6 añade un periodo
personalizable y un tablón de detalle a «Análisis», exporta a Excel y prepara
el despliegue: toca la API, el contrato, packages/shared, la web, el
Dockerfile de la API y las composiciones. No toca el esquema.

Lee AGENTS.md entero, luego specs/constitution.md y la sección de
specs/006-gastos-V6/tasks.md correspondiente a las tareas de abajo.

Ojo: spec.md, research.md y plan.md de la V6 solo recogen lo que cambia
respecto a la V5 y anteriores. El contrato vigente es el de
specs/006-gastos-V6/, completo. El data-model.md vigente es el de
specs/005-gastos-V5/.

Vamos a trabajar las tareas por rangos.

Para cada una, en este orden:
1. Dime qué vas a hacer, en una frase.
2. Lee los requisitos que la tarea referencia (spec.md de la V6 y, si no
   están, los de la V5, la V4, la V3 y la V2) y, según toque, el contrato de la
   V6, el data-model.md de la V5 o el apartado de DESIGN.md.
3. Impleméntala. Solo eso: nada que no esté en el requisito.
4. Comprueba su criterio de terminación (la línea que empieza por ✓) y
   dime si se cumple o no.
5. Haz el commit con el identificador delante.

No pases a la siguiente tarea hasta cerrar la anterior.

Si algo no está especificado, PÁRATE y dímelo. No lo decidas por tu cuenta.

Cuando hayas leído la documentación indicada y entendido cómo debes trabajar,
avísame para que te dé el OK y empecemos.
```

Para cada sesión siguiente, si no hay un prompt específico abajo:

```
Lee AGENTS.md entero, luego specs/constitution.md y la sección de
specs/006-gastos-V6/tasks.md correspondiente a las tareas de abajo.

Trabajamos las tareas [RANGO].

Para cada una, en este orden:
1. Dime qué vas a hacer, en una frase.
2. Lee los requisitos que la tarea referencia y, según toque, el contrato de
   la V6, el data-model.md de la V5 o el apartado de DESIGN.md.
3. Impleméntala. Solo eso.
4. Comprueba su criterio de terminación y dime si se cumple o no.
5. Haz el commit con el identificador delante.

No pases a la siguiente tarea hasta cerrar la anterior.

Si algo no está especificado, PÁRATE y dímelo. No lo decidas por tu cuenta.

Cuando termines cada tarea y hagas su commit, explícame qué has hecho y por
qué. Es solo informativo: déjame el mensaje y sigue con la siguiente tarea.
```

---

## Sesión 1 · Fase 34, base (T312–T315)

```
Lee AGENTS.md, specs/constitution.md, la Fase 34 de specs/006-gastos-V6/tasks.md,
los apartados 1, 2.1, 2.2 y 7 de specs/006-gastos-V6/plan.md, las decisiones
D-49 y D-50 de specs/006-gastos-V6/research.md, y las rutas nuevas y los
esquemas FechaMasAntigua, LineaDesglose y DesglosePorCategoria de
specs/006-gastos-V6/contracts/openapi.yaml.

Tareas T312 a T315.

Cosas críticas en esta fase:
- Los tipos de packages/shared, con los nombres y formas del contrato de la
  V6; importes y porcentajes como cadena.
- write-excel-file 4.1.4, versión EXACTA, con pnpm --filter api add -E.
  Ninguna otra dependencia, tampoco para leer Excel en las pruebas: la
  utilidad leer-xlsx.ts usa node:zlib.
- T313: celdaImporte es la ÚNICA función de la API que convierte un importe a
  número. Las fechas del Excel, como número de serie calculado con año, mes y
  día enteros, SIN Date. Los casos esperados de las fechas, escritos a mano.
  Una descripción que empieza por = se queda como texto.
- T314: una sola formatearImporte, sin number, para el resumen y el análisis.
- T315: la ruta nueva, antes de :codPublico en el controlador.

Para y avísame al hacer el commit de T313: es un punto de control y el revisor
tiene que verla antes de seguir.

Una tarea cada vez, con su commit.

Cuando termines cada tarea y hagas su commit, explícame qué has hecho y por
qué. Es solo informativo: déjame el mensaje y sigue con la siguiente tarea.
```

**Al terminar, comprueba tú:**
- Que `apps/api/package.json` tiene `write-excel-file` sin `^`
- Que no ha aparecido ninguna migración en `apps/api/prisma/migrations/`
- Que los indicadores del mes y del año dan lo mismo que antes

---

## Sesión 2 · Fase 35, API de desglose y exportación (T316–T319)

```
Lee AGENTS.md, specs/constitution.md, la Fase 35 de specs/006-gastos-V6/tasks.md,
las rutas /analisis/desglose, /analisis/desglose/exportacion y
/movimientos/exportacion del contrato de la V6, los apartados 3 y 7 de
specs/006-gastos-V6/plan.md, las decisiones D-50 y D-51 de su research.md, y
RF-223 a RF-230, RF-232 y RN-032 de su spec.md.

Tareas T316 a T319.

Antes de T317, corrige el menor M-01 de menores-V6.md (leer-xlsx.ts y las
celdas vacías), como dice la sesión 2 de flujo-desarrollo/versiones/V6/sesiones.md.

Cosas críticas en esta fase:
- T316: GROUPING SETS sobre los niveles de v_categoria_plana. Importes, lo
  directo, porcentajes y orden en SQL. El servicio SOLO anida: no suma ni
  resta. CE-016 compara en SQL o con Decimal, nunca con number.
- T317: la exportación REUTILIZA los fragmentos de filtro, búsqueda y orden de
  lista.repository.ts. No copies la consulta. Las pruebas de la lista tienen
  que pasar sin cambios.
- El signo de los gastos, en SQL o sobre la cadena; el número, solo en
  celdaImporte.
- Sin filas, 204. Cabeceras Content-Disposition y Cache-Control: private,
  no-store.
- CE-017 se comprueba leyendo el fichero generado, no los datos de antes.
- T319: las cuatro rutas nuevas con dos personas.

Para y avísame al hacer el commit de T316: es un punto de control.

Una tarea cada vez, con su commit.
```

**Al terminar, comprueba tú:**
- Descarga a mano un Excel de la lista (con la sesión iniciada, desde el
  navegador o con una petición) y ábrelo: fechas como fechas, importes
  sumables, gastos en negativo
- Que la suite de la API pasa

---

## Sesión 3 · Fase 36, periodo y teclado en la web (T320–T323)

```
Lee AGENTS.md, specs/constitution.md, la Fase 36 de specs/006-gastos-V6/tasks.md,
DESIGN.md §8.6, §8.11, §8.25, §11.4 y §13, los apartados 2.3, 2.5, 4.1 y 4.4 de
specs/006-gastos-V6/plan.md, la decisión D-52 de su research.md, y RF-189,
RF-219 a RF-222, RF-231, RN-026 y RN-031 de su spec.md.

Tareas T320 a T323.

Antes de T320, llena la cuenta de revisión con los datos que pide
flujo-desarrollo/versiones/V6/sesiones.md (sesión 3) y vuelve a guardar su
sesión. No escribas sus credenciales en ningún fichero. Avísame al terminar.

Cosas críticas en esta fase:
- T320: funciones puras con el día del dispositivo, sin toISOString() ni UTC.
  Los bordes de RN-031 probados: 12 meses justos y 13, 31 días justos y 32.
- Los gráficos cambian SOLO al pulsar «Aplicar». Cerrar el panel descarta.
- El periodo no se guarda en ningún sitio, salvo en la dirección del tablón.
- T323: los grupos de los formularios pasan a app-chip, con el mismo aspecto y
  los mismos data-testid.
- Textos de DESIGN.md §11.4, sin improvisar. Comprueba a 360, 1024 y 1280 px.

Para y avísame al hacer el commit de T320: es un punto de control.

Una tarea cada vez, con su commit.
```

**Al terminar, comprueba tú:**
- Elegir varios periodos en las tres temporalidades, en móvil y en escritorio
- Que no te deja pasar de 12 meses ni ir antes de tu primer movimiento
- Las flechas en «Repetir» y en el formulario de un recurrente

---

## Sesión 4 · Fase 37, tablón y exportación en la web (T324–T327)

```
Lee AGENTS.md, specs/constitution.md, la Fase 37 de specs/006-gastos-V6/tasks.md,
DESIGN.md §8.5, §8.6, §8.9, §8.26, §8.27, §11.4 y §13, los apartados 2.3, 2.4,
2.5, 4.2 y 4.3 de specs/006-gastos-V6/plan.md, las decisiones D-50 y D-52 de su
research.md, y RF-223 a RF-229, RF-232 y RN-032 de su spec.md.

Tareas T324 a T327.

Cosas críticas en esta fase:
- La descarga pasa por HttpClient, para que el interceptor de sesión funcione.
- El tablón es una ruta hija (analisis/detalle). Al recargar conserva tipo y
  periodo, también en el gráfico de debajo.
- El tablón NO calcula nada: importes, porcentajes y «Sin categoría» salen de
  la API. Sin colores de grupo.
- La ventana de exportar no muestra el filtro de fechas y no lo cambia.
- Textos de DESIGN.md §11.4. Comprueba a 360, 1024 y 1280 px.

Una tarea cada vez, con su commit.
```

**Al terminar, comprueba tú:**
- Abrir el tablón, desplegar un grupo y recargar la página
- Exportar desde el tablón y desde la lista con un filtro activo, y abrir los
  dos ficheros
- Un periodo sin movimientos: aviso y nada descargado

---

## Sesión 5 · Fase 38, preparación del despliegue (T328–T331)

```
Lee AGENTS.md, specs/constitution.md, la Fase 38 de specs/006-gastos-V6/tasks.md,
el apartado 5 de specs/006-gastos-V6/plan.md y las decisiones D-53, D-54 y
D-55 de su research.md.

Tareas T328 a T331.

Cosas críticas en esta fase:
- T328: la base de desarrollo tiene que conservar sus datos. Compara docker
  compose config antes y después.
- T329: la etapa final de la API NO cambia. El migrador ejecuta migrate deploy
  y db seed, nunca reset. CE-018 sobre una base vacía LOCAL, nueva, no sobre
  la de desarrollo.
- T330 y T331 tocan Neon. Antes de nada, PÁRATE: te daré yo las cadenas de
  conexión en la terminal. No las escribas en ningún fichero, tampoco en el
  .env ni en la constancia.
- Antes de vaciar cada base, enséñame lo que tiene (solo lectura) y PÁRATE a
  esperar mi confirmación. Una para desarrollo y otra para producción.
- Producción: solo consultas de solo lectura para comprobarla. No arranques la
  aplicación contra ella.

Para y avísame al hacer el commit de T329: es un punto de control.

Una tarea cada vez, con su commit.
```

**Al terminar, comprueba tú:**
- Que tus datos de desarrollo local siguen ahí después de T328
- Que en las constancias de T330 y T331 no aparece ninguna cadena de conexión
- Que `git diff` no muestra el `.env`
- En la consola de Neon, que producción no tiene personas usuarias

---

## Sesión 6 · Fase 39, cierre (T332–T337)

```
Lee AGENTS.md, specs/constitution.md, la Fase 39 de specs/006-gastos-V6/tasks.md
y los apartados 7 y 8 de specs/006-gastos-V6/plan.md.

Tareas T332 a T337.

Cosas críticas en esta fase:
- T333 se mide en navegador real, con una descarga real de cada fichero
  abierta en una hoja de cálculo; anota el método.
- T334: la auditoría descarta solo las reglas de DESIGN.md §10.5.
- T335: composición completa con --build.
- T336 rehace plan.md §8 con evidencias reales contra la constitución 1.4.0,
  con los diez principios.
- T337: el inventario pasa a la carpeta de la V7 con git mv, en un commit
  propio.

Una tarea cada vez, con su commit.
```

**Al terminar, comprueba tú:**
- Los dos ficheros Excel, abiertos por ti
- Que el inventario está en `specs/007-…/` y dice lo que tiene que decir

---

## Sesión 7 · Hallazgos menores

Solo después de que la sesión 6 haya quedado aprobada. Recorre el registro
`specs/006-gastos-V6/revisiones-v6/menores-V6.md`, que el script habrá ido
rellenando durante toda la V6.

```
Lee AGENTS.md y specs/006-gastos-V6/revisiones-v6/menores-V6.md.

Recorre las filas en estado Pendiente, de una en una. Para cada una, lee el
hallazgo completo en el informe de su columna Informe y:
- si sigue aplicando, corrígelo en un commit propio con el identificador de la
  tarea afectada y la nota (revisión menores), y cambia su Estado a
  «Corregido · <hash corto>»;
- si otra corrección ya lo resolvió, no toques código y cambia su Estado a
  «No aplica · <motivo>»;
- si no estás de acuerdo con el hallazgo, párate y dímelo.

Después ejecuta lint y pruebas, y lanza
node flujo-desarrollo/revisar.mjs verificacion menores, con un máximo de dos
rondas de corrección.
```

**Al terminar, comprueba tú:**
- que en el registro no queda ninguna fila «Pendiente»;
- que los «No aplica» tienen un motivo que te convence.

Si el registro es largo, se parte en bloques por zonas, como en la V5.

---

# Situaciones

## Arreglar hallazgos de revisión

Al constructor, pegando el informe:

```
El revisor ha encontrado esto:

[PEGAR EL INFORME]

Corrige los hallazgos de uno en uno, el más grave primero. Un commit por
hallazgo, con el identificador de la tarea afectada y nota de revisión:

  T317: la exportación reutiliza el filtro de búsqueda de la lista (revisión F35)

Si no estás de acuerdo con alguno, dilo antes de tocar nada en lugar de
arreglarlo a medias.
```

## Algo no está especificado

Si el constructor se para y pregunta, la decisión es tuya. Si cambia el alcance
o el diseño:

1. Decide tú qué quieres
2. Actualiza `specs/006-gastos-V6/spec.md` y, según toque, `DESIGN.md` o el
   contrato de la V6, **antes** de que escriba el código
3. Dile que continúe

Es el Principio VIII.

## El agente propone una migración o `prisma migrate reset`

```
No lo hagas. La V6 no tiene migraciones, y el reset solo se usa en T330 y
T331, contra Neon y con mi confirmación. Dime qué tarea te ha llevado a pensar
que hace falta y por qué, y lo vemos antes de tocar nada.
```

## El agente quiere instalar otra dependencia o subir una versión

```
Para. La única dependencia nueva de la V6 es write-excel-file 4.1.4, con
versión exacta (plan.md §1). Las pruebas leen el Excel con node:zlib.
Explícame qué problema resuelve la que propones y lo decido yo.
```

## El agente convierte o suma importes donde no debe

```
Para. En la API, la única conversión de un importe a número es celdaImporte,
al escribir la celda. El desglose, lo directo y los porcentajes salen de SQL
(D-51), y el tablón no calcula nada. Rehazlo así.
```

## El agente escribe una cadena de conexión de Neon en un fichero

```
Para y quítala antes de hacer commit. Las cadenas de Neon solo van en
variables de la terminal (D-54). Si ya hay un commit con ella, dímelo: hay que
cambiar la contraseña en Neon.
```

## El agente usa el contrato de la V5

```
El contrato vigente es el de specs/006-gastos-V6/, completo. El de la V5 es
histórico. El data-model.md vigente sí es el de la V5.
```

## Retomar una sesión interrumpida

```
Lee AGENTS.md y la fase correspondiente de specs/006-gastos-V6/tasks.md.

Mira git log para ver qué tareas están hechas. Dime en cuál nos quedamos y
sigue desde la siguiente.
```

## Si notas que el agente se ha perdido

Los síntomas:
- usa `Date` o `toISOString()` con las fechas del Excel o de los periodos;
- copia la consulta de la lista en lugar de reutilizarla;
- calcula el «Sin categoría» o un porcentaje en el cliente;
- pone colores de grupo en el tablón;
- guarda el periodo en `localStorage`;
- inventa textos que no están en `DESIGN.md`;
- deja de comprobar los criterios.

```
Párate. Vuelve a leer AGENTS.md, CONVENTIONS.md y el apartado 15 de DESIGN.md
antes de seguir.
```

Si persiste, cierra la sesión y abre otra limpia desde la tarea en curso.

---

# Lo que no delegues

Cosas que conviene que compruebes tú, aunque el agente diga que están:

1. **Que no hay migraciones nuevas** ni cambios en `schema.prisma`.
2. **Que `.env` no está en ningún commit** y que no contiene cadenas de Neon
   nuevas.
3. **Las dependencias:** solo `write-excel-file` 4.1.4, con versión exacta.
4. **Los criterios de terminación de las cuatro tareas de control** (T313,
   T316, T320 y T329).
5. **Que las pruebas pasan de verdad.** Ejecútalas tú:
   `pnpm --filter api test` y `pnpm --filter web test`.
6. **Los ficheros Excel, abiertos por ti** en una hoja de cálculo.
7. **Las dos confirmaciones de Neon (T330 y T331)**, después de ver qué
   contiene cada base.
8. **La aplicación a 360, 1024 y 1280 px**, con teclado: el periodo, el tablón
   y exportar.
9. **La composición completa en `localhost:8080`** con `--build`, al menos una
   vez al final.
