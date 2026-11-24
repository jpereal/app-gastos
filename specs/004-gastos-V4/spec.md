# Especificación funcional — App de Control de Gastos, V4

**Feature:** `004-gastos-v4`
**Versión:** 4.1.2
**Fecha:** 2026-11-11
**Estado:** aprobado por la responsable del proyecto el 2026-11-16
**Base:** `specs/003-gastos-V3/spec.md` v3.1.0, que a su vez se apoya en
`specs/002-gastos-V2/spec.md` v2.0.0
**Origen:** `decisiones-previas.md` de esta carpeta (DP-72 a DP-94)

> **Cambios en 4.1.0** (2026-11-22, ajustes tras la V4): RF-063 se modifica.
> Con el filtro de tipo en todos, el filtro de categoría pide antes gasto o
> ingreso (DP-93, AJ-10).
>
> **Cambios en 4.1.1** (2026-11-23, ajustes tras la V4): RF-063 se modifica.
> El tipo elegido en el filtro con el tipo en todos se aplica a la lista al
> filtrar y cambia el filtro de tipo (DP-93, AJ-12).
>
> **Cambios en 4.1.2** (2026-11-24, ajustes tras la V4): RF-191 se modifica.
> En escritorio, la pantalla principal solo se desplaza cuando la lista y el
> análisis no caben con su alto mínimo (DP-94, AJ-14).
>
> **Documento de cambios.** Este documento recoge **solo lo que la V4 cambia**
> respecto a la V3 y la V2 (DP-70, DP-75). Se lee así:
>
> - **Lo que aquí no aparece sigue vigente** tal como está en el `spec.md` de la
>   V3 o, si la V3 no lo tocó, en el de la V2.
> - **Donde este documento dice algo, manda sobre la V3 y la V2.** Un requisito
>   modificado se reproduce entero, con su texto nuevo; su texto vigente es el
>   de aquí.
> - **Numeración.** Los identificadores continúan los de la V3 y no se
>   reutilizan. La columna **Origen** indica si el elemento es **nuevo** o se
>   **modifica**, y de qué decisión previa procede.
>
> Como en las versiones anteriores, el documento describe **qué** hace el
> sistema y **por qué**, nunca **cómo**, y todo requisito es verificable. El
> aspecto concreto (colores, tipografía, iconos, medidas y textos de la
> interfaz) está en `DESIGN.md`, que la V4 reescribe entero (DP-75).

---

## 1. Resumen de la V4

La V4 es un **rediseño integral de la interfaz**. No cambia qué se puede hacer
con la aplicación, sino cómo se presenta:

- **Marca nueva:** la aplicación pasa a llamarse **Punto Claro**, con su
  logotipo.
- **Dos vistas:** la móvil, parecida a la actual, y una **vista de escritorio**
  nueva que aprovecha el ancho de la pantalla.
- **Pantalla principal reorganizada:** un único módulo de indicadores con el
  año y el mes, y una sección **Análisis** que en la V4 solo reserva su sitio.
- **Ventanas sobre la pantalla principal:** el alta, el detalle y la edición de
  un movimiento, «Mis categorías» y el perfil dejan de ser pantallas aparte.
- **Confirmación al descartar cambios** al cerrar un formulario a medias. Es la
  única conducta nueva.
- **Desplegables y calendarios propios**, con el estilo de la aplicación
  también en el panel que se abre (BU-001).
- **Paleta, tipografía e iconos nuevos**, que no generan requisitos funcionales
  y están en `DESIGN.md` y `research.md`.

**Esta versión no se hará pública ni se desplegará** (DP-73).

---

## 2. Historias de usuario

Las historias HU-1 a HU-7 se mantienen. La V4 añade escenarios de aceptación a
cinco de ellas, numerados a continuación de los de la V3 o, si la V3 no la
tocó, de los de la V2.

### HU-2 · Registrar gastos e ingresos y saber cómo voy — **P1**

Los escenarios de esta historia en la V2 llegan hasta el 7.

