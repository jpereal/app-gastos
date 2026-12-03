# Ajustes tras la V5

Cambios de interfaz que salen de las pruebas de la persona responsable sobre la
V5 ya construida (después de la sesión 8). Continúan la numeración de
`specs/004-gastos-V4/ajustes-V4.md` y siguen su forma de trabajo: primero
cambian los documentos y después el código, con sus pruebas, en un commit que
lleva su identificador (`AJ-NN: …`).

**Cada ajuste de esta tabla tiene el valor de una tarea de `tasks.md`** a
efectos de la regla número uno de `AGENTS.md`.

No pasan por el ciclo del revisor uno a uno: se comprueban con la
autocomprobación y en navegador real a 360, 1024 y 1280 px.

| Id | Fecha | Pantalla | Ajuste | Documentos | Estado |
|---|---|---|---|---|---|
| AJ-17 | 2026-12-03 | Pantalla principal, «Análisis de movimientos» | Sin ningún movimiento, el desplegable de gráfico y los chips de temporalidad se ven deshabilitados y un mensaje como el de la lista ocupa el lugar del gráfico, en móvil y en escritorio. Antes salía un balance con todo a cero | `spec.md` 5.2.1 (RF-041), DP-114, `plan.md` §4.2, `DESIGN.md` §8.6, §8.11, §8.18 y §11.3 | Hecho |
| AJ-18 | 2026-12-03 | Diálogos de confirmación | Desde 640 px, los dos botones llenan el ancho del diálogo. Antes quedaban pegados a la izquierda. Afecta a eliminar un movimiento o un recurrente y a descartar cambios | `DESIGN.md` §8.10 | Hecho |
| AJ-19 | 2026-12-03 | Indicadores en escritorio | Se retira el minigráfico del año con todo lo que solo usaba él, en la web, la API y los tipos compartidos. «Grupos con más gasto» pasa a empezar donde empieza «Análisis», con más sitio para ingresos y gastos y el balance centrado en su espacio | `spec.md` 5.3.0 (RF-206, RF-033, RF-134), DP-115, `openapi.yaml` 5.1.0, D-44, D-46, `plan.md`, `DESIGN.md` §8.2 y §8.22 | Hecho |
| AJ-20 | 2026-12-03 | «Análisis de movimientos» | Más espacio entre los selectores, la leyenda o los chips de tipo, y el gráfico: 16 y 20 px. Antes, 12 y 8 px en el balance, y 12 y 12 px en el reparto | `DESIGN.md` §8.6 | Hecho |
| AJ-21 | 2026-12-03 | «Balance de movimientos» | El eje vertical ya no repite valores con importes muy pequeños o todos a cero, y los miles llevan siempre punto | `DESIGN.md` §8.6 | Hecho |
| AJ-22 | 2026-12-03 | «Balance de movimientos» | Las barras de ingresos y gastos de un mismo periodo van pegadas; solo hay espacio entre periodos. Antes se separaban el doble de su ancho, porque la biblioteca no admite píxeles en esa opción | `DESIGN.md` §8.6, D-44 | Hecho |
| AJ-23 | 2026-12-03 | «Balance de movimientos» | En Trimestral, el año va debajo del trimestre, solo en el primero de la ventana y en cada T1; antes iba en los seis, en la misma línea, y en móvil los textos se tocaban | `DESIGN.md` §8.6 | Hecho |
| AJ-24 | 2026-12-03 | «Análisis por grupo» | El círculo es más grande en móvil y en escritorio: 220, 176, 232 y 280 px según el ancho. Antes medía 170, 136 y 204 px, un 15 % menos de lo que pedía el diseño. En escritorio, la leyenda deja de mostrar el importe y va centrada con el gráfico | `spec.md` 5.4.0 (RF-203), DP-116, D-44, `DESIGN.md` §8.6 | Hecho |
| AJ-25 | 2026-12-03 | «Análisis de movimientos» en móvil | Más espacio entre el desplegable, los chips de temporalidad, los de tipo y el gráfico, para que se distingan como controles diferentes: 20, 24 y 24 px. Antes, 12, 16 y 20 px | `DESIGN.md` §8.6 | Hecho |
