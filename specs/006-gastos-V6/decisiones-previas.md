# Decisiones previas — App de Control de Gastos, V6

**Feature:** `006-gastos-v6`
**Estado:** aprobado por la responsable el 2026-12-04. Quedan la biblioteca de
Excel (CA-V6-12), para `research.md`, y consultar las bases de Neon
(CA-V6-13), para la fase que las prepara
**Fecha:** 2026-12-04
**Documentos de referencia:** `specs/constitution.md`, `specs/002-gastos-V2/` a
`specs/005-gastos-V5/` (`spec.md`, `research.md`, `plan.md`,
`decisiones-previas.md`), `DESIGN.md`,
`specs/006-gastos-V6/pendientes-futuras-versiones.md`

> **Qué es este documento.** Recoge las decisiones de producto tomadas por la
> responsable del proyecto antes de redactar la especificación de la V6. **No
> es vinculante por sí mismo**: lo será cuando cada decisión se vuelque como
> requisito en `spec.md`, como valor de diseño en `DESIGN.md` y, si tiene
> razonamiento técnico, como decisión en `research.md`. Hasta entonces no se
> implementa nada a partir de aquí (Principio VIII).
>
> Las decisiones continúan la numeración de la V5 (DP-117 en adelante). Las
> cuestiones que quedan abiertas están en el apartado 4 (`CA-V6-01` en
> adelante).

---

## 1. Alcance de la V6

La V6 mejora «Análisis de movimientos», añade la exportación a Excel y deja
preparado el despliegue, incluidas las dos bases de Neon. **No publica la
aplicación:** eso es la V7, que solo se ocupa del despliegue.

### 1.1 Funcionalidades

| Ref. | Punto | Origen | Decisión |
|---|---|---|---|
| I-1 | Tablón de detalle de «Análisis por grupo», con los tres niveles | Nuevo | DP-120 |
| I-2 | Periodo personalizable en «Análisis de movimientos» | Nuevo | DP-121 |
| I-3 | Exportación a Excel del tablón y de la lista de movimientos | Inventario §1 | DP-122, DP-123 |

### 1.2 Preparación del despliegue y deuda técnica

| Ref. | Punto | Origen | Decisión |
|---|---|---|---|
| I-4 | Migrar y sembrar un entorno desplegado (EM-024) | Inventario §5 | DP-124 |
| I-5 | Las dos bases de Neon, desarrollo y producción, listas para la V7 | Inventario §2, ampliado a producción | DP-125, DP-126 |
| I-6 | Principio de conservación de datos en las migraciones | Inventario §2 | DP-127 |
| I-7 | Servicio `db` duplicado en la composición completa | Inventario §2 | DP-128 |
| I-8 | Flechas en los grupos de opciones de los formularios | Inventario §2 | DP-129 |
| I-9 | `number` en los importes de `resumen.repository.ts` | Inventario §2 | DP-130 |

### 1.3 Pasa a la V7 o a después

| Punto | Versión |
|---|---|
| Estrategia de despliegue y sondas de salud en el orquestador | V7 |
| Instalación como aplicación en el dispositivo | V7 |
| Observación de CE-001 en un teléfono físico | V7 |
| Retirar o mantener CORS en la API | V7 |
| Dominio de la aplicación (`puntoclaro.com` está ocupado) | V7 |
| Quién lanza el proceso programado en producción, y su comprobación con varias réplicas reales | V7 |
| Angular 22 | Después de publicar, antes de junio de 2027 (DP-119) |

El resto del inventario sigue fuera de alcance, sin versión prevista.

---

## 2. Decisiones

### 2.1 Generales

- **DP-117 · El despliegue pasa a la V7** (2026-12-04). Sustituye a DP-96 en lo
  que dice de la V6. La V6 se desarrolla y se comprueba en local, y termina con
  las dos bases de Neon preparadas (DP-125). La V7 será la primera versión
  publicada y no llevará funcionalidades.
- **DP-118 · Numeración.** Continúa la de la V5: decisiones desde DP-117,
  requisitos desde RF-219, reglas desde RN-031, criterios desde CE-016,
  decisiones técnicas desde D-49, tareas desde T312 y fases desde la 34.
