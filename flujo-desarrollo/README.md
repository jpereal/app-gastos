# Flujo de desarrollo con agentes

**Versión:** 0.7.0
**Fecha:** 2026-11-01
**Estado:** en prueba durante las primeras fases de la V2. **Sin versionar en
git** hasta confirmar que funciona (ver apartado 13).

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
| **Constructor** | Google Antigravity, en su entorno agéntico (no el IDE) | — |
| **Revisor** | Claude Code CLI, lanzado sin interfaz (`claude -p`) | `C:\Users\Usuario\.local\bin\claude.exe` |
| Skills del constructor | Instrucciones guardadas de Antigravity | `.agents/skills/` |
| Skills del revisor | Instrucciones guardadas de Claude Code | `.claude/skills/` |
| **Script del revisor** | Lanza al revisor, guarda el informe y devuelve el veredicto | `flujo-desarrollo/revisar.mjs` |
| Informes | Lo que devuelve cada revisión | `specs/002-gastos-V2/revisiones-v2/` |
| Reglas del proyecto | Lo que lee cada agente antes de trabajar | `AGENTS.md` (constructor), `REVIEW.md` (revisor) |
| Plan de trabajo | Tareas, requisitos y criterios de terminación | `specs/002-gastos-V2/tasks.md`, `spec.md`, etc. |
| Anexos de apoyo | Guía visual no vinculante para la persona responsable | `specs/002-gastos-V2/anexos_apoyo_desarrollo/` |

Las rutas son relativas a la raíz del repositorio,
`C:\Proyects\Proyectos personales\app-gastos`.

---

## 3 · Mapa de ficheros

```
app-gastos/
├── AGENTS.md                         Reglas del constructor (versionado)
├── REVIEW.md                         Reglas del revisor (versionado)
├── .agents/skills/                   Antigravity · ignorado por git
│   ├── construir-sesion/
│   │   ├── SKILL.md                  El ciclo completo de una sesión
│   │   └── references/sesiones.md    Las 12 sesiones de la V2
│   └── corregir-informe/
│       └── SKILL.md                  Corregir un informe fuera del ciclo
├── .claude/skills/                   Claude Code · ignorado por git
│   ├── revisar-fase/SKILL.md         Revisión de cierre de fase
│   ├── revisar-control/SKILL.md      Revisión de punto de control
│   ├── verificar-arreglos/SKILL.md   Verificación de correcciones
│   └── explain-flow/                 Ajena al flujo: explicación de flujos del código
├── flujo-desarrollo/                 Ignorado por git
│   ├── README.md                     Este documento
│   ├── revisar.mjs                   Script que lanza al revisor
│   └── revisor/                      Común a las tres skills del revisor
│       ├── entorno.md                Cómo lanzar comandos con sus permisos
│       └── formato-informe.md        Formato de todos los informes
└── specs/002-gastos-V2/
    ├── anexos_apoyo_desarrollo/      Apoyo visual, no vinculante · ignorado por git · borrable al cerrar la V2
    │   ├── PROMPTS-V2-constructor.md Qué se hace en cada sesión
    │   └── PROMPTS-V2-revisor.md     Qué revisiones hay y qué mira cada una
    └── revisiones-v2/                Informes · ignorado por git
        └── menores-V2.md             Registro de hallazgos menores, para la sesión 12
```

Las cuatro carpetas del flujo están en el `.gitignore` (commit `9ea5a1d`). Los
anexos de apoyo también, con el patrón `specs/*/anexos_apoyo_desarrollo/`, que
cubre las carpetas de todas las versiones.

---

## 4 · Cómo funciona el ciclo

