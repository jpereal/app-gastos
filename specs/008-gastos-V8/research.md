# Investigación y decisiones técnicas — App de Control de Gastos, V8

**Feature:** `008-gastos-v8`
**Versión:** 8.0.0
**Fecha:** 2026-12-21
**Estado:** aprobado por la responsable el 2026-12-21
**Base:** `specs/007-gastos-V7/research.md` v7.1.0, que se apoya en los de la
V6, la V5, la V4, la V3 y la V2
**Documentos de referencia:** `spec.md` v8.0.0 y `decisiones-previas.md`
(DP-153 a DP-173) de esta carpeta, `specs/006-gastos-V6/contracts/openapi.yaml`
v6.0.0, `specs/005-gastos-V5/data-model.md` v5.0.0, `DESIGN.md` 3.6.0 y
`specs/constitution.md` 1.4.0

> **Documento de cambios** (DP-70). Recoge solo las decisiones técnicas nuevas
> de la V8 y las revisiones de las anteriores. Lo que no aparece aquí sigue como
> está en los `research.md` de la V7, la V6, la V5, la V4, la V3 y la V2.
>
> Las fuentes externas se consultaron el 2026-12-21. Donde no se pudo confirmar
> un dato en una fuente primaria, se dice. Los nombres exactos de tablas,
> columnas, rutas y códigos de error que aparecen aquí son orientativos: los
> fijan `data-model.md` y `contracts/openapi.yaml` de esta carpeta.

## Resumen

| ID | Ámbito | Decisión | Principal descartada | Origen |
|---|---|---|---|---|
| D-73 | Envío de correos | API REST de Brevo con el `fetch` de Node 22, **sin dependencia nueva** | SDK `@getbrevo/brevo`; SMTP con `nodemailer` | DP-155, CA-V8-10 |
| D-74 | Transporte del correo | Servicio con dos transportes, `brevo` y `simulado`, elegidos por variable; producción solo admite `brevo` | Simular con un servidor SMTP local | RF-258, CA-V8-10 |
| D-75 | Enlaces de un solo uso | Secreto aleatorio de 256 bits, guardado solo como resumen SHA-256 en una tabla propia, viajando en el **fragmento** de la URL y gastado solo por un `POST` | El secreto en la consulta de la URL y gastado al abrirla | RN-034, RF-248, RF-254, RF-256 |
| D-76 | Seguimiento de Brevo | Anonimizarlo y comprobarlo con un envío de prueba; si Brevo reescribe el enlace, se acepta, con las defensas de D-75 | Pagar Enterprise para quitarlo | CA-V8-09 |
| D-77 | Estado de la cuenta | Fecha de verificación y marca de demostración en `f_usuario` | Deducir la demostración del dominio `example.com` | RN-033, RF-261 |
| D-78 | Respuestas sin fugas | La contraseña se comprueba antes que el estado; la recuperación responde **antes** de enviar | Esperar al envío para responder | RF-251, RF-252, CE-026 |
| D-79 | Límites de envío | Por cuenta, contando los enlaces en la base; por origen de red, en memoria como RN-002 | Todo en memoria; todo en la base | RN-035 |
| D-80 | Borrado de cuentas sin verificar | Nueva tarea del proceso programado, una cuenta cada vez | Un `cron` aparte | RF-250, DP-157 |
| D-81 | Contenido de los correos | Funciones de la API que devuelven asunto, HTML y texto, con el nombre escapado | Plantillas guardadas en Brevo | RF-257, DESIGN §9.9 |
| D-82 | Carga de demostración | Script de TypeScript que se ejecuta con la imagen del migrador; datos deterministas; contraseñas en un fichero ignorado | Una migración; la siembra | RF-259, RF-260, DP-172 |
| D-83 | Dominio del remitente | Autenticar `puntoclaro.es` en Brevo (código, DKIM y DMARC con `p=none` al empezar) | Enviar con un dominio de Brevo | DP-155, CE-027 |

---

## D-73 · Envío por la API REST de Brevo, sin dependencia

**Contexto.** DP-155 elige Brevo. CA-V8-10 deja abierta la vía de envío.

**Hallazgos** (`developers.brevo.com`, consultado el 2026-12-21):

