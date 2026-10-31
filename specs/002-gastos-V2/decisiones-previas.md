# Decisiones previas — App de Control de Gastos, V2

**Feature:** `002-gastos-v2`
**Estado:** cerrado; volcado en `spec.md` y en los documentos técnicos de la V2
**Fecha:** 2026-10-28
**Documentos de referencia:** `specs/constitution.md` y `specs/001-gastos-V1/`
(`spec.md`, `research.md`, `data-model.md`)

> **Registro histórico.** Todas estas decisiones ya están volcadas en `spec.md`
> y en los documentos técnicos de la V2. Este fichero no se edita: se conserva
> porque esos documentos citan sus `DP-NN` como origen y porque guarda el
> razonamiento y las opciones descartadas. **Si algo de aquí contradice a
> `spec.md` o a otro documento de la V2, manda el otro documento.**

> **Qué es este documento.** Recoge las decisiones de producto tomadas por la
> responsable del proyecto antes de redactar la especificación de la V2. **No
> es vinculante por sí mismo**: lo será cuando cada decisión se vuelque como
> requisito en `spec.md` y, si tiene razonamiento técnico, como decisión en
> `research.md`. Hasta entonces no se implementa nada a partir de aquí
> (Principio VIII).

---

## 1. Alcance de la V2

| Funcionalidad | Origen |
|---|---|
| Paginación con desplazamiento continuo en la lista de la pantalla principal | Deuda de la V1 (`plan.md` §13, D-14) |
| Ingresos, con su propio árbol de categorías | Nuevo («Por definir» en `spec.md` §9 de la V1) |
| Categorías personalizadas por la persona usuaria | Aplazado a V2+ en la V1 |
| Duplicar un gasto o un ingreso | Nuevo |
| Rediseño de la pantalla principal para contemplar los ingresos | Nuevo |

**Cambio de alcance (2026-10-27).** Los gastos e ingresos recurrentes salen de
la V2 y entran las categorías personalizadas. Los recurrentes quedan
registrados en `specs/003-gastos-V3/pendientes-futuras-versiones.md`, para
revisarlos cuando la aplicación se vaya a publicar en internet.

Lo que no está en esta tabla sigue fuera de alcance y está inventariado en ese
mismo documento.

**Los hallazgos EM-001 a EM-039 de la V1** se corrigen en paralelo, sobre la
V1, y no forman parte de la V2. La V2 parte de la base ya corregida.

---

## 2. Decisiones

### 2.1 Dominio y modelo de datos

- **DP-01 · Una sola tabla de movimientos.** Gastos e ingresos se guardan en la
  misma tabla, con una columna de tipo (`gasto` / `ingreso`). El importe sigue
  siendo siempre estrictamente positivo; el tipo decide si suma o resta.
  Descartadas: dos tablas separadas (la lista mezclada exigiría `UNION` y
  complicaría la paginación) e importes con signo (rompe RN-009 y la
  restricción `chk_importe_positivo`).
- **DP-02 · El dominio se renombra a «movimiento».** `f_gasto` pasa a
  `f_movimiento`, sus columnas a `*_movimiento`, la ruta `/gastos` a
  `/movimientos`, y lo mismo en el código y en `packages/shared`. Exige una
  migración que renombre y marque los registros existentes como `tipo = gasto`,
  y un contrato nuevo.
- **DP-03 · Moneda.** El ingreso hereda la moneda del perfil igual que el gasto
  (RF-078, D-08). Se da por hecho; no se ha planteado otra cosa.

- **DP-51 · Se elimina el sexo de la aplicación.** El campo no aporta valor y
  resulta extraño a las personas usuarias. Desaparece del alta (RF-011), del
  perfil (RF-100, RF-104), de la base de datos (`f_usuario.cod_sexo` y el
  catálogo `d_sexo`), del contrato y de `packages/shared`. Quedan sin objeto
  el debate sobre «No binario» y la ruta `/sexos` aplazada en EM-017. Decidido
  el 2026-10-31.

### 2.2 Categorías de ingreso del sistema

