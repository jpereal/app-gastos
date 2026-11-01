# Investigación y decisiones técnicas — App de Control de Gastos, V2

**Feature:** `002-gastos-v2`
**Versión:** 2.0.1
**Fecha:** 2026-11-01
**Estado:** revisado por la responsable del proyecto, listo para implementación
**Documentos de referencia:** `spec.md` v2.0.0, `decisiones-previas.md` (DP-01 a
DP-49) y `research.md` v1.3.0 de la V1

> **Cambios en 2.0.1** — D-26: el bloqueo por persona pasa de `FOR UPDATE` a
> `FOR NO KEY UPDATE`, para no bloquear las altas de movimientos ni los
> refrescos de sesión de la misma persona (punto de control de T154).
>
> **Cambios en 2.0.0** — Documento completo y autónomo para la V2. Sustituye al
> `research.md` de la V1, que queda como histórico. Las decisiones D-01 a D-17
> conservan su identificador: las vigentes se copian, las revisadas llevan un
> apartado **Revisión V2** y las sustituidas remiten a la que las reemplaza. Las
> decisiones nuevas empiezan en D-18.

---

> **Nota sobre este documento.** `plan.md` recoge **qué** se ha decidido. Este
> documento recoge **por qué**, qué alternativas se descartaron y con qué
> argumento.
>
> Su utilidad aparece dentro de seis meses, cuando alguien —incluida la versión
> futura de quien las tomó— se pregunte por qué algo está hecho así. Sin este
> documento, la respuesta suele ser "no me acuerdo" y se acaba rehaciendo una
> decisión que ya estaba bien pensada.
>
> Cada decisión incluye **cuándo conviene revisarla**. Una decisión correcta hoy
> puede dejar de serlo, y el momento de revisarla es un dato tan importante como
> la decisión misma.
>
> **Los nombres de tablas y columnas** que aparecen en las decisiones nuevas son
> orientativos. Los definitivos los fija `data-model.md`, siguiendo
> `CONVENTIONS.md`.

---

## Resumen

| ID | Ámbito | Decisión | Principal descartada | Estado en V2 |
|---|---|---|---|---|
| D-01 | Base de datos | PostgreSQL en Neon | Supabase | Vigente |
| D-02 | Repositorio | Monorepo con pnpm workspaces | Dos repositorios separados | Vigente |
| D-03 | Backend | NestJS | Fastify | Vigente |
| D-04 | Acceso a datos | Prisma + SQL parametrizado | Drizzle, SQL puro | Vigente |
| D-05 | Importes | `NUMERIC(12,2)` | Céntimos en entero | Vigente |
| D-06 | Fechas | Fecha del movimiento en `DATE`; auditoría en `TIMESTAMPTZ` | Formato numérico | Revisada |
| D-07 | Categorías | Tabla autorreferenciada + vista plana | Tres columnas denormalizadas | Revisada |
| D-08 | Moneda | Una por persona, copiada en cada movimiento | Moneda por movimiento libre | Vigente |
| D-09 | Contraseñas | argon2id | bcrypt | Vigente |
| D-10 | Sesión | JWT en cookies `HttpOnly` con rotación | Token en `localStorage` | Vigente |
| D-11 | Frontend | Angular 21 | Angular 22 | Revisada: se mantiene |
| D-12 | Estado | Signals y servicios | NgRx | Vigente |
| D-13 | Estilos | Tailwind CSS | Angular Material | Vigente |
| D-14 | Paginación | Desplazamiento | Cursor | **Sustituida por D-20** |
| D-15 | Baja de cuenta | Borrado total en cascada | Baja lógica | Revisada |
| D-16 | Catálogos | Códigos ISO como clave | Códigos numéricos propios | Vigente |
| D-17 | Iconos | Constante en el frontend, indexada por categoría | Columna `icono` en la categoría | **Sustituida por D-23** |
| D-18 | Movimientos | Gastos e ingresos en una tabla con tipo | Dos tablas; importes con signo | Nueva |
| D-19 | Integridad | Coherencia de tipo entre movimiento y categoría garantizada por el motor | Solo validación en el servicio | Nueva |
| D-20 | Paginación | Cursor sobre los tres criterios de orden | Desplazamiento | Nueva |
| D-21 | Identificador público | UUID versión 4 aleatorio | UUID v7, número ofuscado | Nueva |
| D-22 | Categorías propias | En `d_categoria`, con dueña | Tabla separada | Nueva |
| D-23 | Iconos | Catálogo de iconos en BBDD, dibujo en el frontend | SVG en la base de datos | Nueva |
| D-24 | Indicadores | Totales y balance calculados en la base de datos | Restar en el frontend | Nueva |
| D-25 | Duplicado | Copia hecha por el servidor | Reenviar los datos desde el cliente | Nueva |
| D-26 | Categorías propias | Operaciones de rama en una transacción, serializadas por persona | Pasos sueltos desde el cliente | Nueva |
| D-27 | Migraciones | Incrementales sobre la V1 y un reset puntual | `DELETE` en la migración; nueva línea base | Nueva |
| D-28 | Lista | Agrupación por día en el cliente, con meses abreviados propios | Agrupar en la API; formato del navegador | Nueva |

---

## D-01 · PostgreSQL en Neon

**Contexto.** Se busca una base de datos en la nube con capa gratuita generosa,
SQL estándar y sin fricción de puesta en marcha.

| Opción | Capa gratuita | Valoración |
|---|---|---|
| **Neon** | 0,5 GB por proyecto, ~191 horas de cómputo al mes, hasta 10 proyectos y 10 ramas cada uno | PostgreSQL puro. Suspensión por inactividad con reanudación en segundos |
| Supabase | 500 MB, 2 proyectos activos, 50.000 usuarios de autenticación al mes | Resuelve la autenticación, pero pausa el proyecto tras una semana de inactividad |
| Railway | Crédito mensual limitado | Se agota con uso continuado |
| SQL Server | Sin capa gratuita en la nube equiparable | Descartada de entrada |

**Motivo.**

1. **PostgreSQL sin capas propietarias.** Migrar a cualquier otro proveedor es un
   volcado y una restauración. No hay dependencia más allá de la cadena de
   conexión.
2. **Ramas de base de datos.** Un entorno de desarrollo aislado del de producción
   sin montar infraestructura. Encaja con la estrategia de pruebas de
   integración sobre base real.
3. **Suspensión con reanudación rápida.** Supabase pausa el proyecto tras una
   semana de inactividad y hay que despertarlo manualmente; Neon lo reanuda solo
   en la primera conexión.

**Sobre Supabase.** Su ventaja real es la autenticación resuelta, incluida la
recuperación de contraseña, que sigue fuera de alcance. El motivo de descartarla
es que impone una arquitectura distinta: la tabla de usuarios deja de ser la
fuente de verdad de las credenciales y pasa a ser un perfil que cuelga de
`auth.users`. Eso contradice el planteamiento de que el backend concentra toda la
lógica, y desplaza al proveedor una parte del sistema que conviene entender por
dentro en un proyecto cuyo objetivo incluye aprender cómo funciona.

**Consecuencias.** La autenticación se construye entera (ver D-09 y D-10). La
primera consulta tras un periodo de inactividad tarda unos cientos de
milisegundos más porque despierta la instancia.

**Cuándo revisarla.** Si el consumo se acerca a los límites de la capa gratuita,
o si aparecen requisitos de autenticación federada que hagan rentable delegar.

---

## D-02 · Monorepo con pnpm workspaces

**Contexto.** Frontend y backend son dos aplicaciones distintas que comparten los
tipos que cruzan la frontera HTTP.

| Opción | Valoración |
|---|---|
| **pnpm workspaces** | Paquete compartido sin herramientas adicionales. Almacén común enlazado y `node_modules` estricto |
| npm workspaces | Equivalente en funcionalidad, más lento y con elevación de dependencias |
| Dos repositorios | Los tipos se duplican o se publican como paquete versionado |
| Nx | Potente: caché de compilación, grafo de dependencias. Sobredimensionado para tres paquetes |