- **API REST:** `POST https://api.brevo.com/v3/smtp/email`, con la clave en la
  cabecera `api-key` y un cuerpo JSON con `sender` (nombre y correo), `to`,
  `subject`, `htmlContent` y `textContent`. Responde `201` con un `messageId`
  ([referencia][brevo-send]). Admite también `tags`, útiles para distinguir
  los dos tipos de correo en el panel.
- **SMTP:** con una clave SMTP distinta de la de la API, puertos 587, 2525 o
  465 ([guía][brevo-smtp]). Desde Node exige una biblioteca, normalmente
  `nodemailer`.
- **SDK oficial:** `@getbrevo/brevo` ([guía][brevo-guia]). Envuelve la misma
  llamada.
- **Límite de la API:** muy por encima del uso previsto
  ([límites][brevo-limits]). El que importa es el del plan gratuito: 300
  correos al día (DP-155).
- Node 22 trae `fetch` y `AbortSignal.timeout()` sin nada que instalar.

**Decisión.**

- **Una sola llamada `fetch` a la API REST.** No se añade ninguna dependencia:
  `AGENTS.md` exige justificar cada una, y aquí ni el SDK ni `nodemailer`
  aportan nada que una llamada no haga.
- **Tiempo máximo de 10 s** por envío. **Sin reintentos:** la persona puede
  pedir otro enlace (RF-249, RF-252), y un reintento automático podría
  saltarse los límites de RN-035.
- **Lo que se registra:** el tipo de correo, el resultado, el `messageId` y el
  identificador de correlación. **Nunca** el enlace, el secreto, el cuerpo del
  correo ni la clave (Principios II y IV). El correo del destinatario tampoco:
  basta con el identificador de la cuenta.
- **Un fallo de Brevo no se muestra a la persona** (D-78): se registra y la
  persona puede volver a pedir el enlace.

[brevo-send]: https://developers.brevo.com/reference/send-transac-email
[brevo-smtp]: https://developers.brevo.com/docs/smtp-integration
[brevo-guia]: https://developers.brevo.com/docs/send-a-transactional-email
[brevo-limits]: https://developers.brevo.com/docs/api-limits

---

## D-74 · Transporte real y simulado

**Contexto.** RF-258: ni el desarrollo ni las pruebas envían correos reales.
Las pruebas e2e, además, necesitan leer el enlace enviado para completar la
verificación y la recuperación.

**Decisión.**

- **Un servicio de correo** con una interfaz y dos transportes, elegidos con la
  variable `CORREO_TRANSPORTE`:
  - **`brevo`:** el de D-73. Exige `BREVO_API_KEY`; si falta, la API **no
    arranca** (Principio II, como el resto de variables obligatorias).
  - **`simulado`:** no envía nada. Guarda los correos en memoria para que las
    pruebas los lean, y en desarrollo escribe en el registro de la API **una
    línea con el enlace**, para poder abrirlo desde el equipo.
- **Con `NODE_ENV=production`, la API no arranca con `simulado`.** Así no hay
  forma de publicar una versión que escriba enlaces en el registro de
  producción.
- **Por defecto, `simulado`.** Las pruebas e2e lo fijan expresamente, como
  `PROCESO_PROGRAMADO_ACTIVO=false` (D-48).
- **Variables nuevas:** `CORREO_TRANSPORTE`, `BREVO_API_KEY`,
  `CORREO_REMITENTE` (`no-responder@puntoclaro.es`) y `URL_PUBLICA` (D-75). Van
  a `.env.example` y a `.env.produccion.example` con valores ficticios; la clave
  real, solo al `.env.produccion` del servidor (D-63).
- **Descartado:** un servidor SMTP local de pruebas (Mailpit o parecido) en
  Docker. Sería un servicio y una dependencia más, y obligaría a usar SMTP.

---

## D-75 · Enlaces de un solo uso

**Contexto.** RN-034 (24 h y 1 h, un solo uso, el nuevo anula al anterior),
RF-248, RF-254, RF-256 y RF-262.

**Hallazgos.**

- **Los secretos en la consulta de una URL** (`?token=…`) acaban en los
  registros de acceso de Caddy, nginx y la API, y pueden viajar en la cabecera
  `Referer`. El **fragmento** (`#…`) no se envía en las peticiones: está
  reservado al navegador ([RFC 9110 §7.1 y §17.11][rfc9110-frag]). El §17.11
  advierte de que sí lo ven el navegador, sus extensiones y los scripts de la
  página, y de que se conserva a través de las redirecciones.
