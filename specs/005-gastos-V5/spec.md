# Especificación funcional — App de Control de Gastos, V5

**Feature:** `005-gastos-v5`
**Versión:** 5.4.0
**Fecha:** 2026-11-26
**Estado:** aprobado por la responsable del proyecto el 2026-11-27
**Base:** `specs/004-gastos-V4/spec.md` v4.1.2, que se apoya en
`specs/003-gastos-V3/spec.md` v3.1.0 y este, en `specs/002-gastos-V2/spec.md`
v2.0.0
**Origen:** `decisiones-previas.md` de esta carpeta (DP-95 a DP-112 y DP-114 a DP-116)

> **Cambios en 5.4.0** (2026-12-03, AJ-24): RF-203 se modifica. En la vista de
> escritorio, la leyenda de «Análisis por grupo» deja de mostrar el importe. El
> escenario 12 de HU-2 se ajusta (DP-116).
>
> **Cambios en 5.3.0** (2026-12-03, AJ-19): se retira RF-206, el minigráfico
> del año. RF-033, RF-134 y el escenario 14 de HU-2 dejan de citarlo (DP-115).
>
> **Cambios en 5.2.1** (2026-12-03, AJ-17): RF-041 se modifica. Sin ningún
> movimiento, los selectores de «Análisis de movimientos» se deshabilitan y un
> mensaje ocupa el lugar del gráfico. Cambia el caso límite correspondiente del
> apartado 5 (DP-114).
>
> **Cambios en 5.2.0** (2026-11-27, al redactar el contrato): se añade RN-030,
> un máximo de 50 recurrentes por persona (DP-107).
>
> **Cambios en 5.1.0** (2026-11-27, al redactar `data-model.md`): RF-214 se
> modifica. Un recurrente eliminado se conserva en la base de datos, marcado
> como eliminado, igual que uno terminado (DP-107).
>
> **Documento de cambios.** Este documento recoge **solo lo que la V5 cambia**
> respecto a la V4, la V3 y la V2 (DP-70, DP-98). Se lee así:
>
> - **Lo que aquí no aparece sigue vigente** tal como está en el `spec.md` de la
>   V4 o, si la V4 no lo tocó, en el de la V3 y, si tampoco, en el de la V2.
> - **Donde este documento dice algo, manda sobre las versiones anteriores.** Un
>   requisito modificado se reproduce entero, con su texto nuevo; su texto
>   vigente es el de aquí.
> - **Numeración.** Los identificadores continúan los de la V4 y no se
>   reutilizan. La columna **Origen** indica si el elemento es **nuevo** o se
>   **modifica**, y de qué decisión previa procede.
>
> Como en las versiones anteriores, el documento describe **qué** hace el
> sistema y **por qué**, nunca **cómo**, y todo requisito es verificable. El
> aspecto concreto (colores, medidas, colocación y textos exactos de la
> interfaz) va a `DESIGN.md`.

---

## 1. Resumen de la V5

La V5 da contenido a lo que la V4 dejó reservado en la pantalla principal y
añade los movimientos recurrentes:

- **Análisis de movimientos:** un gráfico cada vez, elegido con un selector.
  «Balance de movimientos» muestra ingresos y gastos por periodo, y «Análisis
  por grupo», el reparto por grupo. Los dos tienen tres temporalidades:
  trimestral, mensual y diaria.
- **«Grupos con más gasto» real**, calculado para cada persona, en lugar de la
  lista fija de la V4.
- **Movimientos recurrentes**, mensuales o semanales, que el sistema genera
  solo el día que toca. Se crean desde el alta de un movimiento o desde la
  nueva ventana «Mis recurrentes».
- **Limpieza periódica de las sesiones caducadas** (EM-022), en el mismo
  proceso programado que genera los recurrentes.

A diferencia de la V4, **la V5 cambia el esquema de datos y el contrato del
API**, que se documentan completos en esta carpeta (DP-98).

**Esta versión no se hará pública ni se desplegará.** El despliegue pasa a la
V6 (DP-96).

---

## 2. Historias de usuario

