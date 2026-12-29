# Plan técnico — App de Control de Gastos, V8

**Feature:** `008-gastos-v8`
**Versión:** 8.1.0
**Fecha:** 2026-12-28
**Estado:** 8.0.0 aprobado por la responsable el 2026-12-21; 8.1.0 (apartado
9), aprobado el 2026-12-28 y revisado y aprobado el mismo día (DP-179)
**Base:** `specs/007-gastos-V7/plan.md` v7.1.0, que se apoya en los de la V6,
la V5, la V4, la V3 y la V2
**Documentos de referencia:** `spec.md` v8.0.0, `research.md` v8.0.0 (D-73 a
D-83), `data-model.md` v8.0.0, `contracts/openapi.yaml` v8.0.0 y
`decisiones-previas.md` (DP-153 a DP-173) de esta carpeta, `DESIGN.md` 3.6.0 y
`specs/constitution.md` 1.4.0

> **Documento de cambios** (DP-70). Recoge solo lo que la V8 cambia en cómo se
> construye y se publica el sistema. **Todo lo que aquí no aparece sigue como
> en los `plan.md` de la V7, la V6, la V5, la V4, la V3 y la V2.** Donde este
> documento dice algo, manda sobre los anteriores.
>
> La V8 **toca el paquete compartido, el esquema, la API, la web, los ficheros
> de ejemplo del entorno y el `README.md`.** Es la primera versión desde la V5
> que cambia el contrato y el esquema: el contrato vigente pasa a ser el de esta
> carpeta, y el modelo de datos también.
>
> **Quién hace qué** (DP-139, S-09, S-11): el agente escribe el código, las
> migraciones, el script de demostración y el procedimiento, y comprueba lo que
> se ve desde fuera. **La responsable** crea la cuenta de Brevo, autentica el
> dominio en DonDominio, guarda los secretos, da de baja las cuentas de prueba,
> hace la copia, publica, carga la demostración en producción y crea los
> registros `AAAA`. El agente nunca tiene acceso al servidor, a Brevo ni a los
> secretos.

---

## 1. Contexto técnico

**Sin dependencias nuevas** (D-73). El envío usa el `fetch` de Node 22; el
secreto de los enlaces, `crypto`; el resumen, el `HashService` que ya existe;
y el script de demostración, `ts-node` y `argon2`, que ya están en la API.
**Ninguna dependencia entra sin proponerla antes** (`AGENTS.md`).

**Servicio externo nuevo: Brevo**, en su plan gratuito (DP-155). Lo contrata y
configura la responsable.

**Base de datos:** dos migraciones, la 24 y la 25 (`data-model.md` §11.4). **Son
las primeras que se aplican sobre producción con datos reales.** Antes de
aplicarlas: la copia de D-61 y la baja de las dos cuentas de prueba (DP-165).

**Contrato:** `contracts/openapi.yaml` 8.0.0 de esta carpeta.

---

## 2. Mapa de cambios

### 2.1 Paquete compartido

| Pieza | Dónde | Qué cambia | Decisión |
|---|---|---|---|
| Códigos de error | `packages/shared/src/api.ts` | `CORREO_SIN_VERIFICAR`, `ENLACE_NO_VALIDO` y `DEMASIADOS_ENVIOS` | Contrato 8.0.0 |
| Tipos de acceso | `packages/shared/src/usuario.ts` | `AltaPendiente`, `EnlacePeticion`, `RecuperacionPeticion` y `NuevaPasswordPeticion`, como en el contrato | Principio V |

`UsuarioPerfil` no cambia: el estado de verificación y la marca de
demostración no salen de la API.

### 2.2 Base de datos

| Pieza | Qué cambia | Decisión |
|---|---|---|
| `apps/api/prisma/schema.prisma` | `correoVerificadoEn` y `esDemostracion` en `Usuario`; modelo `EnlaceCuenta` (`f_enlace_cuenta`) con su relación y sus índices simples | `data-model.md` §5.1, §5.6 |
| Migración 24, `v8_verificacion_correo` | Columnas, `chk_demostracion_verificada` e `idx_usuario_sin_verificar` (parcial, con `--create-only` y SQL a mano) | §11.4 |
| Migración 25, `v8_enlaces_cuenta` | Tabla, `CHECK`, `uq_enlace_hash` e `idx_enlace_usuario_tipo` | §11.4 |

**`schema.prisma` se actualiza antes de cada migración** en lo que sea
expresable (`AGENTS.md`). `test/esquema.spec.ts` comprueba que la base
reconstruida desde cero tiene las restricciones y los índices nuevos.

### 2.3 API

