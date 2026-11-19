# Sesiones de la V4

Lo lee la skill `construir-sesion` (apartado 1), con la V4 como versión activa
en `flujo-desarrollo/flujo.config.json`. Las rutas son relativas al
repositorio. Las fases van de la 20 a la 26 y las tareas de T226 a T269
(`specs/004-gastos-V4/tasks.md`).

**Documentos de cambios** (DP-70, DP-75). Los de `specs/004-gastos-V4/` solo
recogen lo que cambia respecto a la V3 (`specs/003-gastos-V3/`), que a su vez se
apoya en la V2 (`specs/002-gastos-V2/`). Lo que no aparece en la V4 búscalo en
la V3 y en la V2 antes de suponer que no existe. **Excepción: `DESIGN.md`
3.0.0 está completo** y es la referencia de todo lo visual, textos incluidos
(§11). Las maquetas de `specs/004-gastos-V4/maquetas/` son referencia, no
vinculantes.

**En toda la V4:**

- Solo se toca el frontend: ni `apps/api/`, ni `packages/shared/`, ni
  migraciones, ni contrato. Si una tarea parece necesitarlo, para y díselo a la
  persona.
- Dependencias: solo las de `plan.md` §1, con versión exacta, en T226 y T227.
- Lo que tocas pasa a los tokens nuevos; nunca añadas un uso de un token
  heredado. Sin valores arbitrarios.
- Cada pantalla se comprueba a 360, 1024 y 1280 px, con teclado y con
  movimiento reducido.

| Sesión | Tareas | Fase | Puntos de control | ¿Cierra fase? |
|---|---|---|---|---|
| 1 | T226–T233 | 20 | T226 | **Sí, fase 20** |
| 2 | T234–T241 | 21 | T239 | **Sí, fase 21** |
| 3 | T242–T245 | 22 | T243 | **Sí, fase 22** |
| 4 | T246–T253 | 23 | T249 | **Sí, fase 23** |
| 5 | T254–T258 | 24 | — | **Sí, fase 24** |
| 6 | T259–T262 | 25 | — | **Sí, fase 25** |
| 7 | T263–T269 | 26 | — | **Sí, fase 26** |
| 8 | Registro de menores | — | — | Cierra la V4 |

---

## Sesión 1 · Fase 20, base (T226–T233)

**Leer:** `specs/004-gastos-V4/plan.md` §1, §2.1 y §4.1, y `research.md` de la
V4, D-37 a D-40 y D-43.

- **T226 solo cambia la versión de Tailwind**, con `@config` hacia la
  configuración de siempre. Ninguna clase ni plantilla cambia. Anota el número
  de pruebas de la web antes de empezar: al terminar son las mismas y pasan.
- Instala con `pnpm --filter web add` y **versión exacta**: `tailwindcss` y
  `@tailwindcss/postcss` 4.3.5, `@spartan-ng/brain` 1.9.0, `@angular/cdk`
  21.2.14, `clsx` y `tw-animate-css`. Ninguna más.
- T228: los tokens nuevos **conviven** con los heredados; no migres pantallas.
  Anota el total de usos heredados que da el script.
- T229: nada de Google Fonts; la fuente y su licencia en `public/fuentes/`.
- T230: los `codIcono` **no cambian**, solo los dibujos.
- T231: favicon, `apple-touch-icon` y `theme-color`; **ningún manifiesto**.

## Sesión 2 · Fase 21, componentes compartidos (T234–T241)

**Leer:** `DESIGN.md` §8, `specs/004-gastos-V4/plan.md` §2.2 y §4.4, y
`research.md` de la V4, D-40 y D-41.

- Cada componente sigue su apartado de `DESIGN.md` §8 y tiene sus pruebas.
- `Selector` y `CampoFecha` sobre `@spartan-ng/brain`, **sin** su capa de
  estilos (`helm`) ni su CLI.
- `CampoFecha`: entra y sale `'YYYY-MM-DD'`. **Nunca** `toISOString()` ni
  `new Date('YYYY-MM-DD')`: pasan por UTC. Pruebas en límites de mes y de año.
- `Ventana`: **el velo no cierra**. Solo cerrar, Escape y Atrás.
- La prueba de `research.md` D-40 está en la rama `spike/controles`, que no se
  fusiona. Su componente sirve de referencia para T238 y T239:
  `git show spike/controles:apps/web/src/app/spike/spike-controles.component.ts`
  (y su `.spec.ts`). No se copia tal cual.
- Lo que ya usa `Boton`, `FormField` o el diálogo sigue funcionando.

## Sesión 3 · Fase 22, navegación (T242–T245)

**Leer:** `specs/004-gastos-V4/plan.md` §2.3 y §4.3, `research.md` de la V4
D-41 y D-42 (y D-35 de la V3), y RF-193 a RF-198 y RN-024 de la spec de la V4.

- **Las direcciones no cambian**: compara con el árbol de `plan.md` §2.3.
- **La pantalla principal no se destruye** al abrir o cerrar una ventana, con
  una prueba que lo demuestre.
- El guardián de descarte es el **único** sitio que pregunta; ninguna pantalla
  escucha Escape ni pregunta por su cuenta.
- `canceledNavigationResolution: 'computed'`.
- La navegación tras guardar y la que va a la autenticación no preguntan.
- T244: una prueba por cada vía de salida en cada ventana con formulario.