Las historias HU-1 a HU-7 se mantienen. La V5 añade escenarios a dos de ellas,
numerados a continuación de los de la V4, y una historia nueva, la HU-8.

### HU-2 · Registrar gastos e ingresos y saber cómo voy — **P1**

Los escenarios de esta historia llegan hasta el 10 en la V4.

11. **Dado** que tengo movimientos de varios meses, **cuando** abro el análisis,
    **entonces** veo mis ingresos y mis gastos de cada uno de los últimos doce
    meses, y puedo cambiar a verlos por trimestres o por días.
12. **Dado** que estoy viendo el análisis, **cuando** elijo el análisis por
    grupo, **entonces** veo en qué grupos se reparte mi gasto en el mismo
    periodo, con su porcentaje, y puedo cambiar a ver mis ingresos. En el móvil veo
    también el importe de cada grupo; en el ordenador, al señalar su sector.
13. **Dado** que toco una barra o un sector de un gráfico, **cuando** lo
    selecciono, **entonces** veo su importe exacto.
14. **Dado** que estoy en el ordenador, **cuando** miro los indicadores del año,
    **entonces** veo los cinco grupos en los que más he gastado este año.

### HU-6 · Organizar mis movimientos con categorías propias — **P2**

Los escenarios de esta historia llegan hasta el 12 en la V4.

13. **Dado** que una categoría propia la usa un movimiento recurrente, **cuando**
    la elimino, **entonces** se me ofrece pasar sus movimientos y sus
    recurrentes a otra categoría o desactivarla, y en ese caso el recurrente
    queda en pausa.

### HU-8 · No volver a apuntar lo que se repite — **P2**

*Como persona usuaria, quiero que la aplicación apunte por mí los gastos y los
ingresos que se repiten cada mes o cada semana, para no tener que registrarlos
a mano cada vez.*

**Por qué esta prioridad.** El alquiler, la nómina o una suscripción son buena
parte de los movimientos de cada mes. Registrarlos a mano es repetitivo, y
olvidarse de uno descuadra los indicadores.

**Prueba independiente.** Crear un recurrente mensual que empieza hoy, comprobar
que aparece el movimiento de hoy y que, al llegar el mismo día del mes
siguiente, aparece otro igual sin hacer nada.

**Escenarios de aceptación**

1. **Dado** que estoy registrando el alquiler, **cuando** activo «Repetir», elijo
   mensual y guardo, **entonces** se registra el movimiento de hoy y, cada mes,
   el mismo día, se registra solo otro igual.
2. **Dado** que quiero empezar a apuntar una cuota el mes que viene, **cuando**
   creo un recurrente desde «Mis recurrentes» con fecha de inicio futura,
   **entonces** no se registra nada hasta esa fecha.
3. **Dado** que me suben el alquiler, **cuando** cambio el importe del
   recurrente, **entonces** los próximos movimientos llevan el importe nuevo y
   los ya registrados no cambian.
4. **Dado** que me voy de vacaciones, **cuando** pauso un recurrente semanal,
   **entonces** no se registra nada mientras está en pausa y, al reanudarlo,
   no se registran las semanas que pasaron.
5. **Dado** que veo mi lista de movimientos, **cuando** un movimiento lo ha
   registrado un recurrente, **entonces** se distingue con un icono.
6. **Dado** que un movimiento registrado por un recurrente está mal, **cuando**
   lo corrijo o lo elimino, **entonces** solo cambia ese movimiento.
7. **Dado** que dejo de pagar una suscripción, **cuando** elimino su recurrente,
   **entonces** deja de registrarse y los movimientos ya registrados se
   conservan.

---

## 3. Requisitos funcionales

Se agrupan por los apartados del `spec.md` de la V2 a los que pertenecen. La
V5 añade el apartado **4.15 · Movimientos recurrentes**.

### 4.3 · Autenticación y sesión

