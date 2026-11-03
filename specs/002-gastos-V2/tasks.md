# Tareas — App de Control de Gastos, V2

**Feature:** `002-gastos-V2`
**Versión:** 2.0.0
**Fecha:** 2026-10-31
**Documentos de referencia:** `spec.md` v2.0.0, `plan.md` v2.0.1,
`research.md` v2.0.0, `data-model.md` v2.0.0,
`contracts/openapi.yaml` v2.0.1, `DESIGN.md` v2.0.1

---

## Cómo leer este documento

Cada tarea tiene esta forma, la misma que en la V1:

```
- [ ] **T110** [P] · Título de la tarea
  `ruta/al/fichero.ts` · Req: RF-XXX · Dep: T000
  ✓ Criterio comprobable de que está terminada
```

- **[P]** señala que la tarea no depende de la inmediatamente anterior y puede
  abordarse en paralelo o en otro orden dentro de su fase.
- **Req** es el requisito de `spec.md` que satisface. Una tarea sin requisito es
  infraestructura y cita entre paréntesis la decisión que la justifica; una
  tarea con requisito inventado es alcance no acordado (Principio VIII).
- **Dep** son las tareas que deben estar terminadas antes. Las de la V1
  (T001–T109) se dan por terminadas.
- **✓** es el criterio de terminación.

**La numeración continúa la de la V1.** Las tareas empiezan en T110 y las fases
en la 8, para que un identificador de commit (`T042`, «revisión F3») apunte
siempre a una única tarea en todo el historial.

**Orden por rebanadas verticales**, como en la V1. Cada fase termina con algo
que funciona de punta a punta.

| Fase | Al terminarla tienes | Tareas |
|---|---|---|
| 8 · Esquema V2 | La V1 funcionando sobre el esquema nuevo, sin sexo | T110–T132 |
| 9 · Ingresos y panel | **Ya se registran ingresos** | T133–T144 |
| 10 · Lista continua | La lista aguanta volumen | T145–T151 |
| 11 · Categorías propias, backend | API completa de categorías propias | T152–T163 |
| 12 · Mis categorías | Gestión de categorías en la aplicación | T164–T174 |
| 13 · Detalle, edición y duplicado | Gestión completa de movimientos | T175–T181 |
| 14 · Cierre | V2 verificada | T182–T191 |

**82 tareas.** Ninguna está bloqueada: catálogos, iconos y diseño están
cerrados.

**Entorno de base de datos.** A diferencia de la V1, la V2 se desarrolla contra
el PostgreSQL local de `docker-compose`. Las migraciones de la V2 están escritas
para una base sin movimientos (D-27) y la base local se limpia una vez con
`prisma migrate reset`. La rama de desarrollo de Neon no se toca en la V2: su
reset queda para la V3 (`specs/003-gastos-V3/pendientes-futuras-versiones.md`).

---

## Fase 8 · Esquema V2

La migración 13 renombra `f_gasto`: en cuanto se aplica, el código de la V1 deja
de arrancar. Por eso esta fase no termina en la base de datos: termina cuando la
aplicación vuelve a hacer lo mismo que en la V1, ahora sobre el esquema nuevo,
con `codPublico` en las direcciones y sin sexo. **No añade funcionalidad.**

**Cada migración actualiza `schema.prisma` en lo que sea expresable**, antes de
crearla, para que Prisma no genere después una migración que deshaga lo escrito
a mano. Las que llevan SQL propio se crean con `--create-only`.

### Base de datos

- [ ] **T110** · Base local como entorno de desarrollo y reset
  `.env`, `docker-compose.yml` · Req: — (DP-48, D-27) · Dep: —
  ✓ `DATABASE_URL` y `DATABASE_URL_UNPOOLED` del único `.env` de la raíz apuntan al PostgreSQL local; **`prisma migrate reset` ejecutado una sola vez, con confirmación expresa de la responsable antes de lanzarlo**; la base queda con las 12 migraciones de la V1 y sin movimientos ni usuarios

- [ ] **T111** · Migración 13: de gasto a movimiento
  `apps/api/prisma/migrations/*_v2_movimiento/` · Req: RN-014 · Dep: T110
  ✓ `f_movimiento` con columnas, índices, restricciones y disparador renombrados según `data-model.md` §4.4; `tipo_movimiento` `NOT NULL` sin valor por defecto, con su `CHECK` de dos valores

- [ ] **T112** · Migración 14: código público
  `apps/api/prisma/migrations/*_v2_codigo_publico/` · Req: RF-136 · Dep: T111
  ✓ `cod_publico` UUID v4 con `uq_movimiento_publico`; `idx_movimiento_usuario_orden` sobre (`id_user`, `fecha_movimiento`, `created_at`, `cod_publico`) sustituye al índice de orden anterior

- [ ] **T113** · Migración 15: catálogo de iconos
  `apps/api/prisma/migrations/*_v2_iconos/` · Req: RN-018 · Dep: T112
  ✓ `d_icono` con los **34** iconos de `DESIGN.md` §10 y los códigos de `data-model.md` §4.2: `1`–`14` de gasto, `21`–`28` de ingreso y `41`–`52` genéricos; Recibo no está

- [ ] **T114** · Migración 16: vaciado del catálogo de la V1
  `apps/api/prisma/migrations/*_v2_vaciar_catalogo/` · Req: — (D-27) · Dep: T113
  ✓ Borra las 147 categorías de la V1 de las nietas a la raíz; **falla si hay algún movimiento**, por la clave `NO ACTION`, en lugar de reasignarlo

- [ ] **T115** · Migración 17: categorías propias
  `apps/api/prisma/migrations/*_v2_categorias_propias/` · Req: RN-004, RN-005, RN-016, RN-018, RN-019 · Dep: T114
  ✓ Sobre la tabla vacía: `tipo_movimiento`, `id_user` y `cod_icono`; `seq_categoria_propia` desde 10 000 000; `chk_categoria_rango`, `chk_categoria_icono` y `chk_jerarquia`; `uq_categoria_tipo`; claves compuestas `fk_categoria_padre_tipo` y `fk_movimiento_categoria_tipo`; índices `uq_categoria_hermanas_sistema` y `_propias` con `f_unaccent(lower())` y el tipo; `trg_categoria_jerarquia`. La autorrelación con clave compuesta en Prisma queda resuelta o anotada (`data-model.md` §10)

- [ ] **T116** · Migración 18: vista plana
  `apps/api/prisma/migrations/*_v2_vista_categorias/` · Req: RN-013 · Dep: T115
  *(Nota de revisión F8, M-04: el criterio decía «`activo` de cada nivel», que no aparece en `data-model.md` §6 ni en el contrato. Se corrige: basta el `activo` de la propia categoría, porque una activa nunca cuelga de una desactivada; ver `data-model.md` §6)*
  ✓ `v_categoria_plana` recreada con tipo, dueña, `cod_icono` de nivel 1 y el `activo` de la propia categoría, según `data-model.md` §6

- [ ] **T117** · Migración 19: catálogo de la V2
  `apps/api/prisma/migrations/*_v2_catalogo/` · Req: RN-005, RN-018, RN-021, RN-022 · Dep: T116
  ✓ Carga `categorias_gastos.json` v2.0 y `categorias_ingresos.json` v1.0 de nivel 1 a nivel 3, **cada nivel 1 con su `cod_icono`** de `DESIGN.md` §10; SQL generado a partir de los JSON, sin transcribir a mano