- **DP-04 · Árbol propio.** Los ingresos tienen su propio árbol dentro de
  `d_categoria`, distinguido por una columna de tipo. Mismas reglas que el de
  gastos: hasta tres niveles, el primero obligatorio, selección en cascada y
  filtros que incluyen los descendientes (RN-004, RN-013).
- **DP-05 · Catálogo de ingresos.** En `categorias_ingresos.json` v1.0 de esta
  misma carpeta, revisado por la responsable del proyecto y cerrado el
  2026-10-30: 9 categorías de nivel 1 y 29 de nivel 2. El sistema no define nivel 3: lo
  crea cada persona si lo necesita.
- **DP-36 · Catálogo de gastos revisado.** En `categorias_gastos.json` v2.0 de
  esta misma carpeta, revisado por la responsable del proyecto y cerrado el
  2026-10-30: 14 categorías de nivel 1, 65 de nivel 2 y 105 de nivel 3.
  - Los códigos se han renumerado por completo según el nuevo orden de
    presentación (DP-38). No guardan correspondencia con los de la V1.
  - Los `code` de texto se han regenerado con un esquema uniforme: tres letras
    por nivel y, en el nivel 3, el número de orden.
- **DP-37 · El ahorro sigue siendo gasto.** «Finanzas y seguros > Ahorro e
  inversión» se mantiene como gasto y cuenta en el balance: el balance mide el
  dinero que entra y sale. El rescate se registra como ingreso, en
  «Inversiones y ahorro > Rescate de planes y fondos». Descartados un tercer
  tipo de movimiento («traspaso») y las categorías excluidas de los indicadores.
- **DP-38 · El catálogo de gastos se puede rehacer antes de publicar.** La
  aplicación solo existe en entorno local, sin clientes y con datos de prueba
  (2026-10-28). Por eso, en la V2 el catálogo de gastos del sistema se puede
  renumerar, mover nodos y eliminarlos en lugar de desactivarlos.
  - La regla «los códigos de categoría son permanentes» (`AGENTS.md`,
    `data-model.md`) se suspende **solo para esta reorganización** y vuelve a
    aplicar desde la primera publicación con datos reales. Hay que reflejarlo
    en esos dos documentos al redactar la V2.
  - La base de datos actual se limpia: los datos de prueba desaparecen, así que
    no hace falta una tabla de correspondencia entre los códigos de la V1 y los
    nuevos.
  - El cambio se hace igualmente con una **migración versionada** (Principio
    VII), que reconstruye el catálogo. No se hace a mano ni con SQL suelto.
  - `prisma migrate reset` sigue necesitando confirmación expresa cada vez que
    se vaya a ejecutar (`AGENTS.md`).
  - Antes hay que confirmar que ninguna rama de Neon tiene datos que deban
    conservarse.
- **DP-39 · Una categoría se elige por la finalidad del gasto.**
  - El transporte del día a día va en Transporte; el de vacaciones, en Viajes y
    vacaciones.
  - Las suscripciones de entretenimiento van en Ocio y cultura; las
    herramientas, en Compras y servicios digitales.

  El criterio figura también en el propio catálogo (`nota_criterio`).
- **DP-06 · Códigos.** Mismo esquema que gastos (`N1·10000 + N2·100 + N3`), con
  el nivel 1 de ingresos a partir de 50: el primer código es `500000`. Los
  códigos son permanentes, como en la V1.

### 2.3 Categorías personalizadas

**Creación y estructura**

- **DP-07 · Cualquier nivel.** Una persona puede crear categorías propias de
  gasto y de ingreso en cualquier nivel, también en el 1.
  - La madre de una categoría propia puede ser una categoría del sistema o una
    propia de la misma persona, siempre del mismo tipo. Una propia de nivel 1
    puede tener hijas propias de nivel 2, y estas, de nivel 3.
  - Nunca puede colgar de una categoría de otra persona (DP-13).
- **DP-08 · Las del sistema no se tocan.** No se pueden renombrar, mover,
  ocultar ni borrar. Son iguales para todas las personas.
