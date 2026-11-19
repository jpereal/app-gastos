# Guía de la persona responsable · V4

Lo que el apartado 10 de `flujo-desarrollo/README.md` deja a cada versión.

## Orden de las sesiones

`/construir-sesion <N>`, una sesión cada vez y con contexto limpio, en este
orden. El detalle de cada una está en `sesiones.md`.

| Sesión | Tareas | Fase | Puntos de control | Cierra fase |
|---|---|---|---|---|
| 1 | T226–T233 | 20 | T226 | Sí |
| 2 | T234–T241 | 21 | T239 | Sí |
| 3 | T242–T245 | 22 | T243 | Sí |
| 4 | T246–T253 | 23 | T249 | Sí |
| 5 | T254–T258 | 24 | — | Sí |
| 6 | T259–T262 | 25 | — | Sí |
| 7 | T263–T269 | 26 | — | Sí |
| 8 | Registro de menores, en tres bloques (`/construir-sesion 8, bloque <N>`) | — | — | Cierra la V4 |

Las sesiones son de 4 a 8 tareas, más cortas que en la V3, por si el contexto
del constructor vuelve a llegar al techo (README §15.6).

## Medición del consumo del revisor

Calendario de la V4 (README §15.2). Al empezar cada fase, comprueba que la
mejora de su etapa está aplicada en el script y las skills; **si no lo está, la
fase sigue en la etapa anterior** y se anota aquí.

| Fase | Etapa prevista | Estado | Fecha | Nota |
|---|---|---|---|---|
| 20 | 2 · Autocomprobación en el script | **Aplicada** (flujo 0.12.0) | 2026-11-16 | Aplicada antes de la sesión 1. Mirar en `consumo.jsonl` turnos, tiempo y cortes |
| 21 | 5 · Leer menos | **No aplicada**: la fase 21 siguió en la etapa 2 | 2026-11-18 | Se valora con las fases 20 y 21 antes de la 22 |
| 22 | 1 · Modelo por tipo (Sonnet en verificaciones de control y de fase) | Pendiente | — | Va sola: es la única que puede empeorar la calidad |
| 23 a 26 | La que quede tras valorar las anteriores | Pendiente | — | — |

## Herramientas de diseño

- **web-design-guidelines:** el revisor descarga las reglas en cada cierre de
  las fases 21 a 25 y en T266. No hay nada que instalar, pero necesita
  permiso de WebFetch sobre `raw.githubusercontent.com` (`dominiosRevisor`
  en la configuración), que le faltó en la fase 21.
- **playwright-cli:** **instalado** el 2026-11-16 (`pnpm add -g
  @playwright/cli@0.1.24`), con su skill en `.claude/skills/playwright-cli/`
  (ignorada por Git) y permitido al revisor. Usa el Chrome del equipo. Cómo lo
  usa el revisor: «Navegador y capturas» en `flujo-desarrollo/proyecto/entorno.md`.
- **Script de tokens heredados:** desde el 2026-11-18 forma parte de la
  autocomprobación (`node scripts/comprobar-tokens.mjs`), así que el revisor
  recibe el total ya calculado y puede lanzarlo él mismo, también con
  `--estricto` en T261. En la revisión de la fase 20 se le denegó.

## Antes de cada revisión

Desde la V4 el revisor comprueba en navegador real, así que **antes de cada
revisión** (cierre de fase o punto de control) tiene que estar en marcha la
aplicación **en modo desarrollo**:

1. La base de desarrollo: `docker compose up -d`. **No la composición
   completa**, que no publica la base y hace fallar la autocomprobación.
2. La API: `pnpm --filter api start:dev`.
3. La web: `pnpm --filter web start`, en `http://localhost:4200`.
4. La sesión de revisión guardada en `.playwright-cli/estado-revisor.json`: una
   cuenta de revisión con algunos movimientos, con la sesión iniciada en
   playwright-cli y guardada con `playwright-cli state-save`. Lo prepara el
   constructor la primera vez; si caduca (7 días sin uso), se rehace.

Desde el 2026-11-18 **el script lo comprueba** (`version.aplicacion`): si la
web o la API no responden, o falta la sesión guardada, no lanza al revisor y
sale con `VEREDICTO=APLICACION`. En la sesión 3 el control T243 se revisó sin
navegador por no estar la aplicación en marcha.

La autocomprobación de la V4 (`version.autocomprobacion`) no pasa las pruebas
de la API: comprueba con `git diff` que `apps/api/` y `packages/shared/` no han
cambiado desde `fe6c45e`. Si la cuenta llega a su límite de uso, el script sale
con `VEREDICTO=LIMITE` y la hora a la que se reanuda.

La composición completa queda solo para T262 y T267.

## Al terminar cada sesión, comprueba tú

Además de lo común del README (10.3):

- **Sesión 1:**
  - que la aplicación se ve exactamente igual tras T226;
  - que la pestaña dice «Punto Claro», con el favicon nuevo;
  - que no hay peticiones a Google Fonts;
  - que `apps/web/package.json` tiene las versiones exactas, sin `^`.
- **Sesión 2:**
  - que manejas el desplegable y el calendario solo con el teclado;
  - que el calendario empieza en lunes y no deja elegir días futuros;
  - **cuando T239 quede aprobada en su punto de control, borra la rama de la
    prueba de D-39 y D-40**, que ya no aporta nada:
    `git branch -D spike/controles`. Hasta entonces el constructor puede
    consultar su código como referencia, por ejemplo con
    `git show spike/controles:apps/web/src/app/spike/spike-controles.component.ts`.
- **Sesión 3:**
  - que `/movimientos/nuevo`, `/perfil` y `/categorias/nueva` abiertos
    directamente muestran la pantalla principal con la ventana;
  - que con algo escrito, Atrás pregunta y «Seguir editando» no pierde nada;
  - que al cerrar sin guardar la lista sigue donde la dejaste.
- **Sesión 4:**
  - la pantalla principal a 360, 1024 y 1280 px;
  - en móvil, Movimientos y Análisis; en escritorio, los dos a la vez y la
    lista que se desplaza por dentro.
- **Sesión 5:**
  - un alta, una edición con cambio de tipo y un alta de categoría con hijas;
  - Mi perfil en móvil y en escritorio.
- **Sesión 6:**
  - que `tailwind.config.js` ya no existe y todo se ve igual;
  - la composición completa con `--build`.
- **Sesión 7:**
  - que la auditoría no ha dejado nada sin decidir;
  - que el inventario de pendientes dice lo que tiene que decir.

## Lo que no delegues, propio de la V4

- **Que no se toca el backend:** `git diff` de `apps/api/`, `packages/shared/`
  y las migraciones vacío al cerrar cada fase.
- **Las dependencias:** solo las de `plan.md` §1, con versión exacta.
- **Que tu `.env` no cambia** en ningún momento de la V4.
- **Los criterios de terminación de las cuatro tareas de control.**
- **La aplicación a 360, 1024 y 1280 px**, con teclado, sobre todo las
  ventanas, el botón Atrás y la confirmación de descartar.
- **La búsqueda de marcas del logotipo**, antes de cualquier publicación (no es
  de la V4, pero que no se olvide).