```mermaid
sequenceDiagram
    actor P as Persona
    participant C as Constructor (Antigravity)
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
    C->>C: Autocomprobación (lint, pruebas, lista de REVIEW.md)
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
2. Los **Menores** no se tocan. El script los ha anotado en el registro
   `menores-V2.md`.
3. Lanza `verificacion <objetivo>`. El revisor mira solo los commits de
   corrección.
4. Como máximo **dos rondas** de verificación. Si tras la segunda sigue habiendo
   pendientes, el constructor para y avisa.

**Los menores, al final.** Durante toda la versión se acumulan en el registro.
Cuando la sesión 11 queda aprobada, la **sesión 12** los recorre todos:

1. Corrige cada uno en un commit con `(revisión menores)`, o lo marca como
   «No aplica» si otra corrección ya lo resolvió.
2. Lanza `verificacion menores`, con el mismo tope de dos rondas.
3. En esa verificación, un menor sin resolver también impide aprobar.

**Quién descansa y cuándo.** Mientras el revisor trabaja, el constructor espera
en la terminal sin tocar el repositorio. El revisor no está en marcha entre
revisiones: el script lo arranca en limpio cada vez y se cierra al entregar.

---

## 5 · Skills del constructor (Antigravity)

Viven en `.agents/skills/`, a nivel de espacio de trabajo. Se invocan
escribiendo `/<nombre>` en el chat del agente.

### `construir-sesion`

**Se lanza con** `/construir-sesion` y el número de sesión: de 1 a 11 para las
tareas y 12 para los menores. Si no se indica el número, el agente lo pregunta.

**Qué hace**, por apartados de su `SKILL.md`:

| Apartado | Contenido |
|---|---|
| §1 Antes de empezar | Lee `AGENTS.md`, la constitución, su sesión en `references/sesiones.md` y los documentos que indique. Mira `git log` para seguir desde la primera tarea sin hacer. Resume lo que va a hacer y empieza sin esperar |
| §2 Cada tarea | Dice qué va a hacer, lee los requisitos, implementa solo eso, comprueba el criterio ✓, hace el commit y explica en pocas líneas qué ha hecho |
| §3 Punto de control | Al cerrar una tarea de control, lanza `control T<NNN>` y aplica el ciclo de correcciones antes de seguir |
| §4 Al terminar el rango | Autocomprobación con lint, pruebas y la lista de la fase de `REVIEW.md`. Si la sesión cierra fase, lanza `fase <N>` |
| §5 Lanzar al revisor | El comando, los tipos de revisión y cómo leer el resultado |
| §6 Ciclo de correcciones | Lo descrito en el apartado 4 de este documento |
| §7 Al terminar | Resumen: tareas, revisiones, menores nuevos en el registro y lo que no ha podido comprobar |
| §8 Sesión 12 | Recorre el registro de menores: corrige o marca «No aplica» cada fila, se autocomprueba y lanza `verificacion menores` |
| Cuándo parar | Las paradas obligatorias (apartado 9) |

**`references/sesiones.md`** contiene la tabla de las doce sesiones, con su
rango, su fase, sus puntos de control y si cierran fase. Para cada sesión indica
también qué documentos leer y qué es crítico. Es lo que en la V1 era el prompt
específico de cada sesión.

### `corregir-informe`

**Se lanza con** `/corregir-informe` y una ruta de informe, o un objetivo como
`F8` o `T115`, en cuyo caso usa el informe más reciente de ese objetivo.

Aplica el §6 de `construir-sesion` sobre ese informe y lanza la verificación.
Sirve para corregir fuera del ciclo automático: por ejemplo, después de una
revisión lanzada a mano o tras resolver una discrepancia. No corrige los
menores, que van a la sesión 12, salvo que la persona pida adelantar alguno; en
ese caso actualiza también su Estado en el registro.

---

## 6 · Skills del revisor (Claude Code)

Viven en `.claude/skills/`. El script las invoca sin interfaz
(`claude -p "/revisar-fase 8"`), pero también se pueden lanzar a mano desde
Claude Code.

Las tres comparten estas reglas: leer `REVIEW.md`, ser de **solo lectura**, no
proponer código y entregar el informe en el formato de `formato-informe.md`.

### `revisar-fase`

**Argumento:** el número de fase, de 8 a 14.

Contiene la tabla de rangos de cada fase y las seis comprobaciones de toda
revisión:

1. las ocho comprobaciones de constitución de `REVIEW.md`;
2. la lista de la fase;
3. los criterios de terminación;
4. que no haya nada sin requisito;
5. un análisis del código;
6. lint y pruebas.

Añade comprobaciones extra para las fases 8, 9, 10, 11 y 14 (la base de datos
con `psql`, la aritmética de importes, la prueba de paginación, el bloqueo de
categorías y la prueba de aislamiento) y define las tres gravedades.

### `revisar-control`

**Argumento:** una de las siete tareas de control: T115, T126, T146, T154, T161,
T163 o T182.

Revisa los commits de esa tarea, su criterio de terminación y las comprobaciones
de constitución, y además lo específico de cada una, en un apartado por tarea.

### `verificar-arreglos`

**Argumentos:** el objetivo (`F8`… `F14`, `T<NNN>` o `menores`) y la ruta del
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

- **`entorno.md`**: cómo lanzar comandos con los permisos del revisor (apartado
  7).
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
```