| ID | Requisito | Origen |
|---|---|---|
| **RF-200** | El sistema DEBE eliminar una vez al día las sesiones que ya no pueden usarse. Una sesión se elimina entera cuando su credencial más reciente ha caducado o la sesión está revocada, y han pasado al menos 30 días desde entonces. Mientras una sesión pueda usarse, NO DEBE eliminarse ninguna de sus credenciales, para que la detección de reuso de credenciales (D-10) siga funcionando. Eliminar sesiones NO DEBE cambiar cuándo caduca una sesión (**RF-025**). | Nuevo · DP-110 |

### 4.4 · Pantalla principal e indicadores

| ID | Requisito | Origen |
|---|---|---|
| **RF-189** | La pantalla principal DEBE incluir una sección **«Análisis de movimientos»** que muestra **un solo gráfico cada vez**. En su cabecera DEBE ofrecer dos selectores: el de **gráfico**, con «Balance de movimientos» (**RF-201**) y «Análisis por grupo» (**RF-202**), y el de **temporalidad**, con trimestral, mensual y diaria (**RN-026**), común a los dos gráficos. Al entrar en la pantalla DEBEN estar elegidos «Balance de movimientos» y mensual. Cambiar de gráfico NO DEBE cambiar la temporalidad ni el tipo elegidos (**RF-202**). | Se modifica · DP-101 |
| **RF-201** | **«Balance de movimientos»** DEBE mostrar, para cada periodo de la ventana de la temporalidad elegida (**RN-026**), el total de ingresos y el total de gastos de la persona en barras separadas, distinguidas por su tipo. Un periodo sin movimientos de un tipo DEBE mostrar cero para ese tipo. | Nuevo · DP-101 |
| **RF-202** | **«Análisis por grupo»** DEBE mostrar en un gráfico circular cómo se reparte, por grupos, el total de un tipo de movimiento en toda la ventana de la temporalidad elegida (**RN-026**, **RN-027**). DEBE ofrecer elegir **gastos** o **ingresos**, nunca los dos a la vez, con gastos elegido al entrar en la pantalla. DEBE mostrar un sector por cada uno de los seis grupos de mayor importe y, si hay más, un séptimo, **«Resto»**, con la suma de los demás. Si no hay movimientos del tipo elegido en la ventana, DEBE mostrar un texto en lugar del gráfico. | Nuevo · DP-101, DP-111 |
| **RF-203** | Cada grupo del gráfico de **RF-202** DEBE tener un **color fijo**, el mismo en todas las temporalidades. Los grupos propios visibles DEBEN tomar colores que no use ningún otro grupo visible del mismo gráfico. Junto al gráfico DEBE mostrarse una leyenda con el color, el nombre y el porcentaje de cada sector, de modo que el color nunca sea la única forma de identificarlo. En la **vista móvil**, la leyenda DEBE mostrar además el importe de cada sector; en la **vista de escritorio** NO DEBE mostrarlo, y el importe se consulta en el propio sector (**RF-204**). | Nuevo · DP-101, DP-111, DP-116 |
| **RF-204** | Al pasar el cursor por una barra o un sector, o al tocarlo, DEBE mostrarse su importe exacto. Los gráficos NO DEBEN depender de la búsqueda ni de los filtros de la lista. | Nuevo · DP-102 |
| **RF-205** | Cada gráfico de **RF-201** y **RF-202** DEBE ir acompañado de una tabla con los mismos datos, oculta a la vista y disponible para los lectores de pantalla, que DEBE corresponder siempre al gráfico, la temporalidad y el tipo elegidos. La tabla de **RF-202** DEBE incluir todos los grupos, también los que suma «Resto». | Nuevo · DP-104 |
| **RF-206** | **Retirado** (5.3.0). Pedía un minigráfico del año en la vista de escritorio. El identificador no se reutiliza. | Se retira · DP-115 |
| **RF-192** | En la **vista de escritorio**, junto a los indicadores del año, DEBE mostrarse la lista **«Grupos con más gasto»**: los cinco grupos de gasto de mayor importe de la persona en el año en curso, de mayor a menor, numerados del 1 al 5, solo con su posición y su nombre, sin importes (**RN-027**). Si hay menos de cinco grupos con gasto, DEBEN mostrarse solo los que haya. Si no hay gastos en el año, DEBE mostrarse un texto en lugar de la lista. NO DEBE mostrarse en la vista móvil. | Se modifica · DP-106 |
| **RF-033** | Los indicadores, los gráficos de «Análisis» y «Grupos con más gasto» DEBEN recalcularse tras cualquier alta, modificación, eliminación o duplicado de un movimiento, y reflejar los movimientos generados por los recurrentes (**RF-215**). | Se modifica · DP-101, DP-106, DP-115 |
| **RF-035** | El menú de perfil DEBE ofrecer acceso a los datos personales, a «Mis categorías», a «Mis recurrentes» y al cierre de sesión. | Se modifica · DP-108 |

