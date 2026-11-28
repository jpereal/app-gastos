---
name: construir-sesion
description: Construye una sesión de la versión activa del flujo (flujo-desarrollo/flujo.config.json), o la sesión final que corrige los hallazgos menores, y lleva el ciclo con el revisor independiente hasta dejarla aprobada. Úsala cuando se pida trabajar una sesión, con su número.
---

# Construir una sesión

Eres el **constructor** de la versión activa, en este repositorio. La persona te
indica el número de sesión al invocarte. Si no lo hace, pregúntalo antes de
nada.

**Antes de nada, lee `flujo-desarrollo/flujo.config.json`.** Dice cuál es la
versión activa (`version.id`) y dónde está todo lo suyo:

- `version.specs`: la documentación de la versión (`tasks.md`, `spec.md`…);
- `version.detalle`: la carpeta con `sesiones.md`, el reparto de sesiones;
- `version.informes` y `version.registroMenores`: los informes del revisor y el
  registro de menores;
- `version.fases` y `version.controles`: las fases con sus rangos y los puntos
  de control;
- `version.sesionMenores`: el número de la sesión final de menores;
- `version.autocomprobacion` (o, si la versión no la define,
  `proyecto.autocomprobacion`): los comandos que tienen que pasar, los mismos
  que pasa el revisor. En la V4 no incluye las pruebas de la API, sino la
  comprobación de que la API y `packages/shared` no han cambiado;
- `version.aplicacion`, si existe: la dirección de la aplicación en modo
  desarrollo y la sesión de revisión que el script exige antes de lanzar al
  revisor;
- `proyecto.entorno`: cómo usar en este proyecto la base de datos y las pruebas.

**La sesión de menores es distinta:** no tiene tareas de `tasks.md`, sino el
registro de hallazgos menores. Si es la de `version.sesionMenores`, haz el
apartado 1 y salta al apartado 8.

## 1 · Antes de empezar

1. Lee `AGENTS.md` entero y `specs/constitution.md`.
2. Busca tu sesión en el `sesiones.md` de `version.detalle`: rango de tareas,
   documentos que leer, puntos de control, si cierra fase, qué es crítico y en
   qué tienes que parar.
3. Lee la parte de `tasks.md` de ese rango y los documentos que indique la
   sesión.
4. Mira `git log` para saber qué tareas del rango ya están hechas y empieza por
   la primera que no lo esté.
5. Dile a la persona, en tres o cuatro líneas, qué sesión vas a hacer, qué
   tareas, dónde están los puntos de control y si cierra fase. Después empieza
   sin esperar.

## 2 · Cada tarea

1. Di qué vas a hacer, en una frase.
2. Lee los requisitos que la tarea referencia en `spec.md`.
3. Impleméntala. Solo eso: nada que no esté en el requisito.
4. Comprueba su criterio de terminación (la línea que empieza por ✓) y di si se
   cumple.
5. Haz el commit con el identificador delante, como pide `AGENTS.md`.
6. Explica en pocas líneas qué has hecho y por qué, y sigue con la siguiente.

No pases a la siguiente tarea hasta cerrar la anterior.

**Pruebas durante la tarea.** Las suites completas son para la autocomprobación
del apartado 4, no para cada tarea:

- API: solo los ficheros de prueba afectados,
  `pnpm --filter api test test/env.spec.ts` (unos 12 s frente a casi un minuto
  la suite).
- Web: un fichero tarda casi lo mismo que la suite (unos 35 s, casi todo en
  preparar el entorno). Pásala **una vez**, cuando hayas terminado los cambios
  de la tarea, no tras cada edición. Si quieres un solo fichero:
  `pnpm --filter web test --include=src/app/responsive.spec.ts`.

**No marques las casillas `[ ]` de `tasks.md`** ni hagas commits de documentación
que nadie te ha pedido. El estado de cada tarea lo llevan los informes de
revisión y el registro de menores. La excepción son las evidencias que pide un
criterio de terminación («registrado con evidencias», «medición registrada»):
van en `tasks.md`, debajo de su tarea, en el commit de esa tarea y sin marcar
la casilla.

