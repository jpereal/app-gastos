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
> Las decisiones continúan la numeración de la V4 (DP-93 en adelante). Las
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
| H-1 | Informes gráficos: los dos gráficos de «Análisis de movimientos» (V4: RF-189, DP-83, `DESIGN.md` §8.6 y §16) | §1 | DP-93 |
| H-2 | Minigráficos del módulo de indicadores (V4: DP-84) | §1 | DP-93 |
| H-3 | Cinco grupos con más gasto del año: la lógica real, que sustituye al ranking estático (V4: DP-85, RN-025) | §1 | DP-93 |
| H-4 | Gastos e ingresos recurrentes | §1 | DP-93 |
| H-5 | Limpieza periódica de `refresh_token` (EM-022) | §2 | DP-93 |
| H-6 | Búsqueda de marcas del logotipo y del nombre «Punto Claro» (V4: DP-76) | §2 | DP-93 |

### 1.2 Pasa a la V6

Todo lo ligado a la primera versión publicada (DP-94). Sigue en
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

- **DP-93 · Alcance de la V5.** El de la tabla 1.1. Lo demás sigue fuera de
  alcance y está en `pendientes-futuras-versiones.md`.
- **DP-94 · La V5 no se despliega; el despliegue pasa a la V6.** Como la V2, la
  V3 y la V4, se desarrolla y se comprueba en local. La V6 será la primera
  versión publicada y llevará los puntos de la tabla 1.2.
- **DP-95 · Numeración.** Continúa la de la V4: decisiones desde DP-93,
  requisitos desde RF-200, reglas desde RN-026, decisiones técnicas desde D-44,
  tareas desde T270 y fases desde la 27.

---

## 3. Requisitos y documentos afectados

Se completa a medida que se tomen las decisiones del apartado 4.

| Elemento | Qué cambia | Decisión |
|---|---|---|
| `DESIGN.md` §8.6, §16 | Los huecos de «Análisis» y los minigráficos pasan a tener aspecto definido | H-1, H-2 |
| RN-025 de la V4 (ranking estático) | Se sustituye por el ranking real | H-3 |
| `contracts/openapi.yaml` | Endpoints nuevos: al menos el ranking, la serie por días y los recurrentes | H-1 a H-4 |
| `data-model.md` | Tabla o tablas de los recurrentes; §5.4 (limpieza de `refresh_token`) pasa de futuro a presente | H-4, H-5 |
| `pendientes-futuras-versiones.md` | Cambio de alcance; salen los seis puntos al cerrar la V5 | DP-93, DP-94 |

---

## 4. Cuestiones abiertas

Pendientes de decidir con la responsable. Las técnicas quedan para
`research.md`, con el código delante.

### 4.1 Generales

| Ref. | Cuestión | Estado |
|---|---|---|
| CA-V5-01 | Documentos de la V5: `spec.md`, `research.md` y `plan.md` de solo cambios (DP-70, DP-75). `data-model.md` y `contracts/openapi.yaml` no tienen versión desde la V2: ¿se hace versión V5 completa, de solo cambios, o se editan los de la V2? | Abierta |
| CA-V5-02 | Orden: la búsqueda de marcas (H-6) puede obligar a cambiar nombre o logotipo, así que conviene hacerla antes de todo lo demás | Abierta |

### 4.2 Informes gráficos (H-1)

| Ref. | Cuestión | Estado |
|---|---|---|
| CA-V5-03 | Qué dos gráficos ocupan los huecos de «Análisis»: qué miden, de qué periodo y con qué agrupación | Abierta |
| CA-V5-04 | Interacción: solo lectura o con selección de periodo, detalle al pasar o tocar, filtros compartidos con la lista | Abierta |
| CA-V5-05 | Cómo se dibujan: SVG propio o una biblioteca de gráficos (sería una dependencia nueva, a proponer y confirmar) | Abierta |
| CA-V5-06 | Accesibilidad: alternativa textual o tabla de datos para lector de pantalla | Abierta |

### 4.3 Minigráficos (H-2)

Lo ya decidido en la exploración de la V4 está en el inventario, §1.

| Ref. | Cuestión | Estado |
|---|---|---|
| CA-V5-07 | Mes día a día o acumulado: con el importe diario, la nómina deja plana la línea de gastos | Abierta |
| CA-V5-08 | Endpoint de la serie del mes por días (el del año ya existe: `agrupar=mes`) | Abierta |

### 4.4 Cinco grupos con más gasto (H-3)

| Ref. | Cuestión | Estado |
|---|---|---|
| CA-V5-09 | Si cuentan los grupos propios de la persona y los desactivados | Abierta |
| CA-V5-10 | Qué se muestra con menos de cinco grupos con gasto, o sin gastos en el año | Abierta |
| CA-V5-11 | Si sigue siendo solo de escritorio (V4: excepción expresa a DP-81) | Abierta |

### 4.5 Recurrentes (H-4)

| Ref. | Cuestión | Estado |
|---|---|---|
| CA-V5-12 | Periodicidades admitidas (mensual, semanal, anual…), fecha de inicio y de fin | Abierta |
| CA-V5-13 | Cuándo se generan las ocurrencias y si se generan con carácter retroactivo | Abierta |
| CA-V5-14 | Qué pasa con las ocurrencias ya generadas al editar o borrar la plantilla | Abierta |
| CA-V5-15 | Dónde se crean y gestionan en la interfaz, y cómo se distingue en la lista un movimiento generado | Abierta |
| CA-V5-16 | Mecanismo del proceso programado (dependencia nueva, a proponer y confirmar) y si se diseña ya para varias réplicas aunque no se pruebe hasta la V6 | Abierta |

### 4.6 Limpieza de `refresh_token` (H-5)

| Ref. | Cuestión | Estado |
|---|---|---|
| CA-V5-17 | Qué se borra (caducados, usados, revocados), con qué margen y con qué frecuencia. Usa el mismo proceso programado que CA-V5-16 | Abierta |

### 4.7 Búsqueda de marcas (H-6)

| Ref. | Cuestión | Estado |
|---|---|---|
| CA-V5-18 | Alcance: OEPM, EUIPO, búsqueda de imagen inversa y dominio; si basta una búsqueda propia o hace falta una profesional | Abierta |
| CA-V5-19 | Qué se hace si aparece un conflicto (cambiar nombre, logotipo o ambos) | Abierta |

---

## 5. Siguiente paso

Cerrar las cuestiones del apartado 4 y volcar las decisiones en este orden:

```
constitution.md (revisar)  →  spec.md  →  DESIGN.md  →  data-model.md
  →  contracts/  →  research.md  →  plan.md  →  tasks.md  →  AGENTS.md y REVIEW.md
```

Después, los anexos PROMPTS y la preparación del flujo
(`flujo-desarrollo/README.md` §12.1).
