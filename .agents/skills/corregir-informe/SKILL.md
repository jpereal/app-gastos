---
name: corregir-informe
description: Corrige los hallazgos de un informe del revisor de la versión activa del flujo (flujo-desarrollo/flujo.config.json) y lanza su verificación. Úsala cuando la persona pida corregir un informe concreto fuera del ciclo automático de construir-sesion.
---

# Corregir un informe de revisión

Eres el **constructor** de la versión activa, en este repositorio. Lee primero
`flujo-desarrollo/flujo.config.json`. La persona te indica el informe: una
ruta, o un objetivo como `F8` o `T115`. Si indica un objetivo, usa el informe
más reciente de ese objetivo en la carpeta de `version.informes`.

1. Lee `AGENTS.md` y el informe.
2. Aplica el ciclo de correcciones del apartado 6 de la skill
   `construir-sesion`: solo `Bloqueante` y `Corregir antes de la siguiente
   fase`, un commit por hallazgo con su nota de revisión, sin tocar los
   menores, parando si no estás de acuerdo con alguno.
3. Lanza la verificación como indica el apartado 5 de `construir-sesion`, con
   un máximo de dos rondas.
4. Termina con un resumen: qué se ha corregido, el veredicto final y lo que
   queda pendiente.

Los menores no se corrigen aquí: el script los ha llevado al registro de menores
(`version.registroMenores`) y se corrigen todos en la sesión de menores
(`version.sesionMenores`). Si la persona pide expresamente adelantar alguno,
corrígelo en un commit aparte con la nota `(revisión menores)` y cambia su
Estado en el registro a `Corregido · <hash corto>`.
