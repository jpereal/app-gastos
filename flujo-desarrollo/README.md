# Flujo de desarrollo con agentes

**Versión:** 0.13.0
**Fecha:** 2026-11-18
**Estado:** probado en la V2 entera, de la fase 8 a la sesión de menores, con
dos constructores, y en la V3 entera, con su medición (15.5). Versionado en git desde el cierre de la V2, salvo los
informes del revisor, que se quedan en local. El registro de menores sí se
versiona.

**Tres capas.** El script y las skills son **genéricos**: no llevan escrito nada
del proyecto ni de la versión, y lo leen de
`flujo-desarrollo/flujo.config.json`. Lo **del proyecto** (comandos,
base de datos) está en el apartado `proyecto` de ese fichero y en
`flujo-desarrollo/proyecto/`. Lo **de la versión** (rutas, fases, puntos de
control, sesiones) está en su apartado `version` y en
`flujo-desarrollo/versiones/<versión>/`.

Este documento es la **fuente de verdad del flujo**: qué piezas hay, qué hace
cada una, cómo se lanzan, cómo se mantienen y cómo se reutilizan en otra versión
o en otro proyecto.

**Dos fuentes de verdad, cada una para lo suyo, y un apoyo visual:**

- **Las skills** son la fuente de verdad de **lo que se le dice a cada agente**.
  Si una instrucción cambia, se cambia en la skill.
- **Este documento** es la fuente de verdad de **cómo está montado el flujo** y
  de lo que hace la persona responsable. Describe las skills, no las copia: si
  cambias una skill, revisa aquí su descripción.
- **Los anexos de apoyo** (`PROMPTS-V*-constructor.md` y
  `PROMPTS-V*-revisor.md`, en `specs/<versión>/anexos_apoyo_desarrollo/`) son
  una guía visual de lo que va a pasar sesión a sesión. **No son vinculantes**:
  si no coinciden con las skills o con este documento, mandan estos. Se generan
  en cada versión (apartado 12.1) y se pueden borrar al cerrarla.

---

## 1 · Qué es y para qué

Dos agentes de IA construyen y revisan la aplicación por bloques de tareas, con
el mínimo de intervención de la persona responsable:

- **El constructor** implementa las tareas de `tasks.md`, una por commit.
- **El revisor** revisa lo construido sin poder modificar nada.

El constructor dirige el ciclo. Al terminar un bloque, lanza él mismo al revisor
desde la terminal, espera su informe, corrige lo que haga falta y pide una
verificación. La persona arranca cada sesión con un comando y solo interviene en
las paradas previstas.

**Por qué dos agentes distintos.** El revisor es otro modelo, en otra
herramienta, sin el contexto del constructor y cada vez en limpio. Así ve lo que
el constructor dio por supuesto. Juntar los dos papeles en una sola herramienta
sería más cómodo, pero se perdería esa independencia.

**Antecedente.** En la V1 los dos agentes se lanzaban a mano con prompts largos,
y los informes se pasaban de uno a otro copiando y pegando. Este flujo
automatiza ese ir y venir sin cambiar las reglas de `AGENTS.md` ni de
`REVIEW.md`.

---

## 2 · Piezas

| Pieza | Qué es | Dónde |
|---|---|---|
| **Constructor** | OpenCode desde la sesión 11 de la V2; antes, Google Antigravity. Cualquier agente que lea skills de `.agents/skills/` | — |
| **Revisor** | Claude Code CLI, lanzado sin interfaz (`claude -p`) | `revisor.claude` en la configuración |
| **Configuración** | Lo del proyecto y lo de la versión activa | `flujo-desarrollo/flujo.config.json` |
| Skills del constructor | Instrucciones guardadas del constructor | `.agents/skills/` |
| Skills del revisor | Instrucciones guardadas de Claude Code | `.claude/skills/` |
| **Script del revisor** | Lanza al revisor, guarda el informe y devuelve el veredicto | `flujo-desarrollo/revisar.mjs` |
| Informes y registro de menores | Lo que devuelve cada revisión | `version.informes` (en la V2, `specs/002-gastos-V2/revisiones-v2/`) |
| Reglas del proyecto | Lo que lee cada agente antes de trabajar | `AGENTS.md` (constructor), `REVIEW.md` (revisor) |
| Plan de trabajo | Tareas, requisitos y criterios de terminación | `version.specs` (`tasks.md`, `spec.md`, etc.) |
| Anexos de apoyo | Guía visual no vinculante para la persona responsable | `specs/<versión>/anexos_apoyo_desarrollo/` |

Las rutas son relativas a la raíz del repositorio,
`C:\Proyects\Proyectos personales\app-gastos`.

---

## 3 · Mapa de ficheros

```
app-gastos/
├── AGENTS.md                         Reglas del constructor (versionado)
├── REVIEW.md                         Reglas del revisor (versionado)
├── opencode.json                     Impide al constructor cargar las skills del revisor
├── .agents/skills/                   Constructor · genérico
│   ├── construir-sesion/SKILL.md     El ciclo completo de una sesión
│   └── corregir-informe/SKILL.md     Corregir un informe fuera del ciclo
├── .claude/skills/                   Revisor (Claude Code) · genérico
│   ├── revisar-fase/SKILL.md         Revisión de cierre de fase
│   ├── revisar-control/SKILL.md      Revisión de punto de control
│   ├── verificar-arreglos/SKILL.md   Verificación de correcciones
│   └── explain-flow/                 Ajena al flujo: explicación de flujos del código
├── flujo-desarrollo/
│   ├── README.md                     Este documento · genérico
│   ├── flujo.config.json             Proyecto, versión activa y revisor
│   ├── revisar.mjs                   Script que lanza al revisor · genérico
│   ├── revisor/                      Común a las tres skills del revisor · genérico
│   │   ├── entorno.md                Cómo lanzar comandos con sus permisos
│   │   └── formato-informe.md        Formato de todos los informes
│   ├── proyecto/
│   │   └── entorno.md                Base de datos, Prisma y pruebas de este proyecto
│   └── versiones/V2/                 Lo de la V2
│       ├── sesiones.md               Las 12 sesiones: rango, lecturas, notas críticas y paradas
│       ├── fases.md                  Añadidos de la revisión de cada fase
│       ├── controles.md              Qué verificar en cada punto de control
│       └── guia.md                   Orden de sesiones y comprobaciones de la persona
└── specs/002-gastos-V2/
    ├── anexos_apoyo_desarrollo/      Apoyo visual, no vinculante · borrable al cerrar la versión
    │   ├── PROMPTS-V2-constructor.md Qué se hace en cada sesión
    │   └── PROMPTS-V2-revisor.md     Qué revisiones hay y qué mira cada una
    └── revisiones-v2/                Informes (version.informes) · ignorados por git
        └── menores-V2.md             Registro de hallazgos menores (version.registroMenores) · versionado
```

Todo esto está versionado en git desde el cierre de la V2 (commit `2bb7d78`),
salvo lo local de cada herramienta dentro de `.claude/` y los informes de las
carpetas `specs/*/revisiones-v*/`. Los informes son material de trabajo de cada
versión: lo que importa de ellos llega al código y a los documentos por los
commits de corrección, que llevan la nota de revisión.

**El registro de menores sí se versiona** (`menores-V*.md`, excepción del
`.gitignore`). Los `M-NN` se citan en documentos y commits, y el registro es lo
único que relaciona cada uno con su tarea, su hallazgo y el commit que lo
cerró.

---

## 4 · Cómo funciona el ciclo

```mermaid
sequenceDiagram
    actor P as Persona
    participant C as Constructor
    participant S as revisar.mjs
    participant R as Revisor (Claude CLI)
    P->>C: /construir-sesion N
    loop Cada tarea del rango
        C->>C: Implementa, comprueba ✓ y hace commit
        opt Si es punto de control
            C->>S: control TNNN
            S->>R: /revisar-control TNNN
            R-->>S: Informe
            S-->>C: VEREDICTO y ruta del informe
            C->>C: Ciclo de correcciones
        end
    end
    C->>C: Autocomprobación (proyecto.autocomprobacion, lista de REVIEW.md)
    opt Si la sesión cierra fase
        C->>S: fase N
        S->>R: /revisar-fase N
        R-->>S: Informe
        S-->>C: VEREDICTO y ruta del informe
        C->>C: Ciclo de correcciones
    end
    C-->>P: Resumen de la sesión
```

**El ciclo de correcciones**, tras una revisión con veredicto `CORREGIR`:

1. El constructor corrige los hallazgos **Bloqueante** y **Corregir antes de la
   siguiente fase**, uno por commit, con la nota `(revisión F<N>)` o
   `(revisión T<NNN>)`.
2. Los **Menores** no se tocan. El script los ha anotado en el registro de
   menores de la versión.
3. Lanza `verificacion <objetivo>`. El revisor mira solo los commits de
   corrección.
4. Como máximo **dos rondas** de verificación. Si tras la segunda sigue habiendo
   pendientes, el constructor para y avisa.

