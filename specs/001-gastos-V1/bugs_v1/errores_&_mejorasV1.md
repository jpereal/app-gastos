# Errores y mejoras — V1

**Feature:** `001-gastos-v1`
**Origen:** reconocimiento del código posterior al cierre de la Fase 7.
**Inicio:** 2026-10-24

Registro de desviaciones, huecos, problemas e inconsistencias detectados al
recorrer el código flujo a flujo. **Aquí no se corrige nada.** Cada entrada se
resuelve después, en un commit propio, con el identificador de la tarea
afectada y la referencia del hallazgo, por ejemplo:
`T008: añade prueba de validación del entorno (EM-005)`.

---

## Cómo leer este documento

| Campo | Significado |
|---|---|
| **ID** | `EM-NNN`, correlativo y permanente |
| **Tipo** | `Doc` (la documentación no refleja el código) · `Spec` (contradicción en la propia especificación) · `Hueco` (falta prueba o comprobación) · `Diseño` (el código funciona pero tiene un riesgo o una dispersión) · `Error` (comportamiento incorrecto) |
| **Severidad** | `Alta` (rompe un requisito o un principio) · `Media` (riesgo real o confusión probable) · `Baja` (cosmético o higiene) |
| **Flujo** | Número del flujo en `document_for_developer/Introduccion_proyecto_&_flujos.md` (`—` si es general) |
| **Estado** | `Abierto` · `Corregido (commit)` · `Descartado (motivo)` · `Aplazado a V2 (motivo)` |

---

## Resumen

| ID | Tipo | Sev. | Flujo | Título | Estado |
|---|---|---|---|---|---|
| EM-001 | Spec | Media | 5 | CA-03 contradice RF-025 sobre la caducidad por inactividad | Corregido (a79b8ae) |
| EM-002 | Doc | Baja | — | `plan.md` §2 usa nombres que no existen en el código | Corregido (c90fa75) |
| EM-003 | Doc | Media | 5 | `plan.md` §8.1 y §8.4 describen interceptores y ficheros que no existen | Corregido (c90fa75) |
| EM-004 | Doc | Baja | 0 | `plan.md` §9 propone `ConfigModule` y no lista todas las variables | Corregido (c90fa75) |
| EM-005 | Hueco | Media | 0 | `validarEntorno` no tiene prueba automatizada (criterio de T008) | Corregido (5961223) |
| EM-006 | Diseño | Baja | 0 | La configuración validada no se reutiliza; cinco ficheros leen `process.env` | Aplazado (refactorización sin requisito, no bloquea; ver `specs/003-gastos-V3/pendientes-futuras-versiones.md` §5, 2026-10-31) |
| EM-007 | Diseño | Baja | 0 | `PORT` no se valida | Corregido (072cbe8) |
| EM-008 | Doc | Baja | 1 | `plan.md` §2 atribuye a `seed.ts` la siembra de categorías | Corregido (c90fa75) |
| EM-009 | Doc | Baja | 5 | La excepción de `PASSWORD_INCORRECTA` en el interceptor de refresco no está en el flujo de tokens | Corregido (cc65c57) |
| EM-010 | Error | Media | 0, 6, 9 | El alta y la edición de gasto aceptan fechas imposibles (`2026-02-30` se guarda como 2 de marzo) | Corregido (579608e) |
| EM-011 | Diseño | Baja | 0 | El `403` convertido en `404` conserva el mensaje original | Corregido (28b4500) |
| EM-012 | Diseño | Baja | 0 | El filtro registra los `4xx` esperados como `error` y con traza | Corregido (e0427cd) |
| EM-013 | Doc | Baja | 0 | `plan.md` §12 llama UUID al `idCorrelacion`, que son 8 caracteres hexadecimales | Corregido (c90fa75) |
| EM-014 | Error | Baja | 0 | Sin verificar ni probar: JSON mal formado y envoltura de error | Corregido (653f1f2) |
| EM-015 | Diseño | Baja | 0, 12 | La API no activa `enableShutdownHooks`: Prisma no se desconecta al recibir `SIGTERM` | Corregido (ac42352) |
| EM-016 | Hueco | Media | 0 | `pnpm typecheck` no revisa ningún fichero de `apps/web` | Corregido (f7210f0) |
| EM-017 | Diseño | Baja | 0, 3, 10 | Catálogo de sexo duplicado: `OPCIONES_SEXO`, tabla `d_sexo` y `@IsIn([1,2,3])` | Corregido (1911b41) |
| EM-018 | Doc | Media | 0 | El arranque en desarrollo no construye `@gastos/shared` y el README no lo indica | Corregido (ca657c2) |
| EM-019 | Hueco | Baja | 0 | `apps/web/vitest.config.ts` probablemente no lo usa el builder de Angular | Aplazado (confirmado sin uso, no bloquea; ver `specs/003-gastos-V3/pendientes-futuras-versiones.md` §5, 2026-10-31) |
| EM-020 | Diseño | Baja | 1 | Cuatro claves foráneas hacia catálogos mantienen `ON UPDATE CASCADE` | Corregido (3add8fe) |
| EM-021 | Doc | Baja | 1 | `data-model.md`, `plan.md` y `AGENTS.md` con datos que no cuadran con el código ni entre sí | Corregido (a56b030) |
| EM-022 | Hueco | Baja | 1, 5 | La limpieza periódica de `refresh_token` del modelo de datos no existe ni tiene tarea | Corregido (registrado como deuda, 5db274b) |
| EM-023 | Hueco | Media | 1, 8, 9 | Las normas de la base de datos (`CHECK`, disparadores, `f_unaccent`) solo se prueban por existencia, no por comportamiento | Corregido (5ecb79b) |
| EM-024 | Doc | Media | 1, 12 | No hay procedimiento escrito para migrar y sembrar un entorno desplegado; la imagen no incluye la CLI | Aplazado (necesario antes del primer despliegue fuera de local, no bloquea; ver `specs/003-gastos-V3/pendientes-futuras-versiones.md` §5, 2026-10-31) |
| EM-025 | Error | Media | 5–11 | Las rutas con datos personales no envían Cache-Control: private, no-store | Corregido (dfb6b98) |
| EM-026 | Error | **Alta** | 5 | Cerrar sesión con el token de acceso caducado no revoca la sesión y un recargado vuelve a entrar | Corregido (8919233) |
| EM-027 | Error | Media | 5 | Carrera en la rotación del refresh: dos refrescos simultáneos pueden cerrar la sesión de un usuario legítimo | Corregido (5525d5b, 6b6b1c9) |
| EM-028 | Diseño | Media | 4 | El tiempo de respuesta del login revela si un correo está registrado | Corregido (87adafb) |
| EM-029 | Diseño | Media | 4, 11 | La limitación de intentos se reinicia con un login correcto y no cubre la verificación de contraseña de perfil | Corregido (314334c) |
| EM-030 | Error | Baja | 0, 5 | `JWT_ACCESS_TTL` sin unidad se interpreta en segundos para la cookie y en milisegundos para el JWT | Corregido (361040a) |
| EM-031 | Error | Media | 8 | `GastosStore` no descarta respuestas obsoletas: filtros, búsqueda y "ver más" pueden mezclar resultados | Corregido (9eb0dad) |
| EM-032 | Error | Media | 5, 8, 11 | `GastosStore` no se vacía al cerrar sesión: otro usuario en la misma pestaña ve datos y filtros del anterior | Corregido (ca2f84e) |
| EM-033 | Diseño | Media | 6, 7 | Zona horaria inconsistente: formulario y API usan `Europe/Madrid`, los indicadores la hora del navegador | Corregido (3cf5cf6) |
| EM-034 | Error | Baja | 6, 9 | Importe que redondea por encima de `DECIMAL(12,2)` o identificador fuera de rango `BIGINT` dan `500` | Corregido (de381e6) |
| EM-035 | Diseño | Baja | 6, 9 | El formulario de gasto descarta el mensaje del servidor y trata cualquier fallo de carga como "no existe" | Corregido (f9e638d) |
| EM-036 | Diseño | Baja | 3, 4, 11 | RN-001: `ñ` o `á` no cuentan como letra; el login no limita la longitud de la contraseña | Corregido (1c5f155) |
| EM-037 | Diseño | Baja | 11 | El cambio de contraseña y la revocación de sesiones no van en una transacción | Corregido (9b16dd2) |
| EM-038 | Diseño | Baja | 5 | Un `POST /auth/refresh` fallido no borra las cookies, al contrario de lo que dice el diagrama de tokens | Corregido (64e6d03) |
| EM-039 | Diseño | Baja | 12 | `GET /health` responde `200` aunque la base de datos falle: no sirve como sonda de disponibilidad | Corregido (94b8c45) |
| EM-040 | Diseño | Baja | 0, 5 | `validarEntorno` acepta un TTL de cero (`0`, `0m`): la sesión nacería caducada | Corregido (854532b) |
| EM-041 | Doc | Baja | 5 | El diagrama de tokens detecta el reuso por `revocado_en`; el código lo hace por `usado_en` | Corregido (757e9ce) |
| EM-042 | Doc | Baja | 5 | `flujo-tokens.md` y `flujo-tokens.mmd` se citan en tres documentos y no existen | Corregido (acedd98) |
| EM-043 | Doc | Baja | 1 | El README dice «seis tablas» y el esquema tiene siete | Corregido (1805559) |
| EM-044 | Doc | Baja | 0, 5 | El README propone desactivar `Secure` por una variable de entorno que no existe | Corregido (a1f7695) |
| EM-045 | Doc | Baja | 4, 12 | `plan.md` §11 afirma que no hay estado compartido entre réplicas, pero la limitación de intentos vive en memoria | Corregido (483182d) |
| EM-046 | Hueco | Baja | 0 | `pnpm typecheck` falla en un clon limpio porque no construye antes `@gastos/shared` | Corregido (f7210f0) |