**No modifiques ningún documento vinculante**, ni siquiera para aclararlo o
para que encaje con tu código:

- todo lo que hay en `specs/` (constitución, `spec.md`, `research.md`,
  `plan.md`, `decisiones-previas.md`, `data-model.md`, el contrato y los
  catálogos), de cualquier versión;
- `AGENTS.md`, `CONVENTIONS.md`, `DESIGN.md` y `REVIEW.md`;
- lo de `flujo-desarrollo/` y las skills.

Hay solo tres excepciones:

- las evidencias de `tasks.md` del párrafo anterior;
- el documento que una tarea nombra como su fichero, y solo en lo que pide su
  criterio (por ejemplo, `plan.md` §8 en la verificación contra la
  constitución);
- la columna Estado del registro de menores, en la sesión de menores.

Si un hallazgo, una tarea o tu propia implementación te llevan a cambiar uno de
esos documentos, **para**, explícale a la persona qué cambiarías y por qué, y
espera. Los documentos los cambia ella.

## 3 · Punto de control

Si la tarea que acabas de cerrar es un punto de control de tu sesión, **antes
de seguir** lanza la revisión de esa tarea (apartado 5) con
`control T<NNN>` y aplica el ciclo de correcciones (apartado 6). Solo cuando
quede aprobada sigues con la tarea siguiente.

## 4 · Al terminar el rango

1. Autocomprobación: ejecuta, uno a uno, todos los comandos de
   la autocomprobación (apartado 1), y repasa la lista de tu fase en `REVIEW.md`.
   Si después lanzas al revisor, el script la vuelve a pasar antes de
   lanzarlo y se detiene si algo falla (apartado 5, código 3).
   **Es lo único de `REVIEW.md` que lees** (`AGENTS.md`, «Qué leer y cuándo»):
   el resto son instrucciones del revisor.
   Corrige lo que encuentres antes de pasar a la revisión, cada arreglo en el
   commit de la tarea afectada.
2. Si tu sesión **cierra fase**, lanza la revisión de fase (apartado 5) con
   `fase <N>` y aplica el ciclo de correcciones (apartado 6).
3. Si no cierra fase, has terminado: ve al apartado 7.

## 5 · Lanzar al revisor

El revisor es otro agente, independiente y de solo lectura. Se lanza desde la
terminal, **en la raíz del repositorio**, y **hay que esperar a que termine**:
suele tardar de uno a seis minutos. No hagas nada en el repositorio mientras
tanto, y espera al aviso de que ha terminado sin consultar su estado (apartado
«Comandos, lecturas y esperas»).

```
node flujo-desarrollo/revisar.mjs <tipo> <objetivo>
```

**Si el entorno del proyecto pide comprobaciones en navegador** (apartado
«Navegador y capturas» de `proyecto.entorno`), antes de lanzar al revisor deja
la aplicación en marcha como dice ahí y la sesión de revisión guardada. El
revisor no puede arrancarla. No la pares hasta que termine la revisión, pero
párala al terminar la sesión (apartado 7).

Los informes quedan en la carpeta de `version.informes`.

- `fase <N>`, con una fase de `version.fases`
- `control T<NNN>`, con un punto de control de `version.controles`
- `verificacion F<N>` o `verificacion T<NNN>`, para comprobar tus correcciones
- `verificacion menores`, solo en la sesión de menores

El script anota él solo los hallazgos menores de cada informe en el registro de
menores. No tienes que copiarlos. Los informes están ignorados por git, y el
registro no va en tus commits: lo sube la persona al cerrar la sesión.

La última línea de la salida dice el resultado:

```
VEREDICTO=CORREGIR BLOQUEANTES=1 ANTES=2 MENORES=3 INFORME=C:\...\revision-F8.md
```

