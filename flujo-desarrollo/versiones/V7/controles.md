# Puntos de control de la V7

Lo lee la skill `revisar-control`: un apartado por tarea, con lo específico que
hay que verificar además de lo común. La lista de puntos de control está en
`version.controles` de `flujo-desarrollo/flujo.config.json`.

## T340 · Detección de la instalación

Decide qué ve cada dispositivo (RF-234 a RF-236, D-66). Revisa T338 a T340.
Verifica que `detectar-instalacion` es una **función pura**, sin `window` ni
`navigator` dentro; que sigue la tabla de D-66 fila a fila; que **no usa la
anchura** de la ventana; que distingue el iPad que se presenta como Mac por
`maxTouchPoints`; y que hay una prueba por fila y por cada caso del criterio
de T340: iPad como Mac, Mac sin pantalla táctil, Windows táctil, Chrome y
Firefox en iPhone, tableta Android, Android ya instalada y modo instalado. De
T338, que `X-Powered-By` está fuera con su prueba en éxito, `404` y `401`, y que
nginx tiene `server_tokens off`. De T339, que los iconos son los del kit de la
V4 sin modificar y que el manifiesto tiene todos los campos de D-66,
`related_applications` incluido.

## T349 · Ensayo local de la composición de producción

Lo que se va a ejecutar en el servidor (RF-238, RF-239, RF-240, CE-024, D-56 a
D-58, D-63, D-65, D-67). Revisa T347 a T349. Verifica que **solo `caddy`
publica puertos**; que `caddy` recibe solo `DOMINIO` y `CORREO_ACME`, y solo
`api` y `migrador` declaran el `.env.produccion`; que la etiqueta de Caddy es
exacta y está anotada con su fecha; que el `Caddyfile` quita `Server`, pone
HSTS sin `includeSubDomains` y redirige `www` conservando la ruta; que las
imágenes usan `${VERSION}` sin valor por defecto; que la comprobación de salud
va a `/api/health` y el script solo reinicia contenedores del proyecto; que
`.env.produccion.example` no tiene valores reales y `.env.produccion` está en
`.gitignore`; y que la constancia de T349 cubre cada punto de su criterio,
**contra el PostgreSQL local**, con el cuelgue simulado desde fuera y
`TRUST_PROXY=2` comprobado. Valida la composición con
`docker compose -f docker-compose.produccion.yml --env-file .env.produccion.example config`.

## T350 · Procedimiento de publicación

Lo que la persona seguirá sin ayuda, con acceso de administración a un servidor
expuesto (CE-020, CE-021, D-59, D-61, D-62, D-63). Revisa T350. Lee el apartado
8 del `README.md` como lo leería alguien que administra un servidor por primera
vez. Verifica que cada paso dice qué hace, la orden exacta y cómo se comprueba;
que no hay valores reales salvo el dominio; que SSH se comprueba en una segunda
sesión **antes** de cerrar la primera; que están el cortafuegos y la
advertencia de que Docker se lo salta; que la copia antes de migrar y su
restauración están, con el aviso de datos personales y la restauración de
prueba en local; que volver atrás está escrito; que no aparece `migrate reset`;
y que hay un apartado «Qué hacer si». Señala cualquier orden ambigua,
peligrosa o que dependa de algo que el procedimiento no ha preparado antes.

## T371 · Las pantallas públicas con sesión activa

Decide quién ve cada pantalla (RF-242, D-71). Revisa T369 a T371. Verifica que el
guardián cubre `/`, `/instalar`, `/login` y `/registro`; que usa la sesión ya
cargada al arrancar, sin peticiones nuevas; que una credencial caducada pero
renovable cuenta como sesión, y una comprobación fallida, no; que **cerrar sesión,
cambiar la contraseña, dar de baja la cuenta y una renovación fallida** limpian la
sesión antes de navegar, cada una con su prueba; que no hay bucle entre los dos
guardianes; y que las demás direcciones llegan donde llegaban. De T369, que los
campos miden 16 px en móvil en navegador real y la etiqueta `viewport` no cambia.
De T370, la tabla de `DESIGN.md` §8.12 entera, que la baja de cuenta no se envía
con Intro en la vista móvil y que el escritorio no cambia.

## T372 · Detección del navegador

Decide qué pasos ve cada persona (RF-234 a RF-236, D-66 con su revisión 7.1.0).
Revisa T372. Verifica que la función sigue siendo pura y no usa la anchura; que
sigue la tabla **en su orden**; que hay una prueba por fila y por cada caso del
criterio, con agentes de usuario reales y no inventados; que la instalación
disponible gana a Samsung Internet; que un iPad con Chrome no se toma por un
ordenador; y que los casos de T340 siguen pasando. Que Brave reciba los pasos de
Chrome o de Safari es una decisión, no un hallazgo.