- **DP-09 · Códigos de las propias.** Salen de una secuencia que empieza en
  `10.000.000`. No codifican su posición en el árbol, de modo que moverlas no
  cambia el código, y un código borrado no se reutiliza nunca.
  - El código viaja tal cual por la API, sin identificador opaco (a
    diferencia de DP-45). Se acepta que deje intuir cuántas categorías propias
    existen en el sistema: es un dato menos sensible que el volumen de
    movimientos, y el acceso sigue protegido por DP-13 (decidido el
    2026-10-30).
- **DP-10 · Nombres.** Dos categorías hermanas no pueden llamarse igual, sin
  distinguir mayúsculas ni acentos. Cuentan las del sistema y las propias
  activas. En ramas distintas sí se puede repetir.
- **DP-11 · Límite.** Máximo de 100 categorías propias por persona y por tipo.
  Al llegar al límite se avisa.
- **DP-12 · Icono.** Solo las categorías de nivel 1 tienen icono; las de nivel
  2 y 3, del sistema o propias, heredan el de su nivel 1, como en la V1. Las
  propias de nivel 1 llevan un icono que la persona elige de una lista cerrada
  (DP-32). Supone revisar D-17, como la propia decisión preveía: el
  identificador del icono pasa a guardarse en la categoría.

  Se valoró dar icono también al nivel 2 y se descartó por ahora (2026-10-28).
  El motivo no es el rendimiento, que no se ve afectado (unos 120 iconos son
  ~21 KB, descargados una vez), sino el coste de diseñar entre 80 y 100 iconos
  que se distingan entre hermanas.
- **DP-13 · Aislamiento.** Una categoría propia solo la ve y la usa quien la
  creó. Una ajena se trata como inexistente (`404`, Principio I).

**Modificación**

- **DP-14 · Renombrar.** Permitido, con la regla de DP-10.
- **DP-15 · Mover a otra madre.** Permitido con estas reglas:
  - la rama resultante no puede superar los tres niveles;
  - solo dentro del árbol de su tipo: una de gasto no pasa a ingresos;
  - nunca bajo una categoría desactivada;
  - una propia de nivel 2 o 3 puede quedarse sin madre y pasar a nivel 1.

  Los movimientos se mueven con la categoría a la nueva rama, y los acumulados
  de las ramas afectadas cambian en consecuencia (RN-013).

**Eliminación**

- **DP-16 · Borrado definitivo si la rama está vacía.** Si ni la categoría ni
  ninguna de sus descendientes tiene movimientos, se borra definitivamente con
  toda su rama.
- **DP-17 · Recategorizar o desactivar si hay movimientos.** Si algún punto de
  la rama tiene movimientos, se ofrece recategorizarlos. Es todo o nada:
  - si se recategorizan todos, la rama queda vacía y se borra definitivamente;
  - si no, la rama entera se desactiva.
- **DP-18 · Qué significa desactivar.**
  - la categoría y su rama dejan de ofrecerse para movimientos nuevos;
  - los movimientos existentes la conservan y se siguen mostrando con ella;
  - sigue apareciendo en los filtros de la lista mientras tenga movimientos;
  - se puede reactivar desde la gestión de categorías. Si entretanto se creó
    una hermana activa con el mismo nombre, se pide renombrarla antes.
- **DP-19 · Garantía en la base de datos.** La clave foránea del movimiento
  hacia la categoría es `RESTRICT`: es el motor, no solo el servicio, quien
  impide borrar una categoría con movimientos. Comprobar y borrar en dos pasos
  separados dejaría una carrera si entra un movimiento entre ambos.

**Gestión**

- **DP-20 · Pantalla «Mis categorías».** Accesible desde el menú de perfil.
  Muestra solo las categorías propias de la persona, agrupadas en gastos e
  ingresos; las del sistema no aparecen. Las categorías no se crean desde el
  formulario de alta del movimiento.
- **DP-43 · Estado vacío de «Mis categorías» y alta de categoría.**
  - Sin ninguna categoría propia, la pantalla muestra solo un bloque de estado
    vacío: un mensaje informativo sobre lo que se puede hacer y el botón
    «Crear categoría personalizada».
  - El botón lleva a un formulario de alta de categoría. Su primer campo es el
    tipo, gasto o ingreso, y después pide el resto de datos:
    - nombre (DP-10);
    - categoría madre, opcional: sin madre es de nivel 1. Solo se ofrecen
      categorías activas del tipo elegido que dejen la nueva en el nivel 3 como
      máximo (DP-15);
    - icono, solo si queda en nivel 1 (DP-12).

    Campos confirmados por la responsable del proyecto el 2026-10-30.
