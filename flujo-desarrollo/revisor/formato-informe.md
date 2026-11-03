# Formato del informe de revisión

El informe es **tu respuesta final, completa, y nada más**. No escribas ningún
fichero: el script que te ha lanzado guarda tu respuesta en la carpeta de
informes de la versión (`version.informes`). No añadas saludos, avisos ni
texto antes de la cabecera, porque el script la lee de forma automática.

## Cabecera obligatoria

La respuesta empieza exactamente así, en la primera línea:

```
---
tipo: fase | control | verificacion
objetivo: F<número> | T<NNN> | menores (lo que se ha revisado)
rango: T<NNN>-T<NNN> (los commits revisados)
veredicto: APROBADO | CORREGIR
bloqueantes: 0
antes_siguiente_fase: 0
menores: 0
---
```

- `veredicto` es `APROBADO` si `bloqueantes` y `antes_siguiente_fase` suman
  cero, y `CORREGIR` en cualquier otro caso. Los menores no cambian el veredicto.
- Los tres contadores son números enteros, sin texto.
- En una verificación, los contadores cuentan **lo que sigue pendiente**: los
  hallazgos sin corregir o corregidos a medias, más cualquier problema nuevo que
  hayan introducido las correcciones.
- En la **verificación de menores** (`objetivo: menores`), `menores` cuenta los
  del registro que siguen sin corregir o con un «No aplica» injustificado, y en
  ese caso el veredicto es `CORREGIR` aunque no haya nada más grave.

## Cuerpo

```
# Revisión <objetivo> · <rango>

## Resumen
Dos o tres frases: qué se ha revisado y en qué estado queda.

## Hallazgos
### H-01 · Bloqueante · <título breve>
- **Tarea:** T<NNN>
- **Dónde:** `ruta/fichero.ts:42`
- **Qué falla:** una frase.
- **Por qué importa:** el requisito, principio o convención que incumple.
- **Propuesta de solución:** descrita con palabras, sin código.

(De más grave a menos. Si no hay hallazgos, escribe «Sin hallazgos».)

**El título de cada hallazgo sigue este patrón exacto**, porque el script lo lee
para llevar los menores a su registro:

`### H-<número de dos cifras> · <gravedad> · <título breve>`

La gravedad es, literalmente, una de estas tres: `Bloqueante`,
`Corregir antes de la siguiente fase` o `Menor`. Las líneas `- **Tarea:**` y
`- **Dónde:**` van siempre, con esas mismas palabras.

## Comprobaciones de la constitución
Una línea por cada una de las ocho de REVIEW.md: cumple, o el hallazgo que la
incumple.

## Criterios de terminación
| Tarea | ¿Se cumple? | Nota |
Una fila por tarea del rango.

## Lo que no he podido comprobar
Lo que no has verificado y por qué. Si todo se ha comprobado, dilo.
```

En una **verificación**, añade antes de «Hallazgos» un apartado
`## Estado de los hallazgos anteriores` con una fila por hallazgo del informe
previo: corregido, corregido a medias o sin corregir, y el commit que lo trata.

## Numeración de los hallazgos

`H-01`, `H-02`… dentro de cada informe. En una verificación, conserva el número
del informe anterior para los hallazgos que vienen de él y numera los nuevos a
continuación.
