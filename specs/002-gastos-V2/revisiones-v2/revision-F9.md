---
tipo: fase
objetivo: F9
rango: T133-T144
veredicto: CORREGIR
bloqueantes: 0
antes_siguiente_fase: 4
menores: 2
---

# Revisión F9 · T133-T144

## Resumen
He revisado los doce commits de la fase 9, uno por tarea. El núcleo de la fase está bien. El balance se resta en SQL. Lo he comprobado contra la base local, dentro de una transacción con ROLLBACK: un ingreso de 0,20 y un gasto de 100,10 dan `-99.90`, y un rango sin datos da ceros. El signo se pone sobre la cadena y los importes van en `on-surface`. `pnpm lint`, las pruebas de `api` (359) y las de `web` (320) pasan. Quedan cuatro defectos que conviene corregir antes de la fase 10: la ruta de resumen no se ajusta al contrato, el estado vacío añade accesos al alta que la especificación no prevé, los chips de tipo no llegan a 44 px y la lista sigue diciendo «gasto» cuando se trata de un ingreso.

## Hallazgos

### H-01 · Corregir antes de la siguiente fase · La ruta de resumen no se ajusta al contrato
- **Tarea:** T134 (el campo de más viene de T133)
- **Dónde:** `apps/api/src/movimientos/movimientos.service.ts:196`, `apps/api/src/movimientos/resumen.repository.ts:33`, `:97` y `:115`, `packages/shared/src/movimiento.ts:90-97`
- **Qué falla:** son dos desviaciones:
  - Sin `agrupar`, la ruta agrupa por `mes`. El contrato fija `default: total`.
  - Cada periodo lleva además un campo `total`, igual a `gastos`, que el esquema `Resumen` no tiene.
  - El comentario del tipo compartido decía que `total` «se retira en T133». Ahora dice que «se mantiene opcional durante la transición», y ninguna tarea lo retira. Las pruebas `aislamiento.spec.ts:649,660` e `importes.spec.ts:167,188,201` dependen de él.
- **Por qué importa:** el criterio de T134 es «`GET /movimientos/resumen` conforme al contrato». El contrato es vinculante (AGENTS.md) y el Principio V exige un único contrato compartido. El registro de menores ya recoge `total` en el tipo compartido (M-08). Lo nuevo es que el servidor lo emite de verdad, con un significado (`gastos`) que nadie ha acordado.
- **Propuesta de solución:** que el valor por omisión de `agrupar` sea `total` en el servicio y en el repositorio. Que el repositorio deje de emitir `total` y que el tipo compartido lo pierda. Las pruebas de integración que leen `.total` del resumen deben pasar a comprobar `gastos`, `ingresos` y `balance`.

### H-02 · Corregir antes de la siguiente fase · El estado vacío añade dos accesos al alta, rellenos del color del tipo
- **Tarea:** T144
- **Dónde:** `apps/web/src/app/features/movimientos/lista/vacio.component.ts:72-109`
- **Qué falla:** el bloque vacío tiene dos enlaces propios, «Añadir ingreso» con fondo `secondary` y «Añadir gasto» con fondo `primary`, además del botón flotante. Cada uno repite la flecha: el SVG y, además, el carácter «↙» o «↗» en el texto.
- **Por qué importa:** contradice estos requisitos:
  - RF-042 dice que en estado vacío «la única acción disponible DEBE ser el alta de movimiento, con sus dos opciones (RF-037)».
  - RF-037 pide «un único botón que despliega dos opciones».
  - `DESIGN.md` §12.12 dice que «su única acción es el botón de alta con sus dos opciones».
  - `DESIGN.md` §12.2 reserva el color del tipo para flechas y textos de tipo, y aquí se usa como relleno de botón.
- **Propuesta de solución:** que en estado vacío la única vía al alta sea el botón de alta con sus dos opciones, sin enlaces paralelos rellenos del color del tipo y sin la flecha duplicada como carácter. Si la intención era mantener una llamada a la acción dentro de la tarjeta, como en la V1, la especificación no lo dice. Hay que preguntarlo antes de decidir.