### 4.5 · Estado vacío

| ID | Requisito | Origen |
|---|---|---|
| **RF-041** | En estado vacío (**RF-040**), la búsqueda y todos los filtros, incluido el de tipo, DEBEN presentarse deshabilitados. En «Análisis de movimientos» (**RF-189**), los selectores de gráfico y de temporalidad DEBEN presentarse deshabilitados, y en lugar del gráfico, sea cual sea el elegido, DEBE mostrarse un mensaje que explique que aún no hay datos. Al registrar el primer movimiento, los selectores y el gráfico DEBEN aparecer sin recargar la página. Si hay algún movimiento, aunque quede fuera de la ventana elegida (**RN-026**), los selectores DEBEN seguir disponibles. | Se modifica · DP-114 |

### 4.6 · Lista de movimientos

| ID | Requisito | Origen |
|---|---|---|
| **RF-207** | Un movimiento generado por un recurrente DEBE distinguirse en la lista con un icono de repetición junto a su descripción, con un texto equivalente para los lectores de pantalla. En su detalle DEBE indicarse que lo generó un recurrente. | Nuevo · DP-108 |

### 4.7 · Alta de movimiento

| ID | Requisito | Origen |
|---|---|---|
| **RF-208** | El alta de un movimiento DEBE ofrecer la opción **«Repetir»**, desactivada al abrir el formulario. Al activarla, el formulario DEBE pedir la periodicidad, mensual o semanal, y ofrecer una fecha de fin opcional. Al guardar, el sistema DEBE registrar el movimiento y crear un recurrente con sus mismos datos cuya fecha de inicio es la del movimiento (**RF-209**). «Repetir» NO DEBE ofrecerse al editar ni al duplicar un movimiento. | Nuevo · DP-108 |

### 4.14 · Categorías personalizadas

| ID | Requisito | Origen |
|---|---|---|
| **RF-166** | Si ni la categoría ni ninguna de sus descendientes tiene movimientos **ni recurrentes no terminados** (**RF-216**), la eliminación DEBE borrarla definitivamente con toda su rama. Los recurrentes terminados de la rama DEBEN pasar entonces a la categoría del sistema «Otros gastos» u «Otros ingresos», según su tipo. | Se modifica · DP-107 |
| **RF-167** | Si algún punto de la rama tiene movimientos **o recurrentes no terminados**, el sistema DEBE ofrecer recategorizarlos todos a una única categoría, elegida por la persona, activa, del mismo tipo y que no pertenezca a la rama. No DEBE permitirse recategorizar solo una parte. Los recurrentes terminados de la rama DEBEN pasar también a esa categoría. | Se modifica · DP-107 |
| **RF-168** | Si la persona recategoriza los movimientos y los recurrentes, la rama DEBE borrarse definitivamente. Si no, la rama entera DEBE desactivarse, y los recurrentes no terminados de la rama DEBEN pausarse (**RF-213**). | Se modifica · DP-107 |
| **RF-169** | Recategorizar y borrar DEBE ser atómico: o se recategorizan todos los movimientos y recurrentes y se borra la rama, o no cambia nada. | Se modifica · DP-107 |

### 4.15 · Movimientos recurrentes

