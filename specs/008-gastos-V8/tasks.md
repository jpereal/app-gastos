# Tareas — App de Control de Gastos, V8

**Feature:** `008-gastos-V8`
**Versión:** 8.1.0
**Fecha:** 2026-12-28
**Estado:** T382 a T425, aprobadas por la responsable del proyecto el 2026-12-21
y terminadas; T426 a T441 (8.1), aprobadas el 2026-12-28 y revisadas y aprobadas el mismo día (DP-179)
**Documentos de referencia:** `spec.md` v8.1.0, `research.md` v8.1.0,
`plan.md` v8.1.0, `data-model.md` v8.0.0, `contracts/openapi.yaml` v8.0.0 y
`decisiones-previas.md` de esta carpeta; `DESIGN.md` 3.7.0 (3.6.0 hasta T425);
`specs/constitution.md` 1.4.0. Para lo que la V8 no cambia, los documentos de
la V7, la V6, la V5, la V4, la V3 y la V2 (DP-70).

---

## Cómo leer este documento

Cada tarea tiene la forma de las versiones anteriores:

```
- [ ] **T382** [P] · Título de la tarea
  `ruta/al/fichero.ts` · Req: RF-XXX · Dep: T000
  ✓ Criterio comprobable de que está terminada
```

- **[P]** señala que la tarea no depende de la inmediatamente anterior y puede
  abordarse en paralelo o en otro orden dentro de su fase.
- **Req** es el requisito de `spec.md` que satisface. Una tarea sin requisito es
  infraestructura, y cita entre paréntesis la decisión que la justifica
  (Principio VIII).
- **Dep** son las tareas que deben estar terminadas antes. Las de la V1 a la V7
  (T001–T381) se dan por terminadas.
- **✓** es el criterio de terminación.
- **[R]** señala una tarea que **ejecuta la responsable**: en el servidor, en
  Brevo, en DonDominio, en Neon, con un teléfono o con un fichero que contiene
  contraseñas. El agente prepara las órdenes, comprueba desde fuera lo que se
  puede y anota la constancia que ella le dé. Nunca tiene acceso al servidor, a
  Brevo ni a los secretos (S-09, S-11).

**La numeración continúa la de la V7** (DP-154): tareas desde T382 y fases desde
la 48.

| Fase | Al terminarla tienes | Tareas |
|---|---|---|
| 48 · Base | Tipos compartidos, esquema con sus dos migraciones, configuración, módulo de correo, enlaces y límites | T382–T389 |
| 49 · API | Alta sin sesión, verificación, reenvío, recuperación y borrado diario, con las respuestas sin fugas comprobadas | T390–T397 |
| 50 · Web | Foco en una línea, aviso de acceso y las pantallas de verificación y recuperación | T398–T406 |
| 51 · Demostración | Las cuatro cuentas de demostración, cargadas en local | T407–T409 |
| 52 · Procedimiento y publicación | Brevo configurado, la base de producción migrada con copia y la `v1.2.0-rc.1` publicada, con envíos reales y demostración | T410–T416 |
| 53 · Validación y cierre | V8 validada en producción, cerrada y publicada como `v1.2.0` | T417–T425 |
| 54 · «Descubre Punto Claro» (8.1) | El enlace de la portada, la vista con sus pestañas y los cuatro clips grabados y montados, en `develop` | T426–T438 |
| 55 · Publicación de `v1.3.0` (8.1) | La vista y los menores M-14 a M-21 publicados y comprobados en los teléfonos | T439–T441 |

**60 tareas**, 44 de la 8.0 y 16 de la 8.1 (T427, T428 y T430, sustituidas). Ninguna está bloqueada por documentación: el diseño, los textos,
el contrato, el esquema y las decisiones técnicas están cerrados.

**Entorno.** Se desarrolla y se prueba contra el PostgreSQL local de
`docker-compose.yml`, con `CORREO_TRANSPORTE=simulado`: **ni el desarrollo ni
las pruebas envían correos reales** (RF-258). Las migraciones 24 y 25 se crean
y se prueban en local. Neon producción solo se toca desde el servidor, a partir
de T414, con la copia previa de T413. Las pruebas automáticas no se lanzan
nunca contra Neon (DP-126).

**Dependencias:** ninguna nueva (D-73). Si alguna tarea parece necesitar una,
se para y se propone (`AGENTS.md`).

**Secretos.** Ni la clave de Brevo, ni las contraseñas de demostración, ni una
cadena de conexión, ni la IP del servidor se escriben en el repositorio, en una
constancia ni en la conversación con el agente. **El agente no abre el fichero
con las contraseñas de demostración.** Las constancias dicen qué se hizo y qué
se comprobó, sin valores (D-63, D-82).

**Correos de personas.** Las constancias no llevan el correo de la responsable
ni el de nadie: dicen «un correo real de la responsable».

**Pushes y etiquetas** los hace la responsable. El agente no hace push.

---

## Fase 48 · Base

- [ ] **T382** [P] · Tipos compartidos y códigos de error
  `packages/shared/src/api.ts`, `packages/shared/src/usuario.ts`, `apps/api/src/common/error.filter.ts` · Req: RF-248 a RF-256 (contrato 8.0.0, Principio V) · Dep: —
  ✓ `CORREO_SIN_VERIFICAR`, `ENLACE_NO_VALIDO` y `DEMASIADOS_ENVIOS` en la unión de códigos y en el filtro de errores, con `ENLACE_NO_VALIDO` en `410` y `DEMASIADOS_ENVIOS` en `429`; `AltaPendiente`, `EnlacePeticion`, `RecuperacionPeticion` y `NuevaPasswordPeticion` con los campos y formatos del contrato; `UsuarioPerfil` sin cambios; los dos `typecheck` pasan; la prueba del filtro de errores cubre los tres códigos

- [ ] **T383** · Verificación y demostración en `f_usuario` (migración 24)
  `apps/api/prisma/schema.prisma`, `apps/api/prisma/migrations/`, `apps/api/test/esquema.spec.ts` · Req: RN-033, RF-250, RF-259 (D-77; `data-model.md` §5.1, §11.4) · Dep: —
  ✓ `schema.prisma` actualizado antes de migrar; migración `v8_verificacion_correo` creada con `--create-only` y completada a mano con `chk_demostracion_verificada` e `idx_usuario_sin_verificar` parcial, exactamente como `data-model.md` §5.1; **no marca, borra ni modifica filas**; aplicada sobre la base local con datos, sin reset; `prisma migrate dev` no propone ninguna migración más; `esquema.spec.ts` comprueba la restricción, el índice parcial y que una cuenta de demostración sin verificar se rechaza

- [ ] **T384** · Tabla `f_enlace_cuenta` (migración 25)
  `apps/api/prisma/schema.prisma`, `apps/api/prisma/migrations/`, `apps/api/test/esquema.spec.ts` · Req: RN-034, RN-035 (D-75, D-79; `data-model.md` §5.6, §11.4) · Dep: T383
  ✓ Modelo `EnlaceCuenta` y migración `v8_enlaces_cuenta` con la tabla, `chk_enlace_tipo`, `chk_enlace_caducidad`, `uq_enlace_hash` e `idx_enlace_usuario_tipo`, en cascada desde `f_usuario`; `prisma migrate dev` no propone nada más; reconstruida desde una base vacía, las 25 migraciones producen el esquema de `data-model.md` 8.0.0 (Principio VII); `esquema.spec.ts` y `cascada.spec.ts` cubren la tabla y su borrado con la cuenta

- [ ] **T385** [P] · Configuración del correo
  `apps/api/src/config/env.ts`, `.env.example`, `apps/api/test/env.spec.ts` · Req: RF-258 (D-74, D-75) · Dep: —
  ✓ `CORREO_TRANSPORTE` (`simulado` por defecto, solo `brevo` o `simulado`), `BREVO_API_KEY`, `CORREO_REMITENTE` y `URL_PUBLICA` (obligatoria) en la configuración inyectable; la API **no arranca** con `brevo` sin clave, con `NODE_ENV=production` y `simulado`, ni sin `URL_PUBLICA`, con un mensaje que nombra la variable y no muestra valores; `.env.example` con valores ficticios y sus comentarios; pruebas de cada combinación; las pruebas e2e fijan `CORREO_TRANSPORTE=simulado`

- [ ] **T386** · Módulo de correo con sus dos transportes
  `apps/api/src/correo/` · Req: RF-257, RF-258 (D-73, D-74) · Dep: T385
  ✓ Un servicio con la interfaz de envío y dos transportes elegidos por configuración; `brevo`: una llamada `fetch` a `POST https://api.brevo.com/v3/smtp/email` con la cabecera `api-key`, remitente «Punto Claro» y `CORREO_REMITENTE`, `htmlContent`, `textContent` y una etiqueta por tipo, tiempo máximo de 10 s y **sin reintentos**; un error se registra con el tipo, el resultado y la correlación, **nunca con el enlace, el cuerpo, la clave ni el correo del destinatario**; `simulado`: guarda los correos en memoria para las pruebas y en desarrollo escribe una línea con el enlace; pruebas del transporte `brevo` con `fetch` simulado (petición, respuesta `201`, error, tiempo agotado y que el registro no contiene el enlace) y del simulado; sin dependencias nuevas

- [ ] **T387** [P] · Contenido de los correos
  `apps/api/src/correo/plantillas/` · Req: RF-257 (D-81; `DESIGN.md` §9.9, §11.6) · Dep: —
  ✓ Una función por tipo (verificación y recuperación) que recibe el nombre y la URL y devuelve asunto, HTML y texto plano con los textos exactos de `DESIGN.md` §11.6; HTML sin imágenes, con estilos en cada elemento y la forma de §9.9; **el nombre se escapa**; pruebas: los textos de §11.6, un nombre con `<`, `&`, `"` y `'` sale escapado en el HTML, el texto plano lleva el enlace en su propia línea, y ninguno contiene la contraseña ni una etiqueta `<img>`

- [ ] **T388** · Servicio de enlaces
  `apps/api/src/auth/enlaces.repository.ts`, `apps/api/src/auth/enlaces.service.ts` · Req: RN-034, RF-256 (D-75, D-79; `data-model.md` §5.6) · Dep: T384, T385
  ✓ Secreto de 32 bytes de `crypto.randomBytes` en `base64url` (43 caracteres); en la base solo su SHA-256, con `HashService`; crear anula los anteriores del mismo tipo y cuenta en la misma transacción; caducidad calculada en la base (24 h y 1 h, como parámetro); gastar en **una sola sentencia** que devuelve la dueña o nada; comprobar sin gastar; contar los envíos del último minuto y la última hora, de los dos tipos juntos; la URL se construye con `URL_PUBLICA` y el secreto en el fragmento (`/verificar#…`, `/recuperar#…`), **nunca con la cabecera `Host`**; pruebas: gastar una vez, dos gastos a la vez (solo uno gana), caducado, anulado, del otro tipo, comprobar sin gastar, el recuento y que ninguna fila contiene el secreto

- [ ] **T389** [P] · Límite de envíos por origen de red
  `apps/api/src/auth/throttle.ts`, `apps/api/test/` · Req: RN-035 (D-79) · Dep: —
  ✓ Un segundo límite de 10 peticiones de envío por hora y origen de red, con el mismo mecanismo, la misma resolución del origen con `TRUST_PROXY` y el mismo techo de memoria que RN-002, sin cambiar el de RN-002; pruebas: la undécima petición en una hora se rechaza, dos orígenes son independientes, la ventana se libera y el límite de RN-002 sigue como estaba (`auth.throttle.spec.ts` pasa sin cambios)

---

## Fase 49 · API