- [ ] **T118** · Migración 20: verificación del catálogo
  `apps/api/prisma/migrations/*_v2_verificar_catalogo/` · Req: — (Principio VII) · Dep: T117
  ✓ Aborta si no hay 184 categorías de gasto y 38 de ingreso, si un código no sigue el esquema, si un nivel 1 no tiene icono o si otro nivel lo tiene

- [ ] **T119** · Migración 21: retirada del sexo
  `apps/api/prisma/migrations/*_v2_eliminar_sexo/` · Req: RF-011 (retirado), DP-51 · Dep: T118
  ✓ Sin `f_usuario.cod_sexo`, su clave foránea ni `d_sexo`

- [ ] **T120** · Esquema de Prisma alineado con la base
  `apps/api/prisma/schema.prisma` · Req: — (Principio VII) · Dep: T119
  ✓ `prisma migrate diff` entre las migraciones y `schema.prisma` no da diferencias; `prisma generate` termina sin errores; `prisma migrate dev` no propone ninguna migración nueva

- [ ] **T121** [P] · Siembra sin sexo
  `apps/api/prisma/seed.ts` · Req: RF-011 (retirado) · Dep: T119
  ✓ Siembra solo países y monedas; sigue siendo idempotente (dos ejecuciones seguidas no cambian nada)

- [ ] **T122** · Pruebas de las normas de la base
  `apps/api/test/esquema.spec.ts` · Req: RN-004, RN-014, RN-016, RN-018, RN-019, Principio VII · Dep: T120
  ✓ Sobre una base creada desde las migraciones (`plan.md` §10.7): un movimiento con categoría del otro tipo es rechazado; una categoría propia fuera de rango, un nivel 1 sin icono y un nivel 2 con icono son rechazados; dos hermanas con el mismo nombre salvo acentos son rechazadas; el disparador impide colgar de una categoría ajena o de otro tipo; volúmenes de 184 y 38

### Tipos compartidos

- [ ] **T123** [P] · Tipos compartidos de movimiento e icono
  `packages/shared/src/movimiento.ts` (antes `gasto.ts`, con `git mv`), `icono.ts`, `index.ts` · Req: RN-014, RF-136, Principio V · Dep: —
  *(Nota de revisión F8, H-01: excepción aceptada. El `git mv` y la reescritura de `movimiento.ts` van en el mismo commit, `d9fb3d3`, y la similitud queda por debajo del 50 %, así que Git no lo detecta como renombrado con `git log --follow`. El historial de `gasto.ts` se recupera con `git log --follow -M20% -- packages/shared/src/movimiento.ts`. No se reescribe la historia)*
  ✓ `TipoMovimiento`, `Movimiento`, `CategoriaResuelta` (con `codIcono` y `activa`), `MovimientoEntrada`, `MovimientoActualizacion`, `DuplicadoEntrada`, `ListaMovimientos` (con `siguienteCursor`) y `Resumen` (con `balance`), con importes como cadena y nombres del contrato; `icono.ts` con los 34 códigos de `d_icono`

- [ ] **T124** [P] · Retirada del sexo en la API
  `packages/shared/src/usuario.ts`, `apps/api/src/auth/dto/registro.dto.ts`, `apps/api/src/usuarios/` · Req: RF-010, RF-011 (retirado), RF-100, RF-104 · Dep: T120
  ✓ Sin `OPCIONES_SEXO` ni `CODIGOS_SEXO`; el alta y el perfil no aceptan ni devuelven sexo y un campo `codSexo` enviado se rechaza como campo desconocido; la prueba de EM-017 (constante frente a `d_sexo`) se elimina

### Backend

- [ ] **T125** · Renombrado del módulo de gastos a movimientos
  `apps/api/src/movimientos/` (antes `gastos/`, con `git mv`) · Req: — (DP-02, D-18) · Dep: T120, T123
  *(Nota de revisión F8, H-01: excepción aceptada. En `f962562`, `movimientos.controller.ts`, `movimientos.module.ts`, `movimientos.repository.ts` y `movimiento-db.mapeador.ts` se renombran y reescriben en el mismo commit, con una similitud del 26 al 45 %, y `git log --follow` no muestra su historial de la V1. Se recupera entero con `git log --follow -M20% -- <fichero>` o con `git log` sobre la ruta antigua de `apps/api/src/gastos/`. Para estos cuatro ficheros, el criterio de historial se da por cumplido de esa forma. No se reescribe la historia)*
  ✓ `git log --follow` conserva el historial de cada fichero; rutas bajo `/movimientos`; ningún nombre de dominio en inglés ni restos de «gasto» salvo el valor de tipo; las pruebas existentes pasan con los nombres nuevos

- [ ] **T126** · Identificación por código público
  `apps/api/src/movimientos/movimientos.repository.ts`, `movimientos.controller.ts` · Req: RF-097, RF-136 · Dep: T125
  ✓ Detalle, edición y baja buscan por `cod_publico` **y** `id_user` en la misma consulta; inexistente, ajeno y `codPublico` mal formado responden el mismo `404`; `id_movimiento` no sale en ninguna respuesta

- [ ] **T127** · Tipo y validación de categoría en alta y lectura
  `apps/api/src/movimientos/movimientos.service.ts`, `dto/crear-movimiento.dto.ts` · Req: RF-070, RF-071, RF-074, RF-078, RF-081, RN-009, RN-014 · Dep: T126
  ✓ El alta exige `tipoMovimiento`; las respuestas lo incluyen; la categoría se valida en el orden de `plan.md` §4.3: fuera del árbol del tipo o ajena → `400 CATEGORIA_NO_VALIDA`, desactivada → `409 CATEGORIA_DESACTIVADA`; la moneda sigue heredándose del perfil

- [ ] **T128** · Catálogo de categorías con tipo e icono
  `apps/api/src/catalogos/catalogos.repository.ts`, `categorias.controller.ts` · Req: RF-071, RF-072, RN-005, RN-018 · Dep: T120
  ✓ `GET /categorias` devuelve las del sistema de los dos tipos con `tipoMovimiento` y `codIcono` de nivel 1; filtra `id_user IS NULL`, de modo que una categoría propia no sale nunca; caché y `ETag` como en la V1

### Frontend

- [ ] **T129** · Renombrado de la feature de gastos a movimientos
  `apps/web/src/app/features/movimientos/` (antes `gastos/`, con `git mv`), `app.routes.ts` · Req: RF-061, RF-136 · Dep: T123, T126, T127
  ✓ Rutas y servicios contra `/movimientos`; el detalle se abre por `codPublico` en la dirección; el alta envía `tipoMovimiento: 'gasto'` hasta la fase 9; las pruebas existentes pasan con los nombres nuevos

- [ ] **T130** · Constante de iconos por código de icono
  `apps/web/src/app/shared/iconos.ts` (antes `features/gastos/categoria-iconos.ts`, con `git mv`) · Req: RF-051, RN-018 · Dep: T128, T129
  ✓ Indexada por `codIcono`, con los SVG de la V1 que se mantienen en su código nuevo (`DESIGN.md` §10); la lista pinta el icono a partir de `categoria.codIcono` sin cruzarlo con el catálogo; un código desconocido muestra Recibo

- [ ] **T131** [P] · Registro y perfil sin sexo
  `apps/web/src/app/features/auth/registro.component.ts`, `features/perfil/` · Req: RF-010, RF-011 (retirado), RF-100, RF-104 · Dep: T124
  ✓ Ni el formulario de alta ni el perfil muestran o envían el sexo

