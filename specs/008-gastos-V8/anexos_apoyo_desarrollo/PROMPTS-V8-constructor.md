# Prompts de trabajo V8 · Constructor

> **Anexo de apoyo al desarrollo · no vinculante.** Es una guía visual para
> que la persona responsable vea, sesión a sesión, qué se va a hacer durante el
> desarrollo de la V8. No da instrucciones a ningún agente y no prevalece sobre
> nada: lo que hace el constructor lo deciden las skills de `.agents/skills/` y
> cómo funciona el flujo lo explica `flujo-desarrollo/README.md`. Si este
> fichero no coincide con ellos, mandan ellos. **Se puede borrar sin problema al
> cerrar la V8.**

Ayuda de trabajo para la persona que lleva el proyecto. **No son instrucciones
para ningún agente**: son los mensajes con los que abrir cada sesión del agente
que construye.

> **El ciclo normal es automático.** En Antigravity basta con
> `/construir-sesion` y el número de sesión: la skill hace las tareas, lanza al
> revisor, corrige y verifica. Si necesitas corregir un informe concreto, usa
> `/corregir-informe`. Los prompts de este documento quedan como alternativa
> manual.

| | Herramienta | Lee | Escribe código |
|---|---|---|---|
| **Constructor** | Antigravity | `AGENTS.md` | Sí |
| Revisor | Claude Code | `REVIEW.md` | No · ver `PROMPTS-V8-revisor.md` |

**Qué cambia respecto a la V7:**

- **La V8 prepara la aplicación para abrirla a personas usuarias**: verificar el
  correo, recuperar la contraseña con Brevo, cuentas de demostración, foco de
  los campos en una línea e IPv6.
- **Vuelven las migraciones y cambia el contrato.** Dos migraciones, la 24 y la
  25, que **solo añaden**: son las primeras que se aplican sobre datos reales.
  El contrato y el `data-model.md` vigentes son los de la V8, completos.
  `spec.md`, `research.md` y `plan.md` son de cambios, sobre la V7 y anteriores.
- **Ninguna dependencia nueva**: Brevo se usa con `fetch`.
- **Ningún correo real fuera de producción**: en desarrollo, el enlace de cada
  correo sale en el registro de la API.
- **Lo más delicado es la seguridad de los enlaces y de la recuperación**: el
  secreto nunca en claro ni en un registro, nunca gastado al abrir el enlace, y
  la recuperación que no revela quién está registrado, ni por el tiempo.
- **Parte del trabajo lo haces tú** (tareas **[R]**: T409, T412 a T418, T422 y
  T425): las contraseñas de demostración, Brevo y el dominio, la baja de las
  cuentas de prueba, la copia, la publicación, CE-001 e IPv6.
- Las tareas van de **T382 a T425** y las fases de la **48 a la 53**.
- **Los pushes y las etiquetas los haces tú** (`v1.2.0-rc.1`, `v1.2.0`).

---

## Reparto en sesiones

| Sesión | Tareas | Qué queda hecho | Parada de revisión |
|---|---|---|---|
| 1 | T382–T385 | Tipos compartidos, migraciones 24 y 25, configuración del correo | — |
| 2 | T386–T389 | Módulo de correo, contenido de los correos, enlaces y límites | Cierre de fase 48 |
| 3 | T390–T393 | Alta sin sesión, inicio de sesión sin verificar, verificación y reenvío | — |
| 4 | T394–T397 | Recuperación, borrado diario, aislamiento y respuestas sin fugas | **Al cerrar T397** · cierre de fase 49 |
| 5 | T398–T402 | Foco en una línea, aviso de acceso, servicio de sesión, inicio de sesión y alta | — |
| 6 | T403–T406 | Verificación, recuperación, contraseña nueva, rutas y vistas | Cierre de fase 50, con auditoría |
| 7 | T407–T409 | Perfiles, generador y script de demostración; **contigo**, las cuentas en local | **Al cerrar T408** · cierre de fase 51 |
| 8 | Registro de menores | Los menores de las fases 48 a 51, antes de publicar | Verificación de menores |
| 9 | T410–T411 | Ensayo local y procedimiento del `README.md`, **que lees tú antes de seguir** | **Al cerrar T411** |
| 10 | T412–T416 | **Contigo**: Brevo y dominio, baja de cuentas y copia, `v1.2.0-rc.1`, envío real y demostración en producción | Cierre de fase 52 (constancias) |
| 11 | T417–T418 | **Contigo y con teléfonos**: CE-001 y recorrido en producción | — |
| 12 | T419–T425 | Escenarios, CE-005 y auditoría, constitución, IPv6, inventario, `README.md` y `v1.2.0` | Cierre de fase 53, con auditoría (T420) |
| 13 | Registro de menores | Los menores de las fases 52 y 53 | Verificación de menores |

