---
tipo: verificacion
objetivo: F9
rango: ebacea1-4f1a417
veredicto: APROBADO
bloqueantes: 0
antes_siguiente_fase: 0
menores: 0
---

# Revisión F9 · ebacea1-4f1a417

## Resumen
He revisado los cuatro commits de corrección de la revisión F9. Hay uno por hallazgo, cada uno con el identificador de su tarea y la nota «(revisión F9)». Los cuatro hallazgos «corregir antes de la siguiente fase» quedan corregidos en el código, y en el diff no encuentro nada que incumpla la constitución. **No he podido ejecutar `pnpm lint` ni las pruebas de `api` y `web`:** el entorno denegó los tres comandos. Por eso el veredicto se basa en la lectura del código y no en la ejecución.

## Estado de los hallazgos anteriores
| Hallazgo | Estado | Commit | Nota |
|---|---|---|---|
| H-01 · La ruta de resumen no se ajusta al contrato | Corregido | `ebacea1` | Si no llega `agrupar`, el servicio (`movimientos.service.ts:196`) y el repositorio (`resumen.repository.ts:33`) usan ahora `'total'`. El repositorio ya no emite `total` y `PeriodoResumen` lo ha perdido en `packages/shared/src/movimiento.ts`. Las pruebas `aislamiento.spec.ts` e `importes.spec.ts` comprueban ahora `gastos` y `balance`. Con `agrupar=total` y ningún dato se siguen devolviendo ceros (`:89-98`). No queda ningún `.total` del resumen en `apps/` ni en `packages/`. Los `total` que siguen apareciendo son de la lista paginada, que retira la fase 10 |
| H-02 · El estado vacío añade dos accesos al alta | Corregido | `ffe9032` | `vacio.component.ts` ya no tiene enlaces ni `RouterLink`, ni la flecha repetida como carácter. El botón flotante del panel (`dashboard.component.ts:293`) se pinta sin depender del estado vacío, así que sigue siendo la única vía al alta, con sus dos opciones. Las pruebas comprueban que ya no hay enlaces |
| H-03 · Los chips de tipo miden 36 px | Corregido | `1b0a913` | Los tres chips pasan de `h-9` a `min-h-[44px] min-w-[44px]`, y la prueba lo comprueba. Hay un efecto que conviene conocer: los chips miden ahora 44 px también a la vista, mientras `DESIGN.md` §8 sigue diciendo «alto 36px». La revisión dejaba esto a elección («si se quiere»), así que no lo cuento como hallazgo. La aclaración de §8 que se sugería no se ha hecho |
| H-04 · La lista habla de «gasto» con un ingreso | Corregido | `4f1a417` | El título de confirmación, el aviso de éxito y el mensaje de error dependen ahora del tipo. «Sin coincidencias», la búsqueda, «Acciones de movimiento» y la sección «Lista de movimientos» hablan de movimientos. Hay una prueba nueva con un ingreso. Lo único que queda con «gastos» son dos `data-testid` (`btn-buscar-gastos`, `btn-filtrar-gastos`), que la persona no ve |

## Hallazgos
Sin hallazgos.

## Comprobaciones de la constitución
- **I · Aislamiento:** cumple. La consulta del resumen sigue filtrando por `${idUser}::uuid` en las tres ramas. Ningún DTO nuevo acepta un identificador de usuario.
- **II · Secretos:** cumple. Los commits no tocan `.env` ni añaden credenciales.
- **III · Importes:** cumple. Ingresos, gastos y balance se siguen calculando en SQL con `SUM … FILTER` y una resta. El diff no añade `Number()`, `parseFloat` ni aritmética sobre importes.
- **IV · Errores:** cumple. No se tocan rutas de error. El mensaje de error de la baja solo cambia el nombre del tipo.
- **V · Contrato compartido:** cumple. El resumen se ajusta a `openapi.yaml` (`default: total`, sin `total` por periodo), y el tipo compartido es la única declaración.
- **VI · Mobile-first:** cumple. Los chips llegan a 44 px, y en el estado vacío ya no quedan controles por debajo del mínimo.
- **VII · Migraciones:** cumple. Las correcciones no tocan `apps/api/prisma`.
- **VIII · Especificación primero:** cumple. Se han retirado los enlaces paralelos del estado vacío y no se ha añadido nada sin requisito.

## Criterios de terminación
| Tarea | ¿Se cumple? | Nota |
|---|---|---|
| T134 | Sí | `GET /movimientos/resumen` se ajusta al contrato: `agrupar` vale `total` por omisión y no hay campo `total`. El `400` con un rango invertido no ha cambiado |
| T140 | Sí | Los textos y las acciones de la lista se adaptan al tipo del movimiento |
| T141 | Sí | Los chips llegan a 44 px y «sin coincidencias» habla de movimientos. Su altura visual se aparta de `DESIGN.md` §8 (ver H-03) |
| T144 | Sí | En estado vacío, la única acción es el botón de alta con sus dos opciones |

## Lo que no he podido comprobar
- **`pnpm lint`, `pnpm --filter api test` y `pnpm --filter web test`.** El entorno denegó los tres comandos: primero lanzados a la vez y después `pnpm lint` solo. No sé si pasan después de las correcciones. Las pruebas cambiadas son coherentes con el código al leerlas, pero no las he visto ejecutarse.
- **El resumen contra la base local tras el cambio.** No he lanzado `GET /movimientos/resumen` sin `agrupar` contra la API levantada. El SQL de la rama `total` es el mismo que en la revisión F9, donde lo comprobé con `psql`, y solo ha cambiado de sitio dentro del `switch`.
- **Las pantallas a 360 px y 1280 px.** No he renderizado la interfaz. La comprobación visual se limita a las clases de Tailwind.