- [ ] **T132** · Selectores con el árbol de gastos
  `apps/web/src/app/core/catalogos.service.ts`, `features/movimientos/categoria-selector/`, `filtros/` · Req: RF-063, RF-071, RF-072 · Dep: T128, T129
  ✓ Los selectores del alta y de los filtros muestran solo el árbol de gastos. **Cierre de fase:** registro, acceso, alta, lista, detalle, edición y baja de un gasto funcionan de punta a punta contra el esquema de la V2; `pnpm lint` y las pruebas de `api` y `web` pasan

---

## Fase 9 · Ingresos y panel

- [ ] **T133** · Consulta de resumen con balance
  `apps/api/src/movimientos/resumen.repository.ts` · Req: RF-030, RF-032, RF-036, RF-038, RN-003, RN-012, RN-015 · Dep: T127
  ✓ Una consulta parametrizada con `SUM(...) FILTER (WHERE tipo_movimiento = …)` y el balance restado **en SQL** (D-24); con `agrupar=total` devuelve siempre un periodo, con `"0.00"` si no hay datos; un balance negativo sale negativo; todo como cadena

- [ ] **T134** · Ruta de resumen
  `apps/api/src/movimientos/movimientos.controller.ts`, `dto/resumen-consulta.dto.ts` · Req: RF-030, RF-033, RF-036 · Dep: T133
  ✓ `GET /movimientos/resumen` conforme al contrato, con `desde` y `hasta` que envía el cliente; `400` con un rango invertido

- [ ] **T135** [P] · Filtro de tipo en la lista
  `apps/api/src/movimientos/lista.repository.ts`, `dto/lista-movimientos-consulta.dto.ts` · Req: RF-050, RF-055, RF-064 · Dep: T127
  ✓ `tipo` omitido devuelve los dos tipos; con valor, solo ese; se combina con el resto de filtros; un valor desconocido responde `400`

- [ ] **T136** [P] · Iconos de la V2
  `apps/web/src/app/shared/iconos.ts`, `packages/shared/src/icono.ts`, `apps/api/test/iconos.spec.ts`, `apps/web/src/app/shared/iconos.spec.ts` · Req: RF-051, RN-018 · Dep: T113, T130
  ✓ Los 34 iconos de `DESIGN.md` §10 dibujados en el estilo del apartado: trazo de 1,75 px salvo la anilla del llavero, a 1,1 px; la etiqueta de Ventas sin símbolo de moneda. **Dos pruebas** (`plan.md` §10.8): los códigos de `icono.ts` coinciden con `d_icono`, y las claves de la constante con `icono.ts`

- [ ] **T137** [P] · Importe con signo
  `apps/web/src/app/shared/importe.pipe.ts` · Req: RF-039, Principio III · Dep: T129
  ✓ Con la opción de signo: `+` si es positivo, `−` (U+2212) si es negativo y sin signo si es cero, **operando sobre la cadena, sin convertirla a número**; sin la opción, igual que en la V1

- [ ] **T138** · Almacén con tipo y resumen del mes y del año
  `apps/web/src/app/features/movimientos/movimientos.store.ts` (antes `gastos.store.ts`) · Req: RF-033, RN-003 · Dep: T129, T134
  ✓ Pide el resumen del mes y del año en curso con las fechas del dispositivo; lo recalcula tras cada alta, edición y baja; guarda el filtro de tipo

- [ ] **T139** · Tarjeta de indicadores
  `apps/web/src/app/features/movimientos/dashboard/` · Req: RF-030, RF-031, RF-032, RF-036, RF-039 · Dep: T137, T138
  ✓ Según `DESIGN.md` §12.5: ingresos y gastos del mes sin signo, el balance como cifra protagonista con signo y en `on-surface`, y la fila del año; cero en lugar de huecos; en la moneda de la persona

- [ ] **T140** · Señal de tipo en la lista
  `apps/web/src/app/features/movimientos/lista/` · Req: RF-050, RF-051 · Dep: T136, T138
  ✓ Según `DESIGN.md` §12.3: importe sin signo en `on-surface` y, debajo, flecha y palabra del color del tipo; gastos e ingresos mezclados en el orden de la lista

- [ ] **T141** · Filtro de tipo
  `apps/web/src/app/features/movimientos/filtros/` · Req: RF-045, RF-055, RF-057, RF-064 · Dep: T135, T138
  ✓ Tres chips encima de la lista, fuera de la hoja de filtros (`DESIGN.md` §12.6); cambiarlo reinicia la lista; los selectores de categoría del filtro pasan al árbol del tipo elegido, y con «Todos» muestran los dos árboles distinguibles; sin resultados, el «sin coincidencias» de siempre

- [ ] **T142** · Botón de alta con dos opciones
  `apps/web/src/app/features/movimientos/dashboard/` · Req: RF-034, RF-037, CE-002 · Dep: T138
  ✓ Según `DESIGN.md` §12.7: dos `<button>` reales de al menos 44 px; el icono pasa de `+` a `×`; se cierra al pulsarlo de nuevo, al tocar fuera y con Escape; cada opción abre el alta con su tipo

- [ ] **T143** · Formulario de alta con tipo fijado
  `apps/web/src/app/features/movimientos/formulario/` · Req: RF-070, RF-071, RF-080, RF-081, RF-082 · Dep: T132, T142
  ✓ Título «Nuevo gasto» o «Nuevo ingreso» con su flecha (`DESIGN.md` §12.8); el tipo no se puede cambiar; los selectores ofrecen solo el árbol de ese tipo; no hay opción de crear categorías; registrar un ingreso funciona de punta a punta

- [ ] **T144** · Estado vacío «Sin movimientos»
  `apps/web/src/app/features/movimientos/lista/vacio.component.ts` · Req: RF-040, RF-041, RF-042, RF-043, RF-044 · Dep: T141, T142
  ✓ Solo sin ningún movimiento de ningún tipo, decidido con la primera carga sin filtros (`plan.md` §8.5); búsqueda y filtros, también el de tipo, deshabilitados; la única acción es el botón de alta con sus dos opciones; sin movimientos en el mes no es estado vacío

---

## Fase 10 · Lista continua

- [ ] **T145** · Cursor de paginación
  `apps/api/src/movimientos/cursor.ts` · Req: RF-053, RF-067 · Dep: T125
  ✓ Codifica y decodifica en base64url un JSON con `fecha_movimiento`, `created_at` y `cod_publico` (D-20); un cursor mal formado o manipulado responde `400`, nunca `500`

- [ ] **T146** · Consulta de lista por cursor
  `apps/api/src/movimientos/lista.repository.ts` · Req: RF-050, RF-052, RF-053, RF-056, RF-058, RF-064, RF-067 · Dep: T135, T145
  ✓ Ordena por **los tres criterios** y continúa con una comparación de tupla sobre ellos, parametrizada; pide 21 filas para devolver 20 y `siguienteCursor` es `null` al final; sin desplazamiento ni total

- [ ] **T147** · Prueba de paginación
  `apps/api/test/paginacion.spec.ts` · Req: RF-067, CE-010 · Dep: T146
  ✓ Con muchos movimientos de la misma fecha y el mismo `created_at`, y con altas, duplicados y bajas entre bloques, ningún movimiento existente se repite ni se omite (`plan.md` §10.5)

