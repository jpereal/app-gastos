# Guía de la persona responsable · V5

Lo que el apartado 10 de `flujo-desarrollo/README.md` deja a cada versión.

## Antes de empezar la V5

Al cerrar la V4 quedaron tres asuntos aplazados que conviene decidir antes de la
sesión 1:

- **El merge de `develop` a `main`**, que lleva unos 200 commits por delante.
- **El revisor de respaldo** antes de la V5 (anotado en el inventario de
  pendientes).
- **El análisis de coste y tiempo** de la V4.

## Orden de las sesiones

`/construir-sesion <N>`, una sesión cada vez y con contexto limpio, en este
orden. El detalle de cada una está en `sesiones.md`.

| Sesión | Tareas | Fase | Puntos de control | Cierra fase |
|---|---|---|---|---|
| 1 | T270–T274 | 27 | T274 | Sí |
| 2 | T275–T280 | 28 | T279 | Sí |
| 3 | T281–T285 | 29 | T282 | Sí |
| 4 | T286–T292 | 30 | T287 | Sí |
| 5 | T293–T297 | 31 | — | Sí |
| 6 | T298–T303 | 32 | — | Sí |
| 7 | T304–T311 | 33 | — | Sí · **te para en T307** |
| 8 | Registro de menores (en bloques si es largo: `/construir-sesion 8, bloque <N>`) | — | — | Cierra la V5 |

Las sesiones son de 5 a 8 tareas, como en la V4, por si el contexto del
constructor llega al techo (README §15.6).

## Medición del consumo del revisor

La V4 se quedó en la **etapa 2** (autocomprobación en el script, flujo 0.12.0).
Las etapas 5 (leer menos) y 1 (modelo por tipo) no llegaron a aplicarse
(README §15.2). La V5 **empieza en la etapa 2**. Al empezar cada fase,
comprueba qué mejora toca y si está aplicada; si no lo está, la fase sigue en la
etapa anterior y se anota aquí.

| Fase | Etapa prevista | Estado | Fecha | Nota |
|---|---|---|---|---|
| 27 | 2 · Autocomprobación en el script | Aplicada (flujo 0.12.0) | — | La autocomprobación de la V5 vuelve a pasar las pruebas de la API: tardará más que en la V4 |
| 28 | 5 · Leer menos | Pendiente de decidir | — | La que quedó sin aplicar en la V4 |
| 29 | 1 · Modelo por tipo | Pendiente de decidir | — | Va sola: es la única que puede empeorar la calidad |
| 30 a 33 | La que quede tras valorar las anteriores | Pendiente | — | — |

## Herramientas

- **web-design-guidelines:** el revisor descarga las reglas en cada cierre de
  las fases 30 a 32 y en T308, con el permiso de WebFetch sobre
  `raw.githubusercontent.com` (`dominiosRevisor`).
- **playwright-cli:** instalado desde la V4 y permitido al revisor. Cómo lo usa:
  «Navegador y capturas» en `flujo-desarrollo/proyecto/entorno.md`.
- **Script de tokens heredados:** sigue en la autocomprobación, aunque los
  heredados ya no existen: vigila que no vuelvan.

## Antes de cada revisión

Como en la V4, antes de cada revisión (cierre de fase o punto de control) tiene
que estar en marcha la aplicación **en modo desarrollo**:

1. La base de desarrollo: `docker compose up -d`. **No la composición
   completa**, que no publica la base y hace fallar la autocomprobación.
2. La API: `pnpm --filter api start:dev`. Desde la fase 29 ejecuta el proceso
   programado al arrancar; en desarrollo no molesta.
3. La web: `pnpm --filter web start`, en `http://localhost:4200`.
4. La sesión de revisión guardada en `.playwright-cli/estado-revisor.json`. Si
   caducó (7 días sin uso), la rehace el constructor.

El script lo comprueba (`version.aplicacion`) y sale con `VEREDICTO=APLICACION`
si falta algo. **La autocomprobación de la V5 pasa las pruebas de la API**, que
la V4 no pasaba, porque la V5 la toca.

La composición completa queda para T309.

## Al terminar cada sesión, comprueba tú

Además de lo común del README (10.3):

- **Sesión 1:**
  - que tus movimientos y categorías de prueba siguen ahí tras las migraciones;
  - que `prisma migrate status` las da todas por aplicadas;
  - que `apps/api/package.json` tiene `@nestjs/schedule` sin `^`.
- **Sesión 2:**
  - con una petición a mano, que no puedes crear el recurrente 51;
  - que un recurrente de otra cuenta responde `404`.
- **Sesión 3:**
  - que la API arranca y registra la ejecución del proceso;
  - que la suite de la API pasa.
- **Sesión 4:**
  - que `ng build` no avisa del presupuesto;
  - que `apps/web/package.json` tiene `echarts` y `ngx-echarts` sin `^`.
- **Sesión 5:**
  - «Análisis» con sus dos gráficos y tres temporalidades, en móvil y en
    escritorio;
  - que el ranking y el minigráfico reflejan tus movimientos;
  - el teclado en los gráficos.
- **Sesión 6:**
  - crear, editar, pausar, reanudar y eliminar un recurrente;
  - un alta con «Repetir» y su icono en la lista;
  - eliminar una categoría propia que use un recurrente.
- **Sesión 7:**
  - **la paleta de grupos en T307**, que decides tú;
  - que la composición completa genera el recurrente del día al reiniciar la
    API;
  - que el inventario ha pasado a la carpeta de la V6 y dice lo que tiene que
    decir.

## Lo que no delegues, propio de la V5

- **Que las migraciones no han borrado nada** y que no hubo reset.
- **Las dependencias:** solo las de `plan.md` §1, con versión exacta.
- **Que tu `.env` solo gana, si acaso, `PROCESO_PROGRAMADO_ACTIVO`.**
- **Los criterios de terminación de las cuatro tareas de control.**
- **Que el proceso genera lo que debe:** un recurrente con inicio hoy genera
  su movimiento, y uno borrado a mano no vuelve.
- **La paleta de grupos (T307).**
- **La aplicación a 360, 1024 y 1280 px**, con teclado, sobre todo
  «Análisis», «Mis recurrentes» y «Repetir».