**Los menores, al final.** Durante toda la versión se acumulan en el registro.
Cuando la última sesión de construcción queda aprobada, la **sesión de menores**
(`version.sesionMenores`; en la V2, la 12) los recorre todos, en una
conversación o en varios bloques:

1. Corrige cada uno en un commit con `(revisión menores)`, o lo marca como
   «No aplica» si otra corrección ya lo resolvió.
2. Lanza `verificacion menores`, con el mismo tope de dos rondas.
3. En esa verificación, un menor sin resolver también impide aprobar.

**Quién descansa y cuándo.** Mientras el revisor trabaja, el constructor espera
en la terminal sin tocar el repositorio. El revisor no está en marcha entre
revisiones: el script lo arranca en limpio cada vez y se cierra al entregar.

---

## 5 · Skills del constructor

Viven en `.agents/skills/`, a nivel de espacio de trabajo, que leen tanto
Antigravity como OpenCode. En Antigravity se invocan con `/<nombre>`; en
OpenCode, pidiendo al agente que use la skill («Usa la skill construir-sesion:
sesión 12, bloque 2»). Las dos empiezan leyendo `flujo.config.json`.

### `construir-sesion`

**Se lanza con** el número de sesión: las de construcción o la de menores
(`version.sesionMenores`). Si no se indica el número, el agente lo pregunta.

**Qué hace**, por apartados de su `SKILL.md`:

| Apartado | Contenido |
|---|---|
| §1 Antes de empezar | Lee `AGENTS.md`, la constitución, su sesión en el `sesiones.md` de la versión y los documentos que indique. Mira `git log` para seguir desde la primera tarea sin hacer. Resume lo que va a hacer y empieza sin esperar |
| §2 Cada tarea | Dice qué va a hacer, lee los requisitos, implementa solo eso, comprueba el criterio ✓, hace el commit y explica en pocas líneas qué ha hecho. No marca casillas ni cambia documentos de la versión por su cuenta |
| §3 Punto de control | Al cerrar una tarea de control, lanza `control T<NNN>` y aplica el ciclo de correcciones antes de seguir |
| §4 Al terminar el rango | Autocomprobación con `proyecto.autocomprobacion` y la lista de la fase de `REVIEW.md`. Si la sesión cierra fase, lanza `fase <N>` |
| §5 Lanzar al revisor | El comando, los tipos de revisión y cómo leer el resultado |
| §6 Ciclo de correcciones | Lo descrito en el apartado 4 de este documento |
| §7 Al terminar | Resumen: tareas, revisiones, menores nuevos en el registro y lo que no ha podido comprobar |
| §8 Sesión de menores | Recorre el registro de menores, en bloques si `sesiones.md` los define: corrige o marca «No aplica» cada fila, se autocomprueba y, en el último bloque, lanza `verificacion menores` |
| Cuándo parar | Las paradas obligatorias (apartado 9) |

**El `sesiones.md` de la versión** (en la V2,
`flujo-desarrollo/versiones/V2/sesiones.md`) contiene la tabla de sesiones, con
su rango, su fase, sus puntos de control y si cierran fase. Para cada sesión
indica también qué documentos leer, qué es crítico y en qué parar. Es lo que en
la V1 era el prompt específico de cada sesión.

### `corregir-informe`

**Se lanza con** `/corregir-informe` y una ruta de informe, o un objetivo como
`F8` o `T115`, en cuyo caso usa el informe más reciente de ese objetivo.

Aplica el §6 de `construir-sesion` sobre ese informe y lanza la verificación.
Sirve para corregir fuera del ciclo automático: por ejemplo, después de una
revisión lanzada a mano o tras resolver una discrepancia. No corrige los
menores, que van a la sesión de menores, salvo que la persona pida adelantar alguno; en
ese caso actualiza también su Estado en el registro.

---

## 6 · Skills del revisor (Claude Code)

Viven en `.claude/skills/`. El script las invoca sin interfaz
(`claude -p "/revisar-fase 8"`), pero también se pueden lanzar a mano desde
Claude Code.

Las tres comparten estas reglas: leer `REVIEW.md`, ser de **solo lectura**, no
proponer código y entregar el informe en el formato de `formato-informe.md`.

### `revisar-fase`

**Argumento:** el número de fase, una de `version.fases`.

Toma el rango de la fase de la configuración y aplica las comprobaciones de toda
revisión:

1. todas las comprobaciones de constitución de `REVIEW.md`;
2. la lista de la fase;
3. los criterios de terminación;
4. que no haya nada sin requisito;
5. un análisis del código;
6. la autocomprobación completa;
7. los añadidos de su fase en `fases.md` de la versión (en la V2: la base de
   datos con `psql`, la aritmética de importes, la prueba de paginación, el
   bloqueo de categorías y la prueba de aislamiento).

Define también las tres gravedades.

### `revisar-control`

**Argumento:** una de las tareas de `version.controles`.

Revisa los commits de esa tarea, su criterio de terminación y las comprobaciones
de constitución, y además lo específico de la tarea, en su apartado de
`controles.md` de la versión.

### `verificar-arreglos`

**Argumentos:** el objetivo (`F<número>`, `T<NNN>` o `menores`) y la ruta del
informe anterior o del registro de menores. El script los pone solo.

Con un informe, revisa únicamente los commits de corrección:

- di, para cada hallazgo grave del informe anterior, si queda corregido,
  corregido a medias o sin corregir;
- comprueba que las correcciones no han roto nada;
- comprueba que cada una va en su propio commit.

No vuelve a listar los menores como pendientes, porque no se corrigen en ese
ciclo.

Con `menores`, recorre el registro:

- cada fila «Corregido» tiene que tener un commit real con `(revisión menores)`
  que lo resuelva;
- cada «No aplica» tiene que estar justificado;
- cada «Pendiente», o mal resuelto, es un hallazgo Menor que impide aprobar.

### Ficheros comunes: `flujo-desarrollo/revisor/`

Las tres skills leen dos ficheros que no pertenecen a ninguna de ellas, y por eso
viven fuera de `.claude/skills/`:

- **`entorno.md`**: cómo lanzar comandos con los permisos del revisor y qué más
  leer: la configuración, el entorno del proyecto
  (`flujo-desarrollo/proyecto/entorno.md`, con `psql`, Prisma y la gravedad de
  los errores de tipos) y la carpeta de la versión (apartado 7).
- **`formato-informe.md`**: el formato de todos los informes, descrito abajo.

Una carpeta común dentro de `.claude/skills/` sin `SKILL.md` podría tomarse por
una skill rota; fuera de ella, todo el utillaje del flujo queda junto.

### `formato-informe.md`

No es una skill: es el formato que las tres deben seguir. Lo esencial es la
**cabecera**, que el script lee de forma automática:

```
---
tipo: fase | control | verificacion
objetivo: F8 | T115
rango: T110-T132
veredicto: APROBADO | CORREGIR
bloqueantes: 0
antes_siguiente_fase: 0
menores: 0
---
```

`veredicto` es `APROBADO` si `bloqueantes` y `antes_siguiente_fase` suman cero.
Los menores no cambian el veredicto, salvo en la verificación de menores.

Debajo van, por este orden:

- el resumen;
- los hallazgos, con un título de patrón fijo
  `### H-01 · <Bloqueante|Corregir antes de la siguiente fase|Menor> · <título>`
  y las líneas `- **Tarea:**` y `- **Dónde:**`, que el script lee para el
  registro de menores;
- las comprobaciones de constitución;
- la tabla de criterios de terminación;
- lo que no se ha podido comprobar.

---

## 7 · El script `revisar.mjs`

**Uso**, siempre desde la raíz del repositorio:

```bash
node flujo-desarrollo/revisar.mjs fase 8
node flujo-desarrollo/revisar.mjs control T115
node flujo-desarrollo/revisar.mjs verificacion F8
node flujo-desarrollo/revisar.mjs verificacion menores
node flujo-desarrollo/revisar.mjs registrar <ruta de un informe>
node flujo-desarrollo/revisar.mjs fase 8 --ensayo
node flujo-desarrollo/revisar.mjs control T115 --forzar-reserva
```

`registrar` no lanza al revisor: solo lleva al registro los menores de un
informe ya guardado. Sirve para un informe hecho a mano o para reconstruir el
registro. Igual que al guardar un informe, ignora los de la verificación de
menores.

`--ensayo`, al final de cualquier otra orden, tampoco lanza al revisor ni
escribe nada: muestra la versión activa, el encargo, el informe que se
guardaría, el entorno y los argumentos completos. Sirve para comprobar un
cambio de la configuración sin gastar una revisión (apartado 11.3).

**Qué hace:**

1. Lee `flujo.config.json` y valida los argumentos contra sus fases y puntos de
   control.
2. Lanza Claude Code sin interfaz, con contexto limpio y sin guardar la sesión,
   ejecutando la skill que corresponde.
3. Del `.env` solo toma la conexión de `proyecto.conexionBaseDatos` (en este
   proyecto, `DATABASE_URL_UNPOOLED`), y se la pasa también descompuesta en
   `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD` y `PGDATABASE`. Así el revisor
   consulta la base con `psql -c "…"` sin expandir ninguna variable, porque
   Claude Code deniega en este modo todo comando que lo haga.