- [ ] **T148** · Almacén con cursor y generaciones
  `apps/web/src/app/features/movimientos/movimientos.store.ts` · Req: RF-053, RF-057, RF-058, RF-066 · Dep: T138, T146
  ✓ Acumula bloques con `siguienteCursor`; una respuesta de una generación anterior se descarta y cargar el bloque siguiente no abre generación (EM-031); cambiar búsqueda o filtros reinicia; tras alta, edición o baja vuelve al primer bloque sin filtros; se reinicia al cerrar sesión (EM-032)

- [ ] **T149** · Carga continua
  `apps/web/src/app/features/movimientos/lista/lista.component.ts` · Req: RF-053 · Dep: T148
  ✓ Un centinela vigilado con `IntersectionObserver` pide el bloque siguiente cuando entra en pantalla, hay cursor y no hay otra carga en vuelo; sin botón ni dependencias; los bloques anteriores no se descartan

- [ ] **T150** [P] · Cabecera de día
  `apps/web/src/app/shared/fechas.ts` · Req: RF-068 · Dep: —
  ✓ `formatearCabeceraDia('2026-10-24')` devuelve `24 oct 2026`, operando sobre la cadena y con meses abreviados propios (D-28), sin desfase por zona horaria

- [ ] **T151** · Lista agrupada por día
  `apps/web/src/app/features/movimientos/lista/` · Req: RF-068, RF-069 · Dep: T149, T150
  ✓ Un `computed` agrupa los consecutivos; una tarjeta por día con su cabecera `<h3>` encima, sin totales (`DESIGN.md` §12.4); un día partido entre dos bloques se pinta en un solo grupo

---

## Fase 11 · Categorías propias, backend

- [ ] **T152** · Tipos compartidos de categoría
  `packages/shared/src/categoria.ts`, `api.ts`, `catalogo.ts` · Req: Principio V · Dep: T123
  ✓ `Categoria`, `CategoriaPropia` (con `tieneMovimientosEnRama`), `CategoriaPropiaEntrada`, `SubcategoriaEntrada`, `CategoriaPropiaActualizacion`, `CategoriaPropiaEliminacion`, `ResultadoEliminacionCategoria` e `Icono`, con los nombres del contrato; los códigos `CATEGORIA_NO_VALIDA`, `CATEGORIA_DESACTIVADA`, `NOMBRE_REPETIDO` y `LIMITE_CATEGORIAS` en la envoltura de error

- [ ] **T153** [P] · Ruta de iconos
  `apps/api/src/catalogos/` · Req: RF-155, RF-161, RN-018 · Dep: T113, T152
  ✓ `GET /iconos` devuelve los 34 en su orden, sin sesión, con la misma caché y el mismo `ETag` que el resto de catálogos

- [ ] **T154** · Módulo de categorías y bloqueo por persona
  `apps/api/src/categorias/categorias.module.ts`, `categorias.repository.ts` · Req: RN-017 · Dep: T120, T152
  *(Nota de revisión de T154, H-03: el bloqueo pasa de `FOR UPDATE` a `FOR NO KEY UPDATE`, que no choca con las claves foráneas hacia `f_usuario`; ver `research.md` D-26. Se añade al criterio la prueba que lo comprueba)*
  ✓ Toda escritura corre en una transacción que empieza con `SELECT 1 FROM f_usuario WHERE id_user = $1 FOR NO KEY UPDATE` (D-26); **una prueba comprueba que, con esa transacción abierta, un alta de movimiento de la misma persona no espera a que termine**; toda consulta filtra por el sujeto del token; ninguna ruta acepta identificador de usuario

- [ ] **T155** · Lista de categorías propias
  `apps/api/src/categorias/categorias.controller.ts`, `categorias.service.ts` · Req: RF-150, RF-151, RF-172, RF-175, RF-176 · Dep: T154
  ✓ `GET /categorias/propias` devuelve solo las de la persona, activas y desactivadas, con `tieneMovimientosEnRama` calculado con un `EXISTS` en la misma consulta

- [ ] **T156** · Reglas de una rama
  `apps/api/src/categorias/categorias.reglas.ts` · Req: RN-004, RN-016, RN-017, RF-156, RF-176 · Dep: T154
  ✓ Probadas una a una: nombre repetido frente a hermanas del sistema y propias activas, sin distinguir mayúsculas ni acentos; 100 por tipo contando las desactivadas; tres niveles como máximo; madre activa, del mismo tipo, del sistema o propia; una madre ajena se trata como inexistente

- [ ] **T157** · Alta de una rama
  `apps/api/src/categorias/` · Req: RF-155, RF-157, RF-158, RF-159 · Dep: T156
  ✓ `POST /categorias/propias` valida el árbol entero antes de escribir e inserta de la raíz a las hojas; si un nodo falla no se crea ninguno y el mensaje lo nombra; el icono es obligatorio solo si la raíz queda en nivel 1 y se rechaza en cualquier otro nodo

- [ ] **T158** · Renombrar una categoría propia
  `apps/api/src/categorias/` · Req: RF-160, RF-162, RN-016 · Dep: T156
  ✓ `PATCH` con `dscCategoria` aplica la regla de hermanas; un `codCategoria` del sistema o ajeno responde `404`, de modo que las del sistema no se pueden modificar

- [ ] **T159** · Mover una categoría propia
  `apps/api/src/categorias/` · Req: RF-161, RN-018, RN-019 · Dep: T158
  *(Nota de revisión de T115, M-01: el disparador de jerarquía no vuelve a comprobar las hijas, así que la coherencia de la rama al mover depende de esta tarea; ver `data-model.md` §7.2. Se añade al criterio la prueba que lo comprueba)*
  ✓ Rechaza superar el nivel 3, cambiar de tipo, una madre desactivada y una madre de la propia rama; al pasar a nivel 1 exige `codIcono` y al dejarlo lo descarta y no lo admite; actualiza `cod_padre`, `nivel` y `cod_icono` de la raíz y el `nivel` de la rama; los movimientos no se tocan. **Una prueba mueve una rama de tres niveles hacia arriba y hacia abajo y comprueba el `nivel` de cada descendiente en la base**

- [ ] **T160** · Reactivar una categoría propia
  `apps/api/src/categorias/` · Req: RF-173 · Dep: T158
  ✓ `activo: true` reactiva toda la rama; con la madre desactivada responde `409 CATEGORIA_DESACTIVADA`; si un nombre de la rama choca con una hermana activa, `409 NOMBRE_REPETIDO`; combinada con `dscCategoria` reactiva y renombra en la misma petición

- [ ] **T161** · Eliminar o desactivar una rama
  `apps/api/src/categorias/` · Req: RF-162, RF-165, RF-166, RF-167, RF-168, RF-169, RF-170, RN-020 · Dep: T156
  ✓ Cuenta los movimientos de la rama dentro de la transacción: sin movimientos, la borra de las nietas a la raíz; con movimientos y `recategorizarEn` válido, los pasa todos y la borra; con movimientos y sin destino, desactiva la rama; destino de la rama, de otro tipo o ajeno → `400 CATEGORIA_NO_VALIDA`, desactivado → `409`; si algo falla, no cambia nada

- [ ] **T162** · Prueba de serialización de categorías
  `apps/api/test/categorias.propias.spec.ts` · Req: RN-016, RN-017 · Dep: T157
  ✓ Dos altas simultáneas que superarían juntas el límite, o con el mismo nombre en el mismo lugar, dejan una sola creada y la otra rechazada con su código

