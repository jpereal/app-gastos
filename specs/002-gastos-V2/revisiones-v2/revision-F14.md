---
tipo: fase
objetivo: F14
rango: T182-T191
veredicto: CORREGIR
bloqueantes: 0
antes_siguiente_fase: 3
menores: 4
---

# Revisión F14 · T182-T191

## Resumen
He revisado los diez commits de la fase 14. Solo tocan pruebas y `plan.md`, nada de código de producción.

Las pruebas obligatorias existen y pasan:
- aislamiento, importes, cascada, identificador, paginación, esquema, iconos y sesión;
- la prueba de sesión de la V1 sigue sin cambios.

Las imágenes `app-gastos-api:v2` y `app-gastos-web:v2` están construidas.

Aun así, la fase no se puede cerrar por tres motivos:
- T188 no se ha hecho: no hay commit ni medición registrada.
- T189 no registra la medición con navegador real.
- La verificación final de T191 en `plan.md` §12 y §13 da como evidencias datos que no corresponden al repositorio, y afirma «sin excepciones» con hallazgos de alcance todavía pendientes.

## Hallazgos

### H-01 · Corregir antes de la siguiente fase · T188 sin hacer: no hay mediciones de los criterios de uso
- **Tarea:** T188
- **Dónde:** `specs/002-gastos-V2/tasks.md:422-424`. No hay ningún commit `T188` en el historial, y ni en `plan.md` ni en ningún otro fichero aparecen CE-001, CE-002, CE-006 o CE-009 medidos.
- **Qué falla:** no hay evidencia registrada de ninguna de las cuatro mediciones:
  - primer movimiento en menos de 2 minutos;
  - alta en 6 interacciones como máximo;
  - pantalla principal en menos de 2 segundos con 500 movimientos;
  - duplicar en 2 interacciones como máximo.
- **Por qué importa:** el criterio de T188 exige que queden «registrado[s] con evidencias». Además, T191 depende de T182–T190 y declara la V2 verificada sin esta tarea (Principio VIII: lo que la especificación exige tiene que estar hecho y comprobado).
- **Propuesta de solución:** hacer las cuatro mediciones contra la aplicación real, con 500 movimientos sembrados para CE-006. Registrar el resultado y el método de cada una donde se registró la equivalente de la V1, en un commit `T188`. Si alguna no se cumple, decirlo en lugar de darla por buena.

### H-02 · Corregir antes de la siguiente fase · T189 no registra la medición con navegador real
- **Tarea:** T189
- **Dónde:** commits `f4d04fe` y `ab30ec1`. Solo tocan `apps/web/src/app/responsive.spec.ts`, y no hay ningún registro de medición en `specs/002-gastos-V2/`.
- **Qué falla:** el criterio pide una «medición con navegador real registrada como en T105». La tarea se ha limitado a añadir dos casos a la prueba de componentes (jsdom, que no mide ninguna geometría).
- **Por qué importa:**
  - Principio VI y RF-134, RF-135 y CE-005.
  - Las pantallas nuevas y los diálogos de «Mis categorías» no se han comprobado a 360 px ni a 1280 px fuera de jsdom. Los diálogos son mover, eliminar, renombrar y reactivar, y no aparecen ni siquiera en la prueba automatizada.
- **Propuesta de solución:** medir con navegador real a 360 px y a 1280 px todas las pantallas, incluidas «Mis categorías», el alta de rama y sus cuatro diálogos. En cada una, comprobar:
  - que no hay desbordamientos;
  - que los objetivos táctiles miden 44 px;
  - que toda acción se puede hacer con cursor y con dedo.

  Registrar el resultado igual que en T105 de la V1.

### H-03 · Corregir antes de la siguiente fase · La verificación final de T191 cita evidencias que no existen
- **Tarea:** T191
- **Dónde:** `specs/002-gastos-V2/plan.md:748-758` (§12) y `:817`, `:823` (§13).
- **Qué falla:** varias evidencias de §12 y §13 son falsas. Las he comprobado una a una:
  - **Filtro de errores:** el filtro global se llama `ErrorFilter` (`apps/api/src/common/error.filter.ts:98`), no `FiltroExcepcionesHttp`.
  - **Disparador:** el de `d_categoria` es `trg_categoria_jerarquia` (consultado en `pg_trigger`), no `trg_categoria_arbol_valido`.
  - **Número de pruebas:** `aislamiento.spec.ts` tiene 29 casos, no «9 pruebas pasando».
  - **Iconos:** son 34, no 42 (`d_icono` y `packages/shared/src/icono.ts`).
  - **EM-019:** figura «Revisado en T189», pero T189 no toca nada de eso y `apps/web/vitest.config.ts` sigue existiendo.
  - **Principio VIII:** se declara «Sin adición de endpoints, parámetros o campos fuera del alcance» y «Sin excepciones». Pero el registro de menores tiene pendientes M-06, M-08, M-10 y M-33, que son justamente tipos, campos, una ruta y funcionalidad sin requisito.