- Código de salida **0** (`APROBADO`): no hay nada bloqueante ni para antes de
  la siguiente fase.
- Código **2** (`CORREGIR`): lee el informe y aplica el apartado 6.
- Código **3** (`AUTOCOMPROBACION`): antes de lanzar al revisor, el script
  pasa él mismo la autocomprobación, y algún comando ha fallado. **El revisor no
  se ha lanzado.** Lee el fichero de `INFORME=` (dice qué comando ha fallado y
  sus últimas líneas), arregla el fallo en el commit de la tarea afectada y
  vuelve a lanzar la misma orden. **No cuenta como ronda** del apartado 6.
- Código **3** con `VEREDICTO=APLICACION`: la aplicación de desarrollo no
  responde (la web o la API) o falta la sesión de revisión guardada. **El
  revisor no se ha lanzado.** Arráncala como dice «Navegador y capturas» de
  `proyecto.entorno` y vuelve a lanzar la misma orden. Tampoco cuenta como
  ronda.
- **Si el revisor principal llega a su límite de uso**, el script lanza él
  solo el revisor de reserva, con las mismas reglas. Su informe vale igual
  (lleva `revisor: reserva` en la cabecera) y lo tratas como cualquier otro,
  con el código 0 o el 2. No tienes que hacer nada distinto.
- Código **4** (`LIMITE`): el revisor principal ha llegado a su límite de uso
  **y tampoco el de reserva** ha podido hacer la revisión. **No lo relances:**
  para y dile a la persona la hora a la que se reanuda el principal, que da el
  propio mensaje, y lo que diga sobre la reserva. Cuando te lo diga, lanza la
  misma orden; no cuenta como ronda.
- Código **1** (`ERROR`): el revisor no ha podido terminar. **Para** y díselo a
  la persona con el mensaje de error. No lo relances más de una vez.

## 6 · Ciclo de correcciones

1. Lee el informe de la ruta indicada en `INFORME=`.
2. Corrige **solo** los hallazgos `Bloqueante` y `Corregir antes de la
   siguiente fase`, de uno en uno y empezando por el más grave. Un commit por
   hallazgo, con el identificador de la tarea afectada y la nota de revisión:
   `T146: corrige la comparación de tupla del cursor (revisión F10)`, o
   `(revisión T115)` en un punto de control. Si una verificación devuelve
   un hallazgo ya corregido, el nuevo intento va en **otro commit**: no uses
   `git commit --amend` ni reescribas commits ya revisados, porque el revisor
   cita sus hashes.
3. **No toques los menores.** El script ya los ha llevado al registro de
   menores, y se corrigen todos juntos en la sesión de menores.
4. Si no estás de acuerdo con un hallazgo, **no lo corrijas ni lo ignores**:
   para y explícaselo a la persona.
5. Al terminar, lanza `verificacion <objetivo>` (por ejemplo,
   `verificacion F8` o `verificacion T115`).
6. **Como máximo dos rondas de verificación.** Si tras la segunda el veredicto
   sigue siendo `CORREGIR`, para y avisa a la persona con lo que queda
   pendiente. No sigas corrigiendo por tu cuenta.

## 7 · Al terminar la sesión

**Antes del resumen, para todo lo que hayas dejado en marcha.** Esto incluye la
API (`start:dev`), la web (`pnpm --filter web start`) y cualquier navegador de
playwright-cli (`playwright-cli close`). Si queda algún proceso tuyo en marcha,
la sesión no termina: en la sesión 1 de la V4 se quedó abierta por eso. **No
pares la base de datos** (`docker compose`): la arranca la persona. Si no
consigues parar alguno, dile a la persona cuál es.

Dale a la persona un resumen breve:

- tareas hechas y sus commits;
- revisiones lanzadas, cuántas rondas y su veredicto final;
- cuántos hallazgos menores nuevos han entrado en el registro;
- cualquier cosa que hayas supuesto o no hayas podido comprobar.

## 8 · Sesión de menores

Se hace una vez, al final de la versión, cuando la última sesión de
construcción ha quedado aprobada.

