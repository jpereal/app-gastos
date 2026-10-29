# Especificación funcional — App de Control de Gastos, V1

**Feature:** `001-gastos-v1`
**Versión:** 1.6.1
**Fecha:** 2026-09-28
**Estado:** lista para planificación

> **Cambios en 1.6.1** — Se corrige la redacción de CA-03, que conservaba el
> valor de la versión 1.1.0 (corrección EM-001).
>
> **Cambios en 1.6.0** — Se define el día actual como el del dispositivo de la
> persona usuaria, para la fecha propuesta, la fecha máxima y los indicadores
> (RF-076, RF-077, RN-003; corrección EM-033).
>
> **Cambios en 1.5.0** — Se aclara que cualquier letra, con o sin tilde y de
> cualquier alfabeto, satisface RN-001, y que el límite de RN-002 se aplica
> también a la verificación de la contraseña actual dentro del perfil
> (correcciones EM-036 y EM-029).
>
> **Cambios en 1.4.0** — Se cierra CA-01: el catálogo de categorías queda
> definido y el icono pasa al frontend.
>
> **Cambios en 1.3.0** — Se declara explícitamente la recarga de la lista al
> volver a la pantalla principal (RF-066), de la que depende la consistencia de
> la paginación.
>
> **Cambios en 1.2.0** — Se reduce a 7 días la caducidad por inactividad
> (RF-025) y se ajustan los tipos de carácter exigidos en la contraseña
> (RN-001).
>
> **Cambios en 1.1.0** — Se concretan los filtros de la lista (RF-055, RF-062 a
> RF-064), el tratamiento de decimales (RF-075, RN-012), el límite de fecha
> (RF-077), los requisitos de contraseña (RN-001), la caducidad por inactividad
> (RF-025) y el orden determinista de la lista (RF-050). Se resuelven CA-02 y
> CA-03.

---

> **Nota sobre este documento.** La especificación describe **qué** hace el
> sistema y **por qué**, nunca **cómo**. No encontrarás aquí nombres de
> frameworks, motores de base de datos, tipos de columna ni mecanismos de
> sesión: todo eso vive en `plan.md` y en `data-model.md`. La separación es
> deliberada y permite cambiar de tecnología sin reescribir los requisitos.
>
> Todo requisito está redactado para ser **verificable**: debe poder afirmarse
> si se cumple o no, sin margen de interpretación.

---

## 1. Resumen

Aplicación web de control de gastos personales, de uso principalmente móvil y
también accesible desde escritorio. Cada persona registra sus gastos, los
categoriza y consulta cuánto lleva gastado en el mes y en el año en curso.

La V1 cubre el ciclo completo de una persona usuaria individual: darse de alta,
entrar, registrar gastos, consultarlos, corregirlos, borrarlos, gestionar sus
datos y darse de baja.

**Esta versión no se hará pública.** Se usará en entornos de prueba, lo que
condiciona algunas exclusiones de alcance recogidas en el apartado 9.

---

## 2. Persona usuaria

Una única figura: **la persona usuaria registrada**. No hay roles,
administradores, cuentas compartidas ni gastos compartidos entre personas.

Cada persona ve exclusivamente sus propios datos. No existe en el sistema
ninguna vista, informe o consulta que agregue datos de varias personas.

---

## 3. Historias de usuario

Cada historia es verificable de forma independiente y está priorizada. P1 es
imprescindible para que la aplicación tenga sentido; P3 puede entregarse al
final del ciclo sin bloquear a las anteriores.

---

### HU-1 · Tener una cuenta propia y privada — **P1**

> Como persona que va a registrar información sobre mi dinero, quiero una cuenta
> protegida por contraseña, para que solo yo pueda ver mis gastos.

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

### HU-2 · Registrar un gasto y saber cuánto llevo gastado — **P1**

> Como persona que quiere controlar en qué se me va el dinero, quiero anotar cada
> gasto y ver el total acumulado, para saber dónde estoy sin hacer cuentas.