**Una parada de revisión significa que el constructor se detiene** al hacer el
commit de esa tarea, se abre la revisión de punto de control y no se sigue hasta
corregir lo que salga.

**Tus paradas:**

1. **En la sesión 7 (T409)**, le das al constructor los nombres, apellidos,
   países, monedas y correos de `example.com` de las cuatro cuentas, **sin
   contraseñas**. Las contraseñas las escribes tú en `demostracion.local.json` y
   lanzas la carga.
2. **Al terminar la sesión 9**, lees el apartado 8 del `README.md` entero y lo
   das por bueno. Sin eso no se empieza la sesión 10.
3. **En la sesión 10**, cada tarea es tuya: el constructor te da las órdenes, tú
   las lanzas y le cuentas qué ha pasado, **sin pegarle la clave de Brevo,
   contraseñas, la IP ni tu correo**. **Antes de migrar**, das de baja las dos
   cuentas de prueba y haces la copia (T413).
4. **Si la redirección de Brevo pierde el fragmento del enlace** (T415), se para
   y decides tú.

---

## Plantilla general

Para el primer mensaje de la V8:

```
Buenas. Vas a ser mi desarrollador para la versión 8 de una aplicación de
control de gastos que ya está publicada en https://puntoclaro.es (v1.1.0). La
V8 la prepara para abrirla a personas usuarias: las cuentas nuevas verifican el
correo antes de entrar, la contraseña se recupera por correo (con Brevo), hay
cuatro cuentas de demostración, el foco de los campos pasa a una sola línea y
se añaden los registros AAAA de IPv6. Cambia el contrato y el esquema: dos
migraciones que solo añaden.

Parte del trabajo lo hago yo: tú no tienes acceso al servidor, a Brevo ni a
los secretos, y no me los pidas. En tasks.md esas tareas llevan [R]. Tampoco
abres el fichero con las contraseñas de las cuentas de demostración.

Lee AGENTS.md entero, luego specs/constitution.md y la sección de
specs/008-gastos-V8/tasks.md correspondiente a las tareas de abajo.

Ojo: spec.md, research.md y plan.md de la V8 solo recogen lo que cambia
respecto a la V7 y anteriores. El contrato y el data-model.md vigentes son los
de specs/008-gastos-V8/, completos.

Vamos a trabajar las tareas por rangos.

Para cada una, en este orden:
1. Dime qué vas a hacer, en una frase.
2. Lee los requisitos que la tarea referencia (spec.md de la V8 y, si no
   están, los de la V7 a la V2) y, según toque, plan.md, research.md,
   data-model.md, el contrato o el apartado de DESIGN.md.
3. Impleméntala. Solo eso: nada que no esté en el requisito.
4. Comprueba su criterio de terminación (la línea que empieza por ✓) y
   dime si se cumple o no.
5. Haz el commit con el identificador delante. Sin push.

No pases a la siguiente tarea hasta cerrar la anterior.

Si algo no está especificado, PÁRATE y dímelo. No lo decidas por tu cuenta.

Cuando hayas leído la documentación indicada y entendido cómo debes trabajar,
avísame para que te dé el OK y empecemos.
```

Para cada sesión siguiente, si no hay un prompt específico abajo:

```
Lee AGENTS.md entero, luego specs/constitution.md y la sección de
specs/008-gastos-V8/tasks.md correspondiente a las tareas de abajo.

Trabajamos las tareas [RANGO].

Para cada una, en este orden:
1. Dime qué vas a hacer, en una frase.
2. Lee los requisitos que la tarea referencia y, según toque, plan.md,
   research.md, data-model.md, el contrato o el apartado de DESIGN.md.
3. Impleméntala. Solo eso.
4. Comprueba su criterio de terminación y dime si se cumple o no.
5. Haz el commit con el identificador delante. Sin push.

No pases a la siguiente tarea hasta cerrar la anterior.

Si algo no está especificado, PÁRATE y dímelo. No lo decidas por tu cuenta.

Cuando termines cada tarea y hagas su commit, explícame qué has hecho y por
qué. Es solo informativo: déjame el mensaje y sigue con la siguiente tarea.
```