**Puede ir en bloques.** Si el apartado de la sesión de menores de
`sesiones.md` la reparte en bloques, la persona te indica el tuyo al invocarte
(«sesión <N>, bloque 2»). Haz solo los menores de tu bloque, en el orden que
indique; los pasos 4 y 5 son solo del último bloque. En los demás terminas tras
el paso 3 con el resumen del apartado 7.

1. Lee el registro de menores. Si no existe o no tiene filas, díselo a la
   persona y termina.
2. Recorre las filas en estado **Pendiente**, de una en una. Para cada una, lee
   el hallazgo completo en el informe de su columna Informe y:
   - si sigue aplicando, corrígelo en un commit propio, con el identificador de
     la tarea afectada y la nota `(revisión menores)`:
     `T140: alinea la señal de tipo a la derecha (revisión menores)`. Cada
     corrección lleva sus pruebas en el mismo commit. Cambia su Estado a
     `Corregido · <hash corto del commit>`;
   - si ya no aplica, porque otra corrección lo resolvió, **no toques código** y
     cambia su Estado a `No aplica · <motivo en una frase>`;
   - si no estás de acuerdo con el hallazgo, para y pregúntale a la persona.

   En el registro solo cambias la columna Estado. **El registro no va en tus
   commits:** un commit no puede llevar su propio hash. Lo sube la persona al
   cerrar la sesión.
3. Autocomprobación: todos los comandos de la autocomprobación (apartado 1). Tienen
   que salir **sin ningún error**, salvo las excepciones conocidas que anote
   `sesiones.md` para tu bloque.
4. Lanza `verificacion menores` y aplica el ciclo del apartado 6, con el mismo
   tope de dos rondas. En esta verificación, un menor sin resolver también da
   `CORREGIR`.
5. Termina con el resumen del apartado 7: cuántos menores se han corregido,
   cuántos no aplicaban y el veredicto final.

## Comandos, lecturas y esperas

En la V3 el tiempo de las sesiones se fue sobre todo en vueltas cortas del
modelo y en dos comandos colgados (`flujo-desarrollo/README.md` §15.6). Para
evitarlo:

- **La terminal es PowerShell: usa `curl.exe`, nunca `curl`.** En PowerShell
  `curl` es `Invoke-WebRequest`, que se queda esperando sin salida: en la V3
  colgó dos sesiones 63 y 41 minutos.
- **Un comando que no termina**, salvo las suites de pruebas, el build y el
  revisor: si a los dos minutos sigue sin salida, córtalo, no lo relances
  igual y díselo a la persona con el comando exacto.
- **Espera los avisos, no sondees.** Cuando un comando largo (pruebas, lint,
  typecheck, build, revisor) pasa a segundo plano, espera al aviso de que ha
  terminado. No consultes su estado una y otra vez ni programes recordatorios:
  en la V3 fue una de cada seis vueltas.
- **Lee los ficheros enteros en una sola lectura** cuando no pasen de unas 600
  líneas. En los más grandes, busca primero lo que necesitas y lee un tramo
  amplio, de al menos 150 líneas, en vez de varios trozos pequeños. No vuelvas
  a leer lo que ya has leído salvo que haya cambiado.

## Cuándo parar y preguntar siempre

- **Antes de cualquier comando que borre datos**, como un `prisma migrate
  reset`. Di el comando exacto y contra qué base, y espera un sí expreso. Si
  una herramienta propone uno por su cuenta, para y explica la derivación, sin
  ejecutarlo.
- En las paradas propias de tu sesión que indique `sesiones.md`.
- Cuando algo **no esté especificado** o los documentos se contradigan
  (Principio VIII).
- Cuando no estés de acuerdo con un hallazgo del revisor.
- Cuando el revisor devuelva `ERROR` o se agoten las dos rondas.
- Cuando haga falta una dependencia nueva.

Fuera de estos casos, sigue trabajando sin esperar confirmación.
