---
tipo: fase
objetivo: F12
rango: T164-T174
veredicto: CORREGIR
bloqueantes: 0
antes_siguiente_fase: 4
menores: 8
---

# Revisión F12 · T164-T174

## Resumen
He revisado los doce commits de la fase: fb775be a b64c7d5, incluida la corrección 49dd204 de T164. La fase solo toca `apps/web`. No cambia la API, ni las migraciones, ni `packages/shared`. Lint, las pruebas web (393) y las de la API (478) pasan, y el typecheck web sale limpio. El de la API solo da los errores ya registrados en M-05, M-13 y M-25 a M-27. La pantalla «Mis categorías» y sus diálogos están en general bien construidos. Quedan cuatro defectos reales. El más importante: las categorías propias solo se cargan al entrar en «Mis categorías», así que los selectores de alta, edición y filtros no las muestran en una sesión normal.

## Hallazgos

### H-01 · Corregir antes de la siguiente fase · Las categorías propias solo se cargan al abrir «Mis categorías»
- **Tarea:** T164 (y, por consecuencia, T165)
- **Dónde:** `apps/web/src/app/core/categorias.service.ts:161`; la única llamada está en `apps/web/src/app/features/categorias/categorias.component.ts:89`; la resolución en `apps/web/src/app/features/movimientos/categoria-selector/categoria-selector.component.ts:327-334`
- **Qué falla:** `cargarPropias()` solo se llama desde `ngOnInit` de la pantalla «Mis categorías». Si se abre la aplicación o se recarga la página y se va directamente al alta, a la edición o a los filtros, las propias no están en memoria. Los selectores ofrecen solo el catálogo del sistema. Además, `writeValue` no encuentra la categoría propia de un movimiento existente y deja los tres niveles vacíos. El formulario de alta de rama, abierto directamente en `/categorias/nueva`, tampoco ofrece propias como madre.
- **Por qué importa:** incumple RF-175 («las categorías propias activas DEBEN ofrecerse junto a las del sistema en los selectores de alta, edición y filtros») y el criterio de T165, «las propias aparecen en su posición de la jerarquía». Las pruebas no lo detectan porque inyectan el servicio ya poblado. La fase 13 (edición con categoría desactivada, T175 a T181) se construye sobre esta resolución.
- **Propuesta de solución:** cargar las propias con la sesión ya establecida, y no al entrar en una pantalla concreta. Puede ser al hidratarse el usuario o al iniciar sesión, o de forma perezosa la primera vez que un selector las necesite. Además, el selector debería volver a resolver su valor cuando la lista llegue después de `writeValue`.

### H-02 · Corregir antes de la siguiente fase · El mensaje final de la eliminación no se basa en lo que responde el servidor
- **Tarea:** T172
- **Dónde:** `apps/web/src/app/features/categorias/modales/categoria-eliminar-modal.component.ts:124-125`, `:144-145` y `:167-168`
- **Qué falla:** el aviso de éxito sale fijo según el botón pulsado («Categoría eliminada.» o «Categoría desactivada.»). El campo `resultado` (`borrada` | `desactivada`) que devuelve `DELETE` se ignora. Supongamos que `tieneMovimientosEnRama` ha quedado desfasado: se ha registrado un movimiento en la rama desde otro dispositivo. El diálogo simple manda entonces `DELETE` sin destino, el servidor desactiva la rama y la interfaz dice que la ha eliminado. El caso contrario también ocurre con «Desactivar y conservar».
- **Por qué importa:** el criterio de T172 exige que «el mensaje final dice si la rama se ha borrado o desactivado». El contrato (`openapi.yaml:838-839`) prevé justo este caso: «Si la rama cambia entre medias, el resultado lo dice».
- **Propuesta de solución:** elegir el mensaje según el `resultado` de la respuesta, no según el camino que tomó la interfaz.

