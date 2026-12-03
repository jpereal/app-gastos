# Decisiones previas — App de Control de Gastos, V5

**Feature:** `005-gastos-v5`
**Estado:** borrador. Alcance acordado con la responsable el 2026-11-18; las
decisiones de producto de cada punto están por tomar (apartado 4)
**Fecha:** 2026-11-18
**Documentos de referencia:** `specs/constitution.md`, `specs/002-gastos-V2/`,
`specs/003-gastos-V3/` y `specs/004-gastos-V4/` (`spec.md`, `research.md`,
`plan.md`, `decisiones-previas.md`), `DESIGN.md`,
`specs/005-gastos-V5/pendientes-futuras-versiones.md`

> **Qué es este documento.** Recoge las decisiones de producto tomadas por la
> responsable del proyecto antes de redactar la especificación de la V5. **No
> es vinculante por sí mismo**: lo será cuando cada decisión se vuelque como
> requisito en `spec.md`, como valor de diseño en `DESIGN.md` y, si tiene
> razonamiento técnico, como decisión en `research.md`. Hasta entonces no se
> implementa nada a partir de aquí (Principio VIII).
>
> Las decisiones continúan la numeración de la V4 (DP-95 en adelante). Las
> cuestiones que quedan abiertas están en el apartado 4 (`CA-V5-01` en
> adelante).

---

## 1. Alcance de la V5

La V5 da contenido a lo que la V4 dejó reservado en el panel (los gráficos de
«Análisis», los minigráficos y el ranking de grupos) y añade los movimientos
recurrentes, con el primer proceso programado del proyecto, que se aprovecha
para la limpieza de `refresh_token`. **A diferencia de la V4, toca el backend,
el contrato y la base de datos.**

### 1.1 Heredado de `pendientes-futuras-versiones.md`

| Ref. | Punto | Apartado de origen | Decisión |
|---|---|---|---|
| H-1 | Informes gráficos: los dos gráficos de «Análisis de movimientos» (V4: RF-189, DP-83, `DESIGN.md` §8.6 y §16) | §1 | DP-95 |
| H-2 | Minigráficos del módulo de indicadores (V4: DP-84) | §1 | DP-95 |
| H-3 | Cinco grupos con más gasto del año: la lógica real, que sustituye al ranking estático (V4: DP-85, RN-025) | §1 | DP-95 |
| H-4 | Gastos e ingresos recurrentes | §1 | DP-95 |
| H-5 | Limpieza periódica de `refresh_token` (EM-022) | §2 | DP-95 |
| H-6 | Búsqueda de marcas del logotipo y del nombre «Punto Claro» (V4: DP-76) | §2 | DP-95 |

### 1.2 Pasa a la V6

Todo lo ligado a la primera versión publicada (DP-96). Sigue en
`pendientes-futuras-versiones.md`.

| Ref. | Punto | Apartado de origen |
|---|---|---|
| H-7 | EM-024 · Procedimiento para migrar y sembrar un entorno desplegado | §5 |
| H-8 | Reset de la rama de desarrollo de Neon | §2 |
| H-9 | Estrategia de despliegue y sondas de salud en el orquestador | §2 |
| H-10 | Instalación como aplicación en el dispositivo | §1 |
| H-11 | Principio de conservación de datos en las migraciones | §2 |
| H-12 | Angular 21 fuera de soporte activo (revisión de la 22) | §2 |
| H-13 | Observación de CE-001 en un teléfono físico | §2 |

El resto del inventario sigue fuera de alcance, sin versión prevista.

---

## 2. Decisiones

### 2.1 Generales

- **DP-95 · Alcance de la V5.** El de la tabla 1.1. Lo demás sigue fuera de
  alcance y está en `pendientes-futuras-versiones.md`.
- **DP-96 · La V5 no se despliega; el despliegue pasa a la V6.** Como la V2, la
  V3 y la V4, se desarrolla y se comprueba en local. La V6 será la primera
  versión publicada y llevará los puntos de la tabla 1.2.
- **DP-97 · Numeración.** Continúa la de la V4: decisiones desde DP-95,
  requisitos desde RF-200, reglas desde RN-026, decisiones técnicas desde D-44,
  tareas desde T270 y fases desde la 27.
  - **Renumeración del 2026-11-26.** Las decisiones de la V5 empezaron en
    DP-93. Entre el 22 y el 24 de noviembre, los ajustes de la V4 usaron DP-93
    (filtro de grupo con el tipo en «Todos») y DP-94 (pantallas bajas en
    escritorio). Con la V4 ya cerrada, las de la V5 se desplazan dos puestos:
    lo que era DP-93 a DP-110 pasa a ser DP-95 a DP-112. Los identificadores
    de cuestión (CA-V5-NN) no cambian. Los demás identificadores no chocan:
    la V4 terminó en RF-199, RN-025, D-43 y T269.
- **DP-98 · Documentos de la V5** (CA-V5-01, resuelta el 2026-11-22).
  - `spec.md`, `research.md` y `plan.md` siguen DP-70: solo recogen lo que
    cambia y declaran como base los de la V4, la V3 y la V2.
  - **`data-model.md` y `contracts/openapi.yaml` se hacen completos en la
    V5**, en `specs/005-gastos-V5/`. Recogen lo vigente de la V2 más lo que
    añade la V5, y pasan a ser los documentos vigentes. Los de la V2 quedan como
    histórico. Así el contrato sigue siendo un documento válido y completo, y el
    modelo de datos se lee en un solo sitio.
  - `DESIGN.md` 3.0.0 se amplía donde haga falta (§8.6 y §16, como mínimo).
