# Investigación y decisiones técnicas — App de Control de Gastos, V6

**Feature:** `006-gastos-v6`
**Versión:** 6.0.0
**Fecha:** 2026-12-06
**Estado:** aprobado por la responsable el 2026-12-06, con la dependencia de
D-49 confirmada
**Base:** `specs/005-gastos-V5/research.md` v5.0.0, que se apoya en los de la
V4, la V3 y la V2
**Documentos de referencia:** `spec.md` v6.0.0, `decisiones-previas.md`
(DP-117 a DP-131) y `contracts/openapi.yaml` v6.0.0 de esta carpeta,
`specs/005-gastos-V5/data-model.md` v5.0.0, `DESIGN.md` 3.3.0 y
`specs/constitution.md` 1.4.0

> **Documento de cambios** (DP-70, DP-131). Recoge solo las decisiones técnicas
> nuevas de la V6 y las revisiones de las anteriores. Lo que no aparece aquí
> sigue como está en los `research.md` de la V5, la V4, la V3 y la V2.
>
> Las versiones de las dependencias se consultaron en el registro de npm el
> 2026-12-06 (`npm view`) y se fijan **exactas**, como en la V4 y la V5.

## Resumen

| ID | Ámbito | Decisión | Principal descartada | Origen |
|---|---|---|---|---|
| D-49 | Biblioteca de Excel | `write-excel-file` 4.1.4, solo en `apps/api` | `exceljs` 4.4.0; SheetJS (`xlsx`) | DP-122, DP-123 |
| D-50 | Ficheros Excel | Los genera la API en memoria; fechas como número de serie de Excel calculado con enteros; el importe pasa a número solo en la función que escribe la celda | Generarlos en el navegador; fechas con `Date` | DP-122, DP-123 |
| D-51 | Desglose del tablón | Una consulta SQL con `GROUPING SETS` sobre los niveles de `v_categoria_plana`; el servicio solo anida | Tres consultas; sumar en el servicio | DP-120 |
| D-52 | Estado del tablón en la dirección | Tipo, temporalidad y periodo como parámetros de la ruta hija, validados con las funciones puras de `ventanas-analisis` | Guardarlo en `sessionStorage` | DP-120, RF-225 |
| D-53 | Migrar y sembrar un entorno | Etapa `migrador` en el `Dockerfile` de la API, que se lanza aparte y termina | Migrar al arrancar la API; un paso de CI | DP-124, EM-024 |
| D-54 | Bases de Neon | Mismo migrador, primero desarrollo y después producción; cadenas de conexión fuera del `.env` | Apuntar el `.env` local a Neon | DP-125, DP-126 |
| D-55 | Servicio `db` | Fichero `docker-compose.db.yml` con el servicio sin puertos, heredado con `extends` por las dos composiciones | Heredar de `docker-compose.yml`; `include` | DP-128 |

**Revisiones de decisiones anteriores:** D-11 (Angular 22, después de publicar),
D-24 (desglose y excepción de Excel), D-30 (composición completa, por D-55),
D-31 (la imagen de la API no cambia) y D-46 (ventanas elegidas por la persona).
Ninguna queda sustituida.

**El esquema no cambia.** Las cuatro rutas nuevas leen tablas y vistas que ya
existen, y la fecha más antigua usa `idx_movimiento_usuario_orden`, que empieza
por `id_user` y `fecha_movimiento`. `data-model.md` sigue siendo el de la V5
(DP-131) y la V6 no tiene migraciones.

---

## D-49 · `write-excel-file` para escribir los ficheros Excel

**Contexto.** DP-122 y DP-123 piden dos ficheros `.xlsx` con importes
numéricos, fechas de Excel, textos que nunca se interpreten como fórmula y
formatos de celda. La API es CommonJS (`apps/api/tsconfig.json`), así que la
biblioteca tiene que poder cargarse con `require`.