### H-03 · Corregir antes de la siguiente fase · Objetivos táctiles por debajo de 44 px en el formulario de alta
- **Tarea:** T169
- **Dónde:** `apps/web/src/app/features/categorias/formulario/categoria-formulario.component.html:273` (campo de nieta, `min-h-[40px]`), `:279` (botón de quitar nieta, `min-w-[40px] min-h-[40px]`), `:298-305` («+ Añadir subcategoría a «…»», solo `py-1`) y `:314-321` («+ Añadir subcategoría», solo `py-1.5`)
- **Qué falla:** cuatro controles interactivos tienen una altura táctil por debajo de 44 px. Los dos botones de texto se quedan en torno a 28-32 px.
- **Por qué importa:** Principio VI, «objetivos táctiles de 44×44 px como mínimo».
- **Propuesta de solución:** dar a estos cuatro controles al menos 44 px de alto (y de ancho, en el botón de quitar), como ya tienen los de la subcategoría directa.

### H-04 · Corregir antes de la siguiente fase · Renombrar y reactivar limitan el nombre a 50 caracteres; el contrato admite 60
- **Tarea:** T170 (y T173, que copia el mismo diálogo)
- **Dónde:** `apps/web/src/app/features/categorias/modales/categoria-renombrar-modal.component.ts:61` y `.html:34,40`; `apps/web/src/app/features/categorias/modales/categoria-reactivar-modal.component.ts:62` y `.html:34,40`
- **Qué falla:** los dos diálogos validan `maxLength(50)` y fijan `maxlength="50"`. El alta permite 60, igual que el contrato y el DTO de la API. Una categoría creada con un nombre de 51 a 60 caracteres abre el diálogo de renombrar ya inválido: no se puede guardar ni un cambio mínimo sin acortar el nombre. Un nombre válido de esa longitud tampoco puede ponerse al renombrar. De paso: un nombre hecho solo de espacios pasa `required`, se recorta a cadena vacía y acaba en un `400` genérico.
- **Por qué importa:** contradice `openapi.yaml:1549-1569` (`CategoriaPropiaActualizacion.dscCategoria`, `maxLength: 60`) y deja RF-160 sin cumplir para esos nombres.
- **Propuesta de solución:** usar el mismo límite que el contrato en los dos diálogos, y tratar como vacío un nombre que solo tiene espacios, como ya hace el formulario de alta.

### H-05 · Menor · Reactivar trata cualquier `409` como nombre repetido
- **Tarea:** T173
- **Dónde:** `apps/web/src/app/features/categorias/categorias.component.ts:146-148`
- **Qué falla:** basta que `err.status === 409` para que se abra el diálogo de nombre nuevo. Un `409 CATEGORIA_DESACTIVADA` (madre desactivada con el estado desfasado) pediría un nombre que no resuelve nada.
- **Por qué importa:** el criterio de T173 limita el diálogo de nombre nuevo a `NOMBRE_REPETIDO`.
- **Propuesta de solución:** abrir el diálogo solo si el código es `NOMBRE_REPETIDO`, y mostrar los demás errores como error.

### H-06 · Menor · Al mover a nivel 1, el icono ya viene elegido
- **Tarea:** T171
- **Dónde:** `apps/web/src/app/features/categorias/modales/categoria-mover-modal.component.ts:55`; `.html:163`
- **Qué falla:** `codIconoSeleccionado` empieza en `1` (Casa). La condición `!codIconoSeleccionado()` que debería impedir guardar sin icono nunca se cumple, así que la persona puede mover a nivel 1 sin haber elegido nada y la categoría se queda con el icono de Hogar.
- **Por qué importa:** RF-161 y el criterio de T171 dicen que «pide el icono antes de guardar».
- **Propuesta de solución:** empezar sin icono elegido cuando la categoría no tenía uno, y no activar «Mover» hasta que se elija.

### H-07 · Menor · Un fallo al cargar las propias muestra el estado vacío
- **Tarea:** T168
- **Dónde:** `apps/web/src/app/features/categorias/categorias.component.html:36`; `apps/web/src/app/core/categorias.service.ts:176-178`
- **Qué falla:** si `GET /categorias/propias` falla, la lista queda vacía, `errorPropias` no se muestra en ningún sitio y aparece «Crea tus propias categorías», como si la persona no tuviera ninguna.
- **Por qué importa:** RF-152 reserva ese mensaje para cuando no hay ninguna categoría propia. Aquí aparece cuando hay un error de red.
- **Propuesta de solución:** distinguir el error del vacío y mostrar el error con opción de reintentar.

