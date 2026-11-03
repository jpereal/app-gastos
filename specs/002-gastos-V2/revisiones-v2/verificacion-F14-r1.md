---
tipo: verificacion
objetivo: F14
rango: d8b13c9-a35d3fc
veredicto: CORREGIR
bloqueantes: 0
antes_siguiente_fase: 1
menores: 1
---

# Revisión F14 · d8b13c9-a35d3fc

## Resumen
He revisado los ocho commits de corrección posteriores al informe F14, de `d8b13c9` a `a35d3fc`.

- **H-02 y H-03:** quedan corregidos. Contrasté las evidencias de T191 con el repositorio y la base, y coinciden.
- **H-01:** queda a medias. Hay mediciones técnicas registradas, pero CE-001 pide observar a una persona y esa observación no se ha hecho. El propio constructor lo declara así en el registro.

Lint y las dos suites pasan. Hay un problema nuevo y menor: la corrección de H-06 y el ajuste de sus pruebas están en commits distintos.

## Estado de los hallazgos anteriores
| Hallazgo | Gravedad | Estado | Commit |
|---|---|---|---|
| H-01 · T188 sin mediciones | Corregir antes de la siguiente fase | Corregido a medias | `bfdac51` |
| H-02 · T189 sin medición con navegador real | Corregir antes de la siguiente fase | Corregido | `9f7f4a0` |
| H-03 · T191 con evidencias falsas | Corregir antes de la siguiente fase | Corregido | `a35d3fc` |

H-04 a H-07 son menores y no se cuentan en este ciclo. Varios se han tratado de paso (`d8b13c9`, `7a110e2`, `f4db8e5` y `98894c7`). No los vuelvo a evaluar, salvo lo que señala H-08.

Detalle de cada uno:

- **H-01:** `tasks.md`, bajo T188, registra ya CE-002, CE-006 y CE-009 con método y resultado.
  - CE-002: 6 interacciones, en gasto y en ingreso.
  - CE-006: 500 movimientos y cinco muestras de 367 a 480 ms.
  - CE-009: 2 interacciones.
  - CE-001 queda solo como recorrido automatizado de 1.002 ms. El propio registro dice que no acredita a «una persona sin cuenta previa […] sin ayuda externa» (`spec.md:586`) y deja la casilla sin marcar.
- **H-02:** el registro sigue el formato de T105 de la V1 (`specs/001-gastos-v1/tasks.md:536`).
  - Mide con Chromium real a 360 y a 1280 px, con ratón y con toque emulado.
  - Incluye «Mis categorías», el alta de rama y los cuatro diálogos.
  - Corrige cuatro defectos de geometría que salieron en la medición:
    - `shrink-0` en el botón de borrar búsqueda;
    - `shrink-0` en el botón de cerrar del diálogo de eliminar;
    - `min-w-0` en los campos de hija y nieta;
    - rejilla del diálogo de mover a cuatro columnas en móvil.
- **H-03:** he comprobado una a una las evidencias corregidas, y todas coinciden.
  - `ErrorFilter`.
  - `trg_categoria_jerarquia` en `pg_trigger`.
  - Recuentos de casos:
    - `aislamiento.spec.ts`: 29;
    - `importes.spec.ts`: 7;
    - `identificador.spec.ts`: 12 `it` más 5 `it.each`, 17 en total;
    - `esquema.spec.ts`: 31.
  - Base de datos:
    - 21 migraciones finalizadas;
    - 184 categorías de gasto y 38 de ingreso;
    - 34 iconos.
  - EM-019 figura como pendiente. El Principio VIII ya no dice «sin excepciones» y cita M-06, M-08, M-10 y M-33 como pendientes.

## Hallazgos

### H-01 · Corregir antes de la siguiente fase · CE-001 sin la observación de una persona
- **Tarea:** T188
- **Dónde:** `specs/002-gastos-V2/tasks.md`, constancia bajo T188, fila CE-001.
- **Qué falla:** el primer movimiento en menos de 2 minutos solo se ha medido con un script que ya conoce los campos. CE-001 exige que lo consiga una persona sin cuenta previa y sin ayuda externa, y esa observación no se ha hecho.
- **Por qué importa:**
  - CE-001 (`spec.md:586`) y el criterio de T188 piden que quede «registrado con evidencias».
  - T191 depende de T188, y el propio `plan.md` §12 deja esta reserva abierta.