- **DP-44 · Una rama entera en un solo alta.** En el mismo formulario se
  pueden añadir subcategorías a la categoría que se está creando, y
  subcategorías de estas, antes de guardar. Por ejemplo, «Tiendas» de nivel 1
  con su hija «Perfumería» de nivel 2.
  - Toda la rama hereda el tipo elegido al principio.
  - La rama no puede superar el nivel 3, contando desde donde cuelga la
    categoría raíz: si cuelga de una de nivel 2, no admite subcategorías.
  - Solo la raíz pide icono, y solo si queda en nivel 1 (DP-12).
  - La regla de nombres (DP-10) se aplica dentro de la propia rama y frente a
    las categorías que ya existen.
  - El límite de DP-11 cuenta todas las categorías de la rama.
  - Se guarda en una sola transacción: o se crea la rama entera o no se crea
    nada. Si una subcategoría no es válida, el error indica cuál.

### 2.4 Movimientos

- **DP-21 · Cambiar el tipo al editar.** Permitido. Al cambiarlo se descarta la
  categoría y hay que elegir una del otro árbol.
- **DP-22 · Editar con categoría desactivada.** Si no se toca la categoría, se
  conserva al guardar. Si se cambia, solo se ofrecen categorías activas.
- **DP-46 · Categorías en el detalle según el nivel asignado.**
  - En **modo consulta** (RF-090) solo se muestran los niveles de categoría
    que el movimiento tiene asignados. Si solo tiene nivel 1, se ve solo ese;
    si llega al nivel 2 o al 3, se ven los niveles hasta ahí.
  - En **modo edición** (RF-091) se muestran siempre los tres selectores en
    cascada, para poder añadir, cambiar o quitar niveles (RF-071 a RF-073).
- **DP-23 · Duplicar.**
  - Se ofrece desde el menú de acciones de cada elemento de la lista.
  - Crea la copia directamente, sin pasar por el formulario, con la fecha del
    día actual y el resto de datos del original.
  - Tras duplicar, la lista vuelve al primer bloque **conservando** la búsqueda
    y los filtros activos, y los indicadores se recalculan.
  - No se ofrece si la categoría del movimiento está desactivada: la opción
    aparece deshabilitada con un aviso.
- **DP-45 · Identificador opaco del movimiento.** El identificador secuencial
  del movimiento no sale nunca de la API, porque un número correlativo deja
  intuir cuántos movimientos hay en el sistema y facilita probar otros.
  - Cada movimiento tiene además un identificador público aleatorio (UUID),
    único e inmutable. Es el que aparece en la URL del detalle y de la
    edición, en las rutas de la API (`/movimientos/{uuid}`) y en las
    respuestas.
  - El identificador secuencial sigue siendo la clave primaria interna.
  - Recargar, volver atrás y abrir el enlace directamente siguen funcionando.
  - El aislamiento no cambia: un identificador ajeno o inexistente responde
    `404` (Principio I, RF-097).
  - Descartados: quitar el identificador de la URL (se pierde al recargar) y
    ofuscar el número (es reversible: apariencia, no seguridad).
  - Resuelve **BU-004**, detectada por usuarios de prueba en la V1. El cursor de
    paginación sigue DP-25: usa el identificador público, no el interno
    codificado como proponía el análisis del 2026-10-29 (decidido el
    2026-10-31).

### 2.5 Lista de la pantalla principal

- **DP-24 · Desplazamiento continuo.** El siguiente bloque se carga al llegar
  al final de la lista, sin botón «Ver más» (cambia RF-053).
- **DP-25 · Paginación por cursor.** Sustituye a `limite` + `desplazamiento`
  (revisa D-14). El orden de tres criterios de RF-050 se mantiene y es la base
  del cursor. Con cursor, la consistencia de la paginación deja de depender de
  RF-066, lo que permite duplicar sin forzar la recarga completa.
  - Por DP-45, el tercer criterio de orden y del cursor es el identificador
    público, no el secuencial. Basta con que sea único y estable: el desempate
    por momento de registro ya lo da `created_at` (RF-050).
