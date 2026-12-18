# Guía de la persona responsable · V7

Lo que el apartado 10 de `flujo-desarrollo/README.md` deja a cada versión.

## Antes de empezar la V7

- **La especificación está cerrada y en `develop`** (del `dff5e8c` al
  `a7c8c4e`, 2026-12-08). `develop` va por delante de `main` y del remoto: el
  push y el merge son tuyos.
- **Lo que tienes que tener antes de la sesión 5, no antes:** el VPS de Contabo
  contratado (Cloud VPS 4, región Europa, Ubuntu 24.04) y el dominio
  `puntoclaro.es` en DonDominio, que ya tienes. Las sesiones 1 a 4 no tocan
  nada de eso.
- **Las cadenas de Neon** siguen en tus variables de Windows `NEON_*`. En la
  sesión 5 copiarás las de producción al servidor tú, por SSH; nunca pasan por
  el constructor.
- **Una persona que no conozca la aplicación** para CE-001 (sesión 6), y tus
  dos teléfonos, Android e iPhone.

## Orden de las sesiones

`/construir-sesion <N>`, una sesión cada vez y con contexto limpio, en este
orden. El detalle de cada una está en `sesiones.md`.

| Sesión | Tareas | Fase | Puntos de control | Cierra fase |
|---|---|---|---|---|
| 1 | T338–T342 | 40 | T340 | Sí |
| 2 | T343–T346 | 41 | — | Sí, con auditoría |
| 3 | T347–T349 | 42 | T349 | Sí |
| 4 | T350 | 43 | T350 | Sí · **lees tú el `README.md` antes de seguir** |
| 5 | T351–T356 | 44 | — | Sí · **la haces tú, en el servidor** |
| 6 | T357–T359 | 45 | — | No · **tú, con tus teléfonos, varios días** |
| 7 | T360–T366 | 45 | — | Sí, con auditoría (T362) · T366 la publicas tú |
| 8 | Registro de menores (en bloques si es largo: `/construir-sesion 8, bloque <N>`) | — | — | Terminada |
| 9 | T367–T368 | 46 | — | No · **T367 la haces tú, con tu iPhone** |
| 10 | T369–T371 | 46 | T371 | No |
| 11 | T372–T375 | 46 | T372 | No |
| 12 | T376–T378 | 46 | — | Sí, con auditoría |
| 13 | Registro de menores de la fase 46 | — | — | Antes de publicar |
| 14 | T379–T381 | 47 | — | Sí · **la haces tú, en el servidor y con tus teléfonos**. Cierra la V7 |

## Las tareas [R]

T351 a T359, T366, T367 y T379 a T381 las ejecutas tú. El constructor te da las órdenes del
`README.md`, comprueba desde fuera lo que puede (DNS, certificado,
redirecciones, cabeceras y, **con tu permiso**, puertos y SSH) y anota la
constancia.

- **No le des secretos, la IP del servidor ni tu correo.** Si una orden los
  necesita, los rellenas tú en tu terminal. Si se te escapa uno en la
  conversación, díselo para que no lo use, y **cámbialo**: una contraseña de
  Neon, una `JWT_SECRET` o una clave SSH que ha salido de tu equipo se da por
  comprometida.
- **El revisor no ve estas tareas.** En los cierres de las fases 44 y 45 solo
  revisa sus constancias. Las compruebas tú.
- **Las etiquetas** (`v1.0.0-rc.1`, `rc.2` y `v1.0.0`) y los pushes los haces
  tú.
- **Nadie crea una cuenta en producción antes de CE-001** (T357, sesión 6).

## Si se agota el uso

Como en la V6.

**Se agota Claude (el revisor):** el script lanza la reserva con opencode y
`google/gemini-4-neon` con esfuerzo medio (`#medium`). Solo sale
`VEREDICTO=LIMITE` si tampoco la reserva puede. Las revisiones de reserva se
pagan por uso: su coste queda en `consumo.jsonl`.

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

**En la sesión 5, no cambies de constructor a mitad de una tarea en el
servidor**: termina el paso en curso y deja el servidor en un estado conocido
antes de cambiar.

## Medición del consumo del revisor

Se empieza la V7 como terminó la V6: etapas 2 y 5, sin la 1 (README §15.2).

