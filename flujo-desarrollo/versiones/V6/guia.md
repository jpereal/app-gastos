# Guía de la persona responsable · V6

Lo que el apartado 10 de `flujo-desarrollo/README.md` deja a cada versión.

## Antes de empezar la V6

- **La especificación está cerrada y en `develop`** (`85d3b82`, 2026-12-06).
  `develop` va por delante de `main` y del remoto: el push y el merge son tuyos.
- **Tu `.env`:** guarda, comentadas, las cadenas de desarrollo y de producción
  de Neon. La recomendación de D-54 es sacarlas de ahí antes de empezar, sobre
  todo la de producción, y tenerlas en tu gestor de contraseñas para dárselas
  al constructor en la terminal en T330 y T331.
- **Las lecciones de la V5** (README §15.8), y qué se hace con cada una:
  1. *Cuenta de revisión con datos que llenen todas las pantallas:* la llena
     el constructor al empezar la sesión 3 (ver abajo, «Cuenta de revisión»).
  2. *Una conversación nueva del constructor por sesión:* sigue valiendo.
  3. *Comprobar que la sesión de Claude Code está activa antes de cada sesión.*
  4. *Si se repite un control, apartar antes sus informes.*

## Orden de las sesiones

`/construir-sesion <N>`, una sesión cada vez y con contexto limpio, en este
orden. El detalle de cada una está en `sesiones.md`.

| Sesión | Tareas | Fase | Puntos de control | Cierra fase |
|---|---|---|---|---|
| 1 | T312–T315 | 34 | T313 | Sí |
| 2 | T316–T319 | 35 | T316 | Sí |
| 3 | T320–T323 | 36 | T320 | Sí · antes, la cuenta de revisión con datos |
| 4 | T324–T327 | 37 | — | Sí |
| 5 | T328–T331 | 38 | T329 | Sí · **te para en T330 y T331** |
| 6 | T332–T337 | 39 | — | Sí |
| 7 | Registro de menores (en bloques si es largo: `/construir-sesion 7, bloque <N>`) | — | — | Cierra la V6 |

Las sesiones son de 4 a 6 tareas, más cortas que en la V5.

## Las paradas de Neon (sesión 5)

T330 y T331 son las únicas tareas de todo el proyecto que tocan Neon. El
constructor se para tres veces:

1. **Al empezar T330**, para que le des las cadenas de conexión en la terminal
   (variables de entorno de esa sesión). Nunca en un fichero.
2. **Antes de vaciar desarrollo**, después de enseñarte lo que contiene. Si hay
   algo que quieras conservar, se crea antes una rama de copia.
3. **Antes de vaciar producción (T331)**, otra confirmación distinta.

**El revisor no ve estas dos tareas**: no tiene acceso a Neon. En el cierre de
la fase 38 solo comprueba que las constancias existen y no contienen cadenas.
Las compruebas tú, en la consola de Neon.

## Cuenta de revisión

En la V5, lo que se le escapó al revisor salió al mirar la aplicación con
datos en todos los grupos: la cuenta de revisión solo tenía cuatro grupos de
gasto. En la V6 el tablón y los periodos se ven mejor con muchos datos:
varios grupos con categorías y subcategorías, movimientos de más de un año y
movimientos apuntados solo en el grupo.

**Decidido el 2026-12-06:** la cuenta de revisión
(`.playwright-cli/estado-revisor.json`) se llena con esos datos al empezar la
sesión 3, antes de T320. La lista exacta está en `sesiones.md`. Es una cuenta
de la base local, solo para revisar; no es la cuenta de demostración que se
aplazó.

**Por qué no se hizo al preparar el flujo:** sus credenciales no están en ningún
fichero, y entrar con la sesión guardada la renueva, lo que deja inválida la
copia que usa el revisor (la rotación detecta el reuso). La llena quien la
mantiene, el constructor, y vuelve a guardar la sesión.

**Comprueba tú, antes de lanzar la sesión 3:** que la cuenta tiene esos datos,
abriendo la aplicación con ella.

## Si se agota el uso

**Cambio de la reserva (2026-12-06):** en la verificación del cierre de la fase
36 la cuenta de Claude llegó a su límite y la reserva falló, porque
`google/gemini-4-argon` ya no está disponible en opencode. La responsable eligió
`google/gemini-4-neon` con esfuerzo medio, que se pasa como variante del modelo
(`google/gemini-4-neon#medium`). Probado con una llamada mínima el mismo día.