- [ ] **T163** · Búsqueda y filtros con categorías propias
  `apps/api/src/movimientos/lista.repository.ts` · Req: RF-054, RF-062, RF-063, RF-065, RF-172, RF-175, RF-176, RN-013 · Dep: T146, T155
  ✓ La búsqueda cubre la descripción y los nombres de la categoría y de todas sus ascendientes, del sistema o propias, activas o desactivadas, sin mayúsculas ni acentos; los filtros van contra las columnas de nivel de la vista e incluyen las descendientes; una categoría ajena en un filtro no devuelve nada

---

## Fase 12 · Mis categorías

- [ ] **T164** · Servicio de categorías
  `apps/web/src/app/core/categorias.service.ts` · Req: RF-170, RF-172, RF-175 · Dep: T152, T155
  ✓ Une las del sistema y las propias y expone signals por tipo: solo activas para alta y edición; activas más desactivadas con movimientos para los filtros; recarga las propias tras cada operación de «Mis categorías» y se vacía al cerrar sesión

- [ ] **T165** · Selectores con categorías propias
  `apps/web/src/app/features/movimientos/categoria-selector/`, `filtros/` · Req: RF-063, RF-071, RF-170, RF-172, RF-175 · Dep: T164
  ✓ Las propias aparecen en su posición de la jerarquía, siguen resolviéndose en memoria sin peticiones, y una desactivada solo aparece en los filtros, con su marca (`DESIGN.md` §12.10)

- [ ] **T166** [P] · Acceso a «Mis categorías»
  `apps/web/src/app/features/perfil/`, `app.routes.ts` · Req: RF-035 · Dep: T164
  ✓ El menú de perfil ofrece datos personales, «Mis categorías» y cerrar sesión; la ruta se carga en perezoso y exige sesión

- [ ] **T167** · Pantalla «Mis categorías»
  `apps/web/src/app/features/categorias/` · Req: RF-150, RF-151 · Dep: T136, T166
  ✓ Según `DESIGN.md` §12.11 y §12.10: secciones de gastos e ingresos, la ruta encima de las que cuelgan del sistema, las hijas sangradas, la píldora «Desactivada» y el menú ⋮ de 44×44 px con las acciones que correspondan; no aparece ninguna categoría del sistema como fila

- [ ] **T168** · Estado vacío de «Mis categorías»
  `apps/web/src/app/features/categorias/` · Req: RF-152 · Dep: T167
  ✓ Sin categorías propias, solo el mensaje informativo y el botón «Crear categoría personalizada», sin listas vacías

- [ ] **T169** · Formulario de alta de una rama
  `apps/web/src/app/features/categorias/formulario/` · Req: RF-155, RF-156, RF-157, RF-158, RF-159 · Dep: T153, T157, T167
  ✓ Pide tipo, nombre, madre opcional e icono por ese orden; la rejilla de 34 iconos solo aparece si la raíz queda en nivel 1; las subcategorías con `FormArray` anidado solo ofrecen los niveles que caben; `NOMBRE_REPETIDO` y `LIMITE_CATEGORIAS` se muestran bajo el campo correspondiente sin perder lo escrito

- [ ] **T170** · Renombrar desde «Mis categorías»
  `apps/web/src/app/features/categorias/` · Req: RF-160 · Dep: T158, T167
  ✓ Renombrar actualiza la pantalla y los selectores; un nombre repetido se explica en el propio diálogo

- [ ] **T171** · Mover desde «Mis categorías»
  `apps/web/src/app/features/categorias/` · Req: RF-161 · Dep: T159, T167
  ✓ Solo ofrece destinos válidos; si la categoría pasa a nivel 1 pide el icono antes de guardar; si deja de serlo avisa de que su icono se descarta

- [ ] **T172** · Eliminar en dos pasos
  `apps/web/src/app/features/categorias/` · Req: RF-165, RF-166, RF-167, RF-168, RF-169 · Dep: T161, T167
  ✓ Sin movimientos en la rama, el diálogo normal de confirmación; con movimientos, los dos diálogos de `DESIGN.md` §12.11, con «Pasar y eliminar» inactivo hasta elegir un destino válido; el mensaje final dice si la rama se ha borrado o desactivado

- [ ] **T173** · Reactivar desde «Mis categorías»
  `apps/web/src/app/features/categorias/` · Req: RF-173 · Dep: T160, T167
  ✓ Solo se ofrece si la madre está activa; ante `NOMBRE_REPETIDO` pide un nombre nuevo y repite la petición con él

- [ ] **T174** [P] · Aviso de la baja de cuenta
  `apps/web/src/app/features/perfil/baja/baja-cuenta-modal.component.ts` · Req: RF-120 · Dep: —
  ✓ El aviso dice que se eliminan todos los movimientos y todas las categorías propias, y que no se puede deshacer

---

## Fase 13 · Detalle, edición y duplicado

- [ ] **T175** · Edición con cambio de tipo
  `apps/api/src/movimientos/movimientos.service.ts`, `dto/actualizar-movimiento.dto.ts` · Req: RF-092, RF-093, RF-098, RF-099 · Dep: T127
  ✓ Cambiar el tipo exige una categoría del árbol nuevo; la categoría solo se comprueba como activa si cambia, de modo que una desactivada se conserva; una edición sin cambios reales no escribe y no toca `updated_at`

- [ ] **T176** · Duplicado de un movimiento
  `apps/api/src/movimientos/` · Req: RF-140, RF-141, RF-143 · Dep: T126
  ✓ `POST /movimientos/{codPublico}/duplicado` copia tipo, descripción, importe y categoría con la fecha recibida, validada como en el alta, y un `codPublico` nuevo; categoría desactivada → `409`; original inexistente o ajeno → `404`

- [ ] **T177** · Detalle por niveles
  `apps/web/src/app/features/movimientos/formulario/` · Req: RF-090 · Dep: T165
  ✓ En consulta se ven el tipo y solo los niveles de categoría asignados; todos los campos, no modificables

- [ ] **T178** · Edición con los tres niveles y cambio de tipo
  `apps/web/src/app/features/movimientos/formulario/` · Req: RF-091, RF-092, RF-098 · Dep: T175, T177
  ✓ En edición se ven siempre los tres selectores; los chips de `DESIGN.md` §12.8 cambian el tipo, vacían los selectores y pasan al otro árbol, y no se puede guardar sin elegir categoría

- [ ] **T179** · Categoría desactivada en detalle y edición
  `apps/web/src/app/features/movimientos/formulario/` · Req: RF-099, RF-171 · Dep: T178
  ✓ La categoría desactivada se muestra con su píldora y se conserva al guardar si no se toca; al cambiarla, solo se ofrecen activas

- [ ] **T180** · Duplicar desde el menú de acciones
  `apps/web/src/app/features/movimientos/lista/` · Req: RF-060, RF-140, RF-142, RF-144, CE-009 · Dep: T148, T176
  ✓ «Duplicar» antes de «Eliminar» en el menú, con la fecha del dispositivo; tras duplicar, la lista vuelve al primer bloque **conservando** búsqueda y filtros y los indicadores se recalculan; una segunda pulsación mientras la primera está en curso no crea otra copia

- [ ] **T181** · Duplicar deshabilitado
  `apps/web/src/app/features/movimientos/lista/` · Req: RF-143 · Dep: T179, T180
  ✓ Con la categoría desactivada, la opción aparece deshabilitada con el motivo debajo (`DESIGN.md` §12.9); si el servidor responde `409` igualmente, la lista se recarga

