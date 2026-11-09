# AGENTS.md

Instrucciones para cualquier agente de IA que trabaje en este repositorio.
**Léelas enteras antes de escribir o modificar una sola línea de código.**

---

## El proyecto en un párrafo

Aplicación web de control de gastos e ingresos personales, de uso principalmente
móvil. Monorepo con tres paquetes: una API en NestJS, un frontend en Angular y
un paquete de tipos compartidos. PostgreSQL alojado en Neon. El proyecto se ha
planificado siguiendo *spec-driven development*.

**Se está construyendo la V3.** Su documentación está en `specs/003-gastos-V3/`
y **es vinculante**, no orientativa. La V3 es pequeña: correcciones y mejoras
detectadas por los usuarios de prueba, sin cambios de base de datos ni de
contrato.

**Los documentos de la V3 solo recogen lo que cambia** (DP-70). Cada uno declara
como base el de la V2, en `specs/002-gastos-V2/`:

- **Lo que la V3 no menciona sigue vigente tal como está en la V2**, y es
  igual de vinculante.
- **Donde la V3 dice algo, manda sobre la V2.** Un requisito modificado está
  entero en la V3.
- `data-model.md`, `contracts/openapi.yaml` y los catálogos JSON no tienen
  versión V3: los vigentes son los de la V2.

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
| Estilos | **Tailwind CSS**, mobile-first | — |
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
| Una biblioteca de iconos | SVG en una constante del frontend (D-17, D-23) |
| Paginación por desplazamiento | Cursor sobre tres criterios (D-20, que sustituye a D-14) |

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

«V3» es `specs/003-gastos-V3/` y «V2» es `specs/002-gastos-V2/`.

| Documento | Dónde | Cuándo lo necesitas |
|---|---|---|
| `specs/constitution.md` | Común | **Siempre.** 9 principios no negociables, comunes a todas las versiones |
| `tasks.md` | V3 | Al empezar. Dice qué hacer, en qué orden y cuándo está hecho |
| `spec.md` | V3, sobre la V2 | Antes de implementar cualquier comportamiento. El qué y el porqué. Primero la V3; para lo que no cambia, la V2 |
| `plan.md` | V3, sobre la V2 | Para saber dónde va cada cosa y con qué tecnología |
| `research.md` | V2 (D-01 a D-28) y V3 (D-29 a D-36) | Cuando te preguntes "¿por qué está hecho así?". Antes de proponer cambiarlo |
| `decisiones-previas.md` | V3 (DP-52 a DP-71) y V2 (DP-01 a DP-51) | Cuando un requisito remita a una decisión `DP-NN` y necesites su detalle |
| `data-model.md` | V2 | Para cualquier cosa que toque la base de datos. La V3 no la cambia |
| `contracts/openapi.yaml` | V2 | Para cualquier endpoint. Es el contrato, no una sugerencia. La V3 no lo cambia |
| `categorias_gastos.json`, `categorias_ingresos.json` | V2 | Fuente del catálogo del sistema. Solo para la migración que lo carga |
| `specs/001-gastos-v1/diagrams/Diagrama de flujo tokens.md` | V1 | Para cualquier cosa relacionada con la sesión. Sin cambios en la V2 ni en la V3 |
| `CONVENTIONS.md` | Raíz | Nombres, estructura y estilo de código |
| `DESIGN.md` | Raíz | Valores de diseño. Vinculante para el frontend. **Los cambios de la V3 están en su §13**, incluidos los textos exactos de la interfaz; los de la V2, en su §12; los iconos, en su §10 |
| `REVIEW.md` | Raíz | **No es para ti**, salvo la lista de tu fase, que repasas en la autocomprobación (`construir-sesion` §4). El resto son las instrucciones del agente que revisa |

**Antes de proponer un cambio técnico, busca la decisión en `research.md`.** Las
36 decisiones están ahí con su alternativa descartada y su motivo: D-01 a D-28
en el de la V2 y D-29 a D-36 en el de la V3. D-14 y D-17 están sustituidas por
D-20 y D-23. Proponer la alternativa que ya se descartó, sin argumento nuevo, es
ruido.

