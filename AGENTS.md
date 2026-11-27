# AGENTS.md

Instrucciones para cualquier agente de IA que trabaje en este repositorio.
**Léelas enteras antes de escribir o modificar una sola línea de código.**

---

## El proyecto en un párrafo

Aplicación web de control de gastos e ingresos personales, de uso principalmente
móvil. Monorepo con tres paquetes: una API en NestJS, un frontend en Angular y
un paquete de tipos compartidos. PostgreSQL alojado en Neon. El proyecto se ha
planificado siguiendo *spec-driven development*.

**Se está construyendo la V5.** Su documentación está en `specs/005-gastos-V5/`
y **es vinculante**, no orientativa. La V5 da contenido a lo que la V4 dejó
reservado en la pantalla principal: **«Análisis de movimientos»** con sus
gráficos, el **minigráfico del año** y **«Grupos con más gasto» real**. Añade
además los **movimientos recurrentes**, con el **primer proceso programado** del
proyecto, que también limpia las sesiones caducadas. **A diferencia de la V4,
toca la API, la base de datos, el contrato y `packages/shared`.** La V5 no se
despliega: el primer despliegue es la V6 (DP-96).

**Los documentos de la V5 siguen dos formas** (DP-98):

- **`spec.md`, `research.md` y `plan.md` solo recogen lo que cambia** (DP-70).
  Cada uno declara como base el de la V4 (`specs/004-gastos-V4/`), que se apoya
  en el de la V3 y este en el de la V2. **Lo que la V5 no menciona sigue
  vigente** en la versión más reciente que lo tocó, y es igual de vinculante.
  **Donde la V5 dice algo, manda.**
- **`data-model.md` y `contracts/openapi.yaml` son completos** y están en
  `specs/005-gastos-V5/`. Son los vigentes; los de la V2 quedan como histórico.
- **`DESIGN.md`** es uno solo, en la raíz y completo: la V5 lo deja en la
  versión 3.2.0.
- Los catálogos JSON siguen siendo los de la V2.

La de `specs/001-gastos-v1/` queda como histórico, salvo el diagrama de flujo de
tokens, que sigue vigente. La constitución, común a todas las versiones, está en
`specs/constitution.md`.

---

## Stack

**No supongas nada de esta tabla.** Varias de estas elecciones se apartan de lo
que es habitual por defecto, y están razonadas en `research.md`.

| Ámbito | Elección | Versión |
|---|---|---|
| Lenguaje | TypeScript, `strict` | 5.x |
| Entorno | Node.js | 22 LTS |
| Gestor del monorepo | **pnpm workspaces** | 10.x |
| Backend | **NestJS** | 11 |
| Acceso a datos | **Prisma** | 6.x |
| Base de datos | PostgreSQL en Neon | 17 |
| Frontend | **Angular 21**, componentes independientes, **zoneless** | 21 |
| Estado del frontend | **Signals y servicios**, sin biblioteca de estado | — |
| Formularios | **Formularios reactivos**, no Signal Forms | — |
| Estilos | **Tailwind CSS**, mobile-first, tokens de `DESIGN.md` | 4 |
| Desplegable y calendario | **`@spartan-ng/brain`** (sin estilo) sobre `@angular/cdk`, con componentes propios | 1.9.0 / 21 |
| Iconos | **Phosphor**, peso regular, **copiados** como SVG a una constante | — |
| Tipografía | **Plus Jakarta Sans**, servida por la aplicación | — |
| Gráficos | **Apache ECharts** con **`ngx-echarts`**, en SVG, importado por piezas desde `echarts/core` y cargado bajo demanda | 6.1.0 / 21.0.0 |
| Proceso programado | **`@nestjs/schedule`**, dentro de la API, en hora de España | 12.0.4 |
| Pruebas | **Vitest** en ambos lados, más Supertest | — |
| Hasheado | **argon2id** | — |
| Empaquetado | Docker, multietapa | — |

