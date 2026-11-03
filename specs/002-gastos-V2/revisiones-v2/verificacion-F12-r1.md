---
tipo: verificacion
objetivo: F12
rango: 5281ba1-78c20ed
veredicto: APROBADO
bloqueantes: 0
antes_siguiente_fase: 0
menores: 2
---

# Revisión F12 · 5281ba1-78c20ed

## Resumen
He comprobado los cuatro commits que corrigen la revisión F12: 5281ba1 (T164), 757402c (T172), 388aaf9 (T169) y 78c20ed (T170). Los cuatro hallazgos «Corregir antes de la siguiente fase» quedan corregidos. Lint pasa. Pasan las pruebas web (397) y las de la API (478). El typecheck web sale limpio y el de la API solo da los siete errores ya registrados. Las correcciones traen dos defectos menores nuevos. El más relevante es que la caché de propias de T164 puede quedarse con los datos de la sesión anterior.

## Estado de los hallazgos anteriores
| Hallazgo | Gravedad | Estado | Commit | Nota |
|---|---|---|---|---|
| H-01 · Propias solo cargadas al abrir «Mis categorías» | Corregir antes de la siguiente fase | Corregido | 5281ba1 | Ahora llaman a `cargarPropias()` y `cargarSistema()` el selector (`categoria-selector.component.ts:241-244`), los filtros (`filtros.component.ts:130-131`) y el formulario de alta de rama (`categoria-formulario.component.ts:178-179`). Varias peticiones a la vez comparten una sola llamada. Un `effect` sobre `valorControl` y `todasLasCategorias` vuelve a resolver los tres niveles cuando la lista llega después de `writeValue` (`:227-239`), y hay una prueba de ese caso. Los filtros ya no descartan el N1 guardado si las propias aún no han llegado, y las opciones usan `[selected]` reactivo. Introduce H-13 |
| H-02 · Mensaje de eliminación según el botón | Corregir antes de la siguiente fase | Corregido | 757402c | `notificarResultado` elige el texto según `res.resultado` y `movimientosRecategorizados` en los tres caminos (`categoria-eliminar-modal.component.ts:116-126`). Prueba añadida para un `desactivada` inesperado |
| H-03 · Objetivos táctiles por debajo de 44 px | Corregir antes de la siguiente fase | Corregido | 388aaf9 | Los cuatro controles tienen ahora `min-h-[44px]`, y el botón de quitar nieta también `min-w-[44px]` (`categoria-formulario.component.html:273,279,301,317`) |
| H-04 · Renombrar y reactivar limitados a 50 | Corregir antes de la siguiente fase | Corregido | 78c20ed | `maxLength(60)` y `maxlength="60"` en los dos diálogos. Un nombre hecho solo de espacios se rechaza con un validador y con una comprobación al guardar. Pruebas añadidas para 60, 61 caracteres y solo espacios. Introduce H-14 |

Los menores H-05 a H-12 no se corrigen en este ciclo. Ninguna corrección los empeora.

## Hallazgos

### H-13 · Menor · Una carga de propias en vuelo al cerrar sesión deja la caché marcada como cargada con datos de la persona anterior
- **Tarea:** T164
- **Dónde:** `apps/web/src/app/core/categorias.service.ts:191-205` y `:220-225`
- **Qué falla:** al cerrar sesión, `limpiar()` pone `cargaPropiasEnVuelo = null` y `cargadasPropiasInterno = false`, pero no anula la promesa que ya está en curso. Si su respuesta llega después, el `.then` vuelve a llenar `propiasInterno` con las propias de la persona anterior y deja `cargadasPropiasInterno = true`. El cierre de sesión navega sin recargar la página (`refresco.interceptor.ts:86` usa `navigateByUrl`). Si otra persona inicia sesión en la misma pestaña, el selector, los filtros y el formulario llaman a `cargarPropias()` sin forzar y reciben la caché ajena. Antes de la corrección cada llamada iba al servidor y sobrescribía la lista. Ahora la marca de caché hace que el error dure. Además, la carga se lanza desde muchas más pantallas, así que la situación es más probable.
- **Por qué importa:** Principio I y el criterio de T164 («se vacía al cerrar sesión»). Hace falta que el cierre de sesión coincida con una petición en curso, por eso es menor.
- **Propuesta de solución:** descartar la respuesta de una carga lanzada antes del último `limpiar()`, por ejemplo con un contador de generación como el de la lista, para que no pueda repoblar la caché ni marcarla como cargada.