| Pieza | Dónde | Qué cambia | Decisión |
|---|---|---|---|
| Configuración | `src/config/env.ts` | `CORREO_TRANSPORTE` (`simulado` por defecto), `BREVO_API_KEY` (obligatoria con `brevo`), `CORREO_REMITENTE` y `URL_PUBLICA` (obligatoria). **No arranca** con `NODE_ENV=production` y `simulado`, ni con `brevo` sin clave | D-74, D-75 |
| Módulo de correo (nuevo) | `src/correo/` | Servicio con la interfaz de envío; transporte `brevo` (una llamada `fetch`, 10 s, sin reintentos) y `simulado` (en memoria y, en desarrollo, una línea con el enlace); nunca registra el enlace, el cuerpo ni la clave en `brevo` | D-73, D-74 |
| Contenido de los correos | `src/correo/plantillas/` | Una función por tipo que devuelve asunto, HTML y texto con los textos de `DESIGN.md` §11.6; escape del nombre | D-81, `DESIGN.md` §9.9 |
| Enlaces | `src/auth/enlaces.repository.ts` y `enlaces.service.ts` (nuevos) | Crear (anulando los anteriores), gastar en una sentencia, comprobar sin gastar y contar envíos, con las consultas de `data-model.md` §5.6; genera el secreto y su URL desde `URL_PUBLICA` | D-75, D-79 |
| Límite por origen de red | `src/auth/throttle.ts` | Un segundo límite, de 10 peticiones de envío por hora, con el mismo mecanismo y techo de memoria que RN-002. Sin cambiar el de RN-002 | D-79 |
| Alta | `auth.service.ts`, `auth.controller.ts` | Crea la cuenta sin verificar, **no emite cookies**, responde `AltaPendiente` y envía después; aplica el límite de origen de red | RF-016, D-78 |
| Inicio de sesión | `auth.service.ts` | Tras comprobar la contraseña, `CORREO_SIN_VERIFICAR` si falta verificar; ese caso no cuenta como fallido | RF-251, D-78 |
| Verificación y reenvío | `auth.controller.ts`, `auth.service.ts`, DTO nuevos | `POST /auth/verificacion` (revoca la sesión de la cookie, gasta, marca y emite cookies) y `POST /auth/verificacion/reenvio` | RF-248, RF-249, RF-262 |
| Recuperación | `auth.controller.ts`, `auth.service.ts`, DTO nuevos | `POST /auth/recuperacion` (responde antes de buscar), `.../comprobacion` (no gasta; revoca la sesión de la cookie si vale) y `.../password` (valida antes de gastar, guarda, `revocarTodosDeUsuario` y borra cookies) | RF-252 a RF-256, RF-262, D-78 |
| Envío diferido | `auth.service.ts` | Promesa sin esperar, con su registro de errores y el identificador de correlación | D-78 |
| Errores | `src/common/error.filter.ts` | Los tres códigos nuevos y el estado `410` | Contrato 8.0.0 |
| Proceso programado | `src/proceso-programado/` | Dos tareas después de las de ahora: borrar las cuentas sin verificar, una a una, y limpiar los enlaces | D-80, `data-model.md` §5.1, §5.6 |
| Cuentas de demostración | `auth.service.ts` | No se les envía nada (RF-261): la recuperación responde igual y no crea enlace | D-77 |

### 2.4 Carga de demostración

| Pieza | Dónde | Qué hace | Decisión |
|---|---|---|---|
| Script | `apps/api/prisma/demostracion/cargar.ts` (nuevo) | Los pasos de D-82 en una transacción: comprueba los correos, borra las cuentas de demostración, las crea verificadas y con la marca, sus categorías propias y sus movimientos | D-82, RF-259, RF-260 |
| Perfiles | `apps/api/prisma/demostracion/perfiles.ts` (nuevo) | Los movimientos típicos de cada perfil (importe aproximado en céntimos, categoría, frecuencia y día) y las categorías propias de cada uno | DP-172 |
| Generador | `apps/api/prisma/demostracion/generador.ts` (nuevo) | Pseudoaleatorio con semilla fija; fechas `YYYY-MM-DD` desde el 1 de enero de 2026 hasta «hoy» en hora de España (D-47); importes como cadena | D-82, Principio III |
| Datos de las cuentas | `demostracion.example.json` en la raíz (nuevo, ficticio); el real, `demostracion.local.json`, ignorado por Git | Correo de `example.com`, nombre, apellidos, país, moneda, perfil y contraseña de cada cuenta | D-82, Principio II |
| Orden | `apps/api/package.json` | `"demostracion": "ts-node prisma/demostracion/cargar.ts"`; lee la ruta del fichero de `DEMOSTRACION_FICHERO` | D-82 |
| `.gitignore` | Raíz | `demostracion.local.json` y `demostracion.json` | Principio II |

**En local:** `pnpm --filter api demostracion`, con el fichero en la raíz.

**En producción ([R])**, con la imagen del migrador ya construida para la
versión publicada y el fichero en `/opt/puntoclaro/demostracion.json`
(permisos `600`):

```bash
VERSION=<etiqueta> docker compose -f docker-compose.produccion.yml \
  --env-file /opt/puntoclaro/.env.produccion run --rm \
  -v /opt/puntoclaro/demostracion.json:/datos/demostracion.json:ro \
  -e DEMOSTRACION_FICHERO=/datos/demostracion.json \
  migrador pnpm --filter api demostracion
```

La orden exacta la comprueba la tarea que escribe el procedimiento, en el
ensayo local.

### 2.5 Web

**Base:**

