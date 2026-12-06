# Especificación funcional — App de Control de Gastos, V6

**Feature:** `006-gastos-v6`
**Versión:** 6.0.1
**Fecha:** 2026-12-04
**Estado:** aprobado por la responsable del proyecto el 2026-12-04
**Base:** `specs/005-gastos-V5/spec.md` v5.4.0, que se apoya en
`specs/004-gastos-V4/spec.md` v4.1.2, este en `specs/003-gastos-V3/spec.md`
v3.1.0 y este, en `specs/002-gastos-V2/spec.md` v2.0.0
**Origen:** `decisiones-previas.md` de esta carpeta (DP-117 a DP-131)

> **Cambios en 6.0.1** (2026-12-06, revisión F37, M-13): RF-225 precisa que, en
> la vista móvil, al recargar o abrir directamente la dirección del tablón, la
> pantalla principal queda en la pestaña «Análisis» (RF-190). Antes no se decía,
> y quedaba en «Movimientos».

> **Documento de cambios.** Este documento recoge **solo lo que la V6 cambia**
> respecto a las versiones anteriores (DP-70, DP-131). Se lee así:
>
> - **Lo que aquí no aparece sigue vigente** tal como está en el `spec.md` de la
>   versión más reciente que lo tocó: la V5, la V4, la V3 o la V2, por ese orden.
> - **Donde este documento dice algo, manda sobre las versiones anteriores.** Un
>   requisito modificado se reproduce entero, con su texto nuevo; su texto
>   vigente es el de aquí.
> - **Numeración.** Los identificadores continúan los de la V5 y no se
>   reutilizan. La columna **Origen** indica si el elemento es **nuevo** o se
>   **modifica**, y de qué decisión previa procede.
>
> Como en las versiones anteriores, el documento describe **qué** hace el
> sistema y **por qué**, nunca **cómo**, y todo requisito es verificable. El
> aspecto concreto (colores, medidas, colocación y textos exactos de la
> interfaz) va a `DESIGN.md`.

---

## 1. Resumen de la V6

La V6 mejora el análisis que introdujo la V5, permite sacar los datos de la
aplicación y deja preparado el despliegue:

- **Periodo personalizable en «Análisis de movimientos»:** además de las ventanas
  fijas de la V5, la persona elige qué días, meses o trimestres quiere ver.
- **Tablón de detalle de «Análisis por grupo»:** el reparto del gráfico
  desglosado en Grupo, Categoría y Subcategoría, con importes y porcentajes.
- **Exportación a Excel** del tablón y de la lista de movimientos.
- **Preparación del despliegue:** procedimiento para migrar y sembrar una base
  desplegada, y las dos bases de Neon listas para la V7.
- **Deuda técnica:** teclado en los grupos de opciones de los formularios,
  importes del resumen y servicio de base de datos duplicado.

La V6 **cambia el contrato del API**, que se documenta completo en esta carpeta
(DP-131). No se prevén cambios en el esquema de datos.

**Esta versión no se publica.** El despliegue pasa a la V7 (DP-117).

---

## 2. Historias de usuario

Las historias HU-1 a HU-8 se mantienen. La V6 añade escenarios a HU-2, numerados
a continuación de los de la V5, y una historia nueva, la HU-9.

### HU-2 · Registrar gastos e ingresos y saber cómo voy — **P1**

Los escenarios de esta historia llegan hasta el 14 en la V5.

15. **Dado** que estoy viendo el análisis por meses, **cuando** elijo de enero a
    junio del año pasado, **entonces** los dos gráficos muestran solo esos seis
    meses y veo siempre qué periodo estoy mirando.
16. **Dado** que he elegido un periodo, **cuando** lo restablezco, **entonces**
    vuelvo a ver el periodo habitual de esa temporalidad.
17. **Dado** que intento elegir un periodo más largo de lo permitido, **cuando**
    quiero aplicarlo, **entonces** se me indica el máximo y los gráficos no
    cambian.
18. **Dado** que veo que el 20 % de mi gasto es alimentación, **cuando** abro el
    detalle y despliego ese grupo, **entonces** veo en qué categorías y
    subcategorías se reparte, con su importe y su porcentaje sobre el total.