**Por qué pnpm y no npm.** Dos razones concretas. La primera es que pnpm guarda
cada versión de cada paquete **una sola vez** en un almacén global y la enlaza
desde cada proyecto, en lugar de copiarla; con tres paquetes que comparten
TypeScript y herramientas, el ahorro en espacio y en tiempo de instalación es
notable. La segunda, y más importante para la calidad del proyecto, es que pnpm
construye un `node_modules` **estricto**: un paquete solo puede importar lo que ha
declarado como dependencia. Con npm, las dependencias se elevan a la raíz y es
posible importar algo que nunca se declaró —una dependencia fantasma—, que
funciona en local y falla al desplegar.

**Motivo.** El argumento decisivo es el paquete compartido. Con dos repositorios,
un cambio incompatible en el backend se descubre en tiempo de ejecución, cuando
el frontend recibe un campo que ya no existe. Con el tipo definido una sola vez,
ese cambio **rompe la compilación** del frontend en el mismo commit.

Es el Principio V de la constitución, y sin monorepo exige publicar un paquete
versionado en un registro, que es más ceremonia de la que este proyecto soporta.

**Consecuencias.** Las dos aplicaciones se versionan juntas. Los `Dockerfile`
construyen desde la raíz del monorepo, no desde la carpeta de cada aplicación, y
activan pnpm mediante Corepack. El fichero de bloqueo es `pnpm-lock.yaml` y los
paquetes se declaran en `pnpm-workspace.yaml`.

El `node_modules` estricto puede hacer fallar alguna herramienta antigua que
dependa de la elevación de dependencias. Es poco frecuente y tiene escape
documentado mediante configuración, pero conviene saber a qué se debe si aparece.

**Cuándo revisarla.** Si los tiempos de compilación se vuelven molestos, Nx se
puede adoptar sobre la estructura existente sin reorganizar nada.

---

## D-03 · NestJS

| Opción | Valoración |
|---|---|
| **NestJS** | Módulos, inyección de dependencias y decoradores. Guards, pipes de validación y generación de OpenAPI incluidos |
| Fastify | Muy rápido y ligero. Todo lo anterior hay que montarlo |
| Express | Ubicuo y sencillo. Sin estructura impuesta |

**Motivo.** El argumento principal no es técnico sino cognitivo: **NestJS usa el
mismo modelo mental que Angular.** Módulos, inyección de dependencias,
decoradores y servicios funcionan igual en ambos lados. En un proyecto llevado
por una sola persona que además está aprendiendo, tener un modelo en lugar de dos
vale más que unos milisegundos de latencia.

El segundo argumento es que trae resueltas exactamente las piezas que la
especificación exige: guards para el aislamiento por usuario (Principio I),
validación por DTO con rechazo de campos no declarados (RF-102, RF-103), filtros
de excepción para la envoltura de errores (RF-131) y limitación de intentos
(RN-002). Con Fastify todo eso es código propio que hay que escribir y mantener.

**Consecuencias.** Más ficheros por funcionalidad y una curva inicial mayor. El
rendimiento de Nest es inferior al de Fastify puro, lo cual es irrelevante a esta
escala. Nest puede además ejecutarse sobre Fastify si algún día importara.

**Cuándo revisarla.** No se prevé. Un cambio de framework de backend implica
reescribir la capa de rutas entera.

---

## D-04 · Prisma para el CRUD, SQL parametrizado para lecturas complejas

| Opción | Valoración |
|---|---|
| **Prisma + SQL** | Tipado y migraciones donde importan; SQL donde el SQL es más claro |
| Solo Prisma | Las agregaciones y la unión contra la vista salen largas y opacas |
| Drizzle | Más cercano al SQL y más ligero. Migraciones y herramientas menos maduras |
| Solo SQL | Sin tipado, sin migraciones generadas, con riesgo de inyección si se descuida |

**Motivo.** Prisma aporta tres cosas que interesan: cliente tipado que convierte
un renombrado de columna en un error de compilación, migraciones versionadas
—Principio VII— y protección contra inyección por construcción.

Pero el constructor de consultas de Prisma está diseñado para el CRUD y se hace
incómodo en cuatro sitios concretos de este proyecto: agregaciones condicionales
del endpoint de indicadores, unión contra `v_categoria_plana` con filtrado por
nivel, `unaccent` para la búsqueda insensible a acentos, y la combinación de seis
filtros opcionales con ordenación por tres criterios.

**Aclaración importante: la seguridad no es el criterio.** Las dos vías
parametrizan. El cliente lo hace solo y `$queryRaw` también, porque usa plantillas
etiquetadas que convierten cada interpolación en un marcador de posición. Lo único
peligroso es `$queryRawUnsafe` con cadenas concatenadas, que no se usa. El
criterio es la **legibilidad**.

**Consecuencias.** Las consultas por SQL devuelven datos sin tipar y hay que
mapearlos a mano a los tipos del paquete compartido. Es el coste de la decisión y
se asume conscientemente. El reparto exacto está en `plan.md` apartado 5.

**Cuándo revisarla.** Si la proporción de SQL a mano crece mucho, Drizzle pasaría
a ser mejor opción por integrar mejor ambos mundos.

---

## D-05 · Importes en `NUMERIC(12,2)`

| Opción | Valoración |
|---|---|
| **`NUMERIC(12,2)`** | Aritmética decimal exacta en el motor. `SUM()` correcto sin conversiones |
| Céntimos en `BIGINT` | Exacto, pero obliga a multiplicar y dividir en cada entrada y salida |
| `FLOAT` / `DOUBLE` | **Descartado.** Error de representación acumulativo |

**Motivo.** La coma flotante queda descartada por el Principio III: 0,1 + 0,2 no
da 0,3, y el producto principal de esta aplicación es una suma de dinero.

Entre las dos opciones exactas, `NUMERIC` gana por seguridad práctica. Guardar
céntimos funciona, pero el sistema pasa a depender de que **todo** punto del
código recuerde el factor 100. El día que se olvide en un sitio, aparece un gasto
de 1.234 € donde había 12,34 €, y el fallo no es detectable por tipos.

**Consecuencias.** Prisma devuelve las columnas decimales como objetos `Decimal`,
no como `number`. Se serializan a cadena en el contrato de API y el frontend las
maneja con aritmética decimal. En ningún tramo del recorrido sostiene un importe
un número de coma flotante.

**Cuándo revisarla.** No se prevé.

---

## D-06 · Formato de las fechas

### Decisión: qué tipo tiene cada campo

| Campo | Tipo | Ejemplo | Quién lo escribe |
|---|---|---|---|
| `f_gasto.fecha_gasto` | `DATE` | `2026-09-24` | La persona usuaria, en el formulario |
| `f_gasto.created_at` | `TIMESTAMPTZ` | `2026-09-24T14:32:08+02:00` | El sistema, en el `INSERT`. **Inmutable** |
| `f_gasto.updated_at` | `TIMESTAMPTZ` | `2026-09-24T14:32:08+02:00` | El sistema, en cada edición |
| `f_usuario.fecha_registro` | `TIMESTAMPTZ` | `2026-09-24T14:32:08+02:00` | El sistema, al dar de alta |
| `f_usuario.fecha_baja` | `TIMESTAMPTZ` | — | El sistema. **Inactivo en V1** (RN-011) |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | `2026-09-24T14:32:08+02:00` | El sistema |
| Campos de `refresh_token` | `TIMESTAMPTZ` | — | El sistema |
| Todas, en el contrato de API | Cadena ISO 8601 | `"2026-09-24"` | — |

**No existe ninguna columna de fecha en formato numérico.** Se valoró conservar
una junto a `fecha_gasto` y se descartó; el razonamiento está al final de este
apartado.

### Dos grupos de campos, dos tratamientos

**1 · Fechas de negocio: `DATE`.** Solo `fecha_gasto` entra aquí. La elige la
persona usuaria y la hora del día es irrelevante: un gasto del 1 de septiembre es
del 1 de septiembre.

Que no lleve zona horaria es deliberado. Si se guardara como instante, un gasto
registrado a las 00:30 en Madrid el 1 de septiembre caería en agosto en tiempo
universal y descuadraría el indicador del mes.

