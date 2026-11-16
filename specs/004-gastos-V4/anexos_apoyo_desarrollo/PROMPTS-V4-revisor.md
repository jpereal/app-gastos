# Prompts de trabajo V4 · Revisor

> **Anexo de apoyo al desarrollo · no vinculante.** Es una guía visual para
> que la persona responsable vea qué revisiones habrá durante el desarrollo de
> la V4 y qué mira cada una. No da instrucciones a ningún agente y no prevalece
> sobre nada: lo que hace el revisor lo deciden `REVIEW.md` y las skills de
> `.claude/skills/`, y cómo funciona el flujo lo explica
> `flujo-desarrollo/README.md`. Si este fichero no coincide con ellos, mandan
> ellos. **Se puede borrar sin problema al cerrar la V4.**

Ayuda de trabajo para la persona que lleva el proyecto. **No son instrucciones
para ningún agente**: son los mensajes con los que abrir cada sesión del agente
que revisa.

> **El ciclo normal es automático.** El constructor lanza al revisor con
> `node flujo-desarrollo/revisar.mjs` y este usa las skills `/revisar-fase`,
> `/revisar-control` y `/verificar-arreglos` de `.claude/skills/`. Los prompts
> de este documento quedan como alternativa manual.

| | Herramienta | Lee | Escribe código |
|---|---|---|---|
| Constructor | Antigravity | `AGENTS.md` | Sí · ver `PROMPTS-V4-constructor.md` |
| **Revisor** | Claude Code | `REVIEW.md` | **No** |

**Qué cambia respecto a la V3:**

- `REVIEW.md` se adapta a la V4: rutas de `specs/004-gastos-V4/`, listas de las
  fases 20 a 26 y cuatro puntos de control.
- **La V4 solo toca el frontend.** Un cambio en `apps/api/`, `packages/shared/`,
  las migraciones o el contrato es, por sí mismo, un hallazgo.
- **`DESIGN.md` 3.0.0 es completo** y vinculante; las maquetas no lo son.
- **Auditoría de web-design-guidelines** al cerrar cada fase de frontend
  (21 a 25) y en T266, sobre la aplicación real (DP-92).
- **Comprobación a 360, 1024 y 1280 px** (constitución 1.2.0), con capturas.
  Con **playwright-cli**, ya instalado y permitido al revisor, contra la
  aplicación en modo desarrollo que deja en marcha el constructor (ver la guía
  de la V4, «Antes de cada revisión»).
- Hay decisiones de la V4 que parecen errores y no lo son: tokens antiguos que
  conviven hasta T261, dependencias de Spartan aprobadas, el velo que no cierra
  las ventanas, el ranking fijo y los huecos de análisis sin datos.

**Dónde quedan los informes.** En
`C:\Proyects\Proyectos personales\app-gastos\specs\004-gastos-V4\revisiones-v4\`,
una carpeta que git ignora salvo el registro de menores. En el ciclo automático
los escribe el script; si usas estos prompts a mano, el revisor guarda ahí el
informe, y es la única escritura que se le permite.

---

## Cuándo se revisa

| Revisión | Cuándo | Rango o tarea |
|---|---|---|
| Punto de control T226 | Al cerrar T226, en la sesión 1 del constructor | T226 |
| **Cierre de fase 20** | Al terminar la sesión 1 | `T226-T233` |
| Punto de control T239 | Al cerrar T239, en la sesión 2 | T239 |
| **Cierre de fase 21** | Al terminar la sesión 2 · con auditoría | `T234-T241` |
| Punto de control T243 | Al cerrar T243, en la sesión 3 | T243 |
| **Cierre de fase 22** | Al terminar la sesión 3 · con auditoría | `T242-T245` |
| Punto de control T249 | Al cerrar T249, en la sesión 4 | T249 |
| **Cierre de fase 23** | Al terminar la sesión 4 · con auditoría | `T246-T253` |
| **Cierre de fase 24** | Al terminar la sesión 5 · con auditoría | `T254-T258` |
| **Cierre de fase 25** | Al terminar la sesión 6 · con auditoría | `T259-T262` |
| **Cierre de fase 26** | Al terminar la sesión 7 | `T263-T269` |
| **Verificación de menores** | En la sesión 8 | `menores-V4.md` |

**Los hallazgos menores no se corrigen en cada ciclo.** El script los lleva a
`specs/004-gastos-V4/revisiones-v4/menores-V4.md` y se corrigen todos juntos en
la sesión 8.

Una sesión por revisión, con contexto limpio.

---

## Cierre de fase

Para el primer mensaje de la V4:

```
Buenas. Vas a ser el revisor del desarrollo de la versión 4 de una aplicación
de control de gastos que ya tiene la V3 terminada. La V4 es un rediseño de la
interfaz: solo se toca el frontend.