4. Añade las variables de `proyecto.variablesEntorno` que no vengan ya
   definidas. En este proyecto, `SWC_NATIVE_BINDING_CACHE` en `~/.swc-cache`
   (apartado 13), sin la que las pruebas de la API no arrancan en esta máquina.
5. Espera a que termine. Descarta lo que el revisor haya escrito antes de la
   primera línea `---` y comprueba que la cabecera es válida.
6. Guarda el informe en `version.informes`.
7. Lleva sus hallazgos menores al registro de `version.registroMenores`, salvo
   en la verificación de menores. La clave de cada uno es objetivo más número
   de hallazgo (`F8·H-03`), así que un menor que se repite en una verificación
   no se anota dos veces.
8. Anota el consumo de la revisión en `consumo.jsonl`, también si ha fallado
   (apartado 15.1).
9. Escribe una línea final fija.

**Cómo lanzar comandos en ese entorno.** Lo explica al revisor
`flujo-desarrollo/revisor/entorno.md`, que leen las tres skills, junto con el
entorno del proyecto: `psql` sin cadena de conexión, los comandos de Prisma
permitidos, un comando cada vez y ninguna frase antes del `---`. Donde
contradigan a `REVIEW.md` en cómo lanzar un comando, mandan ellos.

**Nombres de los informes:**

| Revisión | Fichero |
|---|---|
| Fase | `revision-F8.md` |
| Control | `control-T115.md` |
| Verificación | `verificacion-F8-r1.md`, `-r2.md`… (la ronda se numera sola) |
| Verificación de menores | `verificacion-menores-r1.md`, `-r2.md`… |
| Respuesta inválida | El mismo nombre con `.invalido.md`, con la salida de error al final |
| Registro de menores | `version.registroMenores` (en la V2, `menores-V2.md`), una fila por menor: `M-01`, clave, fecha, tarea, dónde, hallazgo, informe y estado |

En el registro, el constructor solo cambia la columna Estado: de `Pendiente` a
`Corregido · <commit>` o `No aplica · <motivo>`. Los informes están ignorados
por git. El registro se versiona, pero no en los commits del constructor,
porque un commit no puede llevar su propio hash: lo sube la persona al cerrar
cada sesión (10.3).

**Salida.** La última línea es siempre:

```
VEREDICTO=CORREGIR BLOQUEANTES=1 ANTES=0 MENORES=2 INFORME=<ruta>
```

**Autocomprobación antes de lanzar al revisor** (desde la 0.12.0, etapa 2 de
15.2). El script pasa los comandos de `proyecto.autocomprobacion` y deja el
resultado en `autocomprobacion-<informe>.txt`, en la carpeta de informes: el
código de salida, la duración y las últimas líneas de cada comando, y el
`git log` del rango revisado. Al revisor le pasa esa ruta, relativa al
repositorio, al final del encargo (`/revisar-fase 20 <ruta>`), y el revisor la
lee en lugar de relanzar los comandos. **Si algún comando falla, no lanza al
revisor**: escribe `VEREDICTO=AUTOCOMPROBACION … INFORME=<ruta del .txt>`, anota
el corte en `consumo.jsonl` y sale con el código 3. Con
`--solo-autocomprobacion` pasa la autocomprobación y sale, sin lanzar al
revisor.

**Aplicación en marcha** (desde la 0.13.0). Si la versión define
`version.aplicacion` (dirección y sesión de revisión), antes de la
autocomprobación el script comprueba que la web responde, que la API contesta a
través del proxy y que existe la sesión guardada. Si no, no lanza al revisor:
escribe `VEREDICTO=APLICACION`, anota el corte en `consumo.jsonl` y sale con el
código 3. No se aplica con `--solo-autocomprobacion`. **Límite de uso:** si la
respuesta del revisor es el aviso de límite de la cuenta, lanza el **revisor de
reserva** (más abajo). Solo si no hay reserva, o tampoco ella devuelve un
informe válido, no guarda informe, escribe `VEREDICTO=LIMITE` con la hora de
reanudación y sale con el código 4.

**Revisor de reserva** (desde la 0.14.0). `revisor.reserva` de la
configuración: **opencode** (el paquete `@opencode/cli`, instalado con
`pnpm add -g`), el modelo y el tiempo máximo. Hace la misma revisión con las
mismas reglas. Paga con la clave de API del proveedor, así que no gasta el uso
de Antigravity, que es el del constructor:

- **Un agente propio, `revisor-reserva`.** opencode 2.x no admite una
  configuración aparte por variable de entorno, así que el script escribe el
  agente en `.opencode/opencode.json` (ignorado por git) y lo borra al terminar.
  Sus permisos salen de esta configuración: todo denegado salvo leer, buscar,
  los comandos de lectura del revisor y la web de `dominiosRevisor`, y además
  denegadas las redirecciones a fichero y el `.env`. En opencode gana la última
  regla que coincide.
- El agente no carga skills: el script le pasa el texto de la que tocaba en el
  propio encargo. Copiarlas a `.agents/skills/` las pondría a la vista del
  constructor, y habría dos copias que mantener.
- **Red de seguridad:** el script compara el estado de git (commit, rama,
  ficheros y stash) antes y después. Si ha cambiado algo, el informe no vale.
- Su informe vale igual que el del revisor principal y lleva en la cabecera
  `revisor: reserva · opencode · <modelo>`. En `consumo.jsonl` va con
  `"revisor": "reserva"` y su coste en USD.
- `--forzar-reserva` hace la revisión con la reserva sin lanzar a Claude, para
  probarla.
- La reserva es de otro proveedor que el revisor principal, y el mismo que el
  del constructor (Gemini). La revisión de reserva pierde algo de
  independencia; se acepta porque solo actúa cuando Claude se queda sin uso.
- Se probó antes el agente de terminal de Antigravity (`agy`): funcionaba, pero
  consumía de la misma cuenta que el constructor y aprobaba por su cuenta
  comandos que juzgaba seguros.

**Reserva del constructor** (manual). Si se agota Antigravity a mitad de una
sesión, se sigue con opencode y el modelo `google/gemini-3.8-flash`: opencode lee
las skills del constructor de `.agents/skills/`, y el `opencode.json` del
repositorio le niega las del revisor. El procedimiento está en la guía de la
versión.
**Autocomprobación por versión:** `version.autocomprobacion`, si existe,
sustituye a `proyecto.autocomprobacion`.

Su código de salida es **0** si está aprobado, **2** si hay que corregir, **3**
si la autocomprobación no pasa o la aplicación no está en marcha (sin
revisión), **4** si la cuenta ha llegado a su límite de uso y la reserva no ha
podido hacer la revisión, y **1**
si ha habido un error: argumentos, CLI no encontrado, sesión de Claude caducada
o respuesta sin cabecera válida. En `verificacion menores`, el script exige
además que `menores` sea cero para dar `APROBADO`.

**Modelo del revisor.** Fijado en la configuración, no el que tenga la cuenta
por defecto (que era Sonnet 5.5): **Opus 5.5 con esfuerzo medio** (`--model
claude-opus-5-5 --effort medium`), en todas las revisiones. Decidido el
2026-11-01 y mantenido en toda la V2. Se cambia en `revisor.modelo` y
`revisor.esfuerzo` de `flujo.config.json`. **Por tipo** (desde la 0.14.0, mejora
1 del apartado 15): `revisor.porTipo.<fase|control|verificacion>` cambia modelo
y esfuerzo para ese tipo, a partir de la fase de `desdeFase`. La fase de un
control o de su verificación es la que contiene su tarea; la de la verificación
de menores, la última. `--ensayo` muestra el modelo que tocaría.

**Sin sesiones guardadas.** Se lanza con `--no-session-persistence`: cada
revisión es de usar y tirar, y lo que queda de ella es el informe. Por eso no
aparece en el historial de Claude Code ni se puede retomar. Si hiciera falta
auditar cómo llegó el revisor a una conclusión, se quita esa opción.

**Memoria del proyecto.** Al ejecutarse en la carpeta del repositorio, el
revisor carga la memoria automática de Claude Code para este proyecto. Son
notas de cómo trabaja la persona, no del código, así que no le restan
independencia frente al constructor.

**Permisos del revisor.** Se lanza con `--permission-mode dontAsk` y
`--permission-prompts none`: todo lo que no está permitido se deniega sin
preguntar.

- **Permitido, común a cualquier proyecto:** `Read`, `Grep`, `Glob`; de git,
  `log`, `show`, `diff`, `status`, `ls-files`, `ls-tree`, `blame`, `branch`,
  `rev-parse` y `check-ignore`; y `ls`, `head`, `tail`, `wc`, `sort`, `uniq` y
  `grep`.
- **Permitido, del proyecto:** los comandos de `proyecto.autocomprobacion` (en
  este proyecto, `pnpm lint` y el typecheck y las pruebas de `api` y `web`) y
  los de `proyecto.comandosRevisor` (`psql`, `docker compose ps` y, de Prisma,
  `validate`, `migrate status` y `migrate diff`).