- **Algunos servicios de correo analizan los enlaces** al recibir el correo y
  al pulsarlos, y los reescriben (por ejemplo, Safe Links de Microsoft Defender
  ([documentación][safe-links])). Si abrir el enlace gastara el secreto, un
  análisis así podría gastarlo antes que la persona. No se ha confirmado cómo
  hace cada servicio ese análisis; lo seguro es que abrir el enlace no gaste
  nada.
- La aplicación ya guarda las credenciales de sesión como resumen SHA-256 y
  genera 32 bytes aleatorios para cada una (`refresh.service.ts`,
  `hash.service.ts`, D-10).

**Decisión.**

- **Secreto:** 32 bytes de `crypto.randomBytes`, en `base64url`.
- **En la base solo su resumen SHA-256**, con el mismo servicio que las
  sesiones, en una tabla nueva de enlaces: dueña, tipo (`verificacion` o
  `recuperacion`), resumen único, caducidad, momento de uso y momento de
  anulación. La forma exacta la fija `data-model.md`.
- **La caducidad se calcula en la base**, con `now()` y un intervalo, no con la
  hora del servidor de la API.
- **Gastar el enlace es una sola sentencia atómica:** marca el uso solo si no
  está usado, ni anulado, ni caducado, y devuelve la dueña. Si no devuelve
  nada, el enlace no vale (RF-256). Así, dos peticiones a la vez no pueden
  usarlo dos veces.
- **Crear un enlace anula los anteriores** del mismo tipo y la misma cuenta, en
  la misma transacción.
- **La URL lleva el secreto en el fragmento:**
  `{URL_PUBLICA}/verificar#{secreto}` y `{URL_PUBLICA}/recuperar#{secreto}` (las
  rutas definitivas, en `plan.md`). La web lo lee y lo envía a la API en el
  cuerpo de un `POST`. **Abrir el enlace no gasta nada**: solo lo gasta ese
  `POST`, así que el análisis previo de un servicio de correo no lo invalida.
- **La recuperación necesita dos pasos:** al abrir el enlace, la web comprueba
  con la API que es válido, sin gastarlo, para mostrar el formulario o el aviso
  de RF-256. El secreto solo se gasta al guardar la contraseña.
- **`URL_PUBLICA` es una variable obligatoria.** La dirección de los enlaces
  nunca se deduce de la cabecera `Host` de la petición: alguien podría enviar
  otra y recibir en su servidor el enlace de recuperación de otra persona.
- **Al verificar** se cierra la sesión que hubiera en el navegador (RF-262) y se
  emiten las cookies de la cuenta verificada, como al iniciar sesión.
- **Al recuperar** se revocan todas las sesiones de la cuenta, como al cambiar
  la contraseña (RF-027, RF-255), y no se emiten cookies.

[rfc9110-frag]: https://www.rfc-editor.org/rfc/rfc9110#section-7.1
[safe-links]: https://learn.microsoft.com/en-us/defender-office-365/safe-links-about

---

## D-76 · Seguimiento de clics de Brevo

**Contexto.** CA-V8-09. Los enlaces de los correos llevan un secreto, y Brevo
puede reescribirlos para que pasen por su redirección y contar los clics.

**Hallazgos** (2026-12-21):

- Brevo permite **anonimizar** el seguimiento de aperturas y clics de los
  correos transaccionales desde la configuración de la cuenta. Así no queda
  ligado a cada destinatario ([ayuda de Brevo][brevo-anon]).
- **No se encontró cómo desactivar del todo el seguimiento de clics.** En la
  API, `removeTrackingPixel` solo vale en el plan Enterprise y deja el de clics
  como está ([referencia][brevo-send]).
- **No se ha confirmado si el plan gratuito reescribe los enlaces** de los
  correos transaccionales. Se comprueba con un envío de prueba.
- **Brevo ya ve el contenido de cada correo**, porque es quien lo envía: el
  secreto se le confía en cualquier caso. Su redirección no añade a nadie
  nuevo.

**Decisión.**