| Pieza | Dónde | Qué cambia | Decisión |
|---|---|---|---|
| Foco en una línea | `styles.css`, `shared/form-field/`, `shared/selector/`, `shared/campo-fecha/`, los campos compuestos | Los campos dejan de recibir el contorno de `:focus-visible`: una clase propia de campo anula el contorno global y deja solo el borde de 2 px, también con teclado y en los compuestos. Botones, chips y enlaces no cambian | DP-162, `DESIGN.md` §8.12, §8.13, §10.2 |
| Iconos | `shared/iconos.ts` | `envelope-simple`, `check-circle` y `warning-circle`, copiados de Phosphor | `DESIGN.md` §12.2 |
| Aviso de acceso (nuevo) | `shared/aviso-acceso/` | El componente de §8.31: icono, título, texto, acción opcional, `role="status"` | `DESIGN.md` §8.31 |
| Servicio de sesión | `core/auth/auth.service.ts` | `registrar` ya no hidrata la sesión; `verificar`, `reenviarVerificacion`, `pedirRecuperacion`, `comprobarRecuperacion` y `guardarPasswordRecuperada`. Tras verificar, la sesión se hidrata como al iniciarla | Contrato 8.0.0 |
| Lectura del enlace | `features/auth/enlace.ts` (nuevo) | Lee el secreto del fragmento y **lo quita de la dirección** con `history.replaceState`, para que no quede en el historial ni en una captura | D-75 |

**Pantallas** (`DESIGN.md` §9.6, §9.8):

| Componente | Qué pasa |
|---|---|
| Inicio de sesión | Enlace «¿Has olvidado tu contraseña?» a la petición, con el correo escrito; aviso de cuenta sin verificar con «Reenviar el enlace» y sus estados; aviso de contraseña cambiada cuando se llega desde la recuperación |
| Alta | Al terminar, a «Revisa tu correo» con el correo en el **estado de la navegación**, nunca en la dirección |
| Revisa tu correo (nuevo) | `features/auth/revisa-correo/`. Si se abre sin venir del alta (sin correo en el estado), lleva al inicio de sesión |
| Petición de recuperación (nuevo) | `features/auth/recuperacion/`: formulario y, tras enviarlo, «Petición enviada» en la misma pantalla |
| Verificación (nuevo) | `features/auth/verificacion/`: «Comprobando el enlace…», `POST`, y a la pantalla principal con la notificación; o «Este enlace ya no vale» |
| Contraseña nueva (nuevo) | `features/auth/nueva-password/`: comprueba el enlace, muestra el formulario o el aviso de enlace que no vale, y al guardar va al inicio de sesión con el aviso |
| Pie | `shared/pie-publico/` en todas las pantallas nuevas (RF-237) |

**Rutas:**

```
''                      → portada (sinSesionGuard)
  └─ 'instalar'
'login'                 → sinSesionGuard
'registro'              → sinSesionGuard
'revisa-tu-correo'      → sinSesionGuard           (V8)
'recuperar-contrasena'  → sinSesionGuard           (V8, petición)
'verificar'             → sin guardián (RF-262)    (V8, enlace)
'recuperar'             → sin guardián (RF-262)    (V8, enlace)
''                      → pantalla principal (sesionGuard)
```

- **`verificar` y `recuperar` no llevan `sinSesionGuard`:** con sesión, el
  guardián las mandaría a la pantalla principal y el enlace no se usaría. La
  sesión que hubiera la cierra la API (RF-262), y la web limpia su estado de
  sesión antes de seguir.
- Las direcciones de los correos (`{URL_PUBLICA}/verificar#…` y
  `{URL_PUBLICA}/recuperar#…`) son estas dos.
- `app.routes.spec.ts` comprueba las rutas nuevas y que las anteriores siguen
  llegando donde llegaban.

### 2.6 Ficheros de entorno y despliegue

| Pieza | Qué cambia | Decisión |
|---|---|---|
| `.env.example` | `CORREO_TRANSPORTE=simulado`, `CORREO_REMITENTE`, `URL_PUBLICA=http://localhost:4200` y `BREVO_API_KEY` vacía | D-74 |
| `.env.produccion.example` | `CORREO_TRANSPORTE=brevo`, `CORREO_REMITENTE=no-responder@puntoclaro.es`, `URL_PUBLICA=https://puntoclaro.es` y `BREVO_API_KEY` con un valor ficticio | D-63, D-74 |
| `docker-compose.produccion.yml` | Sin cambios: la API ya lee todo `.env.produccion`, y la carga de demostración monta su fichero en la orden | D-57 |
| `docker-compose.completo.yml` | `URL_PUBLICA` del ensayo local, `CORREO_TRANSPORTE=simulado` y `NODE_ENV=development`: con `production`, `env.ts` no admite el transporte simulado y este no escribe el enlace en el registro. `CATALOGOS_MAX_AGE` sigue explícito, así que la caché de catálogos no cambia (añadido el 2026-12-26, revisión T411) | D-30, D-74 |
| `README.md` §8 | Ver §3.2 | DP-139 |

---

## 3. Publicación de la V8

### 3.1 Antes de publicar ([R])

En este orden, cada paso con su constancia en `tasks.md`, sin secretos ni
direcciones personales:

1. **Cuenta de Brevo** de la responsable, con la clave de API guardada fuera del
   repositorio.
2. **Autenticar `puntoclaro.es`** en Brevo, con los registros que dé su panel,
   creados en DonDominio. DMARC con `p=none` (D-83). El agente comprueba desde
   fuera que los registros responden.
