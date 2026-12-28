# Fases de la V8 · Añadidos de la revisión

Lo lee la skill `revisar-fase` además de su lista común. Los rangos de tareas
de cada fase están en `version.fases` de `flujo-desarrollo/flujo.config.json`.

**En todas las fases de la V8:**

- **Ninguna dependencia nueva**: ni el SDK de Brevo, ni `nodemailer`, ni ningún
  paquete de npm.
- **Solo dos migraciones, la 24 y la 25**, como `data-model.md` §11.4, y **no
  tocan filas**. El contrato y el `data-model.md` vigentes son los de la V8;
  los de la V6 y la V5 son histórico y no se tocan.
- `spec.md`, `research.md` y `plan.md` de la V8 son de cambios: antes de
  reportar algo como «sin requisito», búscalo también en los `spec.md` de la
  V7, la V6, la V5, la V4, la V3 y la V2.
- **Busca secretos en el rango, en los registros y en las constancias:** claves
  (también la de Brevo), cadenas de conexión, contraseñas (también las de
  demostración), direcciones IP y correos de personas. Cualquiera es un hallazgo
  bloqueante. Comprueba que `.env.produccion`, `demostracion.local.json` y
  `demostracion.json` están en `.gitignore` y no aparecen en el historial. **No
  abras el fichero de las cuentas de demostración.**
- **Ningún correo real** desde las pruebas: las e2e con
  `CORREO_TRANSPORTE=simulado`.
- **No entres en `https://puntoclaro.es`** salvo que la tarea lo pida y la
  persona lo haya autorizado; nunca crees una cuenta ni pidas una recuperación
  allí.

**En la fase 50 y en T420**, además, pasa la auditoría de web-design-guidelines
sobre lo que ha tocado la fase, en la aplicación real, con las reglas vigentes
de
`https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md`
y descartando las de `DESIGN.md` §10.5. Comprueba a 360, 1024 y 1280 px y anota
cómo has hecho las capturas (con playwright-cli, como dice el apartado
«Navegador y capturas» del entorno del proyecto). Las pantallas de
verificación y recuperación no necesitan sesión; para las de un enlace, usa el
que el transporte simulado deja en el registro de la API en desarrollo y, si no
lo tienes, anótalo.

## Fase 48

Comprueba que `package.json` no tiene paquetes nuevos y que hay 25
migraciones. De T383 y T384, que `schema.prisma` se actualizó antes de migrar,
que el SQL a mano es el de `data-model.md` §5.1 y §5.6 y que **las migraciones
no tocan filas**; puedes usar `prisma migrate status` y `prisma migrate diff`.
De T385, los tres casos en que la API no arranca. De T386, una sola llamada
`fetch` sin reintentos y **un registro sin el enlace, el cuerpo, la clave ni el
correo del destinatario**. De T387, los textos de §11.6 y el nombre escapado. De
T388, el secreto solo como SHA-256, **gastar en una sola sentencia**, la prueba
de dos a la vez, la caducidad con `now()` de la base y la URL con `URL_PUBLICA`.
De T389, que el límite de RN-002 no cambia.

## Fase 49

Además del punto de control T397, que ya miró los enlaces y las respuestas sin
fugas: el alta **sin cookies** y con el envío **después** de responder; las
pruebas que esperaban sesión, **cambiadas y no borradas** (el número de pruebas
no baja); la verificación que revoca la sesión de la cookie y un enlace que no
vale que no la toca; el reenvío con sus límites; la recuperación que **no
gasta** con una contraseña inválida y revoca todas las sesiones al guardar; y
el borrado diario una cuenta cada vez.

## Fase 50

Comprueba el foco **en navegador real**: los campos (texto, compuestos y
desplegables) sin contorno y con su borde de 2 px, con teclado y al tocar, y los
botones, chips y enlaces con su contorno. Comprueba que el secreto se lee del
fragmento y **desaparece de la dirección**; que el correo va en el estado de la
navegación y **nunca en la dirección**; que `/verificar` y `/recuperar` **no
llevan `sinSesionGuard`** y las otras dos rutas nuevas sí; que
`app.routes.spec.ts` demuestra que las rutas anteriores siguen funcionando; que
el aviso tiene `role="status"` y no mueve el foco; que los textos son los de
§11.6; y que el pie está en las pantallas nuevas y en ninguna con sesión.

## Fase 51

Además del punto de control T408: que los perfiles usan categorías del sistema
que existen, que todos los meses desde enero de 2026 tienen movimientos y que
no hay recurrentes. De T409, que la constancia dice que la comprobación se hizo
con consultas a la base, sin abrir el fichero, y que **no contiene
contraseñas**.

## Fase 52

