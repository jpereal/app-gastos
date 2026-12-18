# Fases de la V7 · Añadidos de la revisión

Lo lee la skill `revisar-fase` además de su lista común. Los rangos de tareas
de cada fase están en `version.fases` de `flujo-desarrollo/flujo.config.json`.

**En todas las fases de la V7:**

- No hay dependencias nuevas salvo la imagen de Docker `caddy` con etiqueta
  exacta; ningún paquete de npm.
- **No hay migraciones nuevas ni cambios en `schema.prisma` ni en el
  contrato**: siguen siendo 23 migraciones, y el contrato vigente es el de la
  V6. El `data-model.md` vigente es el de la V5. Los documentos históricos no
  se tocan.
- `spec.md`, `research.md` y `plan.md` de la V7 son de cambios: antes de
  reportar algo como «sin requisito», búscalo también en los `spec.md` de la
  V6, la V5, la V4, la V3 y la V2.
- **Busca secretos en el rango y en las constancias:** cadenas de conexión
  (`neon.tech`, `postgresql://` con contraseña), claves, contraseñas,
  direcciones IP y correos. Cualquiera es un hallazgo bloqueante. Comprueba que
  `.env.produccion` está en `.gitignore` y no aparece en el historial.
- **No entres en `https://puntoclaro.es`** salvo que la tarea lo pida y la
  persona lo haya autorizado, y nunca crees una cuenta allí.

**En la fase 41 y en T362**, además, pasa la auditoría de web-design-guidelines
sobre lo que ha tocado la fase, en la aplicación real, con las reglas vigentes
de
`https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md`
y descartando las de `DESIGN.md` §10.5. Comprueba a 360, 1024 y 1280 px y anota
cómo has hecho las capturas (con playwright-cli, como dice el apartado
«Navegador y capturas» del entorno del proyecto). La portada, los pasos y el
pie no necesitan sesión. El botón de instalar se comprueba **emulando** un
teléfono Android, un iPhone, un iPad (que se presenta como Mac, con pantalla
táctil) y un ordenador con la ventana estrecha.

## Fase 40

Comprueba que `package.json` no tiene paquetes nuevos y que siguen siendo 23
migraciones. En T338, que `X-Powered-By` está fuera con su prueba y que nginx
tiene `server_tokens off`. En T339, que los iconos son idénticos a los de
`specs/004-gastos-V4/logotipo/web/` y que el manifiesto tiene todos los campos
de D-66. En T340, que la función es pura (sin `window` ni `navigator`), sigue la
tabla de D-66 y no usa la anchura. En T341, que el servicio se crea al arrancar
la aplicación, sin service worker ni `navigator.install()`. En T342, que las
ventanas existentes no cambian.

## Fase 41

Comprueba que el pie es un `<footer>` sin divisor ni fondo, con el texto corto
en móvil y el largo en escritorio, los enlaces con `target`, `rel` y
`aria-label` de §11.5 y áreas de 44 × 44 px, y que no aparece con la sesión
iniciada. Comprueba que la portada solo cambia en los 40 px, el botón y el pie;
que el botón no deja hueco cuando no se muestra; que `app.routes.spec.ts`
demuestra que todas las direcciones de antes siguen funcionando; y que los
pasos se cierran con cerrar, «Entendido», Escape y Atrás, no con el velo.

## Fase 42

Comprueba que solo `caddy` publica puertos y que `web` y `api` no llevan
`ports:`; que `caddy` recibe solo `DOMINIO` y `CORREO_ACME`, y solo `api` y
`migrador` declaran el `.env.produccion`; que la etiqueta de Caddy es exacta y
está anotada con su fecha; que el `Caddyfile` quita `Server`, pone HSTS sin
`includeSubDomains` y redirige `www` conservando la ruta; que la comprobación
de salud va a `/api/health`; y que `.env.produccion.example` no tiene valores
reales. Puedes validar la composición con
`docker compose -f docker-compose.produccion.yml --env-file .env.produccion.example config`.
De T349, que el ensayo fue contra el PostgreSQL local, con imágenes construidas
después del último commit de código, y que la constancia cubre cada punto de su
criterio.

