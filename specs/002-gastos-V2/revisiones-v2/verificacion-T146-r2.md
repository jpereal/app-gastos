---
tipo: verificacion
objetivo: T146
rango: 704b464
veredicto: APROBADO
bloqueantes: 0
antes_siguiente_fase: 0
menores: 0
---

# Revisión T146 · 704b464

## Resumen
He revisado el único commit de corrección que llegó después de `verificacion-T146-r1.md`: `704b464`, que trata H-04. El hallazgo queda corregido. `INSTANTE_REGEX` ya solo acepta zonas horarias entre ±00:00 y ±15:59, que es justo el rango que acepta PostgreSQL. La prueba nueva cubre `+18:00`, `-18:00`, `+16:00` y un caso válido con `+02:00`. `pnpm lint` pasa sin errores, las pruebas de la API pasan (372/372) y las del frontend también (321/321).

## Estado de los hallazgos anteriores
| Hallazgo | Estado | Commit | Nota |
|---|---|---|---|
| H-04 · La zona horaria del instante del cursor no se acota | Corregido | `704b464` | La zona pasa a `[+-](?:0\d\|1[0-5]):?[0-5]\d`, con un máximo de ±15:59. He comprobado con `psql` que PostgreSQL acepta los límites `+15:59` y `-15:59`, y también la forma sin dos puntos `+1559`. Por tanto, nada que pase la expresión puede provocar `time zone displacement out of range`. En `r1` ya comprobé que `+18:00` falla en PostgreSQL, y la prueba nueva confirma que ese caso ahora responde `400 VALIDACION`. Las fracciones de segundo largas (`.123456789`) también las acepta PostgreSQL |
| H-05 · Menor | — | — | Menor, no se corrige en este ciclo. La corrección de H-04 no lo empeora |

## Hallazgos
Sin hallazgos.

## Comprobaciones de la constitución
- **I · Aislamiento:** cumple. La corrección solo toca la validación del cursor, no la identificación ni los filtros por persona.
- **II · Secretos:** cumple. `git log --all --full-history -- .env` sale vacío y el commit no añade secretos.
- **III · Importes:** cumple. No toca ningún importe.
- **IV · Errores:** cumple. Un cursor con la zona fuera de rango sale ahora como `400 VALIDACION` con la envoltura de error, no como `500`.
- **V · Contrato compartido:** cumple. No toca `packages/shared` ni los tipos HTTP.
- **VI · Mobile-first:** no aplica, el commit no toca plantillas ni estilos.
- **VII · Migraciones:** cumple. No hay cambios de esquema.
- **VIII · Especificación primero:** cumple. El commit solo endurece una validación que RF-053 y RF-067 ya exigen.

El commit es propio. Lleva el identificador de la tarea afectada (T145, donde está `cursor.ts`) y la nota «(revisión T146)», como pide `AGENTS.md`.

## Criterios de terminación
| Tarea | ¿Se cumple? | Nota |
|---|---|---|
| T146 | Sí | Sin cambios desde `r1`. Lint pasa, `api test` 372/372 y `web test` 321/321 |
| T145 | Sí | Las fechas imposibles (desde `r1`) y las zonas horarias fuera de rango (`704b464`) del cursor responden ya `400` |

## Lo que no he podido comprobar
- No he reproducido la corrección de punta a punta contra el endpoint `GET /movimientos` con un cursor manipulado. Me apoyo en la prueba unitaria de `decodificarCursor` y en las comprobaciones con `psql` de los límites del rango.
- Sigue sin comprobarse con volumen real (`EXPLAIN`) que la comparación de tupla use el índice como rango. Queda para el cierre de la fase 10.