`registrar` no lanza al revisor: solo lleva al registro los menores de un
informe ya guardado. Sirve para un informe hecho a mano o para reconstruir el
registro.

**Qué hace:**

1. Valida los argumentos.
2. Lanza Claude Code sin interfaz, con contexto limpio y sin guardar la sesión,
   ejecutando la skill que corresponde.
3. Del `.env` solo toma `DATABASE_URL_UNPOOLED`, y se la pasa también
   descompuesta en `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD` y `PGDATABASE`. Así
   el revisor consulta la base con `psql -c "…"` sin expandir ninguna variable,
   porque Claude Code deniega en este modo todo comando que lo haga.
4. Fija `SWC_NATIVE_BINDING_CACHE` en `~/.swc-cache` (apartado 13), sin la que
   las pruebas de la API no arrancan en esta máquina.
5. Espera a que termine. Descarta lo que el revisor haya escrito antes de la
   primera línea `---` y comprueba que la cabecera es válida.
6. Guarda el informe.
7. Lleva sus hallazgos menores al registro `menores-V2.md`, salvo en la
   verificación de menores. La clave de cada uno es objetivo más número de
   hallazgo (`F8·H-03`), así que un menor que se repite en una verificación no
   se anota dos veces.
8. Escribe una línea final fija.

**Cómo lanzar comandos en ese entorno.** Lo explica al revisor
`flujo-desarrollo/revisor/entorno.md`, que leen las tres skills: `psql` sin
cadena de conexión, los comandos de Prisma permitidos, un comando cada vez y
ninguna frase antes del `---`. Donde contradiga a `REVIEW.md` en cómo lanzar un
comando, manda `entorno.md`.

**Nombres de los informes:**

| Revisión | Fichero |
|---|---|
| Fase | `revision-F8.md` |
| Control | `control-T115.md` |
| Verificación | `verificacion-F8-r1.md`, `-r2.md`… (la ronda se numera sola) |
| Verificación de menores | `verificacion-menores-r1.md`, `-r2.md`… |
| Respuesta inválida | El mismo nombre con `.invalido.md`, con la salida de error al final |
| Registro de menores | `menores-V2.md`, una fila por menor: `M-01`, clave, fecha, tarea, dónde, hallazgo, informe y estado |

En el registro, el constructor solo cambia la columna Estado: de `Pendiente` a
`Corregido · <commit>` o `No aplica · <motivo>`.

**Salida.** La última línea es siempre:

```
VEREDICTO=CORREGIR BLOQUEANTES=1 ANTES=0 MENORES=2 INFORME=<ruta>
```