**Escenarios de aceptación**

1. **Dado** que acabo de crear mi cuenta y no tengo ningún gasto, **cuando** entro
   en la pantalla principal, **entonces** veo los indicadores a cero, la lista
   vacía y una invitación clara a registrar mi primer gasto.
2. **Dado** que quiero anotar un gasto, **cuando** completo descripción, importe,
   fecha y al menos la categoría de primer nivel y lo guardo, **entonces** el
   gasto queda registrado y vuelvo a la pantalla principal.
3. **Dado** que acabo de registrar un gasto con fecha del mes en curso,
   **cuando** vuelvo a la pantalla principal, **entonces** los indicadores de mes
   y año reflejan el importe recién añadido.
4. **Dado** que intento guardar un gasto con un importe de cero o negativo,
   **cuando** pulso guardar, **entonces** el sistema lo rechaza indicándome el
   motivo y no se registra nada.
5. **Dado** que registro un gasto con fecha del año pasado, **cuando** vuelvo a la
   pantalla principal, **entonces** ese importe no aparece en ninguno de los dos
   indicadores.

---

### HU-3 · Consultar y corregir un gasto concreto — **P2**

> Como persona que se equivoca al teclear, quiero abrir un gasto ya registrado,
> ver su detalle y poder corregirlo o eliminarlo.

**Escenarios de aceptación**

1. **Dado** que veo un gasto en la lista, **cuando** lo selecciono, **entonces**
   veo todos sus datos en modo consulta, sin posibilidad de modificarlos por
   accidente.
2. **Dado** que estoy consultando un gasto, **cuando** activo la edición, cambio
   un dato y guardo, **entonces** el cambio queda registrado y los indicadores se
   actualizan si procede.
3. **Dado** que estoy consultando un gasto, **cuando** activo la edición y guardo
   sin haber modificado nada, **entonces** el sistema no realiza ninguna
   modificación.
4. **Dado** que quiero eliminar un gasto, **cuando** lo solicito, **entonces** el
   sistema me pide confirmación antes de borrarlo.
5. **Dado** que confirmo la eliminación, **cuando** vuelvo a la lista,
   **entonces** el gasto ha desaparecido y los indicadores reflejan su ausencia.

---

### HU-4 · Encontrar un gasto entre muchos — **P2**

> Como persona con cientos de gastos acumulados, quiero buscar y filtrar, para
> localizar lo que necesito sin recorrer la lista entera.

**Escenarios de aceptación**

1. **Dado** que tengo más gastos de los que caben en un bloque, **cuando** llego
   al final de la lista y pido ver más, **entonces** se añaden los siguientes sin
   perder los que ya estaban.
2. **Dado** que escribo un texto en la búsqueda, **cuando** se aplica,
   **entonces** la lista muestra únicamente los gastos cuya descripción o
   categoría coincida, buscando sobre la totalidad de mis gastos y no solo sobre
   los visibles.
3. **Dado** que tengo filtros aplicados, **cuando** pido ver más resultados,
   **entonces** los filtros se mantienen.
4. **Dado** que tengo varios bloques cargados, **cuando** cambio un filtro o la
   búsqueda, **entonces** la lista vuelve al primer bloque de resultados.
5. **Dado** que una combinación de filtros no devuelve resultados, **cuando** se
   aplica, **entonces** se me indica con claridad que no hay coincidencias, de
   forma distinguible de no tener gastos en absoluto.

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
   ejecuta, **entonces** mi cuenta y todos mis gastos desaparecen del sistema y
   vuelvo a la página de presentación.
7. **Dado** que he eliminado mi cuenta, **cuando** intento darme de alta de nuevo
   con el mismo correo, **entonces** puedo hacerlo sin impedimento.

---

## 4. Requisitos funcionales

### 4.1 · Presentación y acceso

