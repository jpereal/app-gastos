# Guía de la persona responsable · V5

Lo que el apartado 10 de `flujo-desarrollo/README.md` deja a cada versión.

## Antes de empezar la V5

Los tres asuntos que quedaron aplazados al cerrar la V4, resueltos el
2026-11-27:

- **Merge de `develop` a `main`:** hecho por la responsable; las dos ramas y
  sus remotas quedaron en el mismo commit.
- **Revisor de respaldo:** si Claude llega a su límite, el script lanza
  opencode con `google/gemini-4-argon` (flujo 0.14.0, README §7). Su informe
  vale igual y queda anotado, con su coste.
- **Coste y tiempo de la V4:** medidos en README §15.7. De ahí sale el
  calendario de medición de abajo.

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

## Si se agota el uso

**Se agota Claude (el revisor):** no tienes que hacer nada. El script lanza la
reserva con opencode y `google/gemini-4-argon`, y el constructor sigue con su
informe. Solo sale `VEREDICTO=LIMITE` si tampoco la reserva puede, por ejemplo
si se acaba el saldo de la clave de API de Google. Las revisiones de reserva se
pagan por uso: su coste queda en `consumo.jsonl`.

**Se agota Antigravity (el constructor):** sigue la misma sesión con opencode.

1. Cierra Antigravity: nunca dos constructores a la vez (README §13).
2. Mira con `git log --oneline -10` cuál fue la última tarea con commit, y
   comprueba con `git status` que no queda nada a medias. Si queda algo, decide
   si se descarta o se termina, antes de seguir.
3. Abre opencode en la carpeta del repositorio con el modelo de reserva del
   constructor:

   ```bash
   opencode -m google/gemini-3.8-flash
   ```

4. Pídele que siga la sesión desde la tarea siguiente, con la skill del
   constructor: «Usa la skill construir-sesion para la sesión N, empezando por
   la tarea TNNN». opencode lee las skills de `.agents/skills/`, y el
   `opencode.json` del repositorio le niega las del revisor.
5. Cuando vuelva el uso de Antigravity, puedes seguir allí desde la tarea en la
   que se quede opencode, con el mismo paso 2.

El revisor no cambia: sigue siendo Claude, o su reserva.

## Medición del consumo del revisor

La V4 se quedó en la **etapa 2** (autocomprobación en el script, flujo 0.12.0).
Para la V5 se aplican las dos que faltaban, una detrás de otra para saber qué
ahorra cada una (README §15.2). Al empezar cada fase, comprueba que la etapa
que toca está aplicada; si no lo está, se anota aquí.

| Fase | Etapa | Estado | Fecha | Nota |
|---|---|---|---|---|
| 27 a 29 | 5 · Leer menos, sobre la 2 | **Aplicada** (flujo 0.14.0) | 2026-11-27 | Las skills del revisor leen solo lo necesario. La 27 y la 28 las revisó la reserva (sesión de Claude caducada y, después, `--forzar-reserva` arrastrado por el constructor): no miden nada. La medida sale solo de la 29. La autocomprobación vuelve a pasar las pruebas de la API: tardará más que en la V4 |
| 30 a 33 | 1 · Modelo por tipo, sobre la 2 y la 5 | **Aplicada**, con efecto desde la fase 30 (`revisor.porTipo`; retrasada desde la 29 el 2026-11-30) | 2026-11-27 | Sonnet 5.5 solo en las verificaciones; fases y controles con Opus. Antes de la sesión 4, compara el coste de la fase 29 con la V4. Si en la 30 las verificaciones dejan pasar algo, se quita |

Las revisiones de la reserva (`"revisor": "reserva"` en `consumo.jsonl`) no
entran en la comparación: son de otro modelo, con otros precios.

### Medición de la fase 29 (etapa 5 sola), 2026-11-30

Las cuatro revisiones las hizo Claude Opus con esfuerzo medio, sin denegaciones.