- **DP-119 · Angular 22, después de publicar.** La V6 y la V7 siguen con la 21,
  que tiene parches de seguridad hasta junio de 2027. La actualización se hace
  después de la V7 y antes de esa fecha, para no mezclarla ni con
  funcionalidades nuevas ni con el primer despliegue. Revisa D-11.
- **DP-131 · Documentos de la V6** (CA-V6-01). `spec.md`, `research.md` y
  `plan.md` recogen solo los cambios (DP-70). `contracts/openapi.yaml` se hace
  completo en la V6, porque cambia. `data-model.md` sigue siendo el de la V5 si
  se confirma que no hay tablas ni columnas nuevas.

### 2.2 Análisis de movimientos

- **DP-120 · Tablón de detalle de «Análisis por grupo».**
  - «Análisis por grupo» ofrece un botón **«Ver detalle»** que abre un módulo
    con el desglose de lo que muestra el gráfico: el mismo tipo (gastos o
    ingresos) y el mismo periodo.
  - **Tres niveles:** Grupo, Categoría y Subcategoría (RN-023), cada uno con su
    importe y su porcentaje.
  - **El porcentaje es siempre sobre el total** del tipo en el periodo, no
    sobre el nivel superior.
  - **Aparecen todos los grupos con importe**, también los que el gráfico suma
    en «Resto».
  - **Los niveles se pliegan y despliegan.** En móvil no caben los tres a la
    vez. **Se abre con todo plegado:** se ven los grupos y se despliega el que
    se quiera (CA-V6-02).
  - **Dentro del tablón no se cambian el tipo ni el periodo** (CA-V6-03):
    muestra lo elegido en el gráfico.
  - **Al recargar la página con el tablón abierto se conservan el tipo y el
    periodo**, también en el gráfico de debajo. Van en la dirección del tablón,
    que no lleva importes ni datos personales. **En móvil, la pantalla principal
    queda en la pestaña «Análisis»** (2026-12-06, revisión F37, M-13).
  - **Movimientos apuntados solo en un nivel superior:** van en una línea
    propia, «Sin categoría» o «Sin subcategoría», para que los importes del
    desglose sumen lo mismo que su nivel superior. **La línea solo aparece si
    ese nivel tiene también movimientos en alguno inferior** (CA-V6-04). Si
    todo está apuntado en el nivel superior, no hay nada que desglosar.
  - Los importes y los porcentajes se calculan en SQL (Principio III, D-24,
    D-46).
- **DP-121 · Periodo personalizable.** Modifica DP-101, RF-189 y RN-026.
  - Un botón de filtro reúne la temporalidad (diaria, mensual o trimestral) y
    el periodo que se quiere ver. Sustituye a los chips de temporalidad.
  - **Forma: opción A** (2026-12-06, sobre maquetas en móvil): el propio botón
    dice la temporalidad y el periodo. El tablón y la exportación se aprueban
    tal como se dibujaron. El detalle está en `DESIGN.md` 3.3.0, §8.25 a §8.27.
  - **Se eligen periodos completos:** de día a día, de mes a mes o de trimestre
    a trimestre. No se admiten fechas sueltas en las vistas mensual y
    trimestral, porque un mes a medias parecería un mes malo. **El periodo en
    curso sí se puede elegir** y llega hasta hoy, como ahora.
  - **Topes:**

    | Temporalidad | Máximo | Por defecto, como en la V5 |
    |---|---|---|
    | Diaria | 31 días | Últimos 30 días |
    | Mensual | 12 meses | Últimos 12 meses |
    | Trimestral | 8 trimestres | Últimos 6 trimestres |

  - **El periodo vale para los dos gráficos** y para el tablón (DP-120).
  - El periodo elegido se ve siempre, sin abrir el filtro, y un botón devuelve
    el valor por defecto.
  - **Al cambiar de temporalidad se vuelve a su periodo por defecto**
    (CA-V6-05).
  - **El periodo no se recuerda** al salir y volver a entrar: se empieza con
    mensual y su periodo por defecto, como en la V5 (CA-V6-06). La única
    excepción es recargar con el tablón abierto (DP-120).
  - **Se puede retroceder hasta el periodo del movimiento más antiguo** de la
    persona (CA-V6-07). El periodo por defecto no cambia aunque empiece antes
    de esa fecha. Tampoco se eligen periodos futuros.
  - La API ya admite estos rangos: sus límites son 62 días, 24 meses y 8
    trimestres.
  - «Grupos con más gasto» no cambia: sigue siendo del año en curso (RF-192).