- **DP-99 · La búsqueda de marcas va primero** (CA-V5-02, resuelta el
  2026-11-22). Se resuelve y se hace antes que el resto de cuestiones, porque
  su resultado puede obligar a cambiar el nombre o el logotipo.

### 2.2 Identidad

- **DP-100 · Búsqueda de marcas propia** (CA-V5-18 y CA-V5-19, resueltas el
  2026-11-22).
  - **Solo una búsqueda propia**, sin informe profesional ni ahora ni antes de
    publicar.
  - **Qué abarca:**
    - El nombre «Punto Claro» en TMview, que reúne la OEPM, la EUIPO y la OMPI,
      en las clases de Niza 9 (software), 36 (servicios financieros) y 42
      (software como servicio).
    - El dominio.
    - Una búsqueda de imagen inversa del logotipo.
  - **El resultado** se anota en esta carpeta con cada coincidencia: clase,
    titular, estado y fecha de la consulta. Está en `busqueda-marcas.md`
    (nombre y dominio consultados el 2026-11-22; falta la imagen inversa).
  - **2026-11-24 · El nombre «Punto Claro» se mantiene.** No hay ninguna
    marca en España ni en la UE; la argentina de las clases 36 y 42 se acepta.
    El dominio queda para la V6 (`puntoclaro.com` está ocupado).
  - **2026-11-26 · Se omite la búsqueda de imagen inversa del logotipo**, por
    decisión de la responsable, que no espera que aporte valor. El logotipo se
    mantiene. Con esto, H-6 queda cerrado.
  - **Si hay coincidencias, la responsable decide caso a caso.** Como criterio:
    un conflicto del nombre en las clases 9, 36 o 42 obligaría a cambiar el
    nombre; uno del logotipo, solo el símbolo.

### 2.3 Análisis de movimientos

- **DP-101 · Un gráfico cada vez, elegido con un selector** (CA-V5-03, resuelta
  el 2026-11-24; revisada el mismo día por la responsable).
  - **Modifica la V4:** RF-189 y `DESIGN.md` §8.6 reservaban dos huecos que se
    veían a la vez. En la V5, **«Análisis de movimientos» muestra un solo
    gráfico**. Se aplica al redactar el `spec.md` y el `DESIGN.md` de la V5;
    los documentos de la V4 no se tocan.
  - **Cabecera de «Análisis», con dos selectores juntos:**
    - **Gráfico:** «Balance de movimientos» | «Análisis por grupo». **Al
      abrir, «Balance de movimientos».**
    - **Temporalidad:** Trimestral | Mensual | Diario, común a los dos
      gráficos.
  - **«Balance de movimientos»:** barras de ingreso y de gasto de cada periodo
    de la ventana (día, mes o trimestre, según la temporalidad), con ingreso en
    verde y gasto en rojo, los colores de tipo de `DESIGN.md`.
  - **«Análisis por grupo»:** gráfico circular (*pie*) con lo acumulado de
    cada grupo (nivel 1) **en toda la ventana**.
    - Un control **Gastos | Ingresos**, con **Gastos** elegido por defecto.
      Nunca se ven los dos tipos a la vez, porque cada tipo tiene su propio
      árbol.
    - **Cada grupo tiene un color distinto**, que sigue la línea visual de la
      paleta. **Es una excepción expresa** a la regla de que el color marca el
      tipo de movimiento (`DESIGN.md` §3.2). La paleta de grupos se define
      después (CA-V5-24).
    - Se llama «por grupo» y no «por categoría» porque la interfaz llama
      Grupo al nivel 1 (RN-023).
  - **Ventanas de cada temporalidad:**

    | Temporalidad | Ventana | Periodo del balance |
    |---|---|---|
    | Trimestral | Últimos **6** trimestres, fijo | Trimestre |
    | Mensual | Últimos 12 meses | Mes |
    | Diario | Últimos 30 días | Día |

    - **Periodos naturales, con el periodo en curso** (CA-V5-20): trimestres
      naturales (enero-marzo, abril-junio…) y meses naturales. La ventana
      termina en el periodo actual, aunque esté a medias, y los 30 días
      terminan hoy, según la fecha del dispositivo (EM-033).
    - **Al abrir, Mensual** (CA-V5-21).
    - **Al cambiar de gráfico se conservan** la temporalidad y la opción
      Gastos | Ingresos elegidas; no vuelven a sus valores iniciales
      (CA-V5-23).
    - **Diario en móvil** (CA-V5-22): los 30 pares de barras caben en el ancho
      con barras finas. El eje solo marca algunos días, por ejemplo uno por
      semana, y el detalle de cada día se ve al tocar (DP-102).

  - Los importes se calculan en SQL (D-24). El endpoint actual solo agrupa por
    mes (`agrupar=mes`), así que el contrato cambia al menos para el
    trimestre, el día y el acumulado por grupo. Este hace la misma agregación
    por nivel 1 que el ranking (H-3), contra `v_categoria_plana`, y además
    para ingresos.
- **DP-102 · Interacción: lectura con detalle al tocar** (CA-V5-04, resuelta el
  2026-11-24). Al pasar el ratón o tocar una barra o un sector, se ve su
  importe exacto. No hay más interacción que los selectores de DP-101. Los
  gráficos no dependen de los filtros de la lista.