Lee REVIEW.md entero. Eres el revisor: solo lectura, no escribes ni un fichero
del proyecto.

Ojo: los documentos de specs/004-gastos-V4/ solo recogen lo que cambia
respecto a la V3 y la V2, salvo DESIGN.md, que está completo. Las maquetas son
referencia y no vinculan.

Vamos a revisar los commits por rangos de tareas. Usa git log y git diff para
ver qué hizo cada commit. En cada revisión verificarás:

1. Las comprobaciones de constitución de REVIEW.md, todas.
2. La lista específica de la fase en REVIEW.md.
3. Que cada tarea cumple su criterio de terminación en
   specs/004-gastos-V4/tasks.md.
4. Que no se ha implementado nada sin requisito en los spec.md de la V4, la V3
   o la V2, ni nada visual que no esté en DESIGN.md.
5. Un análisis del código para verificar que cada tarea hace lo que se le pide.

Me entregarás los hallazgos ordenados de más grave a menos, cada uno con
fichero, línea, qué falla y qué requisito o principio incumple. No propongas el
código del arreglo. Si no hay hallazgos, dilo.

Cuando hayas leído la documentación y entendido cómo debes trabajar, avísame
para que te dé el OK y empecemos con las revisiones.
```

Para cada revisión de cierre de fase:

```
Lee REVIEW.md entero. Eres el revisor: solo lectura, no escribes ni un fichero
del proyecto.

Revisa los commits de [RANGO], que cierran la fase [N].

Usa git log y git diff para ver qué hizo cada commit. Verifica:
1. Las comprobaciones de constitución de REVIEW.md, todas.
2. La lista de la fase [N] en REVIEW.md y las comunes a todas las fases de la V4.
3. Que cada tarea cumple su criterio de terminación en
   specs/004-gastos-V4/tasks.md.
4. Que no se ha implementado nada sin requisito ni nada visual fuera de
   DESIGN.md.
5. Que no hay cambios en apps/api/, packages/shared/, las migraciones ni el
   contrato, ni dependencias fuera de plan.md §1.
6. Un análisis del código para verificar que cada tarea hace lo que se le pide.

Antes de reportar algo que parezca una mala decisión, comprueba si está
razonado en los research.md de la V4 (D-37 a D-43), la V3 o la V2, o en el
apartado de decisiones que parecen errores de REVIEW.md.

Entrégame los hallazgos ordenados de más grave a menos, cada uno con fichero,
línea, qué falla, qué requisito o principio incumple y su gravedad (bloqueante,
corregir antes de la siguiente fase o menor). No propongas el código del
arreglo. Si no hay hallazgos, dilo.

Al terminar, guarda un informe .md en C:\Proyects\Proyectos personales\app-gastos\specs\004-gastos-V4\revisiones-v4\ (créala si no existe) con el nombre
revision-F[N].md.
```

Los rangos: `T226-T233` (fase 20), `T234-T241` (fase 21), `T242-T245`
(fase 22), `T246-T253` (fase 23), `T254-T258` (fase 24), `T259-T262` (fase 25)
y `T263-T269` (fase 26).

### Añadidos por fase

Pega el bloque que corresponda al final del prompt de cierre de fase.

**Fase 20**

```
PD: comprueba que el diff de T226 no toca ninguna clase ni plantilla y que el
número de pruebas de la web no ha cambiado. Comprueba las versiones exactas de
las dependencias nuevas y que no hay ninguna otra. Ejecuta el script de tokens
y anota el total.
```

**Fases 21 a 25**

```
PD: pasa la auditoría de web-design-guidelines sobre lo que ha tocado la fase,
en la aplicación real, con las reglas vigentes de
https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md
y descartando las de DESIGN.md §10.5. Comprueba a 360, 1024 y 1280 px y anota
cómo has hecho las capturas. Ejecuta el script de tokens: el total no puede
haber subido.
```

**Fase 26**

```
PD: comprueba que T264 y T265 se midieron en navegador real y que la
composición completa se probó con imágenes reconstruidas. Comprueba que el
inventario solo ha retirado BU-001 y los iconos.
```

---

## Punto de control

Cuatro tareas que concentran el riesgo de la V4. Revisión inmediata al
cerrarlas, antes de que el constructor siga. Si hay hallazgos, el informe va a
`specs\004-gastos-V4\revisiones-v4\control-T[NNN].md`.

### T226 · Tailwind 4

```
Lee REVIEW.md. Eres el revisor, solo lectura.

Revisa T226: el cambio a Tailwind 4 con la configuración heredada (D-39).