3. **Remitente** `no-responder@puntoclaro.es` con el nombre «Punto Claro».
4. **Anonimizar el seguimiento** de los transaccionales (D-76).
5. **`BREVO_API_KEY` y las demás variables** en `.env.produccion` (§4).

### 3.2 Procedimiento (`README.md` §8)

Se añade al apartado 8, sin cambiar lo que ya funciona:

- **Brevo y el dominio** (los pasos de §3.1), como apartado propio.
- **Antes de la primera publicación de la V8:** dar de baja las cuentas de
  prueba con la aplicación (DP-165), comprobar con la consola de Neon que no
  queda ninguna, y hacer la copia de §8.7 (D-61, Principio X).
- **Variables nuevas** en el apartado de secretos.
- **Cargar la demostración** en producción, con la orden de §2.4 y el fichero
  de las cuentas.
- **Comprobar un envío:** alta con un correo real de la responsable, recepción,
  autenticación del dominio en las cabeceras del correo, si el enlace llega
  reescrito por Brevo y si funciona (D-76, CE-027).
- El apartado de IPv6 (§8.9) ya existe: se sigue tal cual (DP-163).

### 3.3 Versiones

- **Etiquetas:** `v1.2.0-rc.1` y, comprobada, `v1.2.0` (numeración propia de
  producción, desde la `v1.0.0`). Las crea y sube la responsable.
- **Vuelta atrás:** volver a la `v1.1.0` tras migrar es posible, porque las
  migraciones solo añaden: la versión anterior ignora las columnas y la tabla
  nuevas. Las cuentas creadas con la V8 quedarían sin verificar, y la `v1.1.0`
  les dejaría entrar. Se acepta como situación de emergencia, y se dice en el
  `README.md`.

### 3.4 Después de publicar

- **Cargar la demostración** en producción ([R]).
- **CE-027:** alta, verificación y recuperación reales.
- **CE-001:** una observación nueva en un teléfono físico, con una persona que
  no conozca la aplicación, descontando el tiempo de ir al correo. La persona
  da de baja su cuenta al terminar.
- **IPv6** (DP-163), si hay una red con IPv6. No bloquea el cierre.

---

## 4. Configuración y secretos

| Variable | Local | Pruebas e2e | Producción | Notas |
|---|---|---|---|---|
| `CORREO_TRANSPORTE` | `simulado` | `simulado` | `brevo` | Con `NODE_ENV=production`, `simulado` impide arrancar (D-74) |
| `BREVO_API_KEY` | Vacía | Vacía | La de la responsable | **Secreto.** Solo en `/opt/puntoclaro/.env.produccion` |
| `CORREO_REMITENTE` | `no-responder@puntoclaro.es` | Igual | Igual | No es secreto |
| `URL_PUBLICA` | `http://localhost:4200` | `http://localhost:4200` | `https://puntoclaro.es` | Obligatoria; base de los enlaces, nunca la cabecera `Host` (D-75) |
| `DEMOSTRACION_FICHERO` | Ruta del fichero local | — | `/datos/demostracion.json`, solo en la orden de carga | Solo la usa el script |

El fichero de las cuentas de demostración es un secreto: contiene sus
contraseñas. En el servidor, con permisos `600`; en el equipo, ignorado por Git.
**Ninguna contraseña de demostración se escribe en la conversación, en
`tasks.md` ni en un commit.**

---

## 5. Pruebas

**Sin pérdidas:** ninguna suite baja de número. Las pruebas de alta que hoy
esperan sesión tras el alta se cambian a la conducta nueva, con su requisito.

**API, nuevas:**

- **Configuración:** arranque con cada combinación de `CORREO_TRANSPORTE`,
  `BREVO_API_KEY` y `NODE_ENV`, y sin `URL_PUBLICA`.
- **Correo:** el transporte `brevo` con `fetch` simulado (cuerpo, cabecera,
  tiempo máximo, error sin reintento y sin registrar el enlace); el simulado;
  las plantillas, con un nombre que lleva `<`, `&` y comillas.
- **Enlaces:** gastar una vez, dos a la vez (solo una gana), caducado, anulado
  por uno nuevo, comprobar sin gastar, y que la base no guarda el secreto.
- **Alta e inicio de sesión:** el alta no emite cookies; `CORREO_SIN_VERIFICAR`
  solo con la contraseña correcta y sin contar como fallido.
- **Verificación:** abre sesión; con la cookie de otra cuenta, la revoca; un
  enlace que no vale no toca la sesión.
- **Reenvío:** contraseña incorrecta y RN-002; límites de RN-035; cuenta ya
  verificada.
- **Recuperación (CE-026):** cuerpo, estado y cabeceras idénticos con cuenta
  verificada, sin verificar, de demostración, sin cuenta y con el límite
  superado; solo envía en el primer caso; la contraseña no válida no gasta el
  enlace; guardar revoca todas las sesiones.
- **Límites:** por cuenta, contando los dos tipos juntos; por origen de red, con
  `TRUST_PROXY`.
- **Aislamiento (CE-028, Principio I):** un enlace de una cuenta no sirve para
  otra; el borrado diario con dos personas (los cinco casos de D-80); y
  `test/aislamiento.spec.ts` con las rutas nuevas.
- **Proceso programado:** las dos tareas llamadas con un «hoy» fijado (D-48).
- **Esquema:** restricciones e índices nuevos tras reconstruir.

