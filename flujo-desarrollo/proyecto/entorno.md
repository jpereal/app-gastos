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
la web. **Una versión puede sustituirlos** con `version.autocomprobacion`: la V4,
que no toca el backend, cambia las pruebas de la API por la comprobación de que
`apps/api/` y `packages/shared/` no han cambiado desde el inicio de la versión,
y añade el script de tokens heredados.

**Pasa siempre los dos typecheck.** Vitest no comprueba tipos al ejecutar, así
que un error de tipos pasa lint y pruebas. El de la API incluye `test/` y los
`*.spec.ts`. Un error de tipos en código de `src/` que no sea prueba impide
compilar la API: es **Bloqueante**. En un fichero de prueba es **Menor**.

Las pruebas de la web no deben depender de que la API esté arrancada: un
rechazo no manejado por una petición real hace fallar el comando aunque pasen
todas las pruebas, y es un hallazgo.

## Navegador y capturas (desde la V4)

Las comprobaciones en navegador real (360, 1024 y 1280 px, teclado,
movimiento reducido) se hacen con **playwright-cli**, instalado de forma global
y permitido al revisor. Usa **siempre el Chrome del equipo** (`--browser=chrome`).

**La aplicación tiene que estar en marcha en modo desarrollo** antes de lanzar
la revisión: la base de `docker-compose.yml`, `pnpm --filter api start:dev` y
`pnpm --filter web start`, en `http://localhost:4200`. **No la composición
completa**: su base no publica el puerto y la autocomprobación no pasaría. La
deja levantada el constructor; el revisor no puede arrancarla.

**Sesión de revisión.** El constructor deja guardada una sesión iniciada con una
cuenta de revisión que tiene algunos movimientos, en
`.playwright-cli/estado-revisor.json` (ignorado por Git: lleva la sesión). Las
credenciales no se escriben en ningún fichero del repositorio.

**Cómo lo usa el revisor**, un comando cada vez:

```
playwright-cli open http://localhost:4200 --browser=chrome
playwright-cli state-load .playwright-cli/estado-revisor.json
playwright-cli goto http://localhost:4200/movimientos
playwright-cli resize 360 800
playwright-cli screenshot --filename=<carpeta de version.informes>/captura-<objetivo>-<pantalla>-360.png
playwright-cli press Tab
playwright-cli set-reduced-motion reduce
playwright-cli snapshot
playwright-cli close
```

- Las capturas van a la carpeta de `version.informes`, que Git ignora, con el
  objetivo, la pantalla y el ancho en el nombre. Léelas con la herramienta Read.
- `snapshot` da la estructura de la página sin imagen: úsalo para comprobar
  textos, roles y foco, y la captura solo para lo visual.
- **No guardes ni borres datos:** puedes abrir ventanas, escribir y cancelar,
  pero no pulses Guardar, Eliminar ni Crear.
- Cierra siempre el navegador al terminar (`playwright-cli close`).
- Si la aplicación no responde o no está el fichero de sesión, no es un
  hallazgo: anótalo en «Lo que no he podido comprobar».
