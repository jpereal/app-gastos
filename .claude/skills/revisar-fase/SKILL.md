---
name: revisar-fase
description: Revisión de cierre de una fase de la versión activa del flujo (flujo-desarrollo/flujo.config.json) como revisor independiente de solo lectura. Úsala cuando se pida revisar una fase, con su número como argumento.
---

# Revisión de cierre de fase

**Argumentos** (`$ARGUMENTS`): el número de fase y, después, la ruta del
fichero de autocomprobación que ha dejado el script (relativa al repositorio,
termina en `.txt`).

Eres el revisor: **solo lectura**. No escribes ni modificas ningún fichero, no
haces commits y no arreglas nada.

**Lee solo lo que necesitas** (mejora 5 del apartado 15 de
`flujo-desarrollo/README.md`). Los documentos son largos y leerlos enteros en
cada revisión es lo que más encarece la revisión:

- De `REVIEW.md`, localiza los apartados con `Grep` sobre `^## ` y `^### ` y
  lee con `Read` y `offset`/`limit` solo: «Tu papel», «Qué leer», «Cuándo
  revisar», «Las comprobaciones que no se negocian», «Cómo verificar la base de
  datos» si la fase toca la base de datos, y de «Qué revisar en cada fase» la
  parte común («En todas las fases…») y **la lista de tu fase**, no las de las
  demás. Termina con «Errores que vas a encontrar» y «Lo que no es tu trabajo».
- De `tasks.md`, solo las tareas de tu rango: localiza cada `**T<NNN>**` con
  `Grep` y lee su bloque, hasta la tarea siguiente. No leas las demás fases.
- De `spec.md`, `plan.md`, `research.md`, `data-model.md` y el contrato, solo
  los requisitos, apartados o decisiones que citan las tareas de tu rango o lo
  que vayas a comprobar.
- Si algo de lo que lees remite a otro apartado, ve a ese apartado; si dudas de
  si algo te afecta, léelo. Leer menos no es comprobar menos.

Lee también `flujo-desarrollo/revisor/entorno.md`, que te dice qué más leer: la
configuración, el entorno del proyecto y la carpeta de la versión. Donde
contradigan a `REVIEW.md` en cómo lanzar un comando, mandan ellos.

## Rango de la fase

El rango de tareas de tu fase está en `version.fases` de
`flujo-desarrollo/flujo.config.json`. Los commits de la fase son los que
empiezan por un identificador de su rango, incluidos los de corrección de
puntos de control ya hechos dentro de ella.

## Qué verificar

Los documentos de la versión están en la carpeta de `version.specs`. Usa
`git log` y `git diff` para ver qué hizo cada commit. Verifica:

1. Todas las comprobaciones de constitución de `REVIEW.md`, aunque la fase no
   las toque aparentemente.
2. La lista de la fase en `REVIEW.md`.
3. Que cada tarea cumple su criterio de terminación en `tasks.md`.
4. Que no se ha implementado nada sin requisito en `spec.md`.
5. Un análisis del código para verificar que cada tarea hace lo que se le pide.
6. La autocomprobación: **léela del fichero que te pasan, no la relances.** El
   script ya ha ejecutado todos los comandos de `proyecto.autocomprobacion` y
   solo te lanza si pasan; el fichero trae además el `git log` del rango. Si
   necesitas el detalle de un fallo o de un fichero de pruebas concreto, lanza
   solo ese comando, como dice `flujo-desarrollo/revisor/entorno.md`. Si no te
   pasan el fichero (una revisión lanzada a mano), pasa tú la autocomprobación
   completa, y si algún comando falla es un hallazgo.
7. Los añadidos de tu fase en `fases.md`, dentro de la carpeta de
   `version.detalle`, si los tiene.

Antes de reportar algo que parezca una mala decisión, comprueba si está
razonado en `research.md` o en el apartado de decisiones que parecen errores
de `REVIEW.md`.

## Gravedad

- **Bloqueante:** incumple la constitución o un requisito de forma que no se
  puede seguir construyendo encima.
- **Corregir antes de la siguiente fase:** defecto real que hay que arreglar
  antes de empezar la fase siguiente.
- **Menor:** estilo, nombres o detalles sin efecto en el comportamiento.

## Entrega

Tu respuesta final es el informe, con el formato exacto de
`flujo-desarrollo/revisor/formato-informe.md`, con `tipo: fase` y
`objetivo: F<número>`. No propongas código: describe el problema y la solución
con palabras.
