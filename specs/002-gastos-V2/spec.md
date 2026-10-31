# Especificación funcional — App de Control de Gastos, V2

**Feature:** `002-gastos-v2`
**Versión:** 2.0.0-borrador
**Fecha:** 2026-10-30
**Estado:** borrador, pendiente de revisión por la responsable del proyecto
**Origen:** `spec.md` v1.6.1 de la V1 y `decisiones-previas.md` de esta carpeta

> **Cambios en 2.0.0** — Documento completo y autónomo para la V2. Sustituye al
> `spec.md` de la V1, que queda como histórico. Incorpora ingresos, categorías
> personalizadas, duplicado de movimientos, carga continua de la lista, lista
> agrupada por día, nuevos indicadores con balance e identificadores no
> deducibles en las direcciones. Retira el sexo del alta y del perfil (RF-011).

---

> **Nota sobre este documento.** La especificación describe **qué** hace el
> sistema y **por qué**, nunca **cómo**. No encontrarás aquí nombres de
> frameworks, motores de base de datos, tipos de columna ni mecanismos de
> sesión: todo eso vive en `plan.md`, `research.md` y `data-model.md`.
>
> Todo requisito está redactado para ser **verificable**: debe poder afirmarse
> si se cumple o no, sin margen de interpretación.
>
> **Numeración.** Los requisitos heredados de la V1 conservan su identificador,
> aunque cambie su texto, para que el código y las pruebas que los citan sigan
> siendo válidos. Los nuevos toman identificadores libres. La columna
> **Origen** de cada tabla indica si el requisito se **mantiene**, se
> **modifica**, es **nuevo** o queda **retirado**, y de qué decisión previa
> (`DP-NN`) procede. Un requisito retirado conserva su fila tachada, para que
> su identificador no se reutilice.

---

## 1. Resumen

Aplicación web de control de las finanzas personales, de uso principalmente
móvil y también accesible desde escritorio. Cada persona registra sus **gastos
y sus ingresos**, los clasifica en categorías —las del sistema o las que ella
misma crea— y consulta cuánto ha ingresado, cuánto ha gastado y cuál es su
balance en el mes y en el año en curso.

La V2 amplía el ciclo de la V1 con:

- **ingresos**, con su propio catálogo de categorías;
- **categorías personalizadas** de gasto y de ingreso;
- **duplicado** de un movimiento existente;
- una **pantalla principal rediseñada**, con indicadores de ingresos, gastos y
  balance, y una lista agrupada por día que carga más movimientos al llegar al
  final.

**Vocabulario.** Un **movimiento** es un gasto o un ingreso. Donde la V1 decía
«gasto», la V2 dice «movimiento» si la regla aplica a los dos tipos.

**Esta versión no se hará pública.** Se usará en entornos de prueba, lo que
condiciona algunas exclusiones de alcance recogidas en el apartado 9.

---

## 2. Persona usuaria

Una única figura: **la persona usuaria registrada**. No hay roles,
administradores, cuentas compartidas ni movimientos compartidos entre personas.

Cada persona ve exclusivamente sus propios datos, incluidas sus categorías
personalizadas. No existe en el sistema ninguna vista, informe o consulta que
agregue datos de varias personas.

---

## 3. Historias de usuario

Cada historia es verificable de forma independiente y está priorizada. P1 es
imprescindible para que la aplicación tenga sentido; P3 puede entregarse al
final del ciclo sin bloquear a las anteriores.

---

### HU-1 · Tener una cuenta propia y privada — **P1**

> Como persona que va a registrar información sobre mi dinero, quiero una cuenta
> protegida por contraseña, para que solo yo pueda ver mis movimientos.

*Sin cambios respecto a la V1.*

**Escenarios de aceptación**

1. **Dado** que no tengo cuenta, **cuando** completo el formulario de alta con un
   correo no registrado y una contraseña válida, **entonces** la cuenta se crea y
   accedo directamente a la pantalla principal sin tener que autenticarme de nuevo.
2. **Dado** que el correo que introduzco ya está registrado, **cuando** intento
   darme de alta, **entonces** el sistema me lo indica y no crea ninguna cuenta.
3. **Dado** que tengo cuenta, **cuando** introduzco mis credenciales correctas,
   **entonces** accedo a la pantalla principal.
4. **Dado** que introduzco credenciales incorrectas, **cuando** intento acceder,
   **entonces** el sistema rechaza el intento con un mensaje que no revela si el
   error estaba en el correo o en la contraseña.
5. **Dado** que acumulo varios intentos fallidos consecutivos, **cuando** sigo
   intentándolo, **entonces** el sistema rechaza nuevos intentos temporalmente.
6. **Dado** que tengo sesión iniciada, **cuando** cierro sesión, **entonces**
   vuelvo a la página de presentación y mis datos dejan de ser accesibles.

---

### HU-2 · Registrar gastos e ingresos y saber cómo voy — **P1**

> Como persona que quiere controlar su dinero, quiero anotar lo que gasto y lo
> que ingreso y ver de un vistazo mi balance, para saber dónde estoy sin hacer
> cuentas.

**Escenarios de aceptación**

1. **Dado** que acabo de crear mi cuenta y no tengo ningún movimiento,
   **cuando** entro en la pantalla principal, **entonces** veo los indicadores a
   cero, la lista vacía y una invitación clara a registrar mi primer movimiento.
2. **Dado** que quiero anotar un gasto, **cuando** elijo «Gasto» en el botón de
   alta, completo descripción, importe, fecha y al menos la categoría de primer
   nivel y lo guardo, **entonces** el gasto queda registrado y vuelvo a la
   pantalla principal.
3. **Dado** que quiero anotar un ingreso, **cuando** elijo «Ingreso» en el botón
   de alta y completo el formulario, **entonces** solo se me ofrecen categorías
   de ingreso, el ingreso queda registrado y vuelvo a la pantalla principal.
4. **Dado** que acabo de registrar un movimiento con fecha del mes en curso,
   **cuando** vuelvo a la pantalla principal, **entonces** el indicador de su
   tipo y el balance, del mes y del año, reflejan el importe recién añadido.
5. **Dado** que este mes he gastado más de lo que he ingresado, **cuando** veo
   la pantalla principal, **entonces** el balance del mes aparece con signo
   negativo.
6. **Dado** que intento guardar un movimiento con un importe de cero o negativo,
   **cuando** pulso guardar, **entonces** el sistema lo rechaza indicándome el
   motivo y no se registra nada.
7. **Dado** que registro un movimiento con fecha del año pasado, **cuando** vuelvo
   a la pantalla principal, **entonces** ese importe no aparece en ninguno de los
   indicadores.

---

### HU-3 · Consultar y corregir un movimiento concreto — **P2**

> Como persona que se equivoca al teclear, quiero abrir un movimiento ya
> registrado, ver su detalle y poder corregirlo o eliminarlo.

**Escenarios de aceptación**

1. **Dado** que veo un movimiento en la lista, **cuando** lo selecciono,
   **entonces** veo sus datos en modo consulta, sin posibilidad de modificarlos
   por accidente, y solo los niveles de categoría que tiene asignados.
2. **Dado** que estoy consultando un movimiento, **cuando** activo la edición,
   cambio un dato y guardo, **entonces** el cambio queda registrado y los
   indicadores se actualizan si procede.
3. **Dado** que registré como gasto algo que era un ingreso, **cuando** cambio el
   tipo en la edición, **entonces** se me pide elegir una categoría del árbol de
   ingresos antes de poder guardar.
4. **Dado** que estoy consultando un movimiento, **cuando** activo la edición y
   guardo sin haber modificado nada, **entonces** el sistema no realiza ninguna
   modificación.
