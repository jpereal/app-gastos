# Especificación funcional — App de Control de Gastos, V3

**Feature:** `003-gastos-v3`
**Versión:** 3.1.0
**Fecha:** 2026-11-05
**Estado:** borrador, pendiente de revisión por la responsable del proyecto
**Base:** `specs/002-gastos-V2/spec.md` v2.0.0
**Origen:** `decisiones-previas.md` de esta carpeta (DP-52 a DP-71)

> **Documento de cambios.** Este documento recoge **solo lo que la V3 cambia**
> respecto a la V2 (DP-70). Se lee así:
>
> - **Lo que aquí no aparece sigue vigente** tal como está en el `spec.md` de la
>   V2: historias, requisitos, reglas, casos límite y criterios.
> - **Donde este documento dice algo, manda sobre la V2.** Un requisito
>   modificado se reproduce entero, con su texto nuevo; su texto vigente es el
>   de aquí. Un requisito retirado figuraría tachado, con su motivo.
> - **Numeración.** Los identificadores continúan los de la V2 y no se
>   reutilizan. La columna **Origen** indica si, respecto a la V2, el elemento
>   es **nuevo** o se **modifica**, y de qué decisión previa procede.
>
> Como en las versiones anteriores, el documento describe **qué** hace el
> sistema y **por qué**, nunca **cómo**, y todo requisito es verificable.

---

## 1. Resumen de la V3

La V3 no añade funcionalidades nuevas: pule las existentes a partir de lo que
detectaron los usuarios de prueba.

- **Editar** un movimiento directamente desde el menú de acciones de la lista.
- **Volver al inicio** de la pantalla principal tras recorrer la lista.
- **Un único control** para borrar el texto de la búsqueda.
- **Una denominación propia para cada nivel** de la jerarquía de categorías en
  la interfaz: Grupo, Categoría y Subcategoría.
- En «Mis categorías», **elegir la madre en dos pasos** y ver las ramas
  **plegadas**, con la ruta y el icono de cada categoría.
- **CE-001** pasa a acreditarse observando a una persona real.

Además, la V3 resuelve deuda técnica (URL de la API, poda de la imagen,
estructura accesible de la lista, prueba del esquema, EM-006 y EM-019) que no
genera requisitos funcionales: está en `research.md` y `plan.md` de esta
carpeta.

**Niveles de la jerarquía.** Este documento, como el de la V2, habla de
«categoría de nivel 1, 2 o 3», y «categoría» designa cualquier elemento de la
jerarquía. La interfaz, en cambio, nombra cada nivel con su propia
denominación (**RN-023**).

**Esta versión no se hará pública ni se desplegará** (DP-53).

---

## 2. Historias de usuario

Las historias HU-1 a HU-7 de la V2 se mantienen. La V3 añade escenarios de
aceptación a tres de ellas, numerados a continuación de los de la V2.

### HU-3 · Consultar y corregir un movimiento concreto — **P2**

8. **Dado** que veo en la lista un movimiento que quiero corregir, **cuando**
   elijo «Editar» en su menú de acciones, **entonces** se abre directamente en
   edición, sin pasar por el modo consulta.
9. **Dado** que he abierto la edición desde la lista, **cuando** guardo o
   cancelo, **entonces** vuelvo a la pantalla principal.
10. **Dado** que estoy editando un movimiento, **cuando** recargo la página,
    **entonces** sigo en la edición de ese mismo movimiento.
11. **Dado** que estoy editando un gasto y lo he cambiado a ingreso sin
    guardar, **cuando** vuelvo a ponerlo como gasto, **entonces** veo de nuevo
    la categoría que tenía guardada.

### HU-4 · Encontrar un movimiento entre muchos — **P2**

8. **Dado** que he bajado por la lista hasta dejar de ver los indicadores y la
   barra de búsqueda y filtros, **cuando** uso el acceso para volver al inicio,
   **entonces** la pantalla principal vuelve arriba, con los indicadores a la
   vista, y la lista conserva los movimientos cargados, la búsqueda y los
   filtros.

### HU-6 · Organizar mis movimientos con categorías propias — **P2**