---

## Líneas rojas

Estas cosas **nunca** se hacen. No son preferencias de estilo.

### Seguridad y datos

| Prohibido | En su lugar |
|---|---|
| Aceptar un identificador de usuario del cliente | Siempre el `sub` del token verificado |
| Guardar tokens en `localStorage` o `sessionStorage` | Cookies `HttpOnly`, que el frontend nunca lee |
| Usar `number` o `float` para un importe | `Decimal` en el backend, cadena en el API |
| Sumar o restar importes en el frontend, también para el balance | Totales y balance calculados en SQL (D-24); el signo se añade sobre la cadena |
| Devolver `403` ante un recurso ajeno | `404`, indistinguible de uno inexistente |
| Exponer `id_movimiento` en una URL o una respuesta | `codPublico`, UUID v4 (D-21) |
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
| Ejecutar `prisma migrate reset` sin preguntar | **Pregunta siempre antes.** Borra todos los datos. La V3 no prevé ninguno |
| Crear una migración en la V3 | La V3 no cambia el esquema (S-08). Si una tarea parece necesitarla, para y señálalo |
| Tocar la rama de desarrollo de Neon | La V3 se desarrolla en local y no se despliega (DP-53); el reset de Neon queda para la primera versión que se despliegue |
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
disparador de jerarquía, la carga del catálogo y su verificación.
`data-model.md` §11.2 dice qué lleva cada migración.

**Antes de cada migración se actualiza `schema.prisma`** en lo que sea
expresable. Si no, Prisma propone después una migración que deshace lo escrito a
mano.

---

## Cómo trabajar

### Al empezar una sesión

Antes de escribir código, lee en este orden:

1. Este fichero, entero.
2. `specs/constitution.md`. Son nueve principios: cabe.
3. La tarea concreta en `specs/003-gastos-V3/tasks.md`, con su criterio de
   terminación.
4. Los requisitos que esa tarea referencia: primero en el `spec.md` de la V3 y,
   si no están ahí, en el de la V2.
5. El documento específico que toque: contrato si es un endpoint, modelo de datos
   si toca la base de datos, `DESIGN.md` si es una pantalla, el diagrama de
   flujo de tokens si toca la sesión.

**No leas todos los documentos enteros cada vez.** El mapa de arriba está para
que vayas a lo que necesitas.

### Una tarea cada vez

`tasks.md` de la V3 tiene 34 tareas, de **T192 a T225**, con sus dependencias. La
numeración continúa la de la V1 (T001–T109) y la V2 (T110–T191), y las fases
también: la V3 va de la 15 a la 19. Trabaja en la que se te indique, no en la
siguiente que te parezca lógica.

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

Dentro de cada documento, la V3 manda sobre la V2 en lo que cambia.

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
cuadra. Lo mismo vale para el balance y para su signo.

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
tipo de movimiento, nunca el importe (`DESIGN.md` §12.2).

**Confundir el nombre de un nivel con el nivel.** Desde la V3, la interfaz llama
a los niveles 1, 2 y 3 **Grupo**, **Categoría** y **Subcategoría** (RN-023). Es
solo presentación: el código, el API, la base de datos y la documentación
técnica siguen hablando de «categoría» y de «nivel N». No renombres `nivel1` a
`grupo` en el código ni en `packages/shared`. Los nombres salen de la constante
del frontend (D-36), y los textos exactos de cada sitio están en `DESIGN.md`
§13.1: no los improvises.

**Leer solo la V3.** Los documentos de la V3 son de cambios. Si un requisito,
una decisión o una regla no aparece en ellos, no es que no exista: búscalo en la
V2 antes de suponer nada.

---

## Hay un revisor independiente

Otro agente revisa este código en los cinco cierres de fase de la V3 y en cuatro
tareas de control: **T196, T201, T204 y T212**. **No escribe código: solo
reporta hallazgos.**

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
- [ ] Los tipos compartidos están en `packages/shared`, no duplicados
- [ ] `pnpm lint` pasa
- [ ] Las pruebas existentes siguen pasando
- [ ] He dicho con claridad qué he hecho, qué no y qué he supuesto
