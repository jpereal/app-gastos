# Bugs y mejoras detectados por usuarios de prueba — V1

**Feature:** `001-gastos-v1`
**Origen:** pruebas de usuarios sobre la aplicación Cuentas Claras, previas al paso a V2.
**Inicio:** 2026-10-29

Registro de incidencias comunicadas por usuarios de prueba. Cada una se analiza,
se propone una corrección y, **solo tras el OK del responsable**, se corrige en un
commit propio (`fix`, `style`, `refactor`… según corresponda).

## Cómo leer este documento

| Campo | Significado |
|---|---|
| **ID** | `BU-NNN`, correlativo y permanente |
| **Tipo** | `Error` (comportamiento incorrecto) · `Estilo` (desviación visual respecto a `DESIGN.md`) · `Mejora` (no está en la especificación) |
| **Severidad** | `Alta` · `Media` · `Baja` |
| **Estado** | `Abierto` · `Propuesto` · `Aprobado` · `Corregido (commit)` · `Descartado (motivo)` |

## Resumen

| ID | Tipo | Sev. | Título | Estado |
|---|---|---|---|---|
| BU-001 | Estilo | Media | Los selectores desplegables y los calendarios usan el aspecto nativo del navegador y no siguen `DESIGN.md` | Aplazado (ver `specs/003-gastos-V3/pendientes-futuras-versiones.md` §5, 2026-10-31) |
| BU-002 | Error | Media | Detalle y edición de gasto no muestran las categorías guardadas en los selectores | Corregido (3c33a1f) |
| BU-003 | Mejora | Baja | En el detalle de gasto se muestra «opcional» y los niveles de categoría vacíos | Corregido (7bdfbc4, 2561ca2) |
| BU-004 | Mejora | Baja | La URL del detalle de gasto muestra el identificador numérico (`/gastos/235`) | Incorporado a la V2 (opción B; `specs/002-gastos-V2/spec.md` RF-136, DP-45, 2026-10-31) |
| BU-005 | Error | Baja | El importe se muestra con coma en el detalle y con punto en la edición | Corregido (e3f54f4) |
| BU-006 | Error | Media | El campo de importe marca error mientras se escribe («12.» o «12,») y el mensaje no distingue cero, negativo y formato inválido | Corregido (e8dc448) |
| BU-007 | Estilo | Baja | El campo contraseña de login y registro no tiene placeholder | Corregido (5a0696c) |
| BU-008 | Mejora | Baja | En escritorio el panel de filtros debe salir centrado, no pegado abajo | Corregido (cf2af4e, ab24da7) |
| BU-009 | Error | Media | El botón de guardar del gasto parece activo aunque falten campos o haya errores | Corregido (a4e82f5) |
| BU-010 | Error | Media | Un campo vacío muestra su error solo por pasar el foco por él, sin escribir nada ni intentar enviar | Corregido (47ab9d6) |
| BU-011 | Error | Media | El error de un campo con contenido sigue apareciendo mientras se escribe, si el campo ya se había abandonado o se había intentado enviar | Corregido (03a88bf) |

---

## BU-001 — Selectores desplegables y calendarios sin el estilo de la aplicación

**Tipo:** Estilo · **Severidad:** Media · **Estado:** Aplazado a V2

### Qué ve el usuario

1. Al pulsar un campo de fecha se abre el **calendario nativo del navegador**
   (cabecera azul, día seleccionado en azul, enlaces «Borrar» / «Hoy»).
2. Al pulsar un selector de categoría se abre la **lista nativa del sistema**
   (fondo gris, opción activa en azul, tipografía del sistema, esquinas rectas).

En ambos casos, el campo cerrado sí respeta el diseño (borde `outline`, radio de
12 px, alto de 48 px), pero **el panel que se despliega no**: se rompe la coherencia
visual en el momento de interacción principal del formulario de gasto.

### Causa

Son controles nativos HTML (`<select>` y `<input type="date">`). El navegador
dibuja su panel desplegable fuera del DOM de la página, y **CSS no puede estilizarlo**:
la clase `appearance-none` del código solo quita la flecha del campo cerrado; las
`<option>` y el calendario siguen siendo del sistema operativo/navegador.

### Alcance (controles afectados)

| Tipo | Ubicación | Controles |
|---|---|---|
| `<select>` | `features/gastos/categoria-selector/categoria-selector.component.ts` (formulario de gasto) | Categoría, Subcategoría, Detalle |
| `<select>` | `features/gastos/filtros/filtros.component.html` (hoja de filtros) | Categoría, Subcategoría, Detalle |
| `<select>` | `features/auth/registro.component.ts` | País, Moneda y el tercero de la serie |
| `<select>` | `features/perfil/perfil.component.html` | Sexo, País |
| `<input type="date">` | `features/gastos/formulario/formulario.component.ts` | Fecha del gasto |
| `<input type="date">` | `features/gastos/filtros/filtros.component.html` | Desde, Hasta |

Las pruebas existentes que tocan estos controles: `categoria-selector.component.spec.ts`
(11 referencias), `filtros.component.spec.ts` (10), `formulario.component.spec.ts` (2)
y `responsive.spec.ts` (2).

### Requisito afectado

- `DESIGN.md` §8 «Campos y selectores» y «Selectores de categoría en cascada»:
  fondo `surface-container-lowest`, radio 12 px, borde `outline`, foco `primary`.
  Describe el **campo cerrado**; **no define el panel desplegable ni el calendario**.
- `DESIGN.md` §6 (elevación flotante), §7 (radios) y §9 (accesibilidad) aplican al
  panel, pero no hay especificación del componente.
- `spec.md` pide selectores en cascada (RF-071 a RF-073) y filtro por rango de
  fechas (RF-055); no exige un componente propio. `tasks.md` no tiene tarea para ello.

### Observación de proceso (Regla n.º 1 de `AGENTS.md`)

Sustituir los controles nativos por componentes propios es **funcionalidad nueva sin
requisito ni tarea**. Antes de implementarlo hace falta, como mínimo, ampliar
`DESIGN.md` §8 con la especificación del panel desplegable y del calendario.

### Riesgos a tener en cuenta

- **Móvil.** El uso es principalmente móvil, donde el selector y el calendario
  nativos son lo más accesible y usable (teclado numérico, ruedas del sistema, lectores
  de pantalla). Reemplazarlos puede empeorar la experiencia táctil y la accesibilidad.
- **Accesibilidad (§9).** Un desplegable y un calendario propios obligan a
  implementar teclado, `role="listbox"`/`combobox`, foco atrapado y anuncio a lectores.
- **Pruebas.** Cambiar el elemento rompe las pruebas que simulan `change` sobre `<select>`.

### Intento descartado (2026-10-29)

Se probó la opción B (componentes propios `shared/selector` y `shared/campo-fecha`, desarrollados desde cero, sin dependencias). Estéticamente gustó, pero el alcance era mayor que el pedido: la incidencia solo exigía **ajustar los estilos** de los selectores y del calendario a `DESIGN.md`. Los tres commits se eliminaron con `git reset --hard` (no llegaron a publicarse).

