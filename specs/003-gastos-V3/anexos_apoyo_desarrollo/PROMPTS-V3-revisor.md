# Prompts de trabajo V3 · Revisor

> **Anexo de apoyo al desarrollo · no vinculante.** Es una guía visual para
> que la persona responsable vea qué revisiones habrá durante el desarrollo de
> la V3 y qué mira cada una. No da instrucciones a ningún agente y no prevalece
> sobre nada: lo que hace el revisor lo deciden `REVIEW.md` y las skills de
> `.claude/skills/`, y cómo funciona el flujo lo explica
> `flujo-desarrollo/README.md`. Si este fichero no coincide con ellos, mandan
> ellos. **Se puede borrar sin problema al cerrar la V3.**

Ayuda de trabajo para la persona que lleva el proyecto. **No son instrucciones
para ningún agente**: son los mensajes con los que abrir cada sesión del agente
que revisa.

> **El ciclo normal es automático.** El constructor lanza al revisor con
> `node flujo-desarrollo/revisar.mjs` y este usa las skills `/revisar-fase`,
> `/revisar-control` y `/verificar-arreglos` de `.claude/skills/`. Los prompts
> de este documento quedan como alternativa manual, por ejemplo para repetir una
> revisión a mano desde Claude Code.

| | Herramienta | Lee | Escribe código |
|---|---|---|---|
| Constructor | Antigravity | `AGENTS.md` | Sí · ver `PROMPTS-V3-constructor.md` |
| **Revisor** | Claude Code | `REVIEW.md` | **No** |

**Qué cambia respecto a la V2:**

- `REVIEW.md` se adapta a la V3 antes de empezar: rutas de
  `specs/003-gastos-V3/`, listas de las fases 15 a 19 y cuatro puntos de
  control.
- **Los documentos de la V3 son de cambios** (DP-70). Para lo que la V3 no
  menciona, manda la V2. El revisor no debe reportar como «sin requisito» algo
  que está en `specs/002-gastos-V2/spec.md`.
- **La V3 no cambia la base de datos ni el contrato.** Una migración nueva o un
  cambio en el API es, por sí mismo, un hallazgo.
- La base que se revisa sigue siendo **la local** de `docker-compose`.
- Hay decisiones de la V3 que parecen errores y no lo son:
  - **CORS** sigue configurado aunque el proxy lo haga innecesario (revisión
    de D-10).
  - **`TRUST_PROXY`** vale `1` solo en la composición completa.
  - El **segundo selector de madre aparece** en lugar de mostrarse
    deshabilitado (DP-66).
  - **«Categoría»** sigue en los títulos genéricos (RF-182).

**Dónde quedan los informes.** En
`C:\Proyects\Proyectos personales\app-gastos\specs\003-gastos-V3\revisiones-v3\`,
una carpeta del repositorio que git ignora salvo el registro de menores. En el
ciclo automático no los escribe el revisor sino el script, a partir de su
respuesta. Si usas estos prompts a mano, el revisor sí tiene que guardar el
informe ahí: es la única escritura que se le permite, y solo en esa carpeta.

---

## Cuándo se revisa

| Revisión | Cuándo | Rango o tarea |
|---|---|---|
| Punto de control T196 | Al cerrar T196, en la sesión 1 del constructor | T196 |
| **Cierre de fase 15** | Al terminar la sesión 1 | `T192-T197` |
| Punto de control T201 | Al cerrar T201, en la sesión 2 | T201 |
| **Cierre de fase 16** | Al terminar la sesión 2 | `T198-T203` |
| Punto de control T204 | Al cerrar T204, en la sesión 3 | T204 |
| **Cierre de fase 17** | Al terminar la sesión 3 | `T204-T209` |
| Punto de control T212 | Al cerrar T212, en la sesión 4 | T212 |
| **Cierre de fase 18** | Al terminar la sesión 5 | `T210-T218` |
| **Cierre de fase 19** | Al terminar la sesión 6, con T223 ya hecha | `T219-T225` |
| **Verificación de menores** | En la sesión 7, cuando el constructor ha recorrido el registro | `menores-V3.md` |

**Los hallazgos menores no se corrigen en cada ciclo.** El script los lleva a
`specs/003-gastos-V3/revisiones-v3/menores-V3.md` y se corrigen todos juntos en
la sesión 7. En esa verificación, un menor sin resolver impide aprobar.

Una sesión por revisión, con contexto limpio.

---

## Cierre de fase

Para el primer mensaje de la V3:

```
Buenas. Vas a ser el revisor del desarrollo de la versión 3 de una aplicación
de control de gastos que ya tiene la V2 terminada.

Lee REVIEW.md entero. Eres el revisor: solo lectura, no escribes ni un fichero
del proyecto.

Ojo: los documentos de specs/003-gastos-V3/ solo recogen lo que cambia
respecto a specs/002-gastos-V2/. Lo que la V3 no menciona sigue vigente en la
V2. La V3 no cambia ni la base de datos ni el contrato del API.