| ID | Requisito | Origen |
|---|---|---|
| **RF-209** | Un **recurrente** DEBE tener un tipo, un importe, una descripción y una categoría, con las mismas reglas que un movimiento (**RF-092**), una periodicidad, **mensual** o **semanal**, una fecha de inicio obligatoria y una fecha de fin opcional, que NO DEBE ser anterior a la de inicio. Su moneda DEBE ser la de la persona (**RF-078**). | Nuevo · DP-107 |
| **RF-210** | La ventana **«Mis recurrentes»**, accesible desde el menú de perfil (**RF-035**), DEBE mostrar los recurrentes no terminados de la persona (**RF-216**) y permitir crearlos, editarlos, pausarlos, reanudarlos y eliminarlos. Para cada recurrente DEBE indicar su descripción, su importe, su tipo, su periodicidad y si está en pausa, y, si lo pausó el sistema (**RF-168**), por qué. | Nuevo · DP-108 |
| **RF-211** | Crear un recurrente desde «Mis recurrentes» NO DEBE registrar ningún movimiento. Su fecha de inicio PUEDE ser pasada, de hoy o futura. | Nuevo · DP-108 |
| **RF-212** | Al editar un recurrente DEBEN poder cambiarse todos sus datos salvo el tipo. Los cambios DEBEN aplicarse solo a los movimientos que se generen después, nunca a los ya generados. | Nuevo · DP-107 |
| **RF-213** | Un recurrente DEBE poder pausarse y reanudarse. Mientras está en pausa NO DEBE generar movimientos, y al reanudarlo NO DEBEN generarse los de las fechas que pasaron en pausa. Si su categoría está desactivada, reanudarlo DEBE exigir elegir antes una categoría activa del mismo tipo. | Nuevo · DP-107 |
| **RF-214** | Eliminar un recurrente DEBE requerir confirmación explícita y NO DEBE modificar ni eliminar los movimientos que ya generó. Como un recurrente terminado (**RF-216**), deja de generar y de mostrarse, pero su registro DEBE conservarse, marcado como eliminado. Lo que este documento dice de los recurrentes terminados vale igual para los eliminados. | Nuevo · DP-107 |
| **RF-215** | El sistema DEBE generar cada día los movimientos de los recurrentes que tocan ese día (**RN-028**, **RN-029**), con los datos que tenga el recurrente en ese momento. Un movimiento generado DEBE ser un movimiento normal de la persona: DEBE poder consultarse, editarse, duplicarse y eliminarse como cualquier otro, sin afectar al recurrente. | Nuevo · DP-107, DP-109 |
| **RF-216** | Cuando pasa la fecha de fin de un recurrente, el sistema DEBE darlo por **terminado**: NO DEBE volver a generar movimientos ni mostrarse en «Mis recurrentes», pero su registro DEBE conservarse, marcado como desactivado. Sus movimientos generados se conservan y siguen indicando que los generó un recurrente (**RF-207**). | Nuevo · DP-107 |
| **RF-217** | «Mis recurrentes» DEBE mostrarse como una ventana sobre la pantalla principal, con su propia dirección y con las mismas reglas que **RF-193** a **RF-196**. El alta y la edición de un recurrente DEBEN mostrarse dentro de la misma ventana, sustituyendo a la lista, con un control para volver a ella, como en **RF-198**. | Nuevo · DP-108 |

### 4.11 · Baja de cuenta

| ID | Requisito | Origen |
|---|---|---|
| **RF-218** | La baja de la cuenta DEBE eliminar también todos los recurrentes de la persona, terminados incluidos. | Nuevo · DP-107 |

### 4.12 · Transversales

| ID | Requisito | Origen |
|---|---|---|
| **RF-134** | Toda pantalla DEBE ser utilizable en anchuras de móvil y de escritorio. La aplicación DEBE presentar una **vista móvil** por debajo de 1024 px de anchura y una **vista de escritorio** desde 1024 px. La vista de escritorio solo reorganiza el contenido: NO DEBE ofrecer funciones que no tenga la móvil. La única excepción es **RF-192**. | Se modifica · DP-105, DP-115 |

---

## 4. Reglas de negocio