---

## Sesión 1 · Fase 48, tipos, esquema y configuración (T382–T385)

```
Lee AGENTS.md, specs/constitution.md, la Fase 48 de specs/008-gastos-V8/tasks.md,
los apartados 2.1 a 2.3 y 4 de specs/008-gastos-V8/plan.md, data-model.md §5.1,
§5.6 y §11.4, los componentes nuevos del contrato de la V8 y las decisiones
D-74, D-75 y D-77 de su research.md.

Tareas T382 a T385.

Cosas críticas en esta sesión:
- T382: los códigos y tipos EXACTAMENTE como el contrato de la V8.
- T383 y T384: schema.prisma ANTES de cada migración; el índice parcial y los
  CHECK a mano, como data-model.md. Las migraciones NO tocan filas. Sin reset.
  Al terminar, prisma migrate dev no debe proponer nada más.
- T385: la API NO arranca con brevo sin clave, con production y simulado, ni
  sin URL_PUBLICA. La clave de Brevo nunca va en el .env.

Una tarea cada vez, con su commit.
```

**Al terminar, comprueba tú:**
- Que no hay paquetes nuevos en ningún `package.json`
- Que las dos migraciones nuevas solo añaden (léelas: ningún `UPDATE` ni `DELETE`)
- Tu `.env` con `CORREO_TRANSPORTE=simulado` y `URL_PUBLICA`, sin clave de Brevo

---

## Sesión 2 · Fase 48, correo, enlaces y límites (T386–T389)

```
Lee AGENTS.md, specs/constitution.md, la Fase 48 de specs/008-gastos-V8/tasks.md,
plan.md §2.3, las decisiones D-73 a D-75, D-79 y D-81 de research.md de la V8,
data-model.md §5.6 y DESIGN.md §9.9 y §11.6.

Tareas T386 a T389.

Cosas críticas en esta sesión:
- T386: una sola llamada fetch, 10 s, SIN reintentos. El registro de errores
  NUNCA lleva el enlace, el cuerpo, la clave ni el correo del destinatario.
- T387: textos EXACTOS de §11.6 y el nombre ESCAPADO.
- T388: el secreto solo como SHA-256 en la base; gastar en UNA SOLA sentencia,
  con su prueba de dos a la vez; caducidad con now() de la base; la URL con
  URL_PUBLICA y el secreto en el fragmento, NUNCA con la cabecera Host.
- T389: el límite de RN-002 no cambia.

Una tarea cada vez, con su commit.
```

**Al terminar, comprueba tú:**
- Que en el registro de la API, en desarrollo, solo aparece el enlace en la línea
  del transporte simulado

---

## Sesión 3 · Fase 49, alta, inicio de sesión, verificación y reenvío (T390–T393)

```
Lee AGENTS.md, specs/constitution.md, la Fase 49 de specs/008-gastos-V8/tasks.md,
plan.md §2.3 y §5, RF-016, RF-248, RF-249, RF-251, RF-262 y RN-033 a RN-035 de
la spec de la V8, las rutas /auth/register, /auth/login y /auth/verificacion*
del contrato y la decisión D-78.

Tareas T390 a T393.

Cosas críticas en esta sesión:
- T390: el alta NO emite cookies y envía DESPUÉS de responder. Las pruebas que
  esperaban sesión tras el alta se CAMBIAN, no se borran: el número no baja.
- T391: CORREO_SIN_VERIFICAR SOLO con la contraseña correcta, y ese intento no
  cuenta para RN-002.
- T392: revoca la sesión de la cookie ANTES; un enlace que no vale NO la toca.
- T393: la contraseña incorrecta cuenta como fallido; los límites por cuenta
  cuentan los dos tipos de correo juntos.

Una tarea cada vez, con su commit.
```

**Al terminar, comprueba tú:**
- En desarrollo, date de alta: no entras; abre el enlace del registro de la API
  y entras verificada

---

## Sesión 4 · Fase 49, recuperación, borrado diario y aislamiento (T394–T397)