| ID | Requisito |
|---|---|
| **RF-001** | La página de presentación DEBE mostrar el nombre y el propósito de la herramienta, y ofrecer acceso al alta y a la autenticación. |
| **RF-002** | La página de presentación DEBE ser accesible sin sesión iniciada. |
| **RF-003** | Desde la pantalla de autenticación DEBE poder navegarse al alta, y viceversa. |
| **RF-004** | Cualquier intento de acceder a una pantalla que requiera sesión sin tenerla iniciada DEBE redirigir a la pantalla de autenticación. |

### 4.2 · Alta de cuenta

| ID | Requisito |
|---|---|
| **RF-010** | El formulario de alta DEBE solicitar: correo electrónico, contraseña, nombre, apellidos, país y moneda. |
| **RF-011** | El formulario de alta DEBE ofrecer el campo de sexo como **opcional**, incluyendo la opción explícita de no indicarlo. |
| **RF-012** | El sistema DEBE rechazar el alta si el correo ya está registrado, indicándolo con claridad. |
| **RF-013** | El sistema DEBE rechazar el alta si el correo no tiene un formato válido. |
| **RF-014** | El sistema DEBE rechazar el alta si la contraseña no cumple los requisitos definidos en **RN-001**, indicando cuáles incumple. |
| **RF-015** | El correo DEBE tratarse sin distinguir mayúsculas de minúsculas a efectos de unicidad y de autenticación. |
| **RF-016** | Tras un alta correcta, la persona DEBE quedar autenticada sin necesidad de un paso adicional. |
| **RF-017** | El país y la moneda DEBEN seleccionarse de catálogos cerrados mantenidos por el sistema, cuyas descripciones se presentan en castellano. |

### 4.3 · Autenticación y sesión

| ID | Requisito |
|---|---|
| **RF-020** | El sistema DEBE permitir autenticarse mediante correo y contraseña. |
| **RF-021** | Ante credenciales incorrectas, el mensaje NO DEBE permitir distinguir si el fallo estuvo en el correo o en la contraseña. |
| **RF-022** | Si el fallo se debe a una incidencia del sistema y no a las credenciales, el mensaje SÍ DEBE diferenciarse del anterior. |
| **RF-023** | El sistema DEBE rechazar nuevos intentos de autenticación tras superar el umbral definido en **RN-002**. |
| **RF-024** | La sesión DEBE mantenerse activa durante el uso continuado sin requerir autenticación repetida. |
| **RF-025** | Tras **7 días sin ninguna actividad**, el sistema DEBE requerir autenticación de nuevo. |
| **RF-026** | Al cerrar sesión, el acceso DEBE quedar revocado de forma efectiva, no solo en el dispositivo actual. |
| **RF-027** | Al cambiar la contraseña, todas las sesiones activas de esa persona DEBEN quedar invalidadas. |
| **RF-028** | Si la sesión caduca mientras hay un formulario a medio completar, el sistema DEBE llevar a la pantalla de autenticación. Los datos no guardados se pierden (ver **RN-010**). |

### 4.4 · Pantalla principal e indicadores

| ID | Requisito |
|---|---|
| **RF-030** | La pantalla principal DEBE mostrar dos indicadores: acumulado del **año en curso** y acumulado del **mes en curso**. |
| **RF-031** | Los indicadores DEBEN expresarse en la moneda de la persona usuaria. |
| **RF-032** | Si no hay gastos en el periodo correspondiente, el indicador DEBE mostrar cero, nunca un espacio en blanco ni un mensaje de error. |
| **RF-033** | Los indicadores DEBEN recalcularse tras cualquier alta, modificación o baja de un gasto. |
| **RF-034** | La pantalla principal DEBE ofrecer acceso a: lista de gastos, alta de gasto y menú de perfil. |
| **RF-035** | El menú de perfil DEBE ofrecer acceso a los datos personales y al cierre de sesión. |

### 4.5 · Estado vacío

