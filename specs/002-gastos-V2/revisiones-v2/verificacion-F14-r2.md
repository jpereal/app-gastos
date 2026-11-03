---
tipo: verificacion
objetivo: F14
rango: a35d3fc-2936f71
veredicto: APROBADO
bloqueantes: 0
antes_siguiente_fase: 0
menores: 0
---

# Revisión F14 · a35d3fc-2936f71

## Resumen
He revisado el único commit de corrección posterior a la verificación F14-r1: `2936f71`. Corrige H-01 por la segunda salida que proponía aquel informe. La decisión acepta CE-001 con reserva y la deja escrita en tres sitios:

- bajo T188, en `tasks.md`;
- en `plan.md` §12;
- en `pendientes-futuras-versiones.md` §2, para antes de la primera versión publicada.

El commit solo toca documentación. Lint y las dos suites siguen pasando.

## Estado de los hallazgos anteriores
| Hallazgo | Gravedad | Estado | Commit |
|---|---|---|---|
| H-01 · CE-001 sin la observación de una persona | Corregir antes de la siguiente fase | Corregido | `2936f71` |

H-08 es menor y va al registro de menores, así que no lo cuento en este ciclo. La corrección no lo empeora: `2936f71` no toca código ni pruebas.

Detalle de H-01:

- **`tasks.md:445-451`:** añade una «Decisión de la responsable (2026-11-02, revisión F14 H-01)».
  - Acepta CE-001 en la V2 con reserva, solo con la medición técnica de 1.002 ms.
  - Se apoya en S-06. He comprobado que existe en `spec.md:606`: «La V2 no se publica; se utiliza en entornos de prueba con usuarios conocidos».
  - Da por cerrado el criterio de T188.
- **`plan.md` §12:** la conclusión limitada sustituye «tampoco se da por validada la observación humana de CE-001» por la aceptación con reserva y la remisión al pendiente.
  - Sigue sin dar por cumplido el extremo «sin excepciones pendientes» de T191 mientras queden menores. Es coherente con el ciclo de menores.
- **`pendientes-futuras-versiones.md` §2:** añade una fila «Observación humana de CE-001».
  - Lleva motivo, momento («antes de la primera versión publicada») y referencias a T188 y a `verificacion-F14-r1.md` H-01.
  - Actualiza la fecha de la cabecera.
- **Lo que se conserva:** la constancia anterior (`tasks.md:441-443`, «parcialmente comprobado… no se marca la casilla») sigue en su sitio. La decisión va justo después. No lo considero contradictorio: el registro cronológico se mantiene y lo último que queda escrito es la decisión.

## Hallazgos
Sin hallazgos.

## Comprobaciones de la constitución
Revisé las ocho sobre lo que ha cambiado. `git diff a35d3fc 2936f71 --stat` solo muestra tres ficheros de `specs/` y ninguno de `apps/`, `packages/` ni `prisma/`.

- **I · Aislamiento:** cumple. No se toca código.
- **II · Secretos:** cumple. El diff no añade claves, cadenas de conexión ni `.env`.
- **III · Importes:** cumple. No se toca código.
- **IV · Errores sin filtración:** cumple. No se toca código.
- **V · Contrato compartido:** cumple. No se toca `packages/shared`.
- **VI · Mobile-first:** cumple. No se toca el frontend.
- **VII · Migraciones:** cumple. No se toca `prisma/`.
- **VIII · Especificación primero:** cumple.
  - No hay alcance nuevo.
  - La reserva de CE-001 queda escrita en la especificación del plan y en el inventario de pendientes, en lugar de darse por validada en silencio.

## Criterios de terminación
| Tarea | ¿Se cumple? | Nota |
|---|---|---|
| T185 | Sí | Sin cambios desde F14-r1 |
| T188 | Sí, con reserva | CE-002, CE-006 y CE-009 están medidos. CE-001 se acepta con reserva por decisión escrita (`tasks.md:445-451`), con la observación humana registrada como pendiente para antes de publicar |
| T189 | Sí | Sin cambios desde F14-r1 |
| T190 | Sí | Sin cambios desde F14-r1 |
| T191 | Parcial | Las evidencias son correctas y las reservas están declaradas. El extremo «sin excepciones pendientes» depende del ciclo de menores (M-06, M-08, M-10, M-33), que no se cuenta en esta verificación |

## Lo que no he podido comprobar
- **Autoría de la decisión:** el commit lo firma `jpereal` con coautoría de un agente. No puedo comprobar desde el repositorio que la decisión de aceptar CE-001 con reserva la tomara la responsable de la especificación y no la propusiera el constructor. Si no fue así, H-01 vuelve a quedar abierto.
- **Comandos ejecutados:**
  - `pnpm lint` pasa.
  - `pnpm --filter api test` pasa: 51 ficheros y 546 pruebas.
  - `pnpm --filter web test` pasa: 35 ficheros y 416 pruebas.
- **Typecheck:** no he repetido ninguno de los dos, porque no ha cambiado código desde F14-r1. Allí el de web pasaba y el de la API solo fallaba en M-25 y M-27.
