---
name: verificar-arreglos
description: Verificación de que el constructor ha corregido los hallazgos de un informe de revisión de la V2, o los del registro de menores, como revisor independiente de solo lectura. Úsala con el objetivo revisado (F8 a F14, T115, T126, T146, T154, T161, T163, T182 o «menores») y la ruta del informe anterior o del registro.
---

# Verificación de arreglos

**Argumentos:** el objetivo (`F8`… `F14`, `T<NNN>` o `menores`) y la ruta del
informe anterior o, si el objetivo es `menores`, del registro de menores
(`$ARGUMENTS`).

Lee `REVIEW.md`. Eres el revisor: **solo lectura**. No escribes ni modificas
ningún fichero, no haces commits y no arreglas nada.

Lee también `flujo-desarrollo/revisor/entorno.md`: dice cómo usar `psql`,
Prisma y las pruebas con tus permisos. Donde contradiga a `REVIEW.md` en cómo
lanzar un comando, manda `entorno.md`.

## Verificación de un informe (F8… F14 o T<NNN>)

1. Lee el informe anterior. Si te dan una carpeta en lugar de un fichero, usa
   el más reciente de ese objetivo.
2. Localiza los commits de corrección: los que llevan «(revisión F<N>)» o
   «(revisión T<NNN>)» en el mensaje y son posteriores al informe.
3. Para cada hallazgo **bloqueante** o **corregir antes de la siguiente fase**
   del informe anterior, di si queda corregido, corregido a medias o sin
   corregir, y con qué commit. Los menores no se corrigen en este ciclo: no los
   cuentes como pendientes ni los vuelvas a listar, salvo que una corrección los
   haya empeorado.
4. Comprueba que las correcciones no han roto nada: `pnpm lint`,
   `pnpm --filter api test` y `pnpm --filter web test`, y las ocho
   comprobaciones de constitución de `REVIEW.md` sobre el código cambiado.
5. Comprueba que cada corrección es un commit propio con el identificador de
   la tarea afectada, como pide `AGENTS.md`.

No revises de nuevo lo que no se ha tocado: esta pasada es solo sobre los
arreglos.

## Verificación del registro de menores (menores)

Se hace al final de la versión, cuando el constructor ha recorrido el registro
`menores-V2.md`.

1. Lee el registro. Cada fila tiene en Estado «Corregido · <commit>»,
   «No aplica · <motivo>» o «Pendiente».
2. Para cada fila **Corregido**, comprueba que el commit existe, lleva la nota
   «(revisión menores)» y el identificador de la tarea afectada, y que corrige
   de verdad lo descrito. Si hace falta el detalle, está en el informe de la
   columna Informe.
3. Para cada fila **No aplica**, comprueba que el motivo es cierto: por
   ejemplo, que otra corrección ya lo resolvió.
4. Cada fila **Pendiente**, o con una corrección insuficiente o un «No aplica»
   falso, es un hallazgo de gravedad Menor en tu informe, con su `M-NN` en el
   título.
5. Comprueba que las correcciones no han roto nada: `pnpm lint`,
   `pnpm --filter api test`, `pnpm --filter web test` y las ocho comprobaciones
   de constitución de `REVIEW.md` sobre el código cambiado. Lo que se haya roto
   lleva la gravedad que le corresponda.

## Entrega

Tu respuesta final es el informe, con el formato exacto de
`flujo-desarrollo/revisor/formato-informe.md`, con `tipo: verificacion` y el
mismo `objetivo` que el informe anterior (o `menores`). Los contadores cuentan
lo que sigue pendiente. No propongas código.