| ID | Requisito |
|---|---|
| **RF-040** | Cuando la persona no tiene ningún gasto registrado, la pantalla principal DEBE mostrarse con su estructura habitual, con los indicadores a cero y la lista vacía. |
| **RF-041** | En estado vacío, la búsqueda y los filtros DEBEN presentarse deshabilitados. |
| **RF-042** | En estado vacío, la única acción disponible DEBE ser el alta de gasto. |
| **RF-043** | El estado vacío DEBE ser visualmente distinguible de un filtrado sin resultados. |

### 4.6 · Lista de gastos

| ID | Requisito |
|---|---|
| **RF-050** | La lista DEBE mostrar los gastos ordenados por fecha, del más reciente al más antiguo. Ante gastos con la misma fecha, el orden DEBE ser determinista y estable entre peticiones sucesivas, aplicando como criterio de desempate el momento de registro. |
| **RF-051** | Cada elemento de la lista DEBE mostrar: un icono representativo de la categoría, la descripción del gasto y su importe. |
| **RF-052** | La lista DEBE cargar inicialmente un bloque de 20 gastos. |
| **RF-053** | La lista DEBE ofrecer una acción de cargar el siguiente bloque de 20 sin descartar los ya mostrados. |
| **RF-054** | La lista DEBE ofrecer una búsqueda textual que opere sobre la descripción del gasto y sobre las descripciones de sus categorías. |
| **RF-055** | La lista DEBE ofrecer los siguientes filtros: rango de fechas, categoría de nivel 1, categoría de nivel 2 y categoría de nivel 3. |
| **RF-056** | La búsqueda y los filtros DEBEN aplicarse sobre la totalidad de los gastos de la persona, no solo sobre los ya cargados en pantalla. |
| **RF-057** | Modificar la búsqueda o cualquier filtro DEBE reiniciar la paginación al primer bloque. |
| **RF-058** | Cargar el siguiente bloque DEBE conservar la búsqueda y los filtros activos. |
| **RF-059** | Si la combinación de búsqueda y filtros no devuelve resultados, DEBE mostrarse un mensaje específico de "sin coincidencias". |
| **RF-060** | Cada elemento de la lista DEBE ofrecer un menú de acciones accesible tanto con cursor como con dedo, con la opción de eliminar el gasto. |
| **RF-061** | Seleccionar un elemento de la lista DEBE llevar a la vista de detalle de ese gasto. |
| **RF-062** | Filtrar por una categoría DEBE incluir también los gastos asignados a cualquiera de sus categorías descendientes (ver **RN-013**). |
| **RF-063** | Los selectores de categoría del filtro DEBEN comportarse en cascada igual que en el formulario de gasto: cada nivel muestra solo las opciones dependientes del nivel anterior, y cambiar un nivel descarta los inferiores. |
| **RF-064** | Cuando se aplican varios filtros a la vez, o filtros junto con búsqueda textual, todos DEBEN cumplirse simultáneamente. |
| **RF-065** | La búsqueda textual NO DEBE distinguir mayúsculas de minúsculas ni la presencia de acentos. |
| **RF-066** | Al volver a la pantalla principal tras registrar, modificar o eliminar un gasto, la lista DEBE recargarse desde el primer bloque, descartando los bloques ya cargados y los filtros y la búsqueda que estuvieran activos. De este requisito depende la consistencia de la paginación: mientras se cumpla, no puede insertarse un gasto entre la carga de un bloque y la del siguiente. |

### 4.7 · Alta de gasto

