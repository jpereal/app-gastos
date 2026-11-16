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

**Ya está hecha.** El script pasa todos los comandos de
`proyecto.autocomprobacion` antes de lanzarte y solo te lanza si pasan. Te da
la ruta del resultado como último argumento del encargo: un fichero `.txt` en
la carpeta de informes con, para cada comando, su código de salida, su
duración y las últimas líneas de su salida, y el `git log` del rango revisado.

- **Léelo; no relances las suites ni el lint enteros.** Es lo que más turnos
  costaba en cada revisión.
- Si necesitas ver algo con detalle (un fichero de pruebas, un `typecheck`
  concreto), lanza **solo ese** comando, en la forma de «Cómo lanzar los
  comandos».
- Si una revisión te llega sin ese fichero (lanzada a mano), pasa tú los
  comandos uno a uno, en orden y desde la raíz. Si alguno falla, es un hallazgo.
- Antes de informar un fallo, mira si ya está en el registro de menores: lo que
  ya está registrado no se repite.

## Cómo lanzar los comandos

Los permisos comparan el **principio** del comando con una lista. Todo lo que no
empiece exactamente por un comando permitido se deniega, y cada denegación es un
turno perdido. En la V3 se denegaron 19 comandos en 10 de 19 revisiones, casi
todos por las formas de esta lista:

- **Solo la herramienta Bash.** No tienes PowerShell.
- **Ya estás en la raíz del repositorio.** Nunca empieces por `cd`, ni uses
  `git -C <ruta>`: escribe `git log …`, no `git -C "C:/…" log …`.
- **Uno cada vez.** Nada de `&&`, `;` ni `||` para encadenar comandos.
- **Tuberías, solo hacia `head`, `tail`, `grep`, `wc`, `sort` o `uniq`**, y sin
  `2>&1` delante de la tubería si no hace falta.
- **No expandas variables** (`$VAR`, `%VAR%`, `${PIPESTATUS[0]}`): cualquier
  comando que lo haga se deniega. El código de salida ya te lo da la
  herramienta.
- **Para un solo fichero de pruebas**, el comando de pruebas de la
  autocomprobación seguido de la ruta: `pnpm --filter api test test/env.spec.ts`.
  No uses `vitest`, `npx` ni `exec` directamente.
- **Docker, solo para mirar el estado:** `docker ps` y los `docker compose … ps`
  de la lista. No puedes levantar la composición ni hacer peticiones HTTP
  (`curl`): lo que dependa de ella va a «Lo que no he podido comprobar» y lo
  comprueba la persona.
- **El navegador, solo con `playwright-cli`**, si está en `proyecto.comandosRevisor`
  y como diga el entorno del proyecto. Un subcomando por llamada, sin variables
  en las rutas.
- Si un comando se deniega, no insistas con variantes: anótalo en «Lo que no he
  podido comprobar» con el comando exacto.

## Primera línea de tu respuesta

Tu respuesta empieza **directamente** por `---`. Nada de frases previas como
«Ya he revisado…»: el informe es todo lo que escribes.