Verifica:
- El diff solo toca package.json, el lockfile, .postcssrc.json y la cabecera de
  styles.css: ninguna clase ni plantilla
- tailwindcss y @tailwindcss/postcss en 4.3.5 exactas; tailwindcss 3 retirado
- ng build compila y el CSS generado contiene las utilidades del proyecto
- El número de pruebas de la web es el anotado antes de empezar y pasan todas
- Hay constancia visual de que nada ha cambiado
```

### T239 · Selector y campo de fecha

```
Lee REVIEW.md. Eres el revisor, solo lectura.

Revisa T238 y T239: el Selector y el CampoFecha sobre @spartan-ng/brain (D-40).

Verifica:
- Sin la capa de estilos de Spartan ni su CLI
- ControlValueAccessor en los dos; el selector admite null y números
- CampoFecha recibe y emite 'YYYY-MM-DD' sin toISOString() ni
  new Date('YYYY-MM-DD'), con pruebas en límites de mes y de año
- Castellano, semana desde el lunes, días futuros deshabilitados con un máximo
- Teclado completo de DESIGN.md §8.13 y atributos ARIA
- Estilos con los tokens nuevos
```

### T243 · Guardián de descarte

```
Lee REVIEW.md. Eres el revisor, solo lectura.

Revisa T242 y T243: la ruta de diseño y el guardián de descarte (D-41, D-42).

Verifica:
- Las direcciones son las del árbol de plan.md §2.3 y cada una abre la
  pantalla principal con su ventana
- La pantalla principal no se destruye al abrir y cerrar ventanas
- canceledNavigationResolution: 'computed'; tras «Seguir editando» con Atrás,
  la dirección es la de la ventana
- El guardián deja pasar la navegación tras guardar y la de la autenticación
- RN-024: la fecha por defecto no cuenta y un campo devuelto a su valor tampoco
- Un movimiento ajeno o inexistente responde como en la V3
```

### T249 · Vista de escritorio de la pantalla principal

```
Lee REVIEW.md. Eres el revisor, solo lectura.

Revisa T249: las dos vistas de la pantalla principal (RF-134, RF-190, RF-191).

Verifica, en navegador real a 360, 1024 y 1280 px:
- Móvil: pestañas accesibles, Movimientos al entrar, alta solo con Movimientos
- Escritorio: la página no se desplaza; la lista sí, dentro de su tarjeta, con
  búsqueda, filtros y alta siempre visibles; dos columnas 1,15 : 1
- Al cruzar 1024 px se cumple DESIGN.md §13.3
- La colocación va con lg: y la conducta con esEscritorio
- Pruebas con esEscritorio fijado en los dos valores
```

---

# Situaciones

## El revisor reporta una decisión ya tomada

```
Ese punto está decidido en [D-NN / DP-NN]. Léelo en el research.md o en las
decisiones previas de la versión que corresponda y dime si tienes un argumento
que no esté contemplado ahí. Si no lo tienes, retíralo del informe.
```

## El revisor dice que algo no tiene requisito, y está en la V3 o la V2

```
Los documentos de la V4 solo recogen lo que cambia. Busca ese requisito en los
spec.md de la V3 y la V2 antes de reportarlo como alcance no acordado.
```

## El revisor reporta una diferencia con la maqueta

```
Las maquetas no son vinculantes. Compáralo con DESIGN.md: si el código sigue a
DESIGN.md, no es un hallazgo.
```

## El revisor propone código o quiere arreglar algo

```
Recuerda que eres de solo lectura. Describe el problema y su motivo; el
arreglo lo hace el constructor.
```

## Comprobar que los arreglos están bien

```
Lee REVIEW.md. Eres el revisor, solo lectura.

El constructor ha corregido los hallazgos de [INFORME]. Revisa solo los
commits marcados con «(revisión F[N])» o con la tarea de control, y dime para
cada hallazgo si queda corregido, corregido a medias o sin corregir. Señala
también si alguna corrección ha roto otra cosa.
```

---

# Lo que no delegues

Aunque el revisor diga que algo está bien, compruébalo tú:

1. **Que el informe distingue de verdad la gravedad.** Un bloqueante tiene que
   corregirse antes de seguir.
2. **Que las pruebas pasan cuando el revisor dice que pasan.** Ejecútalas tú.
3. **Los hallazgos que contradicen la documentación.** Si el revisor tiene
   razón y la documentación está mal, se corrige primero el documento.
4. **Que no se ha colado un cambio en el backend ni una dependencia.** Es lo
   primero que mirar en cada cierre de fase de la V4.
5. **Las capturas y la auditoría.** Que el método esté anotado y que la
   auditoría no haya descartado reglas fuera de `DESIGN.md` §10.5.