| ID | Requisito |
|---|---|
| **RF-070** | El formulario de alta DEBE solicitar: descripción, importe, fecha y categoría. |
| **RF-071** | La categoría DEBE seleccionarse mediante una jerarquía de hasta tres niveles, en la que **el primer nivel es obligatorio** y los niveles segundo y tercero son opcionales. |
| **RF-072** | Los niveles segundo y tercero DEBEN mostrar únicamente las opciones que dependan de la selección del nivel anterior. |
| **RF-073** | Cambiar la selección de un nivel DEBE descartar las selecciones de los niveles inferiores. |
| **RF-074** | El importe DEBE ser estrictamente mayor que cero. |
| **RF-075** | El importe DEBE admitir dos decimales. Si se introducen más, el sistema DEBE redondearlo a dos decimales conforme a **RN-012** en lugar de rechazarlo. |
| **RF-076** | La fecha DEBE proponerse por defecto como la del día actual. El día actual es el del dispositivo de la persona usuaria. |
| **RF-077** | La fecha máxima seleccionable DEBE ser el día actual del dispositivo de la persona usuaria. El selector NO DEBE permitir elegir fechas posteriores. Si llegan por cualquier otra vía, el sistema DEBE rechazar las fechas que sean futuras en cualquier lugar del mundo. |
| **RF-078** | La moneda del gasto DEBE heredarse de la persona usuaria sin solicitarse en el formulario. |
| **RF-079** | El formulario DEBE ofrecer cancelar el alta y volver sin registrar nada. |
| **RF-080** | Tras un alta correcta, el sistema DEBE volver a la pantalla principal. |

### 4.8 · Detalle, edición y baja de gasto

| ID | Requisito |
|---|---|
| **RF-090** | La vista de detalle DEBE mostrar todos los datos del gasto en modo consulta, con los campos no modificables. |
| **RF-091** | La vista de detalle DEBE ofrecer activar la edición, lo que habilita los campos modificables. |
| **RF-092** | La edición DEBE aplicar exactamente las mismas validaciones que el alta. |
| **RF-093** | Al guardar una edición sin cambios reales, el sistema NO DEBE realizar ninguna modificación. |
| **RF-094** | La vista de detalle DEBE ofrecer eliminar el gasto. |
| **RF-095** | Toda eliminación de un gasto DEBE requerir confirmación explícita. |
| **RF-096** | Tras eliminar un gasto, el sistema DEBE volver a la lista actualizada. |
| **RF-097** | Si se intenta acceder al detalle de un gasto inexistente o ajeno, el sistema DEBE responder como si no existiera, sin revelar cuál de los dos casos es. |

### 4.9 · Perfil

| ID | Requisito |
|---|---|
| **RF-100** | El perfil DEBE mostrar: correo, nombre, apellidos, sexo, país, moneda y fecha de alta. |
| **RF-101** | Los datos DEBEN presentarse inicialmente en modo consulta. |
| **RF-102** | El correo NO DEBE ser modificable (ver **RN-006**). |
| **RF-103** | La moneda NO DEBE ser modificable (ver **RN-007**). |
| **RF-104** | Nombre, apellidos, sexo y país DEBEN ser modificables. |
| **RF-105** | La acción de guardar DEBE estar disponible únicamente cuando haya cambios pendientes. |
| **RF-106** | Las modificaciones DEBEN validarse con los mismos criterios que en el alta. |

### 4.10 · Cambio de contraseña

| ID | Requisito |
|---|---|
| **RF-110** | El cambio de contraseña DEBE solicitar la contraseña actual y la nueva. |
| **RF-111** | El sistema DEBE verificar la contraseña actual antes de aplicar el cambio. |
| **RF-112** | La nueva contraseña DEBE cumplir los requisitos de **RN-001**. |
| **RF-113** | La nueva contraseña NO DEBE coincidir con la actual. |
| **RF-114** | Tras un cambio correcto, todas las sesiones DEBEN invalidarse y la persona DEBE volver a autenticarse. |

### 4.11 · Baja de cuenta

