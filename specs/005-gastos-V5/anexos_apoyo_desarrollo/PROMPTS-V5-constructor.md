# Prompts de trabajo V5 · Constructor

> **Anexo de apoyo al desarrollo · no vinculante.** Es una guía visual para
> que la persona responsable vea, sesión a sesión, qué se va a hacer durante el
> desarrollo de la V5. No da instrucciones a ningún agente y no prevalece sobre
> nada: lo que hace el constructor lo deciden las skills de `.agents/skills/` y
> cómo funciona el flujo lo explica `flujo-desarrollo/README.md`. Si este
> fichero no coincide con ellos, mandan ellos. **Se puede borrar sin problema al
> cerrar la V5.**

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
| Revisor | Claude Code | `REVIEW.md` | No · ver `PROMPTS-V5-revisor.md` |

**Qué cambia respecto a la V4:**

- **La V5 vuelve a tocar la API, la base de datos, el contrato y
  `packages/shared`**, además de la web. Ya no es «solo frontend».
- **Dos migraciones nuevas, la 22 y la 23, que se aplican sin reset.** Si el
  agente propone `prisma migrate reset`, algo va mal.
- **`data-model.md` y `contracts/openapi.yaml` son completos y están en
  `specs/005-gastos-V5/`.** Los de la V2 ya no valen. `spec.md`, `research.md`
  y `plan.md` siguen siendo de cambios, sobre la V4, la V3 y la V2.
- Las tareas van de **T270 a T311** y las fases de la **27 a la 33**.
- **Dependencias nuevas, ya aprobadas**: `@nestjs/schedule` 12.0.4, `echarts`
  6.1.0 y `ngx-echarts` 21.0.0, con versión exacta (`plan.md` §1). Cualquier
  otra, se para y se propone.
- **El primer proceso programado del proyecto**, que trabaja sin sesión. La
  constitución pasa a la 1.3.0 para cubrirlo (Principio I).
- **Una sola excepción a «no convertir importes a número»**: la geometría de
  los gráficos, dentro de `Grafico`. Todo lo que se lee sale de la cadena de la
  API.

---

## Reparto en sesiones

Una sesión por fase, con contexto limpio.

| Sesión | Tareas | Qué queda hecho | Parada de revisión |
|---|---|---|---|
| 1 | T270–T274 | Fase 27: migraciones, tipos compartidos, `@nestjs/schedule` y la función de fechas | **Al cerrar T274** · cierre de fase 27 |
| 2 | T275–T280 | Fase 28: recurrentes en la API, «Repetir», categorías con recurrentes y generación diaria | **Al cerrar T279** · cierre de fase 28 |
| 3 | T281–T285 | Fase 29: análisis en la API, limpieza de sesiones y proceso programado | **Al cerrar T282** · cierre de fase 29 |
| 4 | T286–T292 | Fase 30: ECharts y los componentes nuevos de `shared/` | **Al cerrar T287** · cierre de fase 30 |
| 5 | T293–T297 | Fase 31: «Análisis», minigráfico y ranking real en la pantalla principal | Cierre de fase 31 |
| 6 | T298–T303 | Fase 32: «Mis recurrentes», «Repetir» en el alta y los generados a la vista | Cierre de fase 32 |
| 7 | T304–T311 | Fase 33: aceptación, navegador real, **revisión de la paleta contigo**, auditoría, constitución e inventario | Cierre de fase 33 |
| 8 | Registro de menores | Los hallazgos menores de toda la V5, corregidos | Verificación de menores |

**Una parada de revisión significa que el constructor se detiene** al hacer el
commit de esa tarea, se abre la revisión de punto de control y no se sigue hasta
corregir lo que salga.

**Una parada tuya en la sesión 7:** T307 es la revisión de la paleta de grupos
con datos, y la decides tú sobre la aplicación. El constructor prepara los
datos y se para.

---

## Plantilla general

Para el primer mensaje de la V5:

```
Buenas. Vas a ser mi desarrollador para la versión 5 de una aplicación de
control de gastos que ya tiene la V4 terminada. La V5 añade gráficos, un
ranking real y movimientos recurrentes con un proceso programado: toca la
API, la base de datos, el contrato, packages/shared y la web.

Lee AGENTS.md entero, luego specs/constitution.md y la sección de
specs/005-gastos-V5/tasks.md correspondiente a las tareas de abajo.

Ojo: spec.md, research.md y plan.md de la V5 solo recogen lo que cambia
respecto a la V4, la V3 y la V2. En cambio, data-model.md y
contracts/openapi.yaml de specs/005-gastos-V5/ son COMPLETOS y son los
vigentes: no uses los de la V2.

Vamos a trabajar las tareas por rangos.

Para cada una, en este orden:
1. Dime qué vas a hacer, en una frase.
2. Lee los requisitos que la tarea referencia (spec.md de la V5 y, si no
   están, los de la V4, la V3 y la V2) y, según toque, el data-model.md y el
   contrato de la V5 o el apartado de DESIGN.md.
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
specs/005-gastos-V5/tasks.md correspondiente a las tareas de abajo.

Trabajamos las tareas [RANGO].

Para cada una, en este orden:
1. Dime qué vas a hacer, en una frase.
2. Lee los requisitos que la tarea referencia y, según toque, el data-model.md
   y el contrato de la V5 o el apartado de DESIGN.md.
3. Impleméntala. Solo eso.
4. Comprueba su criterio de terminación y dime si se cumple o no.
5. Haz el commit con el identificador delante.

No pases a la siguiente tarea hasta cerrar la anterior.

Si algo no está especificado, PÁRATE y dímelo. No lo decidas por tu cuenta.

Cuando termines cada tarea y hagas su commit, explícame qué has hecho y por
qué. Es solo informativo: déjame el mensaje y sigue con la siguiente tarea.
```

---

## Sesión 1 · Fase 27, datos y base (T270–T274)

```
Lee AGENTS.md, specs/constitution.md, la Fase 27 de specs/005-gastos-V5/tasks.md,
los apartados 5.2, 5.5, 10 y 11.3 de specs/005-gastos-V5/data-model.md, el 2.1
de specs/005-gastos-V5/plan.md y las decisiones D-45, D-47 y D-48 de
specs/005-gastos-V5/research.md.

Tareas T270 a T274.

Cosas críticas en esta fase:
- Las migraciones 22 y 23 SOLO añaden. Se aplican con prisma migrate dev sobre
  la base de desarrollo tal como está, SIN reset. Si algo te pide reset, para
  y avísame.
- Antes de cada migración, actualiza schema.prisma. Los índices parciales
  (idx_recurrente_vivo, uq_movimiento_generado) van a mano con --create-only.
  Después, prisma migrate dev no tiene que proponer nada.
- Los tipos de packages/shared, con los nombres y formas del contrato de la
  V5; importes y porcentajes como cadena.
- @nestjs/schedule 12.0.4, versión EXACTA, con pnpm --filter api add -E.
- PROCESO_PROGRAMADO_ACTIVO a false en las pruebas e2e.
- T274: la función de fechas SIN Date ni zona horaria, solo con año, mes y día
  como enteros. Los casos esperados, escritos a mano en la prueba.

Para y avísame al hacer el commit de T274: es un punto de control y el revisor
tiene que verla antes de seguir.

Una tarea cada vez, con su commit.

Cuando termines cada tarea y hagas su commit, explícame qué has hecho y por
qué. Es solo informativo: déjame el mensaje y sigue con la siguiente tarea.
```

**Al terminar, comprueba tú:**
- Que tus movimientos de prueba siguen ahí después de las migraciones
- Que `pnpm --filter api exec prisma migrate status` dice que están todas aplicadas
- Que `apps/api/package.json` tiene `@nestjs/schedule` sin `^`

---

## Sesión 2 · Fase 28, API de recurrentes (T275–T280)