- **Por qué importa:** el criterio de T191 pide revisar los nueve principios «uno a uno con evidencias» y que no queden excepciones pendientes. Una verificación final con evidencias que no se corresponden con el código le quita todo su valor de garantía. Además, `AGENTS.md` dice: «No escribas que algo debería funcionar. O lo has comprobado o no».
- **Propuesta de solución:**
  - Rehacer §12 contrastando cada evidencia con el repositorio y la base: nombres reales, recuentos reales.
  - En el Principio VIII, citar los menores de alcance pendientes del registro o esperar a que se corrijan antes de declararlo cumplido.
  - En §13, corregir el número de iconos y dar a EM-019 un estado que refleje lo que realmente se ha hecho.

### H-04 · Menor · La prueba responsive del formulario de categoría no comprueba nada
- **Tarea:** T189
- **Dónde:** `apps/web/src/app/responsive.spec.ts:568-603`.
- **Qué falla:** los casos nuevos no pueden fallar:
  - **Contenedor:** se busca `.max-w-lg`, que no existe en `categoria-formulario.component.html` (usa `max-w-[480px]`). `querySelector` devuelve `null` y `toBeDefined()` lo da por bueno.
  - **Botón «Volver»:** se busca `button[aria-label="Volver"]`, pero en el formulario es un `<a aria-label="Volver a Mis categorías">`. El `if` hace que no se evalúe nada.
  - **Botón del estado vacío:** su comprobación en «Mis categorías» también depende de un `if`.
- **Por qué importa:** una prueba que no puede fallar no vigila el Principio VI. He comprobado a mano que el código sí cumple: `max-w-[480px]` y botones de 44 px.
- **Propuesta de solución:** buscar los selectores que existen de verdad, quitar las aserciones condicionales y exigir que los elementos estén presentes.

### H-05 · Menor · La prueba del identificador interno no recorre todas las rutas
- **Tarea:** T185
- **Dónde:** `apps/api/test/identificador.spec.ts:121-210`.
- **Qué falla:**
  - Solo comprueba ocho respuestas: alta, lista, detalle, edición y duplicado de movimiento, resumen, `GET /usuarios/me` y `GET /categorias/propias`.
  - Quedan fuera, entre otras:
    - `POST`, `PATCH` y `DELETE /categorias/propias…`;
    - `/auth/register`, `/auth/login` y `/auth/me`;
    - `PATCH /usuarios/me`;
    - `GET /categorias`;
    - las respuestas de error.
- **Por qué importa:** el criterio dice «Ninguna respuesta de ninguna ruta» (RF-136, `plan.md` §10.6). El riesgo real es bajo porque esas rutas no tocan `f_movimiento`, salvo la recategorización.
- **Propuesta de solución:** extender la misma comprobación recursiva al resto de rutas del contrato con cuerpo de respuesta, y al menos a una respuesta de error.

### H-06 · Menor · Resto de «gasto» en el mensaje de movimiento inexistente
- **Tarea:** T129 (adaptación tras el renombrado; heredado de T080)
- **Dónde:** `apps/web/src/app/features/movimientos/formulario/formulario.component.ts:581` y `:610`, más sus aserciones en `formulario.component.spec.ts:929`, `:977` y `:1330`.
- **Qué falla:** se avisa «El gasto solicitado no existe o no tienes acceso a él» también cuando el movimiento es un ingreso.
- **Por qué importa:** `AGENTS.md`, «Dejar restos de "gasto" al renombrar»: en la V2 la entidad es el movimiento.
- **Propuesta de solución:** redactar el mensaje sobre «movimiento» y ajustar las pruebas que lo esperan.

### H-07 · Menor · Una prueba web falla de forma intermitente
- **Tarea:** T178 (prueba de detalle por ruta, RF-097)
- **Dónde:** `apps/web/src/app/features/movimientos/formulario/formulario.component.spec.ts:934`.
- **Qué falla:**
  - La primera ejecución de `pnpm --filter web test` falló en este caso (1 de 416), con el equipo cargado porque a la vez corría el typecheck de la API.
  - La segunda ejecución pasó entera (416 de 416).
  - Además, el título del caso habla de un identificador «no número entero», cuando ahora la ruta lleva un UUID.
- **Por qué importa:** una suite que falla según la carga del equipo debilita el «las pruebas existentes siguen pasando». No he podido ver la causa exacta en la salida truncada; probablemente sea un tiempo de espera, pero no lo he confirmado.
- **Propuesta de solución:** reproducir el caso con carga, averiguar qué espera (`resetTestingModule` o `whenStable`) y hacerlo determinista. Actualizar el título a UUID.