- **DP-103 · Una biblioteca de gráficos** (CA-V5-05, resuelta el 2026-11-24).
  Los gráficos de «Análisis» y los minigráficos (H-2) se dibujan con una
  biblioteca de gráficos, no con SVG propio. **Es una dependencia nueva:** se
  elige en `research.md` (D-44 en adelante), se propone y se confirma antes de
  instalarla (`AGENTS.md`). Tiene que vestirse con los tokens de `DESIGN.md`,
  funcionar sin zona (*zoneless*) en Angular 21, admitir la tabla oculta de
  DP-104 y no traer su propia tipografía.
- **DP-104 · Accesibilidad: tabla de datos oculta** (CA-V5-06, resuelta el
  2026-11-24). Para el lector de pantalla, cada gráfico es decorativo
  (`aria-hidden`). A su lado va una tabla con los mismos datos, oculta a la
  vista pero leída por el lector, que cambia con el gráfico, la temporalidad y
  el tipo elegidos.

### 2.4 Minigráfico del módulo de indicadores

- **DP-105 · Un solo minigráfico, del año, en escritorio** (2026-11-26).
  **Retirada por DP-115** (2026-12-03).
  - **Dónde:** solo en el bloque del año y solo en escritorio, en la columna
    libre que reserva `DESIGN.md` §8.3, entre el balance y «Grupos con más
    gasto». **No hay minigráfico del mes**, y en móvil no aparece. Cambia lo
    que se decidió en la exploración de la V4, que lo ponía también en el mes.
  - **Qué muestra:** el año natural en curso, de enero al mes actual, con un
    punto por mes y **lo acumulado** hasta ese mes. Dos líneas: ingresos en
    verde y gastos en rojo. La última termina en las cifras del bloque.
  - **Se mantiene lo de la V4:** es pequeño y **solo decorativo**, sin ejes,
    sin valores y sin interacción.
  - **Accesibilidad:** al ser decorativo va oculto al lector (`aria-hidden`),
    **sin tabla**; las cifras del bloque ya se leen. DP-104 no se aplica.
  - **Preferiblemente con la misma biblioteca que los gráficos de «Análisis»**
    (DP-103). Solo se usaría otra si la elegida no resolviera bien una línea
    decorativa tan pequeña, y habría que justificarlo en `research.md`.
  - **El acumulado se calcula en SQL** (D-24), no en el frontend. El endpoint
    actual (`agrupar=mes`) da el importe de cada mes, no el acumulado: el
    contrato lo amplía o lo calcula un endpoint nuevo, a decidir en
    `research.md`.

### 2.5 Grupos con más gasto

- **DP-106 · Ranking real de «Grupos con más gasto»** (CA-V5-09 a CA-V5-11,
  resueltas el 2026-11-26). Sustituye al ranking estático de la V4 (DP-85,
  RN-025).
  - **Se mantiene lo de la V4:** los cinco grupos (nivel 1) de gasto con más
    importe del año natural en curso, de mayor a menor. Solo se ven la posición
    y el nombre, sin importes.
  - **Solo en escritorio** (CA-V5-11), como en la V4: es la excepción expresa a
    DP-81. En móvil, el reparto por grupo se ve en «Análisis por grupo».
  - **Qué grupos cuentan** (CA-V5-09): todos los que tengan gasto en el año,
    del sistema y propios, activos o desactivados. **La misma regla vale para
    «Análisis por grupo»** (DP-101), para que los dos cuadren.
  - **Con menos de cinco grupos con gasto** (CA-V5-10), solo los que haya, sin
    huecos. **Sin gastos en el año**, un texto breve en lugar de la lista; su
    redacción exacta va a `DESIGN.md` §11.
  - **Empates:** a igual importe, por el orden del catálogo, el mismo con el
    que se presentan las categorías (`data-model.md` de la V2, «Orden»).
    Primero va la columna `orden` y después el nombre. Las propias tienen
    todas `orden = 1000`, así que van detrás de las del sistema y, entre ellas,
    por nombre.
  - Se calcula en SQL (D-24), contra la columna de nivel 1 de
    `v_categoria_plana` y nunca contra `cod_categoria`, filtrando por la
    persona del token. Comparte la agregación con «Análisis por grupo».

### 2.6 Movimientos recurrentes