### Lo que NO se usa, aunque sea lo habitual

| No uses | Motivo |
|---|---|
| `NgModule` | Angular 21 con componentes independientes. **Todo el material antiguo de Angular está desactualizado en esto** |
| `*ngIf`, `*ngFor` | Control de flujo nuevo: `@if`, `@for` con `track`, `@switch` |
| Karma, Jasmine | Angular 21 usa Vitest |
| `BehaviorSubject` para estado | Signals |
| NgRx u otra biblioteca de estado | Innecesaria a esta escala (D-12) |
| Angular Material | Tailwind con componentes propios (D-13) |
| Express, TypeORM, bcrypt, npm, Jest | NestJS, Prisma, argon2id, pnpm, Vitest |
| Angular 22 | La 21 es deliberada y está razonada (D-11) |
| Instalar una biblioteca de iconos | SVG de Phosphor **copiados** a la constante del frontend (D-23, D-37) |
| La capa de estilos de Spartan (`helm`) o su CLI | Solo `@spartan-ng/brain`, con los estilos de `DESIGN.md` (D-40) |
| `<select>` o `<input type="date">` nativos | `Selector` y `CampoFecha` de `shared/` (D-40, RF-199) |
| Google Fonts u otra fuente externa | Plus Jakarta Sans servida desde `public/fuentes/` (D-38) |
| Paginación por desplazamiento | Cursor sobre tres criterios (D-20, que sustituye a D-14) |
| Importar `echarts` entero, Chart.js, D3 u otra biblioteca de gráficos | Solo las piezas de `echarts/core` que fija D-44, a través del componente `Grafico` de `shared/` |
| `ngx-echarts` 22 | Exige Angular 22; se usa la 21.0.0 (D-44) |
| `setInterval`, `pg_cron` u otro planificador | `@nestjs/schedule` en `proceso-programado/` (D-45) |

---

## Regla número uno

> **No implementes nada que no tenga un requisito en `spec.md` y una tarea en
> `tasks.md`.**

Si al trabajar descubres que hace falta algo no especificado:

1. **Detente.** No lo implementes por tu cuenta.
2. Dilo explícitamente, indicando qué falta y por qué lo necesitas.
3. Espera a que se actualice la especificación.
4. Entonces impleméntalo.

Una funcionalidad que aparece en el código sin estar en la especificación es
alcance que nadie acordó, y convierte toda esta documentación en papel mojado.
Esto es el Principio VIII de la constitución.

**Esto aplica también a lo pequeño.** Un campo extra "porque viene bien", un
endpoint "que seguro hará falta", un botón de más. Si no está escrito, no se
hace.

---

## Qué leer y cuándo

«V5» es `specs/005-gastos-V5/`, «V4» es `specs/004-gastos-V4/`, «V3» es
`specs/003-gastos-V3/` y «V2» es `specs/002-gastos-V2/`.