- **DP-26 · RF-066 se mantiene para alta, edición y baja.** Al volver a la
  pantalla principal tras esas tres operaciones se siguen descartando búsqueda
  y filtros. Duplicar es la única escritura que los conserva (DP-23). La
  diferencia es deliberada.
- **DP-27 · Filtro por tipo.** Nuevo filtro: Todos / Gastos / Ingresos. Con un
  tipo elegido, los filtros de categoría muestran solo el árbol de ese tipo.
- **DP-47 · Lista agrupada por día.** Los movimientos de la lista se agrupan
  por `fecha_movimiento`, con una cabecera por día encima de su grupo.
  - La cabecera muestra siempre la fecha completa, en formato «24 oct 2026»,
    sin «Hoy» ni «Ayer». Solo la fecha: sin totales por día.
  - El orden sigue siendo el de RF-050; la agrupación no lo cambia.
  - Con el desplazamiento continuo (DP-24), un día puede quedar partido entre
    dos bloques. En ese caso los movimientos del bloque nuevo se añaden al
    grupo ya pintado, sin repetir la cabecera.
  - La cabecera es un encabezado real para los lectores de pantalla, no solo
    texto con estilo.
  - De la imagen de referencia se toma solo la agrupación. Iconos, colores y
    forma de los elementos siguen `DESIGN.md`, que no admite emojis como
    iconos (DP-31).
- **DP-28 · Indicador de tipo.** Cada elemento muestra si es gasto o ingreso.
  Su forma concreta se define en `DESIGN.md` (DP-31).
- **DP-40 · La búsqueda textual cubre las categorías propias.** Igual que en
  la V1 (RF-054), la búsqueda opera sobre la descripción del movimiento y sobre
  los nombres de su categoría y de todas sus ascendientes. En la V2 esto
  incluye por igual las categorías del sistema y las propias.
  - Cuentan también las categorías propias desactivadas: el movimiento las
    conserva (DP-18) y debe poder encontrarse por ellas.
  - Se mantiene RF-065: la búsqueda no distingue mayúsculas, minúsculas ni
    acentos.
  - Una persona nunca encuentra resultados a través de categorías de otra,
    porque la búsqueda solo recorre sus propios movimientos (Principio I).

### 2.6 Pantalla principal

- **DP-29 · Indicadores.**
  - Vista principal: ingresos, gastos y balance del mes en curso.
  - Debajo, como información complementaria: ingresos, gastos y balance del
    año en curso.
  - Sustituyen a los dos acumulados de RF-030. El balance es ingresos menos
    gastos y puede ser negativo.
- **DP-30 · Alta.** Un único botón que despliega dos opciones, «Gasto» e
  «Ingreso», y abre el formulario con el tipo ya fijado.
- **DP-41 · Presentación del balance.**
  - **Color neutro.** El balance va en `on-surface`, sea positivo o negativo;
    lo distingue solo el signo. Un balance negativo no es un error: `error`
    sigue reservado a las acciones destructivas y no se crea ningún token
    nuevo. Tampoco depende del color, lo que favorece la accesibilidad.
  - **Siempre con signo.** Positivo, `+1.234,56 €`; negativo, `−1.234,56 €`,
    con el signo menos tipográfico (U+2212), que se alinea con las cifras
    tabulares. El cero se muestra `0,00 €`, sin signo (RF-032).
  - **El signo es exclusivo del balance.** Los indicadores de ingresos y de
    gastos y los importes de la lista van sin signo, porque el importe es
    siempre positivo (DP-01). En la lista, el tipo lo muestra el indicador de
    DP-28.
  - **El balance lo calcula el backend.** El frontend no puede restar dos
    importes sin convertirlos a número (Principio III). La API devuelve
    ingresos, gastos y balance como cadenas decimales exactas, con el balance
    ya con signo, y el frontend solo lo formatea.