| ID | Requisito |
|---|---|
| **RF-120** | La eliminación de cuenta DEBE advertir de forma inequívoca de que la acción es irreversible y de que se eliminarán todos los gastos. |
| **RF-121** | La eliminación DEBE requerir la introducción de la contraseña actual. |
| **RF-122** | La eliminación DEBE borrar del sistema la cuenta y la totalidad de los gastos asociados, de forma que no queden datos residuales. |
| **RF-123** | La eliminación DEBE ser atómica: o se elimina todo, o no se elimina nada. |
| **RF-124** | Tras la eliminación, el correo DEBE quedar disponible para un nuevo alta. |
| **RF-125** | Tras la eliminación, el sistema DEBE llevar a la página de presentación. |

### 4.12 · Transversales

| ID | Requisito |
|---|---|
| **RF-130** | El sistema DEBE disponer de un mecanismo único y consistente para mostrar mensajes de error y de confirmación en toda la aplicación. |
| **RF-131** | Ningún mensaje dirigido a la persona usuaria DEBE exponer detalles técnicos internos. |
| **RF-132** | Toda operación que modifique o elimine datos DEBE ofrecer una indicación visible de su resultado. |
| **RF-133** | Ninguna persona DEBE poder acceder, modificar ni eliminar datos de otra, por ningún camino. |
| **RF-134** | Toda pantalla DEBE ser utilizable en anchuras de móvil y de escritorio. |
| **RF-135** | Toda acción DEBE ser ejecutable tanto con cursor como con dedo. |

---

## 5. Reglas de negocio

| ID | Regla |
|---|---|
| **RN-001** | Una contraseña válida tiene entre 8 y 64 caracteres e incluye al menos: una letra, un número y un carácter especial. No se distingue entre mayúsculas y minúsculas a efectos de este requisito: basta con que haya una letra, sea del tipo que sea, con o sin tilde y de cualquier alfabeto (por ejemplo, `ñ`, `á` o `ç` cuentan como letra). Se consideran caracteres especiales los no alfanuméricos imprimibles del conjunto ASCII. Los espacios iniciales y finales se descartan; los intermedios son válidos. |
| **RN-002** | Se admiten como máximo 5 intentos de autenticación fallidos por minuto desde un mismo origen de red. Un intento correcto no reinicia la cuenta. La verificación de la contraseña actual que exigen el cambio de contraseña y la eliminación de cuenta admite como máximo 5 fallos por minuto para una misma cuenta. |
| **RN-003** | Los indicadores se calculan sobre el año natural y el mes natural en curso, según la fecha del gasto. El año y el mes en curso son los del día actual en el dispositivo de la persona usuaria. |
| **RN-004** | La jerarquía de categorías tiene tres niveles. El primero es obligatorio en todo gasto; el segundo y el tercero son opcionales. |
| **RN-005** | El catálogo de categorías lo define el sistema. En V1 no existen categorías creadas por la persona usuaria. |
| **RN-006** | El correo electrónico es el identificador de la cuenta y no es modificable en V1. |
| **RN-007** | La moneda se fija en el alta y no es modificable en V1, para que los acumulados sean sumables sin ambigüedad. |
| **RN-008** | Un gasto conserva la moneda vigente en el momento de su registro, aunque la moneda de la persona cambiara en el futuro. |
| **RN-009** | Un importe es siempre estrictamente positivo. La V1 no contempla ingresos ni importes negativos. |
| **RN-010** | Los datos de un formulario no guardado se pierden si la sesión caduca. La V1 no conserva borradores. |
| **RN-011** | La V1 contempla únicamente la baja definitiva de la cuenta. La baja lógica se incorpora en V2. |
| **RN-012** | Los importes se redondean a dos decimales al alza en el caso intermedio: 2,345 pasa a 2,35. El redondeo se aplica una sola vez, al registrar o modificar el gasto, nunca al calcular acumulados. |
| **RN-013** | Un gasto pertenece a su categoría asignada y a todas sus categorías ascendientes. Un gasto clasificado en "Fruta y verdura" (nivel 3) computa en "Supermercado" (nivel 2) y en "Alimentación" (nivel 1) a efectos de filtros e indicadores. |

---