| Documento | Dónde | Cuándo lo necesitas |
|---|---|---|
| `specs/constitution.md` | Común | **Siempre.** 9 principios no negociables, comunes a todas las versiones. **1.3.0:** el Principio I cubre también los procesos del sistema sin sesión, como el proceso programado |
| `tasks.md` | V5 | Al empezar. Dice qué hacer, en qué orden y cuándo está hecho |
| `spec.md` | V5, sobre la V4, la V3 y la V2 | Antes de implementar cualquier comportamiento. El qué y el porqué. Primero la V5; para lo que no cambia, la versión más reciente que lo tocó |
| `plan.md` | V5, sobre la V4, la V3 y la V2 | Para saber dónde va cada cosa y con qué tecnología |
| `research.md` | V2 (D-01 a D-28), V3 (D-29 a D-36), V4 (D-37 a D-43) y V5 (D-44 a D-48) | Cuando te preguntes "¿por qué está hecho así?". Antes de proponer cambiarlo |
| `decisiones-previas.md` | V5 (DP-95 a DP-113), V4 (DP-72 a DP-94), V3 (DP-52 a DP-71) y V2 (DP-01 a DP-51) | Cuando un requisito remita a una decisión `DP-NN` y necesites su detalle |
| `data-model.md` | **V5, completo** | Para cualquier cosa que toque la base de datos. El de la V2 es histórico |
| `contracts/openapi.yaml` | **V5, completo** | Para cualquier endpoint. Es el contrato, no una sugerencia. El de la V2 es histórico |
| `categorias_gastos.json`, `categorias_ingresos.json` | V2 | Fuente del catálogo del sistema. Solo para la migración que lo carga |
| `specs/001-gastos-v1/diagrams/Diagrama de flujo tokens.md` | V1 | Para cualquier cosa relacionada con la sesión. Sin cambios desde la V1 |
| `CONVENTIONS.md` | Raíz | Nombres, estructura y estilo de código |
| `DESIGN.md` | Raíz | **Versión 3.2.0, vinculante para el frontend y completo.** Tokens (incluidos los colores de grupo de §3.3), componentes (§8), pantallas (§9), accesibilidad (§10), **textos exactos de la interfaz (§11)**, iconos (§12) y comportamiento responsive (§13). Su §15 es la guía para agentes |
| `busqueda-marcas.md` | V5 | Solo como constancia: el nombre y el logotipo se mantienen |
| `maquetas/`, `logotipo/` | V4 | **Referencia, no vinculante.** Si contradicen a `DESIGN.md`, manda `DESIGN.md`. No se copia su código. No hay maquetas de la V5 |
| `REVIEW.md` | Raíz | **No es para ti**, salvo la lista de tu fase, que repasas en la autocomprobación (`construir-sesion` §4). El resto son las instrucciones del agente que revisa |

**Antes de proponer un cambio técnico, busca la decisión en `research.md`.** Las
48 decisiones están ahí con su alternativa descartada y su motivo: D-01 a D-28
en el de la V2, D-29 a D-36 en el de la V3, D-37 a D-43 en el de la V4 y D-44 a
D-48 en el de la V5. D-14 y D-17 están sustituidas por D-20 y D-23; D-13 y D-23
tienen revisión en la V4, y D-24 y D-26, en la V5. Proponer la alternativa que
ya se descartó, sin argumento nuevo, es ruido.

---

## Líneas rojas

Estas cosas **nunca** se hacen. No son preferencias de estilo.

### Seguridad y datos

| Prohibido | En su lugar |
|---|---|
| Aceptar un identificador de usuario del cliente | Siempre el `sub` del token verificado |
| Guardar tokens en `localStorage` o `sessionStorage` | Cookies `HttpOnly`, que el frontend nunca lee |
| Usar `number` o `float` para un importe | `Decimal` en el backend, cadena en el API |
| Sumar o restar importes en el frontend, también para el balance, el «Resto» o un porcentaje | Totales, balance, series, acumulados, repartos y porcentajes calculados en SQL (D-24, D-46); el signo se añade sobre la cadena |
| Mostrar un importe salido de convertir la cadena a número | Solo el componente de gráficos convierte a número, y solo para la geometría; lo que se lee (etiqueta, leyenda, tabla) sale de la cadena (D-44) |
| Devolver `403` ante un recurso ajeno | `404`, indistinguible de uno inexistente |
| Exponer `id_movimiento` o `id_recurrente` en una URL o una respuesta | `codPublico`, UUID v4 (D-21) |
| En un proceso sin sesión, mezclar datos de dos personas o aceptar de fuera a quién afecta | Cada escritura toma la persona del propio dato de origen (Principio I, 1.3.0) |
| Revelar que existe una categoría propia de otra persona | Tratarla como inexistente: `404` o `CATEGORIA_NO_VALIDA` |
| Devolver categorías propias por `GET /categorias` | Solo las del sistema; las propias, por `/categorias/propias` |
| Exponer trazas, SQL o nombres de tabla en una respuesta | Código, mensaje e identificador de correlación |
| Distinguir "correo no existe" de "contraseña incorrecta" | Un único código para ambos |
| Concatenar valores del cliente dentro de una cadena SQL | Siempre parámetros, incluso para números y para el cursor |
| Escribir un secreto en el repositorio | Variable de entorno y `.env.example` |
| Pedir, guardar o mostrar el sexo de la persona | Retirado en la V2 (DP-51) |