- [ ] **T390** · Alta sin sesión y envío de la verificación
  `apps/api/src/auth/`, `apps/api/test/auth.registro.spec.ts` · Req: RF-016, RN-033, RN-035 (D-78) · Dep: T382, T386, T387, T388, T389
  ✓ `POST /auth/register` crea la cuenta sin verificar, responde `201` con `AltaPendiente` y **sin cookies**; después de responder crea el enlace y envía el correo de verificación por el transporte; un fallo del envío se registra y no cambia la respuesta ni impide la cuenta; cuenta para el límite de origen de red y responde `429` con `DEMASIADOS_ENVIOS` al superarlo; `EMAIL_YA_REGISTRADO` como antes, también con una cuenta sin verificar (RF-012); las pruebas que esperaban sesión tras el alta se cambian a esta conducta, citando RF-016, sin bajar de número; prueba con el transporte simulado de que llega un correo con un enlace válido

- [ ] **T391** · Inicio de sesión con la cuenta sin verificar
  `apps/api/src/auth/auth.service.ts`, `apps/api/test/auth.login.spec.ts` · Req: RF-251, RN-002 (D-78) · Dep: T383, T390
  ✓ La contraseña se comprueba primero, como ahora (con el cálculo de relleno si el correo no existe); con la contraseña correcta y la cuenta sin verificar, `401` con `CORREO_SIN_VERIFICAR`, sin cookies, y **el intento no cuenta como fallido**; con la contraseña incorrecta, `CREDENCIALES_INVALIDAS` esté o no verificada; una cuenta verificada entra como siempre; pruebas de los cuatro casos y de que seis entradas correctas seguidas en una cuenta sin verificar no llegan a `429`

- [ ] **T392** · Verificación del correo
  `apps/api/src/auth/`, `apps/api/test/` · Req: RF-248, RF-256, RF-262, RN-033 (D-75) · Dep: T388, T390
  ✓ `POST /auth/verificacion` con `EnlacePeticion`: si la petición trae la cookie de una sesión, la revoca primero; gasta el enlace de tipo verificación, pone `correo_verificado_en`, emite las cookies y responde `UsuarioPerfil`; un enlace que no vale responde `410` con `ENLACE_NO_VALIDO` **sin tocar la sesión que hubiera**; pruebas: verificación correcta con sesión abierta después, segundo uso, caducado, anulado por un reenvío, uno de recuperación usado aquí, con la cookie de otra cuenta (queda revocada y se entra en la verificada) y que `correo_verificado_en` no vuelve a `NULL`

- [ ] **T393** · Reenvío de la verificación
  `apps/api/src/auth/`, `apps/api/test/` · Req: RF-249, RN-002, RN-034, RN-035 (D-78, D-79) · Dep: T391, T392
  ✓ `POST /auth/verificacion/reenvio` con correo y contraseña; contraseña incorrecta: `401` `CREDENCIALES_INVALIDAS` y cuenta como fallido para RN-002; correcta y sin verificar: crea un enlace que anula el anterior, responde `202` y envía después; ya verificada: `202` sin enviar nada; límites: por cuenta un envío por minuto y cinco por hora (contando el de la verificación del alta) y por origen de red, con `429` `DEMASIADOS_ENVIOS`; pruebas de cada caso y de que el primer enlace deja de valer

- [ ] **T394** · Petición de recuperación
  `apps/api/src/auth/`, `apps/api/test/` · Req: RF-252, RF-253, RF-261, RN-034, RN-035 (D-78) · Dep: T388, T389, T390
  ✓ `POST /auth/recuperacion` valida el formato del correo (`400` si no lo es), cuenta para el límite de origen de red y **responde `202` antes de buscar la cuenta**; después, solo con una cuenta verificada, que no es de demostración y dentro de los límites de RN-035, crea un enlace de recuperación (que anula el anterior) y lo envía; en los demás casos no crea enlace ni envía nada; pruebas: los cinco casos de RF-252 dan el mismo estado, cuerpo y cabeceras, y solo el primero produce un correo en el transporte simulado

- [ ] **T395** · Comprobación del enlace y contraseña nueva
  `apps/api/src/auth/`, `apps/api/test/` · Req: RF-254, RF-255, RF-256, RF-262, RN-001 (D-75) · Dep: T394
  ✓ `POST /auth/recuperacion/comprobacion`: `204` si el enlace vale, **sin gastarlo**, revocando la sesión de la cookie y borrando las cookies si la había; `410` si no vale, sin tocar la sesión; `POST /auth/recuperacion/password`: valida la contraseña con RN-001 **antes** de gastar el enlace (`400` deja el enlace válido), la guarda aunque coincida con la anterior, gasta el enlace, revoca todas las sesiones con `revocarTodosDeUsuario` y borra las cookies, sin abrir sesión; pruebas: comprobar dos veces sigue valiendo, contraseña inválida y después válida con el mismo enlace, misma contraseña que la anterior, sesiones de dos dispositivos revocadas, segundo uso, caducado y el enlace de verificación usado aquí

- [ ] **T396** · Borrado de las cuentas sin verificar y limpieza de los enlaces
  `apps/api/src/proceso-programado/`, `apps/api/test/proceso-programado.spec.ts` · Req: RF-250, RN-033, CE-028 (D-80; `data-model.md` §5.1, §5.6) · Dep: T384, T390
  ✓ Dos tareas nuevas tras las de ahora, con su registro y su correlación; borrado de las cuentas sin verificar de más de 7 días, que no son de demostración, **una a una y en su propia transacción**, con la condición repetida en el borrado y el plazo como parámetro; limpieza de los enlaces caducados hace más de un día; probadas llamando a sus métodos (D-48); prueba con dos personas: una sin verificar de 8 días (se borra con sus enlaces), una de 6 días, una verificada antigua, una de demostración y los datos de otra persona (no cambian); un enlace de la última hora no se limpia; repetir el proceso no tiene efecto

- [ ] **T397** · Aislamiento y respuestas sin fugas
  `apps/api/test/aislamiento.spec.ts`, `apps/api/test/` · Req: CE-026, CE-028, CE-004, RF-261 (Principios I y IV) · Dep: T391, T392, T393, T394, T395, T396
  ✓ **Punto de control.** `aislamiento.spec.ts` incluye las rutas nuevas: un enlace de la cuenta A no verifica ni cambia la contraseña de la cuenta B, y ninguna ruta nueva acepta un identificador de persona; **CE-026**: comparación automática de las respuestas de la recuperación en sus cinco casos y del inicio de sesión con contraseña incorrecta en una cuenta verificada, sin verificar e inexistente (estado, cuerpo salvo la correlación y cabeceras); ninguna respuesta ni registro contiene un secreto de enlace (búsqueda en el registro capturado durante las pruebas); una cuenta de demostración nunca recibe un correo; las suites completas de la API, `pnpm lint` y el `typecheck` pasan

---

## Fase 50 · Web

- [ ] **T398** [P] · Foco de los campos en una sola línea
  `apps/web/src/styles.css`, `apps/web/src/app/shared/form-field/`, `apps/web/src/app/shared/selector/`, `apps/web/src/app/shared/campo-fecha/`, campos compuestos de `features/movimientos/` · Req: — (DP-162; `DESIGN.md` §8.12, §8.13, §10.2) · Dep: —
  ✓ Los campos de texto, los compuestos (importe, descripción y buscador) y el campo cerrado de los desplegables y del calendario muestran el foco **solo con su borde de 2 px** en `tinta` (`destructivo` con error), sin el contorno de `:focus-visible`, al tocar y con teclado; botones, chips, enlaces, pestañas e interruptores conservan el contorno de §10.2; sin valores arbitrarios; `estilos.spec.ts` y las pruebas de los componentes cubren los dos grupos; comprobado en Chrome real con teclado y ratón en el inicio de sesión, el alta de un movimiento y la hoja de filtros, con constancia
  - *Constancia (2026-12-22):* comprobado en Chrome real (`playwright-cli --browser=chrome`) con teclado (`Tab`) y ratón en `/login` (campo de correo con `outlineStyle: none` y borde `2px` en `tinta`; botón «Entrar» conserva contorno `2px solid` en `tinta` con `:focus-visible`), `/movimientos/nuevo` (campos compuestos de importe y descripción y campo de fecha con `outline: none` y borde `2px` sin contorno interior ni exterior) y la hoja de filtros a 360 px (`app-selector` con `outline: none` y borde `2px`).

- [ ] **T399** [P] · Iconos y aviso de acceso
  `apps/web/src/app/shared/iconos.ts`, `apps/web/src/app/shared/aviso-acceso/` · Req: RF-249, RF-251, RF-255 (`DESIGN.md` §8.31, §12.2) · Dep: —
  ✓ `envelope-simple`, `check-circle` y `warning-circle` copiados de Phosphor regular en la constante, con su prueba; componente con icono decorativo en su celda, título, texto, acción opcional (botón secundario de 44 px —40 px hasta la corrección M-21 del 2026-12-28— con «Enviando…» y bloqueo mientras envía, y estado deshabilitado), `role="status"` y sin mover el foco al aparecer; pruebas de las cuatro variantes de §8.31

- [ ] **T400** · Servicio de sesión y lectura del enlace
  `apps/web/src/app/core/auth/auth.service.ts`, `apps/web/src/app/features/auth/enlace.ts` · Req: RF-016, RF-248 a RF-256, RF-262 (D-75) · Dep: T382
  ✓ `registrar` devuelve `AltaPendiente` y **no hidrata la sesión**; `verificar` hidrata la sesión como el inicio de sesión; `reenviarVerificacion`, `pedirRecuperacion`, `comprobarRecuperacion` y `guardarPasswordRecuperada` según el contrato, y las dos últimas, como `verificar`, limpian antes el estado de sesión de la web; la lectura del enlace toma el secreto del fragmento, lo valida con el formato del contrato y **lo quita de la dirección** con `history.replaceState`; el interceptor de renovación no intenta renovar ante el `401` de `CORREO_SIN_VERIFICAR`; pruebas de cada método, de la lectura (con fragmento válido, vacío y mal formado) y de que tras leerlo la dirección no contiene el secreto

- [ ] **T401** · Inicio de sesión: recuperación, avisos y reenvío
  `apps/web/src/app/features/auth/login.component.ts` · Req: RF-249, RF-251, RF-252, RF-255 (`DESIGN.md` §8.31, §9.6, §11.6) · Dep: T399, T400
  ✓ Enlace «¿Has olvidado tu contraseña?» bajo la contraseña, que lleva a la petición con el correo escrito en el estado de la navegación; con `CORREO_SIN_VERIFICAR`, el aviso de cuenta sin verificar en el sitio del mensaje de error, con «Reenviar el enlace» y sus estados (enviado y límite superado), usando el correo y la contraseña escritos; al llegar desde la recuperación, el aviso de contraseña cambiada encima del primer campo; textos de §11.6; tecla de acción como hasta ahora; pruebas de cada estado

- [ ] **T402** · Alta y «Revisa tu correo»
  `apps/web/src/app/features/auth/registro.component.ts`, `apps/web/src/app/features/auth/revisa-correo/`, `apps/web/src/app/app.routes.ts` · Req: RF-016, RF-237, RF-242 (`DESIGN.md` §9.8, §11.6) · Dep: T399, T400
  ✓ Al terminar el alta, navega a `/revisa-tu-correo` con el correo en el estado de la navegación, **nunca en la dirección**; la pantalla de estado de §9.8 con su icono, sus dos párrafos, el correo en `tinta` y peso 600, el botón secundario «Ir a iniciar sesión» y el pie; abierta sin venir del alta, lleva al inicio de sesión; ruta con `sinSesionGuard`; pruebas de la navegación, del contenido y de la entrada directa

