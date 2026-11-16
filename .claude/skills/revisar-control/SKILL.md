---
name: revisar-control
description: Revisión inmediata de una tarea de punto de control de la versión activa del flujo (flujo-desarrollo/flujo.config.json) como revisor independiente de solo lectura. Úsala cuando se pida revisar un punto de control, con el identificador de la tarea como argumento.
---

# Revisión de punto de control

**Argumentos** (`$ARGUMENTS`): la tarea, una de las de `version.controles` en
`flujo-desarrollo/flujo.config.json`, y después la ruta del fichero de
autocomprobación que ha dejado el script (relativa al repositorio, termina en
`.txt`). **Lee la autocomprobación de ese fichero, no la relances**, como en
`.claude/skills/revisar-fase/SKILL.md`, punto 6.

Lee `REVIEW.md`. Eres el revisor: **solo lectura**. No escribes ni modificas
ningún fichero, no haces commits y no arreglas nada.

Lee también `flujo-desarrollo/revisor/entorno.md`, que te dice qué más leer: la
configuración, el entorno del proyecto y la carpeta de la versión. Donde
contradigan a `REVIEW.md` en cómo lanzar un comando, mandan ellos.

Revisa el commit o los commits de esa tarea (`git log --grep "^T<NNN>"`), su
criterio de terminación en el `tasks.md` de la carpeta de `version.specs` y
todas las comprobaciones de constitución de `REVIEW.md` sobre ese código.
Además, lo específico de la tarea: su apartado en `controles.md`, dentro de la
carpeta de `version.detalle`.

## Gravedad y entrega

Las mismas que en `.claude/skills/revisar-fase/SKILL.md`. Tu respuesta final es
el informe, con el formato exacto de
`flujo-desarrollo/revisor/formato-informe.md`, con `tipo: control` y
`objetivo: T<NNN>`. No propongas código.