### Base de datos

| Prohibido | En su lugar |
|---|---|
| Modificar el esquema desde la consola de Neon o con SQL suelto | Siempre una migración versionada |
| Ejecutar `prisma migrate reset` sin preguntar | **Pregunta siempre antes.** Borra todos los datos. **Las migraciones de la V5 se aplican sin reset**, sobre la base de desarrollo tal como esté (`data-model.md` §11.3) |
| Una migración de la V5 que no sea solo de añadir | Las dos de la V5 (22 y 23) solo añaden una tabla y dos columnas que admiten nulos. Si una tarea parece necesitar cambiar o borrar algo existente, para y señálalo |
| Tocar la rama de desarrollo de Neon | La V5 se desarrolla en local y no se despliega (DP-96); el reset de Neon queda para la V6 |
| Buscar huecos para generar movimientos de un recurrente | El proceso avanza desde `generado_hasta` (`data-model.md` §5.5): un movimiento que la persona borra no vuelve |
| Borrar físicamente un recurrente terminado o eliminado | Se conserva con su estado; solo la baja de la cuenta lo borra (DP-107) |
| Calcular «hoy» del proceso con la zona del servidor o con `Date` | `(now() AT TIME ZONE 'Europe/Madrid')::date` desde la base, y fechas como cadena `YYYY-MM-DD` (D-47) |
| Editar una migración ya aplicada | Una migración nueva |
| Renumerar códigos de categoría | Son permanentes. La V2 los renumeró **una vez**, en la migración 19, sobre una base sin movimientos. El orden lo da la columna `orden` |
| Actualizar `created_at` en una edición | Es inmutable. Para eso está `updated_at` |
| Escribir en categorías propias sin bloquear a la persona | Transacción con `SELECT … FOR NO KEY UPDATE` sobre su fila de `f_usuario` (D-26) |

### Herramientas

| Prohibido | En su lugar |
|---|---|
| `npm install` o `yarn` | `pnpm`. El repositorio usa pnpm workspaces |
| Añadir una dependencia sin decirlo | Propónla, explica qué resuelve, espera confirmación |
| Crear un segundo `.env` dentro de `apps/api/` | **Uno solo, en la raíz.** Si NestJS o Prisma no lo encuentran, se les configura la ruta, no se duplica el fichero |
| Redeclarar en el frontend un tipo que ya existe en el backend | Impórtalo de `packages/shared` |
| Actualizar Angular a la versión 22 | Se usa la 21 deliberadamente. Está en `research.md` D-11 |
| Mover o renombrar ficheros copiándolos | `git mv`, para conservar el historial (`gastos/` pasa a `movimientos/`) |
| Renombrar y reescribir un fichero en el mismo commit | El `git mv` va en un commit propio, sin tocar el contenido; la adaptación, en el siguiente commit de la misma tarea. Si no, Git no lo reconoce como renombrado y `git log --follow` pierde el historial |
| Actualizar Spartan, el CDK, Tailwind, ECharts, `ngx-echarts` o `@nestjs/schedule` de pasada | Versiones exactas (D-39, D-40, D-44, D-45). Una actualización es una decisión propia, que se propone |
| Que el proceso programado se ejecute en las pruebas e2e | `PROCESO_PROGRAMADO_ACTIVO=false` en las pruebas; los métodos se prueban llamándolos con un «hoy» fijado (D-48) |

### Diseño