| Revisión | Veredicto | Coste | Turnos | Minutos |
|---|---|---|---|---|
| Control T282 | CORREGIR (1 antes, 4 menores) | 1,09 USD | 23 | 1,8 |
| Verificación T282 | APROBADO | 0,42 USD | 9 | 0,5 |
| Fase 29 | CORREGIR (1 antes, 2 menores) | 1,29 USD | 31 | 2,0 |
| Verificación F29 | APROBADO | 0,46 USD | 10 | 0,5 |
| **Total** | | **3,26 USD** | 73 | 4,8 |

- **Revisión de fase:** 1,29 USD y 31 turnos, frente a la media de 3,72 USD y
  95 turnos de la V4, y de 1,64 USD y 49 turnos de la V3.
- **Con cautela:** la fase 29 es solo de API, sin navegador ni auditoría de
  diseño, así que se parece más a la V3 que a la V4. Y es una sola fase. Apunta
  a que leer menos ahorra, sin poder separarlo del tamaño de la fase.
- **La calidad no bajó:** el revisor encontró en las dos revisiones un hallazgo
  para corregir antes de seguir, los dos en pruebas que no probaban lo que
  decían.
- **Siguiente comparación:** las fases 30 a 32, de frontend como la V4, ya con
  la etapa 1.

### Medición de la fase 30 (etapas 5 y 1), 2026-11-30

La primera de frontend y la primera con Sonnet en las verificaciones. El
control T287 lo hizo Opus; el resto, como dice `revisor.porTipo`.

| Revisión | Modelo | Veredicto | Coste | Turnos | Denegaciones |
|---|---|---|---|---|---|
| Control T287 | Opus | CORREGIR (1 antes, 3 menores) | 1,16 USD | 27 | 0 |
| Verificación T287, r1 | Sonnet | CORREGIR (2 antes, 1 menor) | 0,56 USD | 31 | 1 |
| Verificación T287, r2 | Sonnet | APROBADO (1 menor) | 0,36 USD | 21 | 0 |
| Fase 30 | Opus | CORREGIR (1 antes, 3 menores) | 2,03 USD | 68 | 0 |
| Verificación F30, r1 | Sonnet | CORREGIR (1 antes) | 0,35 USD | 23 | 2 |
| Verificación F30, r2 | Sonnet | APROBADO (1 menor) | 0,31 USD | 21 | 1 |
| **Total** | | | **4,77 USD** | 191 | 4 |

- **Revisión de fase:** 2,03 USD y 68 turnos, frente a la media de 3,72 USD y
  95 turnos de la V4. Ya en frontend, la etapa 5 sigue apuntando a ahorro.
- **Sonnet no ha dejado pasar nada:** sus verificaciones encontraron dos
  fallos que había metido la propia corrección (HTML sin escapar en la
  etiqueta flotante y variables de color que no llegaban al CSS). La etapa 1
  se mantiene.
- **Pero no abarata:** cada verificación con Sonnet costó de 0,31 a 0,56 USD,
  lo mismo que con Opus en la fase 29 (0,42 y 0,46 USD), con dos o tres veces
  más turnos. Hay que confirmarlo en las fases 31 y 32, con verificaciones de
  tamaño parecido.
- **Denegaciones nuevas:** Sonnet encadena comandos (`cd "…"; cat …`) que los
  permisos del revisor no admiten; Opus no lo hace. Cuestan poco y no
  bloquean.
- **La medición de la sesión 4 se partió en dos conversaciones:** el
  constructor paró en el control T287 por una contradicción entre `plan.md`
  §4.1 y D-44 (mandó D-44, commit `d8858d1`).

### Medición de la fase 31 (etapas 5 y 1), 2026-12-01

Sin punto de control. La fase más visual de la V5: las pantallas de
«Análisis», el minigráfico y el ranking.

| Revisión | Modelo | Veredicto | Coste | Turnos | Denegaciones |
|---|---|---|---|---|---|
| Fase 31 | Opus | CORREGIR (5 antes, 5 menores) | 3,80 USD | 102 | 0 |
| Verificación F31, r1 | Sonnet | APROBADO (1 menor) | 0,79 USD | 61 | 1 |
| **Total** | | | **4,59 USD** | 163 | 1 |

- **Revisión de fase:** 3,80 USD y 102 turnos, lo mismo que la media de la V4
  (3,72 USD y 95 turnos). En una fase visual y con muchos hallazgos, la etapa 5
  ya no se nota.
