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