```
Lee AGENTS.md, specs/constitution.md, la Fase 49 de specs/008-gastos-V8/tasks.md,
RF-250, RF-252 a RF-256, RF-261, CE-026 y CE-028 de la spec de la V8, las rutas
/auth/recuperacion* del contrato, las decisiones D-78 y D-80 y data-model.md
§5.1.

Tareas T394 a T397.

Cosas críticas en esta sesión:
- T394: responde 202 ANTES de buscar la cuenta y ANTES de enviar. Un await del
  envío antes de responder revela por el tiempo quién está registrado. Los cinco
  casos de RF-252, idénticos.
- T395: una contraseña inválida NO gasta el enlace; guardar revoca TODAS las
  sesiones y no abre ninguna; comprobar no gasta.
- T396: el borrado una cuenta CADA VEZ, en su transacción, con la condición
  repetida en el DELETE.
- T397: aislamiento con las rutas nuevas y la comparación de respuestas de
  CE-026.

Para y avísame al hacer el commit de T397: es un punto de control y el revisor
tiene que verla antes de seguir.

Una tarea cada vez, con su commit.
```

**Al terminar, comprueba tú:**
- Pide la recuperación con un correo que no existe y con uno que sí: ves lo mismo
  y tarda lo mismo

---

## Sesión 5 · Fase 50, foco, aviso, sesión, inicio de sesión y alta (T398–T402)

```
Lee AGENTS.md, specs/constitution.md, la Fase 50 de specs/008-gastos-V8/tasks.md,
plan.md §2.5 y DESIGN.md §8.12, §8.13, §8.31, §9.6, §9.8, §10.2, §11.6 y §12.2.
La maqueta specs/008-gastos-V8/maquetas/verificacion-y-recuperacion.html es solo
referencia: manda DESIGN.md.

Tareas T398 a T402.

Cosas críticas en esta sesión:
- T398: los CAMPOS sin contorno y con su borde de 2 px, con teclado y al tocar;
  los botones, chips y enlaces CONSERVAN su contorno. Compruébalo en Chrome real.
- T399: el aviso con role="status" y sin mover el foco.
- T400: el secreto se lee del fragmento y SE QUITA de la dirección; el
  interceptor no intenta renovar ante CORREO_SIN_VERIFICAR.
- T402: el correo va a «Revisa tu correo» en el estado de la navegación, NUNCA
  en la dirección.

Una tarea cada vez, con su commit.
```

**Al terminar, comprueba tú:**
- El foco en una línea en un campo, en el importe y en un desplegable, y el
  contorno en un botón
- Que tras el alta la dirección no lleva tu correo

---

## Sesión 6 · Fase 50, verificación, recuperación, contraseña nueva y rutas (T403–T406)

```
Lee AGENTS.md, specs/constitution.md, la Fase 50 de specs/008-gastos-V8/tasks.md,
plan.md §2.5 (pantallas y rutas) y DESIGN.md §9.8 y §11.6.

Tareas T403 a T406.

Cosas críticas en esta sesión:
- /verificar y /recuperar SIN sinSesionGuard; /revisa-tu-correo y
  /recuperar-contrasena CON él.
- Textos EXACTOS de §11.6; el pie en todas las pantallas nuevas.
- T406: app.routes.spec.ts demuestra que las rutas de antes siguen llegando
  donde llegaban; responsive.spec.ts a 360, 1024 y 1280 px.

Una tarea cada vez, con su commit.
```

**Al terminar, comprueba tú:**
- La recuperación entera en desarrollo, y un enlace ya usado
- Las pantallas nuevas en tu móvil (en desarrollo) y en el ordenador

---

## Sesión 7 · Fase 51, demostración (T407–T409)

```
Lee AGENTS.md, specs/constitution.md, la Fase 51 de specs/008-gastos-V8/tasks.md,
plan.md §2.4, RF-259 a RF-261 y CE-029 de la spec de la V8, la decisión D-82 y
data-model.md §9.

Tareas T407 a T409.

Cosas críticas en esta sesión:
- T407: importes como céntimos ENTEROS escritos como cadena; fechas YYYY-MM-DD
  sin Date para la aritmética; sin recurrentes.
- T408: una transacción; se DETIENE si un correo es de una cuenta normal; solo
  borra cuentas marcadas; NINGUNA contraseña en la salida.
- T409 la hago yo: te doy nombres, correos de example.com y monedas, sin
  contraseñas. Preparas el fichero con marcadores, yo escribo las contraseñas y
  lanzo la carga. Tú lo compruebas con consultas a la base, SIN abrir el fichero.

Para y avísame al hacer el commit de T408: es un punto de control y el revisor
tiene que verla antes de seguir.

Una tarea cada vez, con su commit.
```