- **DP-42 · Estado vacío.**
  - Se muestra solo cuando la persona **no tiene ningún movimiento**, ni gasto
    ni ingreso. Con uno solo de cualquier tipo, la pantalla funciona con
    normalidad. Se mantienen RF-040 a RF-043, ampliados de «gastos» a
    «movimientos»: indicadores a cero, búsqueda y filtros deshabilitados
    (incluido el de tipo) y como única acción el botón de alta con sus dos
    opciones (DP-30).
  - No tener movimientos en el mes en curso **no** es estado vacío: los
    indicadores del mes salen a cero y la lista muestra los movimientos
    anteriores.
  - Si el filtro de tipo no devuelve nada (por ejemplo, «Ingresos» sin haber
    registrado ninguno), se muestra el «sin coincidencias» habitual con
    «Limpiar filtros» (RF-043, RF-059). No hay mensaje propio por tipo.

### 2.7 Diseño

- **DP-31 · Solo `DESIGN.md`.** El diseño de la V2 se resuelve actualizando
  `DESIGN.md`, sin generar pantallas nuevas en `design/`. Tiene que cubrir como
  mínimo:
  - el indicador de gasto o ingreso en la lista;
  - la cabecera de día de la lista agrupada (DP-47);
  - con el filtro de tipo en «Todos», cómo se distinguen dos categorías de nivel
    1 con el mismo nombre en árboles distintos, por ejemplo mostrando su tipo
    (DP-50);
  - la presentación del balance con signo (DP-41), y la regla de §3 que hoy
    niega que existan ingresos;
  - los indicadores del mes y del año;
  - el botón de alta con sus dos opciones;
  - la pantalla «Mis categorías»;
  - la categoría desactivada y la opción de duplicar deshabilitada.
  **Resuelto el 2026-10-31** en `DESIGN.md` §12, sobre maquetas. Lo más
  relevante: el tipo se señala con una flecha y una palabra de color (verde
  `secondary` para ingreso, terracota `primary` para gasto) y nunca con el
  color del importe; el balance es la cifra protagonista de los indicadores;
  una tarjeta por día; y la eliminación de una categoría con movimientos va en
  dos diálogos para mantener la regla de dos botones.
- **DP-32 · Iconos.** Siguen siendo SVG en línea de estilo contorno copiados a
  una constante, sin dependencia nueva (`DESIGN.md` §10). La lista cerrada que
  se ofrece en DP-12 la forman:
  - los iconos de nivel 1 del sistema, de gastos y de ingresos;
  - un conjunto adicional de iconos genéricos, solo para categorías propias.

- **DP-35 · El identificador en la base de datos, el dibujo en el frontend.**
  - Un catálogo `d_icono` (código, nombre, orden) recoge todos los iconos de
    la lista cerrada.
  - Las categorías de nivel 1, del sistema y propias, referencian su icono con
    una columna `cod_icono` y clave foránea a `d_icono`. Así, el motor impide
    asignar un icono que no existe.
  - El SVG sigue en una constante del frontend, indexada ahora por
    `cod_icono` en lugar de por el código de categoría. El identificador va en
    `packages/shared`.
  - Una prueba comprueba que la constante y `d_icono` contienen los mismos
    códigos.

  Descartado: guardar también el SVG en la base de datos y servirlo por
  `GET /iconos`. Era viable (unos 30 iconos, pocos KB, y seguro si se guardan
  trazados `d` pintados con `[attr.d]` en lugar de HTML), pero de coste medio y
  con poca ventaja: añadir un icono exige igualmente una migración, y en el
  monorepo viaja en el mismo commit que la constante (2026-10-28).

### 2.8 Técnicas y transversales

- **DP-33 · Angular 21 durante la V2.** No se migra a la 22. D-11 decía
  revisarlo «antes de abrir la V2»: se mantiene como decisión consciente y se
  registra en el `research.md` de la V2. Soporte de seguridad hasta junio de
  2027.