Su código de salida es **0** si está aprobado, **2** si hay que corregir y **1**
si ha habido un error: argumentos, CLI no encontrado, sesión de Claude caducada
o respuesta sin cabecera válida. En `verificacion menores`, el script exige
además que `menores` sea cero para dar `APROBADO`.

**Modelo del revisor.** Fijado en el script, no el que tenga la cuenta por
defecto (que era Sonnet 5.5): **Opus 5.5 con esfuerzo medio** (`--model
claude-opus-5-5 --effort medium`), en todas las revisiones. Decidido el
2026-11-01. Tras las primeras fases se valorará un reparto mixto: Opus en
puntos de control y cierres de fase, y Sonnet en las verificaciones, que solo
miran unos commits concretos. Se cambia en las constantes `MODELO` y `ESFUERZO`
del script.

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

- **Permitido:** `Read`, `Grep`, `Glob`; de git, `log`, `show`, `diff`, `status`,
  `ls-files`, `ls-tree`, `blame`, `branch`, `rev-parse` y `check-ignore`;
  `pnpm lint`, las pruebas y el typecheck de `api` y `web`; de Prisma, `validate`,
  `migrate status` y `migrate diff`; `psql`; `docker compose ps`; y
  `ls`, `head`, `tail`, `wc`, `sort`, `uniq` y `grep`.
- **Prohibido expresamente:** `Edit`, `Write` y `NotebookEdit`.

El revisor **no escribe ningún fichero**: su respuesta final es el informe, y es
el script quien lo guarda. Las listas están en `HERRAMIENTAS_PERMITIDAS` y
`HERRAMIENTAS_PROHIBIDAS`, al principio del script.

---

## 8 · Gravedades y qué se hace con cada una

| Gravedad | Qué significa | Qué se hace | ¿Nueva pasada? |
|---|---|---|---|
| **Bloqueante** | Incumple la constitución o un requisito, y no se puede construir encima | Se corrige antes de seguir | Sí, verificación |
| **Corregir antes de la siguiente fase** | Defecto real | Se corrige dentro del ciclo | Sí, verificación |
| **Menor** | Estilo, nombres o detalles sin efecto | Va al registro `menores-V2.md` y se corrige en la sesión 12, al final de la versión | Sí, una sola: `verificacion menores` |

Si un menor no puede esperar al final, la persona puede pedir adelantarlo con
`/corregir-informe`.

---

## 9 · Paradas: dónde interviene la persona

El constructor trabaja solo **salvo** en estos casos, en los que para y pregunta:

| Parada | Por qué |
|---|---|
| Antes del `prisma migrate reset` de T110 | Borra la base local; exige un sí expreso (`AGENTS.md`) |
| Cualquier otro reset que proponga Prisma | Nunca se ejecuta; se explica la derivación |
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
- **Antigravity** con el proyecto abierto como espacio de trabajo. Al escribir
  `/` deben aparecer `construir-sesion` y `corregir-informe`.
- **Docker** con la base local en marcha: `docker compose up -d`.
- **La variable `SWC_NATIVE_BINDING_CACHE`** en tu usuario de Windows, apuntando
  a `C:\Users\Usuario\.swc-cache` (apartado 13). Sin ella, `pnpm --filter api
  test` no arranca ni para ti ni para el constructor. El script ya se la pone al
  revisor.

### 10.2 · Arrancar una sesión

En Antigravity, `/construir-sesion <N>`, una sesión cada vez y con contexto
limpio, en este orden:

| Sesión | Tareas | Fase | Puntos de control | Cierra fase |
|---|---|---|---|---|
| 1 | T110–T122 | 8 | T115 | No |
| 2 | T123–T132 | 8 | T126 | Sí |
| 3 | T133–T138 | 9 | — | No |
| 4 | T139–T144 | 9 | — | Sí |
| 5 | T145–T151 | 10 | T146 | Sí |
| 6 | T152–T157 | 11 | T154 | No |
| 7 | T158–T163 | 11 | T161, T163 | Sí |
| 8 | T164–T169 | 12 | — | No |
| 9 | T170–T174 | 12 | — | Sí |
| 10 | T175–T181 | 13 | — | Sí |
| 11 | T182–T191 | 14 | T182 | Sí |
| 12 | Registro de menores | — | — | Cierra la V2 |