- [ ] **T403** · Verificación desde el enlace
  `apps/web/src/app/features/auth/verificacion/`, `apps/web/src/app/app.routes.ts` · Req: RF-248, RF-256, RF-262 (`DESIGN.md` §9.8, §11.6) · Dep: T400
  ✓ Ruta `/verificar` **sin `sinSesionGuard`**; muestra «Comprobando el enlace…», lee el enlace (T400) y lo envía; si vale, entra en la pantalla principal con la notificación «Correo verificado. Ya estás dentro.»; si no vale o el fragmento falta o está mal formado, la pantalla «Este enlace ya no vale» de verificación con su botón; el pie; pruebas: correcta, que no vale, sin fragmento, con una sesión previa (acaba en la cuenta verificada) y que la dirección final no contiene el secreto

- [ ] **T404** · Petición de recuperación
  `apps/web/src/app/features/auth/recuperacion/`, `apps/web/src/app/app.routes.ts` · Req: RF-252, RF-237, RF-242 (`DESIGN.md` §9.8, §11.6) · Dep: T400
  ✓ Ruta `/recuperar-contrasena` con `sinSesionGuard`; formulario con el correo (precargado si llega desde el inicio de sesión), validación de formato, tecla de acción `go` en móvil y botón «Enviar el enlace» con «Enviando…»; tras enviar, «Petición enviada» en la misma pantalla, sin repetir el correo, con «Ir a iniciar sesión» y «Pedir otro enlace»; el pie; el enlace «¿Te has acordado? Iniciar sesión»; pruebas del formulario, la respuesta única y la vuelta a pedir

- [ ] **T405** · Contraseña nueva
  `apps/web/src/app/features/auth/nueva-password/`, `apps/web/src/app/app.routes.ts` · Req: RF-254, RF-255, RF-256, RF-262, RN-001 (`DESIGN.md` §9.8, §11.6) · Dep: T400, T401
  ✓ Ruta `/recuperar` **sin `sinSesionGuard`**; lee el enlace y lo comprueba: si vale, el formulario con un campo de contraseña con botón de mostrar, la ayuda de RN-001, validación como en el alta, tecla de acción `go` y «Guardar la contraseña» con «Guardando…»; al guardar, al inicio de sesión con el aviso de contraseña cambiada; si no vale, la pantalla «Este enlace ya no vale» de recuperación con «Pedir otro enlace» y «Ir a iniciar sesión»; el pie; pruebas: enlace válido, que no vale, contraseña inválida que no sale del formulario, guardado correcto y sesión previa

- [ ] **T406** · Rutas y vistas de las pantallas nuevas
  `apps/web/src/app/app.routes.spec.ts`, `apps/web/src/app/responsive.spec.ts` · Req: RF-237, RF-242, CE-005 (Principio VI) · Dep: T401, T402, T403, T404, T405
  ✓ `app.routes.spec.ts` comprueba las cuatro rutas nuevas, sus guardianes (con y sin sesión) y que las anteriores siguen llegando donde llegaban; `responsive.spec.ts` amplía el inicio de sesión con sus avisos y las pantallas nuevas a 360, 1024 y 1280 px; ninguna pantalla con sesión muestra el pie; las suites completas de la web, `pnpm lint`, el `typecheck` y `node scripts/comprobar-tokens.mjs` pasan

---

## Fase 51 · Demostración

- [ ] **T407** [P] · Perfiles y generador de la demostración
  `apps/api/prisma/demostracion/perfiles.ts`, `apps/api/prisma/demostracion/generador.ts` · Req: RF-259 (D-82, Principio III) · Dep: —
  ✓ Cuatro perfiles (estudiante, asalariada que vive sola, familia y autónomo) con sus movimientos típicos de gasto e ingreso (importe aproximado en céntimos enteros, categoría del sistema por su código o propia, frecuencia y día) y sus categorías propias; generador pseudoaleatorio con semilla fija por perfil; fechas `YYYY-MM-DD` del 1 de enero de 2026 al día dado, sin `Date` para la aritmética (D-47); importes como cadena decimal; sin recurrentes; pruebas: con la misma fecha salen los mismos datos, todos los meses tienen movimientos, ningún importe es cero ni pasa por coma flotante, y todas las categorías del sistema usadas existen en el catálogo

- [ ] **T408** · Script de carga de la demostración
  `apps/api/prisma/demostracion/cargar.ts`, `apps/api/package.json`, `demostracion.example.json`, `.gitignore`, `apps/api/test/` · Req: RF-259, RF-260, RF-261 (D-77, D-82, Principios I, II y X) · Dep: T383, T407
  ✓ **Punto de control.** Lee el fichero de `DEMOSTRACION_FICHERO` (correo de `example.com`, nombre, apellidos, país, moneda, perfil y contraseña de cada cuenta) y en **una transacción**: si alguno de los correos es de una cuenta **que no es de demostración**, se detiene sin cambiar nada y lo dice sin mostrar el correo; borra las cuentas de demostración con esos correos; las crea verificadas, con la marca y la contraseña en argon2id con el servicio de la API; crea sus categorías propias y sus movimientos hasta «hoy» en hora de España, calculado en la base; orden `pnpm --filter api demostracion`; `demostracion.example.json` con valores ficticios; `.gitignore` con `demostracion.local.json` y `demostracion.json`; el script **nunca escribe una contraseña** en la salida; pruebas contra la base local: dos cargas seguidas con otra cuenta en la base (la otra no cambia, las cuatro se recrean), una cuenta normal con uno de los correos (nada cambia), sin recurrentes y totales exactos al céntimo con la base

- [ ] **T409** [R] · Cuentas de demostración en local
  `demostracion.local.json` (ignorado), base local · Req: RF-259, CE-029 · Dep: T408
  ✓ La responsable facilita al agente los nombres, apellidos, países, monedas (una distinta del euro) y correos de `example.com` de las cuatro cuentas, **sin las contraseñas**; el agente prepara el fichero con contraseñas de marcador; **la responsable escribe las contraseñas** en `demostracion.local.json` y lanza la carga; el agente comprueba con consultas a la base local, sin abrir el fichero, que hay cuatro cuentas verificadas y marcadas con movimientos en todos los meses desde enero de 2026; la responsable entra con una de ellas en la web local y ve los datos; constancia sin contraseñas
  - Constancia (2026-12-22): `demostracion.local.json` preparado con marcadores y completado por la responsable (sin contraseñas en el repositorio ni en esta constancia). Carga ejecutada hasta `2026-12-22`. Comprobado mediante consultas `SELECT` contra la base local —sin abrir `demostracion.local.json` una vez completado por la responsable— que existen 4 cuentas verificadas (`correo_verificado_en IS NOT NULL`) y marcadas (`es_demostracion = true`), con 12 meses distintos desde enero de 2026, 3 categorías propias cada una y 0 recurrentes (`joaqmartin@example.com` AD/EUR: 300 mov., `martina_garcia@example.com` ES/EUR: 222 mov., `silva.enrique@example.com` EC/MXN: 183 mov., `manu_contre89@example.com` ES/EUR: 209 mov.). Verificado también por la responsable iniciando sesión en la web local.

---

## Fase 52 · Procedimiento y publicación

- [ ] **T410** · Ficheros de entorno y ensayo local de la V8
  `.env.produccion.example`, `docker-compose.completo.yml` · Req: RF-258, RF-240 (D-63, D-74, D-82; `plan.md` §2.6) · Dep: T397, T406, T408
  ✓ `.env.produccion.example` con `CORREO_TRANSPORTE=brevo`, `CORREO_REMITENTE`, `URL_PUBLICA` y una `BREVO_API_KEY` ficticia; la composición completa con `URL_PUBLICA` y `simulado`; ensayo de la composición de producción **contra el PostgreSQL local**, como T349: el migrador aplica las 25 migraciones sobre una base con datos de la V7 sin errores ni cambios en sus filas; la API arranca con `brevo` y una clave ficticia, y un alta responde `201` aunque el envío falle (el registro lo dice sin el enlace); con `simulado` y `NODE_ENV=production` no arranca; la carga de demostración funciona con `run --rm` montando un fichero de ensayo, con la orden de `plan.md` §2.4; todo lo de ensayo se borra al terminar; constancia anotada

  Constancia (2026-12-24): `.env.produccion.example` actualizado con `CORREO_TRANSPORTE=brevo`, `BREVO_API_KEY` ficticia, `CORREO_REMITENTE=no-responder@puntoclaro.es` y `URL_PUBLICA=https://puntoclaro.es`. `docker-compose.completo.yml` actualizado con `CORREO_TRANSPORTE=simulado`, `CORREO_REMITENTE=no-responder@puntoclaro.es`, `URL_PUBLICA=http://localhost:8080` y `NODE_ENV=development` (manteniendo `CATALOGOS_MAX_AGE: ${CATALOGOS_MAX_AGE}`), ya que `env.ts` impide arrancar con `NODE_ENV=production` y `CORREO_TRANSPORTE=simulado` y `simulado.transporte.ts` solo escribe el enlace en el registro con `NODE_ENV=development`; verificado arranque y `/api/health` en `200` en `http://localhost:8080`. Ensayo de producción (`VERSION=ensayo`, `DOMINIO=localhost`) contra base temporal local `ensayo_v8` con datos de la V7 (23 migraciones previas, 1 usuario y 1 movimiento): el migrador aplicó las migraciones 24 y 25 hasta 25/25 sin errores ni cambios en las filas existentes; la carga de demostración con `run --rm` montando un fichero de ensayo cargó las 4 cuentas (`300`, `222`, `183` y `209` movimientos) sin tocar la cuenta V7; con `NODE_ENV=production` y `CORREO_TRANSPORTE=simulado` la API rechazó arrancar (`exit 1`); con `brevo` y clave ficticia, `/api/health/ready` respondió `200` y `POST /api/auth/register` devolvió `201` registrando el fallo `HTTP_401` de Brevo sin exponer el enlace, el cuerpo, la clave ni el correo. Contenedores, volúmenes, imágenes `puntoclaro-*:ensayo`, base `ensayo_v8` y ficheros temporales eliminados al terminar, y `docker compose up -d` restaurado.

- [ ] **T411** · Procedimiento de la V8 en el `README.md`
  `README.md` · Req: CE-027, CE-021 (DP-139, DP-165, D-61, D-76, D-82, D-83; `plan.md` §3) · Dep: T410
  ✓ **Punto de control.** El apartado 8 suma, sin cambiar lo que funciona: Brevo y la autenticación del dominio (§3.1 del plan), el paso previo a la primera publicación de la V8 (baja de las cuentas de prueba con la aplicación, comprobación en la consola de Neon y copia de §8.7), las variables nuevas, la carga de la demostración con su fichero de permisos `600`, la comprobación de un envío (autenticación en las cabeceras, si Brevo reescribe el enlace y si funciona) y la vuelta atrás a la `v1.1.0` con su advertencia; cada paso dice qué hace, la orden exacta y cómo se comprueba; ninguna orden lleva valores reales; **la responsable lo lee y lo da por bueno antes de T412**

- [ ] **T412** [R] · Brevo y autenticación del dominio
  Brevo, DonDominio · Req: CE-027 (DP-155, D-76, D-83) · Dep: T411
  ✓ La responsable crea la cuenta de Brevo, autentica `puntoclaro.es` con los registros de su panel (DMARC con `p=none`), crea el remitente «Punto Claro» `no-responder@puntoclaro.es` y activa la anonimización del seguimiento de los transaccionales; el agente comprueba desde fuera que los registros de DNS responden y anota cuáles son, sin valores secretos; el panel de Brevo da el dominio por autenticado; constancia anotada

  Constancia (2026-12-27): La responsable crea la cuenta de Brevo (plan gratuito), genera la clave API restringida a envíos transaccionales/SMTP (guardada fuera del repositorio), crea el remitente «Punto Claro» (`no-responder@puntoclaro.es`), activa la anonimización del seguimiento de transaccionales y autentica `puntoclaro.es` en DonDominio. Comprobado desde fuera con `Resolve-DnsName` que responden: `puntoclaro.es` (`TXT` de verificación de Brevo), `_dmarc.puntoclaro.es` (`TXT` con `v=DMARC1; p=none; rua=mailto:rua@dmarc.brevo.com`), `brevo1._domainkey.puntoclaro.es` (`CNAME` → `b1.puntoclaro-es.dkim.brevo.com`) y `brevo2._domainkey.puntoclaro.es` (`CNAME` → `b2.puntoclaro-es.dkim.brevo.com`). Panel de Brevo marca el dominio como autenticado.

