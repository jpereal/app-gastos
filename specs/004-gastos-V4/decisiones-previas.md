# Decisiones previas — App de Control de Gastos, V4

**Feature:** `004-gastos-v4`
**Estado:** cerrado (aprobado por la responsable el 2026-11-11); pendiente de
volcar en `spec.md`, `DESIGN.md` y los documentos técnicos de la V4
**Fecha:** 2026-11-11
**Documentos de referencia:** `specs/constitution.md`, `specs/002-gastos-V2/`
y `specs/003-gastos-V3/` (`spec.md`, `research.md`, `plan.md`), `DESIGN.md`,
`specs/005-gastos-V5/pendientes-futuras-versiones.md`,
`specs/004-gastos-V4/maquetas/` y `specs/004-gastos-V4/logotipo/`

> **Qué es este documento.** Recoge las decisiones de producto tomadas por la
> responsable del proyecto antes de redactar la especificación de la V4. **No
> es vinculante por sí mismo**: lo será cuando cada decisión se vuelque como
> requisito en `spec.md`, como valor de diseño en `DESIGN.md` y, si tiene
> razonamiento técnico, como decisión en `research.md`. Hasta entonces no se
> implementa nada a partir de aquí (Principio VIII).
>
> Las decisiones continúan la numeración de la V3 (DP-72 en adelante). Salen
> de la exploración de diseño hecha con la responsable entre el 2026-11-09 y el
> 2026-11-11, cuyo resultado está en `maquetas/` y `logotipo/`. Las cuestiones
> que quedan abiertas para los documentos técnicos están en el apartado 4
> (`CA-V4-01` en adelante).

---

## 1. Alcance de la V4

La V4 es un **rediseño integral de la interfaz**: una vista de escritorio, que
hasta ahora no existía, una vista móvil parecida a la actual, marca nueva,
paleta, tipografía e iconos. No añade funcionalidad, salvo la confirmación al
descartar cambios (DP-87), y no cambia la base de datos ni el contrato del API.

### 1.1 Exploración de diseño

| Ref. | Punto | Decisión |
|---|---|---|
| R-1 | Marca y logotipo «Punto Claro» | DP-76 |
| R-2 | Paleta «Petróleo y melocotón» | DP-77 |
| R-3 | Tipografía Plus Jakarta Sans | DP-78 |
| R-4 | Dos vistas: móvil y escritorio | DP-81 |
| R-5 | Panel nuevo y módulo de indicadores | DP-82, DP-83, DP-84, DP-85 |
| R-6 | Ventanas sobre el panel | DP-86 |
| R-7 | Confirmación al descartar cambios | DP-87 |
| R-8 | Volver arriba también en escritorio | DP-88 |
| R-9 | Barras de desplazamiento | DP-89 |
| R-10 | Portada, inicio de sesión y registro | DP-90 |

### 1.2 Heredado de `pendientes-futuras-versiones.md`

| Ref. | Punto | Apartado de origen | Decisión |
|---|---|---|---|
| H-1 | Copiar los iconos de una biblioteca libre en lugar de dibujarlos | §2 | DP-79 |
| H-2 | BU-001 · Desplegables y calendarios nativos sin el estilo de `DESIGN.md` | §5 | DP-91 |

### 1.3 Considerado y aplazado

Siguen en `pendientes-futuras-versiones.md`.

| Ref. | Punto | Motivo |
|---|---|---|
| H-3 | Instalación como aplicación en el dispositivo | No se puede comprobar en un teléfono mientras la aplicación no se despliegue: el navegador solo instala desde HTTPS o `localhost`. Se aborda al publicar. Ya están hechos el icono, el manifiesto y las etiquetas (`logotipo/web/`); queda por decidir si se ofrece un botón propio «Instalar» |
| H-4 | Servicio `db` duplicado en la composición completa | Decisión de la responsable. Sigue anotado para cuando cambie la definición de la base |
| H-5 | Minigráficos, cinco grupos con más gasto (lógica) e informes gráficos | V5 (DP-84, DP-85, DP-83) |

El resto del inventario (funcionalidades nuevas, y todo lo ligado a la primera
versión publicada) queda fuera por DP-72 y DP-73.

---

## 2. Decisiones

### 2.1 Generales

- **DP-72 · Alcance de la V4.** El de las tablas 1.1 y 1.2. Lo demás sigue
  fuera de alcance y está en `pendientes-futuras-versiones.md`.