**2 · Marcas de auditoría: `TIMESTAMPTZ`.** Las genera el sistema y el instante
exacto importa. Incluye las fechas de registro y baja, las de creación y
modificación, y todo lo relacionado con los tokens.

`f_gasto.created_at` merece mención aparte porque cumple una función que va más
allá de la auditoría: junto con `fecha_gasto` e `id_gasto`, forma el criterio de
ordenación de la lista (RF-050, D-14). Por eso es **inmutable**: una edición
actualiza `updated_at`, nunca `created_at`. Si se moviera, un gasto cambiaría de
posición en la lista cada vez que se corrige una errata.

### Qué se descartó y por qué

**Guardar `fecha_gasto` como número en lugar de como `DATE`.** Era la propuesta de
partida, heredada de la costumbre del modelado dimensional, donde funciona bien.
En una base transaccional cuesta tres cosas:

- **Aritmética de fechas.** `fecha >= CURRENT_DATE - INTERVAL '30 days'` deja de
  existir. "Los últimos 30 días" pasa a ser un cálculo a mano con meses de
  distinta longitud y años bisiestos.
- **Validación.** `20260231` es un entero perfectamente válido. Un `DATE` rechaza
  el 31 de febrero.
- **`date_trunc` y `EXTRACT`**, que son justo las funciones con las que se
  agrupan los indicadores de mes y año.

Y no se gana nada a cambio: los índices sobre `DATE` y sobre `INT` se comportan
igual a esta escala.

**Añadir una columna numérica *junto* a `fecha_gasto`.** Fue la posición
intermedia durante buena parte del diseño: una columna `INT` del tipo `20260924`,
calculada por el motor como columna generada, cómoda para agrupar al estilo
dimensional. Se descarta tras revisar qué consulta de la V1 la usaría:

| Consulta | Columna que utiliza |
|---|---|
| Ordenación de la lista (RF-050) | `fecha_gasto`, `created_at`, `id_gasto` |
| Indicadores de mes y año (RF-030) | `fecha_gasto` |
| Filtro por rango de fechas (RF-055) | `fecha_gasto` |

**Ninguna consulta de la V1 la lee.** Su coste es bajo —cuatro bytes, la calcula
el motor y no puede desincronizarse— pero no es nulo: es una columna más que
mantener en el esquema de Prisma, en el modelo de datos y en cada revisión.

El argumento que cierra la decisión es que **añadirla después no entraña ningún
riesgo**: al derivarse de un dato que ya está almacenado, la migración es una
línea y no hay que rellenar nada hacia atrás. No pertenece a la categoría de
decisiones que conviene anticipar.

**Usar `DATE` también en las fechas de auditoría.** Se valoró por uniformidad y
se descartó por dos motivos. Primero, no son el mismo tipo de dato: una la elige
la persona y la otra la genera el sistema. Y segundo, la uniformidad total era
inalcanzable de todos modos: la expiración del token de acceso necesita precisión
de minutos y la limitación de intentos precisión de segundos, así que hay
`TIMESTAMPTZ` en el esquema con independencia de lo que se decidiera aquí.

### La uniformidad real está en el contrato de API

La coherencia que se buscaba al querer un único formato existe, pero no en el
tipo de columna: **todas las fechas viajan en ISO 8601** entre backend y
frontend, en el formato `"2026-09-24"` para las de negocio y con instante y zona
para las de auditoría. Ese es el punto donde de verdad importa que ambos lados
hablen igual.


### Revisión V2

- `f_gasto` pasa a `f_movimiento` (D-18): `fecha_gasto` pasa a ser
  `fecha_movimiento`, con el mismo tipo `DATE` y el mismo razonamiento. Lo
  mismo aplica a `created_at` y `updated_at`.
- El tercer criterio de orden deja de ser `id_gasto` y pasa a ser el
  identificador público (D-20, D-21). `created_at` sigue siendo inmutable por
  el mismo motivo.
- Las categorías propias no añaden fechas de negocio. Sus marcas de auditoría,
  si se añaden, son `TIMESTAMPTZ`.
- El «día actual» es el del dispositivo (RF-076, RN-003), y el frontend nunca
  convierte una fecha `'YYYY-MM-DD'` en `Date` para mostrarla (D-28).

---

## D-07 · Categorías: tabla autorreferenciada con vista plana

**Contexto.** El planteamiento inicial era una tabla con siete columnas: código
de categoría más código y descripción de cada uno de los tres niveles.

| Opción | Valoración |
|---|---|
| **Autorreferenciada + vista** | Sin redundancia al escribir, tabla plana al leer |
| Tabla plana denormalizada | Cómoda de consultar, pero cada descripción se repite en todas las filas que cuelgan de ella |
| Solo CTE recursivo | Sin redundancia, pero cada consulta repite la recursión |

**Motivo.** La tabla plana funciona bien para leer y se descartó por el lado de
la escritura: renombrar "Alimentación" obliga a tocar todas las filas
descendientes, y si una se escapa quedan dos variantes conviviendo en el mismo
desplegable.

La combinación de tabla normalizada y vista plana conserva lo bueno de ambas: se
mantiene en un sitio, se consulta en el formato cómodo. La vista se resuelve con
dos autouniones, no con recursión, porque la profundidad es fija en tres niveles.

**Consecuencia importante y no evidente.** Como el nivel 1 es lo único
obligatorio (RN-004), conviven gastos clasificados a distinta profundidad. Si el
filtro se aplicara sobre `f_gasto.cod_categoria`, filtrar por "Alimentación"
ocultaría todos los gastos que alguien se molestó en clasificar hasta
"Alimentación / Carne". El filtro se aplica por tanto sobre las columnas de nivel
de la vista, lo que hace que un gasto compute en su categoría y en todas sus
ascendientes (RF-062, RN-013).

**Cuándo revisarla.** Si el catálogo creciera mucho, la vista se convierte en
materializada y se refresca al cambiar los catálogos. No aplica en V1.


### Revisión V2

- La tabla incluye ahora las categorías propias, con su dueña (D-22), y cada
  categoría tiene tipo (D-18). La vista plana añade las dos columnas.
- **Toda consulta filtra por dueña:** `id_user IS NULL OR id_user = :sub`. Sin
  ese filtro, los selectores y la búsqueda mostrarían categorías de otras
  personas (RF-176).
- La vista se sigue resolviendo con dos autouniones: la profundidad sigue siendo
  tres, también para las propias (RN-004).
- **Sigue sin materializarse.** El catálogo deja de ser fijo, que era la
  condición para revisarlo, pero el volumen sigue siendo pequeño: unas 220
  categorías del sistema y como mucho 200 propias por persona (RN-017). Una vista
  materializada habría que refrescarla en cada cambio de categoría de cualquier
  persona. Se revisa si la lista o la búsqueda superaran el objetivo de CE-006.

---

## D-08 · Una moneda por persona, copiada en cada gasto

**Contexto.** El modelo inicial situaba la moneda en el gasto, lo que permitía
registrar gastos en monedas distintas.

**Problema detectado.** Si una persona registra gastos en dos monedas, el
indicador acumulado es ambiguo: sumarlos es incorrecto y convertirlos exige un
servicio externo de tipos de cambio, que es una dependencia nueva.

**Decisión.** La moneda se fija en el alta, no es modificable (RN-007) y el
formulario de gasto no la pide. Pero **el gasto la guarda igualmente**.

**Por qué guardarla en el gasto si es siempre la misma.** No es redundancia, es
una fotografía histórica, el mismo patrón que guardar el precio en la línea de un
pedido. Si en la V2 se permite cambiar de moneda y los gastos solo la heredaran
del perfil, los 1.200 € del año pasado pasarían a mostrarse como 1.200 $ sin que
nadie hubiera tocado nada. El pasado quedaría reescrito en silencio.

**Consecuencias.** El campo existe y se rellena desde el alta, pero no es visible
en la V1. La migración a varias monedas en V2 no requiere tocar el esquema.

**Cuándo revisarla.** Cuando se aborden varias monedas y la conversión de
divisa, fuera de alcance en la V2.

**Revisión V2.** Sin cambios. El ingreso hereda la moneda igual que el gasto
(RF-078, DP-03).

---

## D-09 · argon2id para contraseñas