**Lección:** antes de elegir una solución que sustituye controles, confirmar el alcance con el responsable.

### Decisión (2026-10-29)

Se evaluó Spartan UI: exige Tailwind v4 (el proyecto usa 3.4) y su calendario trabaja con `Date` nativos. Se aplazó a la V2 y el 2026-10-31 salió de su alcance; el análisis y las opciones están en `specs/003-gastos-V3/pendientes-futuras-versiones.md` §5, sección BU-001.

---

## BU-002 — Los selectores de categoría no muestran lo guardado al abrir un gasto

**Tipo:** Error · **Severidad:** Media · **Estado:** Corregido

### Qué ve el usuario

Al abrir el detalle de un gasto (modo consulta) o su edición, los tres selectores
de categoría salen con el texto de relleno («Selecciona una categoría»,
«Selecciona una subcategoría (opcional)», «Selecciona un detalle (opcional)») aunque
el gasto tiene categoría guardada. Debe verse inicialmente la categoría elegida.

### Qué se sabe y qué no

- **Los datos sí llegan.** En las dos capturas, el círculo de icono junto a
  «Categoría» muestra el icono de una categoría concreta (cesta de la compra) y no
  el icono por defecto. Ese icono se calcula desde `codN1()`, así que el componente
  tiene la categoría de nivel 1. Lo que falla es **solo la parte visual del selector**.
- **Causa probable (por lectura del código, sin reproducir en navegador):**
  en `categoria-selector.component.ts` el valor se pasa al `<select>` con
  `[value]="codN1() ?? ''"`, y las `<option>` se generan con `@for` dentro del mismo
  `<select>`. Angular asigna `value` al `<select>` **antes** de que existan las
  opciones, cuando un `@for` o un valor llegan en el mismo ciclo (aquí
  `writeValue` se ejecuta con el gasto ya cargado). El navegador no encuentra la
  opción y deja la primera, la de relleno. Por eso en alta, donde la persona elige a
  mano, funciona.
- Los tests actuales no lo detectan: comprueban los signals (`codN1()`…), no el
  valor mostrado por el `<select>`.

### Alcance

| Dónde | Mismo patrón `[value]` + `@for` | ¿Afectado? |
|---|---|---|
| `features/gastos/categoria-selector/categoria-selector.component.ts` (detalle y edición de gasto) | Sí, tres selectores | **Sí, es el caso reportado** |
| `features/gastos/filtros/filtros.component.html` (al reabrir los filtros con valores guardados) | Sí, tres selectores | **Probable, sin comprobar** |
| Registro y perfil | No: usan `formControlName` sobre `<select>` | No |

### Requisito afectado

`spec.md` RF-071 a RF-073 (selectores en cascada) y la edición de un gasto
existente: el formulario debe mostrar el estado guardado. No hace falta cambiar la
especificación; es una corrección de comportamiento.

### Corrección propuesta

Marcar la opción elegida de forma explícita en cada `<option>` con
`[selected]`, en vez de depender de `[value]` en el `<select>`:

- Opción de relleno: `[selected]="codN1() === null"`.
- Cada categoría: `[selected]="cat.codCategoria === codN1()"`.
- Igual para los niveles 2 y 3.

Es un cambio de una línea por selector (6 líneas en el componente de categorías,
más 6 en la hoja de filtros si se incluye). No añade dependencias ni cambia
ficheros fuera de esos dos.

**Pruebas:** un test por nivel que cargue un gasto con `writeValue(20101)` y
compruebe el `.value` del `<select>` en el DOM; otro equivalente para filtros.

**Commit propuesto:** `fix:` (comportamiento incorrecto).

**Opción elegida:** la propuesta, aplicada también a la hoja de filtros.
**Commit:** `3c33a1f`

**Verificación:** los dos tests nuevos fallaban sin la corrección y pasan con ella (reproduce el fallo en jsdom, incluida la hoja de filtros, que quedó confirmada como afectada). 231 tests, `pnpm lint` y `pnpm typecheck` sin errores. **No verificado:** el aspecto en un navegador real.

---

## BU-003 — El detalle de gasto muestra «opcional» y selectores de categoría vacíos

**Tipo:** Mejora (ajuste de presentación) · **Severidad:** Baja · **Estado:** Corregido

### Qué ve el usuario

En la vista de detalle (modo consulta) de un gasto:

1. Subcategoría y Detalle llevan la etiqueta **«opcional»**, que solo tiene sentido
   al rellenar el gasto.
2. Se muestran siempre los tres selectores, aunque el gasto solo tenga guardados uno
   o dos niveles. En la captura, Detalle aparece con «Sin más detalle» porque el
   gasto no tiene tercer nivel.

### Comportamiento esperado (según el usuario de prueba)

| Modo | Etiqueta «opcional» | Selectores visibles |
|---|---|---|
| Detalle (consulta) | No | Solo los niveles con dato guardado: nivel 1; nivel 1 y 2; o los tres |
| Alta y edición | Sí, en niveles 2 y 3 | Los tres siempre |

### Causa

`categoria-selector.component.ts` pinta los tres selectores y las dos etiquetas sin
distinguir el modo. El formulario ya conoce el modo (`modo() === 'consulta'`), pero
solo se lo pasa al selector como `[deshabilitado]`, que **no es lo mismo**: bloquear
el control no implica ocultar niveles ni la etiqueta.

### Requisito afectado

- `spec.md` **RF-090**: «la vista de detalle DEBE mostrar todos los datos del gasto
  en modo consulta». Ocultar los niveles vacíos **no lo incumple**: se siguen
  mostrando todos los datos que el gasto tiene. No hace falta cambiar el requisito.
- `DESIGN.md` §8, «Selectores de categoría en cascada»: dice que los niveles 2 y 3
  llevan la etiqueta `opcional` y, en «Campos y selectores», que lo deshabilitado
  «se mantiene visible, nunca se oculta». Ninguno de los dos distingue el modo
  consulta, así que **hay una ambigüedad en el diseño**: conviene añadir una línea
  que lo aclare para que la excepción quede escrita (Principio VIII).

### Corrección propuesta

1. **Selector de categorías:** nuevo `input` booleano `soloConsulta` (por defecto
   `false`). Con `soloConsulta` verdadero:
   - no se pinta la etiqueta «opcional» en los niveles 2 y 3;
   - se oculta el nivel 2 si `codN2()` es nulo, y el nivel 3 si `codN3()` es nulo
     (el nivel 1 se muestra siempre; es obligatorio).
2. **Formulario:** pasar `[soloConsulta]="modo() === 'consulta'"` al selector. Alta y
   edición no cambian.
3. **`DESIGN.md` §8:** añadir al apartado «Selectores de categoría en cascada» una
   frase: en modo consulta no se muestra la etiqueta `opcional` y solo se muestran
   los niveles con dato guardado.
4. **Pruebas:** en consulta con solo nivel 1, con niveles 1 y 2 y con los tres (se ven
   1, 2 y 3 selectores y ninguna etiqueta «opcional»); en alta y edición, siempre
   tres selectores y etiquetas presentes.