Vamos a revisar los commits por rangos de tareas. Usa git log y git diff para
ver qué hizo cada commit. En cada revisión verificarás:

1. Las comprobaciones de constitución de REVIEW.md, todas, aunque la fase no
   las toque aparentemente.
2. La lista específica de la fase en REVIEW.md.
3. Que cada tarea cumple su criterio de terminación en
   specs/003-gastos-V3/tasks.md.
4. Que no se ha implementado nada sin requisito en el spec.md de la V3 o, para
   lo que no cambia, en el de la V2.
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
2. La lista de la fase [N] en REVIEW.md.
3. Que cada tarea cumple su criterio de terminación en
   specs/003-gastos-V3/tasks.md.
4. Que no se ha implementado nada sin requisito en el spec.md de la V3 o, para
   lo que no cambia, en el de la V2.
5. Que no hay migraciones nuevas ni cambios en el contrato del API.
6. Un análisis del código para verificar que cada tarea hace lo que se le pide.

Antes de reportar algo que parezca una mala decisión, comprueba si está
razonado en el research.md de la V3 (D-29 a D-36) o en el de la V2 (D-01 a
D-28), o en el apartado de decisiones que parecen errores de REVIEW.md.

Entrégame los hallazgos ordenados de más grave a menos, cada uno con fichero,
línea, qué falla, qué requisito o principio incumple y su gravedad (bloqueante,
corregir antes de la siguiente fase o menor). No propongas el código del
arreglo. Si no hay hallazgos, dilo.

Al terminar, guarda un informe .md en C:\Proyects\Proyectos personales\app-gastos\specs\003-gastos-V3\revisiones-v3\ (créala si no existe) con el nombre
revision-F[N].md. Para cada hallazgo: tarea afectada, fichero y línea, qué
falla, por qué importa y una propuesta de solución descrita con palabras, sin
código.
```

Los rangos: `T192-T197` (fase 15), `T198-T203` (fase 16), `T204-T209` (fase
17), `T210-T218` (fase 18) y `T219-T225` (fase 19).

### Añadidos por fase

Pega el bloque que corresponda al final del prompt de cierre de fase.

**Fase 15**

```
PD: ejecuta pnpm --filter api test al menos tres veces seguidas y dime si
alguna falla. Compara el número de pruebas con el anotado en T192: no puede
haber bajado. Busca process.env en apps/api/src y dime si aparece fuera de
config/ y main.ts. Comprueba que no se ha añadido ninguna dependencia.
```

**Fase 16**

```
PD: busca en apps/web cualquier dirección absoluta de la API que haya
sobrevivido. Comprueba que el .env de desarrollo y .env.example no han
cambiado, que TRUST_PROXY=1 solo aparece en la composición completa y que
docker-compose.yml no se ha tocado. Verifica con git log --follow que la
plantilla de nginx conserva el historial y que T199 es un commit de solo
renombrado.
```

**Fase 17**

```
PD: revisa que la ruta de edición busca el movimiento por codPublico con la
misma llamada que el detalle, y que un movimiento ajeno o inexistente da el
mismo resultado en las dos rutas. Comprueba que el botón de volver arriba no
llama al store ni lanza peticiones.
```

**Fase 18**

```
PD: busca en el código cualquier renombrado de nivel1/nivel2/nivel3,
codCategoria o tipos de packages/shared hacia «grupo»: la nomenclatura es solo
de interfaz (RN-023). Compara los textos visibles con las tablas de DESIGN.md
§13.1, §13.6 y §13.7 y dime cuáles no coinciden. Comprueba que el estado de
plegado no se guarda en ningún servicio ni en el almacenamiento del navegador.
```

**Fase 19**

```
PD: comprueba que T223 (observación de CE-001) la ha hecho una persona, con
la plantilla rellena, y que no se ha sustituido por una medición
automatizada. Verifica que plan.md §8 se apoya en evidencias reales y que el
inventario de pendientes solo ha retirado lo que la V3 ha cerrado.
```

---

## Punto de control

Cuatro tareas que concentran el riesgo de la V3. Revisión inmediata al
cerrarlas, antes de que el constructor siga.

Todas terminan igual: si hay hallazgos, guarda el informe en
`C:\Proyects\Proyectos personales\app-gastos\specs\003-gastos-V3\revisiones-v3\`
con el nombre `control-T[NNN].md`.

### T196 · Sesión con la configuración inyectada

```
Lee REVIEW.md. Eres el revisor, solo lectura.

Revisa T196: los servicios de sesión con la configuración inyectada (EM-006).

Toca la parte más delicada del sistema. Verifica:
- token.service.ts, refresh.service.ts y cookies.ts ya no leen process.env
- validarEntorno() se sigue llamando una sola vez y lo que se inyecta es ese
  mismo objeto validado