| Opción | Memoria por hasheo | Resistencia a GPU y ASIC | Recomendación OWASP |
|---|---|---|---|
| **argon2id** | Configurable, ~19 MB recomendados | Alta | Preferida |
| bcrypt | ~4 KB fijos | Limitada | Aceptable |
| PBKDF2 | Mínima | Baja | Solo por requisito normativo |
| SHA-256 sin más | — | **Ninguna.** Descartado de plano | — |

**Motivo.** Las funciones de contraseña son lentas a propósito: si hashear cuesta
250 ms, la persona lo nota una vez al entrar, pero quien quiera probar mil
millones de combinaciones necesita años.

bcrypt es duro en CPU pero consume unos 4 KB de memoria sea cual sea el coste
configurado. Una tarjeta gráfica con miles de núcleos puede dar 4 KB a cada uno
sin dificultad y atacar en paralelo. argon2id es **duro en memoria**: con los
parámetros recomendados exige unos 19 MB por hasheo, y una GPU no puede dar 19 MB
a cada uno de sus miles de núcleos. El cuello de botella pasa a ser la memoria,
que es cara de paralelizar en silicio. argon2 no hace el ataque más lento: lo
hace peor de escalar.

**El coste de la decisión, sin adornos.**

- El módulo de Node compila código nativo, lo que obliga a incluir herramientas
  de construcción en la etapa de compilación del `Dockerfile`.
- Tiene tres parámetros que ajustar en lugar de uno. Se adoptan los de OWASP: 19
  MB de memoria, 2 iteraciones, 1 hilo.
- Consume esos 19 MB por hasheo simultáneo.

**Honestidad sobre la alternativa.** bcrypt con coste 12 **no es una
vulnerabilidad**, y millones de aplicaciones lo usan hoy. Si el módulo nativo da
problemas en el contenedor, cambiar a bcrypt es una decisión defendible y no
merece perder un día peleándose con la compilación.

**Corrección respecto a una afirmación anterior.** El límite de 64 caracteres de
RN-001 se justificó por el truncado de bcrypt a 72 bytes, que haría equivalentes
dos contraseñas largas con el mismo prefijo. argon2id no tiene esa limitación, de
modo que el límite deja de ser obligatorio. Se mantiene por otro motivo: acotar
el coste de hashear una entrada arbitrariamente larga, que de otro modo es una
forma barata de saturar el servidor.

**Cuándo revisarla.** Si el algoritmo cambiara, el rehasheo solo puede hacerse
cuando cada persona se autentica, así que conviene acertar ahora.

---

## D-10 · JWT en cookies `HttpOnly`, con rotación

| Opción | Valoración |
|---|---|
| **JWT en cookie `HttpOnly`** | JavaScript no puede leerla: inmune al robo por XSS |
| JWT en `localStorage` | **Descartado.** Cualquier XSS se lleva el token |
| Sesión con estado en servidor | Revocable al instante, pero exige almacén compartido o sesiones pegajosas |

**Motivo de JWT frente a sesión en servidor.** El plan contempla contenerizar y
llevar el sistema a Kubernetes. Una sesión con estado obliga a que cada petición
vuelva a la misma réplica o a compartir un almacén entre todas. Con JWT el
servidor no guarda nada: verifica la firma con su clave y cualquier réplica
atiende cualquier petición.

**Motivo de la cookie frente a `localStorage`.** Un token en `localStorage` es
legible por cualquier JavaScript que se ejecute en la página, incluida una
dependencia comprometida. Una cookie `HttpOnly` es, por definición, inaccesible
desde JavaScript. El riesgo que aparece a cambio es la falsificación de peticiones
entre sitios, que se cubre con `SameSite=Lax` y CORS con origen exacto.

**Por qué dos tokens.** Un JWT no se puede invalidar antes de que caduque: el
servidor no guarda la lista de emitidos, así que no tiene dónde tacharlo. De ahí
el par: un token de acceso corto, de 15 minutos, cuya ventana de exposición es
pequeña precisamente porque no se puede revocar; y un token de refresco, guardado
hasheado en base de datos, que sí se puede marcar como revocado y cortar la
sesión de verdad.

**Rotación con detección de reuso.** Cada refresco anula el token usado y emite
otro de la misma familia. Si llega uno ya marcado como usado, significa que
alguien conserva una copia: se revoca la familia completa. Son unas veinte líneas
y convierten un robo en una sesión cerrada.

**Duración del refresco: 7 días.** Se valoró un mes. Con rotación y detección de
reuso, un mes sería defendible. Se elige 7 días por ser el valor habitual y no
haber ningún motivo concreto para apartarse de él: nadie se va a quejar de volver
a autenticarse una vez por semana en una aplicación que además no es pública.
Cuando el valor por defecto sensato coincide con el deseado, no conviene gastar
la excepción.

**Consecuencia no evidente: el refresco concurrente.** Si varias peticiones
reciben un `401` a la vez y cada una llama a `/auth/refresh` por su cuenta, con
rotación activa todas menos la primera usan un token ya anulado y disparan la
detección de reuso. El resultado sería que el propio mecanismo antirrobo cierra
la sesión de alguien legítimo. El interceptor debe compartir un único refresco en
vuelo entre todas las peticiones en espera. El refresco se coordina también entre pestañas mediante la Web Locks API, y el servidor marca el token como usado de forma condicional, de modo que solo una rotación por token puede tener éxito (EM-027, ver anexo de `plan.md`).

---

## D-11 · Angular 21

**Contexto.** Angular no tiene versiones de soporte extendido. Cada versión mayor
recibe unos 6 meses de soporte activo y unos 12 más de solo seguridad.

| Versión | Publicación | Soporte activo | Solo seguridad |
|---|---|---|---|
| Angular 21 | Noviembre de 2025 | Terminó en junio de 2026 | Hasta junio de 2027 |
| **Angular 22** | Junio de 2026 | Hasta junio de 2027 | Hasta junio de 2028 |

**Decisión: Angular 21, en contra de la recomendación técnica.**

**Motivo.** La cantidad de material de referencia disponible para la versión 21 es
mayor, lo que en un proyecto de aprendizaje llevado por una sola persona tiene un
peso real. Ambas versiones comparten componentes independientes y signals, de modo
que el modelo de trabajo no cambia.

**Lo que se asume.** Se empieza en una versión que ya no recibe corrección de
errores, solo parches de seguridad, con la migración pendiente desde el primer
commit. Se renuncia además a la estabilización de Signal Forms y de los
componentes accesibles de Angular ARIA, ambas en la versión 22 y ambas
directamente aplicables a una aplicación con formularios en casi todas las
pantallas.

**Esta decisión queda registrada como deuda técnica** en `plan.md` apartado 13. La
migración es de las sencillas (`ng update`, sin cambios de arquitectura).

**Cuándo revisarla.** Antes de abrir la V2.


### Revisión V2

**Se mantiene Angular 21 durante la V2** (DP-33). La condición «antes de abrir
la V2» se ha evaluado y se decide no migrar: el soporte de seguridad llega hasta
junio de 2027, y la V2 no se publica (S-06). La migración sigue siendo deuda
técnica y se vuelve a evaluar antes de publicar la aplicación o al acercarse esa
fecha, lo que ocurra antes.

---

## D-12 · Signals y servicios, sin biblioteca de estado

| Opción | Valoración |
|---|---|
| **Signals + servicios** | Reactividad nativa desde Angular 16, sin dependencias |
| NgRx | Trazabilidad y herramientas excelentes, a cambio de mucha ceremonia |
| RxJS con `BehaviorSubject` | Enfoque anterior a signals, más verboso |

**Motivo.** El estado compartido de esta aplicación son tres cosas: quién ha
iniciado sesión, la lista de gastos con sus filtros, y los catálogos. NgRx
resolvería eso con acciones, reductores, efectos y selectores, que es
infraestructura sin contrapartida a esta escala.

**Cuándo revisarla.** Si aparecieran varias pantallas escribiendo sobre el mismo
estado de forma concurrente. No se prevé en V1 ni en V2: «Mis categorías» y la
lista escriben sobre estados distintos.

---