```
Lee AGENTS.md, specs/constitution.md, la Fase 28 de specs/005-gastos-V5/tasks.md,
las rutas de /recurrentes y el alta de /movimientos de
specs/005-gastos-V5/contracts/openapi.yaml, los apartados 5.5 y 8 de
specs/005-gastos-V5/data-model.md, el 3.1 y 3.4 de specs/005-gastos-V5/plan.md,
D-47 de specs/005-gastos-V5/research.md, y RF-166 a RF-169, RF-207 a RF-218,
RN-028 a RN-030 de specs/005-gastos-V5/spec.md.

Tareas T275 a T280.

Cosas críticas en esta fase:
- El límite de 50 se cuenta con la fila de la persona bloqueada
  (FOR NO KEY UPDATE, D-26). Prueba con dos altas simultáneas.
- «Repetir» crea movimiento y recurrente en la misma transacción; si se pasa
  del límite, no queda nada.
- Los recurrentes terminados y eliminados NO se borran: se marcan.
- T279: el proceso avanza desde generado_hasta y NUNCA busca huecos. SKIP
  LOCKED y ON CONFLICT DO NOTHING. Las pruebas de dos ejecuciones simultáneas
  y de dos personas son obligatorias.
- «Hoy» del proceso sale de la base en hora de España, no de Date.
- Las categorías: los cuatro casos de data-model.md §8 con recurrentes.

Para y avísame al hacer el commit de T279: es un punto de control.

Una tarea cada vez, con su commit.
```

**Al terminar, comprueba tú:**
- Con una petición a mano, que no puedes crear el recurrente 51
- Que un recurrente de otra cuenta responde `404`

---

## Sesión 3 · Fase 29, análisis y proceso (T281–T285)

```
Lee AGENTS.md, specs/constitution.md, la Fase 29 de specs/005-gastos-V5/tasks.md,
las rutas de /analisis de specs/005-gastos-V5/contracts/openapi.yaml, el
apartado 5.4 de specs/005-gastos-V5/data-model.md, el 3.2 y 3.3 de
specs/005-gastos-V5/plan.md y D-45, D-46 y D-48 de
specs/005-gastos-V5/research.md.

Tareas T281 a T285.

Cosas críticas en esta fase:
- SQL parametrizado; la unidad de date_trunc sale de una lista cerrada, nunca
  del texto del cliente.
- El balance devuelve TODOS los periodos, también a cero (generate_series).
- T282: agrupa por cod_categoria_n1 de v_categoria_plana, nunca por la
  categoría del movimiento. «Resto» y porcentajes en SQL.
- T283 compara cadenas o Decimal, nunca number.
- La limpieza de sesiones no toca familias vivas ni sus tokens usados.
- El proceso no se ejecuta en las pruebas e2e.

Para y avísame al hacer el commit de T282: es un punto de control.

Una tarea cada vez, con su commit.
```

**Al terminar, comprueba tú:**
- Que la API arranca y registra la ejecución del proceso al arrancar
- Que la suite de la API pasa y no tarda mucho más que antes

---

## Sesión 4 · Fase 30, base del frontend (T286–T292)

```
Lee AGENTS.md, specs/constitution.md, la Fase 30 de specs/005-gastos-V5/tasks.md,
los apartados 3.3, 8.6, 8.22 y 8.23 de DESIGN.md, el 2.3 y 4.1 de
specs/005-gastos-V5/plan.md y D-44 de specs/005-gastos-V5/research.md.

Tareas T286 a T292.

Cosas críticas en esta fase:
- echarts 6.1.0 y ngx-echarts 21.0.0, versión EXACTA. NO ngx-echarts 22.
- Solo piezas de echarts/core; NUNCA import de echarts entero.
- ECharts fuera del paquete inicial: anota los tamaños de ng build en T286.
- Grafico lee los colores de las variables CSS del tema; ningún color escrito
  en TypeScript. Sin animación.
- La conversión de cadena a número SOLO para la geometría. La etiqueta, la
  leyenda y la tabla usan la cadena de la API.
- ventanas-analisis sin toISOString().

Para y avísame al hacer el commit de T287: es un punto de control.

Una tarea cada vez, con su commit.
```