**Alternativas** (registro de npm, 2026-12-06):

| Opción | A favor | En contra |
|---|---|---|
| **`write-excel-file` 4.1.4** | Solo escribe, que es lo que hace falta. Una dependencia (`fflate`). Publicada en 2026. Licencia MIT. Exporta `write-excel-file/node` también en CommonJS. Tipos de celda `String`, `Number` y `Date`, formato por celda y ancho de columna. Una cadena con tipo `String` se escribe como texto, nunca como fórmula | Un solo mantenedor. No lee ficheros, cosa que la V6 no necesita |
| `exceljs` 4.4.0 | Muy usada y completa: lee y escribe | Sin versiones desde finales de 2024. Arrastra `archiver`, `unzipper`, `uuid` y `tmp`, más de lo que se usa |
| SheetJS (`xlsx`) | La más conocida | La versión de npm se quedó en la 0.18.5, con avisos de seguridad conocidos; las nuevas solo se distribuyen desde su propio servidor, fuera del registro |

**Decisión** (confirmada por la responsable el 2026-12-06).

- **Dependencia exacta:** `write-excel-file` 4.1.4, solo en `apps/api`. Se
  importa desde `write-excel-file/node`.
- Solo se usan `writeExcelFile(datos, opciones).toBuffer()`, los tipos de celda
  `String` y `Number`, la opción `format` y el ancho de columna. **No se usa
  `Date`** (D-50) **ni `'Formula'`**.
- **No se añade nada al frontend:** descarga el fichero que le da la API.

**Cuándo revisarla.** Si deja de mantenerse o aparece un aviso de seguridad.
Cambiarla solo toca el módulo que escribe los ficheros (D-50).

---

## D-50 · Los ficheros Excel los genera la API

**Contexto.** RF-227 exige todos los movimientos que cumplen los filtros, no
solo los cargados en pantalla. RF-228 a RF-230 fijan columnas, signos y tipos de
celda, y la constitución 1.4.0 limita la conversión a número a la escritura de
la celda.

**Decisión.**

- **Dónde:** un módulo `exportacion/` en la API con un servicio por fichero y
  un único escritor de celdas. Las rutas son las del contrato:
  `GET /movimientos/exportacion` y `GET /analisis/desglose/exportacion`.
- **Datos de la lista:** la misma consulta que `GET /movimientos`, con sus
  filtros y su búsqueda y el mismo orden, **sin cursor ni límite**. Se reutiliza
  el código que monta los filtros en `lista.repository.ts`, para que la
  exportación y la lista no puedan dar resultados distintos. Con el volumen de
  S-03, unos miles de filas, cabe en memoria.
- **Datos del tablón:** los de D-51, más una consulta de los puntos con
  movimientos clasificados directamente, que son las filas del fichero
  (RF-229).
- **Importes** (Principio III, 1.4.0). Llegan de la base como cadena con dos
  decimales. El signo de los gastos se pone sobre la cadena. Una sola función,
  `celdaImporte(cadena)`, la convierte a número para escribir la celda, con
  formato `#,##0.00`. Ninguna otra línea de la API convierte un importe.
  **Prueba:** se lee el fichero generado y cada importe coincide al céntimo con
  la base (CE-017), con importes de 15 cifras significativas, el máximo que
  representa Excel sin perder céntimos.
- **Porcentajes:** el número que da la base (`38.20`), con formato `0.00" %"`.
  Los formatos de porcentaje de Excel multiplican por cien, y dividir antes
  sería un cálculo fuera de la base. Para que la celda sea un número, la cadena
  pasa a `number` en una sola función, `celdaPorcentaje`, igual que el
  importe en `celdaImporte`. Un porcentaje no es un importe, así que no
  necesita la excepción del Principio III; se limita igualmente a escribir la
  celda (revisión F35, 2026-12-06).
