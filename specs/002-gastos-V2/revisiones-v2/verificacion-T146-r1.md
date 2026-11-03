---
tipo: verificacion
objetivo: T146
rango: 9373224-d26ad1d
veredicto: CORREGIR
bloqueantes: 0
antes_siguiente_fase: 1
menores: 1
---

# Revisión T146 · 9373224-d26ad1d

## Resumen
He revisado los dos commits de corrección del informe `control-T146.md`: `9373224` (H-01) y `d26ad1d` (H-02). Los dos hallazgos quedan corregidos en lo que describían. La fecha imposible del cursor ya responde `400`, y `ListaMovimientos` ya no declara `total`, `limite` ni `desplazamiento`. `pnpm lint` pasa, las pruebas de la API pasan (371/371) y las del frontend también (321/321). Al tocar la validación del instante queda un hueco de la misma clase que H-01: no se acota la zona horaria. Y el almacén lee `total` a través de una conversión de tipo, que esconde al compilador justo lo que H-02 pretendía mostrar.

## Estado de los hallazgos anteriores
| Hallazgo | Estado | Commit | Nota |
|---|---|---|---|
| H-01 · Cursor con fecha imposible da 500 | Corregido | `9373224` | `decodificarCursor` usa ahora `esFechaCalendarioValida`, la misma función de `IsFechaValida`. Con ella valida la fecha y también la parte de fecha del instante. Además acota hora, minuto y segundo en `INSTANTE_REGEX`. La prueba nueva cubre `2026-02-31`, `2026-04-31` y un instante del `2026-02-31`, y pasa. Lo que queda del instante se trata en H-04 |
| H-02 · `ListaMovimientos` con `total`, `limite` y `desplazamiento` | Corregido | `d26ad1d` | El tipo compartido solo tiene `datos` y `siguienteCursor`, igual que `openapi.yaml`. La forma en que se ha adaptado el almacén abre H-05 |
| H-03 · Menor | — | — | Menor, no se corrige en este ciclo |

## Hallazgos

### H-04 · Corregir antes de la siguiente fase · La zona horaria del instante del cursor no se acota y PostgreSQL la rechaza
- **Tarea:** T145
- **Dónde:** `apps/api/src/movimientos/cursor.ts:34` (se nota en `apps/api/src/movimientos/lista.repository.ts:94`)
- **Qué falla:** `INSTANTE_REGEX` acepta cualquier zona horaria con la forma `[+-]\d{2}:?\d{2}`, desde `+18:00` hasta `+99:99`. Después, el instante llega sin normalizar a `${cursorCreatedAt}::timestamptz`. PostgreSQL rechaza los desplazamientos de más de ±15:59 con `time zone displacement out of range`, y lo he comprobado con `psql` para `+18:00`. Si `Date.parse` acepta ese valor, el cursor manipulado pasa la validación y termina en `500 ERROR_INTERNO`.
- **Por qué importa:** pasa lo mismo que en H-01. Un cursor mal formado o manipulado debe responder `400`, nunca `500` (RF-053, RF-067; lista de la fase 10 en `REVIEW.md`). El informe anterior ya pedía repasar el instante con el mismo criterio que la fecha, y esta corrección lo ha hecho para la fecha y la hora, pero no para la zona.
- **Propuesta de solución:** acotar la zona horaria del instante a un rango que PostgreSQL acepte, o pasar a la consulta un instante ya normalizado a UTC por el servidor en lugar de la cadena del cliente. Añadir a la prueba del cursor un caso con una zona fuera de rango.

### H-05 · Menor · El almacén lee `total` mediante una conversión de tipo que silencia al compilador
- **Tarea:** T146
- **Dónde:** `apps/web/src/app/features/movimientos/movimientos.store.ts:281,325`
- **Qué falla:** en lugar de dejar que el compilador marque los usos de `total`, la corrección los convierte a `(respuesta as { total?: number }).total`. Es una forma local de la respuesta con un campo que el contrato no tiene. El almacén sigue enviando `desplazamiento` (línea 522), que el servidor rechaza con `400`.
- **Por qué importa:**
  - Principio V: la respuesta HTTP se describe con el tipo compartido, no con una forma propia del frontend.
  - H-02 proponía quitar los campos precisamente para que el compilador señalara los usos pendientes, y la conversión los oculta.
  - El impacto real es bajo, porque T148 reescribe esta lógica con `siguienteCursor`.
- **Propuesta de solución:** retirar la conversión y la lectura de `total` como mucho en T148, junto con el envío de `desplazamiento`.

## Comprobaciones de la constitución
- **I · Aislamiento:** cumple. Las correcciones no tocan la identificación ni los filtros de la consulta.
- **II · Secretos:** cumple. `git log --all --full-history -- .env` sale vacío y los commits no añaden secretos.
- **III · Importes:** cumple. Los `Number()` de `esFechaCalendarioValida` operan sobre partes de una fecha, no sobre importes. Ningún importe cambia de tipo.
- **IV · Errores:** cumple en la forma: todo error sale con la envoltura y sin trazas. La respuesta `500` de H-04 incumple el `400` del contrato.
- **V · Contrato compartido:** cumple en `packages/shared`. Ver H-05 para el uso en el frontend.
- **VI · Mobile-first:** no aplica, las correcciones no tocan plantillas ni estilos.
- **VII · Migraciones:** cumple. No hay cambios de esquema.
- **VIII · Especificación primero:** cumple. Las correcciones no añaden funcionalidad.

Los dos commits son propios. Llevan el identificador de la tarea afectada (T145 para H-01 y T146 para H-02) y la nota «(revisión T146)», como pide `AGENTS.md`.

## Criterios de terminación
| Tarea | ¿Se cumple? | Nota |
|---|---|---|
| T146 | Sí | El tipo compartido ya no tiene desplazamiento ni total. `pnpm lint` pasa, `api test` 371/371 y `web test` 321/321. Lo que se dio por bueno de la consulta en el informe anterior no se ha tocado |
| T145 | Sí, con H-04 pendiente | Las fechas imposibles del cursor ya responden `400`. Falta acotar la zona horaria del instante |

## Lo que no he podido comprobar
- No he podido ejecutar `node -e "console.log(Date.parse('2026-02-28T10:15:30+18:00'))"` (denegado) para confirmar que V8 acepta una zona horaria fuera del rango de PostgreSQL. H-04 se apoya en que la expresión deja pasar esa forma y en que PostgreSQL la rechaza, que sí he comprobado. No lo he reproducido de punta a punta contra el endpoint.
- Sigue sin comprobarse con volumen real (`EXPLAIN`) que la comparación de tupla use el índice como rango. Queda para el cierre de la fase 10.