### HU-9 · Llevarme mis datos a una hoja de cálculo — **P2**

*Como persona usuaria, quiero descargar mis movimientos y mi reparto de gastos en
un Excel, para trabajar con ellos a mi manera o guardarlos fuera de la
aplicación.*

**Por qué esta prioridad.** La aplicación responde a las preguntas más
frecuentes, no a todas. Poder llevarse los datos cubre el resto y evita que la
persona dependa de la aplicación para conservarlos.

**Prueba independiente.** Con movimientos de varios meses, exportar la lista con
el periodo propuesto, abrir el fichero y comprobar que están todos y que la suma
de la columna de importes es el balance.

**Escenarios de aceptación**

1. **Dado** que tengo movimientos desde hace dos años, **cuando** pido exportar la
   lista, **entonces** se me propone desde la fecha de mi movimiento más antiguo
   hasta hoy, y puedo cambiarlo antes de descargar.
2. **Dado** que tengo la lista filtrada por un grupo, **cuando** pido exportarla,
   **entonces** se me indica que se aplica ese filtro y el Excel solo trae los
   movimientos de ese grupo.
3. **Dado** que abro el Excel de la lista, **cuando** sumo la columna de importes,
   **entonces** obtengo el balance de esos movimientos.
4. **Dado** que estoy viendo el detalle del análisis por grupo, **cuando** lo
   exporto, **entonces** descargo el mismo reparto, con sus tres niveles, para el
   mismo tipo y el mismo periodo.
5. **Dado** que elijo un periodo en el que no tengo movimientos, **cuando** pido
   exportar, **entonces** se me avisa y no se descarga nada.

---

## 3. Requisitos funcionales

Se agrupan por los apartados del `spec.md` de la V2 a los que pertenecen. La V6
añade el apartado **4.16 · Exportación a Excel**.

### 4.4 · Pantalla principal e indicadores

| ID | Requisito | Origen |
|---|---|---|
| **RF-189** | La pantalla principal DEBE incluir una sección **«Análisis de movimientos»** que muestra **un solo gráfico cada vez**. En su cabecera DEBE ofrecer el selector de **gráfico**, con «Balance de movimientos» (**RF-201**) y «Análisis por grupo» (**RF-202**), y un **filtro de periodo** (**RF-219**), común a los dos gráficos. Al entrar en la pantalla DEBEN estar elegidos «Balance de movimientos» y la temporalidad mensual con su periodo por defecto (**RN-026**). Cambiar de gráfico NO DEBE cambiar la temporalidad, el periodo ni el tipo elegidos (**RF-202**). | Se modifica · DP-121 |
| **RF-219** | El filtro de periodo DEBE permitir elegir la **temporalidad**, trimestral, mensual o diaria, y el **primer y el último periodo** que se quieren ver: trimestres, meses o días, según la temporalidad, siempre completos (**RN-026**). Los gráficos DEBEN cambiar solo al aplicar la elección. Cerrar el filtro sin aplicar DEBE dejarlos como estaban. | Nuevo · DP-121 |
| **RF-220** | El filtro de periodo NO DEBE permitir aplicar un periodo que incumpla los límites de **RN-031**, y DEBE indicar el motivo. | Nuevo · DP-121 |
| **RF-221** | «Análisis de movimientos» DEBE mostrar siempre la temporalidad y el periodo que se están viendo, sin necesidad de abrir el filtro. | Nuevo · DP-121 |
| **RF-222** | El filtro de periodo DEBE ofrecer restablecer el periodo por defecto de la temporalidad elegida. Cambiar de temporalidad DEBE proponer el periodo por defecto de la nueva. El periodo elegido NO DEBE recordarse al salir de la pantalla principal y volver a entrar, ni al recargarla, salvo con el tablón abierto (**RF-225**); abrir y cerrar una ventana sobre ella (**RF-193**) NO DEBE cambiarlo. | Nuevo · DP-121 |
| **RF-223** | «Análisis por grupo» DEBE ofrecer **«Ver detalle»**, que abre el **tablón de detalle**: el reparto del mismo tipo y del mismo periodo que el gráfico, desglosado en Grupo, Categoría y Subcategoría (**RN-023**). Cada línea DEBE mostrar su nombre, su importe y su porcentaje sobre el total del tipo en el periodo. El tablón DEBE mostrar también ese total, el tipo y el periodo. Si no hay movimientos del tipo en el periodo, «Ver detalle» NO DEBE estar disponible. | Nuevo · DP-120 |
| **RF-224** | El tablón DEBE incluir todos los grupos con importe en el periodo, también los que el gráfico suma en «Resto» (**RN-032**). Al abrirse DEBE mostrar solo los grupos. Cada grupo y cada categoría con algo que desglosar DEBEN poder desplegarse y plegarse por separado, con cursor, con dedo y con teclado, y los lectores de pantalla DEBEN poder saber si están desplegados. | Nuevo · DP-120 |
| **RF-225** | El tablón DEBE mostrarse como una ventana sobre la pantalla principal, con su propia dirección y con las reglas de **RF-193** a **RF-195**. NO DEBE permitir cambiar el tipo ni el periodo. Su dirección DEBE llevar el tipo, la temporalidad y el periodo, y ningún otro dato. Si se recarga la página con el tablón abierto, o se abre su dirección directamente, el tablón DEBE mostrar ese tipo y ese periodo, y «Análisis de movimientos» DEBE quedar en «Análisis por grupo» con los mismos. En la **vista móvil**, el selector de **RF-190** DEBE quedar además en Análisis, para que al cerrar el tablón se vea ese gráfico. Si la dirección no los lleva, o no cumplen **RN-031**, DEBEN usarse gastos y la temporalidad y el periodo por defecto. | Nuevo · DP-120 |