## Sesión 4 · Fase 23, pantalla principal (T246–T253)

**Leer:** `DESIGN.md` §8.1 a §8.7, §8.19 y §9.1, `specs/004-gastos-V4/plan.md`
§4.5, y RF-030, RF-036, RF-177, RF-178 y RF-189 a RF-192 de la spec de la V4.

- Importes en `tinta`; el color de tipo solo en flechas y palabras.
- «Grupos con más gasto» es **fijo**: ni se calcula ni se pide a la API. Solo
  en escritorio.
- La colocación va con `lg:`; la conducta (foco, qué se desplaza), con
  `esEscritorio`.
- En escritorio la página no se desplaza; la lista sí, dentro de su tarjeta.
- Volver arriba no toca el almacén ni lanza peticiones.
- Filtros sin controles nativos.

## Sesión 5 · Fase 24, ventanas (T254–T258)

**Leer:** `DESIGN.md` §8.12 a §8.14, §9.2 a §9.4 y §11.1.

- En el alta de un movimiento **el tipo no se puede cambiar** (RF-081). Las
  maquetas tuvieron un selector de tipo en el alta: era un error, no lo copies.
- Textos de niveles, madre en dos pasos e hijas: `DESIGN.md` §11.1.
- Los diálogos de cambiar contraseña y dar de baja no preguntan al cerrar.
- Ningún control nativo.

## Sesión 6 · Fase 25, páginas públicas y retirada (T259–T262)

**Leer:** `DESIGN.md` §9.5 y §9.6, y `research.md` de la V4, D-39.

- Portada, inicio de sesión y registro: mismos textos y campos de siempre.
- T261 solo se cierra con el script de tokens en **modo estricto** pasando, sin
  `tailwind.config.js` ni `@config`, sin «Cuentas claras» y sin controles
  nativos.
- T262: reconstruye la imagen de la web y comprueba que sirve la fuente y los
  iconos.

## Sesión 7 · Fase 26, cierre (T263–T269)

**Leer:** `specs/004-gastos-V4/plan.md` §7 y §8.

- T263: cada escenario nuevo con al menos una prueba que pase y la
  correspondencia anotada.
- T264 y T265 se miden **en navegador real**; anota el método y lo que no has
  podido comprobar.
- T266: auditoría de web-design-guidelines; descarta solo las reglas de
  `DESIGN.md` §10.5. Cada hallazgo, corregido o anotado con su motivo.
- T267: composición completa con imágenes reconstruidas (`--build`).
- T268 rehace `plan.md` §8 con evidencias reales.
- T269: del inventario salen solo BU-001 y los iconos; el ranking estático
  entra como deuda que impide publicar.

## Sesión 8 · Hallazgos menores

**Leer:** `specs/004-gastos-V4/revisiones-v4/menores-V4.md` y, para cada fila,
el informe de su columna Informe.

- Solo después de que la sesión 7 haya quedado aprobada.
- El procedimiento está en el apartado 8 de la skill `construir-sesion`.
- Cada corrección en el commit de la tarea afectada, con `(revisión menores)`.
  No es alcance nuevo: no hay tareas nuevas en `tasks.md`.
- Un menor que ya no aplica se marca, no se «arregla».
- Cada corrección lleva sus pruebas en el mismo commit.
- Si el registro es largo, la persona puede partir la sesión en bloques; solo
  el último lanza `verificacion menores`.

### Bloques

El registro cerró la sesión 7 con 58 filas, 56 de ellas pendientes, así que la
sesión va en **tres bloques**, cada uno con contexto limpio y en este orden. Se
invoca con `/construir-sesion 8, bloque <N>`. Los bloques se reparten por zonas
del código para que ninguno toque lo que corrige otro. Dentro de cada bloque,
las filas van en orden de número.

| Bloque | Zona | Menores |
|---|---|---|
| 1 | Componentes compartidos, iconos y estilos base (`shared/`, `styles.css`) | M-01 a M-10, M-33, M-34, M-42, M-43 |
| 2 | Pantalla principal, ventanas y rutas, lista y filtros (`dashboard`, `app.routes`, `lista`, `filtros`) | M-11 a M-13, M-15 a M-17, M-19 a M-32 |
| 3 | Formularios, categorías, Mi perfil, acceso, portada y documentación | M-14, M-18, M-37 a M-41, M-44 a M-58 |

- **Bloques 1 y 2:** terminan tras la autocomprobación (paso 3 del apartado 8),
  sin revisor. La persona sube el registro antes del bloque siguiente.
- **Bloque 3:** lanza `verificacion menores`, que comprueba el registro entero,
  los tres bloques.
- **Si un menor de tu bloque exige tocar un fichero de otro bloque,** hazlo y
  dilo en el resumen. No adelantes otros menores de ese fichero.
- **Menores que solo señalan commits mezclados** (M-05, M-16, M-23, M-45, M-46
  y M-58): el historial no se reescribe. Se marcan `No aplica · <motivo>`,
  salvo lo que señalen fuera del historial: en M-45, comprobar que el cambio
  de conducta escondido es correcto. En M-58, poner M-53 y M-54 como
  `Corregido · 6927e83` si la corrección es buena, y corregir la cita de la
  prueba de M-53 en un commit propio con T263.
- M-35 y M-36 ya están corregidos (`617925a`).