---

## Detalle

### EM-001 · CA-03 contradice RF-025 sobre la caducidad por inactividad

- **Tipo:** Spec · **Severidad:** Media · **Flujo:** 5 (ciclo de sesión) · **Estado:** Corregido (a79b8ae)
- **Dónde:** `spec.md` §11, CA-03 (líneas 469-470) frente a RF-025 y la nota de
  cambios 1.2.0.
- **Qué pasa:** CA-03 dice que la inactividad quedó resuelta como *"un mes
  natural"*. RF-025 y la nota de la versión 1.2.0 dicen **7 días**. El código
  sigue los 7 días (`.env.example`: `JWT_REFRESH_TTL=7d`).
- **Por qué importa:** es la propia especificación, la de mayor autoridad
  después de la constitución, contradiciéndose. Quien lea solo CA-03 llegará a
  una conclusión equivocada.
- **Propuesta:** actualizar el texto de CA-03 para que remita a la versión 1.2.0
  y a los 7 días.

### EM-002 · `plan.md` §2 usa nombres que no existen en el código

- **Tipo:** Doc · **Severidad:** Baja · **Flujo:** — · **Estado:** Corregido (c90fa75)
- **Dónde:** `plan.md` §2, líneas 92-125.
- **Qué pasa:** el árbol del plan nombra `apps/api/src/categorias/` y
  `packages/shared/src/categoria.ts`. En el código son
  `apps/api/src/catalogos/` (agrupa países, monedas y categorías) y
  `packages/shared/src/catalogo.ts`.
- **Propuesta:** actualizar el árbol del plan.

### EM-003 · `plan.md` §8.1 y §8.4 describen interceptores y ficheros que no existen

- **Tipo:** Doc · **Severidad:** Media · **Flujo:** 5 (ciclo de sesión) y
  transversal del frontend. · **Estado:** Corregido (c90fa75)
- **Dónde:** `plan.md` §8.1 (líneas 505-523) y §8.4 (líneas 555-561).
- **Qué pasa:**
  - §8.1 nombra `core/auth/auth.guard.ts`, `core/auth/auth.interceptor.ts`,
    `core/http/error.interceptor.ts` y `shared/money.pipe.ts`. En el código
    existen `sesion.guard.ts`, `credenciales.interceptor.ts`,
    `refresco.interceptor.ts` e `importe.pipe.ts`, y no hay carpeta `core/http/`.
  - §8.4 dice que el interceptor de errores *"traduce los demás errores a un
    mensaje para el servicio de notificación"*. **Ese interceptor no existe**:
    cada componente llama a `NotificacionService` por su cuenta
    (`formulario.component.ts`, `lista.component.ts`, `perfil.component.ts`,
    `baja-cuenta-modal.component.ts` y `cambio-password-modal.component.ts`).
- **Por qué importa:** RF-130 pide un *"mecanismo único y consistente"* para los
  mensajes. El servicio es único, pero la traducción de error a mensaje está
  repartida. Hay que confirmar, al estudiar el flujo, si el resultado es
  consistente o si cada componente traduce de forma distinta.
- **Propuesta:** decidir entre actualizar el plan a la realidad (un servicio
  único y traducción en cada componente) o crear el interceptor de errores. Si
  se elige lo segundo, requiere actualizar antes `tasks.md` (Principio VIII).

### EM-004 · `plan.md` §9 propone `ConfigModule` y no lista todas las variables

- **Tipo:** Doc · **Severidad:** Baja · **Flujo:** 0 · **Estado:** Corregido (c90fa75)
- **Dónde:** `plan.md` §9 (líneas 593-617) frente a `apps/api/src/main.ts`,
  `apps/api/src/config/env.ts` y `.env.example`.
- **Qué pasa:**
  - El plan indica `ConfigModule.forRoot({ envFilePath: '../../.env' })`. El
    código carga el `.env` con `dotenv` y `buscarRaizMonorepo()`, y no depende
    de `@nestjs/config`. El objetivo (un único `.env` en la raíz) se cumple.
  - La tabla de variables no incluye `TRUST_PROXY`, `PORT` ni
    `CATALOGOS_MAX_AGE`, que sí lee el código y dos de las cuales aparecen en
    `.env.example`.
- **Propuesta:** actualizar §9 con el mecanismo real y las tres variables
  opcionales.

### EM-005 · `validarEntorno` no tiene prueba automatizada

- **Tipo:** Hueco · **Severidad:** Media · **Flujo:** 0 · **Estado:** Corregido (5961223)
- **Dónde:** `apps/api/src/config/env.ts`. No existe ningún `*.spec.ts` que lo
  importe.