- **Prohibido expresamente:** `Edit`, `Write` y `NotebookEdit`.

El revisor **no escribe ningún fichero**: su respuesta final es el informe, y es
el script quien lo guarda. La lista común y la de prohibidos están en
`HERRAMIENTAS_PERMITIDAS` y `HERRAMIENTAS_PROHIBIDAS`, al principio del script.
**La autocomprobación tiene una sola fuente:** el constructor la pasa, el
revisor la pasa y el script la permite, desde la misma lista de la
configuración.

---

## 8 · Gravedades y qué se hace con cada una

| Gravedad | Qué significa | Qué se hace | ¿Nueva pasada? |
|---|---|---|---|
| **Bloqueante** | Incumple la constitución o un requisito, y no se puede construir encima | Se corrige antes de seguir | Sí, verificación |
| **Corregir antes de la siguiente fase** | Defecto real | Se corrige dentro del ciclo | Sí, verificación |
| **Menor** | Estilo, nombres o detalles sin efecto | Va al registro de menores y se corrige en la sesión de menores, al final de la versión | Sí, una sola: `verificacion menores` |

Si un menor no puede esperar al final, la persona puede pedir adelantarlo con
`/corregir-informe`.

---

## 9 · Paradas: dónde interviene la persona

El constructor trabaja solo **salvo** en estos casos, en los que para y pregunta:

| Parada | Por qué |
|---|---|
| Antes de cualquier comando que borre datos (en la V2, el `prisma migrate reset` de T110) | Exige un sí expreso (`AGENTS.md`) |
| Un reset que proponga una herramienta por su cuenta | Nunca se ejecuta; se explica la derivación |
| Las paradas propias de una sesión | Las indica el `sesiones.md` de la versión |
| Un cambio en el contrato o en otro documento de la versión | El constructor no los adapta a su código: decide la persona (en la V2 pasó con los límites de los códigos de categoría) |
| Algo no especificado, o documentos que se contradicen | Principio VIII: decide la persona y se actualiza `spec.md` antes del código |
| Discrepancia con un hallazgo del revisor | Ni se corrige a medias ni se ignora |
| El revisor devuelve `ERROR` | Se relanza una vez como mucho; después, se avisa |
| Dos rondas de verificación sin aprobar | Para que los dos agentes no discutan solos indefinidamente |
| Hace falta una dependencia nueva | `AGENTS.md` exige proponerla y esperar confirmación |

---

## 10 · Guía de la persona responsable

### 10.1 · Requisitos, una sola vez

- **Claude Code CLI** instalado y con la sesión iniciada. Si caduca:
  `& "$env:USERPROFILE\.local\bin\claude.exe"`, luego `/login` y `/exit`. No
  hace falta que esté en el PATH: el script lo llama por su ruta completa.
- **El constructor** con el proyecto abierto como espacio de trabajo y las
  skills de `.agents/skills/` visibles. En OpenCode, `opencode.json` le deniega
  las tres skills del revisor, que también vería en `.claude/skills/`.
- **Docker** con la base local en marcha: `docker compose up -d`.
- **La variable `SWC_NATIVE_BINDING_CACHE`** en tu usuario de Windows, apuntando
  a `C:\Users\Usuario\.swc-cache` (apartado 13). Sin ella, `pnpm --filter api
  test` no arranca ni para ti ni para el constructor. El script ya se la pone al
  revisor.

### 10.2 · Arrancar una sesión

Pide al constructor la sesión `<N>` con la skill `construir-sesion`, una sesión
cada vez, con contexto limpio y **un solo constructor a la vez**: dos agentes
sobre el mismo repositorio se pisan los cambios. El orden de las sesiones está
en la `guia.md` de la versión (en la V2, `flujo-desarrollo/versiones/V2/guia.md`).

Una revisión puede tardar de diez a cuarenta minutos, y una sesión con punto de
control y cierre de fase puede encadenar varias. Es normal.

### 10.3 · Al terminar cada sesión, comprueba tú

Lee el resumen del constructor y los menores pendientes. Además:

- **Pasa tú la autocomprobación** (`proyecto.autocomprobacion`), con los
  servidores de desarrollo cerrados: una prueba que funciona solo porque tienes
  la API arrancada es un defecto (en la V2, M-48).
- **Mira el historial de la sesión**: un commit por tarea con su identificador,
  sin casillas marcadas ni documentos de la versión cambiados sin pedirlo.
- **Sube el registro de menores** si la sesión lo ha cambiado, en un commit
  propio: `flujo: registro de menores de la sesión <N>`.
- Las comprobaciones propias de cada sesión, en la `guia.md` de la versión.

### 10.4 · Situaciones

| Situación | Qué hacer |
|---|---|
| La sesión se interrumpe | Relanza la sesión `<N>`: mira `git log` y sigue desde la primera tarea sin hacer |
| Cambias de constructor a mitad de una sesión | Para el anterior antes de lanzar el nuevo, revisa qué ha dejado sin commit y descarta o termina eso primero (en la V2, la sesión 11) |
| El constructor pregunta algo no especificado | Decide tú, actualiza `spec.md` **antes** y dile que continúe |
| El constructor discrepa de un hallazgo | Lee el informe y decide. Si el revisor tiene razón, `/corregir-informe`; si no, díselo al constructor para que siga |
| El revisor reporta algo ya decidido en `research.md` | Es un falso positivo. Díselo al constructor para que no lo corrija |
| El revisor devuelve `ERROR` | Mira el `.invalido.md`. Si dice que no hay sesión, vuelve a iniciar sesión en el CLI |
| Se agotan las dos rondas | Lee el último informe de verificación y decide: corregir tú, aclarar el requisito o aceptar el hallazgo como deuda |
| El agente se pierde (inventa funcionalidad, mezcla idiomas, deja restos de «gasto», deja de comprobar criterios) | «Párate. Vuelve a leer `AGENTS.md` y `CONVENTIONS.md` antes de seguir». Si persiste, cierra la sesión y relánzala |
| Quieres repetir una revisión a mano | En Claude Code, dentro del repositorio: `/revisar-fase 8`, `/revisar-control T115` o `/verificar-arreglos F8 <informe>` |

### 10.5 · Lo que no delegues

1. **Cualquier comando que borre datos**: que va contra la base que toca, y
   después de tu sí.
2. **Que `.env` no está en ningún commit**: `git log --all --full-history -- .env`
   debe salir vacío.
3. **Los criterios de terminación de las tareas de control.**
4. **Que la autocomprobación pasa de verdad**, ejecutada por ti.
5. **El registro de menores**: échale un vistazo al cerrar cada fase, por si
   alguno no es tan menor y conviene adelantarlo. Al final, que la sesión de
   menores lo deja sin ninguna fila «Pendiente».
6. Lo propio de la versión, en su `guia.md`.

---

## 11 · Mantenimiento

### 11.1 · Crear o modificar una skill

**Formato común.** Una carpeta por skill con un `SKILL.md` que empieza por una
cabecera con `name` y `description`:

```
---
name: nombre-de-la-skill
description: Qué hace y cuándo usarla. Los agentes eligen la skill por esta línea.
---
```

Después viene el cuerpo en Markdown con las instrucciones. Junto al `SKILL.md`
puede haber ficheros de apoyo (`references/`, `scripts/`…) a los que el cuerpo
remite.

| | Constructor (Antigravity, OpenCode) | Revisor (Claude Code) |
|---|---|---|
| Carpeta del proyecto | `.agents/skills/<nombre>/` | `.claude/skills/<nombre>/` |
| Argumentos | No documentados: el agente los lee del mensaje | `$ARGUMENTS` en el cuerpo |
| Invocación | `/<nombre>` en Antigravity; en OpenCode, pidiendo que use la skill | `/<nombre> <argumentos>`, también con `claude -p` |

**Lo genérico no nombra la versión.** Una skill, el script o un fichero de
`revisor/` no llevan escritos rutas, fases, tareas ni comandos del proyecto:
remiten a la clave de `flujo.config.json` o al fichero de
`versiones/<versión>/` que corresponda. Un ejemplo con un identificador
concreto vale, siempre que se lea como ejemplo.

**Reglas al modificar:**

- **Cambia la skill, no un prompt aparte.** La skill es la fuente de verdad de
  las instrucciones.
- **Si el cambio afecta a lo que describe este documento** (pasos, paradas,
  nombres, formato), actualízalo aquí y súbele la versión en el apartado 14.
- **Si cambias el formato del informe**, cambia a la vez `formato-informe.md` y
  las funciones `leerCabecera` y `hallazgosMenores` del script. Si no, el
  constructor dejará de entender los veredictos o los menores dejarán de llegar
  al registro.
- **Si cambias las fases o los puntos de control**, cambia a la vez
  `version.fases` o `version.controles` de la configuración, el `sesiones.md`
  de la versión y, si tienen comprobaciones propias, `fases.md` o
  `controles.md`.