Alcance: `categoria-selector.component.ts`, `formulario.component.ts` (una línea),
sus pruebas y una frase en `DESIGN.md`. Sin dependencias y sin tocar la hoja de
filtros (no tiene modo consulta).

**Commits propuestos:** `docs:` para `DESIGN.md` y `fix:` para el componente (o un
solo `fix:` si prefieres).

**Opción elegida:** la propuesta, con `DESIGN.md` incluido.
**Commits:** `7bdfbc4` (docs) y `2561ca2` (fix).

**Verificación:** los tests nuevos fallaban sin el cambio (la entrada `soloConsulta` no existía). 236 tests, `pnpm lint` y `pnpm typecheck` sin errores. **No verificado:** el aspecto en un navegador real.

---

## BU-004 — La URL del detalle de gasto muestra el identificador interno

**Tipo:** Mejora · **Severidad:** Baja · **Estado:** Aplazado a V2

### Qué ve el usuario

Al abrir un gasto, la barra de direcciones muestra `localhost:4200/gastos/235`. El
usuario de prueba considera que ese número es información interna que no le
interesa y no quiere verlo en la URL.

### Causa

La ruta es `gastos/:id` (`app.routes.ts`) y el `:id` es `idGasto`: la clave primaria
`BIGSERIAL` de `f_gasto` (`data-model.md`), la misma que el contrato usa en
`/gastos/{id}` (`openapi.yaml`). Es el diseño de la V1, no un fallo.

### Qué es y qué no es

- **No es una fuga de datos ajenos.** Pedir el gasto de otra persona devuelve 404
  indistinguible de uno inexistente (RF-097, y siempre se filtra por el `sub` del
  token). Adivinar números no da acceso a nada.
- **Sí revela algo menor:** al ser una secuencia global, el número deja ver cuántos
  gastos se han creado en total en el sistema y a qué ritmo. Con pocos usuarios de
  prueba es irrelevante; con muchos, es información sobre el negocio.
- **No hay forma de que la URL no lleve nada.** Para que recargar la página, volver
  atrás o guardar el enlace funcionen, la URL tiene que identificar el gasto.

### Opciones

| Opción | Qué ve el usuario | Coste | Comentario |
|---|---|---|---|
| **A. Dejarlo como está** | `/gastos/235` | Nulo | Válido si el motivo es solo estético. Se puede cerrar como «descartado» |
| **B. Identificador público opaco** (UUID en una columna nueva) | `/gastos/3f2b9c1e-…` | **Alto**: migración con relleno de los gastos existentes, contrato `openapi.yaml`, `data-model.md`, tipos compartidos, API, rutas y navegación de la lista, y pruebas | Elimina el número secuencial y la fuga de volumen. Sigue habiendo un texto en la URL, pero no legible ni predecible |
| **C. Codificar el número en el cliente** (tipo `hashids`) | `/gastos/k9Xp2` | Medio, y añade una dependencia | Es ofuscación reversible, no seguridad. La API sigue usando el número |
| **D. Sin identificador en la URL** (`/gastos/detalle` y el id en el estado del router) | `/gastos/detalle` | Medio | **Se rompe al recargar, al guardar el enlace y en algunos casos de «atrás»**: habría que redirigir a la lista. No recomendado |

### Requisito afectado

Ninguno de `spec.md`: la URL no es un requisito. Pero B toca el **contrato y el
modelo de datos**, que tienen autoridad sobre `plan.md` (Principio VIII): habría que
actualizar `spec.md`/`tasks.md` y el contrato antes de implementar.

### Recomendación

Preguntar el motivo al usuario de prueba:

- **Si es estético** («no me interesa verlo»): **A**, cerrar sin cambios. Cualquier
  otra opción sigue mostrando algo en la URL.
- **Si es de privacidad** (que no se vea un número secuencial): **B**, pero como
  tarea propia de la V2, con migración y contrato, no como arreglo rápido.

**Opción elegida:** B, identificador público opaco (UUID en una columna nueva).
**Decisión (2026-10-29):** se aplaza a la V2 porque toca el contrato y el modelo de datos y exige migración. Se incorpora a la V2 el 2026-10-31: `specs/002-gastos-V2/spec.md` RF-136 y DP-45 de `decisiones-previas.md`, con el cursor de paginación de DP-25. Sin cambios en el código de la V1.

---

## BU-005 — El importe cambia de formato entre el detalle y la edición

**Tipo:** Error · **Severidad:** Baja · **Estado:** Corregido

### Qué ve el usuario

El mismo gasto muestra el importe como **23,50** en el detalle (modo consulta) y como
**23.50** al pulsar «Editar». Debe verse igual.

### Causa

En `formulario.component.ts` hay dos caminos para rellenar el campo `importe`:

| Momento | Línea | Valor que se pone |
|---|---|---|
| Cargar el gasto (consulta) y `cancelar()` | `ImportePipe.formatearCifra(gasto.valueGasto)` | `23,50` (formato español) |
| `activarEdicion()` | `gasto.valueGasto` tal cual llega del API | `23.50` (punto) |

Los dos son correctos para cada propósito: el formato español es para leer, y el valor
bruto se puso en edición para que **el validador lo acepte**. El problema es que el
bruto usa punto y el resto de la aplicación coma (`DESIGN.md` §4: «1.234,56 €»).

### Por qué no basta con reutilizar `formatearCifra` en la edición

`formatearCifra` añade el **punto de millares** (`1.234,56`). El campo de edición lo
valida `PATRON_IMPORTE` (`/^(0|[1-9]d{0,9})([.,]d{1,6})?$/`), que **no admite**
puntos de millares: un importe de 1.234,56 € aparecería bien al abrir la edición pero
saldría como «El importe debe ser mayor que cero» y no se podría guardar sin
borrarlo. Con importes menores de 1.000 no se nota, y por eso es fácil pasarlo por
alto.

### Requisito afectado

`spec.md` RF-075 (el importe admite dos decimales y se redondea en el servidor) y
`DESIGN.md` §4 (formato de moneda español, tratado como cadena, nunca como
`number`: Principio III). No hace falta cambiarlos.

### Corrección propuesta

Rellenar el campo de edición con **coma decimal y sin separador de millares**, solo
con operaciones de cadena:

- Un método pequeño (por ejemplo `ImportePipe.formatearEditable`, o una función
  local en el formulario) que convierte `"1234.50"` en `"1234,50"`.
- `activarEdicion()` lo usa en lugar de `gasto.valueGasto`.
- El guardado no cambia: `normalizarImporteCadena` ya convierte la coma en punto.

Resultado: detalle `1.234,50`, edición `1234,50`. Misma coma; lo único que difiere
es el punto de millares, que en un campo editable no se puede mantener sin ampliar el
validador. Si prefieres que la edición también muestre los millares, habría que
**ampliar `PATRON_IMPORTE`** para aceptarlos y probar que no cambian los importes
guardados: es una opción más grande y la dejo a tu criterio.

**Pruebas:**

- Edición de un gasto de 45,50 → el campo muestra `45,50` (se actualiza el test
  actual, que espera `45.50`).
- Edición de un gasto de 1234,50 → muestra `1234,50` y el formulario sigue siendo
  válido.