**Carga de demostración:**

- Con otra cuenta en la base, cargar dos veces no la toca, y la segunda carga
  deja las mismas cuatro cuentas con datos hasta el día de la carga.
- Con una cuenta normal que usa uno de los correos, se detiene sin cambiar nada.
- Todos los meses desde enero de 2026 tienen movimientos; los totales coinciden
  al céntimo (CE-029); no hay recurrentes; las cuentas entran con su contraseña.

**Web, nuevas:**

- **Foco:** campos de texto, compuestos y desplegables sin contorno y con el
  borde de 2 px, con teclado y al tocar; un botón y un chip conservan el
  contorno.
- **Aviso de acceso:** variantes, `role="status"` y estado de la acción.
- **Inicio de sesión:** el enlace a la recuperación con el correo; el aviso de
  cuenta sin verificar y el reenvío con sus tres estados; el aviso de
  contraseña cambiada.
- **Alta:** va a «Revisa tu correo» sin el correo en la dirección.
- **Enlaces:** el secreto se lee del fragmento y desaparece de la dirección;
  verificación correcta, enlace que no vale y sesión previa.
- **Recuperación:** petición y respuesta única; contraseña nueva con validación
  y envío; enlace que no vale.
- **Rutas:** las nuevas y las anteriores en `app.routes.spec.ts`.
- **`responsive.spec.ts`:** las pantallas nuevas a 360, 1024 y 1280 px.

**En producción**, con constancia en `tasks.md`: CE-027, CE-001 y CE-004 y
CE-007 sobre las rutas nuevas.

Auditoría con web-design-guidelines en la fase de frontend (DP-92).

---

## 6. Verificación contra la constitución (posterior a la implementación y publicación)

Comprobación contra `specs/constitution.md` 1.4.0 tras completar T382–T420 y validar en producción (T412–T418). Comandos verificados en verde: `pnpm lint`, `pnpm --filter api typecheck`, `pnpm --filter web typecheck`, `node scripts/comprobar-tokens.mjs` (`195` ficheros, `0` usos heredados), `pnpm --filter api test` (`77` ficheros, `871` pruebas) y `pnpm --filter web test` (`83` ficheros, `1103` pruebas).

| Principio | Cómo lo cumple la V8 (evidencias) |
|---|---|
| **I** · Aislamiento | Ninguna ruta nueva acepta identificador de persona: la cuenta sale del enlace o de las credenciales. `test/aislamiento.spec.ts` (`44` pruebas), `test/enlaces.spec.ts` (`8`), `test/proceso-programado.spec.ts` y `test/demostracion-cargar.spec.ts` (`3`) verifican que un enlace ajeno no sirve, el borrado diario trata cada cuenta por separado con condición repetida (D-80, **CE-028**) y la carga de demostración solo toca sus cuatro cuentas (D-82). Comprobado en producción en T418 (**CE-004**, **RF-262**) |
| **II** · Secretos | `.gitignore` excluye `.env`, `.env.produccion` y `demostracion*.json`; en el repositorio solo existen `.env.example`, `.env.produccion.example` y `demostracion.example.json` con valores ficticios. En producción, los secretos viven fuera del repositorio en `/opt/puntoclaro/.env.produccion` (T414) y `/opt/puntoclaro/demostracion.json` tiene permisos `600` (T416). La API falla al arrancar con `brevo` sin clave o en `production` con `simulado` (`test/env.spec.ts`). Los secretos de los enlaces se guardan como SHA-256 y no se registran en logs (`test/enlaces.spec.ts`, `test/correo.spec.ts`) |
| **III** · Importes | La carga de demostración genera céntimos enteros y los escribe como cadena (`test/demostracion-generador.spec.ts`, `test/demostracion-cargar.spec.ts`, **CE-029**). Comprobado en producción en T416 y siguen pasando `test/importes.spec.ts` (`7`), `test/analisis.spec.ts` (`33`) y exportación `.xlsx` |
| **IV** · Errores | La recuperación responde `202` antes de buscar la cuenta y los cinco casos de RF-252 devuelven estado, cuerpo y cabeceras idénticos (`test/auth.recuperacion.spec.ts`, `test/aislamiento.spec.ts`, **CE-026**). `CORREO_SIN_VERIFICAR` solo se devuelve tras comprobar la contraseña correcta (`test/auth.login.spec.ts`). Comprobado en producción en T418 (**CE-007**) |
| **V** · Contrato compartido | Los códigos y tipos nuevos viven en `packages/shared` según `specs/008-gastos-V8/contracts/openapi.yaml` 8.0.0. `pnpm --filter api typecheck`, `pnpm --filter web typecheck` y `pnpm lint` pasan sin errores |
| **VI** · Mobile-first | Las pantallas nuevas y el foco en una línea siguen `DESIGN.md` 3.6.0 (`0` tokens heredados en `195` ficheros). Comprobado en Chrome real a `360`, `1024` y `1280` px con teclado y movimiento reducido (T420, **CE-005**), y validado en teléfono físico en producción (T417, **CE-001**: `1:52` en iPhone 18 Pro con Safari) y recorrido en T418 |
| **VII** · Migraciones | Dos migraciones versionadas (24 y 25, `data-model.md` §11.4), validadas en ensayo local sobre base con datos de la V7 (T410) y aplicadas en producción por el contenedor `migrador` (T414). `test/esquema.spec.ts` verifica el esquema reconstruido |
| **VIII** · Especificación primero | Las tareas T382–T421 trazan a `specs/008-gastos-V8/spec.md` 8.0.0 o a sus decisiones (`research.md`, `decisiones-previas.md`). Los 8 escenarios de `HU-1` y los 4 de `HU-11` tienen pruebas automatizadas pasando (T419, **CE-008**) |
| **IX** · Fuera de alcance | Exclusiones en `spec.md` §8, decisiones aplazadas en `research.md` e inventario actualizado en `pendientes-futuras-versiones.md` |
| **X** · Conservación de datos | Las migraciones 24 y 25 solo añaden columnas, tabla, índices y restricciones sin marcar ni borrar filas. En producción (T413), las dos cuentas de prueba previas se eliminaron con `DELETE` directo antes de iniciar la tarea y antes de la copia (desviación anotada en T413 y asumida por ser cuentas de prueba sin datos reales; la baja desde la aplicación se comprobó después en T415), quedando `f_usuario` en `0` filas antes de crear la rama `copia-antes-v1.2.0-rc.1` y el volcado `pg_dump -Fc`. La carga de demostración solo borra sus cuentas marcadas (`DP-172`, `test/demostracion-cargar.spec.ts`) |

