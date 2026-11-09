# Sesiones de la V3

Lo lee la skill `construir-sesion` (apartado 1), con la V3 como versión activa
en `flujo-desarrollo/flujo.config.json`. Las rutas son relativas al
repositorio. Las fases van de la 15 a la 19 y las tareas de T192 a T225
(`specs/003-gastos-V3/tasks.md`).

**Documentos de cambios** (DP-70). Los de `specs/003-gastos-V3/` solo recogen
lo que cambia respecto a `specs/002-gastos-V2/`. Lo que no aparece en la V3
sigue vigente en la V2: búscalo allí antes de suponer que no existe.
`data-model.md`, el contrato y los catálogos JSON son los de la V2.

**En toda la V3:** ninguna migración, ningún cambio en el contrato del API y
ninguna dependencia nueva. Si una tarea parece necesitar algo de eso, para y
díselo a la persona.

| Sesión | Tareas | Fase | Puntos de control | ¿Cierra fase? |
|---|---|---|---|---|
| 1 | T192–T197 | 15 | T196 | **Sí, fase 15** |
| 2 | T198–T203 | 16 | T201 | **Sí, fase 16** |
| 3 | T204–T209 | 17 | T204 | **Sí, fase 17** |
| 4 | T210–T214 | 18 | T212 | No |
| 5 | T215–T218 | 18 | — | **Sí, fase 18** |
| 6 | T219–T225 | 19 | — | **Sí, fase 19** |
| 7 | Registro de menores | — | — | Cierra la V3 |

---

## Sesión 1 · Fase 15, fiabilidad de la base (T192–T197)

**Leer:** `specs/003-gastos-V3/plan.md` §3.1 y §7, y `research.md` de la V3,
D-32 y D-33.

- **T192 solo mide.** No cambies código: anota debajo de la tarea las
  duraciones y el número total de pruebas de la API.
- T193: `esquema.spec.ts` en su propio proyecto de Vitest, **después** del
  resto y sin otros ficheros a la vez. El total de pruebas no baja. Subir el
  límite de 90 s no es la solución; solo se toca si T192 lo justifica.
- T193 necesita **cinco ejecuciones seguidas** sin fallo.
- T194: anota el número de pruebas de la web antes y después.
- Configuración inyectable con un proveedor **propio**: sin `@nestjs/config`.
  `validarEntorno()` se sigue llamando una sola vez, en `main.ts`.
- T196 toca la sesión. Antes de empezar, anota cuántas pruebas hay de env,
  cookies, token, refresco y sesión: al terminar no pueden ser menos.

## Sesión 2 · Fase 16, infraestructura local (T198–T203)

**Leer:** `specs/003-gastos-V3/plan.md` §5 y §6, y `research.md` de la V3,
D-29, D-30, D-31 y la revisión de D-10.

- No añade funcionalidad: lo mismo, pero llamando a la API por `/api` y
  pudiendo levantarse entera en Docker.
- Ninguna dirección absoluta de la API en el frontend.
- El proxy de `ng serve` reenvía `/api` a `localhost:3000` **sin** `xfwd`. El
  `.env` de desarrollo **no cambia**: `TRUST_PROXY` sigue en `0`.
- **T199 es un commit de solo renombrado** (`git mv` de `nginx.conf` a
  `nginx.conf.template`). La adaptación, en T200.
- La plantilla de nginx conserva las reglas de caché y de SPA existentes.
- La composición completa reutiliza el servicio y el volumen de base de
  `docker-compose.yml`, que no se toca. Sin segundo `.env`.
- `TRUST_PROXY=1` **solo** en la composición completa, servicio `api`.
- La imagen de la API no migra ni siembra (EM-024, fuera de la V3).
- El script de T202 hay que **verlo fallar** desactivando la poda, y volver a
  dejarla. Esa prueba no se commitea.

## Sesión 3 · Fase 17, movimientos (T204–T209)

**Leer:** `DESIGN.md` §13.2, §13.3, §13.4 y §13.9, `specs/003-gastos-V3/plan.md`
§4.1 a §4.3, y `research.md` de la V3, D-34 y D-35.

- Ruta `/movimientos/:codPublico/editar`. Un movimiento inexistente o ajeno
  responde **exactamente igual** que en el detalle.