- **Si cambias la autocomprobación**, cámbiala solo en
  `proyecto.autocomprobacion`: el constructor, el revisor y los permisos la
  toman de ahí.
- Después de cambiar una skill del constructor, comprueba que el agente la
  sigue viendo. Las de Claude se pueden probar a mano antes de dejarlas al
  script.

### 11.2 · Ampliar o recortar los permisos del revisor

Un comando del proyecto va en `proyecto.comandosRevisor` de la configuración, o
en `proyecto.autocomprobacion` si también lo pasa el constructor; el script lo
convierte en la regla `Bash(<comando>:*)` de Claude Code. Los comunes a
cualquier proyecto (git, `ls`, `grep`…) están en `HERRAMIENTAS_PERMITIDAS` del
script. Añade solo comandos que lean. Si en un informe aparece «comando
denegado» en lo que no se ha podido comprobar, es la señal de que falta alguno.

### 11.3 · Probar un cambio sin gastar una revisión real

**Primero, `--ensayo`.** Con cualquier orden, por ejemplo
`node flujo-desarrollo/revisar.mjs fase 8 --ensayo`, el script muestra lo que
lanzaría sin lanzarlo: versión, encargo, informe de destino, entorno y
argumentos completos. Basta para un cambio de la configuración o del script.

**Si cambian las skills**, hace falta una revisión real. El ensayo del
2026-11-01 sirve de modelo: `node flujo-desarrollo/revisar.mjs control T115`
antes de que T115 exista. El revisor debe responder `CORREGIR` con un
bloqueante («la tarea no existe»), y el script debe guardar el informe con la
cabecera válida. Borra después el informe de prueba.

---

## 12 · Reutilizar el flujo

### 12.1 · En la siguiente versión de este proyecto

**Orden de preparación**, siempre el mismo:

1. **Cerrar todas las fases de SDD** de la versión: constitución revisada,
   `spec.md`, `research.md`, `data-model.md`, contrato, `plan.md`, `tasks.md`,
   `DESIGN.md`, y `AGENTS.md` y `REVIEW.md` adaptados.
2. **Generar los anexos de apoyo** en `specs/<versión>/anexos_apoyo_desarrollo/`,
   **antes de tocar las skills**:
   - `PROMPTS-V<n>-constructor.md`: reparto en sesiones, qué hace cada una, qué
     es crítico y qué comprobar al terminarla;
   - `PROMPTS-V<n>-revisor.md`: cuándo hay revisión, qué mira cada cierre de
     fase y cada punto de control, y situaciones.

   Empiezan con el aviso de que son **apoyo no vinculante** y que **se pueden
   borrar al cerrar la versión**. Los de la V2 sirven de modelo. Son la guía
   visual de lo que va a pasar, y la base de la que salen las skills.
3. **Crear la carpeta de la versión y activarla.** Lo genérico no se toca:
   - crea `flujo-desarrollo/versiones/V<n>/` con `sesiones.md`, `fases.md`,
     `controles.md` y `guia.md`, tomando los de la versión anterior como
     modelo. Las paradas propias de la versión (como el reset de T110 de la V2)
     van en la sesión que toque de `sesiones.md`;
   - en `flujo.config.json`, cambia el apartado `version`: `id`, `specs`,
     `informes`, `registroMenores`, `detalle`, `fases`, `controles` y
     `sesionMenores`.

   Anota también en qué etapa de la medición del apartado 15.2 empieza la
   versión.

   La carpeta de la versión anterior se conserva: es su historial y el modelo
   de la siguiente.
4. **Comprobarlo con `--ensayo`** (apartado 11.3) para cada tipo de revisión.
5. Al cerrar la versión, los anexos se pueden borrar.

Las reglas de fondo están en `AGENTS.md` y `REVIEW.md`, que se adaptan a cada
versión como parte de su planificación. El flujo no las duplica.

### 12.2 · En otro proyecto

El flujo supone tres cosas del proyecto. Sin ellas no funciona tal cual:

1. **Una documentación vinculante con tareas numeradas**, cada una con su
   requisito y su criterio de terminación comprobable.
2. **Un `AGENTS.md` y un `REVIEW.md`** con las reglas de cada papel; el revisor,
   de solo lectura.
3. **Un commit por tarea con el identificador delante**, porque el revisor
   localiza el trabajo por el historial.

Pasos:

1. Copia lo genérico sin cambios: `flujo-desarrollo/revisar.mjs`,
   `flujo-desarrollo/revisor/`, este README, las cinco skills y, si el
   constructor es OpenCode, `opencode.json`.
2. Escribe lo del proyecto: el apartado `proyecto` de `flujo.config.json`
   (autocomprobación, comandos del revisor, conexión a la base y variables de
   entorno) y `flujo-desarrollo/proyecto/entorno.md`.
3. Genera los anexos de apoyo, como en el paso 2 del 12.1.
4. Crea la carpeta de la versión y su apartado `version`, como en el paso 3 del
   12.1.
5. Compruébalo con `--ensayo` y con una revisión real de prueba (11.3).

Si el flujo llega a usarse en un segundo proyecto, lo genérico debería salir a
un repositorio propio, para no mantener dos copias. Hasta entonces vive aquí.

---

## 13 · Limitaciones y riesgos conocidos

| Riesgo | Situación |
|---|---|
| Cambio de constructor | En la V2 se pasó de Antigravity a OpenCode en la sesión 11, por agotar el límite de uso. Las skills sirvieron sin cambios porque las dos herramientas leen `.agents/skills/`. Dos constructores en marcha a la vez dejaron cambios a medias que rompieron pruebas: uno solo cada vez |
| El constructor ve las skills del revisor | OpenCode lee también `.claude/skills/`. `opencode.json` le deniega `revisar-fase`, `revisar-control` y `verificar-arreglos`. El revisor solo se lanza con el script |
| El constructor cambia documentos para que encajen | En la V2 marcó casillas de `tasks.md` y tocó el contrato sin preguntar. `construir-sesion` §2 lo prohíbe expresamente, y la persona lo revisa en el historial (10.3) |
| Informes sin copia de seguridad | Los informes se quedan en local, ignorados por git. Si se pierde el disco, se pierden. Ningún documento del proyecto los cita; el registro de menores, que sí se versiona, conserva de cada menor la tarea, la ubicación, una frase y el commit que lo cerró, y los commits de corrección dicen qué se corrigió |
| Esperas largas | Medido en la V3: una revisión tarda de 1 a 6 minutos (5,5 de media una fase, 3,3 una verificación). En la V2 se estimaban de diez a cuarenta, sin medir. Una sesión con control y cierre de fase encadena varias |
| Pruebas que dependen de servidores arrancados | Pasan en la máquina de la persona y fallan sin ellos. Por eso la autocomprobación de 10.3 se pasa con los servidores cerrados |
| Caché de SWC rechazada | Desde el 2026-11-01, SWC (el compilador de las pruebas de la API) se niega a usar su caché por defecto, `C:\Users\Usuario\AppData\Local\swc`, porque `AppData\Local` concede control total a un identificador de entorno aislado (`S-1-15-3-…`). Tampoco acepta una carpeta dentro de `C:\Proyects`, donde «Usuarios autentificados» puede modificar. Sí acepta `C:\Users\Usuario\.swc-cache`. No se ha tocado ningún permiso de Windows; se resuelve con `SWC_NATIVE_BINDING_CACHE` |
| Denegaciones silenciosas | En modo `dontAsk`, Claude Code deniega cualquier comando que expanda variables y puede denegar los compuestos. El revisor lo sabe por `entorno.md`. Si un informe dice que no pudo comprobar algo por un comando denegado, se amplía la lista o se ajusta `entorno.md` |
| `psql` puede escribir | Los permisos no distinguen lectura de escritura dentro de `psql`. El revisor tiene la orden de envolver todo en `BEGIN … ROLLBACK`, y la base es local |
| Coste | Cada revisión es una ejecución completa de Claude Code; con Opus 5.5 consume bastante más límite de uso que con Sonnet. El tope de dos rondas acota el máximo por revisión. Medido el 2026-11-04 sobre la V2 cerrada: un control de cinco commits, 8,4 min, 40 turnos y 1,6 millones de tokens de entrada, casi todos de caché que se reenvía en cada turno. Lo que más pesa es el número de turnos. Las mejoras y su medición, en el apartado 15 |
| Mismo criterio de gravedad | Si el revisor sobreclasifica, el ciclo se alarga; si infraclasifica, algo grave pasa como menor. Por eso los menores se revisan al cerrar fase (10.5) |

---

## 14 · Historial

