---
tipo: verificacion
objetivo: F13
rango: T175-T181
veredicto: APROBADO
bloqueantes: 0
antes_siguiente_fase: 0
menores: 2
---

# Revisión F13 · T175-T181

## Resumen
He revisado los tres commits de corrección posteriores a `revision-F13.md`: 50a1e4b, 752c6a5 y 987920f. El bloqueante H-01 y el H-02, que había que corregir antes de la siguiente fase, quedan corregidos. También se ha corregido el menor H-03. Lint, las dos baterías de pruebas y el typecheck de web pasan. El typecheck de la API solo muestra los errores ya registrados. Las correcciones introducen dos problemas menores: una regresión acotada en el selector y un commit que arregla de paso un menor de otra tarea.

## Estado de los hallazgos anteriores
| Hallazgo | Gravedad | Estado | Commit | Nota |
|---|---|---|---|---|
| H-01 · La API no compila por `codCategoria` posiblemente `undefined` | Bloqueante | Corregido | 50a1e4b | La condición pasa a ser `dto.codCategoria !== undefined && (categoriaCambia \|\| tipoCambia)`. La lógica es la misma: solo se valida la categoría cuando llega y cambia ella o cambia el tipo. El TS2345 ya no aparece. |
| H-02 · En edición se puede elegir una categoría desactivada vaciando un nivel inferior | Corregir antes de la siguiente fase | Corregido | 987920f | Al vaciar un nivel inferior, `alCambiarNivel2` y `alCambiarNivel3` solo toman el nivel superior si está activo; si no, notifican `null` y el formulario no deja guardar. Las opciones desactivadas pasan a `disabled`. La prueba nueva cubre los dos casos del informe: una rama N2+N3 desactivada bajo un N1 activo, y una rama N1+N2 desactivada. |
| H-03 · `duplicar` falta en la forma de la simulación del servicio | Menor | Corregido | 752c6a5 | Registrado como M-38. Ya no hay TS2353 ni TS2339. Ver H-05 sobre el resto del commit. |

## Hallazgos

### H-04 · Menor · El selector deja de seguir la selección manual y puede volver visualmente a la categoría original
- **Tarea:** T179
- **Dónde:** `apps/web/src/app/features/movimientos/categoria-selector/categoria-selector.component.ts:270-281` y `:460-464`
- **Qué falla:** 987920f quita `this.valorControl.set(valor)` de `notificarCambio`. Desde entonces, `valorControl` solo cambia con `writeValue`, pero el `effect` sigue llamando a `resolverJerarquia(valorControl)` cada vez que cambia `todasLasCategorias()`. Pongamos que en edición las categorías propias terminan de cargarse después de que la persona haya cambiado la categoría, por ejemplo al abrir la edición directamente desde la URL. Los selectores vuelven entonces a mostrar la categoría original, mientras el control del formulario conserva la elegida. Además, el comentario de la línea 270 («writeValue o selección manual») ya no es cierto.
- **Por qué importa:** lo que se ve deja de coincidir con lo que se guarda, y es una regresión respecto a la corrección H-01 de F12. No lo he reproducido en un navegador: lo deduzco del código, y requiere esa carrera de carga.
- **Propuesta de solución:** que la resolución reactiva de la jerarquía no pise una selección manual posterior. Por ejemplo, separar el valor que hay que resolver del valor original que usa `esDesactivada`, y conservar el arreglo de H-02.

### H-05 · Menor · El commit de H-03 corrige también M-26, de T134, con el identificador de T176
- **Tarea:** T176 (y T134)
- **Dónde:** commit 752c6a5, `apps/api/src/movimientos/movimientos.controller.spec.ts:7` y `:91-104`
- **Qué falla:** además de añadir `duplicar` a la simulación, el commit importa `Resumen` y quita los campos `total` del ejemplo de resumen. Eso resuelve M-26 (T134), que sigue «Pendiente» en `menores-V2.md`, sin el identificador de T134 ni la nota «(revisión menores)».
- **Por qué importa:** `AGENTS.md` pide un commit por corrección con el identificador de la tarea afectada. El registro de menores queda desalineado con el historial, y en la verificación de menores M-26 aparecerá como pendiente aunque ya esté corregido.
- **Propuesta de solución:** al recorrer el registro de menores, marcar M-26 como corregido en 752c6a5 y dejar constancia de que se corrigió dentro del commit de T176.

## Comprobaciones de la constitución
- **I · Aislamiento:** cumple. 50a1e4b solo reordena la condición; `validarCategoria(idUser, …)` sigue usando el sujeto del token. El resto son cambios del frontend sin identificadores de persona.
- **II · Secretos:** cumple. Las correcciones no tocan configuración ni `.env`.
- **III · Importes:** cumple. No hay `Number(` ni `parseFloat` sobre importes en el diff. El `parseInt` del selector actúa sobre códigos de categoría.
- **IV · Errores:** cumple. No cambia ninguna respuesta de error.
- **V · Contrato compartido:** cumple. No se redeclaran tipos: `Resumen` se importa de `@gastos/shared`.
- **VI · Mobile-first:** cumple. Los selectores no cambian de tamaño ni de clases; solo se añade `disabled` a las opciones desactivadas.
- **VII · Migraciones:** cumple. No tocan `prisma/`.
- **VIII · Especificación primero:** cumple. Lo añadido responde a RF-099 y al criterio de T179.

## Criterios de terminación
| Tarea | ¿Se cumple? | Nota |
|---|---|---|
| T175 | Sí | El comportamiento ya cumplía y ahora la API compila (H-01 corregido). |
| T176 | Sí | Sin cambios de comportamiento. Su error de tipos en la prueba (H-03) está corregido. |
| T177 | Sí | Sin cambios. |
| T178 | Sí | Cambiar el tipo sigue vaciando los selectores: `writeValue(null)` los reinicia directamente. |
| T179 | Sí | Al cambiar la categoría ya no se puede elegir una desactivada (H-02 corregido). Queda el menor H-04. |
| T180 | Sí | Sin cambios. |
| T181 | Sí | Sin cambios. |

## Lo que no he podido comprobar
- **H-04 en un navegador:** no he arrancado la aplicación. La carrera entre la carga de las propias y la selección manual la deduzco de la lectura del código.
- **Resultado de las comprobaciones ejecutadas:**
  - `pnpm lint`: sin errores.
  - `pnpm --filter api test`: 487 pruebas en verde.
  - `pnpm --filter web test`: 414 pruebas en verde.
  - `pnpm --filter web typecheck`: sin errores.
  - `pnpm --filter api typecheck`: solo quedan los errores registrados de M-05, M-13, M-25 y M-27. Ya no aparecen los de H-01, H-03 (M-38) ni M-26.