- **Fechas sin `Date`** (D-06, D-47). La fecha `YYYY-MM-DD` se convierte en el
  número de serie de Excel (días desde el 30-12-1899) con una función pura que
  trabaja con año, mes y día como enteros, y se escribe como `Number` con
  formato `dd/mm/yyyy`. El tipo `Date` de la biblioteca necesita un `Date` de
  JavaScript, que puede mover un día según la zona del servidor. La función se
  prueba con días sueltos, finales de mes y años bisiestos.
- **Textos:** descripción y nombres de categoría, siempre con tipo `String`.
  Una descripción que empieza por `=` se queda como texto (RF-230).
- **Respuesta:** `200` con el fichero, `Content-Disposition: attachment` con el
  nombre de `DESIGN.md` §11.4, y `Cache-Control: private, no-store`. Sin
  movimientos, `204` sin cuerpo (RF-232).
- **Frontend:** `HttpClient` con `responseType: 'blob'` y `observe:
  'response'`, como el resto de peticiones, para que el interceptor de sesión
  funcione igual. Con `200`, crea una URL de objeto, la descarga con un enlace
  con `download` y la libera. Con `204`, la notificación de «nada que
  exportar».

**Descartado.** Generar el fichero en el navegador: obligaría a pedir todas las
páginas de la lista y a montar el fichero en el cliente, y repartiría los
importes por el frontend, justo lo que la constitución limita.

---

## D-51 · Desglose del tablón en SQL

**Contexto.** RF-223, RF-224 y RN-032 piden importes y porcentajes de los tres
niveles, la línea «Sin categoría» o «Sin subcategoría» y que todo cuadre con
«Análisis por grupo» (CE-016).

**Decisión.**

- **Una consulta** sobre `f_movimiento` unida a `v_categoria_plana`, con los
  mismos filtros que `/analisis/grupos` (persona, tipo, fechas, categorías del
  sistema o propias de la persona). `GROUPING SETS ((n1), (n1, n2), (n1, n2,
  n3))` da en una pasada el importe de cada grupo, de cada categoría y de cada
  subcategoría.
- **Lo directo:** en la misma consulta, `SUM(...) FILTER (WHERE nivel = 1)` en
  cada grupo y `FILTER (WHERE nivel = 2)` en cada categoría dan lo clasificado
  directamente en ellos. El servicio lo devuelve en `directo` solo si la línea
  tiene también hijos (contrato, `LineaDesglose`).
- **Porcentajes** con `round(100 * importe / total, 2)` sobre `NUMERIC`, y el
  total con una función de ventana sobre las filas de grupo, como en D-46.
- **Orden** con `ROW_NUMBER()` por nivel: importe descendente, `orden` del
  catálogo y nombre (RN-032).
- **El servicio solo anida** las filas en el árbol por sus códigos. No suma ni
  resta nada.
- **Prueba de CE-016:** para cada temporalidad y un periodo elegido, el total
  del desglose coincide con el de `/analisis/grupos`, y en cada línea los
  importes de `hijos` y `directo` suman el suyo, comprobado en la base con
  `NUMERIC`.

**Descartado.** Sumar en el servicio a partir de las subcategorías: rompe
D-24.

---

## D-52 · El tablón guarda su estado en la dirección

**Contexto.** RF-225 pide que, al recargar con el tablón abierto, se conserven
el tipo y el periodo, también en el gráfico de debajo.

**Decisión.**

- El tablón es una ruta hija de la pantalla principal, como las demás ventanas
  (D-41), con parámetros de consulta: `tipo` (`gasto` o `ingreso`),
  `temporalidad` (`trimestral`, `mensual` o `diaria`), `desde` y `hasta` con la
  forma de cada temporalidad (`2025-T3`, `2026-01` o `2026-11-05`).
- **Ningún dato más**: ni importes ni identificadores (RF-225).
- Al abrir la ruta, una función pura de `shared/ventanas-analisis.ts`
  interpreta y valida los parámetros contra RN-031, con el día del dispositivo
  y la fecha más antigua. Si algo no vale, gastos con mensual y su periodo por
  defecto, sin mensaje (DESIGN §8.26).
