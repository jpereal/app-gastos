# Fases de la V3 · Añadidos de la revisión

Lo lee la skill `revisar-fase` además de su lista común. Los rangos de tareas
de cada fase están en `version.fases` de `flujo-desarrollo/flujo.config.json`.

**En todas las fases de la V3:** comprueba que no hay migraciones nuevas
(`git diff` de `apps/api/prisma/` desde el inicio de la V3 vacío), que no
cambia el contrato y que no se ha añadido ninguna dependencia. Los documentos
de la V3 son de cambios: antes de reportar algo como «sin requisito», búscalo
también en `specs/002-gastos-V2/spec.md`.

## Fase 15

Ejecuta `pnpm --filter api test` al menos tres veces seguidas y di si alguna
falla. Compara el número de pruebas con el anotado en T192: no puede haber
bajado. Busca `process.env` en `apps/api/src` y di si aparece fuera de
`config/` y `main.ts`.

## Fase 16

Busca en `apps/web` cualquier dirección absoluta de la API que haya
sobrevivido. Comprueba que el `.env` de desarrollo, `.env.example` y
`docker-compose.yml` no han cambiado, y que `TRUST_PROXY=1` solo aparece en la
composición completa. Verifica con `git log --follow` que la plantilla de nginx
conserva el historial y que T199 es un commit de solo renombrado.

## Fase 17

Comprueba que la ruta de edición carga el movimiento con la misma llamada que
el detalle, y que un movimiento ajeno o inexistente da el mismo resultado en las
dos rutas. Comprueba que el botón de volver arriba no llama al store ni lanza
peticiones.

## Fase 18

Busca cualquier renombrado de `nivel1`/`nivel2`/`nivel3`, `codCategoria` o
tipos de `packages/shared` hacia «grupo»: la nomenclatura es solo de interfaz
(RN-023). Compara los textos visibles con las tablas de `DESIGN.md` §13.1, §13.6
y §13.7 y di cuáles no coinciden. Comprueba que el estado de plegado no se
guarda en ningún servicio ni en el almacenamiento del navegador.

## Fase 19

Comprueba que T223 (observación de CE-001) la ha hecho una persona, con la
plantilla rellena, y que no se ha sustituido por una medición automatizada.
Verifica que `plan.md` §8 se apoya en evidencias reales y que el inventario de
pendientes solo ha retirado lo que la V3 ha cerrado.