8. **Dado** que abro la aplicación en el ordenador, **cuando** veo la pantalla
   principal, **entonces** tengo a la vista a la vez los indicadores del año y
   del mes, mis últimos movimientos y la sección de análisis.
9. **Dado** que abro la aplicación en el móvil, **cuando** veo la pantalla
   principal, **entonces** veo los indicadores del año encima de los del mes y,
   debajo, puedo elegir entre ver mis movimientos o el análisis.
10. **Dado** que estoy registrando un gasto, **cuando** cierro el formulario
    después de escribir algo, **entonces** se me pregunta si quiero descartar lo
    escrito, y puedo seguir editando sin perder nada.

### HU-3 · Consultar y corregir un movimiento concreto — **P2**

12. **Dado** que abro un movimiento desde la lista, **cuando** veo su detalle,
    **entonces** la pantalla principal sigue detrás, y al cerrarlo vuelvo a ella
    tal como la dejé.
13. **Dado** que estoy viendo el detalle de un movimiento, **cuando** uso el
    botón Atrás del navegador, **entonces** se cierra el detalle y vuelvo a la
    pantalla principal.

### HU-4 · Encontrar un movimiento entre muchos — **P2**

9. **Dado** que estoy en el ordenador y he bajado por la lista, **cuando** uso
   el acceso para volver arriba, **entonces** la lista vuelve a su principio y
   el resto de la pantalla no se ha movido en ningún momento.

### HU-5 · Gestionar mis datos y mi cuenta — **P3**

Los escenarios de esta historia en la V2 llegan hasta el 7.

8. **Dado** que estoy cambiando mi nombre en el perfil, **cuando** cierro sin
   guardar, **entonces** se me pregunta si quiero descartar el cambio.

### HU-6 · Organizar mis movimientos con categorías propias — **P2**

12. **Dado** que estoy en «Mis categorías», **cuando** elijo crear una
    categoría, **entonces** el formulario aparece en la misma ventana y puedo
    volver a la lista sin cerrarla.

---

## 3. Requisitos funcionales

Se agrupan por los apartados del `spec.md` de la V2 a los que pertenecen.

### 4.1 · Presentación y acceso

| ID | Requisito | Origen |
|---|---|---|
| **RF-188** | La aplicación DEBE presentarse con el nombre **Punto Claro** y su logotipo en la página de presentación, en la autenticación, en el alta de cuenta y en la cabecera de la pantalla principal. El título del navegador DEBE ser «Punto Claro», y la aplicación DEBE ofrecer su icono para la pestaña del navegador y para la pantalla de inicio de iOS. Ningún texto de la interfaz DEBE seguir usando el nombre anterior. | Nuevo · DP-76 |

### 4.4 · Pantalla principal e indicadores