- **DP-48 · Migraciones incrementales y un reset puntual.** Las migraciones de
  la V1 se conservan y la V2 añade las suyas, escritas para aplicarse sobre una
  base sin movimientos. Ninguna migración borra datos.
  - La limpieza de DP-38 se hace con un único `prisma migrate reset` en el
    entorno local, con confirmación expresa en el momento de ejecutarlo
    (`AGENTS.md`). Borra también los usuarios de prueba, que hay que volver a
    crear.
  - La rama de desarrollo de Neon necesitará el mismo reset. Se hará en la V3
    (anotado en `specs/003-gastos-V3/pendientes-futuras-versiones.md`); hasta
    entonces esa rama sigue con el esquema de la V1.
  - Descartados: limpiar los datos con un `DELETE` dentro de una migración
    (quedaría para siempre en el historial) y sustituir las migraciones de la V1
    por una nueva línea base (se pierde el historial del esquema). Decidido el
    2026-10-31.
- **DP-49 · Las categorías propias viven en `d_categoria`.** Misma tabla que las
  del sistema, con una columna que identifica a su dueña, vacía en las del
  sistema. Así el movimiento tiene una sola clave foránea hacia la categoría, la
  vista plana sigue siendo una y una categoría propia puede colgar de una del
  sistema. Descartada una tabla separada. Decidido el 2026-10-31.
- **DP-50 · «Otros gastos» y «Otros ingresos».** Las categorías de nivel 1
  «Otros» de cada catálogo se renombran a «Otros gastos» (`140000`) y «Otros
  ingresos» (`580000`). Con el filtro de tipo en «Todos» los dos árboles se ven
  a la vez (RF-055, RF-063) y dos «Otros» serían indistinguibles. Es la única
  coincidencia de nivel 1 entre los dos catálogos. El índice de nombres sigue
  incluyendo el tipo (D-22): dos categorías de distinto tipo no son hermanas.
  Una categoría propia podría repetir nombre de nivel 1 en los dos árboles; eso
  se resuelve en `DESIGN.md` (DP-31). Decidido el 2026-10-31.
- **DP-34 · Zona horaria.** «Hoy» es el día local del navegador de quien usa la
  aplicación. Se decidió al resolver EM-033 y aplica también a los indicadores
  de DP-29.

---

## 3. Requisitos y decisiones de la V1 afectados

| Elemento V1 | Qué cambia | Decisión |
|---|---|---|
| RN-005, S-04 | El catálogo deja de ser exclusivo del sistema y de ser fijo durante la ejecución | DP-07 |
| RN-009 | Se mantiene el importe positivo, pero deja de ser cierto que no hay ingresos | DP-01 |
| RF-030 a RF-033 | Nuevos indicadores de mes y año, con balance | DP-29, DP-41 |
| RF-040 a RF-043 | El estado vacío pasa a ser «sin ningún movimiento» | DP-42 |
| RF-011, RF-100, RF-104 | Se retira el sexo del alta y del perfil | DP-51 |
| RF-034, RF-042 | Acceso a alta de gasto e ingreso; acceso a «Mis categorías» desde el perfil | DP-20, DP-30 |
| RF-051 | El elemento de la lista añade el indicador de tipo; la lista se agrupa por día | DP-28, DP-47 |
| RF-053 | «Ver más» pasa a carga continua | DP-24 |
| RF-054, RF-065 | La búsqueda cubre también las categorías propias, activas o desactivadas | DP-40 |
| RF-055, RF-062, RF-063 | Filtro por tipo; los de categoría dependen del tipo | DP-27 |
| RF-060 | El menú de acciones añade duplicar | DP-23 |
| RF-066 | Se mantiene para alta, edición y baja; duplicar es la excepción | DP-26 |
| RF-070 a RF-080 | El formulario sirve para los dos tipos | DP-30 |
| RF-090 a RF-097 | Cambio de tipo y categorías desactivadas en la edición; identificador opaco en la URL; el detalle solo muestra los niveles de categoría asignados | DP-21, DP-22, DP-45, DP-46 |
| RF-050 | El tercer criterio de orden pasa a ser el identificador público | DP-25, DP-45 |
| Todo el vocabulario «gasto» | Pasa a «movimiento» donde aplique a los dos tipos | DP-02 |
| D-07 | La vista plana tiene que incluir las categorías propias; revisar si sigue sin materializarse | DP-07 |
| D-14 | Cursor en lugar de desplazamiento | DP-25 |
| D-17 | El identificador del icono de nivel 1 pasa a ser dato, también en las del sistema; el dibujo sigue en el frontend | DP-12, DP-35 |
| `AGENTS.md`, `CONVENTIONS.md` | Vocabulario de dominio y la regla de no renumerar códigos, que ahora incluye las propias | DP-02, DP-09 |