- **La responsable activa la anonimización** en la cuenta de Brevo ([R]).
- **Un envío de prueba** comprueba si el enlace llega reescrito y, si es así,
  que la redirección conserva el fragmento y que el enlace funciona.
- **Si Brevo reescribe el enlace, se acepta.** Las defensas de D-75 limitan el
  riesgo: el secreto caduca pronto, sirve una sola vez, solo lo gasta un `POST`
  desde la propia aplicación, y lo que se guarda es su resumen.
- **Si la redirección perdiera el fragmento**, el enlace no funcionaría. Habría
  que llevar el secreto en la ruta (`/verificar/{secreto}`) y aceptar que
  aparezca en los registros de acceso. Se decidiría entonces, con la
  responsable.

[brevo-anon]: https://help.brevo.com/hc/en-us/articles/11643306229906

---

## D-77 · Estado de verificación y cuentas de demostración

**Contexto.** RN-033, RF-250, RF-259 y RF-261.

**Decisión.**

- **`f_usuario` gana dos columnas:**
  - **La fecha y hora de verificación del correo**, vacía mientras la cuenta
    está sin verificar. Una fecha dice más que un sí o un no, y sirve para
    comprobar después cuándo se verificó.
  - **Una marca de cuenta de demostración**, falsa por defecto.
- **La marca se guarda, no se deduce del dominio `example.com`.** Una regla por
  dominio trataría como de demostración a cualquiera que se diera de alta con
  ese dominio, y escondería en una comparación de texto una regla que debe
  verse en el esquema.
- La migración solo añade las columnas: **no marca ni borra cuentas**
  (DP-165). Antes de aplicarla en producción, la responsable ya ha dado de baja
  las dos de prueba.

---

## D-78 · Respuestas que no revelan nada

**Contexto.** RF-021, RF-251, RF-252, CE-026 y el Principio IV.

**Hallazgos.**

- El inicio de sesión ya hace un cálculo de contraseña con un valor aleatorio
  cuando el correo no existe (`auth.service.ts`), para que el tiempo de
  respuesta no revele si la cuenta existe.
- **Llamar a Brevo tarda** de cientos de milisegundos a varios segundos. Si la
  respuesta a la recuperación esperara al envío, el tiempo de respuesta diría si
  el correo tiene una cuenta verificada, aunque el texto fuera el mismo.

**Decisión.**

- **Inicio de sesión:** primero se comprueba la contraseña, igual que ahora.
  Solo si es correcta se mira el estado. Con la cuenta sin verificar se responde
  con un código propio (por ejemplo, `CORREO_SIN_VERIFICAR`), que la web
  convierte en el aviso de §8.31; con la contraseña incorrecta, el error de
  siempre, sin mirar el estado.
- **El reenvío de la verificación** pide de nuevo el correo y la contraseña,
  porque la persona no tiene sesión. Un intento con la contraseña incorrecta
  cuenta como fallido para RN-002, como en el inicio de sesión.
- **La petición de recuperación responde siempre lo mismo y enseguida:** valida
  el formato del correo y el límite de origen de red, responde, y **después**
  busca la cuenta y, si procede, envía. El envío no retrasa la respuesta.
- **El alta también envía después de responder**, por coherencia y para que un
  fallo de Brevo no impida crear la cuenta (spec §5).
- **El envío diferido es una promesa del propio proceso**, con su registro de
  errores, sin cola. Si la API se reinicia en ese momento, el correo se pierde y
  la persona pide otro. Para el uso previsto se acepta.

---

## D-79 · Límites de envío

**Contexto.** RN-035: un correo por minuto y 5 por hora para cada cuenta, y 10
peticiones de envío por hora desde un mismo origen de red.

**Decisión.**

- **Por cuenta, en la base:** cada envío crea una fila en la tabla de enlaces
  (D-75), así que los límites se comprueban contando las filas de esa cuenta
  creadas en el último minuto y en la última hora, con `now()` de la base.
  Sobrevive a un reinicio de la API y no necesita otra tabla.
- **Por origen de red, en memoria**, con el mismo mecanismo que RN-002
  (`throttle.ts`): una ventana de una hora, el origen de red resuelto con
  `TRUST_PROXY` (D-65) y el mismo techo de memoria. Vale porque hay una sola
  réplica (D-67). Un reinicio lo pone a cero; se acepta.