- [ ] **T413** [R] · Baja de las cuentas de prueba y copia antes de migrar
  Aplicación publicada, Neon, equipo de la responsable · Req: CE-021 (DP-165, D-61, Principio X) · Dep: T411
  ✓ La responsable da de baja las dos cuentas de prueba de producción con la propia aplicación y comprueba en la consola de Neon que `f_usuario` no tiene filas; hace la rama de Neon y el volcado de §8.7, y lo guarda con cuidado; constancia con el número de cuentas antes y después y el nombre de la rama, sin datos personales

  Constancia (2026-12-27): Las dos cuentas de prueba previas (DP-165, existentes el 2026-12-21) fueron eliminadas por la responsable mediante `DELETE` directo en la base de datos entre el 2026-12-21 y el 2026-12-23, antes de iniciar T413 y antes de la copia en Neon (desviación respecto al método previsto de baja desde la aplicación, valorada y asumida con la responsable por tratarse de cuentas de prueba sin datos reales; la baja desde la aplicación en producción se verificó posteriormente en T415). Por ello, al comprobar `f_usuario` en el editor SQL de Neon durante T413 ya devolvió `0` filas (`2` cuentas previas al borrado → `0` después). Creada en Neon la rama `copia-antes-v1.2.0-rc.1` desde producción y realizado el volcado externo `copia-antes-v1.2.0-rc.1.dump` mediante `pg_dump -Fc` en `$env:USERPROFILE\copias-puntoclaro` (fuera del repositorio), guardado con cuidado.

- [ ] **T414** [R] · Publicación de `v1.2.0-rc.1`
  Servidor · Req: RF-240 (D-59; `README.md` §8) · Dep: T412, T413
  ✓ La responsable añade las variables nuevas a `.env.produccion`, crea y sube la etiqueta `v1.2.0-rc.1` y la publica siguiendo el `README.md`; el migrador aplica las migraciones 24 y 25; `/api/health/ready` responde `200`; el agente comprueba desde fuera la portada, las rutas nuevas (`/recuperar-contrasena` y `/revisa-tu-correo` cargan; `/verificar` sin enlace muestra el aviso) y las cabeceras de siempre; si un paso del `README.md` no funciona tal cual, se corrige en esta tarea; constancia anotada

  Constancia (2026-12-27): La responsable añade las variables de la V8 a `/opt/puntoclaro/.env.produccion`, crea y sube la etiqueta `v1.2.0-rc.1` y la publica siguiendo `README.md` §8. El migrador aplica las migraciones 24 y 25, y `https://puntoclaro.es/api/health/ready` responde `200` (`{"estado":"ok","bbdd":"ok"}`). Comprobado desde fuera: redirecciones `301` de `http://puntoclaro.es/ruta-prueba` y `https://www.puntoclaro.es/ruta-prueba` hacia `https://puntoclaro.es/ruta-prueba`; `200` en `/` y `/api/health` con `Strict-Transport-Security: max-age=31536000` y sin `Server`, `Via` ni `X-Powered-By`; y en Chrome (`playwright-cli`), que cargan la portada, `/recuperar-contrasena` («Recupera tu contraseña»), `/revisa-tu-correo` (redirige a `/login` sin estado de navegación, como está especificado) y `/verificar` sin enlace (muestra «Este enlace ya no vale»). El procedimiento del `README.md` §8 funcionó sin necesidad de correcciones.

- [ ] **T415** [R] · Envío real y seguimiento de Brevo
  Aplicación publicada · Req: CE-027, RF-248, RF-252 a RF-255 (D-76, D-83) · Dep: T414
  ✓ Con un correo real de la responsable: alta, el correo de verificación llega con el remitente de RF-257, el texto de §11.6 y, en sus cabeceras, DKIM y DMARC superados; se anota si el enlace llega reescrito por Brevo y, en ese caso, que la redirección conserva el fragmento; el enlace verifica y entra; recuperación de la contraseña con su correo y su enlace, que cambia la contraseña y cierra la sesión abierta en otro dispositivo; se anota si aparece el pie de Brevo; constancia con los proveedores de correo comprobados (al menos Gmail), sin el correo de la responsable. **Si la redirección pierde el fragmento, se para** y se decide con la responsable (D-76)

  Constancia (2026-12-27): Probado en producción (`https://puntoclaro.es`) con cuentas reales de la responsable en **Outlook** y **Gmail** (sin anotar las direcciones). En ambos proveedores: el alta envió el correo de verificación con remitente `Punto Claro <no-responder@puntoclaro.es>` y el texto de §11.6; en las cabeceras, SPF, DKIM (`s=brevo1`, `d=puntoclaro.es`) y DMARC (`header.from=puntoclaro.es`) superados (`PASS`); los enlaces llegaron reescritos por el seguimiento de Brevo pero la redirección conservó el fragmento (`#...`), verificando la cuenta y entrando sin error; la recuperación de contraseña envió su correo con el texto de §11.6, cambió la contraseña y cerró la sesión abierta en otro dispositivo/navegador; no apareció pie de Brevo en ningún correo. Cuentas de prueba dadas de baja al terminar. *(Nota observada en el cliente de escritorio de Outlook: el texto de los botones del correo se muestra con el color de enlace por defecto sobre el fondo oscuro del botón).*

- [ ] **T416** [R] · Carga de la demostración en producción
  Servidor · Req: RF-259, CE-029 (D-82) · Dep: T409, T414
  ✓ La responsable crea `/opt/puntoclaro/demostracion.json` con permisos `600` y lanza la carga con la orden del `README.md`; la carga termina sin error; entra en `https://puntoclaro.es` con una de las cuentas y ve movimientos de todos los meses desde enero de 2026; pedir la recuperación con uno de esos correos responde como siempre y no envía nada (el panel de Brevo no registra ese envío); constancia sin contraseñas

  Constancia (2026-12-27): La responsable crea `/opt/puntoclaro/demostracion.json` con permisos `600` (sin contraseñas en el repositorio ni en esta constancia) y ejecuta la carga en producción con el contenedor `migrador` de `v1.2.0-rc.1` siguiendo `README.md` §8.5.8, terminando sin error. Comprobado entrando en `https://puntoclaro.es` que las cuentas muestran movimientos en todos los meses desde enero de 2026, y que al pedir la recuperación de contraseña con una de ellas responde con el comportamiento habitual sin realizar ningún envío en Brevo.

---

## Fase 53 · Validación y cierre

- [ ] **T417** [R] · Observación de CE-001 con verificación
  Aplicación publicada · Req: CE-001 (DP-158) · Dep: T415
  ✓ En un teléfono físico, desde la portada de `https://puntoclaro.es`, una persona que no conoce la aplicación, sin cuenta previa y sin ayuda, crea su cuenta, verifica el correo y registra su primer movimiento; se anotan el tiempo total, el tiempo entre enviar el alta y abrir el enlace, y la diferencia, que es la medida de CE-001; el dispositivo y las dificultades; la persona da de baja su cuenta al terminar; sin datos personales en la constancia

  Constancia (2026-12-27): Observación realizada en producción (`https://puntoclaro.es`) con una persona que no conocía la aplicación (a eso se refería «conocimiento bajo»), sin cuenta previa y sin ayuda externa, en un **iPhone 18 Pro** con **Safari**. Tiempo total desde la portada hasta registrar el primer movimiento: **2:12** (132 s); tiempo entre enviar el alta y abrir el enlace de verificación: **20 s**; medida de **CE-001** (diferencia): **1:52** (112 s, inferior a 2 minutos). Sin dificultades concretas observadas durante el recorrido. Cuenta dada de baja desde la aplicación al terminar, sin datos personales anotados.

- [ ] **T418** [R] · Recorrido de la V8 en producción
  Aplicación publicada · Req: CE-004, CE-007, RF-249, RF-251, RF-256, RF-262 · Dep: T415
  ✓ Con dos cuentas de prueba creadas para esto: entrar sin verificar muestra el aviso y el reenvío llega; el primer enlace deja de valer tras el reenvío; un enlace ya usado muestra «Este enlace ya no vale»; abrir el enlace de verificación de una cuenta con la sesión de la otra abierta acaba en la cuenta verificada; **CE-004** sobre las rutas nuevas (un enlace de una cuenta no sirve para la otra); **CE-007**: ningún mensaje muestra información técnica; al terminar, las dos cuentas se dan de baja; constancia anotada

  Constancia (2026-12-27): Recorrido completado en producción (`https://puntoclaro.es`) con dos cuentas de prueba (sin anotar direcciones de correo): entrar sin verificar muestra el aviso y el reenvío llega; el primer enlace deja de valer tras el reenvío; un enlace ya usado muestra «Este enlace ya no vale»; abrir el enlace de verificación de la segunda cuenta con la sesión de la primera abierta cierra la sesión anterior y entra en la cuenta verificada (**RF-262**, **CE-004**); ningún mensaje mostró información técnica (**CE-007**); ambas cuentas dadas de baja desde la aplicación al terminar.

