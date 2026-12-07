# Plan técnico — App de Control de Gastos, V6

**Feature:** `006-gastos-v6`
**Versión:** 6.0.0
**Fecha:** 2026-12-06
**Estado:** aprobado por la responsable del proyecto el 2026-12-06
**Base:** `specs/005-gastos-V5/plan.md` v5.0.0, que se apoya en los de la V4,
la V3 y la V2
**Documentos de referencia:** `spec.md` v6.0.0, `research.md` v6.0.0
(D-49 a D-55), `contracts/openapi.yaml` v6.0.0 y `decisiones-previas.md`
(DP-117 a DP-131) de esta carpeta, `specs/005-gastos-V5/data-model.md` v5.0.0,
`DESIGN.md` 3.3.0 y `specs/constitution.md` 1.4.0

> **Documento de cambios** (DP-70, DP-131). Recoge solo lo que la V6 cambia en
> cómo se construye el sistema. **Todo lo que aquí no aparece sigue como en los
> `plan.md` de la V5, la V4, la V3 y la V2.** Donde este documento dice algo,
> manda sobre los anteriores.
>
> La V6 **toca la API, el contrato, `packages/shared`, el frontend, el
> `Dockerfile` de la API y las composiciones**. **No toca el esquema**: no hay
> migraciones, y el modelo de datos vigente sigue siendo el de la V5.

---

## 1. Contexto técnico

**Dependencia nueva**, aprobada el 2026-12-06 (D-49), con versión exacta:

| Paquete | Versión | Dónde | Tipo | Para qué | Decisión |
|---|---|---|---|---|---|
| `write-excel-file` | 4.1.4 | `apps/api` | ejecución | Escribir los ficheros Excel | D-49 |

Se instala con `pnpm --filter api add -E write-excel-file@4.1.4`. **Ninguna
otra dependencia entra sin proponerla antes** (`AGENTS.md`). En particular, las
pruebas que leen los ficheros generados **no** añaden un lector de Excel: un
`.xlsx` es un ZIP con XML, y se abre con `node:zlib` en una utilidad de prueba
(§7).

**Base de datos:** sin migraciones. Las bases de Neon se preparan al final
(§5, D-54), con confirmación expresa de la responsable para vaciar cada una.

**Configuración:** sin variables nuevas.

---

## 2. Mapa de cambios

### 2.1 Tipos compartidos

| Pieza | Cambio | Decisión |
|---|---|---|
| `packages/shared/src/analisis.ts` | `LineaDesglose` y `DesglosePorCategoria` | Contrato |
| `packages/shared/src/movimiento.ts` | `FechaMasAntigua` y los parámetros de la exportación, que reutilizan los filtros de la lista | Contrato |

### 2.2 API

| Módulo | Dónde | Qué hace | Decisión |
|---|---|---|---|
| `exportacion` (nuevo) | `apps/api/src/exportacion/` | Escritor de celdas (`celdaImporte`, `celdaPorcentaje`, `celdaFecha`, `celdaTexto`), número de serie de Excel con enteros, armado de los dos ficheros y respuesta con sus cabeceras | D-49, D-50 |
| `movimientos` | `apps/api/src/movimientos/` | `GET /movimientos/fecha-mas-antigua` y `GET /movimientos/exportacion`. La exportación reutiliza los filtros de `lista.repository.ts`, sin cursor ni límite. Las dos rutas van antes de `:codPublico` en el controlador, como `resumen` | RF-226 a RF-228, RN-031 |
| `analisis` | `apps/api/src/analisis/` | `GET /analisis/desglose` y `GET /analisis/desglose/exportacion`, con la consulta de D-51 | D-51, RF-223, RF-224, RF-229, RN-032 |
| Importes | `apps/api/src/common/importes.ts` (nuevo) | Una sola `formatearImporte`, sin `number`, que usan `analisis.repository.ts` y `resumen.repository.ts` | DP-130, Principio III |

### 2.3 Frontend: compartidos