| ID | Requisito | Origen |
|---|---|---|
| **RF-030** | La pantalla principal DEBE mostrar el total de **ingresos**, el total de **gastos** y el **balance** del **mes en curso**. | Se modifica · DP-82 |
| **RF-036** | La pantalla principal DEBE mostrar también el total de ingresos, el total de gastos y el balance del **año en curso**. Los indicadores del año y los del mes DEBEN presentarse juntos, en un único módulo, con los del año encima y con más peso visual que los del mes, y con la misma estructura en los dos: los totales de ingresos y de gastos a un lado y el balance al otro. | Se modifica · DP-82 |
| **RF-189** | La pantalla principal DEBE incluir una sección **«Análisis de movimientos»** con dos espacios reservados para gráficos. En la V4, cada espacio DEBE mostrar solo un texto que indique que ahí irá un gráfico, sin datos de la persona ni datos inventados. | Nuevo · DP-83 |
| **RF-190** | En la **vista móvil** (**RF-134**), la pantalla principal DEBE ofrecer bajo los indicadores un selector con dos opciones, **Movimientos** y **Análisis**, que alterna entre mostrar la lista de movimientos y la sección de análisis. Al entrar en la pantalla DEBE estar elegida Movimientos. El acceso al alta (**RF-037**) DEBE ofrecerse solo con Movimientos elegida. | Nuevo · DP-82 |
| **RF-191** | En la **vista de escritorio** (**RF-134**), la pantalla principal DEBE mostrar a la vez la lista de movimientos y la sección de análisis, sin selector. La lista DEBE desplazarse dentro de su propio espacio, con su búsqueda, sus filtros y el acceso al alta siempre visibles, mientras el resto de la pantalla permanece fijo. La lista y el análisis DEBEN tener un alto mínimo: si con él no caben bajo los indicadores, la pantalla principal DEBE desplazarse lo justo para mostrarlos enteros, sin reducir la cabecera ni los indicadores. | Nuevo · DP-82; se modifica · DP-94 (AJ-14) |
| **RF-192** | En la **vista de escritorio**, junto a los indicadores del año, DEBE mostrarse la lista **«Grupos con más gasto»**: cinco categorías de nivel 1 de gasto, numeradas del 1 al 5, solo con su posición y su nombre, sin importes. En la V4 la lista es **fija e igual para todas las personas**: Hogar, Alimentación, Transporte, Ocio y cultura, Salud (**RN-025**). NO DEBE mostrarse en la vista móvil. | Nuevo · DP-85 |

### 4.6 · Lista de movimientos

| ID | Requisito | Origen |
|---|---|---|
| **RF-177** | Cuando la persona se ha desplazado por la lista hasta dejar de ver su principio, DEBE ofrecerse un acceso para volver arriba. En la vista móvil, la referencia es la barra de búsqueda y filtros de la pantalla principal; en la de escritorio, los primeros movimientos de la lista, que se desplaza dentro de su espacio (**RF-191**). El acceso DEBE desaparecer cuando esa referencia vuelve a la vista. | Se modifica · DP-88 |
| **RF-178** | Usar el acceso de **RF-177** DEBE llevar, en la vista móvil, al inicio de la pantalla principal, con los indicadores a la vista; y en la de escritorio, al principio de la lista. En las dos, sin recargar la lista ni alterar la búsqueda, los filtros ni los bloques ya cargados. | Se modifica · DP-88 |
| **RF-063** | Los selectores de categoría del filtro DEBEN comportarse en cascada igual que en el formulario de movimiento: cada nivel muestra solo las opciones dependientes del nivel anterior, y cambiar un nivel descarta los inferiores. Solo DEBEN ofrecer categorías de un tipo. Con el filtro de tipo en gastos o en ingresos, las de ese tipo. Con el filtro de tipo en todos, el filtro DEBE pedir antes que se elija gasto o ingreso, y el nivel 1 NO DEBE poder usarse hasta elegirlo. Esa elección acota las categorías y, al aplicar el filtro, DEBE pasar a ser el filtro de tipo de la lista, con o sin nivel 1 elegido. NO DEBE ser necesaria para filtrar por fechas: sin ella, el filtro de tipo sigue en todos. Cambiarla descarta los niveles elegidos, y cerrar el filtro sin aplicarlo la descarta. | Se modifica · DP-93 (AJ-10, AJ-12) |

### 4.7 · Alta de movimiento y 4.8 · Detalle, edición y baja