- [ ] **T419** · Escenarios de aceptación de la V8 automatizados
  `apps/api/test/`, `apps/web/src/` · Req: CE-008 · Dep: T397, T406
  ✓ Los ocho escenarios de HU-1 y los cuatro de HU-11 tienen al menos una prueba automatizada que pasa, con su correspondencia anotada debajo de esta tarea, como en T360

  **Correspondencia de escenarios de aceptación de la V8 (CE-008, 2026-12-28):**

  | Historia | Escenario | Prueba automatizada | Estado |
  |---|---|---|---|
  | **HU-1** (P1) | 1. Alta con correo no registrado y contraseña válida crea la cuenta, envía correo con enlace y dice que lo abra sin entrar | `apps/api/test/aceptacion.spec.ts` > «Escenario 1: Alta con correo no registrado crea cuenta sin sesión y envía enlace de verificación (RF-016)»; `apps/api/test/auth.registro.spec.ts` > «alta exitosa devuelve 201 con AltaPendiente, sin emitir tokens ni cookies, y envía verificación en diferido (RF-016, D-78)»; `apps/web/src/app/features/auth/auth.spec.ts` > «completa el alta sin hidratar sesión y navega a /revisa-tu-correo con el correo en el estado (RF-010, RF-016, T402)»; `apps/web/src/app/features/auth/revisa-correo/revisa-correo.component.spec.ts` > «muestra el icono, los dos párrafos exactos de §11.6 con el correo en tinta y peso 600, el botón secundario y el pie» | ✅ Pasa |
  | **HU-1** (P1) | 2. Abrir el enlace de verificación dentro de plazo verifica el correo y accede a la pantalla principal | `apps/api/test/auth.verificacion.spec.ts` > «verificación correcta marca correo_verificado_en, abre sesión y segundo uso responde 410 ENLACE_NO_VALIDO»; `apps/web/src/app/features/auth/verificacion/verificacion.component.spec.ts` > «muestra Comprobando el enlace…, verifica el secreto, entra en /movimientos con la notificación y limpia el fragmento» | ✅ Pasa |
  | **HU-1** (P1) | 3. Alta con correo ya registrado (verificado o no) lo indica y no crea otra cuenta | `apps/api/test/aceptacion.spec.ts` > «Escenario 2: Correo ya registrado no crea una segunda cuenta»; `apps/api/test/auth.registro.spec.ts` > «correo repetido devuelve 409 con codigo EMAIL_YA_REGISTRADO (RF-012, RF-015)»; `apps/web/src/app/features/auth/auth.spec.ts` > «muestra error visible cuando el correo ya está registrado (409, RF-012)» | ✅ Pasa |
  | **HU-1** (P1) | 4. Cuenta verificada con credenciales correctas accede a la pantalla principal | `apps/api/test/aceptacion.spec.ts` > «Escenario 3: Acceso con credenciales correctas»; `apps/api/test/auth.login.spec.ts` > «autenticación exitosa devuelve 200 con perfil y cookies configuradas»; `apps/web/src/app/features/auth/auth.spec.ts` > «autentica con credenciales válidas, actualiza usuarioActual y navega a /gastos» | ✅ Pasa |
  | **HU-1** (P1) | 5. Cuenta sin verificar con credenciales correctas no entra, indica que falta verificar y ofrece reenviar el enlace | `apps/api/test/auth.login.spec.ts` > «cuenta sin verificar con contraseña correcta devuelve 401 CORREO_SIN_VERIFICAR y no emite cookies»; `apps/web/src/app/features/auth/login.component.spec.ts` > «ante CORREO_SIN_VERIFICAR muestra el aviso de cuenta sin verificar sin mensaje de error y permite reenviar (RF-251, RF-249)» | ✅ Pasa |
  | **HU-1** (P1) | 6. Credenciales incorrectas rechazan sin revelar si falló el correo o la contraseña ni si está verificada | `apps/api/test/aceptacion.spec.ts` > «Escenario 4: Credenciales incorrectas no revelan si el fallo es correo o contraseña»; `apps/api/test/auth.login.spec.ts` > «correo inexistente y contraseña incorrecta devuelven el MISMO código y mensaje (RF-021)» y «cuenta sin verificar con contraseña incorrecta devuelve 401 CREDENCIALES_INVALIDAS»; `apps/web/src/app/features/auth/auth.spec.ts` > «muestra error genérico visible ante credenciales inválidas (RF-021)» | ✅ Pasa |
  | **HU-1** (P1) | 7. Varios intentos fallidos consecutivos rechazan nuevos intentos temporalmente | `apps/api/test/auth.throttle.spec.ts` > «permite hasta 5 intentos fallidos y bloquea el sexto con 429» y «el sexto intento en un minuto devuelve 429 sin consultar la base de datos» | ✅ Pasa |
  | **HU-1** (P1) | 8. Cerrar sesión vuelve a la presentación y los datos dejan de ser accesibles | `apps/api/test/aceptacion.spec.ts` > «Escenario 6: Cierre de sesión y revocación del acceso»; `apps/api/test/auth.logout.spec.ts` > «revoca token de refresco y borra ambas cookies con Max-Age=0 (SetCookieBorrado)» | ✅ Pasa |
  | **HU-11** (P2) | 1. Pedir recuperación con correo desde la autenticación envía un correo con enlace | `apps/api/test/auth.recuperacion.spec.ts` > «los cinco casos de RF-252 dan el mismo estado, cuerpo y cabeceras, y solo el primero envía correo»; `apps/web/src/app/features/auth/login.component.spec.ts` > «muestra el enlace «¿Has olvidado tu contraseña?» bajo la contraseña y navega con el correo en el estado»; `apps/web/src/app/features/auth/recuperacion/recuperacion.component.spec.ts` > «tras enviar muestra Petición enviada sin repetir el correo y permite volver a pedir o ir a iniciar sesión» | ✅ Pasa |
  | **HU-11** (P2) | 2. Abrir el enlace dentro de plazo y guardar contraseña nueva válida cierra todas las sesiones y permite entrar con la nueva | `apps/api/test/auth.recuperacion.password.spec.ts` > «guardar contraseña nueva revoca sesiones de dos dispositivos, no abre sesión y permite entrar con la nueva»; `apps/web/src/app/features/auth/nueva-password/nueva-password.component.spec.ts` > «enlace válido con sesión previa: limpia sesión, comprueba el enlace, valida RN-001 sin salir y guarda llevando a /login con aviso»; `apps/web/src/app/features/auth/login.component.spec.ts` > «muestra el aviso de contraseña cambiada encima del primer campo al llegar desde la recuperación (RF-255)» | ✅ Pasa |
  | **HU-11** (P2) | 3. Pedir recuperación con correo sin cuenta muestra la misma respuesta y no envía correo | `apps/api/test/auth.recuperacion.spec.ts` > «los cinco casos de RF-252 dan el mismo estado, cuerpo y cabeceras, y solo el primero envía correo»; `apps/web/src/app/features/auth/recuperacion/recuperacion.component.spec.ts` > «tras enviar muestra Petición enviada sin repetir el correo y permite volver a pedir o ir a iniciar sesión» | ✅ Pasa |
  | **HU-11** (P2) | 4. Enlace caducado o ya usado indica que ya no vale y ofrece pedir otro | `apps/api/test/auth.verificacion.spec.ts` > «enlace caducado, anulado y de recuperación responden 410 ENLACE_NO_VALIDO»; `apps/api/test/auth.recuperacion.password.spec.ts` > «enlace caducado y enlace de verificación responden 410 sin tocar la sesión existente»; `apps/web/src/app/features/auth/verificacion/verificacion.component.spec.ts` > «si el enlace no vale (410), muestra la pantalla Este enlace ya no vale de verificación con su botón y pie»; `apps/web/src/app/features/auth/nueva-password/nueva-password.component.spec.ts` > «si el enlace no vale (410), muestra Este enlace ya no vale de recuperación con sus dos botones y el pie» | ✅ Pasa |

- [ ] **T420** · CE-005 y auditoría de diseño
  `apps/web/` · Req: CE-005, Principio VI (DP-92; `DESIGN.md` §10) · Dep: T406
  ✓ Medidas en navegador real a 360, 1024 y 1280 px del inicio de sesión con sus avisos y de las cuatro pantallas nuevas en todos sus estados: sin desbordamiento, controles de al menos 44 × 44 px; recorrido con teclado; foco en una línea en los campos y contorno en el resto; movimiento reducido; auditoría con web-design-guidelines sobre lo nuevo, con cada hallazgo corregido o anotado con su motivo, salvo las reglas que §10.5 no adopta; constancia anotada

  **Constancia de medición en navegador real y auditoría de diseño (T420, CE-005, Principio VI, DP-92, 2026-12-28):**
  - **Entorno y método:** Google Chrome en Windows automatizado con `playwright-cli` (`run-code`) sobre `http://localhost:4200` (API y web en desarrollo) a `360×800`, `1024×800` y `1280×800` px, con rutas de API interceptadas para cubrir todos los estados sin mutar datos.
  - **Sin desbordamiento:** `scrollWidth === clientWidth` (`overflow: false`) en los tres cortes en `/login` (normal, con aviso `CORREO_SIN_VERIFICAR` y con aviso de contraseña cambiada), `/revisa-tu-correo`, `/verificar` (comprobando y enlace inválido `410`), `/recuperar-contrasena` (formulario y petición enviada) y `/recuperar` (formulario válido y enlace inválido `410`). Comprobado también que el fragmento `#…` desaparece de `window.location.hash` al cargar `/verificar` y `/recuperar`.
  - **Medidas de controles (≥ 44 × 44 px):** todos los controles interactivos miden al menos `44 × 44` px en los tres cortes, salvo el botón secundario «Reenviar el enlace» de `AvisoAccesoComponent` (`145,9 × 40` px), que seguía entonces la altura de `40 px` (`h-10`) de `DESIGN.md` §8.31. *(Actualización M-21, 2026-12-28: tras subir el botón a `h-11` según `DESIGN.md` §8.31 revisado, medido en Chrome real a `360`, `1024` y `1280` px en `145,9 × 44` px sin desbordamiento).* Pie de página público: texto corto a `360` px y texto largo a `1024` y `1280` px en todas las pantallas.
  - **Teclado, foco en una línea y movimiento reducido:** recorrido con `Tab` en `/login` confirma que los campos `email` y `password` muestran el foco sin contorno (`outlineStyle: none`) y con borde de `2px`, mientras que enlaces y botones («Punto Claro», «Mostrar u ocultar contraseña», «¿Has olvidado tu contraseña?», «Entrar», «Crear una», «LinkedIn») conservan el contorno sólido de `2px` (`:focus-visible`). Con `emulateMedia({ reducedMotion: 'reduce' })`, `matchMedia('(prefers-reduced-motion: reduce)').matches === true`.
  - **Tokens heredados (`node scripts/comprobar-tokens.mjs`):** `195` ficheros examinados en `apps/web/src`, `0` ficheros con tokens heredados, `0` usos heredados.
  - **Auditoría `web-design-guidelines`:** reglas de `https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md` revisadas sobre lo nuevo y modificado en la V8 (`AvisoAccesoComponent`, `LoginComponent`, `RevisaCorreoComponent`, `VerificacionComponent`, `RecuperacionComponent`, `NuevaPasswordComponent`). Sin hallazgos que corregir: iconos decorativos con `aria-hidden="true"`, avisos con `role="status"` y `aria-live="polite"`, campos con `autocomplete`, `name`, `type` y `spellcheck="false"` en correo, estados de carga con `…` («Enviando…», «Comprobando el enlace…»), `transition-colors` sin `transition-all` y `min-w-0 flex-1` en contenedores flex. Se excluyen por `DESIGN.md` §10.5 (títulos/botones en minúscula en castellano y marcadores sin `…`).

- [ ] **T421** · Verificación contra la constitución
  `specs/008-gastos-V8/plan.md` §6 · Req: Principios I a X · Dep: T416, T418, T419, T420
  ✓ `plan.md` §6 se completa con evidencias posteriores a la implementación y a la publicación, principio por principio, contra la constitución 1.4.0; las suites completas, `pnpm lint`, los dos `typecheck` y `node scripts/comprobar-tokens.mjs` pasan

- [ ] **T422** [R] · Acceso por IPv6
  DonDominio, servidor · Req: — (DP-163; `README.md` §8.9) · Dep: T414
  ✓ Si hay una red con IPv6: la responsable comprueba que llega al servidor, crea los `AAAA` de `puntoclaro.es` y `www` y comprueba la web con candado por IPv6, siguiendo el `README.md`; el agente comprueba desde fuera que los registros responden. Si no hay red con IPv6 o algo falla, no se crean y se anota: **no bloquea el cierre** y el punto vuelve al inventario. Constancia anotada

  Constancia (2026-12-28): Comprobado por la responsable con `curl.exe -6 -I https://www.google.com` tanto en la red habitual (`curl: (28) Could not connect to server`) como compartiendo datos desde el móvil (`curl: (6) Could not resolve host: www.google.com`). Sin red con conectividad IPv6 disponible, no se crean registros `AAAA` en DonDominio (comprobado desde fuera con `Resolve-DnsName` que `puntoclaro.es` y `www.puntoclaro.es` no devuelven registros `AAAA`). No bloquea el cierre y el punto vuelve al inventario en **T423**.

- [ ] **T423** · Inventario de pendientes actualizado
  `specs/008-gastos-V8/pendientes-futuras-versiones.md` · Req: — (Principio IX) · Dep: T421, T422
  ✓ Salen del inventario, con fecha y tarea, la recuperación de contraseña por correo y, si T422 lo hizo, el acceso por IPv6; se añaden las decisiones aplazadas de `research.md` que no estén ya; Angular 22 sigue con su fecha límite; el inventario pasa a `specs/009-gastos-V9/` con `git mv` en un commit propio, con su nota de cierre

- [ ] **T424** · Documentación de cierre
  `README.md` · Req: — (DP-153) · Dep: T423
  ✓ El `README.md` dice que la versión implementada y publicada es la V8; el procedimiento refleja las correcciones de T412 a T416