| Versión | Fecha | Cambio |
|---|---|---|
| 0.1.0 | 2026-11-01 | Primera versión. Ciclo dirigido por el constructor; cinco skills; script con permisos de solo lectura y cabecera de informe; ensayo en seco y prueba desde Antigravity superados |
| 0.2.0 | 2026-11-01 | Los `PROMPTS-V*` dejan de estar retirados: pasan a ser anexos de apoyo no vinculantes en `specs/<versión>/anexos_apoyo_desarrollo/`, que se generan en cada versión antes de adaptar las skills y se pueden borrar al cerrarla. Orden de preparación de una versión (12.1). Nota sobre lo que cuesta exportarlo (12.2) |
| 0.3.0 | 2026-11-01 | Los hallazgos menores dejan de quedarse sueltos en cada informe: el script los lleva a un registro único (`menores-V2.md`), sin duplicados, y una sesión final, la 12, los corrige todos con `verificacion menores`. Patrón de título de hallazgo obligatorio. Comando `registrar` |
| 0.4.0 | 2026-11-01 | Modelo del revisor fijado en Opus 5.5 con esfuerzo medio, en lugar del que tenga la cuenta por defecto. Se documentan la ausencia de sesiones guardadas y la carga de la memoria del proyecto |
| 0.5.0 | 2026-11-01 | Correcciones tras el primer control real (T115), que devolvió `ERROR`: el script descarta el texto previo a la cabecera; pasa la conexión como variables `PG*` porque `psql "$DATABASE_URL_UNPOOLED"` se deniega; fija `SWC_NATIVE_BINDING_CACHE`; y permite `prisma validate`, `migrate status` y `migrate diff`. Nuevo `entorno.md` para el revisor |
| 0.5.1 | 2026-11-01 | `entorno.md` y `formato-informe.md` salen de `revisar-fase/` a `flujo-desarrollo/revisor/`, porque son comunes a las tres skills del revisor |
| 0.6.0 | 2026-11-02 | El revisor puede y debe pasar `pnpm --filter api typecheck` y `pnpm --filter web typecheck`. Hasta ahora se le denegaba, y Vitest no comprueba tipos: el bloqueante del control de T161, que impedía compilar la API, pasó lint y pruebas. `entorno.md` fija la gravedad (Bloqueante en `src/`, Menor en pruebas) y los errores ya registrados |
| 0.7.0 | 2026-11-03 | La sesión 12 se divide en tres bloques por área (API, web de movimientos, web de categorías), cada uno en una conversación nueva, y solo el último lanza `verificacion menores`. Su autocomprobación incluye los dos typecheck, que deben salir sin errores. Las evidencias que pide un criterio van en `tasks.md` bajo su tarea, sin marcar la casilla. `opencode.json` local impide al constructor cargar las skills del revisor |
| 0.8.0 | 2026-11-03 | Cerrada la V2, el utillaje se versiona en git (`2bb7d78`), salvo los informes del revisor, y se separa en tres capas. Lo genérico (script, skills, `revisor/`, este README) no nombra proyecto ni versión y lee `flujo.config.json`. Lo del proyecto va en su apartado `proyecto` y en `proyecto/entorno.md`. Lo de la versión va en su apartado `version` y en `versiones/V2/` (`sesiones.md`, `fases.md`, `controles.md`, `guia.md`). La autocomprobación tiene una sola fuente para constructor, revisor y permisos. El script gana `--ensayo`, y `registrar` deja de anotar los menores de una verificación de menores. El constructor no cambia documentos de la versión sin preguntar. El registro de menores se versiona y lo sube la persona al cerrar cada sesión. Resuelve el pendiente de V3 §2 |
| 0.10.0 | 2026-11-09 | Medición de la V3 entera, que quedó toda en la etapa 0 (15.5). Medida inmediata contra las denegaciones: el script prohíbe la herramienta PowerShell al revisor, `revisor/entorno.md` detalla las formas de comando que se deniegan y se permiten `docker ps` y el `ps` de la composición completa. `REVIEW.md` gana dos comprobaciones (método de cada constancia e imágenes reconstruidas). Nuevo calendario de etapas para la V4 (15.2) |
| 0.11.0 | 2026-11-09 | Medición del constructor en la V3 a partir de las trazas de Antigravity (15.6). `construir-sesion` gana el apartado «Comandos, lecturas y esperas» (`curl.exe` en PowerShell, corte de comandos que no terminan, esperar avisos sin sondear, lecturas enteras o en tramos amplios) y las pruebas durante la tarea (ficheros afectados en la API, la web una vez por tarea); la duración del revisor pasa a la medida, de uno a seis minutos |
| 0.12.0 | 2026-11-16 | Etapa 2 de la medición (15.2, 15.3), aplicada antes de la V4: `revisar.mjs` pasa la autocomprobación antes de lanzar al revisor, le da el resultado en un fichero y corta con el código 3 si algo falla; opción `--solo-autocomprobacion`. Las skills del revisor y `revisor/entorno.md` leen ese fichero en lugar de relanzar los comandos; `construir-sesion` §5 trata el código 3 sin contar ronda. La V4 activa en `flujo.config.json`, con `versiones/V4/`. **playwright-cli** para las comprobaciones en navegador: permitido al revisor en `comandosRevisor`, con la aplicación en modo desarrollo y una sesión de revisión guardada que deja el constructor (`proyecto/entorno.md`, «Navegador y capturas»); su skill no se versiona |
| 0.13.0 | 2026-11-18 | Tras la sesión 3 de la V4. `revisar.mjs` corta con el código 3 (`APLICACION`) si la aplicación de desarrollo o la sesión de revisión no están listas (`version.aplicacion`): el control T243 se revisó sin navegador. Reconoce el límite de uso de la cuenta (código 4, `LIMITE`) en lugar de dejar un informe inválido: la verificación F22 se perdió por eso. `version.autocomprobacion` sustituye a la del proyecto; en la V4, sin las pruebas de la API y con `git diff` de la API y `packages/shared` (de 110–250 s a 77 s). `dominiosRevisor` da WebFetch al revisor (web-design-guidelines). `construir-sesion` trata los códigos nuevos y para la aplicación al terminar |
| 0.14.0 | 2026-11-27 | Antes de la V5. **Revisor de reserva**: si la cuenta de Claude llega a su límite, `revisar.mjs` hace la misma revisión con opencode 2.x (`@opencode/cli`, `revisor.reserva`) y `google/gemini-4-argon`, con un agente de solo lectura que el script escribe en `.opencode/` y borra al terminar, el texto de la skill en el encargo y comparación del estado de git antes y después; su informe vale igual y queda anotado con su coste. Opción `--forzar-reserva`. Se probaron antes el `agy` de Antigravity (gasta la cuenta del constructor) y el opencode 1.14.48 (incompatible con la base de datos que migra OpenCode Desktop 2.x). **Reserva del constructor**, manual: opencode con `google/gemini-3.8-flash`. **Etapa 5** (leer menos): las tres skills del revisor leen de `REVIEW.md` y de `tasks.md` solo lo que necesita cada revisión. **Etapa 1** (modelo por tipo), con `revisor.porTipo`: Sonnet 5.5 en las verificaciones desde la fase 29 de la V5 (retrasada a la 30 el 2026-11-30, porque la 27 y la 28 las revisó la reserva). Medición de la V4 en 15.7 |
| 0.9.0 | 2026-11-04 | El script lanza al revisor con salida JSON y anota cada revisión en `consumo.jsonl`: modelo, duración, turnos, tokens, coste equivalente, comandos denegados, hallazgos por gravedad y tamaño de lo revisado. `--ensayo` muestra el tamaño de una fase o de un control. Nuevo apartado 15 con las cuatro mejoras para abaratar al revisor, que se aplicarán una a una durante la V3 midiendo cada etapa |

---

## 15 · Mejoras previstas y medición

**Por qué.** El revisor es la parte cara del flujo: cada revisión es una
ejecución completa de Opus 5.5. En la V2 hubo unas treinta, de diez a cuarenta
minutos cada una. El constructor puede usar modelos pequeños y baratos; el
revisor no se ha medido nunca. Decidido el 2026-11-04: medir durante la V3 con
desarrollo real, no sobre la V2 cerrada. Una revisión de código ya revisado
tarda la cuarta parte y daría una línea base engañosa.

### 15.1 · Cómo se mide

Desde la versión 0.9.0, el script deja una línea por revisión en
`consumo.jsonl`, en la carpeta de `version.informes` (ignorada por git como los
informes). Cada línea lleva:

| Campo | Qué es |
|---|---|
| `tipo`, `objetivo`, `informe` | Qué se ha revisado |
| `modelo`, `esfuerzo` | Con qué |
| `duracionMin`, `turnos` | Cuánto ha tardado y cuántas idas y vueltas con las herramientas |
| `tokens` | `entrada`, `salida`, `cacheLeida` y `cacheEscrita`, sumados de todos los modelos que haya usado |
| `costeUsd` | Coste equivalente según el CLI. Con suscripción no se paga, pero sirve para comparar |
| `denegaciones` | Comandos que el revisor intentó y se le denegaron |
| `veredicto`, `hallazgos` | El resultado, con los hallazgos por gravedad |
| `rango`, `tamano` | Lo revisado: `commits`, `ficheros`, líneas `anadidas` y `quitadas`, calculados del rango de la cabecera |

Se anota también cuando el revisor falla, porque ese gasto también cuenta.
`--ensayo` muestra el tamaño de una fase o de un control antes de lanzarlo.