| ID | Requisito | Origen |
|---|---|---|
| **RF-193** | El alta, el detalle y la edición de un movimiento DEBEN mostrarse como una **ventana sobre la pantalla principal**, que permanece visible detrás y no responde mientras la ventana está abierta. Al cerrar la ventana, la pantalla principal DEBE seguir como estaba, salvo cuando corresponda recargar la lista (**RF-066**). | Nuevo · DP-86 |
| **RF-194** | Las ventanas de **RF-193** y **RF-197** DEBEN conservar las direcciones que tenían como pantallas. Abrir una de esas direcciones directamente, o recargar la página con la ventana abierta, DEBE mostrar la pantalla principal con la ventana encima. El botón Atrás del navegador DEBE cerrar la ventana, aplicando **RF-196**. | Nuevo · DP-86 |
| **RF-195** | Una ventana de **RF-193** o **RF-197** DEBE poder cerrarse con un control visible de cerrar y con la tecla Escape. Pulsar fuera de la ventana NO DEBE cerrarla. | Nuevo · DP-86 |
| **RF-196** | Si una ventana con formulario tiene **cambios sin guardar** (**RN-024**) y la persona intenta salir de ella sin guardar, con el control de cerrar, con Escape, con el botón Atrás o con el control de volver de **RF-198**, el sistema DEBE pedir confirmación antes de descartarlos. La confirmación DEBE ofrecer descartar los cambios y salir, o seguir editando sin perder nada. Guardar NO DEBE pedirla. | Nuevo · DP-87 |

### 4.9 · Perfil y 4.14 · Categorías personalizadas

| ID | Requisito | Origen |
|---|---|---|
| **RF-197** | «Mis categorías» y el perfil DEBEN mostrarse también como ventanas sobre la pantalla principal, con las mismas reglas que **RF-193** a **RF-196**. Las ventanas que se abren desde ellas para renombrar, mover, reactivar o eliminar una categoría, cambiar la contraseña o dar de baja la cuenta se mantienen como están y NO aplican **RF-196**. | Nuevo · DP-86, DP-87 |
| **RF-198** | El alta de una categoría DEBE mostrarse dentro de la misma ventana de «Mis categorías», sustituyendo a la lista, con un control para volver a ella sin cerrar la ventana. Abrir directamente la dirección del alta DEBE mostrar la ventana de «Mis categorías» con el alta. | Nuevo · DP-86 |

### 4.12 · Transversales

| ID | Requisito | Origen |
|---|---|---|
| **RF-134** | Toda pantalla DEBE ser utilizable en anchuras de móvil y de escritorio. La aplicación DEBE presentar una **vista móvil** por debajo de 1024 px de anchura y una **vista de escritorio** desde 1024 px. La vista de escritorio solo reorganiza el contenido: NO DEBE ofrecer funciones que no tenga la móvil. La única excepción es **RF-192**. | Se modifica · DP-81 |
| **RF-199** | Todos los desplegables y selectores de fecha de la aplicación DEBEN mostrar con el estilo de la aplicación tanto el campo como el panel de opciones que se abre. DEBEN poder usarse con teclado y con lector de pantalla. El calendario DEBE estar en castellano, empezar la semana en lunes y respetar **RF-077**. | Nuevo · DP-91 |

---

## 4. Reglas de negocio

| ID | Regla | Origen |
|---|---|---|
| **RN-024** | Un formulario tiene **cambios sin guardar** cuando el valor de alguno de sus campos es distinto del que tenía al abrirse: el guardado, en una edición; el inicial, en un alta. La fecha que el alta propone por defecto (**RF-076**) forma parte del valor inicial. Si un campo se cambia y después se deja como estaba, no cuenta como cambio. | Nuevo · DP-87 |
| **RN-025** | La lista de **RF-192** es estática en la V4 y no refleja los movimientos de la persona. Por eso la V4 NO PUEDE publicarse con ella (DP-73). La V5 la sustituye por los cinco grupos de gasto de mayor importe del año de cada persona. | Nuevo · DP-85 |

---

## 5. Casos límite

Se añaden a los de la V3 y la V2.