**Al terminar, comprueba tú:**
- Que `ng build` no avisa del presupuesto
- Que `apps/web/package.json` tiene las dos versiones sin `^`

---

## Sesión 5 · Fase 31, pantalla principal (T293–T297)

```
Lee AGENTS.md, specs/constitution.md, la Fase 31 de specs/005-gastos-V5/tasks.md,
los apartados 8.2, 8.3, 8.6, 8.22, 11.3 y 13 de DESIGN.md, el 2.5 y 4.2 de
specs/005-gastos-V5/plan.md, y RF-033, RF-189, RF-192 y RF-201 a RF-206 de
specs/005-gastos-V5/spec.md.

Tareas T293 a T297.

Cosas críticas en esta fase:
- Al entrar: «Balance de movimientos», Mensual y Gastos. Cambiar de gráfico
  NO reinicia la temporalidad ni el tipo. Nada en la dirección.
- Colores de grupo SOLO en el gráfico circular.
- El minigráfico y el ranking, solo en escritorio. El minigráfico no se
  anuncia ni recibe el foco.
- Quita la constante estática del ranking de la V4.
- Comprueba cada tarea a 360, 1024 y 1280 px, con teclado en los gráficos.

Una tarea cada vez, con su commit.
```

**Al terminar, comprueba tú:**
- «Análisis» en las tres temporalidades y los dos gráficos, en móvil y en escritorio
- Que el ranking y el minigráfico reflejan tus movimientos
- Que con las flechas del teclado recorres los periodos

---

## Sesión 6 · Fase 32, recurrentes en la web (T298–T303)

```
Lee AGENTS.md, specs/constitution.md, la Fase 32 de specs/005-gastos-V5/tasks.md,
los apartados 8.1, 8.5, 8.24, 9.2, 9.3, 9.7, 11.1 y 11.3 de DESIGN.md, el 2.4,
2.5 y 4.3 de specs/005-gastos-V5/plan.md, y RF-035, RF-166 a RF-168 y RF-207 a
RF-217 de specs/005-gastos-V5/spec.md.

Tareas T298 a T303.

Cosas críticas en esta fase:
- Las rutas de «Mis recurrentes», dentro de la ruta de diseño, con el guardián
  de descarte en el alta y la edición.
- «Repetir» solo en el alta; encenderlo cuenta como cambio sin guardar.
- Reanudar con la categoría desactivada: un solo PATCH con la categoría nueva
  y enPausa false.
- Textos de DESIGN.md §11.1 y §11.3, sin improvisar.

Una tarea cada vez, con su commit.
```

**Al terminar, comprueba tú:**
- Crear, editar, pausar, reanudar y eliminar un recurrente
- Un alta con «Repetir» y que el movimiento lleva el icono
- Eliminar una categoría propia que use un recurrente

---

## Sesión 7 · Fase 33, cierre (T304–T311)

```
Lee AGENTS.md, specs/constitution.md, la Fase 33 de specs/005-gastos-V5/tasks.md
y los apartados 7 y 8 de specs/005-gastos-V5/plan.md.

Tareas T304 a T311.

Cosas críticas en esta fase:
- T305 se mide en navegador real; anota el método.
- T307 la decide la persona responsable: prepara datos que llenen los 14
  grupos de gasto y los 9 de ingreso, y PÁRATE para que revise la paleta.
- T308: la auditoría descarta solo las reglas de DESIGN.md §10.5.
- T309: composición completa con --build y el proceso activo.
- T311: el inventario pasa a la carpeta de la V6.

Una tarea cada vez, con su commit.
```

**Al terminar, comprueba tú:**
- **La paleta de grupos, en T307**: es decisión tuya
- Que la composición completa genera el recurrente del día al reiniciar la API
- Que el inventario está en `specs/006-…/` y dice lo que tiene que decir