**Al terminar, comprueba tú:**
- Que entras con una cuenta de demostración en la web local
- Que `demostracion.local.json` no aparece en `git status`

---

## Sesión 8 · Hallazgos menores de las fases 48 a 51

Antes de publicar. Recorre el registro
`specs/008-gastos-V8/revisiones-v8/menores-V8.md`.

```
Lee AGENTS.md y specs/008-gastos-V8/revisiones-v8/menores-V8.md.

Recorre las filas en estado Pendiente, de una en una. Para cada una, lee el
hallazgo completo en el informe de su columna Informe y:
- si sigue aplicando, corrígelo en un commit propio con el identificador de la
  tarea afectada y la nota (revisión menores), y cambia su Estado a
  «Corregido · <hash corto>»;
- si otra corrección ya lo resolvió, no toques código y cambia su Estado a
  «No aplica · <motivo>»;
- si no estás de acuerdo con el hallazgo, párate y dímelo.

Después ejecuta lint y pruebas, y lanza
node flujo-desarrollo/revisar.mjs verificacion menores, con un máximo de dos
rondas de corrección.
```

---

## Sesión 9 · Fase 52, ensayo y procedimiento (T410–T411)

```
Lee AGENTS.md, specs/constitution.md, la Fase 52 de specs/008-gastos-V8/tasks.md,
plan.md §2.4, §2.6, §3 y §4, el apartado 8 del README.md y las decisiones D-61,
D-63, D-76, D-82 y D-83.

Tareas T410 y T411.

Cosas críticas en esta sesión:
- T410: el ensayo contra el PostgreSQL LOCAL, nunca contra Neon; las 25
  migraciones sobre una base con datos de la V7 sin tocar sus filas; la API con
  una clave ficticia; la carga de demostración con run --rm. Borra todo lo de
  ensayo al terminar.
- T411: la baja de las cuentas de prueba, su comprobación y la copia van ANTES
  de migrar. Ninguna orden con valores reales. Cada paso con su orden exacta y
  su comprobación.

Para y avísame al hacer el commit de T411: es un punto de control, y además lo
tengo que leer yo antes de la sesión 10.
```

**Al terminar:** lees el apartado 8 del `README.md` entero y lo das por bueno.

---

## Sesión 10 · Fase 52, publicación de `v1.2.0-rc.1`, contigo (T412–T416)

```
Lee AGENTS.md, la Fase 52 de specs/008-gastos-V8/tasks.md y el apartado 8 del
README.md.

Tareas T412 a T416. Todas las hago yo. Tú me das cada orden del README.md con
marcadores donde vaya un secreto, compruebas desde fuera lo que puedas y anotas
la constancia que yo te dé, sin la clave de Brevo, contraseñas, la IP ni mi
correo.

- T412: Brevo y el dominio. Comprueba desde fuera que los registros DNS
  responden.
- T413: antes de migrar, doy de baja las dos cuentas de prueba y hago la copia.
- T414: publico v1.2.0-rc.1. Comprueba desde fuera las rutas nuevas y las
  cabeceras. Si un paso del README.md no funciona, corrígelo en esta tarea.
- T415: envío real. Si la redirección de Brevo pierde el fragmento, PARA.
- T416: la demostración en producción.

Antes de sondear el servidor desde fuera, pídeme permiso.
```

**Al terminar, comprueba tú:**
- Que el correo real llegó autenticado y su enlace funciona
- Que producción sirve `v1.2.0-rc.1`
- Que las constancias no llevan clave, contraseñas, IP ni tu correo
- La rama de copia en Neon, y el volcado guardado o borrado

---

## Sesión 11 · Fase 53, validación en producción, contigo (T417–T418)