5. **Dado** que quiero eliminar un movimiento, **cuando** lo solicito,
   **entonces** el sistema me pide confirmación antes de borrarlo.
6. **Dado** que confirmo la eliminación, **cuando** vuelvo a la lista,
   **entonces** el movimiento ha desaparecido y los indicadores reflejan su
   ausencia.
7. **Dado** que estoy en el detalle de un movimiento, **cuando** miro la
   dirección de la página, **entonces** no contiene ningún número que permita
   deducir cuántos movimientos hay en el sistema.

---

### HU-4 · Encontrar un movimiento entre muchos — **P2**

> Como persona con cientos de movimientos acumulados, quiero recorrerlos por días,
> buscar y filtrar, para localizar lo que necesito sin recorrer la lista entera.

**Escenarios de aceptación**

1. **Dado** que tengo más movimientos de los que caben en un bloque, **cuando**
   llego al final de la lista, **entonces** se cargan los siguientes sin pulsar
   nada y sin perder los que ya estaban.
2. **Dado** que veo la lista, **cuando** la recorro, **entonces** los movimientos
   aparecen agrupados bajo una cabecera con su fecha.
3. **Dado** que escribo un texto en la búsqueda, **cuando** se aplica,
   **entonces** la lista muestra únicamente los movimientos cuya descripción o
   categoría coincida, incluidas mis categorías propias, buscando sobre la
   totalidad de mis movimientos y no solo sobre los visibles.
4. **Dado** que solo quiero ver mis ingresos, **cuando** aplico el filtro de tipo
   «Ingresos», **entonces** la lista muestra solo ingresos y los filtros de
   categoría ofrecen solo categorías de ingreso.
5. **Dado** que tengo filtros aplicados, **cuando** se cargan más resultados,
   **entonces** los filtros se mantienen.
6. **Dado** que tengo varios bloques cargados, **cuando** cambio un filtro o la
   búsqueda, **entonces** la lista vuelve al primer bloque de resultados.
7. **Dado** que una combinación de filtros no devuelve resultados, **cuando** se
   aplica, **entonces** se me indica con claridad que no hay coincidencias, de
   forma distinguible de no tener movimientos en absoluto.

---

### HU-5 · Gestionar mis datos y mi cuenta — **P3**

> Como persona usuaria, quiero consultar y actualizar mis datos personales,
> cambiar mi contraseña y poder eliminar mi cuenta.

**Escenarios de aceptación**

1. **Dado** que accedo a mi perfil, **cuando** lo abro, **entonces** veo mis datos
   en modo consulta, con los campos no modificables claramente diferenciados.
2. **Dado** que edito un dato modificable y guardo, **cuando** vuelvo a consultar
   mi perfil, **entonces** el cambio se ha aplicado.
3. **Dado** que quiero cambiar mi contraseña, **cuando** introduzco la actual
   correctamente y una nueva que cumple los requisitos y es distinta de la
   anterior, **entonces** la contraseña se actualiza y debo volver a autenticarme.
4. **Dado** que introduzco mal la contraseña actual, **cuando** intento
   cambiarla, **entonces** el sistema lo rechaza y la contraseña no cambia.
5. **Dado** que quiero eliminar mi cuenta, **cuando** lo solicito, **entonces** el
   sistema me advierte de que la acción es irreversible y me pide la contraseña.
6. **Dado** que confirmo la eliminación con la contraseña correcta, **cuando** se
   ejecuta, **entonces** mi cuenta, todos mis movimientos y todas mis categorías
   propias desaparecen del sistema y vuelvo a la página de presentación.
7. **Dado** que he eliminado mi cuenta, **cuando** intento darme de alta de nuevo
   con el mismo correo, **entonces** puedo hacerlo sin impedimento.

---

### HU-6 · Organizar mis movimientos con categorías propias — **P2**

> Como persona cuyos gastos e ingresos no encajan del todo en las categorías del
> sistema, quiero crear y gestionar mis propias categorías, para clasificar mis
> movimientos a mi manera.

**Escenarios de aceptación**

1. **Dado** que no he creado ninguna categoría propia, **cuando** abro «Mis
   categorías» desde el menú de perfil, **entonces** veo un mensaje que explica
   lo que puedo hacer y el botón «Crear categoría personalizada».
2. **Dado** que quiero crear «Tiendas» con la subcategoría «Perfumería»,
   **cuando** completo el formulario de alta con las dos y guardo, **entonces**
   se crean ambas en un solo paso.
3. **Dado** que he creado una categoría propia de gasto, **cuando** registro un
   gasto, **entonces** la encuentro en los selectores de categoría junto a las
   del sistema.
4. **Dado** que intento crear una categoría con el mismo nombre que una hermana,
   **cuando** guardo, **entonces** el sistema lo rechaza indicándome el motivo.
5. **Dado** que quiero eliminar una categoría propia sin movimientos, **cuando**
   confirmo, **entonces** desaparece definitivamente.
6. **Dado** que quiero eliminar una categoría propia con movimientos, **cuando**
   lo solicito, **entonces** se me ofrece pasar esos movimientos a otra
   categoría; si acepto, la categoría se borra, y si no, queda desactivada.
7. **Dado** que una categoría está desactivada, **cuando** registro un
   movimiento nuevo, **entonces** no se me ofrece, pero mis movimientos antiguos
   la siguen mostrando y puedo seguir filtrando por ella.
8. **Dado** que otra persona tiene categorías propias, **cuando** uso la
   aplicación, **entonces** no las veo en ningún sitio ni puedo usarlas.

---

### HU-7 · Repetir un movimiento sin volver a escribirlo — **P3**

> Como persona que registra a menudo movimientos parecidos, quiero duplicar uno
> existente, para no tener que rellenar el formulario de nuevo.

**Escenarios de aceptación**

1. **Dado** que veo un movimiento en la lista, **cuando** elijo «Duplicar» en su
   menú de acciones, **entonces** se registra una copia con la fecha de hoy sin
   pasar por ningún formulario.
2. **Dado** que tengo una búsqueda o filtros aplicados, **cuando** duplico un
   movimiento, **entonces** la lista vuelve al principio conservando la búsqueda
   y los filtros, y los indicadores se actualizan.
3. **Dado** que la categoría de un movimiento está desactivada, **cuando** abro
   su menú de acciones, **entonces** la opción de duplicar aparece deshabilitada
   con un aviso que explica el motivo.

---

## 4. Requisitos funcionales

### 4.1 · Presentación y acceso

| ID | Requisito | Origen |
|---|---|---|
| **RF-001** | La página de presentación DEBE mostrar el nombre y el propósito de la herramienta, y ofrecer acceso al alta y a la autenticación. | Se mantiene |
| **RF-002** | La página de presentación DEBE ser accesible sin sesión iniciada. | Se mantiene |
| **RF-003** | Desde la pantalla de autenticación DEBE poder navegarse al alta, y viceversa. | Se mantiene |
| **RF-004** | Cualquier intento de acceder a una pantalla que requiera sesión sin tenerla iniciada DEBE redirigir a la pantalla de autenticación. | Se mantiene |

### 4.2 · Alta de cuenta