## D-13 · Tailwind CSS

| Opción | Valoración |
|---|---|
| **Tailwind CSS** | Control total del resultado. Hay que construir los componentes base |
| Angular Material | Rápido de arrancar. Estética reconocible y difícil de disimular |
| CSS propio sin utilidades | Máximo control y máximo trabajo |

**Motivo.** La aplicación es de diseño propio y mobile-first, y ese es
precisamente el caso en que una biblioteca de componentes estorba: se acaba
peleando contra sus estilos para conseguir algo distinto. Las variantes de
Tailwind encajan además con el enfoque ascendente del Principio VI: lo que no
lleva prefijo aplica al móvil, y `sm:`, `md:` y `lg:` añaden lo que cambia en
pantallas mayores.

**Consecuencias.** Hay que construir los componentes base —campo, botón, modal,
selector, mensaje— antes de las pantallas. Viven en `shared/` y se definen de una
vez, no sobre la marcha dentro de cada vista.

---

## D-14 · Paginación por desplazamiento

> **Sustituida por D-20 en la V2.** Se conserva como histórico: explica los dos
> problemas de la paginación, y la solución del problema A —el orden
> determinista— sigue vigente.

| Opción | Valoración |
|---|---|
| **Desplazamiento** | Sencilla. Puede repetir u omitir si se insertan filas entre bloques |
| Cursor | Inmune a ese problema, a cambio de un contrato de endpoint más complejo |

**Decisión adoptada, en una línea.** Paginación por desplazamiento (`limite` y
`desplazamiento`), con orden por tres criterios y recarga completa de la lista al
volver a la pantalla principal. Sin cursor.

Conviene separar **dos problemas distintos** que producen el mismo síntoma —un
elemento repetido entre bloques— pero tienen causas y soluciones diferentes.
Confundirlos lleva a pensar que una solución sustituye a la otra, cuando son
complementarias.

### Problema A · El orden no es estable entre consultas

"Ver más" no continúa la consulta anterior: lanza una **consulta nueva** que
ordena el conjunto entero y devuelve un tramo distinto. Son dos consultas
independientes.

Si varios gastos comparten fecha y la fecha es el único criterio de orden,
PostgreSQL no garantiza devolverlos en el mismo orden ambas veces. Basta con que
dos intercambien posición cerca del corte para que el elemento del puesto 20 pase
al 21 y aparezca en los dos bloques.

**Solución: orden determinista (RF-050).**

```sql
ORDER BY g.fecha_gasto DESC, g.created_at DESC, g.id_gasto DESC
```

El tercer criterio no sobra: una siembra que inserta cien gastos en la misma
transacción les da a todos idéntica marca de creación, porque `now()` devuelve el
instante en que empezó la transacción.

**Este problema es independiente de la estrategia de paginación y su solución se
aplica siempre**, con desplazamiento o con cursor.

### Problema B · Se insertan filas entre la carga de dos bloques

Escenario: se carga el bloque 1 con las posiciones 1 a 20 y, antes de pedir el
siguiente, se registra un gasto que por fecha se coloca al principio. Todo se
desplaza una posición: lo que era el puesto 20 pasa a ser el 21, y al pedir del 21
en adelante vuelve a aparecer.

Aquí sí había dos caminos:

1. **Cursor:** pedir "los 20 siguientes a este elemento concreto" en lugar de
   "del 21 en adelante". Inmune a inserciones, a cambio de un contrato de
   endpoint más complejo.
2. **Garantizar que no haya escrituras entre bloques.**

Se adopta el segundo, porque **ya se cumple sin hacer nada**: RF-066 obliga a
recargar la lista desde el primer bloque al volver a la pantalla principal, y toda
alta, edición y baja pasa por ahí. No es posible estar a medio paginar cuando
ocurre una escritura.

**Esta parte de la decisión depende por completo de RF-066.** Si aparece un
"guardar y añadir otro", una edición en línea o cualquier escritura que no fuerce
la recarga, el cursor vuelve a ser necesario. Queda anotado como deuda en
`plan.md`.

### Caso residual aceptado

Con dos pestañas abiertas, registrar un gasto en una mientras se pagina en la otra
sí puede producir el problema B. La consecuencia es ver un elemento repetido hasta
la siguiente recarga: no hay pérdida ni corrupción de datos. Se asume en una V1 de
uso individual y no pública.

**Cuándo revisarla.** Al añadir cualquier escritura que no obligue a recargar la
lista.

---

## D-15 · Baja de cuenta con borrado total en cascada

**Contexto.** El planteamiento inicial contemplaba baja lógica con conservación
temporal, y una casilla de verificación para el borrado definitivo.

**Decisión.** En V1 solo existe el borrado definitivo, confirmado con la
contraseña actual. La baja lógica se traslada a la V2.

**Motivo del cambio respecto al planteamiento inicial.** La baja lógica con
conservación temporal exige tres cosas que no estaban resueltas: definir el plazo,
tener un proceso programado que borre de verdad al vencer —sin él no es baja
temporal, es baja permanente disfrazada— y decidir qué ocurre cuando alguien dado
de baja intenta volver a entrar o a registrarse con el mismo correo. Son tres
decisiones de producto para una funcionalidad secundaria de la V1.

**Motivo de pedir la contraseña en lugar de una casilla.** Es la acción más
destructiva de la aplicación y conviene exigir algo que solo pueda aportar quien
es titular de la cuenta.

**Implementación en cascada, no desde el servicio.** El borrado se declara con
`ON DELETE CASCADE` en las claves foráneas, de modo que un único `DELETE` sobre la
persona arrastra gastos y tokens en la misma transacción. Hacerlo tabla por tabla
desde el servicio abre la posibilidad de fallar a medias y dejar gastos
huérfanos; garantizarlo en el motor es más corto y más seguro (RF-123).

**Consecuencia favorable.** Como la fila desaparece, la restricción de unicidad
del correo deja de aplicar y esa persona puede volver a registrarse con la misma
dirección sin lógica adicional (RF-124). El problema que planteaba la baja lógica
se disuelve solo.

**Consecuencia a documentar.** En V1 nadie escribe nunca en `fecha_baja`. La
columna se crea igualmente para no migrar en V2, pero está inactiva (RN-011).


### Revisión V2

- La cascada arrastra ahora también las categorías propias de la persona
  (RF-122, D-22). La clave del movimiento hacia la categoría es `NO ACTION`,
  que se comprueba al final de la sentencia: como el mismo borrado elimina
  movimientos y categorías, la restricción no lo impide.
- La baja lógica sigue fuera de alcance (RN-011), y `fecha_baja` sigue
  inactiva.

---

## D-16 · Códigos ISO como clave en los catálogos

| Opción | Valoración |
|---|---|
| **ISO 3166-1 alfa-2 y ISO 4217** | Estándar, legible en los volcados, siembra a partir de listas públicas |
| Códigos numéricos propios | Exige mantener un catálogo y una tabla de equivalencias con cualquier sistema externo |

**Motivo.** `'ES'` y `'EUR'` se entienden al leer una consulta; `28` y `3` no. En
cuanto haya que integrar cualquier servicio externo —conversión de divisa en la
V2, sin ir más lejos—, esos sistemas hablan ISO y no haría falta traducir nada.

El planteamiento inicial tenía además `id_pais` y `cod_pais` en la misma tabla,
dos claves para lo mismo. Queda una sola.

**Consecuencia.** Las descripciones se sirven en castellano (`dsc_pais = 'España'`,
`dsc_moneda = 'Euro'`), acorde con el supuesto S-05. El código es el estándar
internacional; la descripción, el idioma del producto.

---

## D-17 · Los iconos de categoría viven en el frontend

> **Sustituida por D-23 en la V2.** Se cumplió su condición de revisión: las
> categorías pueden crearlas las personas usuarias. Se conserva como histórico.

| Opción | Valoración |
|---|---|
| **Constante en el frontend** | El icono es presentación. Cambiarlo no toca la base de datos |
| Columna `icono` en `d_categoria` | Un solo sitio que mantener, pero mezcla presentación y dato |

**Motivo.** La columna guardaría una cadena como `'house'` que el backend nunca
lee, nunca valida y nunca usa para filtrar: viajaría por la API con el único fin
de que el cliente la pintase.