Además del punto de control T411, revisa las constancias de T412 a T416: que
existen, que dicen qué se comprobó y cómo, y que **no contienen la clave de
Brevo, contraseñas, la IP ni el correo de la persona**. Que lo comprobado
«desde fuera» se hizo desde fuera. Que T413 hizo la baja de las cuentas de
prueba y la copia **antes** de T414. Que, si la redirección de Brevo perdió el
fragmento, T415 se paró. Que las correcciones del `README.md` de estas tareas
están en el rango y son coherentes con lo que se ejecutó.

## Fase 53

Que **CE-001** se midió en un teléfono físico, con una persona que no conoce la
aplicación, descontando el tiempo de ir al correo, sin datos suyos; que T418 dio
de baja sus dos cuentas; que cada escenario de HU-1 y HU-11 tiene su prueba con
la correspondencia anotada; que CE-005 se midió en navegador real; que
`plan.md` §6 se apoya en evidencias reales; que, si no hubo IPv6, no se crearon
los `AAAA` y el punto volvió al inventario; y que el inventario pasó a la
carpeta de la V9 con `git mv` en un commit propio.

## Fase 54 (8.1)

Manda la especificación **8.1.0** con su revisión DP-179: HU-12, RF-237,
RF-242, RF-263 a RF-266 y CE-030 de `spec.md`, D-84 y D-85, `plan.md` §9 y
`DESIGN.md` 3.7.0 (§8.32, §9.5, §9.10, §11.7). Comprueba que el rango **solo
toca la web, `scripts/demo-video/`, `.gitignore` y la documentación**: sin
cambios en `apps/api/`, `packages/shared/`, Prisma, `nginx.conf.template`,
`docker-compose*`, `despliegue/` ni en ningún `package.json`, y sin paquetes de
vídeo, reproductor o carrusel.

- **T426 a T430** se hicieron para la primera versión (un vídeo de 30 segundos
  con música en una ventana), descartada por DP-179. T427, T428 y T430 están
  sustituidas: **no las revises como si siguieran vigentes**; revisa que T431
  las retira. De T426, que la versión de `ffmpeg` está anotada; de T429, que la
  comprobación se hizo con una consulta a la base, sin abrir
  `demostracion.local.json`.
- **T431:** no quedan `video-demo/`, la ruta `demo`, las variantes de
  `VentanaComponent` (`ancho="contenido"`, `altoMovil`, `sinPie`, Escape con
  pantalla completa) ni sus clases de `styles.css`, ni `MUSICA.md` ni su regla
  de `.gitignore`; las demás ventanas y sus pruebas no cambian; la constancia
  dice cuántas pruebas se van y cuáles; **`apps/web/public/demo/` no aparece en
  ningún commit**, y **ningún fichero de audio** en el historial.
- **T432:** un enlace real a `/descubre`, con `caret-right`, dentro de la
  tarjeta `melocoton`; la ilustración sin cambios.
- **T433:** `tablist`, `tab` y `tabpanel` con flechas, Inicio y Fin; solo el
  clip elegido tiene fuente; `muted`, `playsinline`, sin `controls`; avance con
  `ended`, bucle al elegir o enfocar, pausa de 44 px con sus `aria-label`,
  movimiento reducido y error; los textos de §11.7 a la letra.
- **T434:** `/descubre` con `sinSesionGuard`; «Crear cuenta» y «Volver al
  inicio» son enlaces reales a `/registro` y a `/`; lleva el pie (RF-237).
- **T435 y T436:** `montar.mjs` lanza `ffmpeg` sin shell; con `ffprobe`, los
  cuatro MP4 están en `public/videos/`, son H.264 **sin pista de sonido**, duran
  de 8 a 12 s y pesan 1,5 MB como mucho, y cada uno tiene su JPG con el mismo
  número; la constante de la vista apunta a ellos; sin rótulos; mira los JPG:
  solo datos de demostración; la constancia recoge el visto bueno de la persona.
- **T437:** lo que solo se ve en un teléfono está dicho y remitido a T440.

Pasa además la auditoría de web-design-guidelines sobre la portada y la vista.
**No poder ver los clips en un teléfono no es un hallazgo:** se comprueba en
T440.

## Fase 55 (8.1)

Todas sus tareas son [R]: solo las constancias. Que T439 hizo el envío real del
paso 9 y dice cómo se ve el botón del correo en Gmail y en Outlook (M-18); que lo
comprobado desde fuera incluye `/descubre` al abrirla y al recargar, el tipo
`video/mp4`, la respuesta `206` y que la portada no pide ningún clip; que T440
cubre cada punto en un iPhone y un Android, con modelo, sistema, navegador y
resultado, y el aviso de 44 px (M-21). Sin IP, correos ni datos personales.