- Guardar tras editar envía `valueGasto` con punto (`1234.50`).
- Ningún paso convierte el importe a `number`.

**Commit propuesto:** `fix:`

**Opción elegida:** la segunda: ampliar `PATRON_IMPORTE` para aceptar el punto de millares, y que la edición muestre `1.234,50`, igual que el detalle.
**Commit:** `e3f54f4`

**Regla aplicada.** El punto cuenta como millares **solo si hay coma decimal** y agrupa de tres en tres (`1.234,56`, `1.234.567,89`; hasta 10 cifras enteras). Sin coma, `1.234` sigue siendo un decimal (1,234), como antes: un test existente (`12.345` → `12.345`) lo exigía, y reinterpretarlo habría cambiado en silencio el valor de importes que ya se escribían así. Con coma no hay ambigüedad, porque solo puede haber un separador decimal.

**Verificación:** los tests nuevos fallaban antes del cambio. 240 tests, `pnpm lint` y `pnpm typecheck` sin errores. Todo con cadenas, sin convertir a `number`. **No verificado:** el aspecto en un navegador real ni el guardado contra la API real: el guardado se comprueba solo en la normalización (`1.234,50` → `1234.50`).

---

## BU-006 — El importe marca error mientras se escribe

**Tipo:** Error · **Severidad:** Media · **Estado:** Corregido

### Qué ve el usuario

Al escribir un importe grande, en cuanto se teclea el separador decimal («12.» o «12,»)
aparece «El importe debe ser mayor que cero.», aunque el usuario está a medias. El
mensaje desaparece al añadir un dígito. Tampoco es cierto en ese momento: 12 es mayor
que cero.

Esto se detectó al probar BU-005 con importes de miles, donde es más probable
escribir el separador antes de las cifras siguientes (`1.234,`).

### Causa

Dos cosas juntas en `formulario.component.ts`:

1. **Cuándo se muestra.** `importeTocadoYConError()` muestra el error si el control es
   inválido y está *dirty o touched*. *Dirty* se activa con la primera tecla, así que la
   validación se enseña **en cada pulsación**.
2. **Qué se valida.** `PATRON_IMPORTE` exige al menos un dígito tras el separador:
   «12.» y «12,» no cumplen el patrón y el validador devuelve el mismo error que para
   cero, para un negativo o para texto cualquiera.

Y el mensaje es siempre el mismo: «mayor que cero», aunque el fallo sea de formato
(«12,34,56», «abc», «1e5»), lo que despista.

### Opinión sobre lo que propone el usuario de prueba

| Propuesta | Valoración |
|---|---|
| No saltar al escribir «12.» o «12,» | **De acuerdo.** Es un estado intermedio normal, no un error |
| Esperar a que se quite el foco | **De acuerdo.** En `spec.md` HU-3 criterio 4 el rechazo ocurre «cuando pulso guardar»: no se exige avisar mientras se escribe |
| Al salir del campo, quitar el separador final («12.» → «12») | **De acuerdo, con una precaución** (ver abajo) |
| El mensaje «mayor que cero» solo para negativos | **Casi.** Debe salir también con **cero** (RF-074, RN-009 y HU-3 criterio 4: «cero o negativo»). Lo que no debe pasar es que salga con texto no numérico, donde el mensaje es incorrecto |

### Precaución al limpiar el separador final

Con la regla de BU-005, el punto solo es de millares si hay coma. Si al salir del campo
se borrase la coma de `1.234,` quedaría `1.234`, que se interpretaría como el decimal
**1,234 € (1,23 €)** en lugar de **1234 €**. Es un cambio silencioso de importe.

Por eso la limpieza debe ser:

| Al salir del campo | Resultado |
|---|---|
| `12.` o `12,` | `12` |
| `1.234,` (millares + coma final) | `1234` (se quitan también los puntos de millares) |
| `1.234.` (ambiguo) | **No se toca**: queda un error de formato, el usuario decide |

### Requisito afectado

`spec.md` RF-074 y RN-009 (importe estrictamente positivo) y HU-3 criterio 4. No hace
falta cambiarlos: el comportamiento propuesto los cumple, y es una mejora de cuándo y
cómo se avisa. `plan.md` §8.4 (política de mensajes del formulario, EM-035): conviene
revisar que los textos nuevos sigan esa política.

### Corrección propuesta

1. **Cuándo.** El error del importe se muestra solo si el control es inválido **y
   *touched*** (ya sin foco, o tras pulsar «Guardar», que ya llama a
   `markAllAsTouched()`). Se deja de usar *dirty* para este campo; la descripción y la
   fecha no cambian.
2. **Limpieza.** Al perder el foco (y al principio de `guardar()`, por si se envía con
   Enter sin salir del campo) se aplica la tabla anterior. Función pura de cadenas,
   sin convertir a `number`.
3. **Mensajes.** Tres casos en el validador, con un texto cada uno:
   - cero o negativo → «El importe debe ser mayor que cero.»
   - texto no numérico o mal formado → «Escribe el importe con números, por ejemplo 12,50.»
   - vacío → «Escribe el importe.»
   Esto último va **más allá de lo pedido**; si no lo quieres, se deja «mayor que cero»
   solo para cero y negativo y un texto genérico de formato para el resto.
4. **Pruebas:** «12.» y «12,» no muestran error mientras hay foco, y sí lo muestran si
   siguen incompletos al salir; `12.` y `12,` quedan como `12`; `1.234,` queda
   `1234`; `1.234.` no se toca; «0», «-5» y «abc» muestran cada uno su mensaje;
   «Guardar» con importe incompleto no envía nada.

Alcance: `formulario.component.ts` y su prueba. Sin dependencias, sin tocar contrato
ni modelo de datos.

**Commit propuesto:** `fix:`

### Alternativa propuesta por el usuario de prueba: filtrar lo que se puede teclear

El campo de importe es un `<input type="text">`: hoy admite cualquier carácter y la
validación llega después. Se propone que **solo admita cifras y coma**. Es mejor idea
que la corrección anterior para varios casos, y cambia el plan.

**Qué resuelve:**

- No se puede escribir texto ni «-»: desaparecen de golpe los casos de formato inválido
  y de negativos, y con ellos casi todos los mensajes distintos.
- El peligro de `1.234,` → `1.234` (leído como 1,234 €) **deja de existir**, porque
  mientras se edita no hay puntos y la limpieza del separador final es trivial: quitar
  la coma sobrante.
- Solo hay que vigilar **un** carácter: la coma.

**Lo que NO resuelve por sí solo:**

- «12,» sigue siendo un estado intermedio posible. Hay que seguir sin marcar error
  mientras se escribe (solo al salir del campo o al guardar) y quitar la coma final al
  salir.
- «0» y «0,00» siguen siendo inválidos (RF-074): «El importe debe ser mayor que cero»
  se queda para el cero, que ahora es su único caso.

**Decisiones que hay que tomar:**