| Situación | Comportamiento esperado |
|---|---|
| Se abre el alta, no se toca nada y se cierra | Se cierra sin preguntar: la fecha de hoy es parte del valor inicial (**RN-024**). |
| Se cambia la descripción de una edición y se vuelve a dejar como estaba antes de cerrar | Se cierra sin preguntar (**RN-024**). |
| Con cambios sin guardar se pulsa Escape y, ya con la confirmación abierta, se pulsa Escape otra vez | La segunda pulsación cierra la confirmación y se sigue editando sin perder nada (**RF-196**). |
| Con cambios sin guardar se pulsa Atrás y se elige seguir editando | La ventana sigue abierta, con su dirección y con lo escrito (**RF-194**, **RF-196**). |
| La sesión caduca con una ventana con cambios sin guardar | Se lleva a la autenticación sin pedir confirmación; los cambios se pierden (**RF-028**, **RN-010**). |
| Se cierra la pestaña o se recarga con cambios sin guardar | No se pide confirmación; los cambios se pierden (fuera de alcance, apartado 8). |
| Se abre directamente la dirección del detalle de un movimiento ajeno o inexistente | Se muestra la pantalla principal y se responde como si no existiera (**RF-194**, **RF-097**). |
| Se abre directamente una dirección de ventana sin sesión iniciada | Se lleva a la autenticación (**RF-004**). |
| Con una ventana abierta, la anchura pasa de un lado a otro de 1024 px | La ventana sigue abierta, con lo escrito, y se adapta a la nueva vista (**RF-134**). |
| En móvil, con Análisis elegido, la anchura pasa a 1024 px o más | Se muestran a la vez la lista y el análisis (**RF-191**). |
| Una persona sin ningún movimiento abre la pantalla principal en escritorio | La lista «Grupos con más gasto» se muestra igual, porque es estática (**RF-192**, **RN-025**). |
| Desde «Mis categorías» se abre el alta, se escribe un nombre y se usa el control de volver | Se pide confirmación antes de volver a la lista (**RF-196**, **RF-198**). |
| Con la ventana de cambiar la contraseña abierta desde el perfil, se cierra con datos escritos | No se pide la confirmación de **RF-196** (**RF-197**). |

---

## 6. Criterios de éxito

| ID | Criterio | Origen |
|---|---|---|
| **CE-005** | Todas las pantallas y ventanas, incluida «Mis categorías», son utilizables a 360 px, a 1024 px y a 1280 px de anchura sin desbordamientos ni elementos inalcanzables, y a 1024 px se muestra ya la vista de escritorio. | Se modifica · DP-81 |
| **CE-011** | Ningún desplegable ni calendario de la aplicación muestra el panel nativo del navegador, comprobado en móvil y en escritorio en todas las pantallas que los usan. | Nuevo · DP-91 |
| **CE-012** | Ninguna salida sin guardar de una ventana con cambios pierde datos sin confirmación, comprobado de forma automatizada con cada vía de salida de **RF-196** en cada ventana con formulario. | Nuevo · DP-87 |

Los demás criterios de la V3 y la V2 se mantienen y se comprueban de nuevo al
cierre de la V4.

---

## 7. Supuestos

Sustituyen a los de la V3 con el mismo identificador; S-01, S-03 y S-04 se
mantienen.

- **S-02** — Cada persona opera en una única moneda durante toda la V4.
- **S-05** — El idioma de la interfaz y de los catálogos es el castellano. No
  hay internacionalización en V4.
- **S-06** — La V4 no se publica ni se despliega: se desarrolla y se comprueba
  en local, con usuarios conocidos (DP-73).
- **S-07** — No hay requisitos de accesibilidad certificada en V4, aunque se
  evitan patrones que la impidan (ver **RF-135**, **RF-039**, **RF-069**,
  **RF-199**). Las reglas de diseño accesible que se adoptan están en
  `DESIGN.md` (DP-92).
- **S-08** — La V4 no cambia el esquema de datos ni el contrato del API: parte
  de la base de la V3 y conserva sus datos.
- **S-09** — Las tabletas en vertical usan la vista móvil y en horizontal, la de
  escritorio, por su anchura (**RF-134**).

---

## 8. Fuera de alcance

Conforme al **Principio IX**, la tabla completa de exclusiones es la de los
`spec.md` de la V3 y la V2, con estos cambios. El inventario detallado está en
`specs/005-gastos-V5/pendientes-futuras-versiones.md`.

**Cambian de versión prevista**