- [ ] **T425** [R] · Publicación de `v1.2.0`
  Servidor · Req: RF-240 (D-59) · Dep: T417, T424
  ✓ La responsable crea y sube la etiqueta `v1.2.0` sobre el commit final y la publica siguiendo el `README.md`; `/api/health/ready` responde y la portada carga; el agente comprueba desde fuera las cabeceras, las redirecciones y que las rutas nuevas cargan; constancia anotada. **Desde aquí, la aplicación puede abrirse a personas usuarias** (DP-153)

  Constancia (2026-12-28): La responsable fusiona `develop` en `main`, crea y sube la etiqueta `v1.2.0` y publica en el servidor (`/opt/puntoclaro/app`) siguiendo `README.md` §8.5. Comprobado desde fuera: `https://puntoclaro.es/api/health/ready` responde `200` (`{"estado":"ok","bbdd":"ok"}`), `https://puntoclaro.es/` devuelve `200` (`Strict-Transport-Security: max-age=31536000`, sin `Server`, `Via` ni `X-Powered-By`), `http://puntoclaro.es/ruta-prueba` y `https://www.puntoclaro.es/ruta-prueba` devuelven `301` hacia `https://puntoclaro.es/ruta-prueba`, y en Chrome (`playwright-cli`) cargan la portada («Punto Claro»), `/recuperar-contrasena` («Recupera tu contraseña»), `/revisa-tu-correo` (redirige a `/login` sin estado de navegación) y `/verificar` sin enlace («Este enlace ya no vale»). **Desde aquí, la aplicación puede abrirse a personas usuarias** (DP-153).

---

## Fase 54 · «Descubre Punto Claro» (8.1)

Especificación 8.1.0. Solo se tocan la web, `scripts/demo-video/` y la
documentación: **ni el paquete compartido, ni la API, ni el contrato, ni el
esquema, ni `nginx.conf.template`, ni los ficheros de despliegue.** Sin
dependencias nuevas: `playwright-cli` y `ffmpeg` son herramientas del equipo
(D-85). **La grabación usa la base local y una cuenta de demostración**; el
agente no ve su contraseña (D-82). Las tareas de la 8.0 se dan por terminadas.

> **Revisión del 2026-12-28 (DP-179).** T426 a T430 se hicieron para la primera
> versión de la 8.1 (un vídeo de 30 segundos con música en una ventana), que se
> descarta antes de publicarse. Siguen valiendo la instalación de `ffmpeg`
> (T426) y la sesión de grabación (T429). La ventana (T427), el botón (T428) y
> el guion de 30 segundos (T430) los sustituyen T431 a T435. T431 a T441 se
> escriben de nuevo: las de la primera versión con esos números no llegaron a
> ningún commit.

- [ ] **T426** [R] · Herramientas y música
  Equipo de la responsable, `scripts/demo-video/MUSICA.md`, `.gitignore` · Req: RF-266 (D-85, DP-178) · Dep: —
  ✓ La responsable instala `ffmpeg` y la constancia anota la primera línea de `ffmpeg -version`; elige y descarga una pista instrumental sin voz con licencia CC0 o que permita usarla en un vídeo sin pagar ni atribuir (no CC BY ni NC), y la guarda como `scripts/demo-video/musica.local.mp3`; el agente escribe `MUSICA.md` con título, autoría, dirección, licencia y fecha de descarga, y añade a `.gitignore` `scripts/demo-video/musica.local.*` y `scripts/demo-video/salida/`; `git check-ignore` confirma que la pista no se sube. El agente no descarga nada

  *Revisión DP-179:* la música ya no se usa; T431 retira `MUSICA.md` y su regla de `.gitignore`.

  Constancia (2026-12-28): `ffmpeg` instalado (`ffmpeg version 9.1-full_build-www.gyan.dev Copyright (c) 2000-2026 the FFmpeg developers`). La responsable elige y descarga *Heart in Lights* de OceanKing (`https://pixabay.com/es/music/electro-heart-in-lights-219739/`, instrumental sin voz, Pixabay Content License sin atribución obligatoria ni restricción NC) en `scripts/demo-video/musica.local.mp3`. Documentado en `scripts/demo-video/MUSICA.md` e ignorado en `.gitignore`.

- [ ] **T427** · Ventana del vídeo y su dirección · *sustituida (DP-179); la retira T431*
  `apps/web/src/app/features/landing/video-demo/` (nuevo), `apps/web/src/app/app.routes.ts`, `apps/web/src/app/shared/ventana/` si hace falta · Req: RF-242, RF-263, RF-264, RF-265 (D-84; `DESIGN.md` §8.32, §11.7, §13.2) · Dep: —
  ✓ `/demo`, hija de la portada y cargada bajo demanda, abre la ventana sobre la portada sin sesión y lleva a `/movimientos` con sesión, también con la credencial caducada y renovable; la ventana sigue §8.32 en las dos vistas (sin pie; en móvil, a 24 px del borde superior; en escritorio, ajustada al vídeo con un mínimo de 360 px); si `VentanaComponent` no admite esa forma, se le añade como variante sin cambiar las demás ventanas; `<video>` con `controls`, `playsinline`, `poster`, `preload="auto"` y la fuente de una sola constante; `play()` al abrirse salvo con movimiento reducido, y un rechazo no muestra nada; al cerrar con el botón, Escape o Atrás se pausa y se quita la fuente; el error y la descripción con los textos exactos de §11.7; con pruebas de cada punto, sin fichero de vídeo real

- [ ] **T428** · Botón «Ver la demo» en la portada · *sustituida por T432 (DP-179)*
  `apps/web/src/app/features/landing/landing.component.ts` · Req: RF-263, RF-264 (`DESIGN.md` §9.5, §12.2) · Dep: T427
  ✓ El botón secundario de 44 px con el icono `play` es la última pieza de la tarjeta `melocoton`, a 14 px de la tarjeta de movimientos y a todo su ancho, en las dos vistas y en todos los dispositivos, y abre `/demo`; la portada no tiene ningún `<video>` ni pide el vídeo o su imagen; la ilustración, los botones, «Instalar la aplicación» y el pie no cambian; con pruebas

- [ ] **T429** [R] · Sesión de grabación
  `scripts/demo-video/README.md` · Req: RF-266 (D-82, D-85) · Dep: T426
  ✓ El agente escribe en `README.md` las órdenes exactas para arrancar la base, la API y la web en local, cargar de nuevo la demostración y abrir el navegador de `playwright-cli` en `http://localhost:4200/login` en la vista de 390 × 844; la responsable las sigue, entra con la cuenta de la asalariada (en euros) y guarda la sesión en `.playwright-cli/estado-demo.json`, que `git check-ignore` confirma ignorado; el agente no abre `demostracion.local.json` y comprueba con una consulta a la base local que la cuenta tiene movimientos en el mes en curso

- [ ] **T430** · Guion de grabación · *sustituida por T435 (DP-179)*
  `scripts/demo-video/guion.js`, `scripts/demo-video/README.md` · Req: RF-263, RF-265, RF-266 (D-85; `DESIGN.md` §8.32, §11.7) · Dep: T428, T429
  ✓ El guion carga `estado-demo.json`, crea antes de grabar los dos recurrentes de §8.32 con la API de la aplicación sin repetirlos si ya existen, y graba en `scripts/demo-video/salida/` las seis escenas de §8.32 en su orden, con sus datos, el ritmo, el punto de pulsación sin cursor, los rótulos y la tarjeta de cierre con los valores y los textos exactos de §8.32 y §11.7 (los valores de los tokens, citados); la palabra de la búsqueda queda fijada en el guion; en la grabación no aparece ningún dato que no sea de la cuenta de demostración; el tamaño real de la grabación queda anotado; dos ejecuciones seguidas dan el mismo recorrido; el `README.md` dice cómo ejecutarlo

- [ ] **T431** · Retirada de la ventana del vídeo
  `apps/web/src/app/features/landing/video-demo/`, `apps/web/src/app/app.routes.ts`, `apps/web/src/app/shared/ventana/`, `apps/web/src/styles.css`, `scripts/demo-video/MUSICA.md`, `.gitignore` · Req: — (DP-179; `plan.md` §9.1) · Dep: —
  ✓ No quedan `video-demo/`, la ruta `demo` ni sus pruebas; `VentanaComponent` vuelve a como estaba antes de T427 (sin `ancho="contenido"`, `altoMovil`, `sinPie` ni el caso de la pantalla completa), y salen de `styles.css` las clases que solo usaban ellos; las demás ventanas y sus pruebas no cambian; salen `MUSICA.md` y la regla `musica.local.*` de `.gitignore`; la carpeta `apps/web/public/demo/` y los ficheros sin commit de la primera versión no entran en ningún commit (`montar.mjs` puede quedarse sin commit como base de T436); la constancia da el número de pruebas antes y después y dice cuáles se van

  Constancia (2026-12-28): Pruebas de la web antes de T431: 1115 (84 ficheros). Pruebas después de T431: 1104 (83 ficheros). Se retiran 11 pruebas: las 9 de `apps/web/src/app/features/landing/video-demo/video-demo.component.spec.ts` y las 2 de la ruta `/demo` en `apps/web/src/app/app.routes.spec.ts` (apertura como hija de la portada y redirección con sesión activa o renovable). Se borra `apps/web/public/demo/` del árbol de trabajo sin commit; `scripts/demo-video/montar.mjs` y el cambio sin commit de `scripts/demo-video/README.md` quedan fuera del commit para T435 y T436.

- [ ] **T432** · Enlace «Descubre Punto Claro» en la portada
  `apps/web/src/app/features/landing/landing.component.ts` · Req: RF-263 (`DESIGN.md` §9.5, §11.7, §12.2) · Dep: T431
  ✓ En lugar del botón «Ver la demo», un enlace real (`<a routerLink>`) a `/descubre` con el texto de §11.7 y el icono `caret-right`, como última pieza de la tarjeta `melocoton`, centrado y con 44 px de zona pulsable, en las dos vistas; la portada no tiene ningún `<video>`; la ilustración, los botones, «Instalar la aplicación» y el pie no cambian; con pruebas

- [ ] **T433** · Pestañas de demostración
  `apps/web/src/app/shared/pestanas-demostracion/` (nuevo) · Req: RF-264, RF-265 (D-84; `DESIGN.md` §8.32, §11.7) · Dep: —
  ✓ El componente de §8.32 en las dos vistas: `tablist` con sus cuatro `tab` y el `tabpanel`, flechas, Inicio y Fin; columna de tarjetas en escritorio y, en móvil, cuatro columnas con icono y palabra sin desplazamiento (corrección de `DESIGN.md` §8.32 tras la sesión 17; antes, chips), con el texto de la elegida; teléfono de 260 y 290 px con su círculo detrás; solo el clip elegido tiene fuente; `muted`, `playsinline`, `poster`, sin `controls`; avance con `ended` (sin barra de progreso desde la corrección de `DESIGN.md` §8.32); elegir o enfocar una pestaña detiene el avance y pone `loop`; control de pausa de 44 px con sus `aria-label`; con movimiento reducido no empieza ni avanza solo; un `play()` rechazado deja el control en «reproducir»; el error con su texto; con pruebas de cada punto, sin fichero de vídeo real

- [ ] **T434** · Vista «Descubre Punto Claro»
  `apps/web/src/app/features/descubre/` (nuevo), `apps/web/src/app/app.routes.ts` · Req: RF-237, RF-242, RF-263 (`DESIGN.md` §9.10, §11.7, §13.2) · Dep: T432, T433
  ✓ `/descubre`, cargada bajo demanda y con `sinSesionGuard`, muestra la vista sin sesión y lleva a `/movimientos` con sesión, también con la credencial caducada y renovable; cabecera, encabezado, pestañas con los textos exactos de §11.7, «Crear cuenta» y «Volver al inicio» como enlaces reales a `/registro` y a `/`, y el pie; las rutas de los ocho ficheros de `public/videos/` en una sola constante; `app.routes.spec.ts` demuestra que las demás rutas siguen llegando donde llegaban; con pruebas

