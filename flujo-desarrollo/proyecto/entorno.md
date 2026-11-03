# Entorno del proyecto · App de control de gastos

Lo leen el revisor, junto a `flujo-desarrollo/revisor/entorno.md`, y el
constructor en su autocomprobación. Vale para todas las versiones del proyecto.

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

## Prisma

Permitidos, siempre desde la raíz del repositorio:

- `pnpm --filter api exec prisma validate`
- `pnpm --filter api exec prisma migrate status`
- `pnpm --filter api exec prisma migrate diff …`

`prisma generate`, `migrate dev`, `migrate reset` y cualquier otro que escriba no
están permitidos.

## Lint, typecheck y pruebas

Son los de `proyecto.autocomprobacion` en `flujo-desarrollo/flujo.config.json`:
`pnpm lint`, los typecheck de la API y de la web, y las pruebas de la API y de
la web.

**Pasa siempre los dos typecheck.** Vitest no comprueba tipos al ejecutar, así
que un error de tipos pasa lint y pruebas. El de la API incluye `test/` y los
`*.spec.ts`. Un error de tipos en código de `src/` que no sea prueba impide
compilar la API: es **Bloqueante**. En un fichero de prueba es **Menor**.

Las pruebas de la web no deben depender de que la API esté arrancada: un
rechazo no manejado por una petición real hace fallar el comando aunque pasen
todas las pruebas, y es un hallazgo.