### 2.3 Exportación a Excel

- **DP-122 · Qué se exporta.**
  - **Desde el tablón:** lo que muestra, con los tres niveles desplegados, para
    el tipo y el periodo elegidos.
  - **Desde la lista de movimientos:** antes de exportar se elige el periodo.
    Por defecto empieza en la **fecha más antigua de los movimientos** de la
    persona y termina hoy. No se usa la fecha del primer movimiento creado,
    porque dejaría fuera los apuntados después con una fecha anterior.
  - **La exportación de la lista respeta la búsqueda y los filtros activos**, y
    la ventana dice cuáles se aplican. El periodo de la exportación sustituye al
    filtro de fechas de la lista.
  - **El fichero lo genera la API**, porque la lista se carga por bloques y el
    navegador no tiene todos los movimientos. Solo contiene datos de la persona
    del token (Principio I).
  - **Columnas de la lista** (CA-V6-08): Fecha, Tipo, Descripción, Grupo,
    Categoría, Subcategoría, Importe y Moneda.
  - **Signo en la lista** (CA-V6-10): los gastos van en negativo, así la suma de
    la columna da el balance. En el tablón van en positivo, porque solo hay un
    tipo.
  - **Columnas del tablón** (CA-V6-09): Grupo, Categoría, Subcategoría, Importe
    y Porcentaje. **Sin filas de subtotal**, para que sumar la columna no cuente
    los importes varias veces. A cambio, el total de cada grupo no sale escrito.
  - **Si no hay movimientos que exportar**, se avisa y no se descarga nada. **No
    hay máximo de filas:** se esperan como mucho unos miles de movimientos por
    persona (S-03) (CA-V6-11).
- **DP-123 · Los importes van como números en el Excel, con una excepción al
  Principio III** (2026-12-04). Así se pueden sumar en la hoja.
  - **El conflicto:** el Principio III prohíbe la coma flotante en cualquier
    punto del sistema, y la celda numérica de un Excel lo es.
  - **Se va directamente a la excepción**, por decisión de la responsable, sin
    condicionar la biblioteca a que la evite. **Solo afecta a los ficheros
    Excel.** La base de datos, la API, el contrato y la interfaz siguen igual.
  - **Queda en la constitución**, no solo en `plan.md`. Texto aprobado, que se
    añade a la regla del Principio III:

    > **Única excepción: los ficheros Excel que exporta la aplicación.** Al
    > escribir la celda de un importe, este puede convertirse a número, para que
    > la persona pueda operar con él en su hoja. La conversión es el último
    > paso: los importes, los totales y los porcentajes llegan ya calculados con
    > aritmética decimal exacta, y el número convertido no se usa para ningún
    > cálculo, respuesta de la API ni pantalla.

    Y a su verificación:

    > Un test lee el fichero Excel generado y comprueba que cada importe
    > coincide al céntimo con el de la base de datos.

  - La biblioteca es una **dependencia nueva**, que se propone y se confirma en
    `research.md`. Candidata inicial: `write-excel-file`.

### 2.4 Bases de datos y preparación del despliegue

- **DP-124 · Migrar y sembrar con una imagen aparte** (EM-024).
  - Una imagen o etapa de migración lleva la CLI de Prisma y la siembra
    (`research.md` D-53). La imagen de la API no cambia y sigue sin ese utillaje.
  - Sirve en casi cualquier alojamiento, así que no hay que esperar a elegirlo.
  - El procedimiento queda escrito: `prisma migrate deploy` con la conexión
    directa, siembra idempotente y arranque de la API.
  - **Criterio:** siguiendo solo lo escrito, una base vacía queda migrada y
    sembrada, y la API responde sin errores a las rutas de catálogo.