### 4.5 · Estado vacío

| ID | Requisito | Origen |
|---|---|---|
| **RF-041** | En estado vacío (**RF-040**), la búsqueda, todos los filtros, incluido el de tipo, y la exportación de la lista (**RF-226**) DEBEN presentarse deshabilitados. En «Análisis de movimientos» (**RF-189**), el selector de gráfico y el filtro de periodo DEBEN presentarse deshabilitados, y en lugar del gráfico, sea cual sea el elegido, DEBE mostrarse un mensaje que explique que aún no hay datos. Al registrar el primer movimiento, todos ellos y el gráfico DEBEN quedar disponibles sin recargar la página. Si hay algún movimiento, aunque quede fuera del periodo elegido (**RN-026**), DEBEN seguir disponibles. | Se modifica · DP-121, DP-122 |

### 4.12 · Transversales

| ID | Requisito | Origen |
|---|---|---|
| **RF-231** | En todo grupo de opciones de los formularios en el que solo puede elegirse una y que se anuncia así a los lectores de pantalla, las flechas del teclado DEBEN pasar de una opción a otra y elegirla, y el tabulador DEBE detenerse una sola vez en el grupo. Incluye el tipo y la periodicidad de un recurrente y la periodicidad de «Repetir» (**RF-208**). | Nuevo · DP-129 |

### 4.16 · Exportación a Excel

