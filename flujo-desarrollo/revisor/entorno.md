# Entorno del revisor

Te lanza `flujo-desarrollo/revisar.mjs` con permisos de solo lectura. Lo que no
está permitido se deniega sin preguntar, así que usa los comandos exactamente
así:

## Base de datos local

- **No uses `psql "$DATABASE_URL_UNPOOLED"`**, aunque lo diga `REVIEW.md`:
  cualquier comando que expanda una variable se deniega.
- El entorno ya trae la conexión en `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD`
  y `PGDATABASE`. Basta con `psql -c "…"`, sin cadena de conexión:

  ```
  psql -c "SELECT tipo_movimiento, nivel, count(*) FROM d_categoria GROUP BY 1, 2;"
  psql -c "BEGIN; INSERT INTO … ; ROLLBACK;"
  ```

- Todo lo que escriba va dentro de `BEGIN … ROLLBACK`, en el mismo `-c`.

## Prisma, lint y pruebas

Permitidos, siempre desde la raíz del repositorio:

- `pnpm --filter api exec prisma validate`
- `pnpm --filter api exec prisma migrate status`
- `pnpm --filter api exec prisma migrate diff …`
- `pnpm lint`
- `pnpm --filter api test` y `pnpm --filter web test`
- `pnpm --filter api typecheck` y `pnpm --filter web typecheck`

**Pasa siempre los dos typecheck.** Vitest no comprueba tipos al ejecutar, así
que un error de tipos pasa lint y pruebas. El de la API incluye `test/` y los
`*.spec.ts`. Un error de tipos en código de `src/` que no sea prueba impide
compilar la API: es **Bloqueante**. En un fichero de prueba es **Menor**. Antes
de informar uno, mira si ya está en `menores-V2.md`: los de M-05, M-13 y M-25 a
M-27 ya están registrados y no se repiten.

`prisma generate`, `migrate dev`, `migrate reset` y cualquier otro que escriba no
están permitidos.

**Fallos esperables a mitad de la fase 8.** Las migraciones de la V2 ya están
aplicadas y el código de la V1 todavía no se ha adaptado. Hasta que lo hagan
T124 (alta sin sexo) y T125–T127 (movimientos), fallan las pruebas que registran
usuarios o usan gastos: `aislamiento`, `importes`, `cascada` y `sesion`, con
`500` o `401` en el alta. No son hallazgos de la tarea que revisas, salvo que su
criterio de terminación diga lo contrario. Sí lo es cualquier otro fallo, y
también que alguna de estas siga fallando en el cierre de la fase 8.

## Cómo lanzar los comandos

- **Uno cada vez.** Los comandos compuestos con `&&`, `;` o `cd` se pueden
  denegar. Las tuberías hacia `head`, `tail`, `grep`, `wc`, `sort` o `uniq` sí
  están permitidas.
- Si un comando se deniega, no insistas con variantes: anótalo en «Lo que no he
  podido comprobar» con el comando exacto.

## Primera línea de tu respuesta

Tu respuesta empieza **directamente** por `---`. Nada de frases previas como
«Ya he revisado…»: el informe es todo lo que escribes.