### H-08 · Menor · `DESIGN.md` pide el número de movimientos y el contrato no lo da
- **Tarea:** T172
- **Dónde:** `DESIGN.md:788-789` frente a `specs/002-gastos-V2/contracts/openapi.yaml:1514-1520`; `apps/web/src/app/features/categorias/modales/categoria-eliminar-modal.component.html:78-80`
- **Qué falla:** el primer diálogo debe explicar «cuántos movimientos tiene la rama». La API solo expone el booleano `tieneMovimientosEnRama`, así que el texto implementado no da ninguna cifra.
- **Por qué importa:** es una contradicción entre documentos, no del código. Por el orden de autoridad manda el contrato, pero `DESIGN.md` queda pidiendo algo imposible.
- **Propuesta de solución:** que la responsable decida si se ajusta `DESIGN.md` §12.11 o se amplía el contrato. El constructor no debe elegir por su cuenta.

### H-09 · Menor · El error `NOMBRE_REPETIDO` se coloca bajo un campo comparando textos
- **Tarea:** T169
- **Dónde:** `apps/web/src/app/features/categorias/formulario/categoria-formulario.component.ts:385-429`
- **Qué falla:** el campo afectado se deduce del nombre que va entre «» en el mensaje. Si dos nodos de la rama tienen el mismo nombre en sitios distintos, lo cual está permitido, el error se marca en todos o se atribuye a la raíz. Además, la comparación ignora las mayúsculas pero no los acentos.
- **Por qué importa:** RF-158 y el criterio de T169 piden que el error aparezca bajo el campo correspondiente.
- **Propuesta de solución:** identificar el nodo que falla por su posición en la rama, no por su texto. Hace falta que la respuesta lo indique, lo que conecta con M-23.

### H-10 · Menor · Funcionalidad sin requisito
- **Tarea:** T169 y T166
- **Dónde:** `apps/web/src/app/features/categorias/formulario/categoria-formulario.component.ts:177-183` (lee un parámetro `?tipo=` de la URL que nadie envía); `apps/web/src/app/features/perfil/perfil.component.html:159-178` (segundo acceso a «Mis categorías» desde la página de datos personales)
- **Qué falla:** ninguna de las dos cosas está en `spec.md` ni en `tasks.md`. RF-035 sitúa el acceso en el menú de perfil, que ya lo tiene en `dashboard.component.ts`.
- **Por qué importa:** Principio VIII.
- **Propuesta de solución:** retirarlas, o pedir que se especifiquen.

### H-11 · Menor · Código sin uso y duplicado en `CategoriasService`
- **Tarea:** T164
- **Dónde:** `apps/web/src/app/core/categorias.service.ts:51,65-72,147-156` (`sistemaDirecto` y la vía sin `CatalogosService`), `:79-86`, `:124-126`, `:136-142`, `:184-189` y `:202-222`
- **Qué falla:** `categoriasPropiasGastos/Ingresos`, los alias `categoriasActivasGastos/Ingresos`, `categoriasFiltrosGastos/Ingresos`, `recargar` y `filtrarPorPadre` solo se usan en el spec. `filtrarPorPadre` repite `filtrarCategoriasPorPadre` de `shared/iconos.ts`.
- **Por qué importa:** son abstracciones «por si acaso», contrarias a `AGENTS.md` («No hagas trabajo de más»), y dejan dos implementaciones del mismo filtro.
- **Propuesta de solución:** quitar lo que no se usa y dejar una sola función de filtrado.

### H-12 · Menor · Color escrito a mano en lugar del token `outline`
- **Tarea:** T169, T171, T172
- **Dónde:** `categoria-formulario.component.html:93,118,237,273`; `categoria-mover-modal.component.html:39`; `categoria-eliminar-modal.component.html:138`
- **Qué falla:** se usa `border-[#8c716c]` en lugar de `border-outline`, que existe en `tailwind.config.js`. Además, el formulario no reutiliza el componente compartido `form-field`, a diferencia de los diálogos de renombrar y reactivar.
- **Por qué importa:** `DESIGN.md` §11 prohíbe los valores arbitrarios y pide reutilizar los componentes de `shared/`.
- **Propuesta de solución:** usar el token por su nombre y el componente compartido de campo.