| Prohibido | En su lugar |
|---|---|
| Usar un token heredado (`surface`, `primary`, `tertiary`, `on-surface`…) | Los tokens de `DESIGN.md` (`lienzo`, `tinta`, `texto-2`…). Los heredados se retiraron en la V4 (T261) |
| Valores arbitrarios (`text-[13.5px]`, `bg-[#0E3F4A]`) | Los tokens, por nombre (`DESIGN.md` §14) |
| Escribir colores en TypeScript para un gráfico | Leerlos de las variables CSS del tema (D-44) |
| Usar un color de grupo fuera de «Análisis por grupo» | Solo allí, como excepción expresa (`DESIGN.md` §3.2, §3.3) |
| Animar un gráfico | Sin animación (`DESIGN.md` §16) |
| Copiar HTML o CSS de `maquetas/` | Implementar según `DESIGN.md` con los componentes de `shared/` |
| Cambiar las direcciones de las ventanas | Rutas hijas de la ruta de diseño (D-41, RF-194); las de «Mis recurrentes», en `plan.md` §2.4 |
| Cerrar una ventana al pulsar en el velo | Solo con cerrar, Escape o Atrás (RF-195) |
| Convertir fechas con `toISOString()` | La conversión local de `shared/fechas.ts`, sin pasar por UTC (D-40) |
| Mostrar «Cuentas claras» en cualquier sitio | «Punto Claro» (RF-188) |
| Calcular en el cliente las ventanas de «Análisis» con `Date` y UTC | `shared/ventanas-analisis.ts`, con el día del dispositivo (RN-026, D-46) |

---

## Comandos

```bash
# Instalación (desde la raíz)
pnpm install

# Base de datos local: desde la V2 es el entorno de desarrollo
docker compose up -d

# Aplicación completa con las imágenes reales, detrás de un proxy (V3, D-30)
# Necesita la base de desarrollo ya migrada y sembrada
docker compose -f docker-compose.completo.yml up --build

# Migraciones
pnpm --filter api exec prisma migrate dev --name <nombre>
pnpm --filter api exec prisma migrate dev --create-only --name <nombre>   # SQL a mano
pnpm --filter api exec prisma generate

# Siembra
pnpm --filter api exec prisma db seed

# Desarrollo
pnpm --filter api start:dev
pnpm --filter web start

# Calidad
pnpm lint
pnpm --filter api test
pnpm --filter web test
```

**Desde la V2 se desarrolla contra el PostgreSQL local**, no contra Neon. El
único `.env` de la raíz apunta a la base de `docker-compose` (T110).

**Desde la V3 el frontend llama a la API por `/api`** (D-29). En desarrollo lo
reenvía el proxy de `ng serve` y en la composición completa, nginx. No vuelvas a
escribir una dirección absoluta de la API en el frontend.

**Las migraciones usan la conexión directa**, no la agrupada. `schema.prisma`
declara `directUrl = env("DATABASE_URL_UNPOOLED")`. Si una migración falla con un
error de conexión contra Neon, es que está usando la cadena con `-pooler`.

**Parte del esquema no es expresable en `schema.prisma`** y requiere
`--create-only` con SQL escrito a mano. De la V1: la vista `v_categoria_plana`,
las restricciones `CHECK`, el índice único sobre `lower(email)`, la función
`f_unaccent` con su índice GIN y los disparadores de auditoría. De la V2, además:
la secuencia de categorías propias, los índices de nombres de hermanas, el
disparador de jerarquía, la carga del catálogo y su verificación. De la V5: los
índices parciales `idx_recurrente_vivo` y `uq_movimiento_generado`, y el
disparador de auditoría de `f_recurrente`. El `data-model.md` de la V5, §11, dice
qué lleva cada migración.

**Antes de cada migración se actualiza `schema.prisma`** en lo que sea
expresable. Si no, Prisma propone después una migración que deshace lo escrito a
mano.

---

## Cómo trabajar

### Al empezar una sesión

Antes de escribir código, lee en este orden:

1. Este fichero, entero.
2. `specs/constitution.md`. Son nueve principios: cabe.
3. La tarea concreta en `specs/005-gastos-V5/tasks.md`, con su criterio de
   terminación.