| ID | Requisito | Origen |
|---|---|---|
| **RF-010** | El formulario de alta DEBE solicitar: correo electrónico, contraseña, nombre, apellidos, país y moneda. | Se mantiene |
| **RF-011** | ~~El formulario de alta DEBE ofrecer el campo de sexo como opcional.~~ **Retirado en la V2:** la aplicación no solicita, guarda ni muestra el sexo de la persona usuaria. | Retirado · DP-51 |
| **RF-012** | El sistema DEBE rechazar el alta si el correo ya está registrado, indicándolo con claridad. | Se mantiene |
| **RF-013** | El sistema DEBE rechazar el alta si el correo no tiene un formato válido. | Se mantiene |
| **RF-014** | El sistema DEBE rechazar el alta si la contraseña no cumple los requisitos definidos en **RN-001**, indicando cuáles incumple. | Se mantiene |
| **RF-015** | El correo DEBE tratarse sin distinguir mayúsculas de minúsculas a efectos de unicidad y de autenticación. | Se mantiene |
| **RF-016** | Tras un alta correcta, la persona DEBE quedar autenticada sin necesidad de un paso adicional. | Se mantiene |
| **RF-017** | El país y la moneda DEBEN seleccionarse de catálogos cerrados mantenidos por el sistema, cuyas descripciones se presentan en castellano. | Se mantiene |

### 4.3 · Autenticación y sesión

| ID | Requisito | Origen |
|---|---|---|
| **RF-020** | El sistema DEBE permitir autenticarse mediante correo y contraseña. | Se mantiene |
| **RF-021** | Ante credenciales incorrectas, el mensaje NO DEBE permitir distinguir si el fallo estuvo en el correo o en la contraseña. | Se mantiene |
| **RF-022** | Si el fallo se debe a una incidencia del sistema y no a las credenciales, el mensaje SÍ DEBE diferenciarse del anterior. | Se mantiene |
| **RF-023** | El sistema DEBE rechazar nuevos intentos de autenticación tras superar el umbral definido en **RN-002**. | Se mantiene |
| **RF-024** | La sesión DEBE mantenerse activa durante el uso continuado sin requerir autenticación repetida. | Se mantiene |
| **RF-025** | Tras **7 días sin ninguna actividad**, el sistema DEBE requerir autenticación de nuevo. | Se mantiene |
| **RF-026** | Al cerrar sesión, el acceso DEBE quedar revocado de forma efectiva, no solo en el dispositivo actual. | Se mantiene |
| **RF-027** | Al cambiar la contraseña, todas las sesiones activas de esa persona DEBEN quedar invalidadas. | Se mantiene |
| **RF-028** | Si la sesión caduca mientras hay un formulario a medio completar, el sistema DEBE llevar a la pantalla de autenticación. Los datos no guardados se pierden (ver **RN-010**). | Se mantiene |

### 4.4 · Pantalla principal e indicadores

| ID | Requisito | Origen |
|---|---|---|
| **RF-030** | La pantalla principal DEBE mostrar como indicadores principales el total de **ingresos**, el total de **gastos** y el **balance** del **mes en curso**. | Se modifica · DP-29 |
| **RF-031** | Los indicadores DEBEN expresarse en la moneda de la persona usuaria. | Se mantiene |
| **RF-032** | Si no hay movimientos del tipo correspondiente en el periodo, el indicador DEBE mostrar cero, nunca un espacio en blanco ni un mensaje de error. Lo mismo aplica al balance. | Se modifica · DP-29 |
| **RF-033** | Los indicadores DEBEN recalcularse tras cualquier alta, modificación, eliminación o duplicado de un movimiento. | Se modifica · DP-23 |
| **RF-034** | La pantalla principal DEBE ofrecer acceso a: lista de movimientos, alta de movimiento y menú de perfil. | Se modifica · DP-30 |
| **RF-035** | El menú de perfil DEBE ofrecer acceso a los datos personales, a «Mis categorías» y al cierre de sesión. | Se modifica · DP-20 |
| **RF-036** | Debajo de los indicadores del mes, la pantalla principal DEBE mostrar como información complementaria el total de ingresos, el total de gastos y el balance del **año en curso**. | Nuevo · DP-29 |
| **RF-037** | El acceso al alta DEBE ser un único botón que despliega dos opciones, «Gasto» e «Ingreso». Cada opción abre el formulario de alta con ese tipo ya fijado. | Nuevo · DP-30 |
| **RF-038** | El balance de un periodo DEBE ser el total de ingresos menos el total de gastos de ese periodo, y DEBE poder ser negativo (**RN-015**). | Nuevo · DP-29 |
| **RF-039** | El balance DEBE mostrarse siempre con signo: `+` si es positivo y `−` si es negativo. El balance cero DEBE mostrarse sin signo. Los totales de ingresos y de gastos DEBEN mostrarse sin signo. El balance NO DEBE distinguirse de los demás importes por el color. | Nuevo · DP-41 |

### 4.5 · Estado vacío

| ID | Requisito | Origen |
|---|---|---|
| **RF-040** | Cuando la persona no tiene **ningún movimiento** registrado, ni gasto ni ingreso, la pantalla principal DEBE mostrarse con su estructura habitual, con los indicadores a cero y la lista vacía. | Se modifica · DP-42 |
| **RF-041** | En estado vacío, la búsqueda y todos los filtros, incluido el de tipo, DEBEN presentarse deshabilitados. | Se modifica · DP-42 |
| **RF-042** | En estado vacío, la única acción disponible DEBE ser el alta de movimiento, con sus dos opciones (**RF-037**). | Se modifica · DP-42 |
| **RF-043** | El estado vacío DEBE ser visualmente distinguible de un filtrado sin resultados. | Se mantiene |
| **RF-044** | No tener movimientos en el mes en curso NO DEBE considerarse estado vacío: los indicadores del mes muestran cero y la lista muestra los movimientos anteriores. | Nuevo · DP-42 |
| **RF-045** | Si el filtro de tipo no devuelve resultados, DEBE mostrarse el mensaje de "sin coincidencias" de **RF-059**, sin un mensaje propio por tipo. | Nuevo · DP-42 |

### 4.6 · Lista de movimientos