## Comprobaciones de la constitución
- **I · Aislamiento:** cumple. La fase no toca la API. El frontend no envía ningún identificador de usuario, y el servicio vacía las propias cuando `usuarioActual()` pasa a `null`.
- **II · Secretos:** cumple. `git log --all --full-history -- .env apps/api/.env` sale vacío y la fase no escribe ningún secreto.
- **III · Importes:** cumple. La fase no maneja importes. El único `Number()` convierte un `codPadre`, no un importe.
- **IV · Errores sin filtración:** cumple. Los diálogos muestran el mensaje de la envoltura, sin trazas.
- **V · Contrato compartido:** cumple. Todos los tipos que cruzan HTTP vienen de `@gastos/shared`; `CategoriaElemento`, `CategoriaFila` y `ElementoIcono` son solo de la interfaz.
- **VI · Mobile-first:** incumple en un punto, H-03 (objetivos táctiles de 40 px y menos). El resto (menú ⋮ de 44×44, celdas de icono de 44 px, ×) cumple.
- **VII · Migraciones:** cumple. La fase no toca `apps/api/prisma`.
- **VIII · Especificación antes que código:** incumple en lo menor, H-10 y H-11.

## Criterios de terminación
| Tarea | ¿Se cumple? | Nota |
|---|---|---|
| T164 | Parcial | Une sistema y propias, expone signals por tipo, recarga tras cada operación y se vacía al cerrar sesión; pero las propias solo se cargan desde «Mis categorías» (H-01) |
| T165 | No | En memoria y con la marca de desactivada en filtros, sí; pero en una sesión normal las propias no aparecen en los selectores (H-01) |
| T166 | Sí | El menú de perfil ofrece datos personales, «Mis categorías» y cerrar sesión; ruta perezosa con `sesionGuard`. Acceso extra en la página de perfil (H-10) |
| T167 | Sí | Secciones con flecha, ruta del sistema encima, hijas sangradas 46 px y sin icono, píldora «Desactivada», menú ⋮ de 44×44; ninguna del sistema como fila |
| T168 | Sí | Sin propias, solo el mensaje y el botón; con un error de carga muestra el mismo vacío (H-07) |
| T169 | Parcial | Orden de los campos, rejilla de 34 en dos grupos solo en nivel 1, `FormArray` anidado con los niveles que caben y errores bajo el campo; objetivos táctiles por debajo de 44 px (H-03) y atribución del error por texto (H-09) |
| T170 | Parcial | Actualiza la pantalla y el servicio, y explica el nombre repetido en el diálogo; límite de 50 frente a 60 (H-04) |
| T171 | Parcial | Solo destinos válidos (tipo, activas, fuera de la rama, profundidad) y aviso al dejar el nivel 1; el icono viene preseleccionado y en realidad no se pide (H-06) |
| T172 | No | Los dos caminos y «Pasar y eliminar» inactivo sin destino, bien; el mensaje final no refleja el `resultado` del servidor (H-02) |
| T173 | Sí | Solo se ofrece con la madre activa y repite la petición con el nombre nuevo; los defectos de H-04 y H-05 son menores |
| T174 | Sí | El aviso menciona los movimientos, las categorías propias y que no se puede deshacer |

## Lo que no he podido comprobar
- No he arrancado la aplicación en un navegador, así que no he comprobado visualmente las pantallas a 360 px y 1280 px. H-01 está deducido de leer el código y de buscar las llamadas a `cargarPropias`, no observado en ejecución.
- Este entorno solo me ha dejado ejecutar `git` y `pnpm` como comandos sueltos por Bash. No he tenido que consultar la base de datos: la fase no toca el esquema.
- El typecheck de la API falla con siete errores, todos ya registrados (M-05, M-13 y M-25 a M-27). No los he vuelto a contar como hallazgos.