- **DP-107 · Qué es un recurrente** (CA-V5-12 a CA-V5-14, resueltas el
  2026-11-26).
  - Un recurrente es una **plantilla de movimiento**: tipo, importe,
    descripción y categoría, más su periodicidad. Sirve para gastos y para
    ingresos.
  - **Periodicidades:** mensual y semanal.
    - **Mensual:** un día del mes. Si ese día no existe en un mes (el 31 en
      abril), se genera el último día de ese mes.
    - **Semanal:** un día de la semana.
  - **Fecha de inicio obligatoria y fecha de fin opcional.** Sin fecha de fin,
    sigue hasta que se pause o se borre.
  - **Generación:** el proceso programado crea cada movimiento **el día que le
    toca**. **Sin retroactivos:** al crear un recurrente con fecha de inicio
    pasada, no se generan los movimientos anteriores al día de su creación. Si
    el proceso no se ejecutó algún día, recupera los que falten desde la
    creación del recurrente.
  - **Los movimientos generados son movimientos normales e independientes:**
    se editan y se borran uno a uno. Editar el recurrente solo cambia los
    próximos, y borrarlo deja de generar sin tocar los ya creados.
  - **Pausa:** un recurrente se puede pausar y reanudar. En pausa no genera
    nada, y al reanudar no se generan los periodos que pasaron en pausa.
  - **Qué día es «hoy» para el proceso** (CA-V5-25, resuelta el 2026-11-26):
    **la hora de España, `Europe/Madrid`**, fija para todas las personas. No
    cambia el modelo de datos. Para alguien fuera de España, el movimiento
    puede aparecer unas horas antes o después.
  - **Si su categoría propia cambia** (CA-V5-26, resuelta el 2026-11-26), el
    recurrente la sigue:
    - **Borrada con recategorización** (V2): el recurrente pasa a la categoría
      de destino, igual que los movimientos.
    - **Desactivada:** el recurrente **se pausa solo** y «Mis recurrentes»
      indica por qué. Para reanudarlo hay que elegir una categoría activa
      (RF-170 de la V2: una categoría desactivada no se usa en movimientos
      nuevos).
  - **Completado el 2026-11-26**, al cruzarlo con los requisitos de la V2
    (CA-V5-27 a CA-V5-30):
    - **Qué día usa** (CA-V5-27): el de la fecha de inicio. Si es mensual, el
      día del mes de esa fecha; si es semanal, su día de la semana. El
      formulario solo pide fecha de inicio y periodicidad.
    - **Una categoría usada por un recurrente cuenta como usada**
      (CA-V5-28). Aunque no tenga movimientos, no se borra sin preguntar
      (RF-166 de la V2). Se ofrece recategorizar juntos sus movimientos y sus
      recurrentes, o desactivarla, y entonces los recurrentes se pausan.
      Nunca queda un recurrente sin categoría.
    - **Qué se edita** (CA-V5-29): todo salvo el tipo, es decir, importe,
      descripción, categoría, periodicidad y fechas. Para cambiar de tipo se
      borra y se crea otro.
    - **Al pasar su fecha de fin** (CA-V5-30), el recurrente **pasa a
      terminado**. Desaparece de «Mis recurrentes» y no vuelve a generar
      nada, pero **su registro se conserva en la base de datos**, marcado
      como desactivado. Sus movimientos generados se quedan, y siguen
      enlazados a él. La responsable lo precisó el mismo día: al principio la
      decisión decía que se borraba.
    - **Como mucho 50 recurrentes por persona** (2026-11-27, al redactar el
      contrato): cuentan los activos y los pausados, de los dos tipos. Evita
      que una persona, o un fallo del cliente, cargue el proceso diario con
      miles de recurrentes. Va a `spec.md` como RN-030.
    - **Eliminar un recurrente también lo conserva** (2026-11-27, al redactar
      `data-model.md`): desaparece de la interfaz y deja de generar, pero su
      registro se queda marcado como eliminado y sus movimientos siguen
      enlazados a él, con su icono. Solo la baja de la cuenta lo borra de
      verdad. Lo que se dice abajo de los terminados vale igual para los
      eliminados.
    - **Un recurrente terminado no cuenta como uso de su categoría.** Solo
      cuentan los movimientos y los recurrentes que la persona ve.
      - Si la categoría se borra con recategorización, los terminados pasan
        también al destino.
      - Si se borra sin preguntar porque no tiene movimientos ni recurrentes
        visibles, sus terminados pasan a «Otros gastos» o a «Otros ingresos»,
        según su tipo, para que el registro siga existiendo.
      - Si se desactiva, los terminados no cambian.
- **DP-108 · Interfaz de los recurrentes** (CA-V5-15, resuelta el
  2026-11-26).
  - **Dos formas de crearlo, y cada una hace una sola cosa:**
    - **«Repetir» en el alta de movimiento:** al guardar se crean **el
      movimiento y el recurrente**. La fecha del movimiento es la de inicio
      del recurrente, y los siguientes los genera el proceso. Si esa fecha es
      pasada, no se generan los intermedios (DP-107). «Repetir» **solo está en
      el alta**, no en la edición.
    - **«Nuevo recurrente» en «Mis recurrentes»:** crea **solo el
      recurrente**, sin movimiento. Aquí la fecha de inicio **puede ser
      futura**, por ejemplo el alquiler a partir del día 1 del mes siguiente.
  - **«Mis recurrentes»:** una ventana nueva en el menú del avatar, junto a
    Mis categorías y Mi perfil. Sigue el patrón de ventanas de la V4 (DP-86):
    es una ruta hija con su propia dirección. Contiene la lista de
    recurrentes, su alta, su edición, la pausa y el borrado.
  - **En la lista de movimientos,** un generado lleva un **icono pequeño de
    repetición** (Phosphor, flechas en círculo) junto a la descripción, con su
    texto para el lector de pantalla. En el detalle aparece una línea que
    indica que lo generó un recurrente.
  - Los textos exactos, la dirección de la ventana y la colocación van a
    `spec.md` y a `DESIGN.md` (§9 y §11).
- **DP-109 · Proceso programado a prueba de duplicados** (CA-V5-16, resuelta
  el 2026-11-26).
  - Es el **primer proceso programado** del proyecto. Lo usan los recurrentes
    y la limpieza de `refresh_token` (H-5).
  - **Se diseña ya para varias réplicas**, aunque la V5 no se despliegue: la
    base impide generar dos veces el mismo movimiento, con una restricción
    única por recurrente y fecha. Así da igual cuántas instancias ejecuten el
    proceso. Se prueba en local con dos ejecuciones a la vez.
  - **El mecanismo es una dependencia nueva**, por ejemplo `@nestjs/schedule`:
    se elige en `research.md`, se propone y se confirma antes de instalarla.
    Quién lo ejecuta en producción se decide en la V6 (DP-96).
  - Toca la base de datos: una o varias tablas nuevas y la relación entre el
    movimiento generado y su recurrente, en el `data-model.md` de la V5
    (DP-98), con su migración.

