---
name: explain-flow
description: Explica en profundidad un flujo funcional del proyecto, fichero a fichero y función a función, primero en lenguaje sencillo y después con el detalle técnico, combinando las specs, el código actual y el historial de commits por task. Úsala cuando el usuario pida entender, repasar o profundizar en cómo funciona un flujo o módulo.
---

# Explain Flow

Objetivo: que el usuario comprenda de verdad el código de un flujo. Cada
explicación tiene dos capas: primero una versión sencilla que entendería
alguien sin perfil técnico, y después el detalle técnico.

## Entradas
- Nombre del flujo (si no lo da el usuario, lista los flujos documentados en
  las specs y pídele que elija uno).

## Preparación
1. Lee la spec del flujo y las tasks asociadas. Anota requisitos, criterios
   de aceptación y decisiones de diseño.
2. Localiza los commits de cada task con `git log --oneline --grep="<id-task>"`.
   Distingue el commit original de las correcciones posteriores, que indican
   la task que corrigen.
3. Si el flujo tiene muchas tasks, guarda el resultado en
   `docs/flows/<nombre>-commits.md` para no repetir la búsqueda.

## Reglas de fuente de verdad
- El código se lee SIEMPRE en su estado actual (HEAD), nunca en el commit
  original.
- El historial se usa solo para explicar el porqué de una decisión o la
  evolución de una pieza.
- Si una task fue corregida después, menciónalo: qué cambió, qué commit lo
  corrigió y cómo se ve en el código actual.
- No afirmes nada que no hayas leído. Cita fichero, función y, cuando
  aplique, commit o task.
- Si el código difiere de la spec, señálalo como desviación.

## Reglas de estilo (muy importante)
- Escribe cada explicación sencilla como si se la contaras a alguien que no
  programa: frases cortas, sin jerga.
- Si debes usar un término técnico (API, token, middleware, payload...),
  explícalo en la misma frase con palabras simples o con una analogía
  cotidiana.
- Usa el patrón "recibe de dónde → qué hace → devuelve a quién", con
  nombres reales del proyecto.
- Incluye un ejemplo concreto con datos de muestra cuando ayude (por
  ejemplo: "si el usuario envía el email X, la función devuelve Y").
- La capa técnica va siempre después de la sencilla y no la sustituye.

## Estructura de la explicación
1. **Resumen del flujo en lenguaje sencillo**: qué consigue el usuario o el
   sistema con este flujo, en 3-5 frases, más un ejemplo de principio a fin.
   Después, el diagrama de secuencia (mermaid o lista numerada) con los
   ficheros en orden de ejecución.
2. **Recorrido fichero a fichero**, en orden de ejecución. Para cada fichero:
   - **En sencillo**: objetivo principal del fichero en una o dos frases y
     qué rol juega en el flujo ("es como el recepcionista que...").
   - **Funciones del fichero**: para cada función, en sencillo:
     - Quién la llama y qué recibe (y de dónde viene).
     - Qué hace, paso a paso, en lenguaje llano.
     - Qué devuelve y quién lo consume después.
   - **Detalle técnico**: responsabilidad, firma y tipos, contratos
     (entradas, salidas, errores), dependencias y casos límite.
   - **Por qué está aquí**: requisito de la spec o task que lo origina y por
     qué la lógica vive en este fichero y no en otro.
   - **Historial**: correcciones posteriores relevantes, si las hay.
3. **Decisiones y trade-offs**: alternativas razonables y por qué se eligió
   esta, según specs o historial. Si no consta, dilo. Explícalo en sencillo.
4. **Desviaciones y deuda**: diferencias con la spec, código poco claro,
   riesgos, tests que faltan.
5. **Comprobación de comprensión**: 3-5 preguntas, con al menos una que
   pueda responderse sin conocimientos técnicos.

## Salida
- Responde en español, tono claro y cercano.
- Guarda la explicación en `docs/flows/<nombre-del-flujo>.md`.
- Para flujos largos, explica por tramos y pregunta antes de continuar.
- Al terminar, propón el siguiente flujo lógico a explicar.