```
Lee AGENTS.md y la Fase 53 de specs/008-gastos-V8/tasks.md.

Tareas T417 y T418. Las hago yo con mis teléfonos. Tú me recuerdas qué hay que
medir y anotas la constancia, sin datos personales.

- T417: CE-001 con una persona que no conoce la aplicación: el tiempo total, el
  de ir al correo y la diferencia.
- T418: el recorrido con dos cuentas de prueba, que doy de baja al terminar.
```

**Al terminar, comprueba tú:**
- Que la persona observada y las dos cuentas de prueba están dadas de baja

---

## Sesión 12 · Fase 53, cierre (T419–T425)

```
Lee AGENTS.md, specs/constitution.md, la Fase 53 de specs/008-gastos-V8/tasks.md
y plan.md §6.

Tareas T419 a T425. T422 y T425 las hago yo.

Cosas críticas en esta sesión:
- T419: los ocho escenarios de HU-1 y los cuatro de HU-11, con su
  correspondencia anotada.
- T420: CE-005 en navegador real y la auditoría.
- T422: si no hay red con IPv6, no se crean los AAAA y el punto vuelve al
  inventario. No bloquea.
- T423: el inventario pasa a specs/009-gastos-V9/ con git mv en un commit
  propio.

Una tarea cada vez, con su commit.
```

**Al terminar, comprueba tú:**
- Que producción sirve `v1.2.0`
- El inventario en la carpeta de la V9
- **Desde aquí puedes abrir la aplicación a personas usuarias**

---

## Sesión 13 · Hallazgos menores de las fases 52 y 53

Como la sesión 8, con el mismo registro. **Terminada:** sus correcciones no se
publicaron como `v1.2.1`; salen con la `v1.3.0` de la 8.1.

---

# Ampliación 8.1 · «Descubre Punto Claro» (sesiones 14 a 20)

Especificación 8.1.0, aprobada el 2026-12-28 y revisada el mismo día (DP-174 a
DP-179). Fases 54 y 55, tareas T426 a T441. Se publica como `v1.3.0`.

**Qué cambia respecto a las sesiones 1 a 13:**

- **Solo la web, `scripts/demo-video/` y la documentación.** Ni API, ni
  contrato, ni esquema, ni despliegue.
- **Dos herramientas de tu equipo, no del proyecto:** `playwright-cli` y
  `ffmpeg` (instalado en la sesión 14).
- **La sesión de grabación la abres tú** con la cuenta de demostración de la
  asalariada (en euros): el constructor no ve la contraseña.
- **Los clips no entran en `develop` sin tu visto bueno.**
- **Sin música:** puedes borrar `scripts/demo-video/musica.local.mp3`.

---

## Sesiones 14 y 15 · Terminadas

Se hicieron para la primera versión (un vídeo de 30 segundos con música en una
ventana), descartada por DP-179. Siguen valiendo `ffmpeg` (T426) y la sesión de
grabación (T429).

---

## Sesión 16 · Fase 54, retirada, enlace, pestañas y vista (T431–T434)

```
Lee AGENTS.md y la Fase 54 de specs/008-gastos-V8/tasks.md, con DP-179,
plan.md §9 y DESIGN.md §8.32, §9.5, §9.10 y §11.7.

Tareas T431 a T434.

Cosas críticas en esta sesión:
- T431, primero: retira la ventana del vídeo, la ruta /demo, las variantes de
  VentanaComponent, MUSICA.md y su regla de .gitignore. Las demás ventanas no
  cambian. Di cuántas pruebas se van y cuáles. Borra apps/web/public/demo/ sin
  hacer commit: rompía la ruta en nginx.
- T432: un enlace real a /descubre, no un botón.
- T433: las pestañas se prueban sin clips reales; solo el clip elegido tiene
  fuente; con movimiento reducido nada empieza ni avanza solo.
- T434: /descubre con sinSesionGuard, enlaces reales a /registro y a /, y el
  pie.

Una tarea cada vez, con su commit.
```

**Al terminar, comprueba tú:**
- En desarrollo, «Descubre Punto Claro» lleva a la vista con sus cuatro
  pestañas y sus dos enlaces
- Que `/demo` ya no existe y que no hay carpeta `apps/web/public/demo/`

---

## Sesión 17 · Fase 54, guion y montaje de los cuatro clips (T435–T436)

Si la sesión de grabación ha caducado, ten a mano la contraseña de la
asalariada: **la escribes tú** en el navegador que abra el constructor.