Una revisión puede tardar de diez a cuarenta minutos, y una sesión con punto de
control y cierre de fase puede encadenar varias. Es normal.

### 10.3 · Al terminar cada sesión, comprueba tú

Lee el resumen del constructor y los menores pendientes. Además:

- **Sesión 1:**
  - que la rama `dev` de Neon sigue intacta y el `.env` apunta a la base local;
  - que `prisma studio` muestra `f_movimiento`, `d_icono` con 34 filas y
    `d_categoria` con 222, y que ya no existe `d_sexo`;
  - que insertar un gasto con una categoría de ingreso falla;
  - que `git diff` de las doce migraciones de la V1 sale vacío.
- **Sesión 2:**
  - que puedes registrarte, entrar, dar de alta un gasto, verlo, abrirlo,
    editarlo y borrarlo como en la V1;
  - que la dirección del detalle lleva un UUID;
  - que el registro y el perfil ya no piden el sexo.
- **Sesión 4:**
  - que puedes registrar un ingreso y el balance cambia;
  - que, con más gastos que ingresos, el balance sale con `−` y sin rojo;
  - que una cuenta nueva ve «Sin movimientos», y una con movimientos antiguos
    pero ninguno este mes, no.
- **Sesión 5:**
  - que la lista carga sola al bajar, sin botón;
  - que un día repartido en dos bloques sale en una sola tarjeta.
- **Sesión 9:**
  - que puedes crear una categoría con subcategorías en un solo formulario y
    usarla;
  - que eliminar una con movimientos ofrece pasarlos a otra o desactivarla;
  - que una desactivada sigue saliendo en sus movimientos.

### 10.4 · Situaciones

| Situación | Qué hacer |
|---|---|
| La sesión se interrumpe | Relanza `/construir-sesion <N>`: mira `git log` y sigue desde la primera tarea sin hacer |
| El constructor pregunta algo no especificado | Decide tú, actualiza `spec.md` **antes** y dile que continúe |
| El constructor discrepa de un hallazgo | Lee el informe y decide. Si el revisor tiene razón, `/corregir-informe`; si no, díselo al constructor para que siga |
| El revisor reporta algo ya decidido en `research.md` | Es un falso positivo. Díselo al constructor para que no lo corrija |
| El revisor devuelve `ERROR` | Mira el `.invalido.md`. Si dice que no hay sesión, vuelve a iniciar sesión en el CLI |
| Se agotan las dos rondas | Lee el último informe de verificación y decide: corregir tú, aclarar el requisito o aceptar el hallazgo como deuda |
| El agente se pierde (inventa funcionalidad, mezcla idiomas, deja restos de «gasto», deja de comprobar criterios) | «Párate. Vuelve a leer `AGENTS.md` y `CONVENTIONS.md` antes de seguir». Si persiste, cierra la sesión y relánzala |
| Quieres repetir una revisión a mano | En Claude Code, dentro del repositorio: `/revisar-fase 8`, `/revisar-control T115` o `/verificar-arreglos F8 <informe>` |

### 10.5 · Lo que no delegues

1. **El reset de T110**: que va contra la base local, una sola vez y después de
   tu sí.
2. **Que `.env` no está en ningún commit**: `git log --all --full-history -- .env`
   debe salir vacío.
3. **Los criterios de terminación de las siete tareas de control.**
4. **Que las pruebas pasan de verdad**: `pnpm --filter api test` y
   `pnpm --filter web test`, ejecutadas por ti.