- **Cuentan las peticiones, envíen o no.** Una petición de recuperación con un
  correo sin cuenta cuenta para su origen de red, para que nadie pueda probar
  correos sin límite.
- **La tabla de enlaces se limpia** en el proceso programado (D-80): se borran
  los enlaces caducados hace más de un día. Así se conservan los de la última
  hora, que son los que cuentan para los límites.

---

## D-80 · Borrado de las cuentas sin verificar

**Contexto.** RF-250, DP-157 y el Principio I (1.3.0).

**Decisión.**

- **Dos tareas nuevas en el proceso programado** (D-45), después de las de
  ahora: borrar las cuentas sin verificar y limpiar los enlaces (D-79).
- **Qué cuentas:** sin verificar, que no son de demostración y cuya alta tiene
  más de 7 días, con la hora de la base: `fecha_registro < now() - interval
  '7 days'`.
- **Una cuenta cada vez**, cada una en su transacción, como pide RF-250. Su
  borrado arrastra lo que cuelga de ella, como en la baja (RF-122). Una cuenta
  sin verificar no ha podido entrar, así que no tiene movimientos, categorías
  ni recurrentes; solo sus enlaces.
- **Prueba con dos personas** (CE-028): una cuenta sin verificar de 8 días, una
  de 6 días, una verificada antigua, una de demostración sin fecha de
  verificación y los datos de otra persona. Solo desaparece la primera.

---

## D-81 · Contenido de los correos

**Contexto.** RF-257, DP-171 y `DESIGN.md` §9.9 y §11.6.

**Decisión.**

- **El contenido lo genera la API:** una función por tipo de correo que recibe
  el nombre y el enlace y devuelve el asunto, el HTML y el texto plano, con los
  textos de `DESIGN.md` §11.6.
- **El nombre de la persona se escapa** antes de meterlo en el HTML. Es texto
  que escribe ella, y sin escapar podría inyectar marcado en su propio correo.
- **HTML con los estilos dentro de cada elemento**, en tablas sencillas y sin
  imágenes, como piden los programas de correo.
- **Sin las plantillas de Brevo** (`templateId`): los textos quedan en el
  repositorio, se revisan como el resto y se prueban sin enviar nada.
- **Pruebas:** que el nombre con `<`, `&` o comillas sale escapado; que el
  texto plano lleva el enlace; y que ninguno de los dos incluye la contraseña.

---

## D-82 · Carga de las cuentas de demostración

**Contexto.** RF-259, RF-260, DP-172 y los Principios I, II, III y X.

**Hallazgos.**

- La imagen del migrador (`apps/api/Dockerfile`, etapa `migrador`) parte de la
  etapa de construcción: tiene el código de la API, Prisma y `ts-node`, que ya
  ejecuta la siembra. La imagen de la API no los tiene (D-31).

**Decisión.**

- **Un script de TypeScript junto a la siembra**, que no es una migración ni
  forma parte de ella. Se lanza con la imagen del migrador, cambiando la orden:
  en local, con `pnpm`; en producción, con `docker compose run` sobre el
  servicio `migrador` ([R]). La orden exacta, en `plan.md` y en el `README.md`.
- **Datos de las cuentas** (correo, nombre, apellidos, país, moneda, perfil y
  contraseña) en un fichero JSON **que Git ignora**. El repositorio lleva un
  ejemplo con valores ficticios. En el servidor, el fichero lo crea la
  responsable, con permisos `600`, y se monta solo en esa ejecución.
- **Lo que hace, en una transacción:**
  1. Comprueba que ninguno de los cuatro correos pertenece a una cuenta **que
     no sea de demostración**. Si alguno lo es, **se detiene sin tocar nada**:
     así nunca borra la cuenta de una persona usuaria (Principios I y X).
  2. Borra las cuentas de demostración con esos correos, con todos sus datos
     (RF-260).
  3. Las crea con el correo ya verificado y la marca de demostración, y la
     contraseña con argon2id, con el mismo servicio de la API.
  4. Crea sus categorías propias y sus movimientos.
- **Datos deterministas:** cada perfil tiene su lista de movimientos típicos
  (importe aproximado, categoría del sistema o propia, frecuencia y día del mes)
  y un generador pseudoaleatorio con semilla fija. Con la misma fecha de carga,
  salen los mismos datos.