El argumento habitual a favor de la base de datos —"si está en dos sitios,
acabará desincronizado"— no aplica aquí. El catálogo es fijo y lo define el
sistema (RN-005), de modo que **añadir una categoría ya exige una migración**. Al
estar en monorepo, esa migración y la constante del frontend viajan en el mismo
commit y se revisan juntas.

**Consecuencias.** Cambiar un icono o la librería de iconos es editar una
constante, sin migración ni despliegue del backend. `d_categoria` pierde una
columna y una restricción. La constante se indexa por el código de primer nivel,
que la API ya devuelve dentro de la categoría resuelta de cada gasto, así que no
hace falta nada adicional en el contrato.

Se define un icono por defecto para cubrir una categoría aún sin mapear: la lista
nunca queda rota por un icono que falte.

**Cuándo revisarla.** Si en alguna versión las categorías pudieran crearlas las
personas usuarias. En ese caso el icono pasa a ser dato suyo y debe almacenarse.

---

---

## D-18 · Gastos e ingresos en una tabla con tipo

**Contexto.** La V2 añade ingresos (RN-014). Hasta ahora todo importe era un
gasto positivo y vivía en `f_gasto`.

| Opción | Valoración |
|---|---|
| **Una tabla de movimientos con columna de tipo** | Una lista, un orden, un cursor y una consulta de totales agrupada por tipo |
| Dos tablas, `f_gasto` y `f_ingreso` | Menos cambios en lo existente, pero la lista mezclada exige `UNION`, y el orden y el cursor se calculan sobre dos tablas |
| Una tabla con importes con signo | Los totales salen con un solo `SUM`, pero rompe RN-009 y la restricción de importe positivo, y un error de signo convierte un gasto en ingreso sin que nada lo detecte |

**Motivo.** La lista de la pantalla principal muestra gastos e ingresos juntos,
ordenados por fecha y paginados por cursor (RF-050, D-20). Con dos tablas, cada
bloque sería un `UNION` ordenado, y el índice que hace barata la paginación no
podría cubrir las dos a la vez. Con una tabla, todo lo que ya funcionaba sigue
igual con una columna más.

El signo se descarta porque traslada una regla de negocio al valor del dato. El
tipo es un hecho que la persona elige; el signo sería una consecuencia que hay
que acordarse de aplicar en cada escritura.

**Representación del tipo.** Una columna de texto con dos valores legibles,
`gasto` e `ingreso`, restringida por `CHECK`.

| Opción | Valoración |
|---|---|
| **Texto con `CHECK`** | Legible en los volcados, como los códigos ISO (D-16). Cambiarlo es una migración de una línea |
| Tipo `enum` de PostgreSQL | Tipado en el motor, pero añadir o renombrar valores es incómodo en migraciones y Prisma lo trata como tipo aparte |
| Catálogo `d_tipo_movimiento` | Coherente con los demás catálogos, pero es una tabla y una clave foránea para dos valores que no cambian |

**Renombrado del dominio (DP-02).** `f_gasto` pasa a `f_movimiento` y sus
columnas a `*_movimiento`, igual que la ruta, los tipos compartidos y el código.
Es más trabajo que añadir la columna y conservar los nombres, pero un ingreso
guardado en `f_gasto.dsc_gasto` sería una mentira permanente en el esquema, que
es justo el tipo de inconsistencia que `CONVENTIONS.md` intenta evitar.

**Consecuencias.** El renombrado toca backend, frontend, contrato y pruebas en
bloque. Se hace con `ALTER TABLE … RENAME`, que conserva el historial de
migraciones (D-27).

**Cuándo revisarla.** Si apareciera un tercer tipo de movimiento con reglas
propias, por ejemplo los traspasos que se descartaron en DP-37.

---

## D-19 · La coherencia de tipo la garantiza el motor

**Contexto.** Un movimiento solo puede tener una categoría de su tipo (RN-014),
y una categoría solo puede colgar de otra de su mismo tipo (RN-019).

| Opción | Valoración |
|---|---|
| **Clave foránea compuesta** `(cod_categoria, tipo)` | Imposible guardar un ingreso en una categoría de gasto, por ningún camino |
| Disparador | Lo garantiza también, pero con código propio que mantener |
| Solo validación en el servicio | Basta un olvido en una ruta nueva para romperlo |

**Motivo.** El tipo de la categoría ya está en `d_categoria`. Declarando una
restricción única sobre `(cod_categoria, tipo)` en la categoría, el movimiento
puede referenciarla con una clave compuesta. Lo mismo vale para la madre de cada
categoría. Es el mismo criterio que D-15: lo que el motor puede garantizar no se
deja en manos de que cada servicio se acuerde.

**Consecuencias.** El servicio sigue validando para devolver un mensaje
comprensible (**RF-098**); la restricción es la red de seguridad. Cambiar el tipo
de un movimiento (**RF-098**) exige cambiar tipo y categoría en la misma
sentencia.

**Cuándo revisarla.** No se prevé.

---

## D-20 · Paginación por cursor

**Sustituye a D-14.** El orden determinista de D-14 (problema A) se conserva; lo
que cambia es cómo se pide el bloque siguiente (problema B).

**Contexto.** Dos cambios de la V2 rompen la premisa de D-14. La lista carga el
siguiente bloque al llegar al final (RF-053), y duplicar es una escritura que no
descarta los filtros (RF-142). La garantía de RF-066 —que no hay escrituras entre
bloques— deja de cubrir todos los casos.

| Opción | Valoración |
|---|---|
| **Cursor** (*keyset*) | Pide "los 20 siguientes a este movimiento". Inmune a inserciones y borrados entre bloques |
| Desplazamiento | Sencillo, pero repite u omite elementos en cuanto hay una escritura entre bloques |

**Cómo funciona.** El cursor es la posición del último movimiento del bloque en
los tres criterios de orden: fecha, momento de registro e identificador público
(D-21). El bloque siguiente se pide con una comparación de filas:

```sql
WHERE (m.fecha_movimiento, m.created_at, m.cod_publico) < ($1, $2, $3)
ORDER BY m.fecha_movimiento DESC, m.created_at DESC, m.cod_publico DESC
LIMIT 20
```

**El tercer criterio es el identificador público, no el interno (DP-25).** Para
desempatar basta con que sea único y estable; el orden por momento de registro
ya lo da `created_at`. Así el identificador interno no sale nunca de la API
(RF-136). Se descartó usar el interno codificado en el cursor, que proponía el
análisis de BU-004: cualquier codificación reversible lo deja a la vista.

**Formato.** El cursor viaja como una cadena opaca: los tres valores en JSON y
codificados en base64url. No es un secreto —contiene datos del propio titular— y
no necesita firma. Lo que sí hace el servidor es validarlo: un cursor mal
formado responde `400`, nunca un `500`.

**Índice.** El índice de la lista pasa a ser
`(id_user, fecha_movimiento DESC, created_at DESC, cod_publico DESC)`, que cubre
el filtro por persona, el orden y la comparación del cursor.

**Consecuencias.**

- Desaparece el caso residual de D-14: un alta en otra pestaña tampoco repite ni
  omite elementos.
- Un movimiento registrado más arriba del cursor no aparece hasta la siguiente
  recarga. Es el comportamiento esperado de RF-067: no se repite ni se omite nada
  que existiera al cargar el primer bloque.
- RF-066 se mantiene, pero ahora por experiencia de uso, no porque la paginación
  dependa de él.
- No se puede saltar a "la página 7". La lista no lo necesita.

**Cuándo revisarla.** Si la lista necesitara navegación por páginas numeradas.

---

## D-21 · Identificador público: UUID versión 4

**Contexto.** La dirección del detalle no puede revelar cuántos movimientos
existen ni en qué orden se registraron (RF-136, BU-004).