1. **¿Qué pasa con el punto que se teclea?**
   - **Ignorarlo** (lo que se pide): `1.234,56` escrito con puntos de millares queda
     `1234,56`, correcto. Pero `12.5` escrito con teclado de punto decimal queda
     `125`, y el usuario lo ve al instante.
   - Convertirlo en coma: `12.5` → `12,5`, correcto, pero `1.234,56` → `1,23456`
     (se ve al instante, pero no se corrige solo).
   - Recomendado: **ignorarlo**; en España el teclado numérico y los móviles escriben
     coma, y así los millares tecleados a mano no alteran el importe.
2. **Pegar texto.** El filtro de teclas no cubre pegar. Al pegar se aplica la regla de
   BU-005 y se muestra con coma: `1.234,56` → `1234,56`; `12.5` → `12,5`; `-5` → `5`
   (**cambia el signo en silencio**: se puede rechazar el pegado si lleva «-»).
3. **Millares en pantalla.** BU-005 se cerró para que la edición muestre `1.234,50`, como
   el detalle. Si el campo solo admite cifras y coma, hay dos caminos:
   - **(a)** La edición muestra `1234,50` (sin millares). Simple, pero **vuelve a haber
     diferencia** con el detalle (`1.234,50`) y se pierde parte de lo acordado en BU-005.
   - **(b) Recomendado:** el campo agrupa los millares **solo al salir** y los quita **al
     entrar** para editar. En pantalla se ve `1.234,50` en reposo, como el detalle, y al
     editar `1234,50`. Mantiene lo de BU-005 y evita el peligro, porque durante la
     edición no hay puntos. Solo agrupa la parte entera: **no rellena ni recorta
     decimales** (si no, `2,999` se quedaría en `2,99` y el servidor lo redondearía
     distinto, RN-012).

**Plan revisado (con (b)):**

1. Al teclear: se descartan los caracteres que no sean cifra o coma, se admite una sola
   coma, y se mantienen los límites actuales (10 cifras enteras, 6 decimales).
2. Al pegar: regla del punto 2.
3. Al entrar en el campo: se quitan los puntos de millares.
4. Al salir y al principio de `guardar()`: se quita la coma final y se agrupan los
   millares de la parte entera.
5. El error del importe solo se muestra si es inválido y *touched* (ya sin foco o tras
   «Guardar»). Un mensaje para el cero («El importe debe ser mayor que cero.») y otro
   para el vacío si se quiere (`Escribe el importe.`).
6. Se conserva el patrón con millares de BU-005: tras salir del campo, el valor lleva
   puntos.
7. Pruebas: caracteres descartados al teclear, una sola coma, pegado con las tres
   variantes, `1234,` → `1.234` al salir, `1.234` → `1234` al entrar, «0» da su mensaje,
   «12,» sin error con foco, y «Guardar» con importe incompleto no envía nada.

Alcance: `formulario.component.ts`, su prueba y, si se agrupa en una función de
cadenas reutilizable, `importe.pipe.ts`. Sin dependencias, sin tocar contrato ni
modelo de datos. Riesgo principal: manejar bien la posición del cursor al reescribir el
valor del campo; se prueba en el navegador además de en los tests.

### Resolución (2026-10-29)

**Opción elegida:** la alternativa del usuario de prueba (filtrar a cifras y coma) con millares agrupados al salir (b).
**Commit:** `e8dc448`

**Decisiones del usuario de prueba:**

- El punto tecleado se ignora **y avisa al instante** («Solo se admiten cifras y coma.»).
- Pegar: se rechaza con «-» («El importe debe ser mayor que cero.») o con puntos y otros caracteres, incluido `1.234,56` («Solo se admiten cifras y coma.»).
- Segunda coma: «Usa una sola coma.». Pasarse de cifras: «Se permiten números hasta 10 cifras enteras y 6 decimales.».
- Al salir con miles y sin coma se añade `,00` (`1234` → `1.234,00`) para que el punto no se lea como decimal.
- No se añade mensaje nuevo para el campo vacío.

**Comportamiento aplicado:** `beforeinput` y `paste` cancelan lo no admitido; un `input` filtra como red de seguridad para teclados con composición; al entrar se quitan los puntos de millares; al salir y al guardar se quita la coma final y se agrupan los millares; el error solo se muestra con el campo *touched*.

**Verificación:** 12 tests nuevos (teclas, pegado, red de seguridad, salir/entrar, `,00`, guardar con «12,» y funciones puras); 253 tests, `pnpm lint` y `pnpm typecheck` sin errores. **No verificado:** en un navegador real (posición del cursor, teclados móviles con composición, pegar desde el portapapeles real).

**Límites conocidos:** pegar un importe con puntos (también el que muestra el propio campo en reposo, `1.234,50`) se rechaza, como se pidió. `plan.md` §8.4 (política de mensajes) no se ha actualizado con los cuatro avisos nuevos.

---

## BU-007 — El campo contraseña de login y registro no tiene placeholder

**Tipo:** Estilo (consistencia) · **Severidad:** Baja · **Estado:** Corregido

### Qué ve el usuario

En «Iniciar sesión» y «Crear cuenta» el campo contraseña aparece vacío. En el formulario de
«Cambiar contraseña» sí lleva un texto de relleno (`••••••••`). Debe ser coherente.

### Causa

Nadie lo añadió: los dos campos no tienen atributo `placeholder`.

| Pantalla | Campo | Placeholder hoy |
|---|---|---|
| Login (`login.component.ts`, `#login-password`) | contraseña actual | **ninguno** |
| Crear cuenta (`registro.component.ts`, `#reg-password`) | contraseña nueva | **ninguno** |
| Cambiar contraseña (`cambio-password-modal.component.html`) | actual | `••••••••` (8) |
| Cambiar contraseña (ídem) | nueva | `••••••••••••` (12) |
| Eliminar cuenta (`baja-cuenta-modal.component.html`) | contraseña | `••••••••` (8) |

Otros campos de esas pantallas sí lo tienen (correo `tu@correo.com`, nombre, apellidos).

### Requisito afectado

Ninguno de `spec.md`. `DESIGN.md` §8 «Campos y selectores» no define placeholders; el estilo
(`placeholder:text-outline`) ya viene de `obtenerClasesControlFormulario`. Es una
consistencia de la interfaz, no una funcionalidad nueva.

### Corrección propuesta

Reutilizar los mismos valores que ya existen, según el tipo de contraseña:

- **Login** (contraseña actual): `placeholder="••••••••"`, como «contraseña actual» del cambio.
- **Crear cuenta** (contraseña nueva): `placeholder="••••••••••••"`, como «contraseña nueva»
  del cambio.

Una línea por pantalla, sin dependencias ni cambios de estilo (el color del placeholder ya
está en la clase del campo). El texto de ayuda de «Crear cuenta» («Mínimo 8 caracteres…») no
cambia.

**Pruebas:** que cada campo tenga el `placeholder` indicado.

**Commit propuesto:** `style:`

**Opción elegida:** la propuesta.
**Commit:** `5a0696c`

**Verificación:** los dos tests nuevos fallaban antes del cambio. 255 tests, `pnpm lint` y `pnpm typecheck` sin errores. **No verificado:** el aspecto en un navegador real.

---

## BU-008 — En escritorio el panel de filtros debe salir centrado