---

## Fase 14 · Cierre

Como en la V1, las primeras tareas verifican **principios de la constitución**,
no funcionalidades. Son obligatorias.

- [ ] **T182** · Prueba de aislamiento ampliada
  `apps/api/test/aislamiento.spec.ts` · Req: RF-133, RF-176, CE-004, Principio I · Dep: T163, T181
  ✓ **Para cada ruta** que devuelve o modifica datos (`plan.md` §10.1), A no alcanza los de B: movimientos por `codPublico`, incluido el duplicado; categorías propias en todas sus rutas y como categoría de un movimiento, madre, destino de recategorización y filtro; `GET /categorias` no devuelve ninguna propia

- [ ] **T183** [P] · Prueba de exactitud de importes
  `apps/api/test/importes.spec.ts` · Req: CE-003, RN-015, Principio III · Dep: T134
  ✓ Ingresos, gastos y balance con decimales conflictivos, exactos al céntimo de la base a la respuesta, **incluido un balance negativo**

- [ ] **T184** [P] · Prueba de borrado en cascada
  `apps/api/test/cascada.spec.ts` · Req: RF-122, RF-123, RF-124 · Dep: T161
  ✓ Tras la baja de una persona con movimientos y categorías propias no queda ninguna fila asociada, tampoco en `d_categoria`, y el correo queda libre

- [ ] **T185** [P] · Prueba del identificador interno
  `apps/api/test/identificador.spec.ts` · Req: RF-136 · Dep: T176
  ✓ Ninguna respuesta de ninguna ruta contiene `idMovimiento` ni `id_movimiento` (`plan.md` §10.6)

- [ ] **T186** [P] · Ciclo de tokens sin regresiones
  `apps/api/test/sesion.spec.ts` · Req: RF-024, RF-025, RF-026, RF-027 · Dep: T132
  ✓ La prueba de la V1 pasa sin modificarla

- [ ] **T187** · Escenarios de aceptación automatizados
  `apps/api/test/`, `apps/web/src/` · Req: CE-008 · Dep: T182
  ✓ Cada escenario de las historias P1 y P2 de `spec.md` tiene al menos una prueba automatizada que pasa; la correspondencia queda en `plan.md` §12

- [ ] **T188** · Medición de los criterios de uso
  `apps/web/` · Req: CE-001, CE-002, CE-006, CE-009 · Dep: T181
  ✓ Registrado con evidencias: primer movimiento en menos de 2 minutos desde la presentación; alta de gasto o ingreso en 6 interacciones como máximo; pantalla principal en menos de 2 segundos con 500 movimientos; duplicar en 2 interacciones como máximo

  **Constancia de medición con navegador real (2026-11-02, revisión F14):**
  Edge headless `156.0.4314.58` (Chromium), Windows, viewport 360×900,
  escala 1, web de desarrollo en `http://localhost:4200`, API local en
  `http://localhost:3000/api` y PostgreSQL 17 de `app-gastos-db`. Cuenta
  exclusiva de medición, inicialmente sin movimientos. Automatización CDP sin
  mocks; pulsaciones mediante eventos nativos de ratón, escritura mediante
  `Input.insertText` y selección nativa actualizada con evento `change`.

  | Criterio | Método y resultado observado | Conclusión |
  |---|---|---|
  | CE-001 | Cronómetro monotónico desde la presentación ya visible: Crear cuenta → correo, contraseña, nombre, país ES y moneda EUR → Crear cuenta → alta de gasto con importe `12,34`, descripción y categoría Hogar → Guardar. Registro completado a los 527 ms; primer movimiento visible en la lista a los **1.002 ms**. Sin llamadas directas a la API para ese registro ni ese primer movimiento. | Recorrido técnico inferior a 120 s. **No acredita la parte humana**: no se ha observado a una persona sin cuenta previa y sin ayuda externa; la automatización conoce los campos y no mide lectura, decisión ni tecleo humano. CE-001 no se da por plenamente comprobado. |
  | CE-002 | Repetido desde el panel para **gasto e ingreso**: 1. abrir menú de alta; 2. elegir tipo; 3. introducir importe; 4. introducir descripción; 5. elegir categoría de nivel 1 (Hogar / Trabajo); 6. guardar. Se conserva la fecha de hoy y no se eligen niveles opcionales. Ambos aparecen en la lista tras guardar. Una introducción de campo o elección cuenta como una interacción lógica, no como cada tecla individual. | **6 interacciones** en ambos recorridos mínimos, incluida la elección del tipo. No se extrapola a recorridos con fecha distinta o subcategorías opcionales. |
  | CE-006 | Tras los dos movimientos anteriores y un duplicado, se crean otros 497 por `POST /movimientos`. Recuento por paginación de la API y consulta SQL `count(m.id_movimiento)` agrupada por la cuenta de prueba: **500**. Cinco navegaciones completas a `/movimientos`, caché HTTP desactivada, sin limitación artificial de CPU/red. Tiempo desde `navigationStart` hasta indicadores y primer bloque de 20 filas visibles, seguido de dos `requestAnimationFrame`: **480, 391, 367, 373 y 379 ms**; balance mostrado `+13,57 €`. | Las cinco muestras son inferiores a **2.000 ms** (máximo 480 ms). Se mide la pantalla inicial, no descargar las 500 filas; entorno local de desarrollo, no rendimiento de producción ni de una red móvil. |
  | CE-009 | Desde la lista: 1. abrir «Acciones de movimiento»; 2. pulsar «Duplicar». Sin confirmación intermedia. La lista pasa de dos a tres movimientos tras la respuesta del servidor. | **2 interacciones**. |

  Criterio de terminación **parcialmente comprobado**: quedan registradas las
  cuatro mediciones técnicas, pero falta la observación humana de CE-001.
  No se marca la casilla ni se presenta ese extremo como validado.

  **Decisión de la responsable (2026-11-02, revisión F14 H-01):** CE-001 se
  acepta en la V2 **con reserva**, solo con la medición técnica anterior. La V2
  no se publica (S-06) y no hay personas usuarias reales que observar. La
  observación de una persona sin cuenta previa y sin ayuda externa queda
  pendiente para antes de la primera versión publicada, y está registrada en
  `specs/003-gastos-V3/pendientes-futuras-versiones.md` §2. Con esta reserva,
  el criterio de T188 se da por cerrado.

