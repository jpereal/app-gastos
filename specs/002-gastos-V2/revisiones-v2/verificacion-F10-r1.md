---
tipo: verificacion
objetivo: F10
rango: 2b2746f
veredicto: APROBADO
bloqueantes: 0
antes_siguiente_fase: 0
menores: 0
---

# Revisión F10 · 2b2746f

## Resumen
He verificado la corrección del único hallazgo que había que arreglar antes de la siguiente fase en la revisión F10 (H-01, T147). Está en el commit `2b2746f`, que solo toca `apps/api/test/paginacion.spec.ts`. El hallazgo queda corregido. `pnpm lint` pasa, `api test` pasa (375/375, con la prueba de paginación incluida) y `web test` también (332/332). Los menores H-02 a H-05 no se corrigen en este ciclo y no cuentan como pendientes.

## Estado de los hallazgos anteriores
| Hallazgo | Gravedad | Estado | Commit |
|---|---|---|---|
| H-01 · La prueba de paginación no combina empates totales con mutaciones, y su «duplicado» no es un duplicado | Corregir antes de la siguiente fase | Corregido | `2b2746f` |
| H-02 · Claves del cursor por duplicado | Menor | No se trata en este ciclo | — |
| H-03 · El fallo del bloque siguiente oculta la lista | Menor | No se trata en este ciclo | — |
| H-04 · T148 cambia el resumen y redeclara `obtenerFechaHoy` | Menor | No se trata en este ciclo | — |
| H-05 · Restos de la paginación por botón y por desplazamiento | Menor | No se trata en este ciclo | — |

Detalle de H-01 en `apps/api/test/paginacion.spec.ts:160-296`:
- **Un solo escenario que combina empates y mutaciones.** Las mutaciones caen ahora sobre 50 movimientos con la misma fecha (`2026-10-20`) y el mismo `created_at` (`:164-191`). El cursor del bloque 1 es el elemento 20, que está dentro del grupo empatado (`:202-205`).
- **Mutaciones entre bloques:**
  - un alta con `created_at = NOW()` (`:209-226`);
  - un duplicado con la fecha del grupo y `created_at = NOW()`, que es la forma real de D-25 (`:229-246`);
  - la baja de la fila que hace de cursor (`:249-251`);
  - la baja de otra fila del grupo que ya se había mostrado (`:254-256`).
- **Recorrido completo.** Recorre hasta `siguienteCursor = null` (`:262-271`). Comprueba que nada se repite (`:275-279`) y que los 48 preexistentes que no se borraron aparecen todos (`:282-289`). Juntas, las dos comprobaciones equivalen a «exactamente una vez».
- **Detecta los fallos propios del keyset.** Si el desempate por `cod_publico` faltara en la tupla, la prueba fallaría por omisión. Si la comparación fuera no estricta, fallaría por repetición. Si no se tolerara la baja de la fila del cursor, también se notaría.
- **Una inexactitud sin efecto.** El comentario de `:208` dice «fecha de hoy», pero el alta usa una fecha fija, `2026-10-28`. No cambia lo que se prueba, porque un alta admite cualquier fecha y su `created_at` sí es el actual. No lo cuento como hallazgo.

## Hallazgos
Sin hallazgos.

## Comprobaciones de la constitución
La corrección solo cambia un fichero de prueba, así que las comprobaciones se aplican sobre ese código.
- **I · Aislamiento:** cumple. Las bajas de la prueba filtran por `cod_publico` e `id_user`, y las peticiones usan la sesión del usuario de prueba.
- **II · Secretos:** cumple. No añade credenciales ni cadenas de conexión: la contraseña es la de prueba, que ya existía, y el `.env` se lee de la raíz.
- **III · Importes:** cumple. Los importes van como literales SQL (`10.00`, `25.00`) y no se convierten a `number` ni se opera con ellos.
- **IV · Errores:** cumple. La prueba de cursores mal formados (`:298-311`) no cambia y sigue pasando con `400 VALIDACION`.
- **V · Contrato compartido:** cumple. Usa `ListaMovimientos` y `Movimiento` de `@gastos/shared` y no declara tipos nuevos.
- **VI · Mobile-first:** no aplica. El cambio no toca el frontend.
- **VII · Migraciones:** cumple. El commit no toca `prisma/`.
- **VIII · Especificación primero:** cumple. El escenario es el que piden el criterio de T147 y `plan.md` §10, conjunto 5, sin nada añadido.

## Criterios de terminación
| Tarea | ¿Se cumple? | Nota |
|---|---|---|
| T145 | Sí | Sin cambios desde F10. H-02 sigue como menor |
| T146 | Sí | Sin cambios desde F10 |
| T147 | Sí | Combina en un mismo escenario los empates de fecha y `created_at` con un alta, un duplicado con la forma real y dos bajas (la fila del cursor y otra ya mostrada). Los preexistentes no borrados aparecen exactamente una vez. Pasa en `api test` |
| T148 | Sí | Sin cambios desde F10. H-03 y H-04 siguen como menores |
| T149 | Sí | Sin cambios desde F10. H-05 sigue como menor |
| T150 | Sí | Sin cambios desde F10 |
| T151 | Sí | Sin cambios desde F10 |

**Forma del commit:** `2b2746f` es un commit propio, solo de la corrección. Lleva el identificador de la tarea afectada (T147) y la nota «(revisión F10)», como pide `AGENTS.md`.

## Lo que no he podido comprobar
Lo he comprobado todo. Siguen en pie, sin cambios, las dos observaciones del informe F10, porque esta pasada no las toca:
- el plan de la consulta cuando se fuerza un plan genérico;
- la carga continua en un navegador real.