| Fases | Etapa | Estado | Fecha | Nota |
|---|---|---|---|---|
| 46 y 47 | 2 y 5 | Prevista | 2026-12-18 | Como las anteriores |
| 40 a 45 | 2 y 5 | **Aplicada** | 2026-12-08 | Todas las revisiones con Opus 5.5 y esfuerzo medio, como en la V6. Las revisiones de las fases 44 y 45 son de constancias y deberían costar menos |

Se anota aquí, fase a fase, lo que cueste cada revisión.

## Herramientas

- **web-design-guidelines:** el revisor descarga las reglas en el cierre de la
  fase 41 y en T362.
- **playwright-cli:** como en la V6. Para el botón de instalar, el revisor
  emula dispositivos (agente de usuario y pantalla táctil).
- **Script de tokens heredados:** sigue en la autocomprobación.
- **Docker:** el ensayo de la sesión 3 construye las imágenes de producción en
  tu equipo; necesita Docker Desktop en marcha.

## Antes de cada revisión

Como en la V6, antes de cada revisión tiene que estar en marcha la aplicación
**en modo desarrollo**:

1. La base de desarrollo: `docker compose up -d`.
2. La API: `pnpm --filter api start:dev`.
3. La web: `pnpm --filter web start`, en `http://localhost:4200`.
4. La sesión de revisión guardada en `.playwright-cli/estado-revisor.json`.

**La API en desarrollo apunta siempre a la base local.** El ensayo de la sesión
3 levanta la composición de producción aparte, también contra la base local, y
la apaga al terminar.

## Al terminar cada sesión, comprueba tú

Además de lo común del README (10.3):

- **Sesión 1:** ningún paquete nuevo ni migración; el manifiesto sin errores en
  DevTools; sin `X-Powered-By`.
- **Sesión 2:** la portada en tu móvil (en desarrollo) con botón y en el
  ordenador sin él, también con la ventana estrecha; los pasos; el pie en las
  tres pantallas públicas y no dentro de la aplicación.
- **Sesión 3:** `git status` sin `.env.produccion` ni ficheros de ensayo;
  `docker ps` sin nada del ensayo; el ejemplo sin valores reales.
- **Sesión 4:** el apartado 8 del `README.md`, **leído entero por ti**, y tu
  visto bueno en la constancia.
- **Sesión 5:** `https://puntoclaro.es` con candado; `http://` y `www`
  redirigen; las constancias sin IP, cadenas, claves ni correo; la rama de
  copia en Neon y el volcado guardado o borrado.
- **Sesión 6:** la persona observada dio de baja su cuenta; las cuentas de
  prueba ya no existen; tu cuenta real sigue ahí.
- **Sesión 7:** producción sirve `v1.0.0`; el inventario en la carpeta de la
  V8.
- **Sesión 8:** si una corrección toca código, publícala como `v1.0.1`.
- **Sesión 9:** la cabecera nítida en tu iPhone; borra el icono de prueba y comprueba
  que la web ya no se sirve en tu red.
- **Sesión 10:** en desarrollo, entra y abre `http://localhost:4200/`: va a
  «Movimientos». Cierra sesión: ves la portada.
- **Sesión 11:** el menú de la cuenta en el ordenador, sin la opción nueva; un inicio
  de sesión fallido, con el mensaje centrado.
- **Sesión 12:** fase 46 aprobada.
- **Sesión 13:** ninguna fila pendiente en el registro de menores.
- **Sesión 14:** cada punto de CE-025 en tus dos teléfonos; producción sirve
  `v1.1.0`.

## Lo que no delegues, propio de la V7

- **Que ningún secreto, IP ni correo** está en el repositorio o en una
  constancia.
- **El procedimiento del `README.md`**, leído entero antes de la sesión 5.
- **SSH sin contraseña** comprobado en una segunda sesión antes de cerrar la
  primera.
- **La copia antes de migrar**, cada vez que una versión traiga migraciones.
- **Los criterios de los puntos de control** (T340, T349, T350, T371 y T372).
- **La instalación en tus dos teléfonos** y el botón ausente en el ordenador.
- **CE-001 con la persona que no conoce la aplicación**, sin ayudarla.