- **Qué pasa:** el criterio de T008 (*"si falta una variable obligatoria, la API
  falla al arrancar"*) y la verificación del Principio II no tienen prueba.
  `parsearDuracionMs` se prueba solo de forma indirecta, a través de
  `cookies.spec.ts` y `refresh.service.spec.ts`.
- **Propuesta:** añadir `apps/api/test/env.spec.ts` con estos casos:
  - variable ausente;
  - variable vacía o con solo espacios;
  - varias variables ausentes a la vez, comprobando que el mensaje las lista
    todas;
  - TTL con formato inválido;
  - entorno completo y válido.

  Como la función recibe `env` como parámetro, no hace falta tocar
  `process.env`.

### EM-006 · La configuración validada no se reutiliza

- **Tipo:** Diseño · **Severidad:** Baja · **Flujo:** 0 · **Estado:** Aplazado (refactorización sin requisito; la validación ocurre antes de instanciar los servicios; anotado como deuda en plan.md A.6; ver `specs/003-gastos-V3/pendientes-futuras-versiones.md` §5)
- **Dónde:** `validarEntorno()` devuelve `ConfiguracionEntorno`, pero solo
  `main.ts` lo usa (`CORS_ORIGIN`, `TRUST_PROXY`, `PORT`).
  `auth/token.service.ts`, `auth/refresh.service.ts`, `auth/cookies.ts` y
  `catalogos/cache.ts` leen `process.env` directamente.
- **Qué pasa:** hay cinco sitios que conocen nombres de variables, y
  comprobaciones duplicadas (`TokenService` vuelve a comprobar `JWT_SECRET`).
  No falla, porque la validación ocurre antes de que Nest instancie los
  servicios, pero dispersa la configuración.
- **Propuesta:** valorar si se registra la configuración validada como
  proveedor inyectable. Es una refactorización sin requisito asociado, así que
  solo procede si se decide de forma explícita. Si no, se descarta y se deja
  constancia del motivo.

### EM-007 · `PORT` no se valida

- **Tipo:** Diseño · **Severidad:** Baja · **Flujo:** 0 · **Estado:** Corregido (072cbe8)
- **Dónde:** `apps/api/src/main.ts`, `app.listen(config.PORT || 3000)`.
- **Qué pasa:** un valor como `PORT=abc` no se detecta en la validación del
  entorno, sino al intentar escuchar.
- **Propuesta:** validar en `validarEntorno` que, si `PORT` está presente, sea
  un entero válido. Impacto bajo.

### EM-008 · `plan.md` §2 atribuye a `seed.ts` la siembra de categorías

- **Tipo:** Doc · **Severidad:** Baja · **Flujo:** 1 (esquema y siembra) · **Estado:** Corregido (c90fa75)
- **Dónde:** `plan.md` línea 99: `seed.ts — Catálogos: países, monedas,
  categorías`.
- **Qué pasa:** el propio plan, en §5, y el código cargan las categorías con una
  migración (`20261010145301_seed_categorias`). `seed.ts` solo siembra países,
  monedas y sexo.
- **Propuesta:** corregir la línea del árbol.

### EM-009 · Excepción de `PASSWORD_INCORRECTA` no documentada en el flujo de tokens

- **Tipo:** Doc · **Severidad:** Baja · **Flujo:** 5 (ciclo de sesión)
- **Dónde:** `apps/web/src/app/core/auth/refresco.interceptor.ts`,
  `esErrorDeSesion()`.
- **Qué pasa:** el interceptor no trata como sesión caducada un `401` con código
  `PASSWORD_INCORRECTA` (hallazgo H-01). Es correcto: sin esa excepción, una
  contraseña mal escrita al cambiarla o al dar de baja la cuenta dispararía un
  refresco y cerraría la sesión. Pero solo consta en `plan.md` §12, no en
  `Diagrama de flujo tokens.md` ni en §8.4.
- **Propuesta:** añadir el caso al diagrama de tokens y a §8.4. Se confirmará al
  estudiar el flujo 5.

### EM-010 · El alta y la edición de gasto aceptan fechas imposibles

- **Tipo:** Error · **Severidad:** Media · **Flujo:** 0 (validación), 6 (alta)
  y 9 (edición) · **Estado:** Corregido (579608e)
- **Dónde:**
  - `apps/api/src/gastos/dto/crear-gasto.dto.ts` y `actualizar-gasto.dto.ts`:
    `fechaGasto` solo se valida con `@Matches(/^\d{4}-\d{2}-\d{2}$/)`.
  - `apps/api/src/gastos/gastos.repository.ts`, líneas 32 y 103:
    `new Date(\`${fechaGasto}T00:00:00.000Z\`)`.
- **Qué pasa:**
  - La corrección H-04 (`82202a2`, decorador `@IsFechaValida` en
    `common/fecha-validator.ts`) se aplicó a los parámetros de consulta
    (`lista-gastos-consulta.dto.ts`, `resumen-consulta.dto.ts`) pero **no a las
    escrituras**.
  - En Node, `new Date('2026-02-30T00:00:00.000Z')` da `2026-03-02`, sin error.
    Por lectura del código, un `POST /api/gastos` con `fechaGasto: "2026-02-30"`
    guardaría el 2 de marzo y respondería `201`.
  - Con `"2026-13-01"`, `new Date` da `Invalid Date`. Lo esperable es que Prisma
    falle y el filtro responda `500 ERROR_INTERNO` en lugar de `400 VALIDACION`.
  - **No verificado con una petición real**: deducido del código y del
    comportamiento de `Date` comprobado en Node.
- **Por qué importa:** se guarda un dato distinto del enviado, sin avisar.
  RF-092 exige que la edición valide igual que el alta, y lo hace, pero las dos
  validan menos que las consultas. El frontend usa un selector de fecha, así que
  el caso solo llega por llamadas directas a la API, que es justo lo que RF-077
  pide cubrir (*"por cualquier otra vía"*).
- **Propuesta:**
  - Añadir `@IsFechaValida()` a `fechaGasto` en los dos DTO.
  - Añadir pruebas con `2026-02-30` y `2026-13-01` en el alta y en la edición.
  - Encaja en T062 y T077 como corrección de revisión.

### EM-011 · El `403` convertido en `404` conserva el mensaje original

- **Tipo:** Diseño · **Severidad:** Baja · **Flujo:** 0 · **Estado:** Corregido (28b4500)
- **Dónde:** `apps/api/src/common/error.filter.ts`, líneas 249-252 y 274-281.
- **Qué pasa:** el filtro cambia el estado `403` por `404` y el código por
  `NO_ENCONTRADO`, pero el `mensaje` sale de `obj.message`. Un
  `new ForbiddenException()` de Nest, o un guard que devuelva `false`,
  produciría un `404` con el mensaje *"Forbidden resource"*. Eso delata que el
  recurso existe y además está en inglés. El test
  (`test/error.filter.spec.ts`, caso H-15) comprueba el estado y el código,
  pero no el mensaje.
- **Riesgo actual:** latente. Hoy ningún código lanza `ForbiddenException` y
  ningún guard devuelve `false`.
- **Propuesta:** cuando el estado original sea `403`, forzar también el mensaje
  *"No se ha encontrado el recurso solicitado"* y comprobarlo en el test.

### EM-012 · El filtro registra los `4xx` esperados como `error` y con traza

- **Tipo:** Diseño · **Severidad:** Baja · **Flujo:** 0 · **Estado:** Corregido (e0427cd)
- **Dónde:** `apps/api/src/common/error.filter.ts`, líneas 292-298.
- **Qué pasa:** toda excepción se registra con `logger.error` y la traza
  completa, incluidos los `401` de `/auth/me` al abrir la app sin sesión, los
  `400` de validación y los `404`. Los `5xx` reales quedan enterrados entre
  ruido.
- **Propuesta:** registrar los `4xx` con `warn` y sin traza, y reservar `error`
  con traza para los `5xx` y las excepciones no HTTP. Hay que mantener el
  `idCorrelacion` en todos los casos, porque el Principio IV depende de él.

### EM-013 · `plan.md` §12 llama UUID al `idCorrelacion`

- **Tipo:** Doc · **Severidad:** Baja · **Flujo:** 0 · **Estado:** Corregido (c90fa75)
- **Dónde:** `plan.md` §12, fila del Principio IV (*"identificador UUID de
  correlación"*).
- **Qué pasa:** `error.filter.ts` genera `randomBytes(4).toString('hex')`, es
  decir, 8 caracteres hexadecimales, que coinciden con el ejemplo del contrato
  (`a3f2c891`).
- **Propuesta:** corregir el texto de §12.

### EM-014 · Sin verificar ni probar: JSON mal formado y envoltura de error

- **Tipo:** Error · **Severidad:** Baja · **Flujo:** 0 · **Estado:** Corregido (653f1f2)
- **Qué falta:** un cuerpo JSON mal formado falla en el *body parser* de Express,
  antes de llegar a guards, pipes y controladores. No he podido confirmar por
  lectura que ese error pase por `ErrorFilter` y salga como
  `{codigo, mensaje, idCorrelacion}`, en lugar de la respuesta por defecto de
  Express o de Nest. Ningún test lo cubre.
- **Propuesta:** añadir una prueba de integración (`POST /api/auth/login` con el
  cuerpo `{"a":`) que compruebe el estado `400` y la envoltura. Si falla, es un
  incumplimiento de RF-131 y pasa a ser de tipo Error.

### EM-015 · La API no activa `enableShutdownHooks`

- **Tipo:** Diseño · **Severidad:** Baja · **Flujo:** 0 (arranque) y 12
  (despliegue) · **Estado:** Corregido (ac42352)
- **Dónde:** `apps/api/src/main.ts` (no llama a `app.enableShutdownHooks()`) y
  `apps/api/src/prisma/prisma.service.ts` (`onModuleDestroy` → `$disconnect()`).
- **Qué pasa:** sin los *shutdown hooks*, Nest no escucha `SIGTERM` ni `SIGINT`.
  Cuando Docker o un orquestador paran el contenedor (`docker stop` envía
  `SIGTERM`), el proceso termina sin ejecutar `onModuleDestroy`. Las conexiones
  a la base de datos no se cierran de forma ordenada y las peticiones en curso
  se cortan. Hoy `onModuleDestroy` solo se ejecuta en las pruebas, que llaman a
  `app.close()`.
- **Por qué importa poco en V1:** PostgreSQL y Neon liberan las conexiones
  huérfanas por su cuenta. Pero `plan.md` §11 deja preparado el despliegue en
  Kubernetes, donde los reinicios son frecuentes.
- **Propuesta:** añadir `app.enableShutdownHooks()` en `bootstrap()` antes de
  `listen`. Encaja en T106 o T107 como corrección de revisión.

### EM-016 · `pnpm typecheck` no revisa ningún fichero de `apps/web`

- **Tipo:** Hueco · **Severidad:** Media · **Flujo:** 0 · **Estado:** Corregido (f7210f0)
- **Dónde:** `package.json` (raíz), script `typecheck`:
  `pnpm -r exec tsc --noEmit`. En `apps/web/tsconfig.json`: `"files": []` y
  `references` a `tsconfig.app.json` y `tsconfig.spec.json`.
- **Qué pasa:** con un `tsconfig` de tipo "solución", `tsc --noEmit` sin `-b`
  no compila nada. **Comprobado el 2026-10-24:**
  `pnpm --filter web exec tsc --noEmit --listFiles` lista **0 ficheros**.
  El script se añadió en `8d7aa84 T002 (revision F2)` como comprobación global,
  pero para la web siempre pasa. `ng build` y `ng test` sí comprueban los tipos
  de la web, así que el riesgo real es la falsa confianza en `pnpm typecheck`.
- **Propuesta:** en la web, ejecutar
  `tsc -p tsconfig.app.json --noEmit` y `tsc -p tsconfig.spec.json --noEmit`, o
  `ng build`. Para eso, añadir un script `typecheck` propio en
  `apps/web/package.json` y hacer que el raíz use `pnpm -r typecheck`.

### EM-017 · Catálogo de sexo duplicado

- **Tipo:** Diseño · **Severidad:** Baja · **Flujo:** 0, 3 (registro) y 10
  (perfil) · **Estado:** Corregido (1911b41)
- **Dónde:**
  - `packages/shared/src/usuario.ts`: `OPCIONES_SEXO` (1 Mujer, 2 Hombre,
    3 Otro);
  - tabla `d_sexo`, sembrada en `prisma/seed.ts`;
  - `apps/api/src/auth/dto/registro.dto.ts`: `@IsIn([1, 2, 3])`.
- **Qué pasa:** el mismo catálogo vive en tres sitios. El contrato no tiene una
  ruta `/sexos` (a diferencia de `/paises` y `/monedas`), por eso la web usa la
  constante (`e33f136 T030, hallazgo 9 de F2`). Si se cambiara la tabla, ni la
  constante ni el DTO se enterarían, y la clave foránea de `f_usuario` podría
  rechazar un código que el DTO acepta, o al revés.
- **Propuesta:** como mínimo, hacer que el DTO use
  `OPCIONES_SEXO.map(o => o.codigo)` en lugar de `[1, 2, 3]` literal, y añadir
  una prueba que compare la constante con `d_sexo`. Crear una ruta `/sexos`
  sería alcance nuevo y requeriría actualizar antes la especificación. Se
  confirmará al estudiar los flujos 1 y 3.

### EM-018 · El arranque en desarrollo no construye `@gastos/shared`

- **Tipo:** Doc · **Severidad:** Media · **Flujo:** 0 · **Estado:** Corregido (ca657c2)
- **Dónde:**
  - `apps/api/package.json` (`start:dev`) y `apps/web/package.json` (`start`)
    no tienen un paso previo que construya el paquete;
  - `README.md`, *Puesta en marcha*, no lo menciona;
  - `packages/shared/dist/` está en `.gitignore`.
- **Qué pasa:** desde `fcb9b12 T009`, las apps consumen `@gastos/shared` desde
  `dist/`. Solo `pretest` (en las dos apps) y los `Dockerfile` lo construyen.
  En un clon limpio, siguiendo el README, lo esperable es que
  `pnpm --filter api start:dev` falle con *"Cannot find module
  '@gastos/shared'"*. **Deducido, no probado en un clon limpio.**
- **Propuesta:** añadir el paso `pnpm --filter @gastos/shared build` al README,
  o un `prestart:dev` y `prestart` equivalentes al `pretest`. Lo segundo
  modifica scripts, así que conviene decidirlo explícitamente.

### EM-019 · `apps/web/vitest.config.ts` probablemente sin uso

- **Tipo:** Hueco · **Severidad:** Baja · **Flujo:** 0 · **Estado:** Aplazado (confirmado sin uso, no bloquea; ver `specs/003-gastos-V3/pendientes-futuras-versiones.md` §5)
- **Dónde:** `apps/web/vitest.config.ts` (creado en `508c4b5 T012`) y
  `apps/web/angular.json` (`"test": { "builder": "@angular/build:unit-test" }`,
  sin opciones).
- **Qué pasa:** `pnpm --filter web test` ejecuta `ng test`, que usa el builder
  de Angular con su propia configuración de Vitest. Por lo que sé, ese builder
  solo carga un `vitest.config.ts` externo si se indica con la opción
  `runnerConfig`, que aquí no está. Si es así, el fichero no tiene efecto y
  confunde a quien lo lea. **No verificado.**
- **Propuesta:** comprobarlo, por ejemplo cambiando temporalmente el
  `environment` del fichero y viendo si las pruebas lo notan. Después, borrar el
  fichero o enlazarlo con `runnerConfig`.

### EM-020 · Cuatro claves foráneas hacia catálogos mantienen `ON UPDATE CASCADE`

- **Tipo:** Diseño · **Severidad:** Baja · **Flujo:** 1 · **Estado:** Corregido (3add8fe)
- **Dónde:** `apps/api/prisma/migrations/20261010143703_init/migration.sql`,
  líneas 108, 111, 117 y 120:
  - `f_usuario_cod_pais_fkey`;
  - `f_usuario_cod_moneda_fkey`;
  - `f_gasto_cod_moneda_fkey`;
  - `f_gasto_cod_categoria_fkey`.

  Todas con `ON DELETE RESTRICT ON UPDATE CASCADE`, el valor por defecto de
  Prisma. En `schema.prisma` no llevan `onDelete` ni `onUpdate`.
- **Qué pasa:** la corrección `e617f3a T015 (revision F1)` cambió a
  `NO ACTION` solo `cod_padre` y `cod_sexo`. `data-model.md` §8 dice
  *"Ninguna clave foránea hacia los catálogos lleva cascada.
  `f_gasto.cod_categoria` es `NO ACTION` por omisión"*. Con `ON UPDATE CASCADE`,
  un `UPDATE d_categoria SET cod_categoria = …` sobre un código en uso no falla:
  arrastra el nuevo código a todos los gastos. Eso contradice *"los códigos son
  permanentes y no se renumeran nunca"* (`data-model.md` §4.4 y `AGENTS.md`), que
  quedan protegidos solo por la disciplina y no por el motor.
- **Propuesta:**
  - Añadir `onDelete: NoAction, onUpdate: NoAction` a las cuatro relaciones en
    `schema.prisma`.
  - Generar la migración con `prisma migrate dev`.
  - Añadir una aserción en `esquema.spec.ts`.

  `RESTRICT` y `NO ACTION` en el borrado son prácticamente equivalentes; lo
  relevante es el `ON UPDATE`.

### EM-021 · Documentación de datos que no cuadra con el código ni entre sí

- **Tipo:** Doc · **Severidad:** Baja · **Flujo:** 1 · **Estado:** Corregido (a56b030)
- **Qué no cuadra:**
  1. `data-model.md` §11 pone las extensiones antes de las tablas. En el código,
     `init` (`20261010143703`) va antes que `extensiones` (`20261010143804`).
     Funciona porque ninguna tabla las necesita.
  2. `data-model.md` §6 dice que la vista tiene *"siete columnas"*. El SQL del
     propio documento y el criterio de T025 dicen **nueve**.
  3. `data-model.md` §6, *Ejemplo*, usa los códigos `100 / 110 / 111`, que no
     siguen el esquema `N1×10000 + N2×100 + N3` definido en §4.4. Los reales
     son, por ejemplo, `10000 / 10100 / 10101`.
  4. `data-model.md` §9 dice que `seed.ts` carga los catálogos y que
     `d_categoria` está *"Pendiente de CA-01"*. Las categorías se cargan por
     migración (`20261010145301_seed_categorias`) y CA-01 está resuelta. Está
     relacionado con EM-008.
  5. `plan.md` §5 habla de *"tres elementos no expresables"*. `AGENTS.md` dice
     *"Cuatro elementos"* y después enumera cinco: vista, `CHECK`, índice de
     `lower(email)`, `f_unaccent` con su índice GIN y disparadores.
  6. `data-model.md` §5.3 define `f_unaccent` como
     `SELECT unaccent('unaccent', $1)`. La migración
     `20261010144401_busqueda` usa
     `public.unaccent('public.unaccent'::regdictionary, $1)`, con el esquema
     indicado, que no depende del `search_path`. El código es más robusto que el
     documento; hay que actualizar el documento.
  7. `specs/001-gastos-V1/seed-categorias.sql` envuelve la siembra en
     `BEGIN;` … `COMMIT;` y tiene el recuento de volumen dentro del mismo bloque
     de verificación. La migración `20261010145301_seed_categorias` no tiene
     `BEGIN`/`COMMIT`, y el recuento está en una migración aparte
     (`20261010170547_verificar_volumen_categorias`). Lo segundo está explicado
     (`8705ab2`: una migración aplicada no se edita); lo primero no. Conviene
     anotar en el fichero de `specs/` que la migración es la fuente vigente y
     por qué no lleva control de transacción.
- **Propuesta:** corregir los cinco textos. No afecta al código.

### EM-022 · La limpieza periódica de `refresh_token` no existe

- **Tipo:** Hueco · **Severidad:** Baja · **Flujo:** 1 y 5 · **Estado:** Corregido (registrado como deuda, 5db274b)
- **Dónde:** `data-model.md` §5.4, *Limpieza*: *"Los tokens caducados no se
  borran solos. Un proceso periódico elimina los que llevan más de 30 días
  vencidos. No es crítico en V1 […] pero conviene que exista antes de abrir el
  sistema."*
- **Qué pasa:** no hay código que borre tokens caducados (búsqueda de
  `deleteMany` y de purgas en `apps/api/src`: solo aparece la purga en memoria
  del límite de intentos). Tampoco hay ninguna tarea en `tasks.md` ni entrada en
  la deuda de `plan.md` §13. El texto, en presente, da a entender que existe.
- **Propuesta:** registrarlo como deuda en `plan.md` §13 o como fuera de alcance
  de la V1 en `spec.md` §9 (Principio IX), y reescribir §5.4 en futuro. Crearlo
  sería alcance nuevo y requeriría actualizar antes la especificación.

### EM-023 · Las normas de la base de datos solo se prueban por existencia

- **Tipo:** Hueco · **Severidad:** Media · **Flujo:** 1 (esquema), 8 (búsqueda)
  y 9 (edición) · **Estado:** Corregido (5ecb79b)
- **Dónde:**
  - `apps/api/test/esquema.spec.ts` comprueba, consultando el catálogo del
    sistema, que **existen** las `CHECK`, los índices, la función `f_unaccent`
    (y que es `IMMUTABLE`) y los disparadores;
  - `apps/api/src/gastos/lista.repository.spec.ts`, líneas 256-284: el caso
    *"cafe encuentra Café"* usa un `PrismaService` simulado
    (`$queryRaw: vi.fn()` con `mockResolvedValueOnce([gastoCafe])`). Devuelve
    el resultado preparado sin ejecutar el SQL.
- **Qué pasa:** ninguna prueba ejecuta contra una base de datos real los
  comportamientos que piden los criterios:
  - **T023**: *"Insertar un gasto con importe cero o negativo falla"*;
  - **T022**: *"insertar `Ana@x.com` tras `ana@x.com` falla"*;
  - **T026**: *"Un `UPDATE` sobre un gasto cambia `updated_at` y deja
    `created_at` intacto"*;
  - **T086**: *"cafe encuentra Café"* a través de `f_unaccent`;
  - **T021**: *"insertar un nivel 2 huérfano falla"*.

  Las tareas están marcadas como hechas; es probable que se comprobaran a mano
  al implementarlas, pero no queda una prueba que lo repita. Una regresión, por
  ejemplo un disparador eliminado por error o una consulta que deje de usar
  `f_unaccent`, no la detectaría la suite.
- **Propuesta:** añadir a `esquema.spec.ts`, o a una suite de integración nueva
  contra la misma base efímera, casos de comportamiento:
  - `INSERT` con `value_gasto = 0` que debe fallar;
  - `INSERT` de un correo que solo cambia en mayúsculas;
  - `UPDATE` que intenta cambiar `created_at`;
  - `INSERT` de una categoría huérfana de nivel 2;
  - `GET /api/gastos?busqueda=cafe` con un gasto "Café" real.

  Encaja en T029 como corrección de revisión.

### EM-024 · No hay procedimiento para migrar y sembrar un entorno desplegado

- **Tipo:** Doc · **Severidad:** Media · **Flujo:** 1 (esquema y siembra) y 12
  (despliegue) · **Estado:** Aplazado (necesario antes del primer despliegue
  fuera de local, no bloquea; ver `specs/003-gastos-V3/pendientes-futuras-versiones.md` §5)
- **Dónde:**
  - `apps/api/Dockerfile`: tras `pnpm deploy --prod`, elimina expresamente
    `node_modules/.bin/prisma`, `node_modules/prisma` y `@prisma/engines`
    (T107, N-01), y no incluye `ts-node`, que es dependencia de desarrollo. El
    `CMD` es solo `node dist/main`;
  - `README.md`, línea 128: `prisma migrate deploy   # En entornos desplegados`,
    sin más detalle;
  - `plan.md` §11 no lo trata.
- **Qué pasa:** desde el contenedor de producción no se pueden ejecutar ni
  `prisma migrate deploy` ni `prisma db seed`. `data-model.md` §9 dice que los
  catálogos *"se cargan en todos los entornos, incluido el de producción"*, pero
  no está escrito **quién, desde dónde y con qué cadena de conexión** lo hace.
  Lo lógico sería desde una máquina de desarrollo o un paso de CI, con
  `DATABASE_URL_UNPOOLED` de la rama `main` de Neon. Si no se hace, la API
  arranca (`$connect` funciona) pero falla en la primera consulta a una tabla
  inexistente.
- **Propuesta:** documentar el procedimiento en el README o en `plan.md` §11:
  1. `migrate deploy` con la cadena directa del entorno;
  2. `db seed`;
  3. arrancar la imagen.

  Otra opción sería una imagen o etapa de "migración" separada. Eso es decisión
  de despliegue y quedaría para V2 junto con Kubernetes. Relacionado con EM-015.

---

> Los hallazgos EM-025 a EM-039 salen del análisis de los flujos 2 a 12 hecho el
> 2026-10-25, sin informe explicativo. Cada uno indica si está comprobado,
> deducido de la lectura del código o pendiente de verificar.

### EM-025 · Las rutas con datos personales no envían `Cache-Control: private, no-store`

- **Tipo:** Error · **Severidad:** Media · **Flujo:** 5 a 11 · **Estado:** Corregido (dfb6b98)
- **Dónde:** `plan.md` §4.4: *"en cualquier ruta de `/gastos` o `/usuarios` la
  cabecera es `private, no-store`"*. Buscando en `apps/api/src`, la única
  cabecera `Cache-Control` está en `catalogos/cache.ts`.
- **Qué pasa:** `GET /api/gastos`, `/gastos/resumen`, `/gastos/:id`,
  `/usuarios/me` y `/auth/me` salen sin `Cache-Control`. Express añade un
  `ETag` débil por defecto, así que el navegador puede guardar en su caché de
  disco respuestas con gastos y datos personales y reutilizarlas
  revalidándolas. En un equipo compartido, esos datos quedan en el disco
  después de cerrar sesión.
- **Propuesta:** un interceptor o middleware que añada
  `Cache-Control: private, no-store` a todas las rutas salvo los catálogos, más
  una prueba que lo compruebe.

### EM-026 · Cerrar sesión con el token de acceso caducado no revoca la sesión

- **Tipo:** Error · **Severidad:** **Alta** · **Flujo:** 5 · **Estado:** Corregido (8919233). Rompe RF-026 y el
  escenario 6 de HU-1.
- **Dónde:**
  - `apps/api/src/auth/auth.controller.ts`: `POST /auth/logout` lleva
    `@UseGuards(SesionGuard)`, así que exige un `access_token` válido;
  - `apps/web/src/app/core/auth/refresco.interceptor.ts`: `/auth/logout` está en
    `RUTAS_EXCLUIDAS_REFRESCO`;
  - `apps/web/src/app/core/auth/auth.service.ts`, `cerrarSesion()`: ante
    cualquier error, `catchError` llama a `limpiarSesion()` y sigue como si todo
    hubiera ido bien.
- **Qué pasa** (deducido de la lectura, sin prueba manual):
  1. La persona deja la app abierta más de 15 minutos sin usarla, lo que es
     habitual, y pulsa "Cerrar sesión".
  2. El guard responde `401` porque el acceso ha caducado. El interceptor no
     refresca, porque la ruta está excluida, y el servidor **no revoca** el
     refresh **ni borra** las cookies.
  3. La web limpia su estado y navega a la landing. La persona cree que ha
     salido.
  4. Al recargar la página, o al abrirla otra persona en el mismo equipo,
     `GET /auth/me` da `401`. El interceptor llama a `/auth/refresh` con la
     cookie de refresco, **todavía válida durante 7 días**, y la sesión vuelve
     a abrirse sin contraseña.
- **Propuesta:**
  - Que `POST /auth/logout` no exija `SesionGuard` y actúe solo con la cookie
    `refresh_token`: revocar si existe y borrar las cookies siempre. Responde
    `204` aunque no haya sesión.
  - Ajustar el contrato (`openapi.yaml` declara `401` para logout).
  - Añadir una prueba de integración con el acceso caducado.

  Es un cambio de contrato y conviene decidirlo antes de implementarlo.

### EM-027 · Carrera en la rotación del refresh

- **Tipo:** Error · **Severidad:** Media · **Flujo:** 5 · **Estado:** Corregido (5525d5b, 6b6b1c9)
- **Dónde:** `apps/api/src/auth/refresh.service.ts`, `rotar()`: lee el registro
  y comprueba `usadoEn === null` **fuera** de la transacción. Después,
  `marcarUsado()` hace `update` por `id` sin la condición `usadoEn IS NULL`.
- **Qué pasa:** dos `POST /auth/refresh` con el mismo token que llegan a la
  vez, por ejemplo **dos pestañas** que reciben `401` al mismo tiempo (el
  refresco compartido de T056 solo coordina dentro de una pestaña):
  - si las dos leen antes de que ninguna escriba, las dos rotan y emiten dos
    tokens válidos de la misma familia (uno queda huérfano);
  - si la segunda lee justo después de que la primera escriba, ve `usadoEn`,
    interpreta **reuso**, revoca la familia entera y cierra la sesión del
    usuario legítimo en todas las pestañas. Es el efecto que `AGENTS.md` quería
    evitar.

  Deducido; sin prueba de concurrencia.
- **Propuesta:**
  - Marcar como usado de forma condicional
    (`updateMany({ where: { id, usadoEn: null } })` y comprobar
    `count === 1`) dentro de la transacción.
  - Valorar un margen de gracia corto (por ejemplo, 10 a 30 segundos) en el que
    un token recién rotado no dispare la revocación de la familia. Esto último
    es un cambio de diseño de D-10.

### EM-028 · El tiempo de respuesta del login revela si un correo está registrado

- **Tipo:** Diseño · **Severidad:** Media · **Flujo:** 4 (Principio IV y
  RF-021) · **Estado:** Corregido (87adafb)
- **Dónde:** `apps/api/src/auth/auth.service.ts`, `autenticar()`: si
  `buscarPorEmail` no encuentra al usuario, lanza `CREDENCIALES_INVALIDAS` **sin
  ejecutar argon2**. Si lo encuentra, ejecuta `argon2.verify`, que con los
  parámetros de OWASP tarda decenas de milisegundos.
- **Qué pasa:** el código y el mensaje son idénticos, como exige RF-021, pero la
  diferencia de tiempo permite saber qué correos tienen cuenta. Es justo lo que
  el Principio IV quiere impedir. La limitación de intentos frena el volumen,
  pero no la medición.
- **Propuesta:** cuando el usuario no existe, verificar contra un hash ficticio
  precalculado para igualar el coste. Añadir una prueba que compruebe que se
  llama a `verificarPassword` en ambos casos.

### EM-029 · La limitación de intentos se puede reiniciar y no cubre todos los puntos

- **Tipo:** Diseño · **Severidad:** Media · **Flujo:** 4 y 11 · **Estado:** Corregido (314334c)
- **Dónde:** `apps/api/src/auth/throttle.ts`.
- **Qué pasa:**
  1. `ThrottleInterceptor` llama a `throttleService.limpiar(ip)` tras **cualquier**
     login correcto. Quien tenga una cuenta propia puede alternar 4 intentos
     contra la víctima y 1 login correcto con su cuenta, desde la misma IP, y
     el contador nunca llega a 5. RN-002 limita los fallos por minuto y no
     prevé ese reinicio.
  2. El estado está en memoria del proceso. Con varias réplicas, que es lo que
     `plan.md` §11 deja preparado, el límite se multiplica por el número de
     instancias.
  3. `PATCH /usuarios/me/password` y `DELETE /usuarios/me` verifican la
     contraseña (`PASSWORD_INCORRECTA`) sin ningún límite. Con una sesión
     robada se puede probar la contraseña sin freno.
  4. `plan.md` §6.2 dice *"`@nestjs/throttler` sobre `POST /auth/login`"*. La
     implementación es propia (Doc).
- **Propuesta:**
  - No reiniciar el contador por IP en un login correcto, o limitarlo también
    por correo.
  - Aplicar el mismo límite a las dos rutas de perfil.
  - Documentar en `plan.md` la implementación real y su limitación a una sola
    instancia.

### EM-030 · `JWT_ACCESS_TTL` sin unidad se interpreta de dos formas

- **Tipo:** Error · **Severidad:** Baja · **Flujo:** 0 y 5 · **Estado:** Corregido (361040a)
- **Dónde:**
  - `apps/api/src/config/env.ts`, `parsearDuracionMs`: un número sin unidad son
    **segundos**;
  - `apps/api/src/auth/token.service.ts`: pasa la cadena tal cual a
    `jwt.sign({ expiresIn })`. Según la documentación de `jsonwebtoken`, una
    **cadena** numérica sin unidad se interpreta en **milisegundos** (`"120"`
    son 120 ms).
- **Qué pasa:** con `JWT_ACCESS_TTL=900`, que la validación acepta, la cookie
  dura 900 s pero el JWT caduca en 0,9 s. Cada petición daría `401` y forzaría
  un refresco. Con el valor de `.env.example` (`15m`) no ocurre. Deducido de la
  documentación; no ejecutado.
- **Propuesta:** pasar a `jwt.sign` el valor ya convertido
  (`Math.floor(parsearDuracionMs(...) / 1000)`, en segundos, como número), o
  exigir unidad en la validación.

### EM-031 · `GastosStore` no descarta respuestas obsoletas

- **Tipo:** Error · **Severidad:** Media · **Flujo:** 8 · **Estado:** Corregido (9eb0dad)
- **Dónde:** `apps/web/src/app/features/gastos/gastos.store.ts`:
  - `cargarPrimerBloque()` no comprueba si hay otra carga en curso ni descarta
    respuestas antiguas;
  - `cargarSiguienteBloque()` añade (`update([...actuales, ...datos])`) sin
    comprobar que los filtros sigan siendo los mismos.
- **Qué pasa** (deducido):
  1. Si se cambia un filtro y enseguida otro, o la búsqueda tras el retardo de
     300 ms, las dos peticiones viajan a la vez. Si la primera responde más
     tarde, la lista muestra los resultados del filtro **anterior** con el
     filtro nuevo marcado.
  2. Con "Ver más" en vuelo, si se cambia un filtro, el primer bloque nuevo se
     carga y después llega el bloque antiguo, que se **añade** a la lista nueva
     mezclando dos consultas. Rompe RF-057 y RF-058 en la práctica.
- **Propuesta:** un contador de generación (o `switchMap` con cancelación) que
  ignore las respuestas de consultas anteriores, más una prueba con respuestas
  desordenadas.

### EM-032 · `GastosStore` no se vacía al cerrar sesión

- **Tipo:** Error · **Severidad:** Media · **Flujo:** 5, 8 y 11 (RF-133 en
  espíritu) · **Estado:** Corregido (ca2f84e)
- **Dónde:** `GastosStore` es `providedIn: 'root'` y no tiene ningún método de
  reinicio. `AuthService.cerrarSesion()`, `limpiarSesion()`,
  `PerfilService.eliminarCuenta()` y el cierre por caducidad del interceptor no
  lo tocan. Buscado en `apps/web/src/app`.
- **Qué pasa:** en la misma pestaña, sin recargar, si A cierra sesión y entra B,
  el panel de B se pinta primero con la **lista, los indicadores y la moneda de
  A** hasta que llegan las respuestas nuevas. Y la búsqueda y los filtros de A
  se aplican a la primera consulta de B. Lo mismo ocurre tras una baja de
  cuenta. Deducido de la lectura.
- **Propuesta:** un `reiniciar()` en el store que vuelva al estado inicial,
  llamado desde `limpiarSesion()`. Para evitar dependencias circulares, un
  evento de sesión, o `effect` sobre `usuarioActual`. Añadir una prueba.

### EM-033 · Zona horaria inconsistente entre formulario, API e indicadores

- **Tipo:** Diseño · **Severidad:** Media · **Flujo:** 6 y 7 · **Estado:** Corregido (3cf5cf6)
- **Dónde:**
  - `apps/api/src/gastos/gastos.service.ts`, `obtenerFechaActual('Europe/Madrid')`
    para RF-077;
  - `apps/web/.../formulario.component.ts`, `obtenerFechaHoy('Europe/Madrid')`,
    para la fecha por defecto y el máximo;
  - `apps/web/.../gastos.store.ts`, `cargarResumen()`: usa la fecha **local del
    navegador** para el año y el mes en curso.
- **Qué pasa:** el catálogo ofrece 249 países, pero "hoy" es siempre el de
  Madrid en el formulario y en la API, mientras que los indicadores usan la
  fecha local. Ejemplos:
  - en Canarias a las 23:30 del 31, el formulario propone ya el día 1 del mes
    siguiente, y el panel aún muestra el mes anterior;
  - en Nueva Zelanda por la mañana, el formulario propone "ayer" como fecha por
    defecto.

  La decisión se atribuye a "H-03" y "C7" en comentarios, pero no figura en
  `spec.md` ni en `research.md`. RN-003 y RF-076 no dicen de qué zona es "hoy".
- **Propuesta:** decidir y escribir en la especificación de qué zona es "hoy":
  la del navegador o una fija. Después, alinear formulario, API e indicadores.
  Es una decisión de especificación.

### EM-034 · Valores en el límite producen `500`

- **Tipo:** Error · **Severidad:** Baja · **Flujo:** 6 y 9 · **Estado:** Corregido (de381e6)
- **Dónde:**
  - `crear-gasto.dto.ts` y `actualizar-gasto.dto.ts` aceptan hasta 10 cifras
    enteras y 6 decimales. `redondearImporte('9999999999.995')` da
    `10000000000.00`, que no cabe en `DECIMAL(12,2)`;
  - `gastos.controller.ts`, `pipeIdGasto` (`ParseIntPipe`): acepta
    `99999999999999999999`. `BigInt(...)` en el repositorio supera el rango de
    `BIGINT` de PostgreSQL.
- **Qué pasa:** los dos casos acaban en un error de base de datos y el filtro
  responde `500 ERROR_INTERNO`, en lugar de `400 VALIDACION` o
  `404 NO_ENCONTRADO`. Deducido de la lectura, no ejecutado.
- **Propuesta:** comprobar en el servicio que el importe redondeado no supera
  `9999999999.99`, y que el identificador está dentro de
  `Number.MAX_SAFE_INTEGER`; si no, responder `404`.

### EM-035 · El formulario de gasto descarta el mensaje del servidor

- **Tipo:** Diseño · **Severidad:** Baja · **Flujo:** 6 y 9 · **Estado:** Corregido (f9e638d)
- **Dónde:** `apps/web/.../formulario/formulario.component.ts`:
  - `guardar()` muestra siempre *"No se ha podido guardar/modificar el gasto.
    Inténtalo de nuevo."* Ignora `error.error.mensaje`, que viene en castellano
    y está pensado para mostrarse (contrato `ErrorRespuesta.mensaje`), por
    ejemplo *"La categoría seleccionada no existe o no está activa"*;
  - `cargarGasto()` muestra *"El gasto solicitado no existe"* ante **cualquier**
    error, también un fallo de red o un `500`;
  - `guardar()` no comprueba `guardando()` al empezar. La doble pulsación se
    evita solo porque el botón se deshabilita. El caso límite de `spec.md` §6
    (*"Se pulsa dos veces seguidas el guardado → se registra un único
    gasto"*) no tiene prueba.
- **Propuesta:**
  - Mostrar `mensaje` en los `4xx` y el genérico en el resto.
  - Distinguir `404` de los demás fallos.
  - Añadir `if (this.guardando()) return;` y una prueba de doble envío.

### EM-036 · Validación de contraseña: letras no ASCII y longitud en el login

- **Tipo:** Diseño · **Severidad:** Baja · **Flujo:** 3, 4 y 11 · **Estado:** Corregido (1c5f155)
- **Dónde:**
  - `apps/api/src/auth/dto/password.validator.ts`, `TieneLetra`: `/[a-zA-Z]/`;
  - `apps/api/src/auth/dto/login.dto.ts` y
    `usuarios/dto/confirmacion-password.dto.ts`: `password` sin `MaxLength`.
- **Qué pasa:**
  - Una contraseña cuya única letra sea `ñ`, `ç` o una vocal con tilde se
    rechaza por *"debe incluir al menos una letra"*. RN-001 dice *"basta con que
    haya una letra, sea del tipo que sea"*. Ese "tipo" se refería a mayúsculas
    y minúsculas, pero en una app en castellano rechazar la `ñ` sorprende.
  - `plan.md` §6.1 mantiene el máximo de 64 caracteres *"para acotar el coste de
    hashear una entrada arbitrariamente larga"*, pero el login y la baja
    verifican con argon2 lo que llegue, dentro del límite de 100 KB del cuerpo
    de Express.
- **Propuesta:**
  - Aclarar RN-001 y, si procede, usar `/\p{L}/u`. Comprobar también el
    validador del frontend.
  - Añadir `@MaxLength(64)` en los dos DTO.

### EM-037 · El cambio de contraseña y la revocación no son atómicos

- **Tipo:** Diseño · **Severidad:** Baja · **Flujo:** 11 (RF-027 y RF-114) · **Estado:** Corregido (9b16dd2)
- **Dónde:** `apps/api/src/usuarios/usuarios.service.ts`, `cambiarPassword()`:
  primero `actualizarPassword` y después `revocarTodosDeUsuario`, en dos
  operaciones separadas.
- **Qué pasa:** si la segunda falla (corte de conexión, por ejemplo), la
  contraseña ha cambiado pero las sesiones de los demás dispositivos siguen
  vivas, y el cliente recibe `500`.
- **Propuesta:** ejecutar las dos en `prisma.$transaction`.

### EM-038 · Un refresco fallido no borra las cookies

- **Tipo:** Diseño · **Severidad:** Baja · **Flujo:** 5 · **Estado:** Corregido (64e6d03)
- **Dónde:** `auth.controller.ts`, `refrescar()`: si `rotar()` lanza un error,
  no se llama a `borrarCookiesSesion`. `Diagrama de flujo tokens.md`:
  *"DEAD → Se borran ambas cookies (Max-Age=0)"*.
- **Qué pasa:** una cookie de refresco revocada o caducada sigue en el
  navegador. Cada arranque de la app repite `GET /auth/me → 401 →
  POST /auth/refresh → 401`. No es una brecha, porque el token no sirve, pero
  sí una diferencia con el diseño y peticiones de más.
- **Propuesta:** borrar las cookies antes de lanzar el error, o en el filtro,
  para las respuestas `SESION_EXPIRADA` de `/auth/refresh`.

### EM-039 · `GET /health` responde `200` aunque la base de datos falle

- **Tipo:** Diseño · **Severidad:** Baja · **Flujo:** 12 · **Estado:** Corregido (94b8c45)
- **Dónde:** `apps/api/src/health/health.service.ts` devuelve
  `{ estado: 'ok', bbdd: 'error' }` con estado HTTP `200`. El contrato solo
  define el `200`.
- **Qué pasa:** `plan.md` §11 la presenta *"para las sondas de vida y
  disponibilidad"*. Un orquestador decide por el código HTTP, no por el cuerpo,
  así que nunca retiraría del tráfico una réplica sin base de datos.
- **Propuesta:**
  - O separar vida (`200` siempre) de disponibilidad (`503` si `bbdd` falla).
  - O documentar que la sonda solo sirve para vida. Implica cambio de contrato.

---

> Los hallazgos EM-040 a EM-046 salen de la preparación de los bloques 5 y 6 de
> soluciones, el 2026-10-27. EM-006, EM-019 y EM-024 se descartan ese mismo día
> por decisión de la responsable (ver su estado en el resumen).

### EM-040 · `validarEntorno` acepta un TTL de cero

- **Tipo:** Diseño · **Severidad:** Baja · **Flujo:** 0 y 5 · **Estado:** Corregido (854532b)
- **Dónde:** `apps/api/src/config/env.ts`, `parsearDuracionMs` (línea ~29): la
  expresión `^(\d+)(d|h|m|s)?$` admite `0`.
- **Qué pasa:** `JWT_ACCESS_TTL=0m` o `JWT_REFRESH_TTL=0` pasan la validación
  del arranque. Con un TTL de acceso cero, cada token nace caducado y toda
  petición acaba en `401` y refresco. El Principio II pide fallar al arrancar
  ante una configuración inválida.
- **Propuesta:** rechazar duraciones de cero con un mensaje que nombre la
  variable. Se resuelve en el bloque 5.

### EM-041 · El diagrama de tokens detecta el reuso por la columna equivocada

- **Tipo:** Doc · **Severidad:** Baja · **Flujo:** 5 · **Estado:** Corregido (757e9ce)
- **Dónde:** `specs/001-gastos-V1/diagrams/Diagrama de flujo tokens.md`, línea
  48: `revocado_en != null (token ya usado: alguien lo copio)`.
- **Qué pasa:** el código (`refresh.service.ts`, `rotar()`) detecta el reuso con
  `usado_en`. `revocado_en` marca revocación por cierre de sesión o caducidad,
  que el diagrama trata en otra rama.
- **Propuesta:** corregir la etiqueta de la arista. Se resuelve en el bloque 6.

### EM-042 · `flujo-tokens.md` y `flujo-tokens.mmd` no existen

- **Tipo:** Doc · **Severidad:** Baja · **Flujo:** 5 · **Estado:** Corregido (acedd98)
- **Dónde:** `AGENTS.md` línea 187, `plan.md` líneas 332 y 745, y el propio
  diagrama, línea 7.
- **Qué pasa:** los tres documentos remiten a ficheros que no están en el
  repositorio. El diagrama real es `diagrams/Diagrama de flujo tokens.md`.
- **Propuesta:** apuntar las referencias al fichero real y quitar la mención al
  `.mmd`. Se resuelve en el bloque 6.

### EM-043 · El README cuenta seis tablas y son siete

- **Tipo:** Doc · **Severidad:** Baja · **Flujo:** 1 · **Estado:** Corregido (1805559)
- **Dónde:** `README.md`, línea 97.
- **Propuesta:** corregir el número. Se resuelve en el bloque 6.

### EM-044 · El README propone desactivar `Secure` con una variable inexistente

- **Tipo:** Doc · **Severidad:** Baja · **Flujo:** 0 y 5 · **Estado:** Corregido (a1f7695)
- **Dónde:** `README.md`, línea ~271, frente a `apps/api/src/auth/cookies.ts`,
  que fija `secure: true` siempre.
- **Qué pasa:** quien siga el README buscará una variable que no existe. Además,
  los navegadores actuales aceptan cookies `Secure` en `http://localhost`, que es
  lo que hace funcionar hoy el entorno local.
- **Propuesta:** corregir el párrafo para que describa el comportamiento real.
  Se resuelve en el bloque 6.

### EM-045 · `plan.md` §11 omite el estado en memoria de la limitación de intentos

- **Tipo:** Doc · **Severidad:** Baja · **Flujo:** 4 y 12 · **Estado:** Corregido (483182d)
- **Dónde:** `plan.md`, línea 693: *"…sin sesiones pegajosas ni almacén
  compartido"*.
- **Qué pasa:** `auth/throttle.ts` guarda los intentos en memoria del proceso.
  Con varias réplicas, el límite se multiplica. El anexo A.2 del bloque 2 ya lo
  documenta, pero §11 sigue afirmando lo contrario.
- **Propuesta:** matizar §11 remitiendo al anexo. Se resuelve en el bloque 6.

### EM-046 · `pnpm typecheck` falla en un clon limpio

- **Tipo:** Hueco · **Severidad:** Baja · **Flujo:** 0 · **Estado:** Corregido (f7210f0)
- **Dónde:** `package.json` (raíz), script `typecheck`.
- **Qué pasa:** la API importa `@gastos/shared` desde `dist/`, que no existe
  hasta construir el paquete. Sin ese paso previo, la comprobación de tipos de
  la API falla.
- **Propuesta:** construir `@gastos/shared` antes de comprobar los tipos. Se
  resuelve dentro de EM-016, en el bloque 6.