### 2.7 Limpieza de `refresh_token`

- **DP-110 · Se borran las familias muertas** (CA-V5-17, resuelta el
  2026-11-26). Cierra EM-022.
  - **Se borra por familia, no token a token.** Una familia se borra entera
    cuando ninguno de sus tokens sirve ya, es decir, cuando su token más
    reciente está caducado o la familia está revocada, **y además han pasado
    30 días**.
  - **Por qué:** la detección de reuso (D-10, EM-027) necesita los tokens ya
    usados de una sesión viva. Si se borraran, un token viejo robado daría
    «no encontrado» en lugar de revocar la familia. Los 30 días dejan rastro
    para revisar un incidente de sesión.
  - **Frecuencia:** una vez al día, de madrugada, hora de España. Va en el
    mismo proceso programado que los recurrentes (DP-109).
  - Borrar dos veces lo mismo no hace daño, así que no necesita coordinarse
    entre réplicas.
  - `data-model.md` §5.4 pasa a describirla en presente (DP-98). El margen
    queda como valor de configuración, con 30 días por defecto, si
    `research.md` lo ve conveniente.

### 2.8 Paleta de «Análisis por grupo»

- **DP-111 · Color fijo por grupo y «Resto»** (CA-V5-24, resuelta el
  2026-11-26; revisada el mismo día por la responsable, que primero eligió
  color por posición).
  - **Sectores:** los **6 grupos** con más importe en la ventana, cada uno con
    su sector, y el resto sumados en un séptimo sector, **«Resto»**, en gris.
    No se llama «Otros» porque ya existen los grupos «Otros gastos» y «Otros
    ingresos». La tabla oculta (DP-104) lleva todos los grupos, no solo los
    seis.
  - **Color fijo por grupo:** cada grupo del sistema lleva siempre el mismo
    color, así que un grupo no cambia de color al cambiar de temporalidad.
    - **Gastos:** 14 colores, uno por grupo, en el orden del catálogo.
    - **Ingresos:** sus 9 grupos **reutilizan los 9 primeros colores**. Se
      puede, porque gastos e ingresos nunca se ven a la vez (DP-101).
  - **Grupos propios: los colores libres del gráfico.** Como mucho se ven 6
    grupos, así que siempre sobran colores de la paleta. Cada grupo propio
    visible toma el primer color que no use otro grupo visible en ese gráfico,
    en el orden del catálogo (`orden` y nombre, DP-106). No cambia la base de
    datos. Su color puede variar si cambian los grupos visibles.
  - **Paleta derivada de la marca**, sin el verde de ingreso, el rojo de gasto
    ni el destructivo. Los valores definitivos se fijan en `DESIGN.md` como
    tokens nuevos, después de revisarlos sobre la aplicación.
  - **Limitación conocida, comprobada el 2026-11-26** con el validador de
    paletas de la guía `dataviz`, sobre `tarjeta` (`#FFFFFF`):
    - Con color fijo, **cualquier par de los 14 colores puede quedar junto**,
      así que deben distinguirse todos entre sí, no solo los vecinos.
    - Con 14 colores no se llega al mínimo para daltonismo en todas las
      parejas. La mejor paleta encontrada, derivada de la marca, queda con
      ΔE 5,5 en la pareja más justa para daltonismo y 9,2 con visión normal.
      El objetivo es 8 y 15.
    - Además, la primera propuesta de seis colores tenía el melocotón y el
      ocre demasiado parecidos (ΔE 2,5): valía para colores por posición,
      donde nunca quedaban juntos, pero no para color fijo.
    - **Cómo se compensa:** la leyenda siempre nombra cada grupo, la tabla
      oculta lo repite, hay una separación entre sectores, y los colores más
      distintos van a los grupos que suelen tener más gasto.
    - Los colores claros quedan por debajo de 3:1 sobre blanco. Se admite por
      el mismo motivo.
  - **Paleta definitiva** (aprobada el 2026-12-02 en T307 por la responsable,
    sobre la aplicación con los 14 grupos de gasto y los 9 de ingreso, sin
    cambiar colores ni orden). Es la mejor paleta que encontró la búsqueda,
    partiendo de petróleo y melocotón, y queda fijada en `DESIGN.md` §3.3.

    | N.º | Color | Gasto | Ingreso |
    |---|---|---|---|
    | 1 | `#008C9E` | Hogar | Trabajo |
    | 2 | `#D9733F` | Alimentación | Actividad profesional |
    | 3 | `#70318A` | Ocio y cultura | Inversiones y ahorro |
    | 4 | `#AC8FF8` | Compras y servicios digitales | Inmuebles |
    | 5 | `#865901` | Finanzas y seguros | Prestaciones y ayudas |
    | 6 | `#6566C9` | Transporte | Devoluciones y reembolsos |
    | 7 | `#65B282` | Cuidado personal | Familia, regalos y herencias |
    | 8 | `#3EAFC7` | Salud | Ventas |
    | 9 | `#668CCC` | Educación y desarrollo | Otros ingresos |
    | 10 | `#B3A90F` | Hijos y familia | — |
    | 11 | `#0E5CAF` | Viajes y vacaciones | — |
    | 12 | `#87528A` | Mascotas | — |
    | 13 | `#0FA05C` | Donaciones y solidaridad | — |
    | 14 | `#C265B0` | Otros gastos | — |
    | Resto | `#9AA5A8` | Resto | Resto |

    Resultado de la revisión con datos (2026-12-02, T307):
    - **Parejas más justas:** Salud con Otros gastos, Cuidado personal con
      Donaciones y solidaridad y Transporte con Viajes y vacaciones se dan por
      buenas (compensadas con la leyenda de §8.6 y la tabla oculta).
    - **Orden:** el orden de Transporte y Salud (colores 6 y 8) se da por
      bueno.
    - **Verdes:** el verde de `grupo-7` en el gráfico de ingresos se da por
      bueno.
    - **Por debajo de 3:1 sobre blanco:** el 4, el 7, el 8 y el 10, admitidos
      por el mismo motivo.
  - **Leyenda** (**modificada por DP-116**: en escritorio, sin importe): cada
    grupo con su muestra de color, su nombre, su porcentaje
    y su importe, en `tinta` (`DESIGN.md` §3.2: el texto nunca va en el color
    de la serie). Así el color nunca va solo. El porcentaje lo calcula la API
    (D-24).
  - Entre sectores va una separación fina del color de la superficie.