| Opción | Valoración |
|---|---|
| **UUID v4 en una columna propia** | 122 bits aleatorios: no dice nada del volumen ni del momento de creación |
| UUID v7 | Ordenable y amable con los índices, pero **lleva la marca de tiempo de creación en los primeros 48 bits**: revela cuándo y en qué orden se registró, que es justo lo que RF-136 prohíbe |
| Número ofuscado (tipo *hashids*) | Reversible: apariencia, no seguridad. Y una dependencia más |
| Sustituir la clave primaria por el UUID | Posible, pero obliga a rehacer índices y no aporta nada: el interno nunca sale de la API |

**Motivo.** El argumento que decide entre v4 y v7 es RF-136. La ventaja de v7
—insertar en orden en el índice— es irrelevante con el volumen de S-03.

**Consecuencias.**

- La columna se genera en el motor (`gen_random_uuid()`), es única, no nula e
  inmutable.
- Detalle, edición, borrado y duplicado buscan por el identificador público
  **y** por el `sub` del token; si no coinciden, `404` (Principio I, RF-097).
- El identificador interno (`BIGSERIAL`) sigue siendo la clave primaria y no
  aparece en ninguna respuesta. Una prueba lo comprueba.
- Las categorías propias no llevan identificador opaco (DP-09): su código viaja
  tal cual.

**Cuándo revisarla.** No se prevé.

---

## D-22 · Categorías propias en `d_categoria`, con dueña

**Contexto.** Cada persona puede crear categorías en cualquier nivel, colgando
de las del sistema o de las suyas (DP-07). Decidido en DP-49.

| Opción | Valoración |
|---|---|
| **Misma tabla, con columna de dueña** (vacía en las del sistema) | Una clave foránea desde el movimiento, una vista plana, y una propia puede colgar de una del sistema sin cruzar tablas |
| Tabla separada para las propias | Separa catálogo y datos de usuario, pero el movimiento apunta a dos tablas posibles y la vista y los filtros tienen que unirlas |

**Motivo.** El árbol mezcla nodos del sistema y propios: «Hogar > Vivienda >
Trastero» tiene dos niveles del sistema y uno propio. Con dos tablas, cada
consulta que recorre el árbol —la vista plana, los filtros, la búsqueda— tendría
que unirlas en cada nivel.

**Consecuencias en el esquema.**

- **Dueña.** Columna nullable hacia la persona, con `ON DELETE CASCADE` (D-15).
  Toda consulta de categorías filtra por `id_user IS NULL OR id_user = :sub`.
- **Códigos.** Los del sistema se siguen fijando en la siembra. Los propios
  salen de una secuencia que empieza en `10.000.000` (DP-09). Un `CHECK` impide
  que una categoría propia tenga un código del rango del sistema, y al revés.
- **Madre de otra persona.** Ni una clave foránea ni un `CHECK` pueden expresar
  «la madre es del sistema o mía». Lo valida el servicio, filtrando por el `sub`,
  y un disparador lo garantiza en el motor, como ya se hace con la auditoría.
- **Nombres de hermanas (RN-016).** El índice único de la V1 (`COALESCE(cod_padre,
  0), lower(dsc_categoria)`) pasa a ser dos índices parciales:
  - categorías del sistema: por madre, tipo y nombre normalizado;
  - categorías propias activas: por dueña, madre, tipo y nombre normalizado.

  El tipo entra en los dos porque cada tipo tiene su propio árbol (RN-004): dos
  categorías de distinto tipo nunca son hermanas. Sin el tipo, el índice
  prohibiría nombres que RN-016 permite. Los «Otros» de nivel 1 de cada árbol se
  renombraron a «Otros gastos» y «Otros ingresos» (DP-50), pero por legibilidad,
  no por el índice.

  El nombre normalizado usa `f_unaccent(lower(…))`, porque RN-016 no distingue
  acentos. El choque entre una propia y una del sistema lo comprueba el servicio:
  el catálogo del sistema no cambia en ejecución (S-04), así que no hay carrera
  posible por ese lado.
- **Desactivación.** Se usa la columna `activo`, que existe desde la V1 y ya
  está en la vista plana.
- **Nivel.** Se sigue guardando. Mover una categoría (**RF-161**) actualiza el
  nivel de toda su rama en la misma transacción, y `chk_jerarquia` sigue siendo
  válido: nivel 1 sin madre, niveles 2 y 3 con madre.
- **Vista plana (D-07).** Añade la dueña y el tipo, y se sigue resolviendo con
  dos autouniones porque la profundidad sigue siendo tres.

**Por qué el prefijo `d_` se mantiene.** La tabla deja de ser un catálogo puro.
Se valoró renombrarla y se descartó: su papel en el modelo —describir el árbol
por el que se clasifican los hechos— no cambia, y renombrarla añade trabajo sin
aclarar nada.

**Cuándo revisarla.** Si el volumen de categorías propias hiciera lenta la vista
plana (ver D-07).

---

## D-23 · Catálogo de iconos en la base de datos, dibujo en el frontend

**Sustituye a D-17.** D-17 se cerró con una condición de revisión: «si las
categorías pudieran crearlas las personas usuarias, el icono pasa a ser dato
suyo y debe almacenarse». Ha ocurrido (RN-018). Decidido en DP-35.

| Opción | Valoración |
|---|---|
| **Identificador en la BBDD, SVG en el frontend** | El motor impide asignar un icono que no existe. Coste bajo |
| SVG completo en la BBDD, servido por la API | Una sola fuente, pero coste medio y poca ventaja: añadir un icono exige igualmente una migración, que en el monorepo viaja con el frontend |
| Mantener D-17 | Imposible: el icono de una categoría propia es una elección de la persona |

**Cómo.**

- Un catálogo `d_icono` (código, nombre, orden) con todos los iconos de la lista
  cerrada: los de nivel 1 del sistema y los genéricos.
- Las categorías de nivel 1, del sistema y propias, llevan `cod_icono` con clave
  foránea a `d_icono`. Un `CHECK` exige que lo tengan exactamente las de nivel 1
  (RN-018). Al mover una categoría, se pide o se descarta según cambie de nivel
  (**RF-161**).
- El SVG sigue en la constante del frontend, indexada ahora por `cod_icono`. El
  identificador va en `packages/shared` (Principio V).
- Una prueba comprueba que la constante y `d_icono` tienen los mismos códigos.

**Si se guardara el SVG en la base de datos.** Habría que guardar trazados `d`,
no HTML, y pintarlos con `[attr.d]`. La V1 pinta el SVG con
`bypassSecurityTrustHtml`, aceptable solo porque el contenido es una constante
del código.

**Cuándo revisarla.** Si hubiera que añadir iconos sin desplegar el frontend.

---

## D-24 · Totales y balance calculados en la base de datos

**Contexto.** La pantalla principal muestra ingresos, gastos y balance del mes y
del año (RF-030, RF-036). El balance puede ser negativo (RN-015).

| Opción | Valoración |
|---|---|
| **Una consulta con `SUM … FILTER (WHERE tipo = …)`**, y el balance restado en SQL | Exacto, en una sola pasada, sin conversiones |
| Dos consultas, una por tipo | Correcto, pero el doble de trabajo para el mismo resultado |
| Restar en el frontend | **Descartado.** Exige convertir los importes a número (Principio III) |

**Motivo.** Es la extensión natural de la V1, que ya agrega en SQL con
`NUMERIC`. El frontend no puede restar dos cadenas sin convertirlas a número, y
eso es justo lo que prohíbe el Principio III. Sigue habiendo un solo endpoint de
resumen, llamado una vez por periodo.

**Contrato y presentación.** La API devuelve ingresos, gastos y balance como
cadenas decimales con dos decimales; el balance negativo, con su `-`. El signo
`+` y el menos tipográfico (U+2212) de RF-039 los pone el frontend al formatear,
operando sobre la cadena, sin convertirla.

**Cuándo revisarla.** No se prevé.

---

## D-25 · El duplicado lo hace el servidor

**Contexto.** Duplicar crea una copia sin pasar por un formulario, con la fecha
del día del dispositivo (RF-140, RF-141).

| Opción | Valoración |
|---|---|
| **Ruta propia: «duplica este movimiento con esta fecha»** | El servidor copia lo que tiene guardado. Una sola fuente de verdad |
| El cliente reenvía los datos al alta | Reutiliza el alta, pero copia lo que el cliente tenga en memoria, que puede estar desactualizado |