- [ ] **T189** · Revisión responsive
  `apps/web/` · Req: RF-134, RF-135, CE-005, Principio VI · Dep: T181
  ✓ Todas las pantallas, incluidas las nuevas, utilizables a 360 px y a 1280 px sin desbordamientos; toda acción con cursor y con dedo, con objetivos de 44 px; medición con navegador real registrada como en T105

  **Constancia de medición con navegador real (2026-11-02, revisión F14):**
  Edge headless `156.0.4314.58`, Chromium real, no jsdom. Mismos servicios
  locales que T188, con cuentas exclusivas de prueba, movimientos y ramas de
  categorías propias de tres niveles, de gasto e ingreso, activas y desactivadas.
  Viewports **360×900 y 1280×900**, escala 1. Se repite el recorrido en las
  cuatro combinaciones de anchura y entrada: ratón y toque emulado CDP
  (`Input.dispatchMouseEvent` / `Input.dispatchTouchEvent`).

  Medidas con `getBoundingClientRect()` tras cargar la vista y las fuentes;
  comprobación de `document.documentElement.scrollWidth <= innerWidth`, de
  controles visibles de al menos 44×44 y de alcance mediante desplazamiento
  y `elementFromPoint()` en su centro. En un modal o menú se comprueban sus
  controles, no el fondo intencionadamente bloqueado. Las barras de
  desplazamiento de Windows reservan 15 px: el documento mide 345 o 360 px
  en móvil y 1265 o 1280 px en escritorio, siempre sin desbordamiento global.
  Medidas siguientes en píxeles CSS, ancho×alto; los intervalos reflejan esa
  reserva y los distintos estados, no estimaciones a partir de clases CSS.

  | Pantalla o estado medido | 360 px | 1280 px |
  |---|---|---|
  | `/`, presentación | Acciones 320×48 | Acciones 448×48 |
  | `/login` | Volver y visibilidad 44×44; campos y entrar 320×48; enlace crear 75,55×44 | Campos y entrar 448×48; volver, visibilidad y enlace con los mismos mínimos |
  | `/registro` | Campos y crear 320×48; volver y visibilidad 44×44; enlace entrar 49,86×44 | Campos y crear 448×48; demás mínimos iguales |
  | `/movimientos`, panel con lista | Perfil, búsqueda, filtros y acciones de fila 44×44; fila accionable 241×48; FAB 56×56 | Fila accionable 408×48; demás controles iguales |
  | Panel sin movimientos | Búsqueda, filtros y chips visibles deshabilitados; perfil 44×44 y FAB 56×56 | Mismos mínimos, sin acciones inaccesibles |
  | Menú de alta | Ingreso 115,27×44; gasto 103,75×44 | Mismas medidas |
  | Alta de **gasto e ingreso** | Volver 44×44; cancelar 84,97×44; importe 242,91×44; descripción/fecha 286×46; categoría principal 246×46; guardar 320×48 | Importe 394,91×44; descripción/fecha 438×46; categoría principal 398×46; guardar 472×48 |
  | Detalle de movimiento | Campos bloqueados; editar 320×48; eliminar 320×44; volver 44×44 | Editar 472×48; eliminar 472×44; volver 44×44 |
  | Edición de movimiento | Chips de tipo 147,5–149,5×44; campos 271×46; guardar 305×48; cancelar 305×44 | Chips 231–233×44; campos 438×46; guardar 472×48; cancelar 472×44 |
  | Buscador con texto y sin coincidencias | Campo 114,03×46; borrar 44×44; cancelar 84,97×44; limpiar filtros 172,47×44 | Campo 281,03×46; borrar y otras acciones con los mismos mínimos |
  | Hoja de filtros | Fechas 120,5×46; categoría 271×46; cerrar 44×44; limpiar 68,97×44; aplicar 305×48 | Fechas 204×46; categoría 438×46; aplicar 472×48; cierre y limpieza iguales |
  | Menú de movimiento | Duplicar/eliminar 160×44; duplicar deshabilitado cuando su categoría está desactivada | Mismas medidas |
  | Confirmación de eliminar movimiento | Cancelar/eliminar 257×48 | Cancelar 92,97×48; eliminar 86,38×48 |
  | `/perfil`, consulta | Volver 44×44; acciones de cuenta 305×56 | Volver 44×44; acciones 440×56 |
  | Edición de perfil, con cambios | Campos 288×48; cancelar/guardar 154×48 | Campos 408×48; cancelar 92,97×48; guardar 148,63×48 |
  | Cambio de contraseña | Cerrar 44×44; campos 257×48; visibilidad 44×48; cancelar/guardar 122,5×48 | Campos 312×48; cancelar/guardar 150×48; cierre y visibilidad iguales |
  | Baja de cuenta | Campo y acciones 257×48; visibilidad 44×48 | Campo y acciones 312×48; visibilidad 44×48 |
  | `/categorias`, estado vacío | Volver 44×44; crear 254×48 | Volver 44×44; crear 374×48 |
  | «Mis categorías», árbol activo/desactivado, gasto/ingreso | Menús y volver 44×44; crear 305×48; hijas/nietas alcanzables tras desplazar | Menús y volver 44×44; crear 440×48 |
  | Menú de categoría | Renombrar/mover/eliminar/reactivar 174×44 | Mismas medidas |
  | `/categorias/nueva`, raíz con rejilla completa | **34 botones 44×44**, seis columnas; nombre/madre/crear 305×48; tipo 147,5–149,5×44; cancelar 305×44 | Iconos 44×44; nombre/madre/crear 440×48; tipo 215–217×44; cancelar 440×44 |
  | Alta de rama con hija y nieta | Hija 239×44; nieta 225×44; quitar 44×44; añadir hija 153,22×44; añadir nieta 277×44; formulario `clientWidth=scrollWidth=305` | Hija 374×44; nieta 360×44; quitar 44×44; formulario `clientWidth=scrollWidth=440` |
  | Alta bajo categoría del sistema | Sin iconos al elegir madre; hija 254×44; nombre/madre/crear 320×48 | Hija 374×44; nombre/madre/crear 440×48 |
  | Diálogo **renombrar** | Campo y cancelar/guardar 257×48 | Campo y acciones 312×48 |
  | Diálogo **mover**, bajando de nivel 1 | Aviso de descarte de icono; selector y acciones 257×48 | Selector y acciones 352×48 |
  | Diálogo **mover**, subiendo a nivel 1 | Rejilla de 34 objetivos 44×44, cuatro columnas, con desplazamiento vertical; selector/acciones 257×48; sin desbordamiento interno | Seis columnas, objetivos 44×44; selector/acciones 352×48 |
  | Diálogo **eliminar**, sin movimientos | Cancelar/eliminar 257×48 | Cancelar/eliminar 332×48 |
  | Eliminar con movimientos, primer paso | Cerrar 44×44; desactivar y pasar 257×48 | Cerrar 44×44; desactivar y pasar 332×48 |
  | Recategorizar, segundo paso | Selector y acciones 257×48; cerrar 44×44; «Pasar y eliminar» deshabilitado sin destino y habilitado tras elegirlo | Selector y acciones 332×48; cerrar 44×44; misma transición de habilitación |
  | Diálogo **reactivar** tras conflicto real de nombre | Campo y cancelar/reactivar 257×48; acción deshabilitada hasta introducir nombre diferente | Campo y acciones 312×48; misma transición |

  Las cuatro repeticiones terminan sin objetivos menores de 44 px ni centros
  de controles habilitados tapados o fuera del viewport tras desplazarlos.
  Comprobación funcional con **ratón y toque en ambas anchuras**: abrir/cerrar
  buscador, filtros y menús, entrar en alta y edición, añadir/quitar niveles de
  rama, abrir/cancelar los cuatro diálogos y completar renombrado, movimiento
  bajo Hogar, recategorización con eliminación, reactivación con nombre nuevo
  tras un `409` real y eliminación de una rama sin movimientos. Se comprueba la
  desaparición del diálogo y el resultado en la lista, sin mocks de la API.

  La primera pasada detectó y esta tarea corrige: contracción por flexbox del
  botón de borrar búsqueda (30,84/36,61 px) y de cerrar eliminación
  (27,22/34,52 px con nombres largos), desbordamiento de 16 px en la rama con
  nietas y rejilla del diálogo de mover demasiado ancha para su contenedor
  móvil. La repetición registra los valores corregidos de la tabla. El alta
  conserva sus seis columnas; solo el diálogo de mover adapta su rejilla.
  Los excesos locales restantes de 8 px son márgenes negativos intencionados
  de cierres/iconos dentro de las tarjetas, sin scroll horizontal del documento
  ni objetivos cortados; no se confunden con el desbordamiento de las ramas.

  Criterio comprobado para la geometría y operabilidad descritas en Chromium.
  **Límites:** el toque es emulado, no una prueba con un dedo físico; no se
  valida el teclado virtual de un teléfono ni el desplegable de un sistema
  móvil real. Las elecciones de los `<select>` se introducen mediante su valor
  y evento `change`; se mide el control nativo real. No se han confirmado bajas
  de cuenta ni cambios de contraseña en estos recorridos geométricos. M-43 y
  el resto de menores pendientes no se modifican.