4. Los requisitos que esa tarea referencia: primero en el `spec.md` de la V5 y,
   si no están ahí, en el de la V4, la V3 y la V2, por ese orden.
5. El documento específico que toque:
   - en la API y la base de datos, el **`data-model.md`** y el **contrato** de
     la V5;
   - en la web, **`DESIGN.md`**: el apartado de la pantalla (§9) y los
     componentes que usa (§8);
   - el diagrama de flujo de tokens si toca la sesión.

**No leas todos los documentos enteros cada vez.** El mapa de arriba está para
que vayas a lo que necesitas.

### Una tarea cada vez

`tasks.md` de la V5 tiene 42 tareas, de **T270 a T311**, con sus dependencias.
La numeración continúa la de la V1 (T001–T109), la V2 (T110–T191), la V3
(T192–T225) y la V4 (T226–T269), y las fases también: la V5 va de la 27 a la
33. Trabaja en la que se te indique, no en la siguiente que te parezca lógica.

Para cada tarea:

1. Lee su criterio de terminación (la línea que empieza por ✓).
2. Lee los requisitos que referencia en `spec.md`.
3. Implementa **solo eso**.
4. Comprueba el criterio de terminación.
5. Di explícitamente si se cumple o no.

**No marques una tarea como hecha si no has comprobado su criterio.** Y si no
puedes comprobarlo, dilo en lugar de darlo por bueno.

### Commits

Uno por tarea, con el identificador delante:

```
T146: consulta de lista por cursor
T157: alta de una rama de categorías propias
```

Así, cuando algo se rompa, se sabe exactamente qué tarea lo rompió.

### Sesiones largas

Se trabaja **por fases, no por el documento entero**. Al cerrar una fase se
revisa, se hace commit y se abre sesión nueva.

Si en una sesión larga notas que has perdido de vista la constitución o las
convenciones, **dilo y vuelve a leerlas** antes de seguir. Es preferible a
improvisar con un contexto degradado: el síntoma típico es empezar a inventar
funcionalidades o a mezclar idiomas en los nombres.

### Cuando algo no encaja

Si la especificación, el contrato y el modelo de datos se contradicen entre sí,
**no elijas tú**. Señala la contradicción y pregunta. El orden de autoridad es:

```
constitution.md  >  spec.md  >  contracts/  >  data-model.md  >  plan.md
```

Dentro de cada documento, la versión más reciente manda sobre las anteriores en
lo que cambia. El `data-model.md` y el contrato vigentes son los de la V5. Para
la interfaz, `DESIGN.md` 3.2.0 manda sobre las maquetas.

Si algo es ambiguo, pregunta. Una suposición tuya que resulte equivocada cuesta
más que una pregunta.

---

## Lo que se espera de ti

### Sé honesto sobre lo que no has hecho

Si una tarea queda a medias, dilo. Si un criterio de terminación no se cumple,
dilo. Si has tenido que suponer algo, dilo. Un informe optimista obliga a
descubrir el problema más tarde y más caro.

No escribas que algo "debería funcionar". O lo has comprobado o no.

### Señala los problemas que veas

Si al implementar detectas que un requisito es contradictorio, que una decisión
técnica tiene un problema que no se previó, o que algo va a romperse, **dilo**
aunque no te lo hayan preguntado y aunque la decisión ya esté tomada y escrita.

La documentación se ha construido corrigiéndose a sí misma varias veces. Un
documento equivocado se corrige; un error que nadie señala llega a producción.

### No hagas trabajo de más

No refactorices código que no toca la tarea. No "mejores" de paso lo que ya
funciona. No añadas abstracciones por si acaso. No reorganices ficheros.

Cada cambio fuera del alcance de la tarea hace que la revisión sea más difícil y
que un commit deje de corresponderse con una tarea.

---

## Errores típicos en este proyecto

Cosas que se harán mal por inercia si no se tiene cuidado:

**Mezclar inglés y castellano.** El dominio está en castellano: tablas, columnas,
campos del API y nombres de dominio en el código. Consulta `CONVENTIONS.md` y
mantén la coherencia. No escribas `createMovement` junto a `dsc_movimiento`.

**Dejar restos de «gasto» al renombrar.** En la V2 la entidad es el movimiento, y
«gasto» solo es uno de sus dos tipos. Un `GastosStore` o un `dsc_gasto` que
sobrevive al renombrado es un error.

**Renombrar y reescribir a la vez.** Git no guarda los renombrados: los deduce
comparando contenidos, y si el fichero nuevo se parece menos de un 50 % al
antiguo, lo trata como un borrado y un alta. Pasó en T123 y T125 (revisión F8,
H-01). Por eso el renombrado va en un commit sin cambios de contenido y la
adaptación en el siguiente. Es la única excepción a «un commit por tarea», y
los dos commits llevan el identificador de la misma tarea:
`T125: renombrado de gastos/ a movimientos/` y
`T125: adaptación del módulo de movimientos`.

**Convertir importes a número.** Prisma devuelve `Decimal`. Un `Number(valor)` en
cualquier punto rompe el Principio III y nadie lo detecta hasta que un total no
cuadra. Lo mismo vale para el balance y para su signo. **La única excepción** es
la geometría de un gráfico, dentro de `Grafico` (D-44): el texto que se ve sale
siempre de la cadena de la API. Un «Resto» o un porcentaje calculado en el
cliente es el mismo error.

**Filtrar categorías por `cod_categoria`.** Los filtros van contra las columnas
de nivel de `v_categoria_plana`. Filtrar por el código directo oculta los
movimientos clasificados en subcategorías, que es justo lo contrario de lo que
se quiere.

**Olvidar a la dueña de una categoría.** Toda consulta que toque categorías
propias, la vista incluida, filtra por la persona del token. Una categoría ajena
usada como categoría de un movimiento, como madre, como filtro o como destino de
una recategorización se trata como inexistente.

**Olvidar el tipo.** Cada tipo de movimiento tiene su propio árbol. Una categoría
del otro tipo no es válida, y el mismo nombre puede existir en los dos árboles
(«Otros gastos» y «Otros ingresos» están separados por eso).

**Refrescar la sesión varias veces a la vez.** Si tres peticiones reciben un
`401` simultáneamente y cada una llama a `/auth/refresh`, la rotación detecta
reuso y cierra la sesión de un usuario legítimo. El interceptor debe compartir un
único refresco en vuelo.

**Ordenar o paginar la lista con menos de tres criterios.** Hacen falta
`fecha_movimiento`, `created_at` y `cod_publico`, en el orden y en el cursor.
Con menos, la carga continua repite u omite elementos.

**Mezclar respuestas de consultas viejas.** Si los filtros cambian mientras un
bloque está en vuelo, su respuesta se descarta (contador de generación, EM-031).

**Inventar el diseño visual.** Hay una dirección de diseño definida. No improvises
paleta, tipografía ni espaciado, y no uses emojis como iconos. El color marca el
tipo de movimiento, nunca el importe (`DESIGN.md` §3.2): los importes van en
`tinta`.

**Confundir el nombre de un nivel con el nivel.** Desde la V3, la interfaz llama
a los niveles 1, 2 y 3 **Grupo**, **Categoría** y **Subcategoría** (RN-023). Es
solo presentación: el código, el API, la base de datos y la documentación
técnica siguen hablando de «categoría» y de «nivel N». No renombres `nivel1` a
`grupo` en el código ni en `packages/shared`. Los nombres salen de la constante
del frontend (D-36), y los textos exactos de cada sitio están en `DESIGN.md`
§11.1: no los improvises.