---

## Sesión 8 · Hallazgos menores

Solo después de que la sesión 7 haya quedado aprobada. Recorre el registro
`specs/005-gastos-V5/revisiones-v5/menores-V5.md`, que el script ha ido
rellenando durante toda la V5.

```
Lee AGENTS.md y specs/005-gastos-V5/revisiones-v5/menores-V5.md.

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

Si el registro es largo, se parte en bloques por zonas, como en la V4.

---

# Situaciones

## Arreglar hallazgos de revisión

Al constructor, pegando el informe:

```
El revisor ha encontrado esto:

[PEGAR EL INFORME]

Corrige los hallazgos de uno en uno, el más grave primero. Un commit por
hallazgo, con el identificador de la tarea afectada y nota de revisión:

  T279: no regenera un movimiento borrado a mano (revisión F28)

Si no estás de acuerdo con alguno, dilo antes de tocar nada en lugar de
arreglarlo a medias.
```

## Algo no está especificado

Si el constructor se para y pregunta, la decisión es tuya. Si cambia el alcance
o el diseño:

1. Decide tú qué quieres
2. Actualiza `specs/005-gastos-V5/spec.md` y, según toque, `DESIGN.md`, el
   `data-model.md` o el contrato de la V5, **antes** de que escriba el código
3. Dile que continúe

Es el Principio VIII.

## El agente propone `prisma migrate reset` o una migración que no solo añade

```
No lo hagas. Las migraciones de la V5 solo añaden y se aplican sin reset.
Dime qué tarea te ha llevado a pensar que hace falta y por qué, y lo vemos
antes de tocar nada.
```

## El agente quiere instalar otra dependencia o subir una versión

```
Para. Las dependencias de la V5 están fijadas en plan.md §1, con versión exacta.
Explícame qué problema resuelve la que propones y lo decido yo.
```

## El agente suma o convierte importes en el cliente

```
Para. Los totales, el «Resto», los porcentajes y los acumulados salen de la
API (D-46). Solo Grafico convierte a número, y solo para dibujar (D-44).
Rehazlo para que el texto salga de la cadena de la API.
```

## El agente usa los documentos de la V2 para la base de datos o el contrato

```
El data-model.md y el contrato vigentes son los de specs/005-gastos-V5/, que
son completos. Los de la V2 son histórico. Vuelve a mirarlo en los de la V5.
```

## Retomar una sesión interrumpida

```
Lee AGENTS.md y la fase correspondiente de specs/005-gastos-V5/tasks.md.

Mira git log para ver qué tareas están hechas. Dime en cuál nos quedamos y
sigue desde la siguiente.
```

## Si notas que el agente se ha perdido

Los síntomas:
- usa `Date` o `toISOString()` con las fechas de los recurrentes;
- rellena huecos al generar;
- agrupa el análisis por la categoría del movimiento;
- calcula un total en el cliente;
- importa `echarts` entero;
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

1. **Que las migraciones no han borrado nada.** Tus movimientos y categorías
   siguen ahí después de la fase 27.
2. **Que `.env` no está en ningún commit** y solo ha ganado, si acaso,
   `PROCESO_PROGRAMADO_ACTIVO`.
3. **Las dependencias:** solo las de `plan.md` §1, con versión exacta.
4. **Los criterios de terminación de las cuatro tareas de control** (T274,
   T279, T282 y T287).
5. **Que las pruebas pasan de verdad.** Ejecútalas tú:
   `pnpm --filter api test` y `pnpm --filter web test`.
6. **Que el proceso programado genera lo que debe**: un recurrente de prueba
   con inicio hoy genera su movimiento, y uno borrado a mano no vuelve.
7. **La paleta de grupos (T307)**, que es decisión tuya.
8. **La aplicación a 360, 1024 y 1280 px**, con teclado: «Análisis», «Mis
   recurrentes» y «Repetir».
9. **La composición completa en `localhost:8080`** con `--build`, al menos una
   vez al final.