**Cómo comparar.** Las fases no se parecen entre sí, así que los tokens a secas
engañan. Se comparan **tokens por commit** o **por cada cien líneas cambiadas**,
dentro del mismo tipo de revisión. Y la calidad, por los hallazgos: si tras un
cambio los controles dejan de encontrar cosas y el cierre de fase encuentra más,
algo se les está escapando a los controles.

### 15.2 · Las mejoras, en orden

**Una cada vez**, durante una o dos fases, para saber qué ha ahorrado cada una
y qué ha empeorado la calidad, si algo lo hace. Al empezar cada fase se mira en
qué etapa estamos; la etapa que toca se anota en la guía de la versión
(`versiones/<versión>/guia.md`).

**Calendario revisado tras la V3** (15.5). La V3 se quedó entera en la etapa 0.
Con sus datos, el orden para la V4 es:

| Fase de la V4 | Etapa | Por qué en este orden |
|---|---|---|
| 1.ª | 2 · Autocomprobación en el script | Ataca los turnos, lo que más explica el coste, sin riesgo para la calidad |
| 2.ª | 5 · Leer menos | Ataca la caché escrita, el 56 % del coste; medida sola se ve limpia |
| 3.ª | 1 · Modelo por tipo, solo Sonnet en las verificaciones de control y de fase | La única que puede empeorar la calidad: se prueba la última, sobre un coste ya rebajado |

Si la V4 tiene menos de tres fases, las etapas 2 y 5 pueden ir juntas, porque
mueven métricas distintas; la 1 va siempre sola. Las etapas 3 y 4 quedan fuera
del calendario (15.5).

**Calendario de la V5** (decidido el 2026-11-27, tras medir la V4 en 15.7). La
V4 se quedó en la etapa 2: las etapas 5 y 1 no llegaron a aplicarse.

| Fases de la V5 | Etapa | Qué se aplica |
|---|---|---|
| 27 a 29 | 5 · Leer menos, sobre la 2 | Las skills del revisor leen solo lo necesario. La 27 y la 28 las revisó la reserva, así que la medida sale de la 29 |
| 30 en adelante | 1 · Modelo por tipo, sobre la 2 y la 5 | Sonnet 5.5 con esfuerzo medio solo en las verificaciones (de fase, de control y de menores); fases y controles siguen con Opus |

**Calendario de la V6** (decidido el 2026-12-06, tras medir la V5 en 15.8). Se
mantienen las etapas 2 y 5, y **se deshace la 1**: Sonnet en las verificaciones
costó lo mismo que Opus y le denegaron más comandos. Todas las revisiones de la
V6 van con Opus 5.5 y esfuerzo medio, sin `revisor.porTipo`.

**Calendario de la V7** (2026-12-08). Igual que la V6: etapas 2 y 5, todas las
revisiones con Opus 5.5 y esfuerzo medio. Las fases 44 y 45 revisan sobre todo
constancias de tareas que ejecuta la persona en el servidor, y se espera que
cuesten menos.

Si una etapa empeora la calidad, se deshace antes de seguir, como dice el
párrafo siguiente.

La tabla siguiente es la ordenación original, de la versión 0.9.0.

| Etapa | Qué se aplica | Qué se mira |
|---|---|---|
| 0 · Línea base | Nada, solo la medición. La primera fase de la V3, con sus controles | El consumo por tipo de revisión |
| 1 · Modelo por tipo | Ver 15.3, mejora 1 | Si baja el consumo y si los controles y verificaciones con Sonnet siguen encontrando lo que importa |
| 2 · Autocomprobación en el script | Mejora 2 | Tokens y tiempo por revisión, y cuántas revisiones evita el corte |
| 3 · Menos revisiones duplicadas | Mejora 3 | Cuántas se evitan, y que la revisión de fase siga encontrando lo de los controles |
| 4 · Informes cortos | Mejora 4 | Tokens de salida |

Si una etapa empeora la calidad, se deshace o se ajusta antes de pasar a la
siguiente.

### 15.3 · Qué cambia cada mejora

**1 · Modelo y esfuerzo por tipo de revisión.**
- `flujo.config.json`: `revisor.modelo` y `revisor.esfuerzo` pasan a ser uno
  por tipo (`fase`, `control`, `controlCritico`, `verificacion`, `menores`), y
  `version.controlesCriticos` lista los controles que siguen con el modelo
  fuerte (en la V2 habrían sido T115, T154 y T182: migración del árbol,
  bloqueo y aislamiento).
- `revisar.mjs`: elige modelo y esfuerzo según el tipo y el objetivo; `--ensayo`
  los muestra.
- Reparto inicial propuesto: Opus con esfuerzo medio en fases y controles
  críticos; Sonnet con esfuerzo medio en los demás controles; Sonnet con
  esfuerzo bajo en verificaciones y en `menores`.

**2 · El script pasa la autocomprobación.** **Aplicada en la 0.12.0**
(2026-11-16), antes de empezar la V4. La ruta va relativa al repositorio,
porque la absoluta lleva espacios y en una verificación iría junto a otra ruta.
- `revisar.mjs`: antes de lanzar al revisor ejecuta `proyecto.autocomprobacion`
  y guarda, de cada comando, el código de salida y el resumen final en
  `autocomprobacion-<objetivo>.txt`, junto al informe; en una fase añade el
  `git log --oneline` de su rango. Pasa la ruta al revisor en el encargo
  (`/revisar-fase 10 <ruta>`).
- Las tres skills del revisor y `revisor/entorno.md`: leer ese fichero en lugar
  de relanzar los comandos, salvo uno concreto para ver un fallo con detalle
  (por eso siguen permitidos).
- **Corte si falla:** si la autocomprobación no pasa, el script no lanza al
  revisor y sale con un código nuevo. `construir-sesion` §5: el constructor la
  arregla y relanza, sin contar ronda.

**3 · Menos revisiones duplicadas.**
- Un punto de control que es la última tarea de una sesión que cierra fase no
  se revisa aparte: lo cubre la revisión de fase con su apartado de
  `controles.md`. En la V2 habría evitado T163 y T182.
- `construir-sesion` §3 y `revisar-fase`, y la marca en el `sesiones.md` de la
  versión.
- **Las verificaciones no se suprimen**, aunque los arreglos sean triviales: sin
  revisor, el constructor se daría el visto bueno a sí mismo. Se abaratan con la
  mejora 1.

**4 · Informes cortos.**
- `formato-informe.md`: una línea por comprobación de constitución que se
  cumple, con el detalle solo en las que no o en duda; la tabla de criterios,
  con nota solo si no se cumple o se cumple a medias. La cabecera y los
  hallazgos no cambian, porque los lee el script.

**5 · Leer menos** (añadida tras la V3).
- Las skills del revisor leen de `tasks.md` solo las tareas de su rango, y de
  `REVIEW.md` las comprobaciones comunes y la lista de su fase, no el fichero
  entero. En la V3, `tasks.md` pesaba 33 KB y `REVIEW.md` 23 KB, y cada
  revisión escribía en caché entre 36.000 y 147.000 tokens.

**Fuera de las etapas.** La persona coordinadora (o el agente que la ayuda)
no repite la autocomprobación ni la revisión: al cerrar una sesión lee el
veredicto, el registro y el historial, y solo vuelve a pasar las pruebas si
algo no cuadra (10.3). Esa coordinación puede ir con un modelo medio.

### 15.4 · Descartado por ahora

- **Revisor en un worktree** para que el constructor siga trabajando mientras
  tanto: los dos comparten la base local y hay pruebas que crean y borran bases.
  Haría falta una base aparte para el revisor.
- **Otra herramienta para el revisor** (otro CLI u otra suscripción): el script
  solo depende de la herramienta en el comando y en los permisos de solo
  lectura, así que es posible. Se valorará con los datos de 15.1, comparando la
  misma revisión con las dos.

### 15.5 · Medición de la V3

Datos de `specs/003-gastos-V3/revisiones-v3/consumo.jsonl`, del 2026-11-06 al
2026-11-09. Todo en la etapa 0: no se aplicó ninguna mejora. Solo mide al
revisor; el constructor se midió después, en 15.6.

| Tipo | Revisiones | Coste equivalente | Por revisión | Minutos por revisión | Turnos por revisión | Caché leída por revisión |
|---|---|---|---|---|---|---|
| Fase | 5 | 8,18 $ | 1,64 $ | 5,5 | 49 | 2,46 M |
| Control | 4 | 5,00 $ | 1,25 $ | 4,7 | 40 | 1,45 M |
| Verificación | 10 | 7,72 $ | 0,77 $ | 3,3 | 24 | 0,78 M |
| **Total** | **19** | **20,90 $** | | **79 min en toda la versión** | | |

**De qué depende el coste.**
- Correlación del coste con los turnos: **0,83**; con las líneas revisadas:
  **0,20**. Cuesta lo que el revisor da vueltas, no lo grande que es el cambio.
- Ajuste exacto sobre las 19 filas: la **caché escrita** es el **56 %** del
  coste, la caché leída el 25 % y la salida el 19 %. Hasta una verificación
  escribe unos 50.000 tokens de contexto.