### 2.9 Constitución

- **DP-112 · Revisión de la constitución para la V5** (2026-11-26).
  - **Conflicto con el Principio I.** El principio obliga a filtrar toda
    consulta por la persona de la sesión. El proceso programado de DP-109 y
    DP-110 no tiene sesión: recorre los recurrentes y los `refresh_token` de
    todas las personas.
  - **Se enmienda el Principio I: versión 1.3.0**, cambio MENOR porque amplía
    un principio sin redefinirlo. La responsable descartó resolverlo como
    excepción en `plan.md`, porque habría que repetirla en cada versión.
  - **Texto propuesto**, que se añade a la regla del Principio I:

    > Un proceso del sistema que no responde a ninguna petición, como un
    > proceso programado, puede recorrer datos de varias personas. Cada
    > escritura toma la dueña del propio dato de origen (por ejemplo, el
    > movimiento que genera un recurrente es de la dueña del recurrente) y
    > nunca combina datos de dos personas en una misma operación. Ninguna
    > petición del cliente puede dispararlo ni indicarle a quién afecta.

    Y a su verificación:

    > Todo proceso del sistema tiene un test con dos personas que comprueba que
    > lo que genera o modifica para una no toca ni usa los datos de la otra.

  - **Aplicada el 2026-11-26**, cuando terminó la V4: `specs/constitution.md`
    pasa a la versión 1.3.0, con su nota «Cambios en 1.3.0».
  - **El resto de principios no cambia con la V5:**
    - II: la configuración nueva (margen de limpieza, zona horaria) va en
      variables de entorno.
    - III: los acumulados, los porcentajes y el reparto por grupo se calculan
      en SQL (D-24).
    - IV a IX: se cumplen sin cambios.
    - VI: los gráficos se usan con cursor y con dedo (DP-102). El ranking y el
      minigráfico solo en escritorio son contenido, no acciones, y siguen la
      excepción expresa de la V4 (DP-81).
  - **El principio de conservación de datos** sigue para la V6 (H-11). La V5
    hace migraciones nuevas, pero sobre una base local sin datos reales.

### 2.10 Forma de los controles nuevos

- **DP-113 · Controles de «Análisis» y de los recurrentes** (2026-11-27, al
  redactar `DESIGN.md` 3.2.0).
  - **Selectores de «Análisis»: desplegable y chips** (opción A, elegida sobre
    una vista previa de las tres en móvil). El gráfico se elige con el
    desplegable propio, porque sus nombres son largos y así no se apilan dos
    píldoras de pestañas en móvil. La temporalidad y Gastos | Ingresos, con
    chips.
  - **«Repetir» es un interruptor**, un componente nuevo.
  - **«Mis recurrentes» se organiza en Gastos e Ingresos**, como «Mis
    categorías», por orden alfabético de descripción.
  - **Menú ⋮ de cada recurrente:** Editar, Pausar o Reanudar, y Eliminar.
    Tocar la fila abre la edición.
  - El detalle visual y los textos están en `DESIGN.md` §8.6, §8.23, §8.24,
    §9.2, §9.7 y §11.3.
- **DP-114 · «Análisis» sin ningún movimiento (AJ-17)** (2026-12-03, en las
  pruebas de la responsable sobre la V5 construida).
  - Sin ningún movimiento, «Análisis de movimientos» se comporta como la lista:
    selectores visibles pero deshabilitados y un mensaje en lugar del gráfico,
    en móvil y en escritorio. Antes mostraba un balance con todo a cero, que
    parece un fallo.
  - **Solo cuando no hay ningún movimiento.** Si los hay fuera de la ventana
    elegida, los selectores siguen activos: son la forma de llegar a ellos.
  - El mensaje no es el de la lista: ese remite al botón de alta, que en móvil
    no está en «Análisis», y en escritorio se leería dos veces.
  - Modifica RF-041. Textos en `DESIGN.md` §11.3.