- [ ] **T435** · Guion de los cuatro clips
  `scripts/demo-video/guion.js`, `scripts/demo-video/README.md` · Req: RF-263, RF-266 (D-85; `DESIGN.md` §8.32) · Dep: T429, T434
  ✓ El guion carga `estado-demo.json` (si la sesión ha caducado, la persona la guarda de nuevo, [R]); antes de grabar crea «Alquiler» si no existe, con inicio el día 1 del mes siguiente (para regrabar con los datos limpios, la persona carga antes otra vez la demostración y guarda de nuevo la sesión, [R]), y elimina el recurrente «Plataforma de series» y sus movimientos de grabaciones anteriores, porque «Automatiza» lo crea delante de la cámara; graba en `scripts/demo-video/salida/` los cuatro tramos de §8.32, uno por fichero, con sus acciones, sus datos, el ritmo y el punto de pulsación, **sin rótulos ni tarjeta de cierre**; la palabra de la búsqueda queda fijada en el guion; en las grabaciones no aparece ningún dato que no sea de la cuenta de demostración, ni otra pestaña ni la barra de direcciones; dos ejecuciones seguidas dan el mismo recorrido; el `README.md` dice cómo ejecutarlo

- [ ] **T436** · Montaje de los cuatro clips
  `scripts/demo-video/montar.mjs`, `apps/web/public/videos/` (nuevo) · Req: RF-264, RF-265, RF-266, CE-030 (D-84, D-85) · Dep: T435
  ✓ `montar.mjs` lanza `ffmpeg` con `spawn` y una lista de argumentos, sin shell ni dependencias; recorta cada tramo; saca `descubre-apunta-1`, `descubre-encuentra-1`, `descubre-analiza-1` y `descubre-automatiza-1` en MP4 (H.264 High, `yuv420p`, **sin pista de sonido**, `+faststart`) y JPG (primer fotograma), sin ampliar la imagen; escribe duración y peso de cada uno y falla si alguno no está entre 8 y 12 s o pasa de 1,5 MB; la constancia anota la salida de `ffprobe` de los cuatro; el `README.md` dice cómo montarlos. **Antes del commit, la responsable ve los cuatro clips en la vista, en local** ([R]), y da el visto bueno, o pide cambios concretos, que se hacen en el guion o en `DESIGN.md` §8.32, y se vuelve a grabar y montar

  Constancia (2026-12-29, grabación 2 tras M-22 y alquiler el día 1 del mes siguiente): Visto bueno de la responsable tras ver los cuatro clips `descubre-*-2` en `http://localhost:4200/descubre` en móvil y escritorio (con `descubre-*-1` retirados y `PESTANAS_DESCUBRE` actualizada a `-2`, D-84). Salida de `ffprobe` de los cuatro MP4 (todos sin pista de sonido, H.264 High, `yuv420p`, 390×844, 30 fps, `+faststart`, dentro de CE-030: 8–12 s y ≤ 1,5 MB):
  - `descubre-apunta-2.mp4`: `codec_name=h264`, `profile=High`, `pix_fmt=yuv420p`, `390x844`, `30/1 fps`, `duration=11.000000` s, `size=225572` B (0,22 MB); `descubre-apunta-2.jpg` (58,2 KB).
  - `descubre-encuentra-2.mp4`: `codec_name=h264`, `profile=High`, `pix_fmt=yuv420p`, `390x844`, `30/1 fps`, `duration=11.233008` s, `size=513659` B (0,49 MB); `descubre-encuentra-2.jpg` (57,2 KB).
  - `descubre-analiza-2.mp4`: `codec_name=h264`, `profile=High`, `pix_fmt=yuv420p`, `390x844`, `30/1 fps`, `duration=11.633333` s, `size=310507` B (0,30 MB); `descubre-analiza-2.jpg` (57,5 KB).
  - `descubre-automatiza-2.mp4`: `codec_name=h264`, `profile=High`, `pix_fmt=yuv420p`, `390x844`, `30/1 fps`, `duration=11.366667` s, `size=390781` B (0,37 MB); `descubre-automatiza-2.jpg` (57,5 KB).

- [ ] **T437** · Escenarios de HU-12, CE-005 y auditoría
  `apps/web/` · Req: HU-12, CE-005, CE-008, Principio VI (DP-92) · Dep: T436
  ✓ Los siete escenarios de HU-12 y cada requisito de RF-263 a RF-265 tienen al menos una prueba automatizada que pasa, salvo lo que solo se puede ver en un teléfono, que se dice y se deja para T440; correspondencia anotada debajo de esta tarea; en Chrome real, con la web en local, la portada con el enlace y la vista con las pestañas y un clip reproduciéndose, medidas a 360, 1024 y 1280 px, sin desbordamiento y con controles de al menos 44 × 44 px; en la pestaña de red, la portada no pide ningún clip y la vista solo el de la pestaña elegida; `/descubre` carga también al recargar; recorrido con teclado (flechas en las pestañas, pausa, enlaces) y con movimiento reducido (nada empieza ni avanza solo); auditoría con web-design-guidelines sobre lo cambiado; `node scripts/comprobar-tokens.mjs` sin usos heredados; constancia anotada

  Constancia (2026-12-29):
  - Correspondencia de escenarios de HU-12 y requisitos RF-263 a RF-265 (todas las pruebas pasan en Vitest):
    - HU-12.1 (portada -> «Descubre Punto Claro» -> 4 pestañas y primer clip sin sonido) y RF-263: `landing.component.spec.ts` (enlace «Descubre Punto Claro» a `/descubre`), `app.routes.spec.ts` (`/descubre` sin sesión y redirección con sesión/renovable), `descubre.component.spec.ts` (título, entrada, 4 pestañas en orden y rutas de clips en `PESTANAS_DESCUBRE`) y `pestanas-demostracion.component.spec.ts` (`muted`, `playsinline`, `poster`, sin `controls`, `play()` al abrir).
    - HU-12.2 (avance automático con `ended` y vuelta de la última a la primera) y RF-264: `pestanas-demostracion.component.spec.ts` (`avanza a la siguiente pestaña con ended y de la última vuelve a la primera`).
    - HU-12.3 (elegir pestaña pone `loop` y detiene avance) y RF-264: `pestanas-demostracion.component.spec.ts` (`elegir una pestaña o enfocar con teclado detiene el avance y pone loop`).
    - HU-12.4 (movimiento reducido: no empieza ni avanza solo, imagen fija `poster`, botón reproduce) y RF-264: `pestanas-demostracion.component.spec.ts` (`con movimiento reducido no empieza ni avanza solo...` y `si play() es rechazado por el navegador...`).
    - HU-12.5 (pausa detiene el clip y el avance) y RF-264: `pestanas-demostracion.component.spec.ts` (`control de pausa de 44 px pausa y reanuda el clip y el avance...`).
    - HU-12.6 («Crear cuenta» y «Volver al inicio» llevan a `/registro` y `/`) y RF-263: `descubre.component.spec.ts` (`ofrece «Crear cuenta» y «Volver al inicio» como enlaces reales de 50 px a /registro y /`).
    - HU-12.7 (portada no descarga ningún clip) y RF-265: `landing.component.spec.ts` (sin `<video>` ni referencia a clips) y `pestanas-demostracion.component.spec.ts` (solo el clip elegido tiene fuente; fallo de carga muestra `No se ha podido cargar el vídeo.` y las pestañas siguen funcionando).
    - Lo que solo puede comprobarse en teléfonos físicos (reproducción fluida, nitidez, repetición sin saltos y ajuste de movimiento reducido del sistema en iOS y Android) queda para **T440**.
  - Chrome real en local (`http://localhost:4200/` y `/descubre`, clips `-2` sin regrabar):
    - Portada (`/`): sin desbordamiento horizontal a 360, 1024 y 1280 px (`scrollWidth === clientWidth`); enlace «Descubre Punto Claro» de `185,5 × 44 px`; `0` `<video>` en el DOM y `0` peticiones a `/videos/` o `.mp4` en red.
    - `/descubre`: abre desde la portada y carga igual al recargar directamente (`http://localhost:4200/descubre`); en red solo pide `/videos/descubre-apunta-2.jpg` y `/videos/descubre-apunta-2.mp4` (la pestaña elegida). Clip reproduciéndose (`muted=true`, `paused=false`, `readyState=4`, `currentTime` avanzando).
    - Medidas sin desbordamiento (`scrollWidth === clientWidth`) y controles ≥ 44 × 44 px:
      - `360 × 800`: pestañas `82 × 58 px` (las 4), pausa `44 × 44 px`, «Crear cuenta» `328 × 50 px`, «Volver» `44 × 44 px`, logotipo `146,3 × 44 px`.
      - `1024 × 800` (`scrollHeight=800`): pestañas `542 × 82–104 px`, pausa `44 × 44 px`, «Crear cuenta» `150 × 50 px`, «Volver al inicio» `150 × 50 px`, logotipo `146,3 × 44 px`.
      - `1280 × 800` (`scrollHeight=800`): pestañas `798 × 82 px` (las 4), pausa `44 × 44 px`, «Crear cuenta» `150 × 50 px`, «Volver al inicio» `150 × 50 px`, logotipo `146,3 × 44 px`.
    - Teclado: `ArrowRight`, `End`, `ArrowLeft`, `Home`, `ArrowDown` y `ArrowUp` mueven selección y foco entre las 4 pestañas, cambian el clip y activan `loop=true`; `Space` en el botón de pausa detiene el clip (`paused=true`, `aria-label="Reanudar la demostración"`).
    - Movimiento reducido (`prefers-reduced-motion: reduce`): tras recargar y esperar 1 s, `paused=true`, `currentTime=0`, `poster="/videos/descubre-apunta-2.jpg"` y `aria-label="Reanudar la demostración"`; al pulsar el botón de reproducir, `paused=false`, `currentTime=0.78 s` y `aria-label="Pausar la demostración"`.
  - Auditoría `web-design-guidelines` sobre la portada y `/descubre` (capturas a 360, 1024 y 1280 px y revisión de plantillas): enlaces reales (`<a>`), `tablist`/`tab`/`tabpanel` accesibles con `aria-orientation` y roving `tabindex`, `<h1>` único con `text-wrap: balance`, hit targets ≥ 44 × 44 px, iconos decorativos con `aria-hidden="true"`, sin `transition-all`, sin desbordamientos ni hallazgos.
  - `node scripts/comprobar-tokens.mjs`: `199` ficheros examinados, `0` usos heredados.
  - Medidas tras los menores de la sesión 19 (2026-12-29, Chrome real en local):
    - Portada (`/`, M-26 y M-27): sin desbordamiento a 360, 1024 y 1280 px; enlace «Descubre Punto Claro» de `169,5 × 44 px`, alineado a la izquierda con el párrafo (`0 px` de desfase), a `12 px` (360) y `16 px` (1024 y 1280) del texto y `20 px` (360) y `24 px` (1024 y 1280) sobre los botones; tarjeta `melocoton` con sus 2 bloques y `0` enlaces; `0` `<video>`.
    - `/descubre` (`360 × 800`, M-23): sin desbordamiento; `30 px` del divisor al texto de la pestaña, `30 px` del texto al marco del teléfono y `40 px` del marco del teléfono a «Crear cuenta» (`28 px` desde el botón de pausa).