---

## 4. Cuestiones abiertas

- ~~**CA-V2-01 · Iconos de las categorías de nivel 1 del sistema.**~~
  **Resuelta el 2026-10-31.** Registrados en `DESIGN.md` §10.

  **Gastos: decididos el 2026-10-31.** Los iconos «nuevo» o «cambia» hay que
  dibujarlos con el estilo de `DESIGN.md` §10; el resto ya existe en la V1.
  Los de «cambia» y «nuevo» se han acordado sobre bocetos originales; el SVG
  definitivo se pule al implementarlo.

  | Código | Categoría | Icono | Estado |
  |---|---|---|---|
  | `10000` | Hogar | Casa | V1 |
  | `20000` | Alimentación | Cesta de la compra | V1 |
  | `30000` | Ocio y cultura | Máscaras de teatro | Cambia |
  | `40000` | Compras y servicios digitales | Bolsa de compras | Cambia |
  | `50000` | Finanzas y seguros | Calculadora | Cambia |
  | `60000` | Transporte | Autobús | V1 |
  | `70000` | Cuidado personal | Cabeza de perfil con corazón dentro, cuello corto | Cambia |
  | `80000` | Salud | Corazón con pulso | V1 |
  | `90000` | Educación y desarrollo | Birrete | V1 |
  | `100000` | Hijos y familia | Familia (dos adultos y un niño) | Nuevo |
  | `110000` | Viajes y vacaciones | Avión | V1 |
  | `120000` | Mascotas | Huella | Nuevo |
  | `130000` | Donaciones y solidaridad | Mano con corazón | Nuevo |
  | `140000` | Otros gastos | Círculo discontinuo | V1 |

  El icono por defecto sigue siendo «Recibo», fuera de la lista elegible. Se
  asume que tres iconos llevan corazón (Cuidado personal, Salud y Donaciones):
  en cada uno lo acompaña un elemento distinto.

  **Ingresos: decididos el 2026-10-31.** Todos son nuevos.

  | Código | Categoría | Icono |
  |---|---|---|
  | `500000` | Trabajo | Maletín |
  | `510000` | Actividad profesional | Portátil |
  | `520000` | Inversiones y ahorro | Gráfico ascendente |
  | `530000` | Inmuebles | Llavero: anilla de trazo fino y dos llaves separadas, colgando de ella |
  | `540000` | Prestaciones y ayudas | Mano con moneda |
  | `550000` | Devoluciones y reembolsos | Flecha de retorno |
  | `560000` | Familia, regalos y herencias | Regalo |
  | `570000` | Ventas | Etiqueta |
  | `580000` | Otros ingresos | Círculo discontinuo (el mismo que en gastos) |

  El llavero es la única excepción al trazo uniforme de 1,75 px: su anilla va a
  1,1 px, para que se lea más ligera que las llaves. Queda anotado en
  `DESIGN.md` §10.

- ~~**CA-V2-02 · Iconos genéricos para las propias (DP-32).**~~ **Resuelta el
  2026-10-31.** Doce genéricos: Estrella, Bandera, Marcador, Cartera, Hucha,
  Calendario, Llave inglesa, Hoja, Nota musical, Balón, Taza de café y Bombilla.
  Registrados en `DESIGN.md` §10. Copiar los SVG de una biblioteca libre en
  lugar de dibujarlos queda anotado para versiones futuras
  (`specs/003-gastos-V3/pendientes-futuras-versiones.md`).
- ~~**CA-V2-03 · Búsqueda textual.**~~ **Resuelta el 2026-10-30** en DP-40.

---

## 5. Siguiente paso

Volcar estas decisiones siguiendo el orden de la V1:

```
constitution.md (revisar)  →  spec.md  →  research.md  →  data-model.md
  →  contracts/openapi.yaml  →  plan.md  →  tasks.md
```

`DESIGN.md` se actualiza después de `spec.md` y antes de `tasks.md`, porque es
vinculante para el frontend.