| ID | Requisito | Origen |
|---|---|---|
| **RF-050** | La lista DEBE mostrar los movimientos, gastos e ingresos juntos, ordenados por fecha, del más reciente al más antiguo. Ante movimientos con la misma fecha, el orden DEBE ser determinista y estable entre peticiones sucesivas, aplicando como criterio de desempate el momento de registro. | Se modifica · DP-01 |
| **RF-051** | Cada elemento de la lista DEBE mostrar: el icono de su categoría de nivel 1 (**RN-018**), la descripción, el importe sin signo y un indicador de si es gasto o ingreso. | Se modifica · DP-28 |
| **RF-052** | La lista DEBE cargar inicialmente un bloque de 20 movimientos. | Se mantiene |
| **RF-053** | Al llegar al final de la lista, el sistema DEBE cargar automáticamente el siguiente bloque de 20, sin una acción explícita y sin descartar los ya mostrados. | Se modifica · DP-24 |
| **RF-054** | La lista DEBE ofrecer una búsqueda textual que opere sobre la descripción del movimiento y sobre los nombres de su categoría y de todas sus ascendientes, sean del sistema o propias, activas o desactivadas. | Se modifica · DP-40 |
| **RF-055** | La lista DEBE ofrecer los siguientes filtros: tipo (todos, gastos o ingresos), rango de fechas, categoría de nivel 1, categoría de nivel 2 y categoría de nivel 3. | Se modifica · DP-27 |
| **RF-056** | La búsqueda y los filtros DEBEN aplicarse sobre la totalidad de los movimientos de la persona, no solo sobre los ya cargados en pantalla. | Se mantiene |
| **RF-057** | Modificar la búsqueda o cualquier filtro DEBE reiniciar la carga al primer bloque. | Se mantiene |
| **RF-058** | Cargar el siguiente bloque DEBE conservar la búsqueda y los filtros activos. | Se mantiene |
| **RF-059** | Si la combinación de búsqueda y filtros no devuelve resultados, DEBE mostrarse un mensaje específico de "sin coincidencias". | Se mantiene |
| **RF-060** | Cada elemento de la lista DEBE ofrecer un menú de acciones accesible tanto con cursor como con dedo, con las opciones de eliminar y de duplicar el movimiento. | Se modifica · DP-23 |
| **RF-061** | Seleccionar un elemento de la lista DEBE llevar a la vista de detalle de ese movimiento. | Se mantiene |
| **RF-062** | Filtrar por una categoría DEBE incluir también los movimientos asignados a cualquiera de sus categorías descendientes (ver **RN-013**). | Se mantiene |
| **RF-063** | Los selectores de categoría del filtro DEBEN comportarse en cascada igual que en el formulario de movimiento: cada nivel muestra solo las opciones dependientes del nivel anterior, y cambiar un nivel descarta los inferiores. Con un tipo elegido, solo ofrecen categorías de ese tipo. | Se modifica · DP-27 |
| **RF-064** | Cuando se aplican varios filtros a la vez, o filtros junto con búsqueda textual, todos DEBEN cumplirse simultáneamente. | Se mantiene |
| **RF-065** | La búsqueda textual NO DEBE distinguir mayúsculas de minúsculas ni la presencia de acentos. | Se mantiene |
| **RF-066** | Al volver a la pantalla principal tras registrar, modificar o eliminar un movimiento, la lista DEBE recargarse desde el primer bloque, descartando los bloques ya cargados y los filtros y la búsqueda que estuvieran activos. El duplicado es la excepción (**RF-142**). | Se modifica · DP-26 |
| **RF-067** | Registrar, duplicar o eliminar movimientos entre la carga de un bloque y la del siguiente NO DEBE hacer que un movimiento aparezca repetido ni que se omita uno que ya existía al cargar el primer bloque. | Nuevo · DP-25 |
| **RF-068** | La lista DEBE agrupar los movimientos por fecha, con una cabecera encima de cada grupo que muestre la fecha completa en el formato «24 oct 2026». La cabecera NO DEBE mostrar totales del día. | Nuevo · DP-47 |
| **RF-069** | Si los movimientos de un mismo día llegan en dos bloques distintos, DEBEN mostrarse en un único grupo, sin repetir la cabecera. La cabecera DEBE ser identificable como encabezado por las tecnologías de asistencia. | Nuevo · DP-47 |

### 4.7 · Alta de movimiento

| ID | Requisito | Origen |
|---|---|---|
| **RF-070** | El formulario de alta DEBE solicitar: descripción, importe, fecha y categoría. | Se mantiene |
| **RF-071** | La categoría DEBE seleccionarse mediante una jerarquía de hasta tres niveles, en la que **el primer nivel es obligatorio** y los niveles segundo y tercero son opcionales. Solo DEBEN ofrecerse categorías activas del tipo del movimiento, del sistema y propias de la persona. | Se modifica · DP-04, DP-18 |
| **RF-072** | Los niveles segundo y tercero DEBEN mostrar únicamente las opciones que dependan de la selección del nivel anterior. | Se mantiene |
| **RF-073** | Cambiar la selección de un nivel DEBE descartar las selecciones de los niveles inferiores. | Se mantiene |
| **RF-074** | El importe DEBE ser estrictamente mayor que cero. | Se mantiene |
| **RF-075** | El importe DEBE admitir dos decimales. Si se introducen más, el sistema DEBE redondearlo a dos decimales conforme a **RN-012** en lugar de rechazarlo. | Se mantiene |
| **RF-076** | La fecha DEBE proponerse por defecto como la del día actual. El día actual es el del dispositivo de la persona usuaria. | Se mantiene |
| **RF-077** | La fecha máxima seleccionable DEBE ser el día actual del dispositivo de la persona usuaria. El selector NO DEBE permitir elegir fechas posteriores. Si llegan por cualquier otra vía, el sistema DEBE rechazar las fechas que sean futuras en cualquier lugar del mundo. | Se mantiene |
| **RF-078** | La moneda del movimiento DEBE heredarse de la persona usuaria sin solicitarse en el formulario. | Se modifica · DP-03 |
| **RF-079** | El formulario DEBE ofrecer cancelar el alta y volver sin registrar nada. | Se mantiene |
| **RF-080** | Tras un alta correcta, el sistema DEBE volver a la pantalla principal. | Se mantiene |
| **RF-081** | El tipo del movimiento lo DEBE determinar la opción elegida en el botón de alta (**RF-037**). El formulario DEBE mostrar el tipo y NO DEBE permitir cambiarlo durante el alta. | Nuevo · DP-30 |
| **RF-082** | El formulario NO DEBE ofrecer crear categorías. Las categorías propias se crean desde «Mis categorías» (**RF-150**). | Nuevo · DP-20 |

### 4.8 · Detalle, edición y baja de movimiento

| ID | Requisito | Origen |
|---|---|---|
| **RF-090** | La vista de detalle DEBE mostrar todos los datos del movimiento en modo consulta, incluido su tipo, con los campos no modificables. De la categoría DEBE mostrar solo los niveles que el movimiento tiene asignados. | Se modifica · DP-46 |
| **RF-091** | La vista de detalle DEBE ofrecer activar la edición, lo que habilita los campos modificables. En edición DEBEN mostrarse siempre los tres niveles de selección de categoría. | Se modifica · DP-46 |
| **RF-092** | La edición DEBE aplicar exactamente las mismas validaciones que el alta. | Se mantiene |
| **RF-093** | Al guardar una edición sin cambios reales, el sistema NO DEBE realizar ninguna modificación. | Se mantiene |
| **RF-094** | La vista de detalle DEBE ofrecer eliminar el movimiento. | Se mantiene |
| **RF-095** | Toda eliminación de un movimiento DEBE requerir confirmación explícita. | Se mantiene |
| **RF-096** | Tras eliminar un movimiento, el sistema DEBE volver a la lista actualizada. | Se mantiene |
| **RF-097** | Si se intenta acceder al detalle de un movimiento inexistente o ajeno, el sistema DEBE responder como si no existiera, sin revelar cuál de los dos casos es. | Se mantiene |
| **RF-098** | La edición DEBE permitir cambiar el tipo del movimiento. Al cambiarlo, la categoría DEBE descartarse y no DEBE poder guardarse hasta elegir una del árbol del nuevo tipo. | Nuevo · DP-21 |
| **RF-099** | Si la categoría del movimiento está desactivada, la edición DEBE conservarla mientras no se cambie. Si se cambia, solo DEBEN ofrecerse categorías activas. | Nuevo · DP-22 |

### 4.9 · Perfil

| ID | Requisito | Origen |
|---|---|---|
| **RF-100** | El perfil DEBE mostrar: correo, nombre, apellidos, país, moneda y fecha de alta. | Se modifica · DP-51 |
| **RF-101** | Los datos DEBEN presentarse inicialmente en modo consulta. | Se mantiene |
| **RF-102** | El correo NO DEBE ser modificable (ver **RN-006**). | Se mantiene |
| **RF-103** | La moneda NO DEBE ser modificable (ver **RN-007**). | Se mantiene |
| **RF-104** | Nombre, apellidos y país DEBEN ser modificables. | Se modifica · DP-51 |
| **RF-105** | La acción de guardar DEBE estar disponible únicamente cuando haya cambios pendientes. | Se mantiene |
| **RF-106** | Las modificaciones DEBEN validarse con los mismos criterios que en el alta. | Se mantiene |