| ID | Regla | Origen |
|---|---|---|
| **RN-025** | La lista de **RF-192** refleja los movimientos de cada persona. Sustituye a la lista estática de la V4, que impedía publicarla. | Se modifica · DP-106 |
| **RN-026** | **Ventanas de las temporalidades.** Trimestral: los **6 últimos trimestres naturales** (enero-marzo, abril-junio, julio-septiembre y octubre-diciembre). Mensual: los **12 últimos meses naturales**. Diaria: los **30 últimos días**. Las tres terminan en el periodo en curso, aunque esté incompleto, y el día actual es el del dispositivo de la persona (**RF-076**). | Nuevo · DP-101 |
| **RN-027** | **Qué grupos cuentan.** En **RF-192** y **RF-202** cuenta todo grupo (categoría de nivel 1) del tipo que corresponde con importe en el periodo, sea del sistema o propio, activo o desactivado. El importe de un grupo es la suma de los movimientos clasificados en él o en cualquiera de sus descendientes. A igual importe, los grupos se ordenan como en el catálogo. | Nuevo · DP-106 |
| **RN-028** | **Qué día toca.** Un recurrente mensual toca cada mes el día del mes de su fecha de inicio. Si ese mes no tiene ese día, toca el último día del mes. Uno semanal toca cada semana el día de la semana de su fecha de inicio. Nunca toca antes de su fecha de inicio, después de su fecha de fin ni en una fecha anterior al día en que se creó, de modo que nunca se generan movimientos con carácter retroactivo. El día actual para el proceso es el de la hora de España. | Nuevo · DP-107 |
| **RN-029** | **A lo sumo un movimiento por recurrente y fecha.** Aunque el proceso se ejecute varias veces el mismo día, o varias instancias a la vez, un recurrente NO DEBE generar más de un movimiento para una misma fecha. Si el proceso no se ejecutó algún día, la siguiente ejecución DEBE generar los movimientos que faltan, respetando **RN-028**. | Nuevo · DP-109 |
| **RN-030** | **Como mucho 50 recurrentes por persona**, contando los activos y los pausados, de los dos tipos. Los terminados y los eliminados no cuentan. Crear uno más, desde «Mis recurrentes» o con «Repetir» en el alta, DEBE rechazarse sin registrar nada, con un mensaje que indique el límite. | Nuevo · DP-107 |

---

## 5. Casos límite

Se añaden a los de la V4, la V3 y la V2.

| Situación | Comportamiento esperado |
|---|---|
| Se intenta crear el recurrente número 51, con «Repetir» en el alta | No se registra ni el movimiento ni el recurrente, y se informa del límite (**RN-030**). |
| Una persona sin ningún movimiento abre el análisis | Los selectores están deshabilitados y un mensaje ocupa el lugar del gráfico (**RF-041**). |
| Hay movimientos, pero ninguno en la ventana elegida | Los selectores siguen disponibles. «Balance de movimientos» muestra todos los periodos a cero, y «Análisis por grupo», el texto de **RF-202**. |
| En «Análisis por grupo» con ingresos elegido, se cambia a «Balance de movimientos» y se vuelve | Sigue con ingresos y con la misma temporalidad (**RF-189**). |
| Hay exactamente seis grupos con gasto en la ventana | Se muestran los seis, sin sector «Resto» (**RF-202**). |
| Dos grupos tienen el mismo gasto en el año | Se ordenan como en el catálogo (**RN-027**). |
| El gasto de un grupo está en una categoría propia desactivada | Cuenta para su grupo (**RN-027**). |
| Un recurrente mensual empieza el 31 | Toca el 31 en los meses que lo tienen y el último día en los demás (**RN-028**). |
| Se activa «Repetir» en un alta con fecha de hace dos meses | Se registra ese movimiento y el recurrente empieza en esa fecha, pero no se generan los intermedios (**RN-028**). |
| Se crea en «Mis recurrentes» un recurrente con fecha de inicio pasada | No se genera nada hasta la próxima fecha que toque a partir de hoy (**RF-211**, **RN-028**). |
| El proceso programado se ejecuta dos veces el mismo día | No se duplica ningún movimiento (**RN-029**). |
| El proceso no se ejecuta un día | Al día siguiente se generan también los movimientos del día anterior (**RN-029**). |
| Se desactiva la categoría de un recurrente | El recurrente se pausa e indica por qué (**RF-168**, **RF-210**). |
| Se reanuda un recurrente cuya categoría está desactivada | Hay que elegir antes una categoría activa (**RF-213**). |
| Se edita un movimiento generado | Solo cambia ese movimiento; el recurrente no (**RF-215**). |
| Se cierra la ventana de alta con «Repetir» activado y sin guardar | Se pide confirmación, porque hay cambios sin guardar (**RF-196**, **RN-024**). |
| Pasa la fecha de fin de un recurrente en pausa | Pasa a terminado igual: desaparece de «Mis recurrentes» y su registro se conserva (**RF-216**). |
| Se abre el detalle de un movimiento cuyo recurrente ya terminó | Sigue indicando que lo generó un recurrente (**RF-207**, **RF-216**). |
| Se elimina una categoría propia sin movimientos y con un solo recurrente, ya terminado | Se borra sin preguntar, y el recurrente terminado pasa a «Otros gastos» u «Otros ingresos» (**RF-166**). |
| La persona está fuera de España | Sus movimientos generados pueden aparecer unas horas antes o después de su medianoche (**RN-028**). |
| Se elimina una sesión caducada que alguien intenta usar después | Se trata como una credencial no válida y se pide autenticarse de nuevo, igual que antes de eliminarla (**RF-200**, **RF-025**). |