```
Lee AGENTS.md, la Fase 54 de specs/008-gastos-V8/tasks.md, plan.md §9.2 y
DESIGN.md §8.32.

Tareas T435 y T436. Si la sesión de grabación ha caducado, para y la guardo yo
de nuevo con las órdenes de scripts/demo-video/README.md. No abras
demostracion.local.json.

Cosas críticas en esta sesión:
- T435: cuatro tramos, uno por pestaña, sin rótulos ni tarjeta de cierre. En la
  grabación solo puede verse la cuenta de demostración.
- T436: montar.mjs sin shell y sin pista de sonido; falla si un clip no cumple
  CE-030. Los ficheros van en apps/web/public/videos/.
- Reinicia ng serve después de crear public/videos/.
- Antes del commit de T436 me enseñas los cuatro clips en la vista. Si pido
  cambios, se hacen en el guion o en DESIGN.md §8.32, nunca editando un clip.

Una tarea cada vez, con su commit.
```

**Al terminar, comprueba tú:**
- Los cuatro clips, vistos en la vista: solo datos de demostración, sin sonido
  ni rótulos, y sin saltos al repetirse

---

## Sesión 18 · Fase 54, comprobación y documentos (T437–T438)

```
Lee AGENTS.md, la Fase 54 de specs/008-gastos-V8/tasks.md y plan.md §6 y §9.3.

Tareas T437 y T438.

Cosas críticas en esta sesión:
- T437: los siete escenarios de HU-12 con su correspondencia; CE-005 en
  navegador real; en la pestaña de red, la portada no pide ningún clip y la
  vista solo el de la pestaña elegida; /descubre al recargar. Lo que solo se
  ve en un teléfono se dice y se deja para T440.
- T438: no borres las evidencias de la 8.0 en plan.md §6.

Al terminar, cierre de la fase 54, con la auditoría.
```

**Al terminar, comprueba tú:**
- La fase 54 aprobada

---

## Sesión 19 · Hallazgos menores de la fase 54

Como la sesión 8, con las filas nuevas de `menores-V8.md`. **Antes de
publicar.**

---

## Sesión 20 · Fase 55, publicación de `v1.3.0`, contigo (T439–T441)

Ten acceso al servidor, tu correo en Gmail y en Outlook, y tus dos teléfonos.

```
Lee AGENTS.md, la Fase 55 de specs/008-gastos-V8/tasks.md, plan.md §9.4 y el
README.md §8.5 y §8.6.

Tareas T439 a T441. Las hago yo. Para antes de cada push y de cada etiqueta.

- Antes de v1.3.0-rc.1, menores-V8.md en un commit.
- Sin migraciones: no hace falta la copia; el paso 8 no se repite; el paso 9
  sí, para ver el botón del correo en Gmail y en Outlook (M-18).
- T439: compruebas desde fuera que /descubre carga al abrirla y al recargar,
  que los MP4 se sirven como video/mp4 con 206 a una petición por rangos, y
  que la portada no pide ninguno.
- T440: te doy el resultado punto por punto, en los dos teléfonos.
```

**Al terminar, comprueba tú:**
- El botón del correo, claro en Gmail y en Outlook
- La vista en tus dos teléfonos
- Que producción sirve `v1.3.0`

---

# Situaciones

## Arreglar hallazgos de revisión

Al constructor, pegando el informe:

```
El revisor ha encontrado esto:

[PEGAR EL INFORME]

Corrige los hallazgos de uno en uno, el más grave primero. Un commit por
hallazgo, con el identificador de la tarea afectada y nota de revisión:

  T394: responde antes de buscar la cuenta (revisión F49)

Si no estás de acuerdo con alguno, dilo antes de tocar nada en lugar de
arreglarlo a medias.
```

## Algo no está especificado

Si el constructor se para y pregunta, la decisión es tuya. Si cambia el alcance
o el diseño:

1. Decide tú qué quieres
2. Actualiza `specs/008-gastos-V8/spec.md` y, según toque, `DESIGN.md`,
   `plan.md`, `data-model.md` o el contrato, **antes** de que escriba el código
3. Dile que continúe

Es el Principio VIII.

## El agente te pide la clave de Brevo, una contraseña, la IP o acceso al servidor