- Las verificaciones son la mitad de las ejecuciones y el 37 % del coste.

**Calidad.**
- Ningún bloqueante en toda la versión.
- **Fallos reales encontrados:** el doble `ConfigModule` (T196), la suite de la
  API rota con la composición levantada (T201), la sonda del script que no
  comprobaba la imagen nueva (F16), «Cancelar» tras recargar (F17), ramas que
  quedaban en nivel 4 (T212), y una verificación (F17 r1) que vio que el primer
  arreglo no funcionaba. Los otros cuatro «corregir antes» fueron evidencias que
  faltaban en `tasks.md`.
- **Se le escaparon:** un cambio del constructor en `research.md` (F17), el uso
  de `git commit --amend`, y T221 dada por buena con peticiones a la API y la
  web de la composición sin reconstruir. Las tres tienen ya una regla, en
  `construir-sesion` o en `REVIEW.md`.

**Denegaciones.** 19 comandos en 10 de las 19 revisiones: la herramienta
PowerShell (que tumbó el lint y los typecheck de la fase 19), `git -C`,
`cd … &&`, variables como `${PIPESTATUS[0]}` y comandos de Docker no
permitidos. Corregido en la versión 0.10.0, sin esperar a medirlo, porque es un
fallo y no una optimización.

**Decisión.** Calendario revisado en 15.2 y etapa nueva, la 5, en 15.3. La
etapa 3 no habría evitado ninguna revisión en la V3 (ningún control era la
última tarea de una sesión que cierra fase) y la 4 ahorraría como mucho la
mitad del 19 % de salida: quedan fuera del calendario.

### 15.6 · El constructor en la V3

Medido el 2026-11-09 a partir de las trazas que Antigravity guarda de cada
conversación (`~/.gemini/antigravity/brain/<id>/.system_generated/logs/transcript_full.jsonl`:
hora, tokens y herramienta de cada paso), cruzadas con los commits. Son ocho
conversaciones: las siete sesiones y el arreglo de T195. Sin contar la espera
de la observación de T223, unas **8,5 horas** de trabajo.

| En qué se fue el tiempo | Min | % |
|---|---|---|
| Vueltas del modelo y herramientas rápidas | 220 | 43 % |
| `curl` colgado (sesión 2: 63 min; sesión 6: 41 min) | 104 | 20 % |
| Revisor, 19 ejecuciones | 81 | 16 % |
| Suites completas de pruebas, 83 ejecuciones | 74 | 15 % |
| Lint, typecheck, build y otros | 28 | 6 % |

**Por qué tantas vueltas** (2.225, de unos 4 s cada una):
- **Una herramienta por vuelta:** nunca lanzó dos a la vez.
- **Lecturas a trozos:** 756 lecturas, 667 de ellas de unas 50 líneas.
  `formulario.component.spec.ts` (unas 1.400 líneas) se leyó 47 veces y
  `tasks.md` 31.
- **Sondeos:** 376 vueltas, una de cada seis, solo para preguntar si las
  pruebas o el revisor habían terminado. La skill decía además que el revisor
  tardaba de diez a cuarenta minutos.
- **Suites completas en cada tarea:** en la sesión 1, la de la API 17 veces
  para 6 tareas. Un fichero de la API tarda unos 12 s y la suite casi un
  minuto. En la web, un fichero y la suite tardan casi lo mismo (unos 35 s, casi
  todo en preparar el entorno).
- **Contexto al techo:** todas las sesiones llegan a unos 255.000 tokens, y por
  encima de 200.000 cada vuelta tarda un 60 % más que por debajo de 50.000.
- Unas 28 ediciones fallidas por texto que no coincidía.

**No son el problema:** el arranque (de 1,5 a 6 minutos hasta la primera
edición) ni la implementación (de 3 a 15 minutos por commit).

**Aplicado en la versión 0.11.0**, en `construir-sesion`: `curl.exe` y corte
de los comandos que no terminan; esperar los avisos en vez de sondear, con la
duración real del revisor; leer los ficheros enteros o en tramos amplios; y
suites completas solo en la autocomprobación. **Queda para la V4:** sesiones
más cortas si el contexto sigue llegando al techo, y medir la V4 con las mismas
trazas para ver qué han ahorrado estas medidas.

---

### 15.7 · Medición de la V4

Sacada de `specs/004-gastos-V4/revisiones-v4/consumo.jsonl` el 2026-11-27. La
V4 entera estuvo en la etapa 2. Los costes son equivalentes: la cuenta es de
suscripción y no se factura por revisión.

| | V3 | V4 |
|---|---|---|
| Revisiones | 19 | 39 |
| Coste equivalente | 20,90 USD | 62,46 USD |
| Minutos del revisor | 79 | 118, más 70 de autocomprobación |
| Coste medio de una revisión de fase | 1,64 USD | 3,72 USD |
| Turnos medios de una revisión de fase | 49 | 95 |
| Caché leída | 26 M tokens | 110 M tokens |
| Denegaciones | 19 | 8 |

- **Por qué subió:** la V4 añadió la comprobación en navegador real, la
  auditoría de web-design-guidelines y diffs más grandes. La etapa 2 bajó las
  denegaciones, pero no compensó.
- **Lo que más pesó:** las 17 verificaciones de fase, el 31 % del coste. La
  fase 23 necesitó 7 rondas de verificación.
- **Hallazgos:** 63 en las revisiones de fase, frente a 15 en la V3.
- **El constructor no se ha medido en la V4.** En la V3 se sacó de las trazas
  de Antigravity (15.6).
- De aquí sale el calendario de la V5 (15.2).

### 15.8 · Medición de la V5

Sacada de `specs/005-gastos-V5/revisiones-v5/consumo.jsonl` el 2026-12-03. El
detalle por fase está en `versiones/V5/guia.md`. Los costes de Claude son
equivalentes; los de la reserva se pagan por uso.

| | V4 | V5 |
|---|---|---|
| Revisiones | 39 | 28 (21 de Claude y 7 de la reserva) |
| Coste | 62,46 USD | 27,18 USD (24,20 de Claude y 2,98 de la reserva) |
| Minutos del revisor | 118, más 70 de autocomprobación | 68, más 79 de autocomprobación |
| Coste medio de una revisión de fase | 3,72 USD | 2,67 USD (las 5 de Claude) |
| Turnos medios de una revisión de fase | 95 | 85 (las 5 de Claude) |
| Caché leída | 110 M tokens | 44 M tokens |
| Denegaciones | 8 | 12 |

- **Costó menos de la mitad, pero no todo es por las etapas 5 y 1.** Hubo menos
  revisiones y menos rondas, y la mitad de las fases eran de API. En las dos
  fases con más pantallas, la 31 y la 32, la revisión costó 3,80 y 3,82 USD:
  como en la V4.
- **Etapa 1 (Sonnet en las verificaciones):** 0,52 USD de media en 10
  verificaciones, frente a 0,55 en las 3 que hizo Opus en la V5. No abarata. No
  dejó pasar nada que se haya visto después, pero encadena comandos que los
  permisos deniegan.
- **La reserva cuesta menos y ve menos:** 0,43 USD de media por revisión. Aprobó
  T279 sin ver un fallo de concurrencia que Opus encontró al repetir el control.
- **Lo que se escapó al revisor salió al mirar la aplicación** con una cuenta con
  datos en todos los grupos: la leyenda ilegible en escritorio, la página más
  ancha en móvil y la etiqueta que no se cerraba con el teclado.

Para la versión siguiente:

1. Una cuenta de revisión con datos que llenen todas las pantallas.
2. Una conversación nueva del constructor por sesión: al mezclar la 1 y la 2
   arrastró `--forzar-reserva`.
3. Comprobar que la sesión de Claude Code está activa antes de cada sesión.
4. Si se repite un control, apartar antes sus informes: el registro de menores
   identifica cada hallazgo por tarea y número.

## Anexo A · Prompts manuales de reserva

Para cuando no se puedan usar las skills: por ejemplo, otra herramienta o una
skill que no aparece. Remiten a los mismos documentos que las skills.

**Constructor, una sesión:**

```
Lee AGENTS.md entero, specs/constitution.md, flujo-desarrollo/flujo.config.json,
.agents/skills/construir-sesion/SKILL.md y la sesión <N> del sesiones.md de la
carpeta version.detalle. Sigue esas instrucciones al pie de la letra para la
sesión <N>.
```

**Constructor, corregir un informe:**

```
Lee AGENTS.md y .agents/skills/corregir-informe/SKILL.md, y aplícalo al informe
<ruta>.
```

**Revisor, a mano en Claude Code:**

```
Lee REVIEW.md y .claude/skills/revisar-fase/SKILL.md, y revisa la fase <N>.
Eres de solo lectura. Entrega el informe con el formato de
flujo-desarrollo/revisor/formato-informe.md y guárdalo como revision-F<N>.md en
la carpeta version.informes de flujo-desarrollo/flujo.config.json: es la única
escritura que se te permite.
```

Para un punto de control o una verificación, igual con `revisar-control` o
`verificar-arreglos`.