- **DP-125 · Las dos bases de Neon quedan listas en la V6** (2026-12-04). La
  responsable amplía a producción lo que el inventario preveía solo para
  desarrollo. Así, en la V7 la base ya está preparada y solo hay que conectarla.
  - **Primero desarrollo, después producción**, con la misma imagen y el mismo
    procedimiento (DP-124). Desarrollo es el ensayo: producción no se toca hasta
    que desarrollo esté comprobado.
  - **Al final de la V6**, con todas sus migraciones cerradas.
  - **Antes de vaciar una base se mira qué contiene** y se informa a la
    responsable. **Cada reset necesita su confirmación expresa**, una para
    desarrollo y otra para producción: borra todos los datos y no se puede
    deshacer.
  - **Producción queda solo con los catálogos:** sin usuarios de prueba ni
    movimientos. Se comprueba con el estado de las migraciones, los catálogos y
    las rutas de lectura; el registro y los movimientos se prueban en
    desarrollo.
  - Si después aparece una migración nueva, se aplica con
    `prisma migrate deploy`, sin reset.
- **DP-126 · Qué base se usa para cada cosa.**

  | Uso | Base |
  |---|---|
  | Desarrollo diario y pruebas automáticas | PostgreSQL local, en Docker |
  | Ensayo de la migración y validación final de la V6, con la aplicación en local | Neon, desarrollo |
  | Base preparada para la V7, sin uso hasta publicar | Neon, producción |

  - **Las pruebas automáticas nunca se lanzan contra Neon.** Usan la misma
    conexión que la aplicación, crean y borran usuarios, y una de ellas crea y
    elimina una base entera.
  - **El `.env` local no apunta a producción**, tampoco en la V7. La cadena de
    producción la usan la migración y, al publicar, la API desplegada.
  - En la V7 el cambio de base es solo la conexión, pero el entorno necesita
    además su propia clave de sesión, su origen y el resto de variables.
- **DP-127 · Principio de conservación de datos** (CA-V6-14). Se añade a la
  constitución como **Principio X**. Texto aprobado:

  > Ninguna migración destruye, reasigna ni altera datos de las personas usuarias
  > sin una decisión expresa y documentada. Antes de migrar una base con datos
  > reales existe una copia desde la que se puede restaurar.

  - **Aplicado el 2026-12-04:** `specs/constitution.md` pasa a la versión 1.4.0,
    que incluye también la excepción de DP-123.
  - Los reset de DP-125 son anteriores a la primera persona usuaria real y
    tienen confirmación expresa, así que no lo incumplen.
- **DP-128 · Un solo servicio `db`.** La definición común va en un fichero base
  **sin puerto publicado**, que usan las dos composiciones. Solo la de
  desarrollo publica el puerto. Heredar directamente de `docker-compose.yml`
  arrastraría el puerto, que la composición completa evita a propósito.

### 2.5 Deuda técnica del código

- **DP-129 · Flechas en los grupos de opciones.** Los grupos con
  `role="radio"` usan `app-chip`, que ya responde a las flechas. Son el tipo y
  la periodicidad del recurrente, y la periodicidad de «Repetir» en el alta de
  un movimiento. El tipo del movimiento no entra: son botones con
  `aria-pressed`, que no prometen flechas.
- **DP-130 · Sin `number` en el resumen.** `resumen.repository.ts` deja de
  admitir `number` en los importes y comparte una sola función
  `formatearImporte` con `analisis.repository.ts`.

---

## 3. Requisitos y documentos afectados

| Elemento | Qué cambia | Decisión |
|---|---|---|
| `specs/constitution.md` | Versión 1.4.0: principio nuevo de conservación de datos, y excepción del Principio III limitada a los ficheros Excel | DP-123, DP-127 |
| `spec.md` de la V6 | RF-189 y RN-026 se modifican; requisitos nuevos del tablón, el periodo y la exportación | DP-120 a DP-123 |
| `DESIGN.md` | Botón de filtro y periodo, tablón, ventanas de exportación y sus textos | DP-120 a DP-122 |
| `contracts/openapi.yaml` | Desglose por tres niveles, las dos exportaciones y la fecha más antigua | DP-120, DP-122 |
| `data-model.md` | No se prevén tablas ni columnas nuevas; se confirma al redactar `research.md` | — |
| `research.md` de la V6 | Biblioteca de Excel, consulta del desglose, imagen de migración, revisión de D-11 y D-46 | DP-119, DP-120, DP-123, DP-124 |
| `docker-compose.yml`, `docker-compose.completo.yml` | Servicio `db` común | DP-128 |
| `AGENTS.md`, `README.md`, `REVIEW.md` | Versión activa, despliegue en la V7, uso de Neon y excepción de Excel en las líneas rojas de los importes | DP-117, DP-123, DP-125, DP-126 |
| `pendientes-futuras-versiones.md` | Alcance de la V6 y paso del despliegue a la V7; salen los puntos al cerrar la V6 | DP-117 |