```
No. No tienes acceso al servidor, a Brevo ni a los secretos, y no los
necesitas: dame la orden con un marcador y la completo yo en mi terminal. Si
necesitas saber algo del resultado, te digo qué ha salido sin los valores.
```

## El agente quiere abrir el fichero de demostración

```
No. Ese fichero lleva las contraseñas y no es tuyo. Comprueba la carga con
consultas a la base local.
```

## Pegaste un secreto en la conversación por error

```
Te acabo de pegar un secreto por error. No lo repitas, no lo escribas en
ningún fichero ni constancia, y sigue como si no lo hubieras visto.
```

Después, **cámbialo**: la clave de Brevo se regenera en su panel; una
contraseña de demostración, en el fichero y volviendo a cargar.

## El agente propone otra migración, `prisma migrate reset` o tocar Neon

```
No. La V8 tiene solo las migraciones 24 y 25, que no tocan filas. Neon no se
toca desde tu equipo: todo, también los ensayos, contra el PostgreSQL local.
Dime qué necesitas y por qué, y lo decido yo.
```

## El agente propone YouTube, un reproductor, un carrusel, música o editar un clip a mano

Está descartado en D-84, D-85 y DP-179. Los clips son MP4 propios, sin sonido,
en un `<video>` nativo, y cualquier cambio se hace en el guion o en
`DESIGN.md` §8.32 y se vuelve a grabar.

## El agente quiere el SDK de Brevo, `nodemailer`, una cola u otra dependencia

```
No. Está decidido en D-73 y D-78: una llamada fetch a la API REST de Brevo, sin
reintentos ni cola. Si crees que hace falta, dime por qué y lo decido yo.
```

## El agente envía la recuperación antes de responder, o gasta el enlace al abrirlo

```
Para. La recuperación responde 202 antes de buscar la cuenta y envía después
(D-78), y el enlace solo se gasta con el POST de la página, nunca al abrirlo
(D-75). Vuelve a leer esas dos decisiones y corrígelo.
```

## Algo falla en el servidor

Como en la V7: el constructor no entra. Le cuentas qué ha salido (sin secretos)
y te propone la siguiente orden. Si el `README.md` estaba mal, se corrige en la
tarea en curso.

## Retomar una sesión interrumpida

```
Lee AGENTS.md y la fase correspondiente de specs/008-gastos-V8/tasks.md.

Mira git log para ver qué tareas están hechas. Dime en cuál nos quedamos y
sigue desde la siguiente.
```

## Si notas que el agente se ha perdido

Los síntomas:
- te pide la clave de Brevo, contraseñas o la IP, o quiere abrir el fichero de
  demostración;
- usa Neon para ensayar, o propone otra migración;
- espera al envío antes de responder la recuperación;
- pone el secreto del enlace en la ruta o lo gasta al abrirlo;
- quita el contorno de foco a los botones, o lo deja en los campos;
- inventa textos que no están en `DESIGN.md` §11.6;
- deja de comprobar los criterios.

```
Párate. Vuelve a leer AGENTS.md, CONVENTIONS.md y el apartado 15 de DESIGN.md
antes de seguir.
```

Si persiste, cierra la sesión y abre otra limpia desde la tarea en curso.

---

# Lo que no delegues

Cosas que conviene que compruebes tú, aunque el agente diga que están:

1. **Que ninguna clave, contraseña, IP ni correo** está en el repositorio, en
   un registro, en el `README.md` ni en una constancia.
2. **Que las migraciones 24 y 25 no tocan filas.** Léelas.
3. **Que la recuperación responde lo mismo** con un correo que existe y con uno
   que no, en desarrollo y en producción.
4. **Que no hay dependencias nuevas.**
5. **Los criterios de los tres puntos de control** (T397, T408 y T411).
6. **Que las pruebas pasan de verdad.** Ejecútalas tú:
   `pnpm --filter api test` y `pnpm --filter web test`.
7. **Las contraseñas de demostración**, escritas por ti y en ningún otro sitio.
8. **El procedimiento del `README.md`**, leído entero antes de la sesión 10.
9. **La baja de las cuentas de prueba y la copia** antes de la primera migración
   con datos reales.
10. **El correo real**, autenticado y con el enlace funcionando.
11. **CE-001 con la persona que no conoce la aplicación**, sin ayudarla.