5. **Las pantallas a 360 px y 1280 px**, sobre todo las nuevas.
6. **El registro de menores**: échale un vistazo al cerrar cada fase, por si
   alguno no es tan menor y conviene adelantarlo. Al final, que la sesión 12
   lo deja sin ninguna fila «Pendiente».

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

| | Antigravity | Claude Code |
|---|---|---|
| Carpeta del proyecto | `.agents/skills/<nombre>/` | `.claude/skills/<nombre>/` |
| Argumentos | No documentados: el agente los lee del mensaje tras `/<nombre>` | `$ARGUMENTS` en el cuerpo |
| Invocación | `/<nombre>` en el chat | `/<nombre> <argumentos>`, también con `claude -p` |

**Reglas al modificar:**

- **Cambia la skill, no un prompt aparte.** La skill es la fuente de verdad de
  las instrucciones.
- **Si el cambio afecta a lo que describe este documento** (pasos, paradas,
  nombres, formato), actualízalo aquí y súbele la versión en el apartado 14.
- **Si cambias el formato del informe**, cambia a la vez `formato-informe.md` y
  las funciones `leerCabecera` y `hallazgosMenores` del script. Si no, el
  constructor dejará de entender los veredictos o los menores dejarán de llegar
  al registro.
- **Si cambias los tipos de revisión o los puntos de control**, cambia a la vez
  las listas `FASES` y `CONTROLES` del script, la skill del revisor
  correspondiente y `references/sesiones.md`.
- Después de cambiar una skill de Antigravity, comprueba que sigue apareciendo
  con `/`. Las de Claude se pueden probar a mano antes de dejarlas al script.

### 11.2 · Ampliar o recortar los permisos del revisor

Edita `HERRAMIENTAS_PERMITIDAS` en `revisar.mjs`. Usa el formato de reglas de
Claude Code: `Bash(<prefijo>:*)` para un comando y sus argumentos. Añade solo
comandos que lean. Si en un informe aparece «comando denegado» en lo que no se
ha podido comprobar, es la señal de que falta alguno.

### 11.3 · Probar un cambio sin gastar una revisión real

El ensayo en seco del 2026-11-01 sirve de modelo:
`node flujo-desarrollo/revisar.mjs control T115` antes de que T115 exista. El
revisor debe responder `CORREGIR` con un bloqueante («la tarea no existe»), y el
script debe guardar el informe con la cabecera válida. Borra después el informe
de prueba.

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
3. **Adaptar las skills y el script**, con la tabla de abajo.
4. **Hacer el ensayo en seco** del apartado 11.3.
5. Al cerrar la versión, los anexos se pueden borrar.

Lo genérico se queda; lo que hay que adaptar en el paso 3 es:

| Qué | Dónde |
|---|---|
| Carpeta de informes (`revisiones-v2`) | `INFORMES` en `revisar.mjs`, `formato-informe.md`, `corregir-informe` y `construir-sesion` §5 |
| Registro de menores (`menores-V2.md`) | `REGISTRO_MENORES` y el título de `CABECERA_REGISTRO` en `revisar.mjs`, `construir-sesion` §5 y §8, `corregir-informe` y `sesiones.md` |
| Sesión final de menores (la 12) | `construir-sesion` §8 y la tabla de `sesiones.md`, con el número que toque |
| Fases y puntos de control | `FASES` y `CONTROLES` en `revisar.mjs`, `revisar-fase`, `revisar-control` y `sesiones.md` |
| Rangos de cada fase | Tabla de `revisar-fase` |
| Sesiones, documentos y notas críticas | `references/sesiones.md` entero |
| Comprobaciones específicas de cada control | `revisar-control`, un apartado por tarea |
| Añadidos por fase | `revisar-fase` |
| Paradas propias de la versión (como el reset de T110) | «Cuándo parar» de `construir-sesion` |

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