### 4.10 · Cambio de contraseña

| ID | Requisito | Origen |
|---|---|---|
| **RF-110** | El cambio de contraseña DEBE solicitar la contraseña actual y la nueva. | Se mantiene |
| **RF-111** | El sistema DEBE verificar la contraseña actual antes de aplicar el cambio. | Se mantiene |
| **RF-112** | La nueva contraseña DEBE cumplir los requisitos de **RN-001**. | Se mantiene |
| **RF-113** | La nueva contraseña NO DEBE coincidir con la actual. | Se mantiene |
| **RF-114** | Tras un cambio correcto, todas las sesiones DEBEN invalidarse y la persona DEBE volver a autenticarse. | Se mantiene |

### 4.11 · Baja de cuenta

| ID | Requisito | Origen |
|---|---|---|
| **RF-120** | La eliminación de cuenta DEBE advertir de forma inequívoca de que la acción es irreversible y de que se eliminarán todos los movimientos y todas las categorías propias. | Se modifica · DP-07 |
| **RF-121** | La eliminación DEBE requerir la introducción de la contraseña actual. | Se mantiene |
| **RF-122** | La eliminación DEBE borrar del sistema la cuenta, la totalidad de sus movimientos y la totalidad de sus categorías propias, de forma que no queden datos residuales. | Se modifica · DP-07 |
| **RF-123** | La eliminación DEBE ser atómica: o se elimina todo, o no se elimina nada. | Se mantiene |
| **RF-124** | Tras la eliminación, el correo DEBE quedar disponible para un nuevo alta. | Se mantiene |
| **RF-125** | Tras la eliminación, el sistema DEBE llevar a la página de presentación. | Se mantiene |

### 4.12 · Transversales

| ID | Requisito | Origen |
|---|---|---|
| **RF-130** | El sistema DEBE disponer de un mecanismo único y consistente para mostrar mensajes de error y de confirmación en toda la aplicación. | Se mantiene |
| **RF-131** | Ningún mensaje dirigido a la persona usuaria DEBE exponer detalles técnicos internos. | Se mantiene |
| **RF-132** | Toda operación que modifique o elimine datos DEBE ofrecer una indicación visible de su resultado. | Se mantiene |
| **RF-133** | Ninguna persona DEBE poder acceder, modificar ni eliminar datos de otra, por ningún camino. Esto incluye las categorías propias. | Se modifica · DP-13 |
| **RF-134** | Toda pantalla DEBE ser utilizable en anchuras de móvil y de escritorio. | Se mantiene |
| **RF-135** | Toda acción DEBE ser ejecutable tanto con cursor como con dedo. | Se mantiene |
| **RF-136** | El identificador de un movimiento que aparece en las direcciones de la aplicación y en las respuestas del sistema NO DEBE permitir deducir cuántos movimientos existen ni en qué orden se registraron. Recargar la página o abrir esa dirección directamente DEBE seguir mostrando el movimiento a su titular. | Nuevo · DP-45 |

### 4.13 · Duplicado de movimientos

| ID | Requisito | Origen |
|---|---|---|
| **RF-140** | Duplicar un movimiento DEBE registrar de inmediato una copia, sin pasar por ningún formulario. | Nuevo · DP-23 |
| **RF-141** | La copia DEBE tener el mismo tipo, descripción, importe y categoría que el original, y como fecha el día actual del dispositivo (**RF-076**). La moneda se hereda de la persona (**RF-078**). | Nuevo · DP-23 |
| **RF-142** | Tras duplicar, la lista DEBE volver al primer bloque **conservando** la búsqueda y los filtros activos, y los indicadores DEBEN recalcularse. | Nuevo · DP-23, DP-26 |
| **RF-143** | Si la categoría del movimiento está desactivada, la opción de duplicar DEBE mostrarse deshabilitada, con un aviso que explique el motivo. | Nuevo · DP-23 |
| **RF-144** | Una pulsación de duplicar mientras otra del mismo movimiento sigue en curso NO DEBE crear una copia adicional. Una pulsación posterior, terminada la anterior, sí crea otra copia. | Nuevo · CA-V2-09 |

### 4.14 · Categorías personalizadas

**Pantalla «Mis categorías»**

| ID | Requisito | Origen |
|---|---|---|
| **RF-150** | La pantalla «Mis categorías», accesible desde el menú de perfil (**RF-035**), DEBE permitir crear, renombrar, mover, eliminar y reactivar las categorías propias. | Nuevo · DP-20 |
| **RF-151** | La pantalla DEBE mostrar solo las categorías propias de la persona, agrupadas en gastos e ingresos y en su jerarquía. Las categorías desactivadas DEBEN distinguirse de las activas. Las categorías del sistema NO DEBEN aparecer. | Nuevo · DP-20 |
| **RF-152** | Sin ninguna categoría propia, la pantalla DEBE mostrar solo un mensaje informativo sobre lo que se puede hacer y el botón «Crear categoría personalizada». | Nuevo · DP-43 |

**Alta**

| ID | Requisito | Origen |
|---|---|---|
| **RF-155** | El formulario de alta de categoría DEBE pedir, por este orden: el tipo (gasto o ingreso), el nombre, la categoría madre (opcional) y, solo si la categoría queda en nivel 1, el icono (**RN-018**). | Nuevo · DP-43 |
| **RF-156** | Como madre solo DEBEN ofrecerse categorías activas del tipo elegido, del sistema o propias de la persona, que dejen la nueva categoría como mucho en el nivel 3. Sin madre, la categoría es de nivel 1. | Nuevo · DP-07, DP-43 |
| **RF-157** | En el mismo formulario DEBEN poder añadirse subcategorías a la categoría que se crea, y subcategorías de estas, sin superar el nivel 3 contando desde donde cuelga la categoría raíz. Toda la rama tiene el tipo elegido. | Nuevo · DP-44 |
| **RF-158** | El alta de una rama DEBE ser atómica: o se crean todas sus categorías, o no se crea ninguna. Si una no es válida, el mensaje DEBE indicar cuál. | Nuevo · DP-44 |
| **RF-159** | El sistema DEBE rechazar el alta que incumpla las reglas de nombres (**RN-016**) o el límite de categorías (**RN-017**), indicando el motivo. | Nuevo · DP-10, DP-11 |

**Modificación**

| ID | Requisito | Origen |
|---|---|---|
| **RF-160** | Una categoría propia DEBE poder renombrarse, respetando **RN-016**. | Nuevo · DP-14 |
| **RF-161** | Una categoría propia DEBE poder moverse a otra madre o quedarse sin madre, pasando entonces a nivel 1, respetando **RN-019**. Los movimientos de su rama se mueven con ella. Si al moverla pasa a nivel 1, el sistema DEBE pedir un icono antes de guardar el cambio. Si deja de ser de nivel 1, su icono DEBE descartarse y pasa a mostrar el de su nueva rama (**RN-018**). | Nuevo · DP-15, CA-V2-07 |
| **RF-162** | Las categorías del sistema NO DEBEN poder renombrarse, moverse, desactivarse ni eliminarse. | Nuevo · DP-08 |

**Eliminación y desactivación**