### H-14 · Menor · Validador de «no vacío» duplicado en dos diálogos
- **Tarea:** T170 (y T173)
- **Dónde:** `apps/web/src/app/features/categorias/modales/categoria-renombrar-modal.component.ts:24-30` y `categoria-reactivar-modal.component.ts:24-30`
- **Qué falla:** la misma función `validarTextoNoVacio` está copiada en los dos ficheros. Ya existe `campoVacio` en `shared/validacion.ts:5`, que hace la misma comprobación de texto recortado.
- **Por qué importa:** `AGENTS.md` («No hagas trabajo de más») y `DESIGN.md` §11, que piden reutilizar lo que hay en `shared/`. Ahora hay dos implementaciones de una regla que ya estaba centralizada.
- **Propuesta de solución:** que los dos diálogos usen una sola validación basada en la utilidad compartida.

## Comprobaciones de la constitución
- **I · Aislamiento:** cumple en la API, que no se ha tocado. En el frontend queda un caso límite menor: H-13.
- **II · Secretos:** cumple. Las correcciones no tocan configuración ni escriben ningún secreto.
- **III · Importes:** cumple. Las correcciones no manejan importes.
- **IV · Errores sin filtración:** cumple. Los diálogos siguen mostrando el mensaje de la envoltura.
- **V · Contrato compartido:** cumple. `ResultadoEliminacionCategoria` y `CategoriaPropia` siguen viniendo de `@gastos/shared`.
- **VI · Mobile-first:** cumple. H-03 está corregido.
- **VII · Migraciones:** cumple. Ningún commit toca `apps/api/prisma`.
- **VIII · Especificación antes que código:** cumple en lo corregido. Las correcciones no añaden funcionalidad, y H-10 y H-11 siguen como menores en el registro.

## Criterios de terminación
| Tarea | ¿Se cumple? | Nota |
|---|---|---|
| T164 | Sí | Las propias se cargan desde cualquier pantalla que las necesita, con una sola petición compartida, y se recargan tras cada operación. Caso límite al cerrar sesión: H-13 (menor) |
| T165 | Sí | El selector y los filtros cargan las propias y vuelven a resolver el valor cuando llegan. Deducido del código y de la prueba nueva, no observado en un navegador |
| T166 | Sí | Sin cambios. El acceso extra (H-10) queda como menor |
| T167 | Sí | Sin cambios |
| T168 | Sí | Sin cambios. H-07 queda como menor |
| T169 | Sí | Objetivos táctiles corregidos. H-09 y H-12 quedan como menores |
| T170 | Sí | Límite de 60 y nombre de solo espacios rechazado. H-14 (menor) |
| T171 | Parcial | Sin cambios. Solo falta lo de H-06, que es menor y está en el registro |
| T172 | Sí | El mensaje final se basa en el `resultado` del servidor |
| T173 | Sí | Comparte la corrección del límite de 60. H-05 queda como menor |
| T174 | Sí | Sin cambios |

## Lo que no he podido comprobar
- No he arrancado la aplicación en un navegador. La carga de propias en una sesión normal (H-01) y las alturas táctiles (H-03) están comprobadas leyendo el código y con las pruebas, no observadas en ejecución.
- H-13 está deducido de leer el código: no he reproducido la coincidencia en el tiempo entre el cierre de sesión y la respuesta.
- No he consultado la base de datos: las correcciones no tocan el esquema.
- El typecheck de la API sigue dando los siete errores ya registrados (M-05, M-13 y M-25 a M-27). No los he vuelto a contar.