- **DP-115 · Se retira el minigráfico del año (AJ-19)** (2026-12-03, en las
  pruebas de la responsable sobre la V5 construida). Sustituye a DP-105.
  - **Motivo:** es decorativo y no aporta nada a las cifras que tiene al lado.
  - **Se elimina con todo lo que solo usaba él:** su petición, el parámetro y
    el campo `acumulado` de `GET /analisis/balance`, sus consultas SQL y las
    líneas de la biblioteca de gráficos. La V5 no está desplegada, así que el
    cambio de contrato no rompe nada.
  - **Colocación del bloque del año en escritorio:** «Grupos con más gasto»
    empieza donde empieza la tarjeta de «Análisis». A su izquierda, las cifras
    ocupan dos quintas partes y el balance va centrado en las otras tres, con
    su etiqueta alineada a la izquierda de la cifra.
  - Retira RF-206 y modifica RF-033 y RF-134. El detalle, en `DESIGN.md` §8.2.
- **DP-116 · «Análisis por grupo», más grande y sin importes en la leyenda de
  escritorio (AJ-24)** (2026-12-03, en las pruebas de la responsable sobre la V5
  construida). Modifica la leyenda de DP-111.
  - **Motivo:** en escritorio, el importe ocupa demasiado y deja el círculo
    pequeño.
  - **En escritorio**, la leyenda lleva color, nombre y porcentaje. El importe se
    ve al señalar el sector y sigue en la tabla oculta.
  - **En móvil**, la leyenda no cambia: conserva el importe.
  - **El círculo crece en las dos vistas.** Además, pasa a medir lo que dice
    `DESIGN.md`: se dibujaba un 15 % más pequeño.
  - Modifica RF-203. Las medidas, en `DESIGN.md` §8.6.

---

## 3. Requisitos y documentos afectados

| Elemento | Qué cambia | Decisión |
|---|---|---|
| `specs/constitution.md` | Principio I ampliado a los procesos del sistema; versión 1.3.0. Aplicada el 2026-11-26 | DP-112 |
| `spec.md` de la V5 | Solo cambios, sobre los de la V4, la V3 y la V2 | DP-98 |
| RF-189 de la V4 y `DESIGN.md` §8.6 | Un solo gráfico con selectores, en lugar de dos huecos | DP-101 |
| `DESIGN.md` §3.2 | Excepción expresa: color por grupo en «Análisis por grupo» | DP-101, DP-111 |
| `DESIGN.md` §8.3, §8.6, §9, §11, §16 | Gráficos, minigráfico, ranking real, «Mis recurrentes», icono de repetición, textos y paleta de grupos | DP-101 a DP-108, DP-111 |
| RN-025 de la V4 (ranking estático) | Se sustituye por el ranking real | DP-106 |
| `contracts/openapi.yaml` (completo en la V5) | Agregaciones por trimestre, día y grupo; acumulado del año; ranking; recurrentes | DP-98, DP-101, DP-105 a DP-108 |
| `data-model.md` (completo en la V5) | Tablas de recurrentes y su relación con el movimiento generado; §5.4 en presente | DP-98, DP-107, DP-109, DP-110 |
| `research.md` de la V5 | Biblioteca de gráficos, mecanismo del proceso programado, endpoints y margen de limpieza | DP-103, DP-105, DP-109, DP-110 |
| `pendientes-futuras-versiones.md` | Salen los seis puntos al cerrar la V5 | DP-95, DP-96 |

---

## 4. Cuestiones abiertas

Pendientes de decidir con la responsable. Las técnicas quedan para
`research.md`, con el código delante.

### 4.1 Generales

| Ref. | Cuestión | Estado |
|---|---|---|
| CA-V5-01 | Documentos de la V5: `spec.md`, `research.md` y `plan.md` de solo cambios (DP-70, DP-75). `data-model.md` y `contracts/openapi.yaml` no tienen versión desde la V2: ¿se hace versión V5 completa, de solo cambios, o se editan los de la V2? | **Resuelta:** los dos completos en la V5 (DP-98) |
| CA-V5-02 | Orden: la búsqueda de marcas (H-6) puede obligar a cambiar nombre o logotipo, así que conviene hacerla antes de todo lo demás | **Resuelta:** va primero (DP-99) |

### 4.2 Informes gráficos (H-1)

| Ref. | Cuestión | Estado |
|---|---|---|
| CA-V5-03 | Qué dos gráficos ocupan los huecos de «Análisis»: qué miden, de qué periodo y con qué agrupación | **Resuelta:** un gráfico cada vez: «Balance de movimientos» o «Análisis por grupo», con tres temporalidades (DP-101) |
| CA-V5-04 | Interacción: solo lectura o con selección de periodo, detalle al pasar o tocar, filtros compartidos con la lista | **Resuelta:** detalle al tocar y selector común de temporalidad (DP-102) |
| CA-V5-05 | Cómo se dibujan: SVG propio o una biblioteca de gráficos (sería una dependencia nueva, a proponer y confirmar) | **Resuelta:** biblioteca, a elegir en `research.md` (DP-103) |
| CA-V5-06 | Accesibilidad: alternativa textual o tabla de datos para lector de pantalla | **Resuelta:** tabla oculta (DP-104) |
| CA-V5-20 | Ventanas de DP-101: si los trimestres son naturales (enero-marzo…) y si la ventana incluye el periodo en curso, aún incompleto | **Resuelta:** naturales, con el periodo en curso (DP-101) |
| CA-V5-21 | Temporalidad que se muestra al abrir «Análisis» | **Resuelta:** Mensual (DP-101) |
| CA-V5-22 | Vista diaria de «Balance de movimientos» en móvil: 30 pares de barras en unos 330 px de ancho | **Resuelta:** barras finas, eje marcado por semanas (DP-101) |
| CA-V5-23 | Al cambiar de gráfico, si se conservan la temporalidad y la opción Gastos/Ingresos elegidas o vuelven a sus valores iniciales | **Resuelta:** se conservan (DP-101) |
| CA-V5-24 | Paleta de colores de los grupos en «Análisis por grupo» (DP-101), y qué pasa con los grupos propios y si hay muchos grupos | **Resuelta:** color fijo por grupo; los propios toman los colores libres (DP-111) |