| ID | Requisito | Origen |
|---|---|---|
| **RF-226** | La lista de movimientos DEBE ofrecer exportarse a un fichero Excel. Antes de descargarlo, el sistema DEBE pedir el periodo, con una fecha inicial y una final, y proponer desde la **fecha más antigua de los movimientos** de la persona hasta el día actual de su dispositivo. La fecha final NO DEBE ser anterior a la inicial ni posterior al día actual. | Nuevo · DP-122 |
| **RF-227** | La exportación de la lista DEBE incluir todos los movimientos del periodo que cumplan la búsqueda y los filtros activos, no solo los ya cargados en pantalla. El periodo elegido al exportar DEBE sustituir al filtro de fechas de la lista, sin modificarlo. Antes de descargar DEBE indicarse qué búsqueda y qué filtros se aplican. | Nuevo · DP-122 |
| **RF-228** | El Excel de la lista DEBE tener una fila por movimiento, en el orden de la lista (**RF-050**), con las columnas Fecha, Tipo, Descripción, Grupo, Categoría, Subcategoría, Importe y Moneda. El importe de los gastos DEBE ir en negativo, de modo que la suma de la columna sea el balance. | Nuevo · DP-122 |
| **RF-229** | El tablón de detalle (**RF-223**) DEBE ofrecer exportarse a un fichero Excel con el mismo tipo y el mismo periodo, esté plegado o desplegado. DEBE tener las columnas Grupo, Categoría, Subcategoría, Importe y Porcentaje, con los importes en positivo, y una fila por cada punto de la jerarquía en el que haya movimientos clasificados directamente. NO DEBE llevar filas de subtotal ni de total, de modo que la suma de la columna de importes sea el total del tablón. | Nuevo · DP-122 |
| **RF-230** | En los ficheros exportados, los importes DEBEN ser números, las fechas DEBEN ser fechas y los textos que escribió la persona DEBEN ser siempre texto, aunque parezcan una fórmula. Las celdas de los niveles que un movimiento no usa DEBEN quedar vacías. El nombre del fichero DEBE indicar qué contiene y de qué periodo. | Nuevo · DP-122, DP-123 |
| **RF-232** | Si no hay nada que exportar con el periodo, la búsqueda y los filtros elegidos, el sistema DEBE avisarlo y NO DEBE descargar ningún fichero. Mientras se prepara el fichero DEBE indicarse, y NO DEBE poder pedirse otra vez. Si la exportación falla, DEBE avisarse y poder reintentarse. | Nuevo · DP-122 |

---

## 4. Reglas de negocio

| ID | Regla | Origen |
|---|---|---|
| **RN-026** | **Ventana del análisis.** La ventana es el periodo elegido con **RF-219**: del primer al último trimestre natural (enero-marzo, abril-junio, julio-septiembre y octubre-diciembre), mes natural o día, los dos incluidos. Por defecto: en trimestral, los **6 últimos trimestres**; en mensual, los **12 últimos meses**; en diaria, los **30 últimos días**, terminando en el periodo en curso. Si la ventana incluye el periodo en curso, llega hasta el día actual, que es el del dispositivo de la persona (**RF-076**). | Se modifica · DP-121 |
| **RN-031** | **Límites de la ventana.** Como mucho **8 trimestres**, **12 meses** o **31 días**. El último periodo no puede ser anterior al primero ni posterior al periodo en curso. El primero no puede ser anterior al periodo que contiene el movimiento más antiguo de la persona o, si empieza antes, al primero de la ventana por defecto. | Nuevo · DP-121 |
| **RN-032** | **Cómo se desglosa el tablón.** Cuentan las categorías de los tres niveles con importe en el periodo, del sistema o propias, activas o desactivadas, como en **RN-027**. El importe de una línea es la suma de los movimientos clasificados en ella o en sus descendientes. Los movimientos clasificados directamente en un grupo o en una categoría que también tiene importe en niveles inferiores se muestran en una línea propia, **«Sin categoría»** o **«Sin subcategoría»**, la última de su nivel. Así, las líneas de un nivel suman siempre el importe de la superior. Si todo el importe está clasificado directamente en un grupo o en una categoría, no hay nada que desglosar. Las demás líneas se ordenan de mayor a menor importe y, a igual importe, como en el catálogo. | Nuevo · DP-120 |

---

## 5. Casos límite

Se añaden a los de las versiones anteriores.