**Motivo.** La copia tiene que ser idéntica al original *guardado*, no a lo que
la pantalla mostraba. Además, el servidor comprueba en el mismo paso que la
categoría siga activa (**RF-143**): la opción deshabilitada en el cliente es la
experiencia de uso, y la comprobación en el servidor es la garantía.

**La fecha la envía el cliente.** El servidor no conoce el día del dispositivo
(**RF-141**, **RN-003**). Se valida con la misma regla que el alta: rechaza
fechas futuras en cualquier lugar del mundo (RF-077).

**Doble pulsación (RF-144).** El cliente ignora una pulsación mientras la
anterior sigue en curso, como ya hace el guardado. No se añaden claves de
idempotencia: RF-144 solo protege la pulsación simultánea, y una pulsación
posterior debe crear otra copia.

**Cuándo revisarla.** Si se añadiera «duplicar y editar», que sí pasaría por el
formulario.

---

## D-26 · Operaciones de rama en una transacción, serializadas por persona

**Contexto.** Varias operaciones sobre categorías propias afectan a una rama
entera y tienen que ser atómicas: alta de rama (**RF-158**), recategorizar y
borrar (**RF-169**), desactivar y reactivar (**RF-168**, **RF-173**) y mover
(**RF-161**).

**Decisión.** Cada operación es una sola petición y una sola transacción. El
cliente nunca encadena varias peticiones para completar una.

| Operación | Cómo |
|---|---|
| Alta de rama | Una petición con el árbol completo. Si un nodo no es válido, se deshace todo y el error indica qué nodo falló |
| Recategorizar y borrar | Se mueven los movimientos de la rama a la categoría destino y se borra la rama, en ese orden |
| Desactivar o reactivar | Se cambia `activo` en toda la rama. Con tres niveles como máximo, basta con dos autouniones; no hace falta recursión |
| Mover | Se cambian la madre de la raíz y el nivel de toda la rama, y se pide o descarta el icono |

**Concurrencia.** El límite de 100 categorías por tipo (RN-017) y la regla de
nombres frente a las del sistema se comprueban leyendo antes de escribir. Dos
peticiones simultáneas de la misma persona podrían pasar las dos la comprobación.
Se evita bloqueando la fila de la persona (`SELECT … FOR NO KEY UPDATE` sobre
`f_usuario`) al empezar cada operación de categorías: las operaciones de una
misma persona se ejecutan de una en una y las de personas distintas no se
estorban.

**Por qué `FOR NO KEY UPDATE` y no `FOR UPDATE`** (revisión del 2026-11-01, punto
de control de T154). La primera versión de esta decisión decía `FOR UPDATE`. En
PostgreSQL, ese bloqueo choca con el `FOR KEY SHARE` que toma toda clave foránea
hacia `f_usuario` al insertar: un alta de movimiento o un refresco de sesión de
la misma persona tendrían que esperar a que terminara la operación de
categorías. En la recategorización (RF-169) podría además producirse un
interbloqueo con un alta de movimiento sobre la misma categoría, que PostgreSQL
resolvería abortando una de las dos con un error. `FOR NO KEY UPDATE` choca
consigo mismo, así que sigue poniendo en fila las operaciones de categorías,
pero no choca con `FOR KEY SHARE`. Se puede usar porque la operación no cambia
la clave de `f_usuario`.

**La garantía de que no se borra una categoría con movimientos (RN-020)** la da
la clave foránea del movimiento hacia la categoría, que desde la V1 es `NO
ACTION` (EM-020): el motor rechaza el borrado aunque el servicio fallara.

**Cuándo revisarla.** Si las operaciones de categorías se hicieran frecuentes y
el bloqueo por persona se notara. Con uso individual no ocurrirá.

---

## D-27 · Migraciones incrementales y un reset puntual

**Contexto.** La V2 renombra el dominio, añade tipo y categorías propias y
rehace el catálogo con códigos nuevos (DP-36, DP-38). La migración que rehace el
catálogo no puede aplicarse si quedan movimientos apuntando a los códigos
antiguos. Decidido en DP-48.

| Opción | Valoración |
|---|---|
| **Incrementales sobre la V1 y un `migrate reset` puntual** | Historial completo; ninguna migración borra datos |
| Incrementales con un `DELETE` dentro | Sin reset, pero el borrado queda para siempre en el historial y se ejecutaría en cualquier base a la que se aplique más tarde |
| Nueva línea base | Más legible, pero se pierde el historial del esquema |

**Cómo.**

- Las migraciones de la V2 se escriben para aplicarse sobre una base sin
  movimientos.
- El renombrado usa `ALTER TABLE … RENAME` y `ALTER INDEX … RENAME`.
- La siembra de las categorías de la V1 está en una migración
  (`seed_categorias`). La V2 añade otra que borra el catálogo antiguo y carga el
  nuevo desde `categorias_gastos.json` v2.0 y `categorias_ingresos.json` v1.0,
  más `d_icono`.
- En local se ejecuta **una vez** `prisma migrate reset`, con confirmación
  expresa en el momento (`AGENTS.md`). Borra también los usuarios de prueba.
- La rama de desarrollo de Neon necesitará el mismo reset en la V3; hasta
  entonces sigue con el esquema de la V1.

**Riesgo asumido.** Las migraciones de la V2 fallan si se aplican sobre una base
con movimientos de la V1. Es deliberado: un fallo ruidoso es preferible a
reasignar categorías sin que nadie lo decida. Queda documentado en `plan.md`.

**Cuándo revisarla.** Antes de la primera publicación con datos reales: a
partir de ahí ninguna migración puede depender de una base vacía.

---

## D-28 · Agrupación por día en el cliente

**Contexto.** La lista se agrupa por fecha, con una cabecera «24 oct 2026» por
día (RF-068, RF-069).

| Opción | Valoración |
|---|---|
| **Agrupar en el cliente** | La API no cambia: la lista ya llega ordenada por fecha. Un día partido entre bloques se une solo |
| Agrupar en la API | Cada bloque llegaría en grupos, pero un día partido entre dos bloques obligaría al cliente a fusionarlos igualmente |

**Formato de la fecha.** Se formatea con una tabla propia de meses abreviados
(`ene`, `feb`, `mar`, `abr`, `may`, `jun`, `jul`, `ago`, `sep`, `oct`, `nov`,
`dic`), no con el formateador del navegador:

- Según la versión de los datos de localización, el navegador escribe septiembre
  como `sept`, y el resultado varía entre navegadores.
- La fecha llega como cadena `'YYYY-MM-DD'` y se formatea como cadena. Pasarla
  por `Date` puede moverla un día según la zona horaria, el mismo problema que
  corrigió EM-010.

**Accesibilidad.** La cabecera es un encabezado real (RF-069), de modo que un
lector de pantalla puede saltar de un día a otro.

**Cuándo revisarla.** Si la interfaz se tradujera a otros idiomas (S-05).

---

## Decisiones aplazadas

No son omisiones: se han debatido y se ha decidido no decidirlas todavía.

| Cuestión | Motivo del aplazamiento | Cuándo |
|---|---|---|
| ~~Catálogo concreto de categorías~~ | **Resuelta.** `categorias_gastos.json` v2.0 y `categorias_ingresos.json` v1.0 | — |
| ~~Sistema de iconos de categoría~~ | **Resuelta.** D-23, con los iconos concretos en `DESIGN.md` §10 (CA-V2-01 y CA-V2-02, resueltas el 2026-10-31) | — |
| Proveedor de correo | Solo hace falta para recuperar contraseña y cambiar el correo, fuera de alcance | V3+ |
| Servicio de tipos de cambio | Solo hace falta con varias monedas, fuera de alcance | V3+ |
| Componentes de desplegable y calendario (BU-001) | Cosmético; exige elegir una dependencia y probarla | Ver `specs/003-gastos-V3/pendientes-futuras-versiones.md` §5 |
| Reset de la rama de desarrollo de Neon | La V2 solo se ejecuta en local (D-27) | V3 |
| Estrategia de despliegue en Kubernetes | La aplicación no se publica; las decisiones ya la contemplan | Cuando haya necesidad real de desplegar |