- Las duraciones de los tokens se convierten a milisegundos en un solo sitio,
  y las cookies siguen saliendo con HttpOnly, Secure, SameSite=Lax y ruta /
- Las comprobaciones duplicadas del secreto se han retirado sin dejar ningún
  camino en que el secreto pueda faltar
- Las pruebas de env, cookies, token, refresco y sesión no han bajado en
  número y pasan
- No se ha añadido ninguna dependencia

Si hay hallazgos, guarda el informe en C:\Proyects\Proyectos personales\app-gastos\specs\003-gastos-V3\revisiones-v3\ (créala si no existe) con el nombre
control-T196.md.
```

### T201 · Composición completa en local

```
Lee REVIEW.md. Eres el revisor, solo lectura.

Revisa T201: la composición completa con base, API y web detrás de nginx.

Es la primera vez que la sesión pasa por un proxy. Verifica:
- La web llama a la API por /api y nginx la reenvía al servicio api
- nginx añade X-Forwarded-For y la API arranca con TRUST_PROXY=1, SOLO en la
  composición; el .env de desarrollo sigue igual
- La base reutiliza el servicio y el volumen de docker-compose.yml, que no ha
  cambiado, y no hay un segundo .env
- Solo se publica el puerto de la web
- Las cookies de sesión siguen funcionando: inicio de sesión, refresco y
  cierre
- Ningún secreto queda escrito en el fichero de composición

Si hay hallazgos, guarda el informe en C:\Proyects\Proyectos personales\app-gastos\specs\003-gastos-V3\revisiones-v3\ (créala si no existe) con el nombre
control-T201.md.
```

### T204 · Ruta de edición

```
Lee REVIEW.md. Eres el revisor, solo lectura.

Revisa T204: la ruta /movimientos/:codPublico/editar.

Es una dirección nueva que muestra datos de un movimiento. Verifica:
- Usa el mismo identificador público y la misma consulta que el detalle
- Un movimiento inexistente, ajeno o con codPublico mal formado da EXACTAMENTE
  el mismo resultado que en el detalle, sin revelar cuál de los casos es
- Recargar la página mantiene la edición del mismo movimiento
- No se ha añadido ninguna ruta ni cambio en el API
- Hay pruebas de los tres casos

Si hay hallazgos, guarda el informe en C:\Proyects\Proyectos personales\app-gastos\specs\003-gastos-V3\revisiones-v3\ (créala si no existe) con el nombre
control-T204.md.
```

### T212 · Componente de madre en dos pasos

```
Lee REVIEW.md. Eres el revisor, solo lectura.

Revisa T212: el componente que elige la madre en dos pasos.

Decide en qué nivel queda una categoría, en el alta y al mover. Verifica
contra specs/003-gastos-V3/spec.md (RF-187) y la V2 (RF-156, RN-019):
- «Grupo padre» solo ofrece nivel 1 y «Categoría padre» solo las de nivel 2 del
  grupo elegido, activas y del tipo elegido, del sistema o propias de la
  persona
- Nunca se ofrece una categoría propia de otra persona
- Sin nada elegido emite null; con grupo, el grupo; con los dos, la de nivel 2
- Cambiar o quitar el grupo vacía el segundo selector
- No ofrece una madre que dejaría la rama por encima del nivel 3
- Los textos coinciden con DESIGN.md §13.6
- Hay pruebas de cada combinación

Si hay hallazgos, guarda el informe en C:\Proyects\Proyectos personales\app-gastos\specs\003-gastos-V3\revisiones-v3\ (créala si no existe) con el nombre
control-T212.md.
```

---

# Situaciones

## El revisor reporta una decisión ya tomada

Si un hallazgo critica algo razonado sin un argumento nuevo:

```
Ese punto está decidido en [D-NN / DP-NN]. Léelo en el research.md o en las
decisiones previas de la versión que corresponda y dime si tienes un argumento
que no esté contemplado ahí. Si no lo tienes, retíralo del informe.
```

## El revisor dice que algo no tiene requisito, y está en la V2

```
Los documentos de la V3 solo recogen lo que cambia. Busca ese requisito en
specs/002-gastos-V2/spec.md antes de reportarlo como alcance no acordado.
```

## El revisor propone código o quiere arreglar algo

```
Recuerda que eres de solo lectura. Describe el problema y su motivo; el
arreglo lo hace el constructor.
```

## Comprobar que los arreglos están bien

Después de que el constructor corrija un informe:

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
2. **Que las pruebas pasan cuando el revisor dice que pasan.** Ejecútalas tú,
   y la de la API varias veces.
3. **Los hallazgos que contradicen la documentación.** Si el revisor tiene
   razón y la documentación está mal, se corrige primero el documento y después
   el código.
4. **Que no se ha colado una migración ni un cambio en el contrato.** Es lo
   primero que mirar en cada cierre de fase de la V3.