9. **Dado** que quiero crear una categoría dentro de «Alimentación ›
   Supermercado», **cuando** elijo como madre primero el grupo «Alimentación»
   y después la categoría «Supermercado», **entonces** la nueva queda en el
   nivel 3, colgando de «Supermercado».
10. **Dado** que tengo categorías propias con hijas, **cuando** abro «Mis
    categorías», **entonces** veo solo la fila superior de cada rama y puedo
    desplegar sus hijas cuando quiera.
11. **Dado** que miro una categoría propia de nivel 2 o 3 en «Mis categorías»,
    **cuando** la localizo, **entonces** veo encima la ruta de sus superiores y
    el icono de su nivel 1.

---

## 3. Requisitos funcionales

Se agrupan por los apartados del `spec.md` de la V2 a los que pertenecen.

### 4.6 · Lista de movimientos

| ID | Requisito | Origen |
|---|---|---|
| **RF-060** | Cada elemento de la lista DEBE ofrecer un menú de acciones accesible tanto con cursor como con dedo, con las opciones, por este orden, de editar, duplicar y eliminar el movimiento. | Se modifica · DP-63 |
| **RF-177** | Cuando la persona se ha desplazado por la pantalla principal hasta dejar fuera de la vista la barra de búsqueda y filtros, DEBE ofrecerse un acceso para volver al inicio de la pantalla. El acceso DEBE desaparecer cuando la barra vuelve a la vista. | Nuevo · DP-64 |
| **RF-178** | Usar el acceso de **RF-177** DEBE llevar al inicio de la pantalla principal, con los indicadores a la vista, sin recargar la lista ni alterar la búsqueda, los filtros ni los bloques ya cargados. | Nuevo · DP-64 |
| **RF-179** | El campo de búsqueda DEBE ofrecer un único control para borrar el texto escrito. | Nuevo · DP-69 |

### 4.8 · Detalle, edición y baja de movimiento

| ID | Requisito | Origen |
|---|---|---|
| **RF-098** | La edición DEBE permitir cambiar el tipo del movimiento. Al cambiarlo, la categoría DEBE descartarse y no DEBE poder guardarse hasta elegir una del árbol del nuevo tipo. Si, sin haber guardado, se vuelve al tipo con el que estaba guardado el movimiento, DEBE recuperarse y mostrarse la categoría que tenía guardada, aunque antes del cambio se hubiera elegido otra; si está desactivada, se aplica **RF-099**. | Se modifica · DP-71 |
| **RF-180** | La opción de editar del menú de acciones (**RF-060**) DEBE abrir el movimiento directamente en edición, sin pasar por el modo consulta. Se ofrece también si su categoría está desactivada (**RF-099**). La edición DEBE tener una dirección propia, con el mismo identificador que el detalle (**RF-136**): recargar la página o abrir esa dirección directamente DEBE mostrar el movimiento en edición a su titular, y responder como si no existiera en cualquier otro caso (**RF-097**). | Nuevo · DP-63 |
| **RF-181** | Guardar una edición DEBE volver siempre a la pantalla principal, aplicando **RF-066**. Cancelarla DEBE volver a la vista de detalle en modo consulta si la edición se abrió desde ella, y a la pantalla principal en cualquier otro caso: abierta desde la lista, desde su dirección directamente o tras recargar la página. | Nuevo · DP-63 |

### 4.12 · Transversales

| ID | Requisito | Origen |
|---|---|---|
| **RF-182** | Todo texto de la interfaz que nombre un nivel concreto de la jerarquía de categorías (etiquetas, marcadores, opciones, títulos, avisos y mensajes) DEBE usar la denominación de **RN-023**. La palabra «categoría» DEBE reservarse para el nivel 2 y para nombrar la jerarquía en general («Mis categorías», «Nueva categoría»). | Nuevo · DP-65 |

### 4.14 · Categorías personalizadas

**Pantalla «Mis categorías»**