| ID | Requisito | Origen |
|---|---|---|
| **RF-165** | Toda eliminación de una categoría propia DEBE requerir confirmación explícita. | Nuevo · DP-16 |
| **RF-166** | Si ni la categoría ni ninguna de sus descendientes tiene movimientos, la eliminación DEBE borrarla definitivamente con toda su rama. | Nuevo · DP-16 |
| **RF-167** | Si algún punto de la rama tiene movimientos, el sistema DEBE ofrecer recategorizarlos todos a una única categoría, elegida por la persona, activa, del mismo tipo y que no pertenezca a la rama. No DEBE permitirse recategorizar solo una parte. | Nuevo · DP-17, CA-V2-06 |
| **RF-168** | Si la persona recategoriza los movimientos, la rama DEBE borrarse definitivamente. Si no, la rama entera DEBE desactivarse. | Nuevo · DP-17 |
| **RF-169** | Recategorizar y borrar DEBE ser atómico: o se recategorizan todos los movimientos y se borra la rama, o no cambia nada. | Nuevo · DP-17 |
| **RF-170** | Una categoría desactivada NO DEBE ofrecerse para movimientos nuevos, como madre ni como destino de una recategorización. | Nuevo · DP-18 |
| **RF-171** | Los movimientos de una categoría desactivada DEBEN conservarla y seguir mostrándola. | Nuevo · DP-18 |
| **RF-172** | Una categoría desactivada DEBE seguir ofreciéndose en los filtros de la lista mientras tenga movimientos. | Nuevo · DP-18 |
| **RF-173** | Una categoría desactivada DEBE poder reactivarse desde «Mis categorías». Reactivarla DEBE reactivar también toda su rama. Una categoría cuya madre sigue desactivada NO DEBE poder reactivarse sola (**RN-019**). Si el nombre de alguna categoría de la rama coincide con el de una hermana activa, el sistema DEBE pedir renombrarla antes de reactivar. | Nuevo · DP-18, CA-V2-05 |

**Uso en el resto de la aplicación**

| ID | Requisito | Origen |
|---|---|---|
| **RF-175** | Las categorías propias activas DEBEN ofrecerse junto a las del sistema en los selectores de categoría del alta, la edición y los filtros, en la posición de la jerarquía que les corresponde. | Nuevo · DP-07 |
| **RF-176** | Una categoría propia de otra persona DEBE tratarse como inexistente en cualquier operación, sin revelar que existe. | Nuevo · DP-13 |

---

## 5. Reglas de negocio

| ID | Regla | Origen |
|---|---|---|
| **RN-001** | Una contraseña válida tiene entre 8 y 64 caracteres e incluye al menos: una letra, un número y un carácter especial. No se distingue entre mayúsculas y minúsculas a efectos de este requisito: basta con que haya una letra, sea del tipo que sea, con o sin tilde y de cualquier alfabeto (por ejemplo, `ñ`, `á` o `ç` cuentan como letra). Se consideran caracteres especiales los no alfanuméricos imprimibles del conjunto ASCII. Los espacios iniciales y finales se descartan; los intermedios son válidos. | Se mantiene |
| **RN-002** | Se admiten como máximo 5 intentos de autenticación fallidos por minuto desde un mismo origen de red. Un intento correcto no reinicia la cuenta. La verificación de la contraseña actual que exigen el cambio de contraseña y la eliminación de cuenta admite como máximo 5 fallos por minuto para una misma cuenta. | Se mantiene |
| **RN-003** | Los indicadores se calculan sobre el año natural y el mes natural en curso, según la fecha del movimiento. El año y el mes en curso son los del día actual en el dispositivo de la persona usuaria. | Se modifica · DP-34 |
| **RN-004** | Cada tipo de movimiento tiene su propia jerarquía de categorías, de tres niveles como máximo, también para las categorías propias. El primer nivel es obligatorio en todo movimiento; el segundo y el tercero son opcionales. | Se modifica · DP-04, DP-15 |
| **RN-005** | El sistema define un catálogo de categorías de gasto y otro de ingreso, iguales para todas las personas. Además, cada persona puede crear categorías propias, que solo ella ve y usa. | Se modifica · DP-07, DP-13 |
| **RN-006** | El correo electrónico es el identificador de la cuenta y no es modificable. | Se mantiene |
| **RN-007** | La moneda se fija en el alta y no es modificable, para que los acumulados sean sumables sin ambigüedad. | Se mantiene |
| **RN-008** | Un movimiento conserva la moneda vigente en el momento de su registro, aunque la moneda de la persona cambiara en el futuro. | Se mantiene |
| **RN-009** | Un importe es siempre estrictamente positivo, tanto en gastos como en ingresos. El tipo del movimiento, y no el signo del importe, determina si suma o resta en el balance. | Se modifica · DP-01 |
| **RN-010** | Los datos de un formulario no guardado se pierden si la sesión caduca. No se conservan borradores. | Se mantiene |
| **RN-011** | Solo existe la baja definitiva de la cuenta. La baja lógica queda fuera de alcance (apartado 9). | Se modifica |
| **RN-012** | Los importes se redondean a dos decimales al alza en el caso intermedio: 2,345 pasa a 2,35. El redondeo se aplica una sola vez, al registrar o modificar el movimiento, nunca al calcular acumulados ni el balance. | Se modifica · DP-41 |
| **RN-013** | Un movimiento pertenece a su categoría asignada y a todas sus categorías ascendientes, sean del sistema o propias. Un gasto clasificado en "Frutas y verduras" (nivel 3) computa en "Supermercado" (nivel 2) y en "Alimentación" (nivel 1) a efectos de filtros. | Se modifica · DP-07 |
| **RN-014** | Todo movimiento es de uno de dos tipos: **gasto** o **ingreso**. Su categoría pertenece siempre a la jerarquía de su tipo. | Nuevo · DP-01, DP-04 |
| **RN-015** | El balance de un periodo es el total de ingresos menos el total de gastos de ese periodo, calculado sin pérdida de precisión. Puede ser positivo, cero o negativo. | Nuevo · DP-29, DP-41 |
| **RN-016** | Dos categorías hermanas no pueden tener el mismo nombre, sin distinguir mayúsculas, minúsculas ni acentos. Se comparan las del sistema y las propias activas de la persona. En ramas distintas, el nombre sí puede repetirse. | Nuevo · DP-10 |
| **RN-017** | Cada persona puede tener como máximo 100 categorías propias de gasto y 100 de ingreso. Las desactivadas cuentan para el límite, porque siguen existiendo y pueden reactivarse. | Nuevo · DP-11, CA-V2-08 |
| **RN-018** | Solo las categorías de nivel 1 tienen icono; las de nivel 2 y 3 muestran el de su nivel 1. El icono de una categoría propia de nivel 1 se elige de una lista cerrada, formada por los iconos de nivel 1 del sistema y un conjunto de iconos genéricos. | Nuevo · DP-12, DP-32 |
| **RN-019** | Al mover una categoría propia: la rama resultante no puede superar los tres niveles; no puede pasar al árbol del otro tipo; y no puede colgar de una categoría desactivada. | Nuevo · DP-15 |
| **RN-020** | Una categoría con movimientos, propios o de sus descendientes, no puede borrarse definitivamente; solo desactivarse (**RF-168**). | Nuevo · DP-16, DP-19 |
| **RN-021** | El catálogo del sistema se organiza por la finalidad del movimiento: el transporte del día a día va en Transporte y el de vacaciones en Viajes y vacaciones; las suscripciones de entretenimiento van en Ocio y cultura y las herramientas en Compras y servicios digitales. | Nuevo · DP-39 |
| **RN-022** | El ahorro y la inversión (aportaciones a fondos, planes de pensiones y similares) se registran como gasto y cuentan en el balance. Su rescate se registra como ingreso. | Nuevo · DP-37 |

---

## 6. Casos límite