| Pieza | Dónde | Qué cambia | Decisión |
|---|---|---|---|
| Ventanas de análisis | `shared/ventanas-analisis.ts` | Además de las ventanas por defecto: el periodo elegido, sus límites (RN-031), los textos de §11.4 y la lectura y escritura de los parámetros del tablón | RN-026, RN-031, D-52 |
| Descarga | `core/descargas.service.ts` (nuevo) | Pide un fichero con `responseType: 'blob'`, distingue `200` y `204`, descarga con una URL de objeto y la libera | D-50, RF-232 |
| `Chip` | `shared/chip/` | Sin cambios de conducta: pasa a usarse en los grupos de opciones de los formularios | RF-231 |
| Iconos | `shared/iconos.ts` | `download-simple` | `DESIGN.md` §12.2 |

### 2.4 Rutas

Se añade a la ruta de diseño (D-41), con las mismas reglas que las demás
ventanas:

```
  └─ 'analisis/detalle'   → ventana: tablón de detalle, con ?tipo&temporalidad&desde&hasta
```

Sin guardián de descarte: el tablón no tiene nada que guardar. Los parámetros
no válidos se sustituyen por los valores por defecto, sin aviso (D-52).

### 2.5 Pantallas

| Componente | Qué pasa |
|---|---|
| `analisis-movimientos` | Los chips de temporalidad pasan al panel. En la cabecera, el botón de periodo (§8.25). En «Análisis por grupo», «Ver detalle» (§8.6). Sin ningún movimiento, el botón de periodo deshabilitado |
| Panel de periodo (nuevo) | `features/movimientos/dashboard/periodo/`: temporalidad con `Chip`, «Desde» y «Hasta» con `Selector` o `CampoFecha`, ayuda y errores. Lo elegido se queda en el panel hasta «Aplicar» |
| `analisis.store.ts` | Guarda temporalidad y periodo, en lugar de solo la temporalidad; pide la fecha más antigua; recibe el estado del tablón al abrir su dirección |
| Tablón (nuevo) | `features/movimientos/detalle-grupo/`: ventana con la lista anidada, filas que se despliegan y exportación |
| Lista, cabecera | Botón «Exportar» que abre la ventana de exportar |
| Exportar movimientos (nuevo) | `features/movimientos/exportar/`: periodo con `CampoFecha`, filtros activos leídos de `MovimientosStore` y descarga |
| `formulario` y `recurrente-formulario` | Periodicidad de «Repetir», y tipo y periodicidad del recurrente, con `Chip` en `radiogroup` |

---

## 3. Backend

### 3.1 Desglose (D-51)

- Valida `tipo`, `desde`, `hasta` y los 731 días como `/analisis/grupos`.
- Una consulta con `GROUPING SETS` sobre los niveles de `v_categoria_plana`,
  con las categorías de la persona: importes por nivel, lo directo con
  `FILTER`, porcentajes y orden en SQL.
- El servicio anida las filas por código y rellena `directo` solo donde hay
  hijos. No suma ni resta.

### 3.2 Exportación (D-50)

- **Lista:** los parámetros se validan con el mismo DTO de filtros que
  `GET /movimientos`, más `desde` y `hasta` obligatorios. La consulta usa los
  mismos fragmentos SQL de filtro, búsqueda y orden que `lista.repository.ts`,
  extraídos para que los compartan, y devuelve las columnas del fichero, los
  nombres de los tres niveles y el importe con el signo puesto en SQL sobre el
  `NUMERIC` (`CASE` por tipo) y formateado como cadena.
- **Desglose:** los puntos con movimientos clasificados directamente, con sus
  tres nombres, importe y porcentaje, en el orden del tablón.
- **Fichero:** una hoja, cabecera en la primera fila, anchos de columna y
  formatos de §11.4. `write-excel-file/node` con `toBuffer()`.
- **Respuesta:** `StreamableFile` con el tipo MIME de Excel,
  `Content-Disposition` con el nombre y `Cache-Control: private, no-store`.
  Sin filas, `204`.
- **Errores:** el filtro de errores de siempre. Un fallo al escribir el fichero
  es un `500` con identificador de correlación, sin detalle (Principio IV).

### 3.3 Fecha más antigua