| ID | Requisito | Origen |
|---|---|---|
| **RF-183** | Al entrar en la pantalla, de cada rama propia DEBE verse solo su fila superior. Toda categoría con hijas DEBE permitir desplegarlas y volver a plegarlas; desplegar muestra solo las hijas directas. Qué ramas estaban desplegadas NO DEBE conservarse entre una visita y la siguiente. | Nuevo · DP-68 |
| **RF-184** | Tras crear o mover una categoría propia, al volver a la pantalla DEBEN desplegarse sus superiores para que quede a la vista. | Nuevo · DP-68 |
| **RF-185** | Toda categoría propia de nivel 2 o 3 DEBE mostrar la ruta completa de sus superiores, sean del sistema o propios. | Nuevo · DP-68 |
| **RF-186** | Toda categoría propia DEBE mostrarse con el icono de su nivel 1, sea del sistema o propio (**RN-018**). | Nuevo · DP-68 |

**Alta**

| ID | Requisito | Origen |
|---|---|---|
| **RF-155** | El formulario de alta de categoría DEBE pedir, por este orden: el tipo (gasto o ingreso), el nombre, la madre (opcional, elegida según **RF-187**) y, solo si la categoría queda en nivel 1, el icono (**RN-018**). | Se modifica · DP-66 |
| **RF-187** | La madre DEBE elegirse en dos pasos, ambos opcionales. Primero, una categoría de nivel 1. Solo cuando hay una elegida DEBE ofrecerse el segundo paso: una categoría de nivel 2 que cuelgue de ella. Sin nada elegido, la nueva categoría queda en nivel 1; con solo el primer paso, en nivel 2, colgando de la elegida; con los dos, en nivel 3, colgando de la de nivel 2. Cambiar o quitar la elección del primer paso DEBE descartar la del segundo. Las madres que se ofrecen siguen **RF-156**. | Nuevo · DP-66 |

**Modificación**

| ID | Requisito | Origen |
|---|---|---|
| **RF-161** | Una categoría propia DEBE poder moverse a otra madre o quedarse sin madre, pasando entonces a nivel 1, respetando **RN-019**. Los movimientos de su rama se mueven con ella. Si al moverla pasa a nivel 1, el sistema DEBE pedir un icono antes de guardar el cambio. Si deja de ser de nivel 1, su icono DEBE descartarse y pasa a mostrar el de su nueva rama (**RN-018**). La nueva madre DEBE elegirse en los mismos dos pasos que en el alta (**RF-187**). | Se modifica · DP-66 |

---

## 4. Reglas de negocio

| ID | Regla | Origen |
|---|---|---|
| **RN-023** | En la interfaz, cada nivel de la jerarquía de categorías tiene su propia denominación: el nivel 1 es **Grupo**, el nivel 2 es **Categoría** y el nivel 3 es **Subcategoría**, en los dos tipos de movimiento y tanto en las categorías del sistema como en las propias. La denominación es solo de presentación: no cambia la estructura de la jerarquía ni sus reglas. | Nuevo · DP-65 |

---

## 5. Casos límite

Se añaden a los de la V2.

| Situación | Comportamiento esperado |
|---|---|
| Se elige «Editar» en el menú de un movimiento con la categoría desactivada | Se abre en edición conservando la categoría mientras no se cambie (**RF-180**, **RF-099**). |
| Se edita desde la lista teniendo filtros aplicados y se guarda | Se vuelve a la pantalla principal con la lista recargada y sin filtros (**RF-181**, **RF-066**). |
| En una edición sin guardar se cambia la categoría, se pasa al otro tipo y se vuelve al original | Se muestra la categoría guardada del movimiento, no la elegida antes del cambio (**RF-098**). |
| Se recarga la página durante una edición y después se cancela | Se vuelve a la pantalla principal (**RF-181**). |
| Se abre la dirección de edición de un movimiento de otra persona o inexistente | Se responde como si no existiera (**RF-180**, **RF-097**). |
| Se vuelve al inicio con varios bloques cargados y se baja de nuevo | Los bloques ya cargados siguen ahí y no se vuelven a pedir (**RF-178**). |
| Al crear una categoría se elige un nivel 1 y una de nivel 2, y luego se cambia el nivel 1 | La elección de nivel 2 se descarta (**RF-187**). |
| Se crea una categoría propia dentro de una rama propia plegada | Al volver a «Mis categorías», su rama aparece desplegada hasta ella (**RF-184**). |
| Una categoría propia de nivel 3 cuelga de una propia de nivel 2 que a su vez cuelga de un nivel 1 del sistema | Muestra la ruta con sus dos superiores y el icono del nivel 1 del sistema (**RF-185**, **RF-186**). |