- **Importes sin coma flotante** (Principio III): se generan como céntimos
  enteros y se escriben como cadena decimal (`'1234.56'`).
- **Fechas como cadenas `YYYY-MM-DD`**, desde el 1 de enero de 2026 hasta «hoy»,
  calculado en la base con la hora de España (D-47).
- **Sin recurrentes** (DP-172).
- **Prueba:** con otra cuenta en la base, cargar dos veces seguidas no la toca;
  y con una cuenta normal que use uno de los cuatro correos, la carga se
  detiene sin cambiar nada (CE-028).

---

## D-83 · Dominio del remitente

**Contexto.** DP-155 y CE-027. Gmail, Yahoo y Microsoft piden que el correo
llegue autenticado con el dominio que figura como remitente.

**Hallazgos.** La ayuda de Brevo guía la autenticación del dominio desde su
página de dominios, con un código propio de Brevo, DKIM y DMARC, y recomienda
autenticarlo antes de crear el remitente ([ayuda][brevo-dominio]). No se ha leído
el artículo entero: los registros exactos los da el panel de Brevo al
autenticar el dominio.

**Decisión.**

- **Se autentica `puntoclaro.es` en Brevo** con los registros que indique su
  panel, creados en DonDominio ([R]).
- **DMARC empieza con `p=none`**, solo para observar. Se endurece cuando se haya
  comprobado que los correos pasan la autenticación. Queda en las decisiones
  aplazadas.
- **El dominio no tiene buzón:** no se crean registros `MX`. Una respuesta a
  `no-responder@puntoclaro.es` no llega a nadie, como dicen los correos (DP-171).
- **CE-027** comprueba que el correo llega autenticado, al menos en Gmail.

[brevo-dominio]: https://help.brevo.com/hc/en-us/sections/12170672459666-Authenticate-your-domain

---

## Revisiones de decisiones anteriores

### D-10 · Rotación de credenciales de sesión — Revisión V8

Sin cambios en la rotación. La recuperación de la contraseña revoca todas las
sesiones de la cuenta, como el cambio de contraseña (D-75). Abrir un enlace con
otra sesión iniciada la cierra como al cerrar sesión (RF-262).

### D-45 · Proceso programado — Revisión V8

Suma dos tareas: borrar las cuentas sin verificar y limpiar los enlaces
(D-80). Siguen dentro de la API, con una réplica (D-67).

### D-48 · Pruebas del proceso programado — Revisión V8

Las tareas nuevas se prueban llamando a sus métodos, como las demás. Las pruebas
e2e fijan además `CORREO_TRANSPORTE=simulado` (D-74).

### D-53 · Migrador — Revisión V8

La imagen del migrador también ejecuta la carga de demostración, con otra orden
(D-82). Lo que hace por defecto no cambia: migrar y sembrar.

### D-63 · Secretos de producción — Revisión V8

`.env.produccion` suma `BREVO_API_KEY`, que es un secreto, y `URL_PUBLICA`,
`CORREO_TRANSPORTE` y `CORREO_REMITENTE`, que no lo son. El fichero con las
contraseñas de demostración es otro secreto del servidor, con permisos `600`
(D-82).

---

## Decisiones aplazadas

Se añaden a las de los `research.md` anteriores.

| Cuestión | Motivo | Cuándo |
|---|---|---|
| Cola de envíos con reintentos | Con el envío diferido y el reenvío por la persona basta (D-78) | Si se pierden correos en la práctica |
| Avisos de Brevo sobre rebotes y quejas (webhooks) | No hacen falta para dos tipos de correo con poco volumen | Por definir |
| DMARC con `p=quarantine` o `p=reject` | Primero hay que comprobar que todo pasa la autenticación (D-83) | Tras unas semanas de envíos |
| Quitar el seguimiento de clics de Brevo | Solo con un plan de pago (D-76) | Por definir |
| Modificación del correo | DP-160 | Por definir |

Siguen las de la V7: publicar automáticamente al etiquetar, copias periódicas
automáticas de producción, avisos de indisponibilidad, `navigator.install()`, y
Angular 22 y `ngx-echarts` 22, que tienen que estar **antes de junio de 2027**
(DP-119).