1. Copia `flujo-desarrollo/revisar.mjs` y las cinco skills.
2. Genera los anexos de apoyo, como en el paso 2 del 12.1.
3. Adapta lo de la tabla del 12.1.
4. Revisa la lista de comandos permitidos del revisor: lint, pruebas y acceso a
   la base cambian de un proyecto a otro.
5. Haz el ensayo en seco del 11.3.

**Lo que hoy cuesta más al exportarlo.** Las fases, los rangos, los puntos de
control y las rutas están escritos dentro del script y de las skills, así que
hay que cambiarlos en varios sitios a la vez. Mejora pendiente: sacarlos a un
fichero de configuración que lean el script y las skills. **Se hará al cerrar
la V2 y antes de empezar la V3**, si el flujo ha funcionado. Está registrado en
`specs/003-gastos-V3/pendientes-futuras-versiones.md` §2.

---

## 13 · Limitaciones y riesgos conocidos

| Riesgo | Situación |
|---|---|
| **Sin copia de seguridad** | Las cuatro carpetas del flujo y los anexos de apoyo están ignorados por git hasta probarlo. Si se pierde el disco o el repositorio, se pierden. Decidido el 2026-11-01: se versionarán tras un par de fases |
| Antigravity es reciente y cambia | Los *workflows* dejaron de funcionar el 2026-10-19 y se sustituyeron por skills. La documentación y la comunidad dan rutas distintas para las globales, por eso se usan las del espacio de trabajo |
| Aprobaciones de comandos en Antigravity | Hay informes de que la lista de comandos permitidos no siempre se respeta. En la prueba del 2026-11-01 el comando del revisor se ejecutó sin problemas |
| Esperas largas | Una revisión puede tardar decenas de minutos. Probado con una corta; las largas se verán en la sesión 1 |
| Caché de SWC rechazada | Desde el 2026-11-01, SWC (el compilador de las pruebas de la API) se niega a usar su caché por defecto, `C:\Users\Usuario\AppData\Local\swc`, porque `AppData\Local` concede control total a un identificador de entorno aislado (`S-1-15-3-…`). Tampoco acepta una carpeta dentro de `C:\Proyects`, donde «Usuarios autentificados» puede modificar. Sí acepta `C:\Users\Usuario\.swc-cache`. No se ha tocado ningún permiso de Windows; se resuelve con `SWC_NATIVE_BINDING_CACHE` |
| Denegaciones silenciosas | En modo `dontAsk`, Claude Code deniega cualquier comando que expanda variables y puede denegar los compuestos. El revisor lo sabe por `entorno.md`. Si un informe dice que no pudo comprobar algo por un comando denegado, se amplía la lista o se ajusta `entorno.md` |
| `psql` puede escribir | Los permisos no distinguen lectura de escritura dentro de `psql`. El revisor tiene la orden de envolver todo en `BEGIN … ROLLBACK`, y la base es local |
| Coste | Cada revisión es una ejecución completa de Claude Code con Opus 5.5, que consume bastante más límite de uso que Sonnet. El tope de dos rondas acota el máximo por revisión. Si el consumo pesa, el paso siguiente es el reparto mixto (apartado 7) |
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

---

## Anexo A · Prompts manuales de reserva

Para cuando no se puedan usar las skills: por ejemplo, otra herramienta o una
skill que no aparece. Remiten a los mismos documentos que las skills.

**Constructor, una sesión:**

```
Lee AGENTS.md entero, specs/constitution.md y, en
.agents/skills/construir-sesion/, el SKILL.md y la sesión <N> de
references/sesiones.md. Sigue esas instrucciones al pie de la letra para la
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
flujo-desarrollo/revisor/formato-informe.md y guárdalo en
specs/002-gastos-V2/revisiones-v2/revision-F<N>.md: es la única escritura que
se te permite.
```

Para un punto de control o una verificación, igual con `revisar-control` o
`verificar-arreglos`.