- El almacén de análisis toma esos valores, así que el gráfico de debajo queda
  en «Análisis por grupo» con el mismo tipo y periodo.
- Las ventanas de `ventanas-analisis.ts` siguen calculándose con la conversión
  local de `shared/fechas.ts` (D-40, D-46).

**Descartado.** `sessionStorage`: guarda estado de la interfaz fuera de la
dirección, no sobrevive a abrir el enlace en otra pestaña y contradice que el
periodo no se recuerde (RF-222).

---

## D-53 · Migrar y sembrar con una etapa `migrador`

**Contexto.** EM-024 y DP-124. La imagen de la API no puede migrar ni sembrar:
D-31 le quita a propósito la CLI de Prisma y no lleva `ts-node`.

**Alternativas:**

| Opción | A favor | En contra |
|---|---|---|
| **Etapa `migrador` en el `Dockerfile` de la API** | Sirve en cualquier alojamiento que ejecute contenedores, también como `Job` o `initContainer` de Kubernetes. Usa las mismas migraciones y la misma siembra que la imagen | Una imagen más que construir |
| Migrar al arrancar la API | Nada más que construir | Varias réplicas migrarían a la vez; devuelve a la imagen el utillaje que D-31 quitó |
| Un paso de CI | Automático y con registro | No hay CI de despliegue, y lo ataría a un proveedor antes de elegirlo en la V7 |

**Decisión.**

- Nueva etapa `migrador` en `apps/api/Dockerfile`, **a partir de `builder`**,
  que ya tiene la CLI de Prisma, las migraciones, `ts-node` y la siembra.
  Ejecuta `prisma migrate deploy` y, si termina bien, `prisma db seed`, y acaba.
  **No se compila la siembra aparte**: la etapa `builder` ya la puede ejecutar,
  y el migrador no se publica ni se queda corriendo.
- La etapa final de la API no cambia (D-31).
- **Uso:** `docker build --target migrador` y `docker run --rm` con
  `DATABASE_URL` y `DATABASE_URL_UNPOOLED` (la directa, sin `-pooler`). Nunca
  `migrate reset`.
- **El procedimiento** se escribe en el `README.md`, con la copia previa del
  Principio X: antes de migrar una base con datos reales, se crea una **rama de
  copia** en Neon y se anota cómo restaurarla. En la V6 no hay datos reales, así
  que se documenta pero no se usa.
- **Criterio (CE-018):** siguiendo solo el `README.md`, una base vacía queda
  migrada y sembrada, y la API responde sin errores a las rutas de catálogo. Se
  comprueba primero en local, con una base vacía de Docker.

---

## D-54 · Preparar las bases de Neon

**Contexto.** DP-125 y DP-126: las dos bases de Neon, desarrollo y producción,
listas al cerrar la V6, sin que el desarrollo diario ni las pruebas las toquen.

**Decisión.**

- **Al final de la V6**, en una tarea propia, después de comprobar CE-018 en
  local.
- **Primero se mira** (CA-V6-13): con consultas de solo lectura, cuántas
  personas usuarias, movimientos y migraciones aplicadas tiene cada base. Se
  informa a la responsable.
- **Se vacía con su confirmación expresa**, una para cada base, con
  `prisma migrate reset --force` lanzado desde el migrador. Rehace el esquema
  con todas las migraciones y ejecuta la siembra. Si la consulta anterior
  muestra algo que conservar, antes se crea una rama de copia.
- **Orden:** desarrollo, validación de la aplicación en local contra ella
  (S-06) y, solo después, producción.
- **Producción queda solo con los catálogos.** Se comprueba con consultas de
  solo lectura: migraciones aplicadas, número de categorías, monedas y países,
  y cero personas usuarias y movimientos (CE-019). No se arranca la aplicación
  contra ella.