### H-03 · Corregir antes de la siguiente fase · Los chips del filtro de tipo miden 36 px de alto
- **Tarea:** T141
- **Dónde:** `apps/web/src/app/features/movimientos/lista/lista.component.ts:94`, `:109` y `:134` (clase `h-9`)
- **Qué falla:** los tres chips «Todos», «Ingresos» y «Gastos» son los únicos controles táctiles de la aplicación que no llegan a 44 px de alto.
- **Por qué importa:** el Principio VI exige objetivos táctiles de al menos 44×44 px, y `DESIGN.md` §6 dice «sin excepciones». Lo provoca una contradicción interna de `DESIGN.md`: §8 define los chips con «alto 36px», sin decir nada del área táctil.
- **Propuesta de solución:** mantener los 36 px visuales del §8 si se quiere, pero con un área pulsable de al menos 44 px. Conviene también que `DESIGN.md` §8 aclare que los 36 px son la altura visual y no el objetivo táctil.

### H-04 · Corregir antes de la siguiente fase · La lista sigue hablando de «gasto» cuando el movimiento es un ingreso
- **Tarea:** T140 (la lista ya mezcla los dos tipos)
- **Dónde:** `apps/web/src/app/features/movimientos/lista/lista.component.ts:43`, `:46`, `:210`, `:312`, `:497`, `:508` y `:513`; `apps/web/src/app/features/movimientos/dashboard/dashboard.component.ts:225`
- **Qué falla:** al eliminar un ingreso desde el menú ⋮ de la lista, el diálogo dice «¿Eliminar este gasto?» y el aviso dice «Gasto eliminado correctamente». El «sin coincidencias» dice «No se han encontrado gastos», también con el filtro «Ingresos». Las etiquetas accesibles «Buscar gastos», «Acciones de gasto» y «Lista de gastos» tampoco se han adaptado.
- **Por qué importa:** son restos de «gasto» después del renombrado (`AGENTS.md`, errores típicos), y la persona ve un texto falso. RF-045 pide el mensaje de «sin coincidencias» de siempre, no uno que nombre un solo tipo. El formulario sí se adaptó en T143, así que el comportamiento es incoherente entre detalle y lista.
- **Propuesta de solución:** que los textos de la lista dependan del tipo del movimiento, como ya hace el formulario. Los genéricos («sin coincidencias», búsqueda, etiqueta de la sección) deberían hablar de movimientos.

### H-05 · Menor · Siguen en el almacén las funciones de suma de importes y los alias de la V1
- **Tarea:** T138
- **Dónde:** `apps/web/src/app/features/movimientos/movimientos.store.ts:42-80` y `:150-151`
- **Qué falla:**
  - `aCentimosBigInt`, `centimosACadena` y `sumarCadenasImporte` siguen exportadas y probadas, aunque ningún código de producción las usa ya.
  - `acumuladoMes` y `acumuladoAnio` sobreviven como alias de `gastosMes` y `gastosAnio`.
- **Por qué importa:** la revisión F8 (H-02) pidió que la suma del frontend desapareciera con T138. Una función de suma de importes disponible en el frontend invita a usarla, contra D-24 y el Principio III. Hoy no tiene efecto en el comportamiento.
- **Propuesta de solución:** retirar las tres funciones, sus pruebas y los dos alias, y adaptar los mocks que los referencian.

### H-06 · Menor · El selector de categoría tiñe el icono con el color del tipo
- **Tarea:** T143
- **Dónde:** `apps/web/src/app/features/movimientos/categoria-selector/categoria-selector.component.ts:57`
- **Qué falla:** el círculo del icono de la categoría elegida pasa a `bg-secondary-fixed text-secondary` con un ingreso y a `bg-primary-fixed text-primary` con un gasto.
- **Por qué importa:** `DESIGN.md` §12.2 limita el color del tipo a flechas y textos de tipo, y enumera dónde aparece: la señal de la lista, los chips, las píldoras del alta y las etiquetas de los indicadores. El icono de categoría no está en esa lista, y §10 lo define en `tertiary` sobre `surface-container`.
- **Propuesta de solución:** dar al icono del selector el mismo tratamiento para los dos tipos, sin color de tipo.