### 4.3 Minigráficos (H-2)

Lo ya decidido en la exploración de la V4 está en el inventario, §1.

| Ref. | Cuestión | Estado |
|---|---|---|
| CA-V5-07 | Mes día a día o acumulado: con el importe diario, la nómina deja plana la línea de gastos | **Sin objeto:** no hay minigráfico del mes (DP-105) |
| CA-V5-08 | Endpoint de la serie del mes por días (el del año ya existe: `agrupar=mes`) | **Sin objeto:** no hay serie del mes. El acumulado del año se resuelve en `research.md` (DP-105) |

### 4.4 Cinco grupos con más gasto (H-3)

| Ref. | Cuestión | Estado |
|---|---|---|
| CA-V5-09 | Si cuentan los grupos propios de la persona y los desactivados | **Resuelta:** todos, también en «Análisis por grupo» (DP-106) |
| CA-V5-10 | Qué se muestra con menos de cinco grupos con gasto, o sin gastos en el año | **Resuelta:** los que haya; texto si no hay gastos (DP-106) |
| CA-V5-11 | Si sigue siendo solo de escritorio (V4: excepción expresa a DP-81) | **Resuelta:** solo escritorio (DP-106) |

### 4.5 Recurrentes (H-4)

| Ref. | Cuestión | Estado |
|---|---|---|
| CA-V5-12 | Periodicidades admitidas (mensual, semanal, anual…), fecha de inicio y de fin | **Resuelta:** mensual y semanal; fin opcional (DP-107) |
| CA-V5-13 | Cuándo se generan las ocurrencias y si se generan con carácter retroactivo | **Resuelta:** el día que toca, sin retroactivos (DP-107) |
| CA-V5-14 | Qué pasa con las ocurrencias ya generadas al editar o borrar la plantilla | **Resuelta:** solo afecta al futuro (DP-107) |
| CA-V5-15 | Dónde se crean y gestionan en la interfaz, y cómo se distingue en la lista un movimiento generado | **Resuelta:** «Repetir» en el alta y «Mis recurrentes»; icono en la lista (DP-108) |
| CA-V5-16 | Mecanismo del proceso programado (dependencia nueva, a proponer y confirmar) y si se diseña ya para varias réplicas aunque no se pruebe hasta la V6 | **Resuelta:** a prueba de duplicados; mecanismo en `research.md` (DP-109) |
| CA-V5-25 | Zona horaria del proceso: «hoy» es la fecha del dispositivo (EM-033), pero el proceso corre en el servidor y no se guarda la zona de la persona. Hay que decidir en qué fecha se genera cada movimiento | **Resuelta:** hora de España, `Europe/Madrid` (DP-107) |
| CA-V5-26 | Qué pasa si la categoría de un recurrente se desactiva o se borra (borrado o recategorización de categorías propias, V2): si se pausa, si genera con la nueva categoría o si se avisa | **Resuelta:** sigue a la categoría; se pausa si se desactiva (DP-107) |
| CA-V5-27 | Qué día del mes o de la semana usa un recurrente | **Resuelta:** el de la fecha de inicio (DP-107) |
| CA-V5-28 | Si una categoría propia sin movimientos pero con recurrentes se borra sin preguntar (RF-166 de la V2) | **Resuelta:** cuenta como usada (DP-107) |
| CA-V5-29 | Qué se puede editar de un recurrente | **Resuelta:** todo salvo el tipo (DP-107) |
| CA-V5-30 | Qué pasa con un recurrente cuando pasa su fecha de fin | **Resuelta:** pasa a terminado; desaparece de la interfaz y se conserva en la base (DP-107) |

### 4.6 Limpieza de `refresh_token` (H-5)

| Ref. | Cuestión | Estado |
|---|---|---|
| CA-V5-17 | Qué se borra (caducados, usados, revocados), con qué margen y con qué frecuencia. Usa el mismo proceso programado que CA-V5-16 | **Resuelta:** familias muertas, 30 días de margen, diaria (DP-110) |

### 4.7 Búsqueda de marcas (H-6)

| Ref. | Cuestión | Estado |
|---|---|---|
| CA-V5-18 | Alcance: OEPM, EUIPO, búsqueda de imagen inversa y dominio; si basta una búsqueda propia o hace falta una profesional | **Resuelta:** solo búsqueda propia (DP-100) |
| CA-V5-19 | Qué se hace si aparece un conflicto (cambiar nombre, logotipo o ambos) | **Resuelta:** caso a caso (DP-100) |

---

## 5. Siguiente paso

Cerrar las cuestiones del apartado 4 y volcar las decisiones en este orden:

```
constitution.md (revisar)  →  spec.md  →  DESIGN.md  →  data-model.md
  →  contracts/  →  research.md  →  plan.md  →  tasks.md  →  AGENTS.md y REVIEW.md
```

Después, los anexos PROMPTS y la preparación del flujo
(`flujo-desarrollo/README.md` §12.1).