- **Las cadenas de conexión de Neon no van en el `.env`.** Se pasan al
  contenedor como variables de entorno de la sesión de la terminal, y se borran
  al cerrarla. Así `pnpm test` nunca puede llegar a Neon. Para validar la
  aplicación contra desarrollo, la API se arranca con esas variables en la misma
  terminal.
- **Recomendación:** el `.env` de la raíz guarda hoy, comentadas, las cadenas
  de desarrollo y de producción de Neon. Conviene sacarlas de ahí, sobre todo
  la de producción, y guardarlas en el gestor de contraseñas. El fichero es de
  la responsable y no se toca sin su visto bueno.

---

## D-55 · Un solo servicio `db` para las dos composiciones

**Contexto.** DP-128: `docker-compose.completo.yml` copia el servicio `db` de
`docker-compose.yml`, y heredar de este arrastraría el puerto publicado.

**Decisión.**

- Nuevo `docker-compose.db.yml` con el servicio `db` (imagen, nombre de
  contenedor, variables y volumen) **sin `ports`**, y el volumen
  `postgres_data`.
- `docker-compose.yml` lo hereda con `extends` y añade el puerto.
  `docker-compose.completo.yml` lo hereda sin añadir nada.
- Los dos declaran `postgres_data` arriba, como ahora: `extends` no hereda los
  volúmenes de nivel superior. El nombre del proyecto no cambia, así que el
  volumen y sus datos son los mismos.
- **Comprobación:** `docker compose config` y
  `docker compose -f docker-compose.completo.yml config` muestran el mismo
  servicio `db` que hoy, salvo el puerto, y la base de desarrollo conserva sus
  datos.

**Descartado.** `include`, que trae el servicio tal cual y no deja añadir el
puerto en un solo fichero sin volver a definirlo.

---

## Revisiones de decisiones anteriores

### D-11 · Angular 21 — Revisión V6

Se mantiene la 21 en la V6 y la V7. La actualización a la 22 se hace después de
publicar y antes de junio de 2027 (DP-119). `ngx-echarts` 22 va con ella.

### D-24 · Totales calculados en SQL — Revisión V6

Se amplía al desglose por niveles y a sus porcentajes (D-51). **Excepción**
(constitución 1.4.0): la celda de un importe en un fichero Excel es un número,
convertido solo en `celdaImporte` (D-50).

### D-30 · Composición completa — Revisión V6

El servicio `db` deja de copiarse y se hereda de `docker-compose.db.yml`
(D-55). Lo demás no cambia.

### D-31 · Poda de la imagen de la API — Revisión V6

La imagen de la API no cambia. El utillaje para migrar y sembrar vive en una
etapa aparte, `migrador`, que no se despliega como servicio (D-53).

### D-46 · Consultas de análisis — Revisión V6

La ventana la elige la persona (RN-026, RF-219). Los límites del servidor (8
trimestres, 24 meses, 62 días; 731 días en el reparto) no cambian. Los de RN-031
son más estrictos y los aplica el cliente: no protegen ningún dato. La fecha
más antigua sale de `GET /movimientos/fecha-mas-antigua`, con `MIN` sobre el
índice que ya existe.

---

## Decisiones aplazadas

Se añaden a las de los `research.md` anteriores.

| Cuestión | Motivo | Cuándo |
|---|---|---|
| Quién lanza el proceso programado en producción (D-45) | Depende del despliegue | V7 |
| Comprobar el proceso con varias réplicas reales | Depende del despliegue | V7 |
| Retirar CORS de la API (D-29) | Depende del despliegue | V7 |
| Lanzar el migrador desde el orquestador (`Job` o `initContainer`) | Depende del despliegue | V7 |
| Angular 22 y `ngx-echarts` 22 | DP-119 | Después de la V7, antes de junio de 2027 |