**Se agota Claude (el revisor):** no tienes que hacer nada. El script lanza la
reserva con opencode y `google/gemini-4-neon` con esfuerzo medio
(`#medium`), y el constructor sigue con su
informe. Solo sale `VEREDICTO=LIMITE` si tampoco la reserva puede. Las
revisiones de reserva se pagan por uso: su coste queda en `consumo.jsonl`.

**Se agota Antigravity (el constructor):** sigue la misma sesión con opencode.

1. Cierra Antigravity: nunca dos constructores a la vez (README §13).
2. Mira con `git log --oneline -10` cuál fue la última tarea con commit, y
   comprueba con `git status` que no queda nada a medias.
3. Abre opencode en la carpeta del repositorio con el modelo de reserva del
   constructor:

   ```bash
   opencode -m google/gemini-3.8-flash
   ```

4. Pídele que siga la sesión desde la tarea siguiente: «Usa la skill
   construir-sesion para la sesión N, empezando por la tarea TNNN».
5. Cuando vuelva el uso de Antigravity, puedes seguir allí con el mismo paso 2.

**En la sesión 5, no cambies de constructor a mitad de T330 o T331**: termina o
deja la base como estaba antes de cambiar.

## Medición del consumo del revisor

La V5 terminó con las etapas 2, 5 y 1 aplicadas (README §15.8). La etapa 1
(Sonnet en las verificaciones) no abarató y encadenó más comandos denegados,
aunque no dejó pasar nada.

| Fases | Etapa | Estado | Fecha | Nota |
|---|---|---|---|---|
| 34 a 39 | 2 y 5; **se deshace la 1** | **Aplicada** | 2026-12-06 | Se quita `revisor.porTipo`: todas las revisiones, también las verificaciones, con Opus 5.5 y esfuerzo medio. En la V5, Sonnet costó lo mismo (0,52 frente a 0,55 USD por verificación) y le denegaron más comandos |

Se anota aquí, fase a fase, lo que cueste cada revisión, como en la V5.

## Herramientas

- **web-design-guidelines:** el revisor descarga las reglas en los cierres de
  las fases 36 y 37 y en T334.
- **playwright-cli:** igual que en la V5.
- **Script de tokens heredados:** sigue en la autocomprobación.

## Antes de cada revisión

Como en la V5, antes de cada revisión tiene que estar en marcha la aplicación
**en modo desarrollo**:

1. La base de desarrollo: `docker compose up -d`. Desde T328, la base hereda de
   `docker-compose.db.yml`, pero el comando es el mismo.
2. La API: `pnpm --filter api start:dev`.
3. La web: `pnpm --filter web start`, en `http://localhost:4200`.
4. La sesión de revisión guardada en `.playwright-cli/estado-revisor.json`.

**La API en desarrollo apunta siempre a la base local**, también durante la
sesión 5: la validación contra Neon de T330 se hace en una terminal aparte y se
cierra al terminar.

## Al terminar cada sesión, comprueba tú

Además de lo común del README (10.3):

- **Sesión 1:** `write-excel-file` sin `^`; ninguna migración nueva; los
  indicadores dan lo mismo.
- **Sesión 2:** un Excel de la lista descargado y abierto; la suite de la API.
- **Sesión 3:** el periodo en las tres temporalidades, en móvil y escritorio;
  los límites; las flechas en los formularios.
- **Sesión 4:** el tablón desplegado y recargado; las dos exportaciones, una
  con filtros; un periodo vacío.
- **Sesión 5:** tus datos locales tras T328; las constancias de Neon sin
  cadenas; el `.env` fuera del diff; producción sin personas usuarias.
- **Sesión 6:** los dos Excel, abiertos por ti; el inventario en la carpeta de
  la V7.

## Lo que no delegues, propio de la V6

- **Que no hay migraciones** ni dependencias fuera de `write-excel-file`.
- **Las dos confirmaciones de Neon**, después de ver qué contiene cada base.
- **Que ninguna cadena de Neon ha quedado escrita** en el repositorio, en el
  `.env` o en una constancia.
- **Los criterios de terminación de las cuatro tareas de control.**
- **Los ficheros Excel**, abiertos en una hoja de cálculo.
- **La aplicación a 360, 1024 y 1280 px**, con teclado: el periodo, el tablón y
  exportar.