- [ ] **T190** [P] · Imágenes de despliegue
  `apps/api/Dockerfile`, `apps/web/Dockerfile` · Req: — (`plan.md` §11) · Dep: T181
  ✓ Las dos imágenes se construyen y la de la API responde en `/api/health` y `/api/health/ready` contra el PostgreSQL local; la V2 no se despliega (S-06)

  **Constancia de construcción y sondas locales (2026-11-02):**
  Se ejecutan desde la raíz `docker build -f apps/api/Dockerfile -t
  app-gastos-api:v2 .` y `docker build -f apps/web/Dockerfile -t
  app-gastos-web:v2 .`, ambos con salida 0. La web incluye los ajustes de T189.

  | Imagen | Identificador y fecha UTC de construcción |
  |---|---|
  | `app-gastos-api:v2` | `sha256:b08a54001d7a218886becc9b98f913b56cbba0ac4668a712ca0357df31a9ee83` · `2026-11-02T10:45:22Z` |
  | `app-gastos-web:v2` | `sha256:0b8aba918f4a0c4ab5c8f229f3af21505ae253db79ba631441862a9bf5b73cf1` · `2026-11-02T10:43:39Z` |

  Se arranca la API recién construida como `app-gastos-api-f14` con `--rm`,
  red `app-gastos_default`, publicación **solo** en `127.0.0.1:3001:3000`,
  `NODE_ENV=production` y `PORT=3000`. Se reutiliza el único `.env` raíz sin
  copiarlo ni registrar sus secretos. Antes se comprueba que su conexión apunta
  a localhost; para el contenedor únicamente se sustituyen host y puerto de
  ambas URL por `app-gastos-db:5432`. No se conecta a Neon ni se ejecutan
  migraciones, resets o siembras durante esta comprobación.

  | Petición con `curl --fail-with-body -sS -i` | Respuesta observada el `2026-11-02T10:46:07Z` |
  |---|---|
  | `http://127.0.0.1:3001/api/health` | **HTTP 200 OK**, `Content-Type: application/json; charset=utf-8`, `Cache-Control: private, no-store`, cuerpo `{"estado":"ok"}` |
  | `http://127.0.0.1:3001/api/health/ready` | **HTTP 200 OK**, mismos encabezados de contenido/caché, cuerpo `{"estado":"ok","bbdd":"ok"}` |

  En ejecución se comprueba la ausencia de los módulos de utillaje `prisma`,
  `typescript` y `@prisma/engines` mediante `require.resolve`. La primera
  ejecución de la imagen previa confirmó `uid=1000(node)`; el Dockerfile
  reconstruido mantiene `USER node`. Tras las sondas se detiene el contenedor
  temporal, que `--rm` elimina, sin parar la base local. Criterio de terminación
  comprobado. **No se ha desplegado nada.**

- [ ] **T191** · Verificación final contra la constitución
  `specs/002-gastos-V2/plan.md` §12, §13 · Req: Todos · Dep: T182–T190
  ✓ Los nueve principios revisados uno a uno con evidencias; deuda técnica de §13 actualizada; sin excepciones pendientes

---

## Trazabilidad

Cada requisito nuevo o modificado de `spec.md` tiene tareas asignadas. Los que
**se mantienen** de la V1 los cubren las tareas T001–T109 y los vigilan sus
pruebas, que tienen que seguir pasando en cada fase.

| Requisitos | Grupo | Tareas |
|---|---|---|
| RF-010, RF-011 (retirado) | Alta de cuenta sin sexo | T119, T121, T124, T131 |
| RF-030 a RF-039 | Panel, indicadores y alta | T133, T134, T137 a T139, T142 |
| RF-040 a RF-045 | Estado vacío | T141, T144 |
| RF-050 a RF-069 | Lista, carga continua, búsqueda y filtros | T132, T135, T140, T141, T145 a T151, T163, T165, T180 |
| RF-070 a RF-082 | Alta de movimiento | T127, T132, T143 |
| RF-090 a RF-099 | Detalle, edición y baja | T126, T175, T177 a T179 |
| RF-100, RF-104 | Perfil sin sexo | T124, T131 |
| RF-120, RF-122 | Baja de cuenta con categorías propias | T174, T184 |
| RF-133, RF-136 | Transversales | T112, T126, T182, T185 |
| RF-140 a RF-144 | Duplicado | T176, T180, T181 |
| RF-150 a RF-162 | Mis categorías: alta, renombrar y mover | T155 a T159, T166 a T171 |
| RF-165 a RF-176 | Eliminar, desactivar, reactivar y uso | T155, T160, T161, T163 a T165, T172, T173, T179 |
| RN-003, RN-009, RN-012 a RN-015 | Reglas de movimiento e importes | T111, T116, T127, T133, T138, T163, T183 |
| RN-004, RN-005, RN-016 a RN-022 | Reglas de categorías e iconos | T113, T115, T117, T122, T136, T156, T159, T162 |
| RN-011 | Solo cambia la redacción; nada que implementar | — |
| CE-001 a CE-010 | Criterios de éxito | T147, T182, T183, T187 a T189 |
| Principios I a IX | Constitución | T118, T120, T122, T123, T137, T182, T183, T189, T191 |

---

## Notas de ejecución

**El orden importa dentro de cada fase, no entre tareas marcadas [P].** Las
migraciones son la excepción: no llevan [P] porque Prisma las ordena por su
fecha de creación, y tienen que crearse en el orden de `data-model.md` §11.2.

**T110 es irreversible.** `prisma migrate reset` borra la base local entera,
usuarios de prueba incluidos. Se pregunta antes de ejecutarlo, aunque esta tarea
ya diga que hay que hacerlo (`AGENTS.md`).

**La fase 8 es la más ingrata**: veintitrés tareas para acabar donde se estaba.
Es el precio de renombrar con historial y de cambiar el esquema antes de añadir
nada encima. Al cerrarla, la V1 tiene que seguir funcionando igual.

**Al terminar T144 ya se registran ingresos** y el panel enseña el balance. Las
fases 10 a 13 añaden volumen, categorías propias y gestión, pero el cambio
principal de la V2 ya existe. Si hubiera que recortar alcance, se recorta por el
final, y se registra (Principio IX).

**Deuda que se revisa por el camino** (`plan.md` §13), sin tarea propia: el
`apps/web/vitest.config.ts` sin uso (EM-019) se revisa en la primera tarea que
toque las pruebas de la web; la autorrelación de Prisma con clave compuesta, en
T115. Si resolver cualquiera de las dos exige trabajo fuera de su tarea, se
señala antes de hacerlo.

**T182 no es una tarea más.** Como T101 en la V1, verifica que nadie puede ver
los datos de otra persona, ahora también sus categorías.