## Fase 43

Lee el apartado 8 del `README.md` como lo leería alguien que va a administrar
un servidor expuesto por primera vez. Cada paso con su orden y su comprobación;
ningún valor real salvo el dominio; SSH comprobado en una segunda sesión antes
de cerrar la primera; el cortafuegos y la advertencia de que Docker se lo
salta; la copia antes de migrar con su restauración y el aviso de datos
personales; ningún `migrate reset`; volver atrás escrito; un apartado «Qué
hacer si». Comprueba que la constancia de T350 recoge el visto bueno de la
persona.

## Fase 44

**No tienes acceso al servidor, a DonDominio ni a Neon.** De T351 a T356
comprueba solo que las constancias existen, siguen el criterio de su tarea,
dicen cómo se comprobó cada cosa (lo de «desde fuera», desde fuera del
servidor) y **no contienen** cadenas, claves, contraseñas, IP ni el correo de
la persona. Revisa las correcciones del `README.md` que haya en el rango:
coherentes con lo que se ejecutó y sin valores reales.

## Fase 45

De T357 a T359 y T366, solo las constancias: CE-001 acreditado con la persona
que no conoce la aplicación, en un teléfono físico, **sin datos personales
suyos**; CE-022 con el recurrente generado al día siguiente y las dos cuentas
de prueba dadas de baja; CE-023 en un Android y un iPhone reales, y el
ordenador sin botón. Comprueba que cada escenario de HU-10 tiene una prueba,
que T361 se midió en navegador real, que `plan.md` §6 se apoya en evidencias
reales contra la constitución 1.4.0 con los diez principios, y que el
inventario pasó a la carpeta de la V8 con `git mv` en un commit propio.

## Fase 46

Origen: `bugs-produccion.md`; mandan `spec.md` 7.1.0, `research.md` (D-68 a D-72 y
la revisión de D-66) y `DESIGN.md` 3.5.0. Comprueba que el rango **solo toca la web
y la documentación**: sin cambios en `apps/api/`, `packages/shared/`, Prisma,
`docker-compose*`, `despliegue/` ni `package.json`; sin service worker; y con la
etiqueta `viewport` intacta.

- **T367** es [R]: solo la constancia. Tiene que constar que el fallo se reprodujo
  sin cambios y el resultado de cada variante, sin IP.
- **T368:** los 15 px de más solo existen en la aplicación instalada, y llegan
  también a la pantalla principal, donde `pt-2` anulaba a `pt-safe`. El inicio de
  sesión en móvil, a 64 px de la cabecera. No queda código de las franjas. El
  difuminado al desplazar se acepta (RF-245).
- **T369:** mide los campos en navegador real a 360 y 1280 px; busca alguno que se
  haya quedado en 15 px.
- **T370:** recorre la tabla de `DESIGN.md` §8.12 entera. La baja de cuenta no se
  envía con Intro en la vista móvil y el escritorio no cambia.
- **T371 y T372:** lo de sus puntos de control.
- **T373 y T374:** los textos de §11.5 a la letra; una sola ventana; sin marca de
  «Gasto»; el menú sin la opción en un ordenador y en la aplicación instalada.
- **T375:** centrado en los tres sitios; las notificaciones, sin cambios.
- **T376:** lo que no se puede probar sin un teléfono está dicho.

Pasa además la auditoría de web-design-guidelines sobre lo cambiado, como en la
fase 41. **Que no se vea en emulación no es un hallazgo:** la ampliación de iOS,
el teclado y el difuminado se comprueban en T380.

## Fase 47

Todas sus tareas son [R]: solo las constancias. T380 cubre **cada punto** de CE-025
con modelo, sistema, navegador y resultado, en un iPhone y un Android físicos; lo
que falló tiene su corrección y su repetición. Sin IP, correos ni datos personales.
`bugs-produccion.md` dice cómo queda cada incidencia.