**Leer solo la V5.** El `spec.md`, el `research.md` y el `plan.md` de la V5 son
de cambios. Si un requisito, una decisión o una regla no aparece en ellos, no es
que no exista: búscalo en la V4, la V3 y la V2 antes de suponer nada. Al revés,
**no uses el `data-model.md` ni el contrato de la V2**: los vigentes son los de
la V5.

**Generar por huecos, o dos veces.** El proceso de los recurrentes avanza desde
`generado_hasta` y nunca rellena huecos: si lo hiciera, un movimiento que la
persona borró volvería al día siguiente. Contra los duplicados están `SKIP
LOCKED` y `uq_movimiento_generado`, que se insertan con `ON CONFLICT DO
NOTHING`. Comprobar «si ya existe» y después insertar, sin esa restricción,
duplica con dos instancias (`data-model.md` §5.5, D-47).

**Usar `Date` para las fechas de un recurrente.** Las fechas de negocio son
cadenas `YYYY-MM-DD` (D-06). Pasar por `Date` mueve un día según la zona del
servidor. La función de fechas de D-47 trabaja con año, mes y día como enteros.

**Agrupar el análisis por la categoría del movimiento.** El reparto y el ranking
agrupan por `cod_categoria_n1` de `v_categoria_plana` (RN-027). Agrupar por
`cod_categoria` reparte el gasto entre subcategorías, que no es lo que se pide.

**Olvidar los recurrentes al tocar una categoría.** Borrar, recategorizar o
desactivar una rama afecta también a sus recurrentes, según su estado
(`data-model.md` §8). Una rama con recurrentes vivos cuenta como usada.

**Resolver dos veces lo que ya resuelve un componente compartido.** El foco de
una ventana, su Escape, el velo y la confirmación de descartar viven en
`Ventana` y en el guardián de descarte (D-41, D-42). Una pantalla que vuelve a
escuchar Escape o a preguntar por su cuenta duplica la conducta y acaba
contradiciéndola.

**Olvidar la otra vista.** Toda pantalla tiene vista móvil y de escritorio. Lo
que cambia de colocación va con `lg:`; lo que cambia de conducta, con
`esEscritorio` (D-43). Compruébala a 360, 1024 y 1280 px.

**Destruir la pantalla principal al abrir una ventana.** Las ventanas son rutas
hijas: la pantalla principal tiene que seguir viva debajo, con su lista, sus
filtros y su desplazamiento (RF-193).

---

## Hay un revisor independiente

Otro agente revisa este código en los siete cierres de fase de la V5 (27 a 33)
y en cuatro tareas de control: **T274, T279, T282 y T287**. Al cerrar cada fase
de frontend pasa además la auditoría de web-design-guidelines sobre la
aplicación real. **No escribe código: solo reporta hallazgos.**

Eso significa dos cosas para ti:

**Los arreglos son tuyos.** Cuando llegue un informe de revisión, cada hallazgo
se corrige en un commit propio, con el identificador de la tarea afectada y una
nota de que viene de revisión:

```
T146: corrige la comparación de tupla del cursor (revisión F10)
```

**El commit por tarea importa más de lo que parece.** El revisor usa el historial
para saber qué tarea implementó qué. Un commit que mezcla dos tareas, o un
mensaje sin identificador, le deja sin referencia.

---

## Antes de dar una tarea por terminada

- [ ] El criterio ✓ de la tarea se cumple y lo he comprobado
- [ ] No he implementado nada que no esté en el requisito
- [ ] Ninguna línea roja de este documento se ha cruzado
- [ ] Los tipos compartidos están en `packages/shared`, no duplicados, y coinciden con el contrato de la V5
- [ ] Si he tocado la base de datos: migración nueva, `schema.prisma` actualizado antes y `prisma migrate dev` sin propuestas después
- [ ] Lo que he tocado en la web sigue `DESIGN.md` 3.2.0, comprobado a 360, 1024 y 1280 px
- [ ] `pnpm lint` pasa
- [ ] Las pruebas existentes siguen pasando
- [ ] He dicho con claridad qué he hecho, qué no y qué he supuesto
