---
tipo: verificacion
objetivo: F8
rango: cfde8ca-44e440b
veredicto: APROBADO
bloqueantes: 0
antes_siguiente_fase: 0
menores: 1
---

# Revisión F8 · cfde8ca-44e440b

## Resumen
He revisado los tres commits de corrección de la revisión F8: `cfde8ca`, `d6f6aaa` y `44e440b`. Los tres hallazgos «Corregir antes de la siguiente fase» (H-01, H-02 y H-03) quedan resueltos. H-01 se resuelve como excepción aceptada y documentada, sin reescribir la historia, que es una de las dos salidas que proponía el informe. Queda un resto menor de H-03 en el repositorio. **No he podido ejecutar `pnpm lint` ni las pruebas de `api` y `web`, porque los comandos se han denegado.** El veredicto se basa en una revisión estática y hay que lanzarlos antes de dar la fase por cerrada.

## Estado de los hallazgos anteriores
| Hallazgo | Estado | Commit | Nota |
|---|---|---|---|
| H-01 · El renombrado no conserva el historial de cinco ficheros | Corregido (excepción aceptada) | `cfde8ca` | No se reescribe la historia. `tasks.md` anota la excepción en T123 y T125, con la forma de recuperar el historial (`git log --follow -M20%`) y los commits y ficheros afectados. `AGENTS.md` añade la línea roja «Renombrar y reescribir un fichero en el mismo commit», con su explicación en «Errores típicos», para que no se repita. Es lo que pedía la propuesta para el caso de no reescribir |
| H-02 · El resumen inventa `ingresos`, `gastos` y `balance` fuera del SQL | Corregido | `44e440b` | `resumen.repository.ts` ya no fabrica campos. Las tres consultas filtran `m.tipo_movimiento = 'gasto'` en SQL (literal, sin valor del cliente) y devuelven la forma de la V1 (`periodo`, `total`). Así, un ingreso ya no se suma como gasto. El frontend consume solo `p.total`. `PeriodoResumen` marca `total` como provisional hasta T133. Sigue la suma de periodos en el frontend con `sumarCadenasImporte` (`movimientos.store.ts:196-199`), que es el comportamiento de la V1. Su retirada corresponde a T138, aunque el criterio de T138 no lo dice expresamente, como recomendaba la propuesta |
| H-03 · T127 adelanta la edición con cambio de tipo (T175) | Corregido | `d6f6aaa` | `ActualizarMovimientoDto` ya no acepta `tipoMovimiento`. El servicio valida la categoría solo si cambia y contra el tipo actual del movimiento (`movimientos.service.ts:316-320`). Con eso desaparece también la revalidación indebida con el mismo tipo. La prueba se ha adaptado. Queda una rama sin uso en el repositorio: ver H-09 |

## Hallazgos

### H-09 · Menor · El repositorio conserva la escritura de `tipoMovimiento` en la edición
- **Tarea:** T127
- **Dónde:** `apps/api/src/movimientos/movimientos.repository.ts:118-120`
- **Qué falla:**
  - `actualizar` sigue copiando `cambios.tipoMovimiento` a `data`.
  - Esa rama ya no se alcanza, porque el servicio dejó de rellenar ese campo en `d6f6aaa`.
  - Es un resto del cambio de tipo que H-03 pedía retirar hasta T175.
- **Por qué importa:** Principio VIII («no añadas abstracciones por si acaso»). Además, deja a medias la retirada de la funcionalidad adelantada: se ha quitado de la entrada, pero no de la capa de datos.
- **Propuesta de solución:** retirar esa rama del repositorio y que la añada T175, cuando el cambio de tipo se implemente.

## Comprobaciones de la constitución
Sobre el código cambiado:
- **Aislamiento por usuario (I):** cumple. Las consultas del resumen siguen filtrando por `id_user` del token. La edición sigue buscando por `codPublico` e `idUser`, y la validación de categoría recibe `idUser`.
- **Exactitud de los importes (III):** cumple en lo corregido. El total sale de `SUM` en SQL y como cadena (`Decimal.toFixed(2)`), y ya no hay balance fabricado en TypeScript. La suma de periodos en el frontend es de la V1 y queda pendiente de T138 (ver H-02).
- **Secretos fuera del repositorio (II):** cumple. Los commits no tocan configuración ni secretos.
- **Errores sin filtración (IV):** cumple. No cambia ningún error. `CATEGORIA_NO_VALIDA` sigue sin distinguir inexistente de ajena.
- **Contrato compartido (V):** cumple, con la salvedad de H-08, ya registrado. `PeriodoResumen` declara `ingresos`, `gastos` y `balance` como opcionales, cuando en el contrato son obligatorios. Está anotado como provisional hasta T133, que es lo que proponía H-08. `MovimientoActualizacion` mantiene `tipoMovimiento?`, como el contrato de la V2.
- **Mobile-first (VI):** cumple. No cambia ninguna plantilla ni estilo.
- **Migraciones versionadas (VII):** cumple. Ninguna corrección toca `prisma/`.
- **La especificación precede al código (VIII):** cumple, salvo el resto de H-09. Las correcciones reducen alcance y no añaden ninguno.

Formato de los commits: cada corrección va en un commit propio, con el identificador de la tarea afectada y la nota «(revisión F8)»: `cfde8ca` T125, `d6f6aaa` T127 y `44e440b` T125. Cumple `AGENTS.md`.

## Criterios de terminación
| Tarea | ¿Se cumple? | Nota |
|---|---|---|
| T123 | Sí, con excepción | Historial de `movimiento.ts` aceptado como excepción en `tasks.md`. H-08 sigue en el registro de menores |
| T125 | Sí, con excepción | H-01 aceptado y anotado. H-02 corregido. H-05 sigue en el registro de menores |
| T127 | Sí | Alta y lectura con tipo; la edición ya no cambia el tipo. H-09 menor |
| Resto (T110–T122, T124, T126, T128–T132) | Sin cambios | No los tocan las correcciones; vale lo dicho en el informe anterior |

## Lo que no he podido comprobar
- **`pnpm lint`.** El comando se ha denegado.
- **`pnpm --filter api test` y `pnpm --filter web test`.** Los dos se han denegado. No he comprobado que pasen las pruebas cambiadas (`movimientos.service.spec.ts`, `resumen.repository.spec.ts`, `movimientos.store.spec.ts` y `aislamiento.spec.ts`) ni el resto. Hay que lanzarlos antes de cerrar la fase.
- **Que la excepción de H-01 la decidiera la responsable.** El commit lo firma `jpereal`, pero no hay más rastro de esa decisión.
- **El comportamiento real del resumen contra la base.** La consulta no la he ejecutado; solo he leído el SQL.