**Tipo:** Mejora (ajuste de presentación) · **Severidad:** Baja · **Estado:** Corregido

### Qué ve el usuario

En escritorio el panel de filtros aparece pegado al borde inferior, como una hoja de móvil,
con las esquinas redondeadas solo arriba y un asa de arrastre. Debe aparecer **centrado en
el medio de la pantalla** en escritorio, y **abajo (como ahora)** en móvil.

### Causa

`filtros.component.html` define un único comportamiento, el de móvil:
`fixed bottom-0 inset-x-0 … rounded-t-xl max-w-lg mx-auto`. Ya se centra en horizontal
(`max-w-lg mx-auto`) y se queda anclado abajo en todas las anchuras.

### Requisito afectado

- `spec.md` **RF-134**: toda pantalla utilizable en móvil y escritorio. Se sigue cumpliendo;
  no hace falta cambiarlo.
- `DESIGN.md` §8 «Hoja inferior»: «Para filtros. Radio 12px solo en las esquinas
  superiores, asa de arrastre centrada…». Solo describe la hoja de móvil, así que **hay que
  ampliarlo** para que el comportamiento de escritorio quede escrito (Principio VIII).

### Corrección propuesta

Mobile-first (`DESIGN.md` §5: lo sin prefijo es móvil y `md:` añade lo de pantallas
mayores):

1. **Base (móvil), sin cambios:** pegada abajo, solo esquinas superiores redondeadas, con asa.
2. **Desde `md` (768 px):**
   - centrada en vertical (`md:bottom-auto md:top-1/2 md:-translate-y-1/2`) y ya lo está en
     horizontal;
   - las cuatro esquinas redondeadas a 12px (`md:rounded-xl`);
   - sin asa de arrastre (`md:hidden`): no tiene sentido sin gesto táctil;
   - altura máxima del cuerpo ajustada para que el diálogo entero quepa en pantallas bajas.
3. **`DESIGN.md` §8:** ampliar «Hoja inferior» con el comportamiento de escritorio: diálogo
   centrado de 12px en las cuatro esquinas, sin asa; el fondo oscurecido y la sombra de modal
   no cambian.
4. **Pruebas:** que el panel conserve las clases de móvil (`bottom-0`, `rounded-t-xl`) y
   que lleve las clases de `md:` para centrarse y redondear las cuatro esquinas. Los tests
   actuales de `max-w-lg mx-auto w-full` se mantienen.

**Decisión pendiente: el punto de corte.** Propongo `md` (768 px), así tablets en vertical y
escritorio ven el diálogo centrado y los móviles la hoja. Si se prefiere que las tablets
sigan con la hoja inferior, el corte sería `lg` (1024 px).

Alcance: `filtros.component.html`, su prueba, y una frase en `DESIGN.md`. Sin dependencias
ni lógica nueva; no afecta a Esc, al fondo oscurecido ni al cierre.

**Commits propuestos:** `docs:` para `DESIGN.md` y `style:` para el panel.

**Opción elegida:** la propuesta, con el corte en `md` (768 px).
**Commits:** `cf2af4e` (docs) y `ab24da7` (style).

**Verificación:** el test nuevo fallaba antes del cambio. 256 tests, `pnpm lint`, `pnpm typecheck` y `ng build` sin errores. Se comprobó en el CSS generado que las cinco reglas `md:` existen. **No verificado:** el aspecto en un navegador real, ni que el diálogo quepa entero en pantallas de escritorio muy bajas (el cuerpo mantiene su altura máxima de 72vh).

---

## BU-009 — El botón de guardar parece activo aunque el gasto no sea válido

**Tipo:** Error (de estado visual) · **Severidad:** Media · **Estado:** Corregido

### Qué ve el usuario

En «Nuevo gasto» y en «Editar gasto», con un campo obligatorio vacío o con errores (en la
captura, el importe vacío y el mensaje «El importe debe ser mayor que cero.»), el botón
«Guardar» se ve activo. Al pulsarlo no hace nada útil: el formulario se bloquea por dentro y
solo marca los errores. Debe verse **inactivo** mientras el gasto no se pueda guardar.

### Causa

En `formulario.component.ts` los dos botones (`btn-guardar-gasto` en alta y
`btn-guardar-edicion` en edición) solo se desactivan mientras se guarda:

```html
[disabled]="guardando()"
```

La validez del formulario no interviene: `guardar()` la comprueba dentro (`form.invalid` →
`markAllAsTouched()` y `return`), así que el bloqueo existe pero no se refleja en el botón.
Los estilos de inactivo (`disabled:opacity-45`) ya están en las clases del botón; solo falta
activarlos.

### Requisito afectado

`spec.md` HU-3 criterio 4 y RF-074: rechazar un importe de cero o negativo «indicándome el
motivo». `DESIGN.md` §8 «Campos y selectores»: lo deshabilitado «se mantiene visible» con
opacidad 0,45 y cursor no permitido. No hace falta cambiar ninguno de los dos.

### Qué hay que cuidar

1. **Que el usuario sepa qué falta.** Desde BU-006 los errores solo se muestran al salir del
   campo o al pulsar «Guardar». Si el botón está deshabilitado de verdad, no se puede pulsar y un
   campo obligatorio que nunca se ha tocado (por ejemplo el importe de un gasto nuevo) no
   mostraría ningún motivo: el botón quedaría inactivo sin explicación.
2. **El importe a medias** (`12,`) es inválido para el validador mientras se escribe, aunque
   «Guardar» lo limpia y lo acepta. Si el botón mira la validez en bruto, se apagaría con `12,`
   y, al pulsarlo, el campo perdería el foco, se limpiaría y haría falta un segundo clic. Hay que
   evaluar el importe ya limpiado (`limpiarImporteAlSalir`), no el valor bruto.
3. Alcance de «campo necesario»: importe, descripción, fecha (no futura) y categoría de primer
   nivel; es decir, la validez del formulario completo.

### Opciones

| Opción | Cómo se ve | Cómo se comporta | Comentario |
|---|---|---|---|
| **A. `disabled` real** | Inactivo (opacidad 0,45) | No se puede pulsar ni enfocar | Lo habitual y lo más simple. Sin explicación para campos sin tocar (punto 1) |
| **B. Aspecto inactivo con `aria-disabled`** (recomendada) | Inactivo (opacidad 0,45, cursor no permitido) | Sigue pudiéndose pulsar: **no guarda**, pero marca los errores y enseña qué falta | Resuelve el punto 1 y es accesible: el botón sigue en el orden de tabulación y los lectores de pantalla lo anuncian como no disponible |

En las dos opciones, la condición de inactivo es la misma: formulario no válido (con el importe
evaluado ya limpiado) **o** guardando.

### Corrección propuesta

1. Un método `puedeGuardar()` en el formulario: el formulario es válido considerando el importe
   limpiado, y no se está guardando.
2. **Opción A:** `[disabled]="!puedeGuardar()"` en los dos botones.
   **Opción B:** `[attr.aria-disabled]="!puedeGuardar()"`, la clase de inactivo condicionada a
   `!puedeGuardar()` (`opacity-45 cursor-not-allowed`), y `guardar()` sigue marcando los
   errores como hasta ahora (no cambia).