---

## 4. Cuestiones abiertas

Pendientes de decidir con la responsable. Las técnicas quedan para
`research.md`, con el código delante.

### 4.1 Generales

| Ref. | Cuestión | Estado |
|---|---|---|
| CA-V6-01 | Forma de los documentos: `spec.md`, `research.md` y `plan.md` de solo cambios (DP-70). Falta decidir el contrato, que cambia, y `data-model.md`, que en principio no | **Resuelta:** solo cambios, con el contrato completo (DP-131) |

### 4.2 Tablón de detalle (I-1)

| Ref. | Cuestión | Estado |
|---|---|---|
| CA-V6-02 | Cómo se abre al entrar: todo plegado, o los grupos con sus categorías | **Resuelta:** todo plegado (DP-120) |
| CA-V6-03 | Si dentro del tablón se puede cambiar de gastos a ingresos y de periodo, o solo se ve lo elegido en el gráfico | **Resuelta:** no se cambian; muestra lo elegido en el gráfico (DP-120) |
| CA-V6-04 | Si la línea «Sin categoría» aparece cuando todo el grupo está apuntado en el nivel superior y no hay nada que desglosar | **Resuelta:** solo si también hay movimientos en un nivel inferior (DP-120) |

### 4.3 Periodo personalizable (I-2)

| Ref. | Cuestión | Estado |
|---|---|---|
| CA-V6-05 | Al cambiar de temporalidad, si se vuelve al periodo por defecto o se intenta conservar el elegido | **Resuelta:** vuelve al periodo por defecto (DP-121) |
| CA-V6-06 | Si el periodo elegido se recuerda al salir y volver a entrar | **Resuelta:** no se recuerda (DP-121) |
| CA-V6-07 | Hasta dónde se puede retroceder: sin límite o hasta el primer movimiento | **Resuelta:** hasta el movimiento más antiguo (DP-121) |

### 4.4 Exportación a Excel (I-3)

| Ref. | Cuestión | Estado |
|---|---|---|
| CA-V6-08 | Columnas del Excel de la lista | **Resuelta:** ocho columnas (DP-122) |
| CA-V6-09 | Columnas del Excel del tablón: una por nivel o una sola con sangría | **Resuelta:** una por nivel, sin filas de subtotal (DP-122) |
| CA-V6-10 | Si los gastos van en negativo o en positivo con una columna de tipo | **Resuelta:** gastos en negativo en la lista; en positivo en el tablón (DP-122) |
| CA-V6-11 | Qué pasa si no hay movimientos en el periodo, y si hay un máximo de filas | **Resuelta:** se avisa y no se descarga; sin máximo (DP-122) |
| CA-V6-12 | Biblioteca de Excel (DP-123) | Para `research.md` |

### 4.5 Bases de datos (I-4 a I-6)

| Ref. | Cuestión | Estado |
|---|---|---|
| CA-V6-13 | Qué contienen hoy las dos bases de Neon. No se han consultado | Para la fase que prepara las bases (DP-125) |
| CA-V6-14 | Texto del principio de conservación de datos, y si exige una copia de seguridad antes de migrar producción | **Resuelta:** Principio X, con copia previa (DP-127) |

---

## 5. Siguiente paso

Cerrar las cuestiones del apartado 4 y volcar las decisiones en este orden:

```
constitution.md (revisar)  →  spec.md  →  DESIGN.md  →  data-model.md
  →  contracts/  →  research.md  →  plan.md  →  tasks.md  →  AGENTS.md y REVIEW.md
```

Después, los anexos PROMPTS y la preparación del flujo
(`flujo-desarrollo/README.md` §12.1).