## 6. Casos límite

| Situación | Comportamiento esperado |
|---|---|
| Alta con un correo que solo difiere en mayúsculas de uno existente | Se rechaza por duplicado (**RF-015**). |
| Gasto con fecha del 31 de diciembre consultado el 1 de enero | No computa en el indicador del año en curso (**RN-003**). |
| Se elimina el único gasto de la persona | La pantalla vuelve al estado vacío (**RF-040**). |
| Búsqueda que no devuelve nada, teniendo gastos | Mensaje de "sin coincidencias", distinto del estado vacío (**RF-043**, **RF-059**). |
| Editar un gasto para cambiarlo de mes | Ambos indicadores se recalculan (**RF-033**). |
| Dos pestañas abiertas y se cierra sesión en una | La otra requiere autenticación en su siguiente operación (**RF-026**). |
| Se elimina un gasto desde una pestaña y se intenta abrir desde otra | Se responde como si no existiera (**RF-097**). |
| Se solicita la eliminación de la cuenta con la contraseña incorrecta | No se elimina nada y se informa del fallo (**RF-121**). |
| Se introduce mal la contraseña actual más de 5 veces en un minuto al cambiarla o al eliminar la cuenta | Se rechazan los siguientes intentos hasta que pase el minuto, con el mensaje de demasiados intentos (**RN-002**) |
| Se pulsa dos veces seguidas el guardado de un gasto | Se registra un único gasto. |
| Importe con más de dos decimales | Se redondea a dos decimales y se registra el valor redondeado (**RF-075**, **RN-012**). |
| Se filtra por una categoría de nivel 1 | Aparecen también los gastos clasificados en sus niveles 2 y 3 (**RF-062**, **RN-013**). |
| Se busca "cafe" y existe un gasto descrito como "Café" | El gasto aparece en los resultados (**RF-065**). |
| Se registran dos gastos con la misma fecha y se pagina | Ningún gasto se repite ni se omite entre bloques (**RF-050**). |
| Se registra un gasto teniendo filtros aplicados en la lista | Al volver a la pantalla principal los filtros se descartan y el gasto recién creado es visible (**RF-066**). |
| Se selecciona categoría de nivel 3 y después se cambia la de nivel 1 | Las selecciones de niveles 2 y 3 se descartan (**RF-073**). |
| La persona está en una zona horaria distinta de la peninsular española | La fecha propuesta, la fecha máxima y los indicadores siguen su propio reloj (**RF-076**, **RF-077**, **RN-003**) |

---

## 7. Criterios de éxito

Medibles y comprobables al cierre de la versión.

| ID | Criterio |
|---|---|
| **CE-001** | Una persona sin cuenta previa consigue registrar su primer gasto en menos de 2 minutos desde la página de presentación, sin ayuda externa. |
| **CE-002** | Registrar un gasto desde la pantalla principal requiere como máximo 5 interacciones. |
| **CE-003** | Los indicadores coinciden al céntimo con la suma manual de los gastos del periodo, comprobado sobre un juego de datos con decimales conflictivos. |
| **CE-004** | Ninguna persona accede a datos de otra por ninguno de los caminos de la aplicación, verificado con pruebas automatizadas sobre todas las rutas que devuelven datos. |
| **CE-005** | Todas las pantallas son utilizables a 360 px y a 1280 px de anchura sin desbordamientos ni elementos inalcanzables. |
| **CE-006** | La pantalla principal se muestra en menos de 2 segundos con 500 gastos registrados. |
| **CE-007** | Ningún mensaje visible para la persona usuaria contiene trazas, nombres de tabla ni información técnica interna. |
| **CE-008** | Todos los escenarios de aceptación de las historias P1 y P2 pasan de forma automatizada. |

---

## 8. Supuestos