3. Pruebas: botón inactivo con importe vacío, con descripción vacía, con fecha futura y sin
   categoría, en alta y en edición; activo con todo correcto; sigue activo con el importe
   `12,`; y, solo en B, pulsarlo con el formulario inválido marca los errores y no guarda.

Alcance: `formulario.component.ts` y su prueba. Sin dependencias ni cambios de contrato.

**Nota sobre la captura:** el importe aparece vacío en una edición. Supongo que se borró a
propósito para probar el botón; si no es así, es otro problema (al pulsar «Editar» el importe
se rellena con el del gasto) y habría que comprobarlo.

**Commit propuesto:** `fix:`

**Opción elegida:** B (aspecto inactivo con `aria-disabled`, sigue pudiéndose pulsar para mostrar los errores).
**Commit:** `a4e82f5`

**Verificación:** 3 de los 5 tests nuevos fallaban antes del cambio (estado inactivo en alta, en sus casos y en edición); los otros 2 describen comportamiento que ya existía (activo con «12,» y que pulsar marca los errores) y siguen pasando. 261 tests, `pnpm lint` y `pnpm typecheck` sin errores. **No verificado:** el aspecto en un navegador real ni con un lector de pantalla.

---

## BU-010 — Un campo vacío muestra error solo por pasar por él

**Tipo:** Error (de comportamiento) · **Severidad:** Media · **Estado:** Corregido

### Qué ve el usuario

En los formularios, al poner el foco en un campo y pasar al siguiente sin escribir nada, salta
el mensaje de error de ese campo. Ejemplo: en «Crear cuenta», entrar en Nombre y pasar a
Apellidos muestra «Introduce tu nombre». El error solo debe aparecer si hay **algo escrito**
que sea incorrecto, o si la persona **intenta enviar** el formulario (Crear / Guardar).

### Causa

Los formularios deciden mostrar el error con *touched* (el campo ha perdido el foco), sin mirar
si tiene contenido. Cada pantalla lo hace a su manera:

| Pantalla | Cómo decide hoy | Fichero |
|---|---|---|
| Login | `invalid && (touched \|\| intentoEnvio)` | `login.component.ts` |
| Crear cuenta | ídem (más un caso especial para el nombre con solo espacios) | `registro.component.ts` |
| Gasto (descripción, fecha, categoría) | `invalid && (dirty \|\| touched)` | `formulario.component.ts` |
| Gasto (importe) | `invalid && touched` (BU-006) | `formulario.component.ts` |
| Perfil (nombre, apellidos, país) | `touched && invalid` en la plantilla | `perfil.component.html` |
| Cambiar contraseña (actual, nueva, «distinta de la actual») | `touched && invalid` en la plantilla | `cambio-password-modal.component.html` |
| Eliminar cuenta (contraseña) | `touched && invalid` en la plantilla | `baja-cuenta-modal.component.html` |

Un campo obligatorio vacío es inválido (`required`), así que con solo haber estado enfocado
(`touched`) ya se muestra el error. Además, en **Perfil** el botón «Guardar» no hace nada si el
formulario es inválido y no marca ningún error: hoy el aviso depende solo de `touched`.

### Requisito afectado

Ninguno de `spec.md` fija cuándo se muestra un error de validación (RF-014 pide indicar qué
requisitos incumple una contraseña, RF-074 rechazar un importe de cero; nada dice «al salir
del campo»). `DESIGN.md` tampoco lo define. Es un criterio de interfaz común que conviene
dejar escrito en un solo sitio.

### Regla propuesta

Un campo muestra su error si **es inválido** y se cumple **una** de estas dos:

1. **Se ha intentado enviar** el formulario (pulsar Crear / Guardar / Iniciar sesión…), aunque el
   campo esté vacío.
2. **Se ha salido del campo y tiene algo escrito** (los espacios solos cuentan como vacío).

Consecuencias:

- Pasar el foco por un campo vacío **no** muestra nada.
- Escribir y luego borrar todo deja el campo vacío: tampoco muestra nada hasta enviar.
- Un correo mal escrito, una contraseña que incumple los requisitos, un texto demasiado largo o
  un importe de cero **sí** se muestran al salir del campo, como ahora.
- No se muestran mientras se escribe (como ya se acordó en BU-006).
- Los avisos inmediatos del importe de BU-006 (carácter no admitido…) no cambian.

### Corrección propuesta

1. **Una función compartida** (`shared/`, por ejemplo `debeMostrarError(control, intentoEnvio)`)
   con la regla anterior, para que todas las pantallas decidan igual y el criterio viva en un
   único sitio.
2. **Una señal `intentoEnvio`** en cada componente que aún no la tiene (gasto, perfil, cambio de
   contraseña y baja de cuenta; login y registro ya la tienen). Se activa al pulsar el botón de
   enviar, también cuando el formulario es inválido.
3. **Sustituir** las condiciones de la tabla por la función compartida.
4. **Perfil:** que «Guardar» con el formulario inválido active `intentoEnvio` y muestre los
   errores, en lugar de no hacer nada. Se reinicia al editar de nuevo o cancelar.
5. **Contraseña «distinta de la actual»:** se muestra si se ha intentado enviar o si la nueva
   contraseña tiene contenido y se ha salido del campo.
6. **Pruebas:** por cada formulario, entrar y salir de un campo vacío no muestra error; con
   contenido inválido sí lo muestra al salir; tras intentar enviar se muestran todos, incluidos
   los vacíos; y escribir y borrar no deja error. Más pruebas de la función compartida.

Alcance: unos siete ficheros de la web (los de la tabla) y sus pruebas, más la función nueva. Sin
dependencias, sin tocar el contrato ni el modelo de datos. Algunas pruebas actuales que dan por
bueno el error al salir de un campo vacío habrá que ajustarlas.

**Decisión pendiente:** si prefieres que un campo con contenido inválido muestre el error ya al
escribir (no solo al salir), es una variante; propongo mantener «al salir» por coherencia con
BU-006.

**Commit propuesto:** `fix:`

**Opción elegida:** la propuesta, manteniendo el aviso «al salir del campo» (no mientras se escribe), en todas las pantallas.
**Commit:** `47ab9d6`

**Resolución:** función compartida `shared/validacion.ts` (`debeMostrarError`, `campoVacio`) usada por login, registro, formulario de gasto (descripción, fecha, categoría e importe), perfil, cambio de contraseña y baja de cuenta. `intentoEnvio` nueva en gasto, perfil, cambio de contraseña y baja. En Perfil, «Guardar» con el formulario inválido ahora muestra los errores. «Distinta de la actual» sale si hay intento de envío o si la nueva tiene algo escrito y se salió del campo.

**Verificación:** 21 tests nuevos (7 de la función compartida y 14 de pantallas). Ejecutados contra el código anterior, 6 fallan (los de «campo vacío sin error»); los que comprueban lo que ya funcionaba (contenido inválido al salir, errores tras enviar) pasan en ambos casos, como se esperaba. 282 tests, `pnpm lint` y `pnpm typecheck` sin errores. **No verificado:** el aspecto en un navegador real, ni formularios con campos que esta incidencia no cubre (buscador, filtros).