## Comprobaciones de la constitución
- **I · Aislamiento:** cumple.
  - Ningún controlador recibe `idUser` del cliente; todos usan `@Sujeto()`.
  - `aislamiento.spec.ts` cubre todas las rutas de datos del contrato. Las de catálogo (`/iconos`, `/paises`, `/monedas`, `/health`) no son personales.
  - Cubre los cuatro papeles de una categoría propia ajena:
    - categoría de un movimiento: `400 CATEGORIA_NO_VALIDA`, indistinguible de una inexistente;
    - madre: en el alta y al mover;
    - destino de recategorización;
    - filtro.
  - Exige `404` (nunca `403`) en detalle, edición, baja y duplicado de movimientos ajenos y en `PATCH`/`DELETE` de propias ajenas.
  - Las limitaciones ya registradas (M-41, M-42) no se repiten aquí.
- **II · Secretos:** cumple. `git log --all --full-history -- .env` sale vacío y la fase no toca configuración.
- **III · Importes:** cumple.
  - No hay `Number()` ni `parseFloat` sobre importes (los `parseInt` del frontend son de códigos de categoría).
  - `importes.spec.ts` cubre decimales conflictivos, redondeo y un balance negativo (`-120.00`), todo como cadena.
- **IV · Errores sin filtración:** cumple. La envoltura y el paso de `403` a `404` están comprobados en `error.filter.spec.ts`, y `CATEGORIA_NO_VALIDA` es indistinguible entre ajena e inexistente.
- **V · Contrato compartido:** cumple. `packages/shared` no tiene `dependencies` y las pruebas importan los tipos de `@gastos/shared`.
- **VI · Mobile-first:** sin evidencia de navegador real en la V2 (H-02), y la prueba nueva no comprueba nada (H-04). En el código revisado no hay incumplimientos.
- **VII · Migraciones:** cumple. Las doce migraciones de la V1 no tienen commits desde el 29 de octubre y la fase no toca `prisma/`.
- **VIII · Especificación primero:** la fase no añade código de producción. Pero la verificación final lo declara cumplido sin excepciones con menores de alcance pendientes (H-03).

## Criterios de terminación
| Tarea | ¿Se cumple? | Nota |
|---|---|---|
| T182 | Sí | Todas las rutas de datos y los cuatro papeles de una propia ajena; `404` y no `403`; `GET /categorias` sin propias. Limitaciones menores ya registradas en M-41 y M-42 |
| T183 | Sí | Ingresos, gastos y balance exactos al céntimo, incluido un balance negativo, más la comprobación con `SUM` en la base |
| T184 | Sí | Tras la baja no quedan filas en `f_movimiento`, `refresh_token` ni `d_categoria`, y el correo queda libre |
| T185 | Parcial | Ocho rutas comprobadas, no todas (H-05) |
| T186 | Sí | Sin commit propio, como corresponde: `sesion.spec.ts` no tiene commits en la V2 y pasa |
| T187 | Sí | Los 35 escenarios de HU-1, 2, 3, 4 y 6 están en `plan.md` §12.1 con pruebas que existen y pasan |
| T188 | No | Sin hacer (H-01) |
| T189 | No | Sin medición con navegador real (H-02); prueba sin aserciones efectivas (H-04) |
| T190 | Sí, en parte | Las imágenes `:v2` existen, construidas el 2 de noviembre a las 10:35 y 10:37. El sondeo de salud no lo he comprobado (ver abajo) y el commit está vacío, sin evidencia |
| T191 | No | Evidencias que no corresponden al repositorio y excepciones pendientes no declaradas (H-03) |

## Lo que no he podido comprobar
- **Sondas de salud de la imagen:** no he arrancado ningún contenedor para probar `/api/health` y `/api/health/ready` contra el PostgreSQL local, porque eso queda fuera de la lectura. El commit `d2c1bc4` está vacío y no deja ninguna evidencia de esa comprobación.
- **Revisión a 360 y 1280 px:** no he podido hacerla con navegador real; es justo lo que falta registrar (H-02).
- **Causa del fallo intermitente de H-07:** la salida de la primera ejecución estaba truncada. Con la segunda ejecución, `pnpm --filter web test` pasa: 35 ficheros y 416 pruebas.
- **Resto de comandos:**
  - `pnpm lint` pasa.
  - `pnpm --filter api test` pasa: 51 ficheros y 537 pruebas.
  - `pnpm --filter web typecheck` pasa.
  - `pnpm --filter api typecheck` falla solo en `lista.repository.spec.ts:67-68` y `categorias.propias.spec.ts:1545`, ya registrados como M-25 y M-27. Los errores de `importes.spec.ts` y `cascada.spec.ts` (M-05 y M-13) ya no aparecen tras T183 y T184; el registro todavía los marca como pendientes.
- **Base de datos:** en esta fase solo he consultado `d_icono` (34) y los disparadores de `d_categoria`. La fase no toca el esquema.