#### Evidencias de la ampliación 8.1 («Descubre Punto Claro», T426–T438)

Comprobación contra `specs/constitution.md` 1.4.0 tras completar la fase 54 (T426–T437, 2026-12-29). Comandos verificados en verde: `pnpm lint`, `pnpm --filter api typecheck`, `pnpm --filter web typecheck`, `node scripts/comprobar-tokens.mjs` (`199` ficheros, `0` usos heredados), `pnpm --filter api test` (`77` ficheros, `871` pruebas) y `pnpm --filter web test` (`85` ficheros, `1121` pruebas).

| Principio | Cómo lo cumple la 8.1 (evidencias) |
|---|---|
| **I** · Aislamiento | Los cuatro clips (`descubre-*-2.mp4`) y sus imágenes (`descubre-*-2.jpg`) muestran solo datos ficticios de la cuenta de demostración de la asalariada (RF-266, T435, T436). La vista `/descubre` lleva `sinSesionGuard` y redirige a `/movimientos` con sesión activa o renovable (`app.routes.spec.ts`, RF-242). No se toca la API ni consultas de usuario |
| **II** · Secretos | Ningún secreto, contraseña ni sesión entra en el repositorio: `.playwright-cli/estado-demo.json` está ignorado por Git (T429) y `demostracion.local.json` no se abre. No se añade ninguna dependencia nueva |
| **III** · Importes | Sin cambios en almacenamiento, transporte ni cálculo de importes (la 8.1 solo toca la web, `scripts/demo-video/` y la documentación) |
| **IV** · Errores | Sin cambios en respuestas de error de la API. Ante un fallo al cargar un clip, `PestanasDemostracionComponent` muestra el aviso genérico de `DESIGN.md` §11.7 sin detalles técnicos (`pestanas-demostracion.component.spec.ts`, RF-265) |
| **V** · Contrato compartido | Sin cambios en `packages/shared`, API ni `contracts/openapi.yaml`. `pnpm --filter api typecheck`, `pnpm --filter web typecheck` y `pnpm lint` pasan sin errores |
| **VI** · Mobile-first | La portada con el enlace y `/descubre` siguen `DESIGN.md` 3.7.0 (`0` tokens heredados en `199` ficheros). Comprobadas en Chrome real a `360`, `1024` y `1280` px sin desbordamiento, con controles ≥ `44 × 44` px, navegación por teclado (flechas, Inicio, Fin y pausa) y movimiento reducido respetado (T437, CE-005). La comprobación en teléfonos físicos queda para T440 |
| **VII** · Migraciones | Sin cambios de esquema ni migraciones nuevas |
| **VIII** · Especificación primero | Las tareas T426–T438 trazan a `specs/008-gastos-V8/spec.md` 8.1.0, DP-174 a DP-179, D-84 y D-85; los restos descartados de la primera versión (DP-179) se retiraron en T431. Los 7 escenarios de HU-12 y RF-263 a RF-265 tienen pruebas automatizadas pasando (T437, CE-008) |
| **IX** · Fuera de alcance | Exclusiones de la 8.1 registradas en `spec.md` §8 y anotadas con fecha y tarea en `specs/009-gastos-V9/pendientes-futuras-versiones.md` (clips de la vista de escritorio y S-12, T438) |
| **X** · Conservación de datos | Sin migraciones ni cambios sobre datos de personas usuarias; la publicación `v1.3.0` no requiere migración |

---

## 7. Deuda técnica

**Se cierra en la V8**, y al cerrarla sale del inventario: la recuperación de
contraseña por correo y, si se llega a crear, el acceso por IPv6.

**Sigue abierta:** Angular 22 y `ngx-echarts` 22, **antes de junio de 2027**
(DP-119). Es lo siguiente que debería abordarse después de la V8.