- `SELECT min(fecha_movimiento)` de la persona, como cadena `YYYY-MM-DD` o
  `null`.

---

## 4. Frontend

### 4.1 Periodo (D-52)

- **Estado:** `temporalidad`, `desde` y `hasta` en el almacén de análisis, con
  la forma de cada temporalidad (`2025-T3`, `2026-01`, `2026-11-05`). Las
  fechas de las peticiones se calculan con `ventanas-analisis.ts`, nunca con
  `toISOString()` (D-40).
- **Límites:** RN-031 en la misma función, con el día del dispositivo y la
  fecha más antigua. El panel solo ofrece periodos válidos, y «Aplicar» vuelve
  a validar.
- **Recarga:** sin el tablón abierto, al entrar en la pantalla principal el
  almacén vuelve a mensual y su periodo por defecto (RF-222).

### 4.2 Tablón

- Abre `analisis/detalle` con los parámetros del gráfico. Al llegar por la
  dirección, el almacén toma esos valores y el gráfico queda en «Análisis por
  grupo» (RF-225).
- Lista anidada de `<ul>`, con un `<button aria-expanded>` en cada fila que se
  despliega. El estado de plegado vive en el componente y se pierde al cerrar.
- Los importes y porcentajes, de las cadenas de la API con `ImportePipe` y el
  formato de porcentaje de §8.6. Ningún cálculo.

### 4.3 Exportar

- **Desde la lista:** la ventana lee de `MovimientosStore` el tipo, la
  búsqueda y los tres niveles activos, y no el filtro de fechas. Propone la
  fecha más antigua y hoy.
- **Desde el tablón:** usa los parámetros del propio tablón.
- Las dos descargas pasan por `descargas.service.ts`, que bloquea el botón
  mientras dura y muestra la notificación de §11.4 con `204` o con error.

### 4.4 Teclado en los formularios

- Los botones propios con `role="radio"` del formulario de movimiento y del de
  recurrente se sustituyen por `Chip` (`rol="radio"`), sin cambiar su aspecto
  ni sus `data-testid`.

---

## 5. Empaquetado, bases y composiciones

- **Imagen de la API:** sin cambios (D-31).
- **Etapa `migrador`** en `apps/api/Dockerfile`, a partir de `builder`:
  `prisma migrate deploy` y después `prisma db seed` (D-53). Se construye con
  `--target migrador`.
- **Procedimiento** en el `README.md`: construir el migrador, pasar las dos
  cadenas por variables de la terminal, migrar, sembrar, comprobar y, con datos
  reales, la rama de copia previa y cómo restaurarla (Principio X).
- **Bases de Neon** (D-54), en este orden: consulta de solo lectura de las dos;
  confirmación y vaciado de desarrollo; migración y siembra; validación de la
  aplicación en local contra ella; confirmación y vaciado de producción;
  migración y siembra; comprobación de solo lectura (CE-019).
- **Composiciones:** `docker-compose.db.yml` con el servicio `db` sin puertos,
  heredado con `extends` por las otras dos (D-55).

---

## 6. Configuración y secretos

- Sin variables nuevas.
- **Las cadenas de Neon no entran en el `.env`** (D-54). Se recomienda a la
  responsable sacar de su `.env` las que hoy guarda comentadas.

---

## 7. Pruebas

**Sin pérdidas:** ninguna suite baja de número.

**Utilidad de prueba para leer Excel** (`apps/api/test/utilidades/leer-xlsx.ts`):
abre el ZIP con `node:zlib`, lee `xl/worksheets/sheet1.xml` y devuelve las
celdas con su tipo y su valor tal como están escritos. Sin dependencias nuevas.

**API, nuevas:**

- Escritor de celdas: el número de serie de Excel para días sueltos, fin de
  mes, 29 de febrero y cambio de año; `celdaImporte` con importes de hasta 15
  cifras significativas; un texto que empieza por `=` sigue siendo texto.
- `/movimientos/fecha-mas-antigua`: sin movimientos, con varios, de los dos
  tipos y de dos personas.
- `/analisis/desglose`: tres niveles, `directo` solo con hijos, empates,
  propias y desactivadas, persona sin movimientos y **CE-016**.