- **Los cinco hallazgos para antes salieron del navegador:** desbordamiento a
  1024 px, colores en TypeScript, minigráfico montado en móvil y sensible al
  cursor, y una caja vacía de etiqueta flotante. La comprobación en la
  aplicación real sigue siendo lo que más encuentra en frontend.
- **Sonnet sigue sin abaratar:** 0,79 USD y 61 turnos en una sola ronda.
- **Patrón del constructor:** año `2026` escrito a fuego como valor por
  defecto en nueve sitios (M-22, que absorbe M-25). A partir de la sesión 6 se
  le pide en el encargo que no invente valores por defecto.

### Medición de la fase 32 (etapas 5 y 1), 2026-12-02

Sin punto de control. «Mis recurrentes» y «Repetir» en la web.

| Revisión | Modelo | Veredicto | Coste | Turnos | Denegaciones |
|---|---|---|---|---|---|
| Fase 32 | Opus | CORREGIR (2 antes, 4 menores) | 3,82 USD | 110 | 0 |
| Verificación F32, r1 | Sonnet | APROBADO | 0,29 USD | 10 | 0 |
| **Total** | | | **4,11 USD** | 120 | 0 |

- **Revisión de fase:** como la de la 31 y como la media de la V4 (3,72 USD y
  95 turnos). En las fases con pantallas, la etapa 5 no abarata.
- **Sonnet:** la verificación más barata de la V5 hasta ahora, con solo dos
  hallazgos que comprobar. Su coste depende sobre todo de cuánto hay que
  verificar.

### Segundo control de T279, 2026-12-02

Fuera del calendario. Al buscar por qué fallaban a ratos las pruebas de la API
salió que `generado_hasta` podía retroceder: lo permitía la especificación, que
se corrigió en `d59d638`.

| Revisión | Modelo | Veredicto | Coste | Denegaciones |
|---|---|---|---|---|
| Control T279 | Opus | CORREGIR (1 antes, 2 menores) | 1,79 USD | 0 |
| Verificación T279, r1 | Opus | APROBADO | 0,76 USD | 1 |
| **Total** | | | **2,55 USD** | 1 |

- **Claude encontró un fallo de concurrencia que la reserva no vio** en el
  primer control: el proceso bloqueaba también la fila de la persona y podía
  saltarse recurrentes (`2d0999f`).
- **Repetir un control mezcla las claves del registro de menores:** el script
  identifica cada hallazgo por tarea y número, así que no anotó el H-03 nuevo.
  Está a mano como M-34.

### Medición de la fase 33 (etapas 5 y 1), 2026-12-02

Sin punto de control. El cierre: pruebas de aceptación, medidas, paleta,
auditoría, composición completa e inventario.

| Revisión | Modelo | Veredicto | Coste | Turnos | Denegaciones |
|---|---|---|---|---|---|
| Fase 33 | Opus | CORREGIR (1 antes, 3 menores) | 2,41 USD | 112 | 0 |
| Verificación F33, r1 | Sonnet | CORREGIR (1 antes) | 0,42 USD | 17 | 1 |
| Verificación F33, r2 | Sonnet | CORREGIR (1 antes) | 0,47 USD | 32 | 1 |
| Verificación F33, r3 | Sonnet | APROBADO | 0,33 USD | 13 | 0 |
| **Total** | | | **3,62 USD** | 174 | 2 |

- **Tres rondas, una más del tope:** la responsable autorizó la tercera. La
  segunda corrección siguió una propuesta del revisor (una fecha muy lejana)
  que hacía generar hasta 2099 a todos los recurrentes de la base. El propio
  revisor lo detectó en la ronda siguiente. No hubo daño en los datos.
- **Lo que no vio el revisor y salió al mirar la aplicación con 14 grupos:** la
  leyenda de «Análisis por grupo» era ilegible a 1024 y 1280 px desde la fase
  31. La cuenta de revisión solo tiene cuatro grupos de gasto. Para la próxima
  versión, la cuenta de revisión necesita datos que llenen las pantallas.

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