- **Propuesta de solución:** hay dos salidas:
  - observar a una persona que no conozca la aplicación, desde la presentación hasta su primer movimiento, y registrar el tiempo y las condiciones bajo T188;
  - o, si no puede hacerse en la V2, que quien mantiene la especificación decida y deje escrito que CE-001 se acepta con esa reserva.

### H-08 · Menor · La corrección de H-06 rompe la suite web hasta el commit siguiente, que es de otra tarea
- **Tarea:** T129
- **Dónde:** el commit `d8b13c9` (T129) cambia los mensajes en `formulario.component.ts:581`, `:610` y `:614`. Las aserciones que los esperan se actualizan en `7a110e2` (T178), en `formulario.component.spec.ts`.
- **Qué falla:**
  - En `d8b13c9`, `pnpm --filter web test` falla, porque las pruebas siguen esperando «El gasto solicitado…».
  - El ajuste de las pruebas de H-06 queda atribuido a T178.
- **Por qué importa:**
  - `AGENTS.md` pide que cada hallazgo se corrija en un commit propio con el identificador de la tarea afectada.
  - El historial deja de decir qué tarea corrigió qué, y queda un commit intermedio con la suite rota.
- **Propuesta de solución:** dejarlo anotado en el registro de menores. En adelante, cada corrección debe ir con sus pruebas en el mismo commit.

## Comprobaciones de la constitución
- **I · Aislamiento:** cumple. Las correcciones no tocan controladores ni consultas. Las pruebas nuevas de identificador usan sesión y no envían ningún `idUser`.
- **II · Secretos:** cumple.
  - `git log` de `.env` no ha cambiado.
  - El registro de T190 no incluye secretos: describe que se reutiliza el `.env` raíz sin copiarlo.
- **III · Importes:** cumple. Los commits no añaden `Number(` ni `parseFloat` en ningún diff.
- **IV · Errores sin filtración:** cumple. `identificador.spec.ts` comprueba ahora también las respuestas `400` y `404`.
- **V · Contrato compartido:** cumple. No hay tipos nuevos.
- **VI · Mobile-first:** cumple.
  - Hay medición con navegador real (H-02 corregido).
  - Los cuatro ajustes de CSS usan utilidades sin prefijo para móvil y `sm:` para ampliar.
  - La rejilla del diálogo de mover queda en cuatro columnas en móvil. `DESIGN.md:774` solo fija seis columnas para el formulario de alta, que se mantiene así.
- **VII · Migraciones:** cumple. Ningún commit toca `prisma/`, y hay 21 migraciones finalizadas, sin ninguna fallida.
- **VIII · Especificación primero:** sin alcance nuevo en las correcciones. La verificación final declara ahora las reservas pendientes en lugar de omitirlas.

## Criterios de terminación
| Tarea | ¿Se cumple? | Nota |
|---|---|---|
| T185 | Sí | 17 casos: todas las rutas con cuerpo de respuesta, más errores `400` y `404` |
| T188 | Parcial | CE-002, CE-006 y CE-009 registrados. Falta la observación humana de CE-001 (H-01) |
| T189 | Sí | Medición con navegador real a 360 y a 1280 px, registrada como en T105, incluidos los diálogos. El toque es emulado, como se declara |
| T190 | Sí | Constancia de construcción y sondas `200` en `/api/health` y `/api/health/ready` contra la base local (`d8b7cd5`) |
| T191 | Parcial | Las evidencias ya son correctas. «Sin excepciones pendientes» no se cumple todavía: depende del ciclo de menores (M-06, M-08, M-10, M-33) y de H-01 |

## Lo que no he podido comprobar
- **Imágenes de T190:** se denegó `docker image inspect app-gastos-api:v2 app-gastos-web:v2 --format "{{.RepoTags}} {{.Id}} {{.Created}}"`. No he podido contrastar los identificadores ni las fechas registrados, ni arrancar el contenedor para repetir las sondas.
- **Mediciones de T188 y T189:** no las he repetido, porque no puedo levantar navegador ni servicios. He comprobado que su formato y su alcance responden a los criterios, no los valores medidos.
- **Comandos ejecutados:**
  - `pnpm lint` pasa.
  - `pnpm --filter api test` pasa: 51 ficheros y 546 pruebas.
  - `pnpm --filter web test` pasa: 35 ficheros y 416 pruebas.
  - `pnpm --filter web typecheck` pasa.
  - `pnpm --filter api typecheck` falla solo en `lista.repository.spec.ts:67-68` y `categorias.propias.spec.ts:1545`, ya registrados como M-25 y M-27.