---

## 6. Criterios de éxito

| ID | Criterio | Origen |
|---|---|---|
| **CE-013** | En cada temporalidad, el total de cada tipo de «Análisis por grupo» coincide al céntimo con la suma de ese tipo en las barras de «Balance de movimientos» de la misma ventana, comprobado de forma automatizada. | Nuevo · DP-101 |
| **CE-014** | Dos ejecuciones simultáneas del proceso programado sobre los mismos recurrentes no generan ningún movimiento duplicado, comprobado de forma automatizada. | Nuevo · DP-109 |
| **CE-015** | Un recurrente mensual y otro semanal generan, a lo largo de un año simulado, exactamente los movimientos que dicta **RN-028**, incluidos los meses sin día 31 y los febreros, comprobado de forma automatizada. | Nuevo · DP-107 |

Los demás criterios de la V4, la V3 y la V2 se mantienen y se comprueban de
nuevo al cierre de la V5.

---

## 7. Supuestos

Sustituyen a los de la V4 con el mismo identificador. Los demás se mantienen.

- **S-02** — Cada persona opera en una única moneda durante toda la V5.
- **S-05** — El idioma de la interfaz y de los catálogos es el castellano. No
  hay internacionalización en V5.
- **S-06** — La V5 no se publica ni se despliega: se desarrolla y se comprueba
  en local, con usuarios conocidos (DP-96).
- **S-07** — No hay requisitos de accesibilidad certificada en V5, aunque se
  evitan patrones que la impidan (ver **RF-135**, **RF-039**, **RF-069**,
  **RF-199**, **RF-203**, **RF-205**).
- **S-08** — La V5 cambia el esquema de datos y el contrato del API. Las
  migraciones se aplican sobre la base local de desarrollo, que no tiene datos
  reales.
- **S-10** — Las personas usuarias están en España. Por eso el proceso
  programado decide el día con la hora de España (**RN-028**).

---

## 8. Fuera de alcance

Conforme al **Principio IX**, la tabla completa de exclusiones es la de los
`spec.md` de la V4, la V3 y la V2, con estos cambios. El inventario detallado
está en `pendientes-futuras-versiones.md` de esta carpeta.

**Entran en la V5** y salen de la tabla: informes gráficos, «Grupos con más
gasto» calculados para cada persona, y gastos e ingresos recurrentes.

**Cambian de versión prevista**

| Funcionalidad | Motivo | Versión prevista |
|---|---|---|
| Procedimiento de migración y siembra en un entorno desplegado (EM-024), reset de Neon, estrategia de despliegue y sondas, principio de conservación de datos, revisión de Angular 22 y observación de CE-001 en un teléfono físico | La V5 no se despliega (DP-96) | V6 |
| Instalación como aplicación en el dispositivo | No se puede comprobar en un teléfono sin desplegar | V6 |