| Situación | Comportamiento esperado |
|---|---|
| Alta con un correo que solo difiere en mayúsculas de uno existente | Se rechaza por duplicado (**RF-015**). |
| Movimiento con fecha del 31 de diciembre consultado el 1 de enero | No computa en los indicadores del año en curso (**RN-003**). |
| Se elimina el único movimiento de la persona | La pantalla vuelve al estado vacío (**RF-040**). |
| La persona solo tiene ingresos | No es estado vacío; el total de gastos muestra cero (**RF-032**, **RF-040**). |
| Ningún movimiento en el mes en curso, pero sí en meses anteriores | Indicadores del mes a cero y lista con los movimientos anteriores (**RF-044**). |
| Se filtra por «Ingresos» sin haber registrado ninguno | Mensaje de "sin coincidencias" (**RF-045**). |
| Los gastos del mes superan a los ingresos | El balance del mes se muestra con `−` (**RF-039**). |
| Ingresos y gastos del mes son iguales | El balance muestra cero sin signo (**RF-039**). |
| Búsqueda que no devuelve nada, teniendo movimientos | Mensaje de "sin coincidencias", distinto del estado vacío (**RF-043**, **RF-059**). |
| Editar un movimiento para cambiarlo de mes | Los indicadores de los dos meses afectados se recalculan (**RF-033**). |
| Editar un gasto para convertirlo en ingreso | Se exige una categoría de ingreso; los totales de gastos, ingresos y balance se recalculan (**RF-098**, **RF-033**). |
| Dos pestañas abiertas y se cierra sesión en una | La otra requiere autenticación en su siguiente operación (**RF-026**). |
| Se elimina un movimiento desde una pestaña y se intenta abrir desde otra | Se responde como si no existiera (**RF-097**). |
| Se abre la dirección del detalle de un movimiento de otra persona | Se responde como si no existiera (**RF-097**, **RF-136**). |
| Se solicita la eliminación de la cuenta con la contraseña incorrecta | No se elimina nada y se informa del fallo (**RF-121**). |
| Se introduce mal la contraseña actual más de 5 veces en un minuto al cambiarla o al eliminar la cuenta | Se rechazan los siguientes intentos hasta que pase el minuto, con el mensaje de demasiados intentos (**RN-002**). |
| Se pulsa dos veces seguidas el guardado de un movimiento | Se registra un único movimiento. |
| Importe con más de dos decimales | Se redondea a dos decimales y se registra el valor redondeado (**RF-075**, **RN-012**). |
| Se filtra por una categoría de nivel 1 | Aparecen también los movimientos clasificados en sus niveles 2 y 3, del sistema o propios (**RF-062**, **RN-013**). |
| Se busca "cafe" y existe un movimiento descrito como "Café" | El movimiento aparece en los resultados (**RF-065**). |
| Se busca el nombre de una categoría propia desactivada | Aparecen los movimientos que la conservan (**RF-054**). |
| Se registran dos movimientos con la misma fecha y se carga el siguiente bloque | Ningún movimiento se repite ni se omite entre bloques (**RF-050**). |
| Se duplica un movimiento con varios bloques cargados | La lista vuelve al primer bloque con los mismos filtros; ningún movimiento se repite ni se omite al seguir cargando (**RF-142**, **RF-067**). |
| Los movimientos de un día llegan repartidos en dos bloques | Se muestran bajo una sola cabecera de día (**RF-069**). |
| Se registra un movimiento teniendo filtros aplicados en la lista | Al volver a la pantalla principal los filtros se descartan y el movimiento recién creado es visible (**RF-066**). |
| Se selecciona categoría de nivel 3 y después se cambia la de nivel 1 | Las selecciones de niveles 2 y 3 se descartan (**RF-073**). |
| La persona está en una zona horaria distinta de la peninsular española | La fecha propuesta, la fecha máxima, la fecha de la copia al duplicar y los indicadores siguen su propio reloj (**RF-076**, **RF-077**, **RF-141**, **RN-003**). |
| Se intenta duplicar un movimiento cuya categoría está desactivada | La opción está deshabilitada y se explica el motivo (**RF-143**). |
| Se pulsa dos veces seguidas «Duplicar» mientras la primera copia se está guardando | Se crea una única copia (**RF-144**). |
| Se mueve a nivel 1 una categoría propia que era de nivel 3 | Se pide elegir un icono antes de guardar el cambio (**RF-161**). |
| Se mueve dentro de otra categoría una propia de nivel 1 con icono | Pierde su icono y muestra el de su nueva rama (**RF-161**). |
| Se crea una categoría con el nombre de una hermana, cambiando solo mayúsculas o acentos | Se rechaza (**RN-016**). |
| Se crea una categoría propia con el mismo nombre que otra de una rama distinta | Se permite (**RN-016**). |
| Se crea una rama con una subcategoría de nombre repetido | No se crea ninguna categoría de la rama y el mensaje indica cuál falló (**RF-158**). |
| Se intenta crear una categoría que dejaría la rama en un cuarto nivel | Se rechaza (**RN-004**, **RF-157**). |
| Se alcanza el límite de 100 categorías propias de un tipo | Se rechaza el alta y se informa del límite (**RN-017**, **RF-159**). |
| Se mueve una categoría propia con hijas bajo una de nivel 2 | Se rechaza si la rama pasaría de tres niveles (**RN-019**). |
| Se elimina una categoría propia sin movimientos en su rama | Se borra definitivamente con toda su rama (**RF-166**). |
| Se elimina una categoría con movimientos y se recategorizan | Los movimientos pasan a la categoría elegida y la rama se borra (**RF-168**). |
| Se elimina una categoría con movimientos sin recategorizarlos | La rama se desactiva y los movimientos la conservan (**RF-168**, **RF-171**). |
| Se reactiva una categoría cuyo nombre ya usa una hermana activa | Se pide renombrarla antes de reactivarla (**RF-173**). |
| Se intenta usar una categoría propia de otra persona por cualquier vía | Se trata como inexistente (**RF-176**). |

---

## 7. Criterios de éxito

Medibles y comprobables al cierre de la versión.

| ID | Criterio | Origen |
|---|---|---|
| **CE-001** | Una persona sin cuenta previa consigue registrar su primer movimiento en menos de 2 minutos desde la página de presentación, sin ayuda externa. | Se modifica |
| **CE-002** | Registrar un gasto o un ingreso desde la pantalla principal requiere como máximo 6 interacciones, contando la elección del tipo. | Se modifica · DP-30 |
| **CE-003** | Los indicadores de ingresos, gastos y balance coinciden al céntimo con el cálculo manual sobre los movimientos del periodo, comprobado sobre un juego de datos con decimales conflictivos. | Se modifica · DP-29 |
| **CE-004** | Ninguna persona accede a datos de otra, incluidas sus categorías propias, por ninguno de los caminos de la aplicación, verificado con pruebas automatizadas sobre todas las rutas que devuelven datos. | Se modifica · DP-13 |
| **CE-005** | Todas las pantallas, incluida «Mis categorías», son utilizables a 360 px y a 1280 px de anchura sin desbordamientos ni elementos inalcanzables. | Se modifica |
| **CE-006** | La pantalla principal se muestra en menos de 2 segundos con 500 movimientos registrados. | Se modifica |
| **CE-007** | Ningún mensaje visible para la persona usuaria contiene trazas, nombres de tabla ni información técnica interna. | Se mantiene |
| **CE-008** | Todos los escenarios de aceptación de las historias P1 y P2 pasan de forma automatizada. | Se mantiene |
| **CE-009** | Duplicar un movimiento desde la lista requiere como máximo 2 interacciones. | Nuevo · DP-23 |
| **CE-010** | Recorriendo la lista con carga continua sobre un juego de datos con muchos movimientos en la misma fecha, y registrando y duplicando movimientos entre bloques, ningún movimiento se repite ni se omite. | Nuevo · DP-25 |