- `/movimientos/exportacion`: filtros y búsqueda iguales que la lista; periodo
  obligatorio; signo de los gastos; orden; `204` sin filas; cabeceras de la
  respuesta; **CE-017**.
- `/analisis/desglose/exportacion`: filas por punto directo, celdas vacías,
  suma igual al total; **CE-017**.
- `aislamiento.spec.ts`: las cuatro rutas nuevas con dos personas.
- `resumen.repository.spec.ts`: la función compartida, sin `number`.

**Web, nuevas:**

- `ventanas-analisis`: periodos por defecto, límites de RN-031, textos de
  §11.4 en el mismo año y en años distintos, y lectura de parámetros válidos y
  no válidos.
- Panel de periodo: aplicar, cerrar sin aplicar, restablecer, cambio de
  temporalidad, errores.
- Tablón: plegado al abrir, desplegar con teclado, «Sin categoría», recarga con
  la dirección y parámetros no válidos.
- Exportar: filtros mostrados, fecha propuesta, `204`, error, botón bloqueado.
- Chips de los formularios: flechas y una sola parada del tabulador (RF-231).
- `responsive.spec.ts`: el panel, el tablón y la ventana de exportar a 360,
  1024 y 1280 px.

**En navegador real**, al cierre: CE-005 con las piezas nuevas, teclado,
movimiento reducido y una descarga real de cada fichero abierta en una hoja de
cálculo. Auditoría con web-design-guidelines en cada fase de frontend
(DP-92).

---

## 8. Verificación contra la constitución (posterior a la implementación)

Comprobado al cierre de la V6 (2026-12-07) frente a la constitución **1.4.0**, con las suites completas en verde (`pnpm lint`, `pnpm --filter api typecheck`, `pnpm --filter web typecheck`, `pnpm --filter api test` con **67 ficheros / 791 pruebas**, `pnpm --filter web test` con **68 ficheros / 955 pruebas** y `node scripts/comprobar-tokens.mjs` con **0 usos heredados** en 166 ficheros):