---

## BU-011 — El error sigue apareciendo mientras se escribe

**Tipo:** Error (de comportamiento) · **Severidad:** Media · **Estado:** Corregido

### Qué ve el usuario

En login y registro, en los campos de correo y contraseña, el mensaje de error aparece
**mientras se escribe** (por ejemplo «El correo electrónico no tiene un formato válido» al teclear
`ana@`). Se acordó en BU-010 que el aviso solo salga **al salir del campo** (o al intentar enviar),
nunca mientras se escribe.

### Causa

BU-010 resolvió el caso de los campos **vacíos**, pero la regla que se implementó no distingue
«estoy escribiendo en este campo» de «ya salí de él»:

```
mostrar error  =  inválido  Y  ( se intentó enviar   O   (se salió del campo alguna vez  Y  tiene algo escrito) )
```

`touched` se activa la **primera** vez que el campo pierde el foco y ya no se desactiva. A partir de
ahí la condición se vuelve a evaluar en cada pulsación. Pasa en dos situaciones:

1. **Se vuelve a un campo ya abandonado.** Se escribe `ana`, se pasa a otro campo, se vuelve al
   correo y se sigue escribiendo: el campo ya está `touched`, así que el error sale y se actualiza
   mientras se teclea.
2. **Tras un intento de envío fallido** (`intentoEnvio`), todos los errores quedan «vivos» y cambian
   con cada tecla.

La contraseña de registro es el caso más visible: «La contraseña debe incluir: …» cambia con cada
carácter una vez que el campo se ha abandonado.

**Confirmado con la captura del usuario de prueba (registro):** el correo muestra «no tiene un formato válido» con un solo carácter («s») y la contraseña ya está rellena. Es la secuencia típica del caso 1: se pasó por el correo vacío (queda `touched`), se rellenó la contraseña y al volver al correo, la primera letra ya muestra el error. No se ha reproducido en un navegador, pero la captura encaja con la causa.

### Requisito afectado

Ninguno de `spec.md`. Es una precisión de la decisión de BU-010: el aviso se calcula al salir del
campo, no mientras se escribe en él.

### Opciones descartadas

- **`updateOn: 'blur'` en los controles.** El valor y la validez solo se actualizan al salir del
  campo y no hay error «mientras se escribe». Pero al pulsar Enter, el formulario se envía **antes**
  de que el campo pierda el foco y viaja el valor antiguo. Y rompería el botón de guardar del gasto
  (BU-009) y la limpieza del importe (BU-006), que necesitan el valor en vivo.

### Corrección propuesta

**Ocultar el error de un campo mientras tiene el foco**, y volver a mostrarlo al salir.

1. `shared/validacion.ts`: una señal con el campo que tiene el foco, y `debeMostrarError` devuelve
   `false` si el control evaluado es ese. Al ser una señal, las plantillas se actualizan solas.
2. **Una directiva compartida** que se aplica a cualquier `formControlName` y registra el control al
   recibir y perder el foco (`focusin` / `focusout`; con `focusin` también valen los selectores
   compuestos, como el de categorías). Así no hace falta tocar cada `<input>`.
3. Se importa la directiva en los componentes que ya usan `debeMostrarError`: login, registro,
   formulario de gasto, perfil, cambio de contraseña y baja de cuenta (el mismo alcance que BU-010,
   para que el comportamiento sea igual en toda la aplicación).
4. **Pruebas:** con el foco en el campo no hay error aunque ya estuviera abandonado o se hubiera
   intentado enviar; al salir, aparece; y la función compartida respeta el campo enfocado.

**Consecuencia a tener en cuenta:** tras un envío fallido, al pulsar en un campo para corregirlo su
error **desaparece al entrar** y reaparece al salir si sigue mal. Es lo que implica «solo al salir».

**Decisión pendiente:** si se prefiere limitarlo a login y registro (donde se ha detectado) y dejar el
resto como está; no lo recomiendo, porque dejaría la aplicación con dos comportamientos.

Alcance: `shared/validacion.ts`, una directiva nueva en `shared/`, la importación en seis
componentes y las pruebas. Sin dependencias, sin tocar contrato ni modelo de datos.

**Commit propuesto:** `fix:`

### Refinamiento pedido por el usuario de prueba: que un error ya visible no desaparezca al entrar

La consecuencia de la propuesta anterior (el error de un campo desaparece al entrar para corregirlo y
reaparece al salir) se puede evitar. Regla refinada, por campo:

1. **Si el error NO estaba visible al entrar** en el campo, se oculta mientras se escribe y se
   muestra al salir (lo acordado; es el caso de la captura del correo con una `s`).
2. **Si el error YA estaba visible al entrar** (tras salir con contenido inválido, o tras un envío
   fallido), **se mantiene** mientras se corrige y se va actualizando en vivo (por ejemplo la lista de
   requisitos de la contraseña). Desaparece en cuanto el campo es correcto.
3. Una vez corregido, si durante esa misma visita vuelve a quedar mal (se borra un carácter), el error
   **no reaparece hasta salir del campo**: no se avisa de nuevo mientras se escribe.

Cómo se implementa: `debeMostrarError` recuerda por control si su último resultado fue «visible» y, al
recibir el foco, la directiva compartida guarda ese valor para esa visita. Mientras el campo tiene el
foco, el error se muestra solo si estaba visible al entrar y el campo sigue sin ser correcto; al
primer resultado «correcto» se suelta. Sin suscripciones ni lógica en cada `<input>`. El aviso
«distinta de la actual» del cambio de contraseña usa el mismo mecanismo (con su propia clave).

Esto sustituye al punto «el error desaparece al entrar» de la corrección propuesta.

**Opción elegida:** la propuesta con el refinamiento (un error ya visible al entrar se mantiene hasta que el campo sea correcto), en toda la aplicación.
**Commit:** `03a88bf`

**Resolución:** `shared/validacion.ts` con `entrarEnCampo` / `salirDelCampo` / `visibilidadConFoco` y `debeMostrarError` que las usa; directiva `shared/foco-campo.directive.ts` (selector `[formControlName], [formControl]`, con `focusin` / `focusout`) importada en login, registro, gasto, perfil, cambio de contraseña y baja de cuenta. El aviso «distinta de la actual» usa `visibilidadConFoco` con la clave `identica` sobre los dos campos implicados.

**Verificación:** 8 tests nuevos (6 de la función compartida y 2 de pantalla: el caso reportado en el registro y «distinta de la actual»). Con la directiva anulada, falla el test del registro (el caso reportado); el de «distinta de la actual» pasa en ambos casos, porque en su primera visita el campo aún no estaba tocado. 290 tests, `pnpm lint`, `pnpm typecheck` y `ng build` sin errores. **No verificado:** en un navegador real, con teclados móviles ni con lectores de pantalla.

**Incidente durante el desarrollo:** una sustitución automática dejó `validacion.ts` con un carácter extra al inicio de cada línea; se detectó antes de ejecutar nada y se reescribió el fichero entero. El código commiteado es el correcto y pasa lint y pruebas.