| Situación | Comportamiento esperado |
|---|---|
| Se elige un periodo sin movimientos | «Balance de movimientos» muestra sus periodos a cero, y «Análisis por grupo», el texto de **RF-202**, sin «Ver detalle» (**RF-223**). |
| Se elige un solo mes, trimestre o día | Los gráficos muestran solo ese periodo. |
| Se elige un periodo que incluye el mes en curso | Cuenta hasta hoy (**RN-026**). |
| La persona empezó a usar la aplicación hace dos meses | El periodo por defecto sigue siendo de 12 meses, con ceros en los anteriores, y no se puede retroceder más (**RN-031**). |
| Se registra un movimiento más antiguo que todos los demás | Se puede retroceder hasta su periodo, y es la fecha inicial que propone la exportación (**RN-031**, **RF-226**). |
| Con un periodo elegido en mensual, se cambia a diaria | Se propone el periodo por defecto de diaria (**RF-222**). |
| Se recarga la página con el tablón abierto | El tablón y el gráfico de debajo conservan el tipo y el periodo, y en móvil la pantalla principal queda en Análisis (**RF-225**). |
| Se abre la dirección del tablón con un periodo no válido | Se muestran gastos con el periodo por defecto, sin mensaje de error (**RF-225**). |
| Todo el gasto de un grupo está apuntado solo en el grupo | El grupo aparece en el tablón y no se puede desplegar (**RN-032**). |
| Un grupo tiene gastos en una categoría y otros apuntados solo en el grupo | Al desplegarlo aparecen la categoría y, al final, «Sin categoría» (**RN-032**). |
| Los porcentajes redondeados no suman exactamente 100 | Se muestran así: cada porcentaje es el de su línea y no se ajusta para cuadrar. Los importes sí suman el total. |
| Se exporta la lista con el filtro de fechas activo | Manda el periodo de la exportación, y el filtro de la lista no cambia (**RF-227**). |
| La descripción de un movimiento empieza por «=» | En el Excel aparece el texto tal cual, sin ejecutarse (**RF-230**). |
| Se exporta un movimiento de una categoría propia desactivada | Aparece con el nombre de su categoría. |
| Se da de alta un movimiento desde otro dispositivo mientras se ve el tablón | El tablón no cambia hasta que se vuelve a abrir. El Excel puede incluirlo. |

---

## 6. Criterios de éxito

| ID | Criterio | Origen |
|---|---|---|
| **CE-016** | En las tres temporalidades, con el periodo por defecto y con uno elegido, el total del tablón coincide al céntimo con el de «Análisis por grupo», y las líneas de cada nivel suman el importe de la superior, comprobado de forma automatizada. | Nuevo · DP-120, DP-121 |
| **CE-017** | Leídos los dos ficheros Excel, cada importe coincide al céntimo con la base de datos. La suma de la lista es el balance de los movimientos exportados, y la del tablón, su total, comprobado de forma automatizada. | Nuevo · DP-123 |
| **CE-018** | Siguiendo solo el procedimiento escrito, una base vacía queda migrada y sembrada solo con la imagen de migración, y la aplicación responde sin errores a las rutas de catálogo. | Nuevo · DP-124 |
| **CE-019** | Al cerrar la V6, las bases de Neon de desarrollo y de producción tienen todas las migraciones y los catálogos vigentes, y la de producción no tiene ninguna persona usuaria ni ningún movimiento. | Nuevo · DP-125 |

Los demás criterios se mantienen y se comprueban de nuevo al cierre de la V6.
**CE-013** se comprueba también con un periodo elegido por la persona.

---

## 7. Supuestos

Sustituyen a los de la V5 con el mismo identificador. Los demás se mantienen.

- **S-02** — Cada persona opera en una única moneda durante toda la V6.
- **S-05** — El idioma de la interfaz, de los catálogos y de los ficheros
  exportados es el castellano. No hay internacionalización en V6.
- **S-06** — La V6 no se publica. Se desarrolla en local y su validación final se
  hace con la aplicación en local contra la base de desarrollo de Neon (DP-117,
  DP-126).
- **S-07** — No hay requisitos de accesibilidad certificada en V6, aunque se
  evitan patrones que la impidan (ver **RF-135**, **RF-039**, **RF-069**,
  **RF-199**, **RF-203**, **RF-205**, **RF-224**, **RF-231**).
- **S-08** — La V6 cambia el contrato del API y no se prevé que cambie el esquema
  de datos. Las bases de Neon se vacían antes de prepararlas, con confirmación
  expresa de la responsable para cada una (DP-125).

---

## 8. Fuera de alcance