- **DP-73 · La V4 no se despliega.** Como la V2 y la V3, se desarrolla y se
  comprueba en local. Además, el ranking estático de DP-85 impide publicarla.
  No entran EM-024, el reset de Neon, el principio de conservación de datos, las
  sondas, la limpieza de `refresh_token`, la observación de CE-001 en un
  teléfono físico ni la revisión de Angular 22.
- **DP-74 · Numeración.** Continúa la de la V3: decisiones desde DP-72,
  requisitos desde RF-188, reglas desde RN-024, decisiones técnicas desde D-37,
  tareas desde T226 y fases desde la 20.
- **DP-75 · Documentos de la V4: solo cambios, salvo `DESIGN.md`.**
  - `spec.md`, `research.md` y `plan.md` siguen DP-70: recogen solo lo que
    cambia y declaran como base los de la V3 y la V2.
  - **Excepción: `DESIGN.md` se reescribe entero.** La V4 cambia la marca, la
    paleta, la tipografía, los iconos y la estructura de todas las pantallas, y
    añade la vista de escritorio. Un documento de cambios sobre el actual
    obligaría a leer los dos para cualquier pantalla. El `DESIGN.md` de la V3
    queda en el historial de Git.
  - No hay `data-model.md` ni `contracts/openapi.yaml` de la V4: no cambian.
  - Las maquetas (`maquetas/`) y la guía del logotipo (`logotipo/`) son
    **material de referencia**, no vinculante. Lo vinculante es lo que se
    vuelque en `DESIGN.md`; si discrepan, manda `DESIGN.md`.

### 2.2 Identidad

- **DP-76 · Marca «Punto Claro» y logotipo «Cuenta que cuadra».**
  - La aplicación pasa a llamarse **Punto Claro** y sustituye a «Cuentas
    claras» en toda la interfaz: título de la pestaña, portada, cabeceras y
    pruebas que lo citan.
  - **Logotipo:** una teja redondeada petróleo con una C abierta y un punto en
    melocotón, situado en la abertura de la C. Junto al símbolo se escribe
    «Punto Claro». Se diseñó con la skill `logo-design`; el kit, su construcción
    y su guía de uso están en `logotipo/`.
  - Hay una versión del símbolo para tamaños pequeños (16 a 32 px), con la C
    más gruesa y el punto más separado. **La cabecera de la aplicación usa esa
    versión, a 26-30 px**, como en las maquetas y como indica la guía
    (CA-V4-03, resuelta el 2026-11-11).
  - **Entran en la V4:** el favicon (`.ico` y `.svg`), el icono para la pantalla
    de inicio de iOS (`apple-touch-icon`) y el color del tema
    (`theme-color`). **No entra** el manifiesto de instalación (H-3).
  - **Pendiente antes de publicar:** una búsqueda profesional de marcas. No se
    ha hecho.
- **DP-77 · Paleta «Petróleo y melocotón».**

  | Papel | Valor |
  |---|---|
  | Lienzo | `#FCFDFD` |
  | Secundario (melocotón) | `#F7DFD0` |
  | Secundario suave | `#FBEFE7` |
  | Tinta (petróleo) | `#0E3F4A` |
  | Texto secundario | `#4D5E63` |
  | Borde | `#7F8E92` (3,3:1) |
  | Divisor | `#E4EAEB` |
  | Ingreso | `#1E6B52` |
  | Gasto | `#B23A48` |

  - Sustituye a la paleta «Nordic Warmth» de la V3 y a sus colores de tipo
    (`#29695c` y `#a83221`).
  - Se mantiene la regla de `DESIGN.md` §12.2: **el color marca el tipo de
    movimiento, nunca el importe.** Los importes van en tinta.
  - **Destructivo `#8E1B1B`** (CA-V4-02, resuelta el 2026-11-11). El rojo
    del gasto se parecía demasiado al destructivo de la V3 (`#BA1A1A`). El
    gasto se queda en `#B23A48` y el destructivo pasa a un rojo más oscuro y
    puro, con un contraste de 8,9:1 sobre el lienzo. Lo destructivo va
    siempre con su icono de papelera y su confirmación.