- El origen de la edición viaja en el estado de la navegación, no en la URL.
- Guardar vuelve **siempre** a la pantalla principal. Cancelar vuelve al
  detalle solo si se entró desde él; en cualquier otro caso, incluida la
  recarga, a la pantalla principal (RF-181).
- El botón «Editar» del detalle pasa a navegar a la ruta de edición.
- Menú **Editar · Duplicar · Eliminar**; Editar habilitado también con la
  categoría desactivada.
- El botón de volver arriba **no toca el store ni lanza peticiones**. Se oculta
  con el menú de alta abierto.
- La × que se oculta es la **del navegador**; la gris es la nuestra. El campo
  sigue siendo `type="search"`.

## Sesión 4 · Fase 18, denominaciones y madre (T210–T214)

**Leer:** `DESIGN.md` §13.1, §13.6 y §13.7, `specs/003-gastos-V3/plan.md` §4.4
y §4.5, y `research.md` de la V3, D-36.

- Grupo / Categoría / Subcategoría es **solo de interfaz** (RN-023). Nada de
  renombrar `nivel1`, `codCategoria` ni tipos de `packages/shared`.
- Los nombres de nivel salen de la constante del frontend. Los textos exactos,
  de las tablas de `DESIGN.md` §13.1: se copian, no se reescriben.
- Los títulos genéricos («Renombrar categoría», «Mover categoría»…) no
  cambian.
- El componente de madre emite un único `codPadre` o `null`. El backend no
  cambia.
- El segundo selector **aparece** al elegir grupo (excepción a `DESIGN.md`
  §8); cambiar o quitar el grupo lo vacía.
- En «Mover» se conserva la petición de icono al pasar a grupo y su descarte
  al dejar de serlo.

## Sesión 5 · Fase 18, cabecera y árbol (T215–T218)

**Leer:** `DESIGN.md` §13.5 y §13.8, y `specs/003-gastos-V3/plan.md` §4.6.

- La cabecera de «Nueva categoría», igual que la de «Mis categorías», con el
  título centrado.
- **Todas** las filas con el icono del nivel 1 de su rama; las de nivel 2 y 3,
  con la ruta completa encima. Sin sangrado.
- Al entrar, todo plegado. El plegado vive en el componente: **ni servicio, ni
  `localStorage`, ni `sessionStorage`**.
- Plegar una fila oculta todo lo desplegado debajo.
- Tras crear o mover, se despliega lo necesario para ver la categoría
  afectada.

## Sesión 6 · Fase 19, cierre (T219–T225)

**Leer:** `specs/constitution.md` completo y `specs/003-gastos-V3/plan.md` §8.

- T219: cada escenario nuevo (HU-3 8 a 10, HU-4 8, HU-6 9 a 11) con al menos
  una prueba que pase, y la correspondencia anotada.
- T220 se mide en navegador real, a 360 y a 1280 px; anota el método y lo que
  no has podido comprobar.
- **Parada en T223.** Prepara en T222 el guion y la plantilla de la
  observación de CE-001 y **para**: T223 la hace la persona responsable con
  alguien real. No la simules ni la sustituyas por una medición automatizada.
  No sigas con T224 hasta que te diga que la plantilla está rellena.
- T224 rehace `plan.md` §8 con evidencias reales.
- T225 retira del inventario de pendientes solo los seis puntos cerrados. La
  observación de CE-001 se queda, actualizada, porque se hizo en emulación.

## Sesión 7 · Hallazgos menores

**Leer:** `specs/003-gastos-V3/revisiones-v3/menores-V3.md` y, para cada fila,
el informe de su columna Informe.

- Solo después de que la sesión 6 haya quedado aprobada.
- El procedimiento está en el apartado 8 de la skill `construir-sesion`.
- Cada corrección en el commit de la tarea afectada, con `(revisión menores)`.
  No es alcance nuevo: no hay tareas nuevas en `tasks.md`.
- Un menor que ya no aplica se marca, no se «arregla».
- Cada corrección lleva sus pruebas en el mismo commit.
- Si el registro es largo, la persona puede partir la sesión en bloques; solo
  el último lanza `verificacion menores`.