| Principio | Estado | Evidencia posterior a la implementación |
|---|---|---|
| **I** · Aislamiento | Cumplido | Las cuatro rutas nuevas (`/movimientos/fecha-mas-antigua`, `/movimientos/exportacion`, `/analisis/desglose`, `/analisis/desglose/exportacion`) toman `sub` del token verificado y filtran por `id_usuario`; las categorías propias ajenas no cuentan. Verificado en `apps/api/test/aislamiento.spec.ts` (`40` pruebas, incluidas las 4 rutas nuevas con dos personas) y `apps/api/test/fecha-mas-antigua.spec.ts`. |
| **II** · Secretos | Cumplido | Sin variables nuevas en `.env` ni cadenas de Neon en el repositorio o constancias (D-54). El `.env` raíz apunta solo al PostgreSQL local; en T330 y T331 las cadenas se pasaron por variables de entorno de la terminal. |
| **III** · Importes (excepción 1.4.0) | Cumplido (con excepción) | Desglose, `directo`, totales y porcentajes se calculan en SQL (`GROUPING SETS` en `analisis.repository.ts`); `formatearImporte` es única en `apps/api/src/common/importes.ts` sin `number` (`src/common/importes.spec.ts`, `src/movimientos/resumen.repository.spec.ts`). **Única excepción en la API:** `celdaImporte` (`apps/api/src/common/excel.ts`) convierte la cadena ya calculada a número solo al escribir la celda Excel (constitución 1.4.0). Verificado al céntimo en `analisis.spec.ts` (`CE-016`), `exportacion-movimientos.spec.ts`, `exportacion-desglose.spec.ts` (`CE-017`) y con apertura real en Microsoft Excel en T333. En la web, solo `Grafico` convierte a número para la geometría (D-44). |
| **IV** · Errores | Cumplido | Las rutas nuevas usan el filtro de errores y el identificador de correlación existentes; un fallo al generar el fichero Excel no expone trazas ni SQL (`error.filter.spec.ts`, `exportar-movimientos.component.spec.ts`, `detalle-grupo.component.spec.ts`). |
| **V** · Contrato compartido | Cumplido | `FechaMasAntigua`, `LineaDesglose` y `DesglosePorCategoria` viven únicamente en `packages/shared`, alineados con `specs/006-gastos-V6/contracts/openapi.yaml` 6.0.0; ambos `typecheck` (`api` y `web`) pasan sin errores. |
| **VI** · Mobile-first | Cumplido | Panel de periodo, tablón de detalle y ventana de exportar adaptados a móvil y escritorio, verificados en `apps/web/src/app/responsive.spec.ts` (`34` pruebas) y medidos en Chrome real a `360`, `1024` y `1280` px en T333 (sin desbordamiento, teclado y movimiento reducido). |
| **VII** · Migraciones | Cumplido | La V6 no añade migraciones ni modifica `schema.prisma`. La etapa `migrador` (`apps/api/Dockerfile`) ejecuta `prisma migrate deploy` y `prisma db seed` sobre base vacía Docker (`CE-018`) y `esquema.spec.ts` (`41` pruebas) reconstruye las 23 migraciones desde cero. |
| **VIII** · Especificación primero | Cumplido | Todas las tareas T312–T337 referencian requisitos o decisiones de `specs/006-gastos-V6/spec.md` (6.0.1) y `decisiones-previas.md`; los 9 escenarios nuevos (HU-2 15–18 y HU-9 1–5) quedan trazados y cubiertos en T332 (`CE-008`). |
| **IX** · Fuera de alcance | Cumplido | Las exclusiones nuevas de la V6 figuran en `spec.md` §8 y el inventario de pendientes se actualiza y traslada a la carpeta de la V7 al cierre en T337. |
| **X** · Conservación de datos | Cumplido | Sin migraciones destructivas. El procedimiento en `README.md` documenta la creación previa de rama de copia en Neon y su restauración antes de migrar datos reales. Los vaciados de T330 y T331 se realizaron sobre bases sin personas usuarias reales tras consulta previa de solo lectura y confirmación expresa independiente de la responsable para cada rama (`CE-019`). |

---

## 9. Deuda técnica

**Se cierra en la V6**, y al cerrarla sale de `pendientes-futuras-versiones.md`:
exportación, EM-024, reset de Neon, conservación de datos, servicio `db`
duplicado, flechas en los grupos de opciones y `number` en el resumen.

**Sigue abierta**, para la V7: estrategia de despliegue y sondas, instalación
como aplicación, CE-001 en un teléfono, CORS, dominio y quién lanza el proceso
programado. Angular 22, después de la V7.

**Nueva:** `write-excel-file` con versión fija, que se actualiza a propósito y
no de pasada.

---

## 10. Fases

Continúan la numeración de la V5 (DP-118): fases desde la 34 y tareas desde
T312.

| Fase | Contenido | Por qué en este orden |
|---|---|---|
| **34** · Base | Tipos, dependencia y escritor de celdas, `formatearImporte` única, fecha más antigua | Todo lo demás se apoya en ellos |
| **35** · API de desglose y exportación | Desglose, las dos exportaciones, aislamiento | El frontend necesita las rutas |
| **36** · Periodo y teclado en la web | Ventanas, almacén, botón y panel de periodo; chips en los formularios | El tablón depende del periodo |
| **37** · Tablón y exportación en la web | Descarga, tablón, exportar desde el tablón y desde la lista | Depende de las fases 35 y 36 |
| **38** · Preparación del despliegue | Servicio `db`, migrador y procedimiento, bases de Neon | Las bases se preparan con todo lo demás cerrado |
| **39** · Cierre | Escenarios, CE-005, auditoría, recorrido, constitución e inventario | Al final, sobre la aplicación terminada |

**Puntos de control propuestos:** el escritor de celdas (la única excepción al
Principio III), la consulta del desglose (que todo cuadre al céntimo), las
ventanas con periodo elegido (de ellas salen todas las fechas del análisis) y
el migrador con su procedimiento (lo que la V7 usará para publicar). Se fijan
en `tasks.md`.