## Comprobaciones de la constitución
- **I · Aislamiento:** cumple. El resumen y el filtro de tipo filtran por el `idUser` del token. Ningún DTO acepta un identificador de usuario. La fase no toca consultas de categorías propias.
- **II · Secretos:** cumple. `git log --all --full-history -- .env apps/api/.env` sale vacío. No hay secretos nuevos.
- **III · Importes:** cumple en comportamiento. Totales y balance salen de SQL con `SUM … FILTER` y una resta, verificado en la base. El signo se añade sobre la cadena con U+2212. El diff de la fase no tiene ningún `Number()` ni `parseFloat` sobre importes. Queda código de suma sin uso (H-05).
- **IV · Errores:** cumple. Un rango invertido y un `tipo` desconocido responden `400` `VALIDACION`. No hay rutas de error nuevas que filtren detalles.
- **V · Contrato compartido:** incumple en el resumen (H-01): campo `total` fuera del contrato y valor por omisión distinto.
- **VI · Mobile-first:** incumple en los chips de tipo (H-03). El resto de controles nuevos (píldoras del alta, botón flotante, opciones del menú) llega a 44 px.
- **VII · Migraciones:** cumple. La fase no toca `apps/api/prisma`.
- **VIII · Especificación primero:** incumple en el estado vacío (H-02). No he encontrado nada más sin requisito.

## Criterios de terminación
| Tarea | ¿Se cumple? | Nota |
|---|---|---|
| T133 | Sí | Consulta parametrizada con `FILTER` y resta en SQL. Con `total` siempre hay un periodo, con ceros. Un balance negativo sale negativo, comprobado con `psql` porque la prueba unitaria simula `$queryRaw`. Emite además `total` (H-01) |
| T134 | No | `400` con rango invertido, sí. No es conforme al contrato: `agrupar` vale `mes` por omisión y aparece el campo `total` (H-01) |
| T135 | Sí | `tipo` opcional, validado con `IsIn` (400 si es desconocido), combinado con `AND` en las dos consultas |
| T136 | Sí | 34 iconos indexados por `codIcono`; la anilla del llavero a 1,1; Ventas sin moneda; las dos pruebas (`d_icono` frente a `icono.ts` y constante frente a `icono.ts`) existen y pasan |
| T137 | Sí | `+`, `−` (U+2212) o nada si es cero, sobre la cadena. Sin la opción, igual que en la V1 salvo que `-0.00` ya no muestra signo |
| T138 | Sí, con H-05 | Dos peticiones con `agrupar=total` y fechas del dispositivo; recarga tras alta, edición y baja; guarda el tipo |
| T139 | Sí | Estructura de §12.5; importes en `on-surface`; balance con signo; fila del año; moneda del perfil; ceros iniciales |
| T140 | Sí, con H-04 | Importe sin signo en `on-surface`; flecha de 13 px y palabra del color del tipo |
| T141 | Parcial | Chips fuera de la hoja, el cambio reinicia la lista, árbol del tipo y dos grupos con «Todos». Pero los chips miden 36 px (H-03) y el «sin coincidencias» habla de gastos (H-04) |
| T142 | Sí | Dos `<button>` de 44 px, `+`/`×`, cierre con el botón, tocando fuera y con Escape; cada opción navega con su tipo |
| T143 | Sí, con H-06 | Título con flecha; tipo fijado por la query; selectores filtrados por tipo; sin crear categorías; `tipoMovimiento` viaja en el alta |
| T144 | Parcial | Se decide sin filtros y deshabilita búsqueda, filtros y chips. Un mes sin movimientos no es estado vacío. Pero no se cumple «la única acción es el botón de alta» (H-02) |

## Lo que no he podido comprobar
- **El alta de un ingreso de punta a punta en la aplicación real** (criterio de T143). No he levantado la API ni la web en un navegador. Lo he comprobado leyendo el código, con las pruebas del formulario y con la inserción en la base. Ninguna prueba de integración de `apps/api/test` registra un ingreso por la API.
- **Las pantallas a 360 px y 1280 px.** No he renderizado la interfaz; la revisión visual se limita a las clases de Tailwind frente a `DESIGN.md`.