**Nueva:** el envío diferido sin cola ni reintentos (D-78); el límite por origen
de red en memoria, que se pierde al reiniciar (D-79); y DMARC en `p=none`
(D-83). Las tres están en las decisiones aplazadas de `research.md`.

---

## 8. Fases

Continúan la numeración de la V7 (DP-154): fases desde la 48 y tareas desde
T382.

| Fase | Contenido | Por qué en este orden |
|---|---|---|
| **48** · Base | Tipos compartidos, `schema.prisma` y migraciones 24 y 25, configuración, módulo de correo con sus dos transportes y plantillas, enlaces y límites | Todo lo demás se apoya en ello |
| **49** · API | Alta, inicio de sesión, verificación, reenvío, recuperación, cuentas de demostración sin envíos y proceso programado | Depende de la fase 48 |
| **50** · Web | Foco en una línea, iconos, aviso de acceso, servicio de sesión, inicio de sesión, alta y pantallas nuevas con sus rutas | Necesita la API terminada |
| **51** · Demostración | Script, perfiles, generador, ficheros de ejemplo y pruebas | Independiente de la web; necesita el esquema |
| **52** · Procedimiento y publicación | `README.md` §8, Brevo y el dominio ([R]), baja de las cuentas de prueba y copia ([R]), `v1.2.0-rc.1`, envío de prueba y CE-027, carga de la demostración en producción ([R]) y `v1.2.0` | El servidor solo se toca con el código revisado |
| **53** · Validación y cierre | CE-001 en un teléfono, escenarios de HU-1 y HU-11, CE-005, auditoría, constitución, inventario e IPv6 ([R], si se puede) | Al final, sobre la aplicación publicada |

**Puntos de control propuestos:**

- **Los enlaces y las respuestas sin fugas** (el servicio de enlaces y la
  recuperación): un error ahí deja entrar en una cuenta ajena o revela quién
  está registrado.
- **La carga de demostración:** borra datos, y debe tocar solo sus cuatro
  cuentas.
- **El procedimiento del `README.md`:** la responsable lo sigue sin el agente
  delante, y por primera vez migra una base con datos reales.

Se fijan en `tasks.md`.

**Tareas de la responsable:** Brevo y el dominio, la baja de las cuentas de
prueba, la copia, la publicación, la carga en producción, la observación de
CE-001 y los registros `AAAA`. El agente prepara cada paso, comprueba desde
fuera lo que se puede y anota la constancia que ella le dé. **Las revisa la
responsable** con la constancia anotada.

---

## 9. Ampliación 8.1 · «Descubre Punto Claro»

`spec.md` 8.1.0 (HU-12, RF-237, RF-242, RF-263 a RF-266, CE-030), `research.md`
D-84 y D-85, `DESIGN.md` 3.7.0 (§8.32, §9.5, §9.10, §11.7) y DP-174 a DP-179.
**Solo cambian la web, los scripts de los clips y la documentación:** ni el
paquete compartido, ni la API, ni el contrato, ni el esquema, ni
`nginx.conf.template`, ni los ficheros de despliegue. Sin dependencias nuevas:
`playwright-cli` y `ffmpeg` son herramientas del equipo (D-85).

> **Revisión del 2026-12-28 (DP-179).** La primera versión de este apartado (un
> botón «Ver la demo» que abría en una ventana un vídeo de 30 segundos con
> música) se construyó en las sesiones 14 y 15 (T427 a T430) y se descarta antes
> de publicarse. T431 retira lo que quedó en el código.

### 9.1 Mapa de cambios

| Pieza | Dónde | Qué cambia | Decisión |
|---|---|---|---|
| Retirada de la ventana | `features/landing/video-demo/`, `app.routes.ts`, `shared/ventana/`, `styles.css`, `scripts/demo-video/MUSICA.md`, `.gitignore` | Se borran la ventana del vídeo y la ruta `demo`; las variantes que T427 añadió a `VentanaComponent` (`ancho="contenido"`, `altoMovil`, `sinPie` y Escape con pantalla completa) y sus clases de `styles.css`, si nada más las usa; `MUSICA.md` y la regla de la pista en `.gitignore` | DP-179 |
| Enlace de la portada | `features/landing/landing.component.ts` | «Descubre Punto Claro», enlace real a `/descubre`, en lugar del botón «Ver la demo» | RF-263, `DESIGN.md` §9.5 |
| Pestañas de demostración (nuevo) | `shared/pestanas-demostracion/` | El componente de `DESIGN.md` §8.32: pestañas accesibles, teléfono, clip, avance, pausa, movimiento reducido y error. Recibe la lista de pestañas (título, texto, clip e imagen) | RF-264, RF-265, D-84 |
| Vista (nueva) | `features/descubre/descubre.component.ts`, `app.routes.ts` | La pantalla de `DESIGN.md` §9.10, en la ruta **`/descubre`**, cargada bajo demanda y con `sinSesionGuard`. Las rutas de los ocho ficheros, en una sola constante | RF-237, RF-242, RF-263 |
| Iconos | `shared/iconos.ts` | Sin cambios: `play`, `pause`, `caret-right` y el de aviso ya existen | `DESIGN.md` §12.2 |
| Clips e imágenes | `apps/web/public/videos/` (nuevo) | Los cuatro MP4 y sus cuatro JPG, salidos del montaje | D-84 |
| Guion de grabación | `scripts/demo-video/guion.js` | Se reescribe: cuatro tramos, uno por pestaña, sin rótulos ni cierre; prepara «Alquiler» y retira «Plataforma de series» de grabaciones anteriores | D-85 |
| Montaje | `scripts/demo-video/montar.mjs` | Cuatro clips sin sonido, con sus JPG y la comprobación de CE-030 | D-85 |
| Procedimiento | `scripts/demo-video/README.md` | Cómo grabar de nuevo, con las órdenes probadas | RF-266 |
| Procedimiento de publicación | `README.md` §8.5, paso 9 | El envío real se repite también cuando cambian las plantillas de los correos (M-18 lo necesita en la `v1.3.0`) | DP-174 |