**Exclusiones nuevas**

| Funcionalidad | Motivo | Versión prevista |
|---|---|---|
| Periodicidad anual, trimestral u otras | Se decidió empezar por mensual y semanal (DP-107) | Por definir |
| Generar movimientos con carácter retroactivo o por adelantado | Se decidió generarlos solo el día que tocan (DP-107); por adelantado chocaría con **RF-077** | — |
| Terminar un recurrente tras un número de repeticiones | Basta la fecha de fin (DP-107) | Por definir |
| Cambiar el tipo de un recurrente | Se borra y se crea otro (DP-107) | — |
| Zona horaria de cada persona para el proceso programado | Las personas usuarias están en España (S-10) | Por definir |
| Avisar a la persona cuando se genera un movimiento | Las notificaciones siguen fuera del producto | — |
| Minigráficos en el módulo de indicadores | Se construyó el del año y se retiró: no aportaba nada a las cifras que tiene al lado (DP-115) | — |
| «Grupos con más gasto» en la vista móvil | En móvil, el reparto se ve en «Análisis por grupo» (DP-106) | — |
| Gráficos que dependan de los filtros de la lista | Se decidió que no dependan (DP-102) | — |
| Recordar la temporalidad elegida entre visitas | Se abre siempre en mensual (DP-101) | Por definir |
| Que la persona elija el color de sus grupos | Los grupos propios toman colores libres (DP-111) | Por definir |
| Búsqueda de imagen inversa del logotipo | No se espera que aporte valor (DP-100) | — |

---

## 9. Trazabilidad

### Historias y requisitos de la V5

| Historia | Requisitos de la V5 |
|---|---|
| HU-2 · Registrar movimientos y saber cómo voy | RF-033, RF-041, RF-189, RF-192, RF-201 a RF-205, RN-025 a RN-027 |
| HU-6 · Categorías propias | RF-166 a RF-169 |
| HU-8 · No volver a apuntar lo que se repite | RF-035, RF-207 a RF-217, RN-028 a RN-030 |
| HU-5 · Gestionar mis datos y mi cuenta | RF-218 |
| Transversal a todas | RF-134, RF-200 |

### Decisiones previas que no generan requisitos funcionales

| Decisión | Destino |
|---|---|
| DP-95 (alcance), DP-96 (sin despliegue), DP-97 (numeración), DP-98 (documentos), DP-99 (orden) | Este documento (apartados 1, 7 y 8), `plan.md`, `tasks.md`, `AGENTS.md` |
| DP-100 (búsqueda de marcas) | `busqueda-marcas.md` y apartado 8 de este documento |
| DP-103 (biblioteca de gráficos), y el mecanismo del proceso programado de DP-109 | `research.md` |
| La forma concreta de DP-101, DP-104, DP-105, DP-106 y DP-108, y la paleta de DP-111 | `DESIGN.md` |
| DP-112 (constitución 1.3.0) | `specs/constitution.md`, `plan.md` |

### Elementos anteriores que se mantienen sin cambio de texto

Siguen vigentes tal cual y se aplican también a lo nuevo: **RF-077** (sin fechas
futuras en un movimiento; no aplica a la fecha de inicio de un recurrente,
**RF-211**), **RF-092** (mismas validaciones), **RF-097** (lo ajeno se trata como
inexistente, también un recurrente), **RF-170** (una categoría desactivada no se
ofrece para un recurrente nuevo), **RF-171** y **RF-172**, y **RF-193** a
**RF-198** (ventanas).

---

## 10. Cuestiones abiertas

**Abiertas en este documento:** ninguna.

**Resueltas:** CA-V5-01 a CA-V5-30, entre el 2026-11-22 y el 2026-11-26, en
`decisiones-previas.md` de esta carpeta. Quedan para `research.md` la
biblioteca de gráficos, el mecanismo del proceso programado y la forma de los
endpoints nuevos, que no cambian lo que se especifica aquí.