- **DP-78 · Tipografía Plus Jakarta Sans.** Sustituye a Inter en toda la
  aplicación. Licencia SIL Open Font License 1.1, cuyo aviso se guarda en el
  repositorio. **La sirve la propia aplicación** (CA-V4-01, resuelta el
  2026-11-11): sus ficheros van dentro del frontend, sin pedirla a Google Fonts.
  Así no se envía la IP de la persona a un tercero y no depende de un servicio
  externo. Qué pesos se incluyen y en qué formato se decide en `research.md`.
- **DP-79 · Iconos de Phosphor, copiados a la constante.**
  - Los iconos de categoría y de interfaz pasan a ser los de
    [Phosphor](https://phosphoricons.com), peso regular, en lugar de dibujarse a
    mano.
  - Sus SVG se copian a la constante de iconos del frontend, que asocia cada
    `codIcono` a su dibujo. **No se añade ninguna dependencia** en tiempo de
    ejecución. Se conserva el motivo de D-17 y D-23; solo cambia de dónde salen
    los dibujos. Va a `research.md` como D-37, que revisa D-23.
  - Los `codIcono` no cambian: no hay migración. Solo cambia la tabla de
    equivalencias del frontend.
  - Phosphor es MIT: su aviso de licencia se guarda en el repositorio.
  - Phosphor no tiene máscaras de teatro; para Ocio se probó `mask-happy`. La
    tabla de equivalencias completa va en `DESIGN.md`.
  - Cierra el punto H-1. `AGENTS.md` deja de prohibir «una biblioteca de
    iconos» y pasa a decir que los iconos se copian, no se instalan.
- **DP-80 · Sin modo oscuro.** Sigue fuera, como en las versiones anteriores.

### 2.3 Estructura

- **DP-81 · Dos vistas: móvil y escritorio.**
  - **Móvil**: por debajo de 1024 px, incluida la tableta en vertical. Mantiene
    la estructura actual con el estilo nuevo.
  - **Escritorio**: desde 1024 px (`lg` de Tailwind), incluida la tableta en
    horizontal.
  - La vista de escritorio **solo reorganiza**: no tiene funcionalidad que no
    tenga la móvil. La única excepción expresa es DP-85.
  - Tableta en vertical igual que móvil, de momento.
- **DP-82 · Panel.**
  - **Cabecera común**, sin navegación lateral en ninguna vista: la marca
    centrada arriba y debajo «Hola, <nombre>» a la izquierda y el avatar a la
    derecha. El avatar abre el menú de siempre (Mi perfil, Mis categorías,
    Cerrar sesión).
  - **Módulo de indicadores:** uno solo, con el año arriba y más grande y el mes
    debajo y más pequeño. Los dos con la misma estructura: ingresos y gastos a
    un lado y el balance al otro. Sustituye a la tarjeta de `DESIGN.md` §12.5.
  - **Escritorio:** bajo el módulo, dos columnas. A la izquierda, la tarjeta de
    «Últimos movimientos», con sus botones de buscar y filtrar, los chips de
    tipo, la lista agrupada por día y el botón +. **La lista se desplaza dentro
    de su tarjeta** y sigue cargando más al llegar al final; el resto de la
    página queda fijo. A la derecha, «Análisis de movimientos» (DP-83).
  - **Móvil:** bajo el módulo, un selector **Movimientos | Análisis** que cambia
    lo que se ve debajo. El botón + solo aparece con Movimientos. La lista se
    comporta como ahora.
- **DP-83 · Análisis en la V4: el espacio con un texto.** La sección existe y
  ocupa su sitio, pero sus dos gráficos son módulos de texto que indican que ahí
  irá un gráfico, sin datos inventados. **Texto neutro**, el de las maquetas,
  igual en los dos: «Aquí irá un gráfico» y debajo «Llegará en una próxima
  versión.» No anuncia qué gráfico será, porque la V5 aún no lo ha definido
  (CA-V4-07, resuelta el 2026-11-11). Los gráficos son de la V5.
- **DP-84 · Sin minigráficos en la V4.** Los minigráficos del módulo de
  indicadores son de la V5 y en la V4 no dejan hueco visible. Detalle en
  `pendientes-futuras-versiones.md` §1.
- **DP-85 · Cinco grupos con más gasto: estáticos en la V4.**
  - En escritorio, el bloque del año lleva a la derecha la lista «Grupos con más
    gasto»: los cinco grupos (nivel 1) de gasto con más importe del año, de
    mayor a menor.
  - **Solo se ven la posición y el nombre del grupo, sin importes.**
  - **Solo en escritorio**: excepción expresa a DP-81. En móvil no aparece.
  - **La V4 la pinta con un ranking estático, igual para todas las personas**
    (en las maquetas: Hogar, Alimentación, Transporte, Ocio y cultura, Salud).
    La V5 lo sustituye por el real. **No puede llegar a una versión publicada
    con el ranking estático** (DP-73).
- **DP-86 · Ventanas sobre el panel.**
  - El alta, la edición y el detalle de un movimiento, Mis categorías y Mi
    perfil dejan de ser pantallas propias y **se abren como ventanas sobre el
    panel**, que queda atenuado detrás.
  - **Escritorio:** ventana centrada.
  - **Móvil:** hoja que sube desde abajo y deja ver la cabecera del panel,
    atenuada. Sin barrita de arrastre, porque no se cierra deslizando. Los
    botones de acción quedan fijos abajo.
  - **Se conservan las direcciones actuales** (`/movimientos/nuevo`,
    `/movimientos/<código>`, `/movimientos/<código>/editar`, `/perfil`,
    `/categorias`, `/categorias/nueva`). El botón Atrás cierra la ventana, y
    abrir una de esas direcciones muestra el panel con la ventana encima.
  - **Se cierran solo con la X o con Escape**, no al pulsar fuera, para que un
    toque sin querer no haga perder lo escrito.
  - El comportamiento no cambia: el tipo se elige con el + antes del
    formulario, y Guardar, Editar y Eliminar funcionan como ahora.
  - **Formulario de movimiento en escritorio:** dos columnas. A la izquierda,
    el importe, la fecha y el tipo; a la derecha, la descripción y los tres
    niveles. En móvil, el orden actual.
  - **Mis categorías en escritorio:** Gastos e Ingresos en dos columnas.
  - **El alta de una categoría sustituye el contenido de la misma ventana** de
    Mis categorías, con una flecha para volver a la lista. No se abre una
    ventana sobre otra.
  - **Mi perfil en escritorio:** la persona y sus acciones a la izquierda y sus
    datos a la derecha. «Editar mis datos» cambia esa misma ventana a
    formulario.
  - Las ventanas pequeñas que hay dentro de otras (renombrar una categoría,
    cambiar la contraseña, dar de baja la cuenta) no cambian.
- **DP-87 · Confirmación al descartar cambios.** Requisito nuevo.
  - **Dónde:** en las ventanas con formulario, es decir, el alta y la edición
    de un movimiento, el alta de una categoría y Mi perfil cuando se editan sus
    datos.
  - **Qué es un cambio:** en una edición, cualquier campo distinto de lo
    guardado; en un alta, cualquier campo distinto de cómo se abrió. La fecha
    que se pone sola con el día de hoy no cuenta. Si se cambia un campo y se
    deja como estaba, no hay cambios.
  - **Qué lo dispara:** la X, Escape, el botón Atrás y la flecha de volver del
    alta de categoría.
  - **Qué no lo dispara:** Guardar, que al terminar bien cierra sin preguntar;
    y cerrar la pestaña o recargar, que quedan fuera.
  - **Cómo:** con el diálogo de confirmación que ya existe para eliminar. Textos:
    «¿Descartar los cambios?», «Lo que has escrito no se guardará.», botones
    «Descartar» y «Seguir editando».
  - Las ventanas pequeñas internas de DP-86 no lo llevan.
- **DP-88 · Volver arriba también en escritorio.** El botón de volver arriba
  (RF-177, RF-178) pasa a existir en las dos vistas. En escritorio va dentro de
  la tarjeta de la lista, encima del +, aparece al bajar por la lista y la
  devuelve a su principio. En móvil, como ahora.
- **DP-89 · Barras de desplazamiento con la paleta.** Finas y del color del
  borde, sin fondo, en lugar de las del navegador. Importa sobre todo en
  escritorio, donde la lista se desplaza dentro de su tarjeta.
- **DP-90 · Portada, inicio de sesión y registro.** Solo cambian marca,
  colores, tipografía e iconos: mismos textos, campos y botones. En escritorio,
  el registro coloca sus seis campos de dos en dos, en el mismo orden.

### 2.4 Controles

- **DP-91 · BU-001: desplegables y calendarios propios.**
  - Los `<select>` y los `<input type="date">` se sustituyen por controles que
    siguen `DESIGN.md` también en el panel que se abre.
  - **Primero, una prueba en una rama aparte de `@spartan-ng/brain`**, piezas
    de Angular sin estilo que se visten con Tailwind. Tiene que comprobar que el
    calendario admite español, semana desde el lunes, fechas `'YYYY-MM-DD'`,
    valores nulos y numéricos en el selector, y que no exige Tailwind 4.
  - **Si no encaja, CDK de Angular para el desplegable y `flatpickr` para el
    calendario.**
  - **Revisión del 2026-11-16.** Al preparar `research.md` se comprobó que
    todas las versiones 1.x de `@spartan-ng/brain` exigen Tailwind 4, así que
    no cumplía la condición. Se valoraron CDK + `flatpickr` (`flatpickr` no se
    actualiza desde 2022 y su accesibilidad es floja) y Angular ARIA (en vista
    previa en Angular 21). **La responsable decidió migrar a Tailwind 4 y usar
    Spartan.** La prueba en la rama `spike/controles` salió bien: con Tailwind 4
    compila y pasan todas las pruebas, y el desplegable y el calendario cumplen
    lo pedido. Detalle en `research.md` D-39 y D-40.
  - La dependencia elegida se propone y se espera confirmación antes de
    añadirla (`AGENTS.md`), y la decisión va a `research.md`.
  - Los dos controles van a `shared/`, con `ControlValueAccessor`, y las fechas
    siguen viajando como `'YYYY-MM-DD'`.
  - **Criterio ✓ propuesto** (del inventario): todos los desplegables y
    calendarios siguen `DESIGN.md` en móvil y escritorio, las fechas siguen
    viajando como `'YYYY-MM-DD'`, se pueden usar con teclado y lector de
    pantalla, y las pruebas de formularios y filtros siguen pasando.

### 2.5 Herramientas de diseño

- **DP-92 · Cómo se usan las herramientas de diseño.**
  - **awesome-design-md** (referencia, no se instala): da la estructura del
    nuevo `DESIGN.md`, incluidos «Responsive Behavior» y «Agent Prompt Guide».
  - **web-design-guidelines** (vercel-labs/agent-skills): sus reglas se
    incorporan como requisitos al escribir `DESIGN.md`, y la auditoría se pasa
    al cerrar cada fase de frontend, **sobre la aplicación real**, no sobre las
    maquetas.
  - **playwright-cli** (microsoft/playwright-cli): capturas por punto de corte,
    sobre todo para el revisor. Su instalación se propone y se confirma antes.
  - **logo-design**: ya usada. Se queda en `.claude/skills/`, fuera del
    control de versiones.

### 2.6 Ajustes tras la V4

- **DP-93 · Filtro de grupo con el tipo en «Todos» (AJ-10, AJ-12).** Sustituye la
  parte de DP-27 y DP-50 en la que, con el filtro de tipo en «Todos», el grupo
  ofrecía los dos árboles a la vez.
  - Con el tipo de la lista en «Todos», la hoja de filtros muestra bajo las
    fechas un selector **Tipo** con «Gasto» e «Ingreso». El grupo queda
    bloqueado hasta elegirlo y después solo ofrece los grupos de ese tipo.
  - La elección acota los grupos y, **al pulsar «Filtrar», pasa a ser el tipo
    de la lista**: el chip de «Gastos» o «Ingresos» queda activo, haya grupo o
    no (AJ-12, 2026-11-23). Sustituye lo acordado en AJ-10, donde la elección
    solo acotaba los grupos y no cambiaba los chips. Cerrar la hoja sin filtrar
    la descarta.
  - **No es obligatoria para filtrar por fechas.**
  - Cambiarla descarta el grupo, la categoría y la subcategoría elegidos. Al
    volver a abrir los filtros con un grupo activo, aparece el tipo de ese
    grupo; sin grupo, vacía. «Limpiar» también la vacía.
  - Con el tipo de la lista en «Gastos» o «Ingresos», todo sigue como estaba y
    el selector no aparece.
  - Solo cambia el frontend: no se envía ningún parámetro nuevo a la API.
  - Decidido el 2026-11-22.

- **DP-94 · Pantallas bajas en escritorio (AJ-14).** Matiza la parte de DP-82
  en la que la pantalla principal de escritorio nunca se desplaza.
  - Con la escala de Windows al 125 % o al 150 %, o en portátiles de 768 px o
    menos de alto, la cabecera y los indicadores (464 px) dejaban a la lista y
    al análisis unos 240 px.
  - La lista y el análisis tienen un **alto mínimo de 400 px** (y el máximo de
    640 px de AJ-13). Si con él no caben, la página se desplaza lo justo; si
    caben, todo sigue fijo como antes.
  - **No se reduce el módulo de indicadores**: debe conservar su alto para los
    minigráficos de la V5. Se descartó una versión que lo hacía más bajo
    (cabecera en una fila y ranking a toda la altura de la tarjeta).
  - Decidido el 2026-11-24.

---

## 3. Requisitos y documentos afectados

Los números de los requisitos de la V2 y la V3 afectados se identifican al
redactar `spec.md`; esta tabla recoge lo ya conocido.

| Elemento | Qué cambia | Decisión |
|---|---|---|
| `DESIGN.md` | Se reescribe entero | DP-75 |
| Requisitos de pantallas propias (alta, edición, detalle, perfil, categorías) | Pasan a ventanas sobre el panel, con las mismas direcciones | DP-86 |
| `DESIGN.md` §12.5 (tarjeta de indicadores) | Un solo módulo, año y mes | DP-82 |
| RF-177, RF-178 | Volver arriba también en escritorio | DP-88 |
| Textos con «Cuentas claras» y pruebas que los citan | Punto Claro | DP-76 |
| `research.md` D-17, D-23 | Iconos de Phosphor copiados (D-37) | DP-79 |
| `AGENTS.md` | Iconos, marca y referencias al `DESIGN.md` nuevo | DP-79, DP-76, DP-75 |
| `REVIEW.md` | Auditoría con web-design-guidelines y capturas por punto de corte | DP-92 |
| `pendientes-futuras-versiones.md` | Instalación con los iconos ya hechos; BU-001 e iconos salen al cerrar la V4 | DP-91, DP-79, H-3 |
| RF-063, `DESIGN.md` §8.19 y §11 | Con el tipo en «Todos», el filtro de grupo pide antes gasto o ingreso (AJ-10), y al filtrar ese tipo pasa a la lista (AJ-12) | DP-93 |
| RF-191, `DESIGN.md` §5.1, §9.1 y §13 | En escritorio, la pantalla principal se desplaza solo si la lista y el análisis no caben con 400 px (AJ-14) | DP-94 |

---

## 4. Cuestiones abiertas para los documentos técnicos

Las de diseño se resolvieron con la responsable el 2026-11-11. Las técnicas
quedan para `research.md`, con el código delante.

| Ref. | Cuestión | Estado |
|---|---|---|
| CA-V4-01 | Cómo se carga Plus Jakarta Sans | **Resuelta:** la sirve la aplicación (DP-78). Pesos y formato, en `research.md` |
| CA-V4-02 | Distinguir el rojo del gasto del rojo destructivo | **Resuelta:** destructivo `#8E1B1B` (DP-77) |
| CA-V4-03 | Logotipo de la cabecera | **Resuelta:** versión pequeña a 26-30 px (DP-76) |
| CA-V4-04 | Cómo se implementan las ventanas conservando las direcciones | **Resuelta** el 2026-11-16: rutas hijas de una ruta de diseño (`research.md` D-41) |
| CA-V4-05 | Cómo se detecta el cambio de vista a 1024 px sin duplicar componentes | **Resuelta** el 2026-11-16: CSS con `lg:` y una señal para la conducta (`research.md` D-43) |
| CA-V4-06 | Resultado de la prueba de `@spartan-ng/brain` y dependencia elegida | **Resuelta** el 2026-11-16: Tailwind 4 y Spartan, prueba superada (`research.md` D-39, D-40; revisión de DP-91) |
| CA-V4-07 | Textos del hueco de Análisis | **Resuelta:** texto neutro (DP-83) |

---

## 5. Siguiente paso

Volcar estas decisiones en este orden:

```
constitution.md (revisar)  →  spec.md  →  DESIGN.md  →  research.md
  →  plan.md  →  tasks.md  →  AGENTS.md y REVIEW.md
```

Después, los anexos PROMPTS y la preparación del flujo
(`flujo-desarrollo/README.md` §12.1).