Conforme al **Principio IX**, la tabla completa de exclusiones es la de los
`spec.md` de la V5, la V4, la V3 y la V2, con estos cambios. El inventario
detallado está en `pendientes-futuras-versiones.md` de esta carpeta.

**Entran en la V6** y salen de la tabla: la exportación, el procedimiento de
migración y siembra en un entorno desplegado (EM-024), el reset de Neon y el
principio de conservación de datos.

**Cambian de versión prevista**

| Funcionalidad | Motivo | Versión prevista |
|---|---|---|
| Estrategia de despliegue y sondas, instalación como aplicación y observación de CE-001 en un teléfono físico | La V6 no se publica (DP-117) | V7 |
| Decisión sobre CORS, dominio y quién lanza el proceso programado en producción | Dependen del despliegue (DP-117) | V7 |
| Angular 22 | No se mezcla con funcionalidades nuevas ni con el primer despliegue (DP-119) | Después de la V7, antes de junio de 2027 |

**Exclusiones nuevas**

| Funcionalidad | Motivo | Versión prevista |
|---|---|---|
| Fechas sueltas en las temporalidades mensual y trimestral | Un periodo a medias parecería un mal periodo (DP-121) | — |
| Recordar el periodo elegido entre visitas | Se abre siempre con el periodo por defecto (DP-121) | Por definir |
| Comparar dos periodos | No se ha pedido | Por definir |
| Cambiar el tipo o el periodo dentro del tablón | Muestra lo elegido en el gráfico (DP-120) | — |
| Exportar «Balance de movimientos» | Se exportan el tablón y la lista (DP-122) | Por definir |
| Exportar a otros formatos, como CSV o PDF | Se pidió Excel (DP-122) | Por definir |
| Importar movimientos desde un fichero | No se ha pedido | Por definir |
| Filas de subtotal en el Excel del tablón | Sumar la columna contaría los importes varias veces (DP-122) | — |

---

## 9. Trazabilidad

### Historias y requisitos de la V6

| Historia | Requisitos de la V6 |
|---|---|
| HU-2 · Registrar movimientos y saber cómo voy | RF-041, RF-189, RF-219 a RF-225, RN-026, RN-031, RN-032 |
| HU-9 · Llevarme mis datos a una hoja de cálculo | RF-226 a RF-230, RF-232 |
| HU-8 · No volver a apuntar lo que se repite | RF-231 |

### Decisiones previas que no generan requisitos funcionales

| Decisión | Destino |
|---|---|
| DP-117 (sin despliegue), DP-118 (numeración), DP-119 (Angular 22), DP-131 (documentos) | Este documento (apartados 1, 7 y 8), `plan.md`, `tasks.md`, `AGENTS.md` |
| DP-123 (importes en Excel) y DP-127 (conservación de datos) | `specs/constitution.md` 1.4.0; CE-017 |
| DP-124 (imagen de migración), DP-125 y DP-126 (bases de Neon) | CE-018 y CE-019, `research.md`, `plan.md`, `README.md` |
| DP-128 (servicio `db`) y DP-130 (`number` en el resumen, Principio III) | `plan.md`, `tasks.md` |
| La forma concreta de DP-120, DP-121 y DP-122 | `DESIGN.md` |

### Elementos anteriores que se mantienen sin cambio de texto

Siguen vigentes tal cual y se aplican también a lo nuevo: **RF-133** (nadie accede
a datos de otra persona, tampoco al exportar), **RF-134** (todo lo nuevo está en
las dos vistas), **RF-199** (selectores de fecha propios), **RF-192** («Grupos con
más gasto» sigue siendo del año en curso) y **RF-201** a **RF-205**, cuya
«ventana de la temporalidad elegida» es la de **RN-026** de este documento.

---

## 10. Cuestiones abiertas

**Abiertas en este documento:** ninguna.

**Resueltas:** CA-V6-01 a CA-V6-11 y CA-V6-14, el 2026-12-04, en
`decisiones-previas.md` de esta carpeta. Quedan para `research.md` la biblioteca
de Excel (CA-V6-12) y, para la fase que prepara las bases, consultar qué
contienen las de Neon (CA-V6-13), que no cambian lo que se especifica aquí.