- [ ] **T438** · Documentos de la 8.1
  `specs/008-gastos-V8/plan.md` §6, `specs/009-gastos-V9/pendientes-futuras-versiones.md`, `README.md` · Req: Principios I a X, IX (DP-174) · Dep: T437
  ✓ `plan.md` §6 recoge las evidencias de la 8.1 sin borrar las de la 8.0; el inventario anota, con fecha y tarea, los clips de la vista de escritorio y que los clips se graban de nuevo cuando cambien sus pantallas (S-12); el `README.md` dice qué ofrece «Descubre Punto Claro», nombra `scripts/demo-video/` en la estructura y, en §8.5, paso 9, repite el envío real también cuando cambian las plantillas de los correos; las suites, `pnpm lint` y los dos `typecheck` pasan

---

## Fase 55 · Publicación de `v1.3.0` (8.1)

Empieza con la fase 54 aprobada y sus menores corregidos. Sin migraciones.

- [ ] **T439** [R] · Publicación de `v1.3.0-rc.1` y envío real
  Servidor, correo real de la responsable · Req: RF-240 (D-59), RF-257, CE-027 · Dep: T438
  ✓ La responsable crea y sube la etiqueta y la publica siguiendo el `README.md` §8.5 (pasos 1, 2 y 4 a 7, y el 9); en el paso 9, el correo de verificación en Gmail y en Outlook muestra el texto del botón claro y sin subrayar (M-18); el agente comprueba desde fuera `/api/health/ready`, la portada, las redirecciones y las cabeceras; que `/descubre` carga al abrirla directamente y al recargar; que cada MP4 se sirve como `video/mp4` y responde `206` a una petición por rangos; y, con las peticiones de red del navegador, que la portada no pide ningún clip y la vista solo el de la pestaña elegida; constancia anotada, sin el correo ni capturas con enlaces
  - **Constancia (2026-12-29):**
    - Etiqueta `v1.3.0-rc.1` creada, subida y publicada en `https://puntoclaro.es` por la responsable (`README.md` §8.5, pasos 1, 2 y 4 a 7).
    - Paso 9 (envío real con Brevo, M-18 y CE-027): comprobado por la responsable en Gmail y en Outlook; el correo de verificación llega con remitente «Punto Claro» `<no-responder@puntoclaro.es>`, el texto del botón se muestra claro y sin subrayar en ambos clientes, el enlace conserva el fragmento y completa la verificación, la recuperación funciona y las cuentas de prueba se dan de baja (nota visual: la estética del relleno/borde del botón en correo queda como mejora estética futura, sin afectar a M-18).
    - Comprobaciones desde fuera (`curl.exe`):
      - `GET /api/health/ready`: `200 OK` (`{"estado":"ok","bbdd":"ok"}`), `Strict-Transport-Security: max-age=31536000`, sin `Server`, `Via` ni `X-Powered-By`.
      - `GET /api/health`: `200 OK`, HSTS, sin cabeceras de versión.
      - `GET /` (portada) y `GET /descubre` (acceso directo): `200 OK` (`text/html`), HSTS, sin cabeceras de versión.
      - Redirecciones: `http://puntoclaro.es/ruta-prueba` y `https://www.puntoclaro.es/ruta-prueba` devuelven `301 Moved Permanently` hacia `https://puntoclaro.es/ruta-prueba`.
      - Petición por rangos (`Range: bytes=0-1023`) sobre los cuatro MP4 en `/videos/`: todos responden `206 Partial Content` con `Content-Type: video/mp4` (`descubre-apunta-2.mp4`: `225 572 B`, `descubre-encuentra-2.mp4`: `513 659 B`, `descubre-analiza-2.mp4`: `310 507 B`, `descubre-automatiza-2.mp4`: `390 781 B`).
    - Comprobaciones en navegador real (Chrome, `playwright-cli`):
      - En `https://puntoclaro.es/`: `0` peticiones a `/videos/` (ningún `.mp4` ni `.jpg`).
      - En `https://puntoclaro.es/descubre` (acceso directo y tras recarga): carga correctamente (`h1` «Descubre Punto Claro») y solo solicita `descubre-apunta-2.jpg` (`200`) y `descubre-apunta-2.mp4` (`206`), sin descargar los otros tres clips.

- [ ] **T440** [R] · Comprobación en los teléfonos (CE-030, HU-12)
  Aplicación publicada · Req: CE-030, RF-263 a RF-265 · Dep: T439
  ✓ En un iPhone y un Android físicos: el enlace de la portada abre la vista; el primer clip empieza solo, sin sonido; las pestañas avanzan solas y dejan de hacerlo al elegir una; la pausa para el clip y el avance; con movimiento reducido nada empieza solo; los clips se ven nítidos, sin cortes y sin saltos al repetirse; «Crear cuenta» y «Volver al inicio» llevan donde deben; y el botón del aviso de acceso mide 44 px (M-21). Lo que falle se corrige con su tarea y se publica otra `rc` antes de seguir. Constancia con modelo, sistema, navegador y resultado, sin datos personales
  - **Constancia (2026-12-29, sobre `v1.3.0-rc.1` en `https://puntoclaro.es`):**
    - **Android:** Samsung Galaxy A36 (Android 17), Navegador Samsung y Chrome (versiones de navegador no anotadas) — todos los puntos superados (enlace de portada, inicio automático sin sonido del primer clip, avance automático y detención al elegir pestaña, pausa/reanudación, movimiento reducido sin inicio automático, nitidez sin cortes ni saltos en los cuatro clips, enlaces «Crear cuenta» y «Volver al inicio», y botón de 44 px en el aviso de acceso de M-21).
    - **iPhone:** iPhone 18 Pro (iOS 27.2.1), Safari (versión de navegador no anotada) — todos los puntos superados (los mismos 8 puntos).

- [ ] **T441** [R] · Publicación de `v1.3.0`
  Servidor, `README.md` · Req: RF-240, CE-020 (D-59) · Dep: T440
  ✓ La responsable crea, sube y publica la etiqueta `v1.3.0`; el agente comprueba desde fuera lo mismo que en T439; el `README.md` dice que la versión publicada es la `v1.3.0`; constancia anotada
  - **Constancia (2026-12-30):**
    - Etiqueta `v1.3.0` creada, subida y publicada en `https://puntoclaro.es` por la responsable (`README.md` §8.5, pasos 1, 2 y 4 a 7; imágenes antiguas limpiadas).
    - Comprobaciones desde fuera (`curl.exe`):
      - `GET /api/health/ready`: `200 OK` (`{"estado":"ok","bbdd":"ok"}`), `Strict-Transport-Security: max-age=31536000`, sin `Server`, `Via` ni `X-Powered-By`.
      - `GET /api/health`, `GET /` y `GET /descubre` (acceso directo): `200 OK`, HSTS, sin cabeceras de versión.
      - Redirecciones: `http://puntoclaro.es/ruta-prueba` y `https://www.puntoclaro.es/ruta-prueba` devuelven `301 Moved Permanently` hacia `https://puntoclaro.es/ruta-prueba`.
      - Petición por rangos (`Range: bytes=0-1023`) sobre los cuatro MP4 en `/videos/`: todos responden `206 Partial Content` con `Content-Type: video/mp4` (`descubre-apunta-2.mp4`: `225 572 B`, `descubre-encuentra-2.mp4`: `513 659 B`, `descubre-analiza-2.mp4`: `310 507 B`, `descubre-automatiza-2.mp4`: `390 781 B`).
    - Comprobaciones en navegador real (Chrome, `playwright-cli`):
      - En `https://puntoclaro.es/`: `0` peticiones a `/videos/`.
      - En `https://puntoclaro.es/descubre` (acceso directo y tras recarga): carga correctamente (`h1` «Descubre Punto Claro») y solo solicita `descubre-apunta-2.jpg` (`200`) y `descubre-apunta-2.mp4` (`206`).
    - `README.md` actualizado para reflejar la versión publicada `v1.3.0`.

---

## Puntos de control propuestos

Tareas que el revisor independiente revisa en cuanto se terminan, además de los
cierres de fase. Se configuran al preparar el flujo de agentes de la V8.

| Tarea | Por qué |
|---|---|
| **T397** | Cierra los enlaces y las respuestas de la recuperación. Un error ahí deja entrar en una cuenta ajena, gasta un enlace que no debía o revela quién está registrado, y no se ve usando la aplicación |
| **T408** | La carga de demostración borra datos. Tiene que tocar solo sus cuatro cuentas y detenerse ante cualquier otra (Principios I y X) |
| **T411** | La responsable seguirá el procedimiento sin el agente delante y, por primera vez, migrará una base con datos reales |

**La 8.1 no tiene puntos de control** (`plan.md` §9.5): no toca datos, secretos
ni la API, y la revisan los cierres de las fases 54 y 55.

Las tareas **[R]** (T409, T412 a T418, T422, T425, T426, T429 y T439 a T441) no son puntos de control:
el revisor es de solo lectura y no accede al servidor, a Brevo, a DonDominio ni
a Neon. **Las revisa la responsable** con la constancia anotada.

---

## Trazabilidad

Cada requisito nuevo o modificado de la V8 tiene tareas asignadas. Los que no
cambian los cubren las tareas de versiones anteriores y los vigilan sus
pruebas, que tienen que seguir pasando en cada fase.

| Requisitos | Grupo | Tareas |
|---|---|---|
| RF-016 | Alta sin sesión | T390, T400, T402 |
| RF-237 | Pie en las pantallas nuevas | T402, T403, T404, T405, T406 |
| RF-242 | Pantallas públicas con sesión | T402, T404, T406 |
| RF-248 | Verificar y entrar | T392, T400, T403, T415 |
| RF-249 | Reenvío de la verificación | T393, T399, T401, T418 |
| RF-250 | Borrado de las cuentas sin verificar | T383, T396 |
| RF-251 | Entrar sin verificar | T391, T399, T401, T418 |
| RF-252, RF-253 | Pedir la recuperación | T394, T404, T415 |
| RF-254, RF-255 | Contraseña nueva | T395, T401, T405, T415 |
| RF-256 | Enlaces que ya no valen | T388, T392, T395, T403, T405, T418 |
| RF-257 | Correos | T386, T387, T415 |
| RF-258 | Sin correos reales fuera de producción | T385, T386, T410 |
| RF-259, RF-260 | Carga de demostración | T383, T407, T408, T409, T416 |
| RF-261 | Demostración sin correos | T394, T397, T416 |
| RF-262 | Enlace con otra sesión | T392, T395, T403, T405, T418 |
| RN-006, RN-033 | Correo verificado | T383, T390, T391, T392, T396 |
| RN-034 | Duración y uso de los enlaces | T384, T388, T393, T394 |
| RN-035 | Límites de envío | T388, T389, T390, T393, T394 |
| HU-1, HU-11 | Escenarios | T419 |
| CE-001 | Observación con verificación | T417 |
| CE-026 | Respuestas sin fugas | T394, T397 |
| CE-027 | Envío real | T412, T415 |
| CE-028 | Aislamiento del borrado y la carga | T396, T397, T408 |
| CE-029 | Datos de demostración | T407, T408, T409, T416 |
| CE-004, CE-007 | Sobre las rutas nuevas | T397, T418 |
| CE-005, CE-008 | Criterios de las versiones anteriores | T406, T419, T420 |
| DP-162 | Foco en una línea | T398, T420 |
| DP-163 | IPv6 | T422 |
| DP-165 | Cuentas de prueba | T413 |
| Principio X | Constitución | T383, T384, T408, T410, T413, T421 |
| RF-237, RF-242 (8.1) | Pie y sesión en `/descubre` | T434 |
| RF-263 | Enlace, vista y pestañas | T432, T433, T434, T437, T440 |
| RF-264 | Clips sin sonido, avance y pausa | T433, T437, T440 |
| RF-265 | Descarga bajo demanda y error | T433, T437, T439, T440 |
| RF-266 | Datos de demostración y grabación repetible | T429, T435, T436 |
| HU-12 | Escenarios | T437 |
| CE-030 | Duración, peso y descarga de los clips | T436, T437, T439, T440 |
| M-18, M-21 | Menores publicados con la `v1.3.0` | T439, T440 |