---

## 8. Supuestos

- **S-01** — Uso individual. No existen movimientos compartidos ni cuentas conjuntas.
- **S-02** — Cada persona opera en una única moneda durante toda la V2.
- **S-03** — El volumen esperado por persona es de decenas a pocos miles de movimientos, no millones.
- **S-04** — Los catálogos de países, monedas, iconos y categorías del sistema se cargan en el despliegue y no cambian durante la ejecución. Las categorías propias sí cambian durante la ejecución.
- **S-05** — El idioma de la interfaz y de los catálogos es el castellano. No hay internacionalización en V2.
- **S-06** — La V2 no se publica; se utiliza en entornos de prueba con usuarios conocidos.
- **S-07** — No hay requisitos de accesibilidad certificada en V2, aunque se evitan patrones que la impidan (ver **RF-135**, **RF-039**, **RF-069**).
- **S-08** — La V2 parte de una base de datos limpia: los datos de prueba de la V1 no se conservan.

---

## 9. Fuera de alcance

Conforme al **Principio IX** de la constitución, se registra lo excluido y el
motivo. El inventario detallado, con lo que ya está preparado para cada punto,
está en `specs/003-gastos-V3/pendientes-futuras-versiones.md`.

| Funcionalidad | Motivo | Versión prevista |
|---|---|---|
| Gastos e ingresos recurrentes | Exige un proceso programado y conviene abordarlo cuando el modelo de movimientos esté asentado. Salió del alcance de la V2 el 2026-10-27. | Cuando la aplicación se publique |
| Recuperación de contraseña por correo | Arrastra una dependencia de proveedor de correo. La aplicación no es pública y se usa con usuarios conocidos. | V3+ |
| Baja lógica de la cuenta con periodo de conservación | Exige definir plazo, proceso de borrado programado y reingreso. | V3+ |
| Modificación del correo electrónico | Requiere verificación de la nueva dirección para no dejar cuentas inaccesibles. | V3+ |
| Instalación como aplicación en el dispositivo | No aporta a la lógica funcional. | V3+ |
| Varias monedas por persona y conversión de divisa | Requiere un servicio externo de tipos de cambio y define el comportamiento de los acumulados. | V3+ |
| Funcionamiento sin conexión y sincronización posterior | Requiere resolución de conflictos y colas de sincronización. | V3+ |
| Pulsación larga como atajo en la lista | La funcionalidad ya está cubierta por el menú de acciones. | V3 |
| Presupuestos, adjuntos, exportación e informes gráficos | Fuera del núcleo funcional. | Por definir |
| Tercer tipo de movimiento («traspaso») y categorías excluidas de los indicadores | Se decidió tratar el ahorro como gasto (**RN-022**). | — |
| Icono propio para las categorías de nivel 2 y 3 | Exige diseñar entre 80 y 100 iconos distinguibles entre hermanas. | Por definir |
| Ocultar o renombrar categorías del sistema por persona | El catálogo del sistema es igual para todas las personas (**RF-162**). | — |
| Crear categorías desde el formulario de alta de movimiento | La gestión se concentra en «Mis categorías» (**RF-082**). | — |
| Recategorizar solo una parte de los movimientos al eliminar una categoría | Se decidió todo o nada (**RF-167**). | — |
| Totales por día en la lista y cabeceras «Hoy» y «Ayer» | Se decidió mostrar solo la fecha (**RF-068**). | — |
| Desplegables y calendarios con el estilo de la aplicación en lugar del nativo del navegador (BU-001) | Es cosmético y exige elegir y probar una solución de componentes. Los controles nativos funcionan. | Por definir |
| Roles, cuentas compartidas y administración | No forma parte del producto planteado. | — |

---

## 10. Trazabilidad

### Historias y requisitos

| Historia | Requisitos asociados |
|---|---|
| HU-1 · Cuenta propia y privada | RF-001 a RF-004, RF-010 a RF-017, RF-020 a RF-028 |
| HU-2 · Registrar movimientos y saber cómo voy | RF-030 a RF-045, RF-070 a RF-082 |
| HU-3 · Consultar y corregir un movimiento | RF-090 a RF-099, RF-136 |
| HU-4 · Encontrar un movimiento | RF-050 a RF-069 |
| HU-5 · Gestionar datos y cuenta | RF-100 a RF-106, RF-110 a RF-114, RF-120 a RF-125 |
| HU-6 · Categorías propias | RF-150 a RF-176 |
| HU-7 · Duplicar un movimiento | RF-140 a RF-144 |
| Transversal a todas | RF-130 a RF-136 |

### Decisiones previas que no generan requisitos funcionales

Son decisiones técnicas o de proceso. Se trasladan a `research.md`,
`data-model.md`, `plan.md` o `DESIGN.md`, no a este documento.

| Decisión | Destino |
|---|---|
| DP-02 (renombrar el dominio a «movimiento» en el código y la base de datos), DP-06, DP-09, DP-19, DP-35, DP-36, DP-38 | `data-model.md`, `research.md` |
| DP-25 (técnica de paginación por cursor), DP-33, DP-34 | `research.md`, `plan.md` |
| DP-31, DP-32 y la forma concreta de DP-28, DP-41 y DP-47 | `DESIGN.md` |

---

## 11. Cuestiones abiertas

### Abiertas

No bloquean la redacción de los documentos técnicos, pero deben cerrarse antes
de generar `tasks.md`.

- **CA-V2-01** — *Iconos de las categorías de nivel 1 del sistema.* Hay que
  asignar un icono a cada una de las 14 categorías de gasto y las 9 de ingreso.
  Se decide en `DESIGN.md`.
- **CA-V2-02** — *Iconos genéricos para las categorías propias.* Falta decidir
  cuántos y cuáles (**RN-018**). Se decide en `DESIGN.md`, después de CA-V2-01.

### Resueltas

- **CA-01 (V1)** — *Catálogo de categorías.* Sustituido en la V2 por dos
  catálogos cerrados el 2026-10-30: `categorias_gastos.json` v2.0 (14 categorías
  de nivel 1, 65 de nivel 2 y 105 de nivel 3) y `categorias_ingresos.json` v1.0
  (9 de nivel 1 y 29 de nivel 2), en esta misma carpeta (DP-05, DP-36).
- **CA-02 (V1)** — *Tratamiento de importes con más de dos decimales.* Se
  redondean, no se rechazan. Ver **RF-075** y **RN-012**.
- **CA-03 (V1)** — *Duración del periodo de inactividad.* 7 días. Ver **RF-025**.
- **CA-V2-03** — *Búsqueda textual y categorías propias.* Resuelta en
  **RF-054**.
- **CA-V2-05** — *Reactivación de una rama.* Resuelta el 2026-10-31: se
  reactiva toda la rama y una hija no puede reactivarse sola. Ver **RF-173**.
- **CA-V2-06** — *Destino de la recategorización.* Resuelta el 2026-10-31: una
  única categoría elegida por la persona. Ver **RF-167**.
- **CA-V2-07** — *Icono al cambiar de nivel.* Resuelta el 2026-10-31: se pide
  al pasar a nivel 1 y se descarta al dejar de serlo. Ver **RF-161**.
- **CA-V2-08** — *Categorías desactivadas y el límite.* Resuelta el 2026-10-31:
  cuentan. Ver **RN-017**.
- **CA-V2-09** — *Doble pulsación al duplicar.* Resuelta el 2026-10-31: se crea
  una única copia. Ver **RF-144**.