---

## 6. Criterios de éxito

| ID | Criterio | Origen |
|---|---|---|
| **CE-001** | Una persona sin cuenta previa consigue registrar su primer movimiento en menos de 2 minutos desde la página de presentación, sin ayuda externa. Se acredita observando, en móvil, al menos a una persona que no conozca la aplicación, y anotando el tiempo, el dispositivo y las dificultades. | Se modifica · DP-58 |

Los demás criterios de la V2 se mantienen y se comprueban de nuevo al cierre de
la V3.

---

## 7. Supuestos

Sustituyen a los de la V2 con el mismo identificador; S-01, S-03 y S-04 se
mantienen.

- **S-02** — Cada persona opera en una única moneda durante toda la V3.
- **S-05** — El idioma de la interfaz y de los catálogos es el castellano. No
  hay internacionalización en V3.
- **S-06** — La V3 no se publica ni se despliega: se desarrolla y se comprueba
  en local, con usuarios conocidos (DP-53).
- **S-07** — No hay requisitos de accesibilidad certificada en V3, aunque se
  evitan patrones que la impidan (ver **RF-135**, **RF-039**, **RF-069**).
- **S-08** — La V3 no cambia el esquema de datos: parte de la base de la V2 y
  conserva sus datos.

---

## 8. Fuera de alcance

Conforme al **Principio IX**, la tabla completa de exclusiones es la del
`spec.md` de la V2, con estos cambios. El inventario detallado está en
`specs/004-gastos-V4/pendientes-futuras-versiones.md`.

**Cambian de versión prevista**

| Funcionalidad | Motivo | Versión prevista |
|---|---|---|
| Recuperación de contraseña por correo, baja lógica, modificación del correo, varias monedas y funcionamiento sin conexión | No entran en el alcance de la V3. | V4+ |
| Instalación como aplicación en el dispositivo | Considerada para la V3 y aplazada entera por decisión de la responsable. | V4+ |
| Pulsación larga como atajo en la lista | No entra en el alcance de la V3; el menú de acciones la cubre. | Por definir |

**Exclusiones nuevas**

| Funcionalidad | Motivo | Versión prevista |
|---|---|---|
| Conservar qué ramas estaban desplegadas en «Mis categorías» | Se decidió que la pantalla se abra siempre plegada (**RF-183**). | — |
| Usar las denominaciones Grupo, Categoría y Subcategoría fuera de la interfaz | Son solo de presentación (**RN-023**); el sistema, sus datos y su documentación técnica siguen hablando de niveles. | — |

---

## 9. Trazabilidad

### Historias y requisitos de la V3

| Historia | Requisitos de la V3 |
|---|---|
| HU-3 · Consultar y corregir un movimiento | RF-098, RF-180, RF-181 |
| HU-4 · Encontrar un movimiento | RF-060, RF-177 a RF-179 |
| HU-6 · Categorías propias | RF-155, RF-161, RF-183 a RF-187 |
| Transversal a todas | RF-182, RN-023 |

### Decisiones previas que no generan requisitos funcionales

| Decisión | Destino |
|---|---|
| DP-52 (alcance), DP-53 (sin despliegue), DP-54 (numeración) | Este documento (apartados 1, 7 y 8), `plan.md`, `tasks.md` |
| DP-55 (llamada a la API por ruta relativa), DP-56 (composición local completa), DP-57 (poda de la imagen) | `research.md`, `plan.md` |
| DP-59 (estructura accesible de la lista), DP-60 (prueba del esquema), DP-61 (EM-006), DP-62 (EM-019) | `research.md`, `plan.md`, `tasks.md` |
| DP-58 (guion y plantilla de la observación) | `tasks.md` |
| DP-67 y la forma concreta de DP-63, DP-64, DP-66, DP-68 y DP-69 | `DESIGN.md` |
| DP-70 (documentos de cambios) | Todos los documentos de la V3, `AGENTS.md` |

---

## 10. Cuestiones abiertas

**Abiertas:** ninguna.

**Resueltas:** CA-V3-01 a CA-V3-19, el 2026-11-05, en `decisiones-previas.md`
de esta carpeta. Las de versiones anteriores siguen en el `spec.md` de la V2.