| Funcionalidad | Motivo | Versión prevista |
|---|---|---|
| Recuperación de contraseña por correo, baja lógica, modificación del correo, varias monedas y funcionamiento sin conexión | No entran en el alcance de la V4, que solo rediseña. | V5+ |
| Instalación como aplicación en el dispositivo | No se puede comprobar en un teléfono sin desplegar. El icono y el manifiesto ya están hechos. | Primera versión publicada |
| Informes gráficos | La V4 solo reserva su sitio (**RF-189**). | V5 |

**Exclusiones nuevas**

| Funcionalidad | Motivo | Versión prevista |
|---|---|---|
| Minigráficos del módulo de indicadores | Necesitan un endpoint de series calculadas en SQL. | V5 |
| Cinco grupos con más gasto calculados para cada persona | Necesitan un endpoint de agregación por grupo (**RN-025**). | V5 |
| Confirmación al cerrar la pestaña o recargar con cambios sin guardar | El navegador solo permite un aviso genérico, que no sigue el diseño. | — |
| Cerrar una ventana pulsando fuera de ella | Se decidió que no, para no perder lo escrito por un toque sin querer (**RF-195**). | — |
| Una vista propia para la tableta en vertical | Usa la vista móvil (S-09). | Por definir |
| Modo oscuro | Fuera del producto, como en versiones anteriores. | — |

---

## 9. Trazabilidad

### Historias y requisitos de la V4

| Historia | Requisitos de la V4 |
|---|---|
| HU-2 · Registrar movimientos y saber cómo voy | RF-030, RF-036, RF-189 a RF-192, RF-193, RF-196, RN-024, RN-025 |
| HU-3 · Consultar y corregir un movimiento | RF-193 a RF-196 |
| HU-4 · Encontrar un movimiento | RF-063, RF-177, RF-178, RF-191 |
| HU-5 · Gestionar mis datos y mi cuenta | RF-196, RF-197 |
| HU-6 · Categorías propias | RF-197, RF-198 |
| Transversal a todas | RF-134, RF-188, RF-199 |

### Decisiones previas que no generan requisitos funcionales

| Decisión | Destino |
|---|---|
| DP-72 (alcance), DP-73 (sin despliegue), DP-74 (numeración), DP-75 (documentos) | Este documento (apartados 1, 7 y 8), `plan.md`, `tasks.md`, `AGENTS.md` |
| DP-77 (paleta), DP-78 (tipografía), DP-80 (sin modo oscuro), DP-89 (barras de desplazamiento), DP-90 (portada, autenticación y alta de cuenta), y la forma concreta de DP-76, DP-82, DP-83, DP-86 y DP-87 | `DESIGN.md` |
| DP-79 (iconos de Phosphor) | `research.md` (D-37), `DESIGN.md`, `AGENTS.md` |
| DP-84 (sin minigráficos) | Apartado 8 de este documento |
| DP-91 (cómo se construyen los controles propios) | `research.md`, `plan.md`, `tasks.md` |
| DP-92 (herramientas de diseño) | `DESIGN.md`, `REVIEW.md`, `plan.md` |

### Elementos de la V2 y la V3 que se mantienen sin cambio de texto

Siguen vigentes tal cual, aunque ahora se cumplan dentro de una ventana:
**RF-061** (seleccionar un movimiento abre su detalle), **RF-079** y
**RF-080** (cancelar y volver tras el alta), **RF-081** (el tipo no se cambia
durante el alta), **RF-180** y **RF-181** (dirección propia de la edición y a
dónde se vuelve), y **RF-150** a **RF-152** («Mis categorías»).

---

## 10. Cuestiones abiertas

**Abiertas en este documento:** ninguna.

**Resueltas en `research.md`** el 2026-11-16: CA-V4-04 (D-41), CA-V4-05
(D-43) y CA-V4-06 (D-39, D-40). No cambian lo que se especifica aquí.

**Resueltas:** CA-V4-01, CA-V4-02, CA-V4-03 y CA-V4-07, el 2026-11-11, en
`decisiones-previas.md` de esta carpeta.