**La carpeta `public/videos/` no puede llamarse como una ruta.** Con
`public/demo/` y la ruta `/demo`, nginx respondía `301` y después `403` (D-84).

### 9.2 Grabación

Sigue el orden de `tasks.md` (fase 54). Lo que lleva **[R]** lo hace la
responsable:

1. Ya hecho: `ffmpeg` instalado (T426) y la sesión de grabación con la cuenta de
   la asalariada (T429). **[R]** Si la sesión ha caducado, la responsable la
   guarda de nuevo con las órdenes de `scripts/demo-video/README.md`, después de
   cargar otra vez la demostración en local.
2. El agente ejecuta el guion y el montaje, y deja los ocho ficheros en
   `apps/web/public/videos/`.
3. **[R]** La responsable ve los cuatro clips en la vista, en local, y da el
   visto bueno, o pide cambios concretos, que se hacen en el guion o en
   `DESIGN.md` §8.32, nunca editando un fichero a mano.

**Cuando cambie la interfaz** (S-12), se repiten los pasos 1 a 3 con el número
de grabación siguiente.

**`ng serve` no ve una carpeta nueva de `public/`** hasta que se reinicia: tras
crear `public/videos/`, la web de desarrollo se reinicia.

### 9.3 Pruebas

Pruebas de la web, con Vitest, sin ficheros de vídeo reales:

- **Portada:** el enlace, su texto, su icono y su destino; en la portada no hay
  ningún `<video>`.
- **Ruta:** `/descubre` muestra la vista sin sesión y lleva a `/movimientos`
  con sesión, también con la credencial caducada y renovable, como en T371.
  `/demo` ya no existe.
- **Pestañas:** el orden y los textos de §11.7; las flechas, Inicio y Fin;
  solo el clip elegido tiene fuente; `play()` al elegir y no con movimiento
  reducido; un `play()` rechazado deja el control en «reproducir»; `ended`
  pasa a la siguiente y de la última a la primera; elegir una pestaña o enfocar
  con teclado detiene el avance y pone el bucle; la pausa detiene el clip y el
  avance; el error muestra su texto.
- **Vista:** el título, la entrada, los dos enlaces y sus destinos, y el pie.

**Al retirar la ventana (T431), bajan las pruebas** de `video-demo` y de las
variantes de `VentanaComponent`. Es la única excepción a que el número no baje,
y se dice en la constancia con las cifras. Las pruebas de las demás ventanas no
cambian.

Los scripts de `scripts/demo-video/` no llevan pruebas automáticas: se
comprueban al ejecutarlos, y `montar.mjs` falla si un clip no cumple CE-030.

### 9.4 Publicación de la `v1.3.0`

- **Etiquetas:** `v1.3.0-rc.1` y, comprobada, `v1.3.0`. Las crea y sube la
  responsable. Incluyen las correcciones de los menores M-14 a M-21 (DP-174).
- **Sin migraciones:** del `README.md` §8.5, los pasos 1, 2 y 4 a 7. No hace
  falta la copia del paso 3, y el paso 8 no se repite. **El paso 9 sí:** cambia
  la plantilla del correo (M-18), y se comprueba en Gmail y en Outlook que el
  botón se ve claro y sin subrayar.
- **Vuelta atrás:** a la `v1.2.0`, sin tocar la base (README §8.6, punto 1).
- **Desde fuera,** el agente comprueba lo de siempre y además: `/descubre`
  carga también al abrirla directamente y al recargar; cada MP4 se sirve como
  `video/mp4` y responde a una petición por rangos; la portada no pide ninguno
  y la vista solo el de la pestaña elegida (CE-030).
- **En los teléfonos** ([R]): CE-030 y HU-12 en un iPhone y un Android, y el
  botón del aviso de acceso de 44 px (M-21).

### 9.5 Fases

| Fase | Contenido | Por qué en este orden |
|---|---|---|
| **54** · «Descubre Punto Claro» | T426 a T430 (hechas; la ventana se descarta), retirada de la ventana, enlace, pestañas, vista, guion y montaje de los cuatro clips con el visto bueno ([R]), escenarios, CE-005, auditoría y documentos | La vista se construye y se prueba sin depender de los clips; los clips, al final, con la interfaz ya cerrada |
| **55** · Publicación de `v1.3.0` | `v1.3.0-rc.1`, envío real (M-18), comprobación en los teléfonos y `v1.3.0` ([R]) | El servidor solo se toca con el código revisado |

Sin puntos de control: los dos cierres de fase bastan. La 8.1 no toca datos,
secretos ni la API.
