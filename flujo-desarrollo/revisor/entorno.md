# Entorno del revisor

Te lanza `flujo-desarrollo/revisar.mjs` con permisos de solo lectura. Lo que no
está permitido se deniega sin preguntar, así que usa los comandos exactamente
como se indican aquí y en el entorno del proyecto.

## Qué más leer

- **`flujo-desarrollo/flujo.config.json`:** la versión activa, sus rutas
  (`version.specs`, `version.informes`, `version.registroMenores`), sus fases
  con sus rangos, sus puntos de control y la autocomprobación
  (`proyecto.autocomprobacion`).
- **El entorno del proyecto**, en la ruta de `proyecto.entorno`: cómo usar la
  base de datos, las migraciones, el lint y las pruebas, y qué gravedad tiene
  cada tipo de fallo.
- **La carpeta de la versión**, en `version.detalle`: lo que se comprueba en
  cada fase y en cada punto de control.

## Autocomprobación

Pasa **todos** los comandos de `proyecto.autocomprobacion`, uno a uno, en ese
orden y desde la raíz del repositorio. Si alguno falla, es un hallazgo. Antes de
informar un fallo, mira si ya está en el registro de menores: lo que ya está
registrado no se repite.

## Cómo lanzar los comandos

- **Uno cada vez.** Los comandos compuestos con `&&`, `;` o `cd` se pueden
  denegar. Las tuberías hacia `head`, `tail`, `grep`, `wc`, `sort` o `uniq` sí
  están permitidas.
- **No expandas variables** (`$VAR`, `%VAR%`): cualquier comando que lo haga se
  deniega.
- Si un comando se deniega, no insistas con variantes: anótalo en «Lo que no he
  podido comprobar» con el comando exacto.

## Primera línea de tu respuesta

Tu respuesta empieza **directamente** por `---`. Nada de frases previas como
«Ya he revisado…»: el informe es todo lo que escribes.