- **S-01** — Uso individual. No existen gastos compartidos ni cuentas conjuntas.
- **S-02** — Cada persona opera en una única moneda durante toda la V1.
- **S-03** — El volumen esperado por persona es de decenas a pocos miles de gastos, no millones.
- **S-04** — Los catálogos de países, monedas y categorías se cargan en el despliegue y no cambian durante la ejecución.
- **S-05** — El idioma de la interfaz y de los catálogos es el castellano. No hay internacionalización en V1.
- **S-06** — La V1 no se publica; se utiliza en entornos de prueba con usuarios conocidos.
- **S-07** — No hay requisitos de accesibilidad certificada en V1, aunque se evitan patrones que la impidan (ver **RF-135**).

---

## 9. Fuera de alcance

Conforme al **Principio IX** de la constitución, se registra lo excluido y el motivo.

| Funcionalidad | Motivo | Versión prevista |
|---|---|---|
| Recuperación de contraseña por correo | Arrastra una dependencia de proveedor de correo. La V1 no es pública y se usa con usuarios conocidos. | V2 |
| Baja lógica de la cuenta con periodo de conservación | Se simplifica a baja definitiva para acotar la V1. El dato de fecha de baja queda previsto en el modelo aunque no se utilice. | V2 |
| Varias monedas por persona y conversión de divisa | Requiere un servicio externo de tipos de cambio y define el comportamiento de los acumulados. | V2+ |
| Instalación como aplicación en el dispositivo | No aporta a la lógica funcional, que es la prioridad de la V1. | V2 |
| Funcionamiento sin conexión y sincronización posterior | Requiere resolución de conflictos y colas de sincronización. | V3+ |
| Pulsación larga como atajo en la lista | La funcionalidad ya está cubierta por el menú de acciones; sería un añadido de comodidad. | V2/V3 |
| Categorías personalizadas por la persona usuaria | El catálogo cerrado cubre la V1. | V2+ |
| Modificación del correo electrónico | Requiere verificación de la nueva dirección para no dejar cuentas inaccesibles. | V2 |
| Ingresos, presupuestos, gastos recurrentes, adjuntos, exportación e informes gráficos | Fuera del núcleo funcional de la V1. | Por definir |
| Roles, cuentas compartidas y administración | No forma parte del producto planteado. | — |

---

## 10. Trazabilidad

| Historia | Requisitos asociados |
|---|---|
| HU-1 · Cuenta propia y privada | RF-001 a RF-004, RF-010 a RF-017, RF-020 a RF-028 |
| HU-2 · Registrar gasto y ver acumulado | RF-030 a RF-035, RF-040 a RF-043, RF-070 a RF-080 |
| HU-3 · Consultar y corregir un gasto | RF-090 a RF-097 |
| HU-4 · Encontrar un gasto | RF-050 a RF-066 |
| HU-5 · Gestionar datos y cuenta | RF-100 a RF-106, RF-110 a RF-114, RF-120 a RF-125 |
| Transversal a todas | RF-130 a RF-135 |

---

## 11. Cuestiones abiertas

### Abiertas

Ninguna.

### Resueltas

- **CA-01** — *Catálogo concreto de categorías e iconos.* Resuelta: 147 nodos
  —11 de primer nivel, 43 de segundo y 93 de tercero— definidos en
  `categorias_gastos.json` v1.0 y cargados por `seed-categorias.sql`. El icono no
  se almacena: vive como constante en el frontend, indexada por el código de
  primer nivel. Quedan por elegir los once iconos concretos, lo que no bloquea
  ningún desarrollo porque existe un icono por defecto. Ver **RF-051**, **RF-071**
  y D-17 de `research.md`.

- **CA-02** — *Tratamiento de importes con más de dos decimales.* Resuelta en la
  versión 1.1.0: se redondean, no se rechazan. Ver **RF-075** y **RN-012**.
- **CA-03** — *Duración del periodo de inactividad.* Resuelta en la versión
  1.1.0 con un mes natural y **reducida a 7 días en la versión 1.2.0**. Ver
  **RF-025**.
