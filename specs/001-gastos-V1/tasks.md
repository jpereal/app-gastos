# Tareas — App de Control de Gastos, V1

**Feature:** `001-gastos-v1`
**Versión:** 1.1.0
**Fecha:** 2026-10-08

> **Cambios en 1.1.0** — Las fases 0 a 6 se desarrollan
> contra la rama `dev` de Neon. T004 escribe el `docker-compose.yml` pero su
> verificación se difiere a la Fase 7, donde Docker es necesario de todos modos.
**Documentos de referencia:** `spec.md` v1.4.0, `plan.md` v1.5.0, `research.md` v1.3.0, `data-model.md` v1.2.0, `contracts/openapi.yaml` v1.1.0

---

## Cómo leer este documento

Cada tarea tiene esta forma:

```
- [ ] **T001** [P] · Título de la tarea
  `ruta/al/fichero.ts` · Req: RF-XXX · Dep: T000
  ✓ Criterio comprobable de que está terminada
```

- **[P]** señala que la tarea no depende de la inmediatamente anterior y puede
  abordarse en paralelo o en otro orden dentro de su fase.
- **Req** es el requisito de `spec.md` que satisface. Una tarea sin requisito es
  infraestructura; una tarea con requisito inventado es alcance no acordado
  (Principio VIII).
- **Dep** son las tareas que deben estar terminadas antes.
- **✓** es el criterio de terminación. Sin él, "hecho" significa lo que a cada
  uno le parezca.

**Orden por rebanadas verticales.** No se construye primero todo el backend y
después todo el frontend: cada fase termina con algo que funciona de punta a
punta. Al cerrar la fase 3 ya existe una aplicación utilizable.

| Fase | Al terminarla tienes | Tareas |
|---|---|---|
| 0 · Fundamentos | El proyecto arranca | T001–T012 |
| 1 · Base de datos | El esquema montado y sembrado | T013–T029 |
| 2 · Sesión | Entras y sales de la aplicación | T030–T059 |
| 3 · Gasto y panel | **La aplicación ya sirve para algo** | T060–T075 |
| 4 · Detalle y edición | Gestión completa de gastos | T076–T083 |
| 5 · Búsqueda y filtros | La lista aguanta volumen | T084–T091 |
| 6 · Perfil y cuenta | Gestión de la cuenta | T092–T100 |
| 7 · Cierre | Listo para desplegar | T101–T109 |

**109 tareas.** Ninguna está bloqueada: el catálogo de categorías ya está
resuelto.

**Entorno de base de datos.** Las fases 0 a 6 se desarrollan contra la rama `dev`
de Neon. Trabajar contra Neon desde el principio hace que sus particularidades
—conexión agrupada, SSL, arranque en frío tras inactividad— aparezcan durante el
desarrollo y no al desplegar. Docker solo se necesita instalado en la Fase 7,
para construir las imágenes.

---

## Fase 0 · Fundamentos

- [x] **T001** · Inicializar el monorepo
  `package.json`, `pnpm-workspace.yaml`, `.gitignore` · Req: — · Dep: —
  ✓ `pnpm install` en la raíz funciona y reconoce `apps/*` y `packages/*`

- [x] **T002** · Configuración base de TypeScript
  `tsconfig.base.json` · Req: — · Dep: T001
  ✓ `strict: true` activo y los tres paquetes heredan de este fichero

- [x] **T003** · Crear el paquete compartido
  `packages/shared/package.json`, `src/index.ts` · Req: — · Dep: T002
  ✓ El paquete compila y no declara ninguna dependencia de runtime

- [x] **T004** [P] · Escribir `docker-compose.yml` para PostgreSQL local
  `docker-compose.yml` · Req: — · Dep: —
  ✓ `docker compose up -d` levanta PostgreSQL 17 en el contenedor `app-gastos-db` y volumen `postgres_data` con las credenciales leídas estrictamente de `.env` (sin valores por defecto que oculten fallos de configuración); `prisma migrate deploy` reconstruye las 11 migraciones desde cero, la siembra de catálogos se completa satisfactoriamente y las 223 pruebas de la API pasan al 100% contra la base de datos local.

- [x] **T005** [P] · Plantilla de variables de entorno
  `.env.example`, `.gitignore` · Req: — · Dep: —
  ✓ Están las seis variables del apartado 9 del plan, con valores ficticios, y `.env` está ignorado
  - Corrección revisión F7 bloque 3 (hallazgo B-02): eliminadas las comillas dobles en los valores de `.env.example` para evitar que `docker run --env-file` las interprete como parte del valor literal, alineando el comportamiento entre `dotenv`, `docker compose` y `docker run`.

- [x] **T006** · Esqueleto de la API con NestJS
  `apps/api/` · Req: — · Dep: T002
  ✓ `pnpm --filter api start:dev` arranca y responde en el puerto configurado

- [x] **T007** [P] · Esqueleto del frontend con Angular 21
  `apps/web/` · Req: — · Dep: T002
  ✓ `pnpm --filter web start` arranca, con componentes independientes y modo zoneless

- [x] **T008** · Validación del entorno al arrancar
  `apps/api/src/config/env.ts` · Req: — · Dep: T006
  ✓ Si falta una variable obligatoria, la API **falla al arrancar** en lugar de usar un valor por defecto

- [x] **T009** · Enlazar el paquete compartido desde ambas aplicaciones
  `apps/api/tsconfig.json`, `apps/web/tsconfig.json` · Req: — · Dep: T003, T006, T007
  ✓ Un tipo definido en `shared` se importa y compila desde API y desde web

- [x] **T010** [P] · Linter y formateador comunes
  `eslint.config.js`, `.prettierrc` · Req: — · Dep: T001
  ✓ `pnpm lint` recorre los tres paquetes sin errores

- [x] **T011** [P] · Vitest en la API
  `apps/api/vitest.config.ts` · Req: — · Dep: T006
  ✓ Una prueba trivial pasa con `pnpm --filter api test`

- [x] **T012** [P] · Vitest en el frontend
  `apps/web/vitest.config.ts` · Req: — · Dep: T007
  ✓ Una prueba trivial pasa con `pnpm --filter web test`

---

## Fase 1 · Base de datos

- [x] **T013** · Instalar y conectar Prisma
  `apps/api/prisma/schema.prisma` · Req: — · Dep: T008
  ✓ `prisma db pull` conecta contra la rama `dev` de Neon sin error
  ✓ El bloque `datasource` declara `url` (agrupada) y `directUrl` (directa)

- [x] **T014** [P] · Modelos de catálogo
  `prisma/schema.prisma` · Req: RF-017 · Dep: T013
  ✓ `d_pais`, `d_moneda` y `d_sexo` declarados con sus claves y el mapeo de nombres

- [x] **T015** · Modelo de categorías
  `prisma/schema.prisma` · Req: RN-004 · Dep: T013
  ✓ `d_categoria` con la autorreferencia `cod_padre` declarada

- [x] **T016** · Modelo de usuario
  `prisma/schema.prisma` · Req: RF-010 · Dep: T014
  ✓ `f_usuario` con `UUID` por defecto y las tres claves foráneas de catálogo

- [x] **T017** · Modelo de gasto
  `prisma/schema.prisma` · Req: RF-070 · Dep: T015, T016
  ✓ `f_gasto` con `Decimal(12,2)`, `Date`, cascada sobre usuario y el índice de ordenación

- [x] **T018** · Modelo de token de refresco
  `prisma/schema.prisma` · Req: RF-024 · Dep: T016
  ✓ `refresh_token` con `id_familia`, hash único y cascada sobre usuario

- [x] **T019** · Migración inicial
  `prisma/migrations/` · Req: — · Dep: T014–T018
  ✓ Aplicada sobre base vacía, crea las siete tablas

- [x] **T020** [P] · Migración manual: extensiones
  `migrations/*_extensiones/migration.sql` · Req: RF-065 · Dep: T019
  ✓ `unaccent` y `pg_trgm` instaladas

- [x] **T021** · Migración manual: restricciones de categorías
  `migrations/*_checks_categoria/migration.sql` · Req: RN-004 · Dep: T019
  ✓ `chk_nivel`, `chk_jerarquia` y `uq_categoria_hermanas` creadas; insertar un nivel 2 huérfano falla

- [x] **T022** · Migración manual: índice único del correo
  `migrations/*_uq_email/migration.sql` · Req: RF-012, RF-015 · Dep: T019
  ✓ Índice sobre `lower(email)`; insertar `Ana@x.com` tras `ana@x.com` falla

- [x] **T023** · Migración manual: restricciones de usuario y gasto
  `migrations/*_checks/migration.sql` · Req: RF-074, RN-009 · Dep: T019
  ✓ Insertar un gasto con importe cero o negativo falla

- [x] **T024** · Migración manual: función de búsqueda e índice
  `migrations/*_busqueda/migration.sql` · Req: RF-065 · Dep: T020
  ✓ `f_unaccent` declarada `IMMUTABLE` y el índice GIN se crea sin error

- [x] **T025** · Migración manual: vista plana de categorías
  `migrations/*_vista_categorias/migration.sql` · Req: RF-062, RN-013 · Dep: T021
  ✓ `v_categoria_plana` devuelve nueve columnas y un nodo de nivel 3 muestra sus tres niveles rellenos

- [x] **T026** · Migración manual: auditoría
  `migrations/*_auditoria/migration.sql` · Req: RF-050 · Dep: T019
  ✓ Un `UPDATE` sobre un gasto cambia `updated_at` y **deja `created_at` intacto**

- [x] **T027** · Migración de siembra del catálogo de categorías
  `migrations/*_seed_categorias/migration.sql` · Req: RN-005 · Dep: T021
  ✓ Cargados los 147 nodos; el bloque de verificación final no lanza excepción

- [x] **T028** [P] · Siembra de países, monedas y sexo
  `prisma/seed.ts` · Req: RF-017 · Dep: T014
  ✓ Idempotente: ejecutarla dos veces no duplica filas

- [x] **T029** · Prueba de reconstrucción del esquema
  `apps/api/test/esquema.spec.ts` · Req: Principio VII · Dep: T019–T028
  ✓ Desde base vacía, aplicar todas las migraciones en orden produce el esquema vigente con los catálogos cargados

---

## Fase 2 · Sesión

### Backend · Infraestructura transversal

- [x] **T030** [P] · Tipos compartidos de usuario y sesión
  `packages/shared/src/usuario.ts` · Req: — · Dep: T009
  ✓ `UsuarioPerfil`, `RegistroPeticion` y `LoginPeticion` según el contrato

- [x] **T031** · Envoltura de error y filtro global
  `apps/api/src/common/error.filter.ts`, `shared/src/api.ts` · Req: RF-131, Principio IV · Dep: T030
  ✓ Todo error sale como `{codigo, mensaje, idCorrelacion}`; la traza queda en el registro y **no** en la respuesta

- [x] **T032** [P] · Interceptor de serialización de importes
  `apps/api/src/common/decimal.interceptor.ts` · Req: Principio III · Dep: T006
  ✓ Un `Decimal` sale del API como cadena `"12.34"`, nunca como número JSON

- [x] **T033** [P] · Pipe de validación global
  `apps/api/src/main.ts` · Req: RF-102, RF-103 · Dep: T006
  ✓ Con `forbidNonWhitelisted`, un campo no declarado en el DTO produce `400`

- [x] **T034** [P] · Servicio de hasheado
  `apps/api/src/auth/hash.service.ts` · Req: RN-001, D-09 · Dep: T006
  ✓ argon2id con los parámetros de OWASP; verificar una contraseña correcta devuelve verdadero

- [x] **T035** · Servicio de tokens
  `apps/api/src/auth/token.service.ts` · Req: RF-024 · Dep: T008
  ✓ Firma y verifica; el contenido lleva solo `sub`, `iat` y `exp`; un token manipulado se rechaza

- [x] **T036** · Repositorio de tokens de refresco
  `apps/api/src/auth/refresh.repository.ts` · Req: RF-024 · Dep: T018, T034
  ✓ Guarda el token **hasheado**; localiza por hash; marca usado y revocado

- [x] **T037** · Rotación y detección de reuso
  `apps/api/src/auth/refresh.service.ts` · Req: RF-024, D-10 · Dep: T036
  ✓ Refrescar anula el entrante y emite otro de la misma familia; presentar uno ya usado revoca la familia entera

- [x] **T038** · Guard de sesión
  `apps/api/src/auth/sesion.guard.ts` · Req: RF-004, Principio I · Dep: T035
  ✓ Sin cookie o con token inválido responde `401`; con token válido deja `sub` disponible

- [x] **T039** · Decorador de sujeto autenticado
  `apps/api/src/auth/sujeto.decorator.ts` · Req: Principio I · Dep: T038
  ✓ Entrega el identificador procedente del token, **nunca** del cuerpo ni de la ruta

- [x] **T040** [P] · Configuración de cookies por entorno
  `apps/api/src/auth/cookies.ts` · Req: D-10 · Dep: T008
  ✓ `HttpOnly`, `Secure` y `SameSite=Lax`; duraciones leídas del entorno

- [x] **T041** [P] · CORS con credenciales
  `apps/api/src/main.ts` · Req: D-10 · Dep: T008
  ✓ Origen exacto desde variable de entorno, `credentials: true`, sin comodín

### Backend · Rutas de autenticación

- [x] **T042** · Alta de cuenta
  `apps/api/src/auth/auth.controller.ts`, `auth.service.ts` · Req: RF-010 a RF-016 · Dep: T031, T034, T037, T040
  ✓ `201` con el perfil y cookies puestas; correo repetido devuelve `409`; contraseña débil devuelve `400`

- [x] **T043** · Autenticación
  `apps/api/src/auth/auth.controller.ts` · Req: RF-020, RF-021, RF-022 · Dep: T042
  ✓ `200` con cookies; credenciales malas devuelven el **mismo** código tanto si falla el correo como la contraseña

- [x] **T044** · Limitación de intentos
  `apps/api/src/auth/throttle.ts` · Req: RF-023, RN-002 · Dep: T043
  ✓ El sexto intento en un minuto devuelve `429` **sin consultar la base de datos**

- [x] **T045** · Renovación de sesión
  `apps/api/src/auth/auth.controller.ts` · Req: RF-024, RF-025 · Dep: T037
  ✓ `204` con cookies nuevas; token caducado, revocado o reusado devuelve `401`

- [x] **T046** · Cierre de sesión
  `apps/api/src/auth/auth.controller.ts` · Req: RF-026 · Dep: T045
  ✓ Revoca en base de datos **y** borra cookies; el token revocado ya no sirve para refrescar

- [x] **T047** · Estado de sesión
  `apps/api/src/auth/auth.controller.ts` · Req: RF-004 · Dep: T038
  ✓ `GET /auth/me` devuelve el perfil con sesión y `401` sin ella

### Backend · Catálogos

- [x] **T048** [P] · Tipos compartidos de catálogo
  `packages/shared/src/catalogo.ts` · Req: RF-017 · Dep: T009
  ✓ `Pais`, `Moneda` y `Categoria` según el contrato

- [x] **T049** · Rutas de países y monedas
  `apps/api/src/catalogos/` · Req: RF-017 · Dep: T028, T048
  ✓ Responden **sin sesión**, con `Cache-Control` y `ETag`; repetir con `If-None-Match` devuelve `304`

- [x] **T050** · Ruta del árbol de categorías
  `apps/api/src/catalogos/categorias.controller.ts` · Req: RF-071, RF-072 · Dep: T027, T049
  ✓ Devuelve los 147 nodos activos en una sola llamada, con `codPadre` y `nivel`

### Frontend · Base

- [x] **T051** · Rutas y disposición general
  `apps/web/src/app/app.routes.ts` · Req: RF-001 a RF-003 · Dep: T007
  ✓ Rutas perezosas por feature; navegar entre landing, login y registro funciona

- [x] **T052** [P] · Componentes base de interfaz
  `apps/web/src/app/shared/` · Req: RF-134 · Dep: T007
  ✓ Botón, campo de formulario y mensaje, con Tailwind y enfoque mobile-first

- [x] **T053** [P] · Servicio de notificaciones
  `apps/web/src/app/core/ui/notificacion.service.ts` · Req: RF-130, RF-132 · Dep: T052
  *(Nota de revisión F2: canal transversal para notificaciones de operación y sistema; los mensajes de validación contextual de formulario se muestran anclados al control)*
  ✓ Mecanismo único para éxito y error, utilizable desde cualquier feature

- [x] **T054** · Servicio de sesión
  `apps/web/src/app/core/auth/auth.service.ts` · Req: RF-004 · Dep: T030, T047
  ✓ Signal `usuarioActual`, alimentado por `/auth/me` al arrancar y por la respuesta de autenticación

- [x] **T055** · Interceptor de credenciales
  `apps/web/src/app/core/auth/credenciales.interceptor.ts` · Req: D-10 · Dep: T054
  ✓ Toda petición a la API viaja con credenciales incluidas

- [x] **T056** · Interceptor de refresco con llamada compartida
  `apps/web/src/app/core/auth/refresco.interceptor.ts` · Req: RF-024, RF-028 · Dep: T055, T045
  ✓ Ante `401` refresca y reintenta **una** vez; **tres peticiones simultáneas con `401` producen un único refresco**; si el refresco falla, limpia el estado y navega al login

- [x] **T057** · Guard de ruta
  `apps/web/src/app/core/auth/sesion.guard.ts` · Req: RF-004 · Dep: T054
  ✓ Entrar a una ruta protegida sin sesión redirige al login

- [x] **T058** [P] · Servicio de catálogos
  `apps/web/src/app/core/catalogos.service.ts` · Req: RF-017, RF-072 · Dep: T049, T050
  ✓ Carga los tres catálogos **una sola vez** al arrancar; navegar entre pantallas no genera peticiones nuevas

### Frontend · Vistas de acceso

- [x] **T059** · Landing, login y registro
  `apps/web/src/app/features/landing/`, `features/auth/` · Req: RF-001 a RF-003, RF-010 a RF-014, RF-020, RF-021 · Dep: T051, T052, T056, T058
  ✓ Alta y autenticación completas desde el navegador; errores visibles; tras cualquiera de las dos se llega al panel

---

## Fase 3 · Gasto y panel

- [x] **T060** [P] · Tipos compartidos de gasto
  `packages/shared/src/gasto.ts` · Req: — · Dep: T009
  ✓ `Gasto`, `GastoEntrada`, `ListaGastos` y `Resumen`, con importes tipados como cadena

- [x] **T061** · Repositorio de gastos: alta y lectura
  `apps/api/src/gastos/gastos.repository.ts` · Req: RF-070 · Dep: T017, T039
  ✓ Toda consulta filtra por el sujeto del token; el identificador de usuario no es parámetro del controlador

- [x] **T062** · Alta de gasto
  `apps/api/src/gastos/gastos.controller.ts`, `gastos.service.ts` · Req: RF-070, RF-074, RF-077, RF-078, RN-012 · Dep: T061
  ✓ `201` con el gasto creado; rechaza importe cero, fecha futura y categoría inexistente; redondea a dos decimales; **asigna la moneda del perfil sin pedirla**

- [x] **T063** · Consulta de acumulados
  `apps/api/src/gastos/resumen.repository.ts` · Req: RF-030, RN-003 · Dep: T061
  ✓ SQL parametrizado con agrupación; sin gastos en el rango devuelve lista vacía, no error

- [x] **T064** · Ruta de acumulados
  `apps/api/src/gastos/gastos.controller.ts` · Req: RF-030 a RF-033 · Dep: T063
  ✓ Una sola llamada con `agrupar=mes` permite obtener el acumulado del año y el del mes

- [x] **T065** · Consulta de lista
  `apps/api/src/gastos/lista.repository.ts` · Req: RF-050 a RF-053 · Dep: T025, T061
  ✓ Une contra la vista plana; ordena por los **tres** criterios; devuelve el total además del bloque

- [x] **T066** · Ruta de lista
  `apps/api/src/gastos/gastos.controller.ts` · Req: RF-050, RF-052, RF-053 · Dep: T065
  ✓ `GET /gastos?limite=20&desplazamiento=0` devuelve el bloque y el total; cada gasto trae su categoría resuelta en tres niveles

- [x] **T067** [P] · Constante de iconos de categoría
  `apps/web/src/app/features/gastos/categoria-iconos.ts` · Req: RF-051 · Dep: T007
  ✓ Mapa por código de primer nivel **y un icono por defecto**: una categoría sin mapear no rompe la lista

- [x] **T068** [P] · Formateo de importes
  `apps/web/src/app/shared/importe.pipe.ts` · Req: RF-031, Principio III · Dep: T052
  ✓ Muestra la cadena del API con el símbolo de la moneda, **sin convertirla a número**

- [x] **T069** · Almacén de gastos
  `apps/web/src/app/features/gastos/gastos.store.ts` · Req: RF-033 · Dep: T060, T066
  ✓ Signals con lista, total y desplazamiento; los indicadores se recalculan tras cada escritura

- [x] **T070** · Panel con indicadores
  `apps/web/src/app/features/gastos/dashboard/` · Req: RF-030 a RF-035 · Dep: T064, T068, T069
  *(Nota de revisión F2: DashboardComponent se introdujo como stub mínimo para verificar la ruta en T057; la pantalla real completa se implementa en esta tarea)*
  ✓ Muestra acumulado de año y de mes en la moneda de la persona; sin gastos muestra cero, no un hueco

- [x] **T071** · Lista de gastos
  `apps/web/src/app/features/gastos/lista/` · Req: RF-050, RF-051, RF-061 · Dep: T067, T069
  ✓ Cada elemento muestra icono, descripción e importe; seleccionarlo navega al detalle

- [x] **T072** · Estado vacío
  `apps/web/src/app/features/gastos/lista/vacio.component.ts` · Req: RF-040 a RF-043 · Dep: T071
  ✓ Indicadores a cero, búsqueda y filtros deshabilitados, solo activo el alta; **visualmente distinto de un filtrado sin resultados**

- [x] **T073** · Selectores de categoría en cascada
  `apps/web/src/app/features/gastos/categoria-selector/` · Req: RF-071, RF-072, RF-073 · Dep: T058
  ✓ Resuelve los tres niveles **en memoria, sin peticiones**; cambiar un nivel descarta los inferiores; solo el primero es obligatorio

- [x] **T074** · Formulario de gasto en modo alta
  `apps/web/src/app/features/gastos/formulario/` · Req: RF-070, RF-076, RF-079, RF-080 · Dep: T073, T062
  ✓ Fecha por defecto hoy, **selector que no permite elegir fechas futuras**, cancelar vuelve sin guardar, guardar lleva al panel

- [x] **T075** · Validaciones del formulario de gasto
  `apps/web/src/app/features/gastos/formulario/` · Req: RF-074, RF-075, RF-077 · Dep: T074
  ✓ Importe mayor que cero, dos decimales, categoría de primer nivel obligatoria, descripción no vacía

---

## Fase 4 · Detalle, edición y baja de gasto

- [x] **T076** · Detalle de gasto
  `apps/api/src/gastos/gastos.controller.ts` · Req: RF-090, RF-097 · Dep: T061
  *(Nota de revisión F3: consolidar la interfaz FilaGastoDb y el mapeador mapearFilaAGasto compartidos entre gastos.repository.ts y lista.repository.ts)*
  ✓ Un gasto **ajeno devuelve `404`**, indistinguible de uno inexistente

- [x] **T077** · Edición de gasto
  `apps/api/src/gastos/gastos.controller.ts` · Req: RF-091 a RF-093 · Dep: T076
  ✓ Modificación parcial con las mismas validaciones; sin cambios reales **no escribe** y `updated_at` no varía

- [x] **T078** · Baja de gasto
  `apps/api/src/gastos/gastos.controller.ts` · Req: RF-094, RF-096 · Dep: T076
  ✓ `204`; un gasto ajeno devuelve `404`

- [x] **T079** [P] · Modal de confirmación
  `apps/web/src/app/shared/confirm-dialog/`, `core/ui/confirm.service.ts` · Req: RF-095 · Dep: T052
  ✓ Componente en `shared`, servicio en `core`; devuelve la respuesta a quien lo invoca

- [x] **T080** · Formulario en modo detalle
  `apps/web/src/app/features/gastos/formulario/` · Req: RF-090 · Dep: T074, T076
  ✓ Carga por identificador, campos bloqueados, sin posibilidad de modificar por accidente

- [x] **T081** · Modo edición
  `apps/web/src/app/features/gastos/formulario/` · Req: RF-091, RF-092 · Dep: T080, T077
  ✓ Activar la edición desbloquea los campos; guardar aplica el cambio y actualiza los indicadores

- [x] **T082** · Borrado desde detalle y desde la lista
  `apps/web/src/app/features/gastos/` · Req: RF-060, RF-094 a RF-096 · Dep: T079, T078, T081
  *(Nota de revisión F3: la maquetación accesible del botón de menú ⋮ de 44x44px en la fila de gasto se adelantó inactiva en T071; en esta tarea se implementará el despliegue del menú y la acción de borrado)*
  ✓ Botón en el detalle y **menú de acciones en cada elemento de la lista, accesible con cursor y con dedo**; ambos piden confirmación

- [x] **T083** · Recarga al volver al panel
  `apps/web/src/app/features/gastos/gastos.store.ts` · Req: RF-066 · Dep: T069, T082
  *(Nota de revisión F3: el descarte de filtros y recarga tras alta se adelantó en T069; en esta tarea se extenderá a edición y borrado)*
  ✓ Tras crear, editar o borrar, la lista se rehace desde el primer bloque y se descartan filtros y búsqueda

---

## Fase 5 · Búsqueda, filtros y paginación

- [x] **T084** · Filtros por nivel de categoría
  `apps/api/src/gastos/lista.repository.ts` · Req: RF-055, RF-062, RF-064, RN-013 · Dep: T065
  *(Nota de revisión F3: implementación base adelantada en T065; en Fase 5 se verifica su criterio completo)*
  ✓ Filtra **contra las columnas de nivel de la vista**; filtrar por "Alimentación" devuelve también los gastos de "Fruta y verdura"

- [x] **T085** · Filtro por rango de fechas
  `apps/api/src/gastos/lista.repository.ts` · Req: RF-055, RF-064 · Dep: T084
  *(Nota de revisión F3: implementación base adelantada en T065; en Fase 5 se verifica su criterio completo)*
  ✓ `desde` y `hasta` inclusivos, opcionales, combinables con los demás mediante `AND`

- [x] **T086** · Búsqueda textual
  `apps/api/src/gastos/lista.repository.ts` · Req: RF-054, RF-056, RF-065 · Dep: T024, T084
  *(Nota de revisión F3: implementación base adelantada en T065; en Fase 5 se verifica su criterio completo y neutralización de comodines)*
  ✓ Busca en descripción del gasto y de sus categorías; **"cafe" encuentra "Café"**; opera sobre el total, no sobre el bloque cargado

- [x] **T087** · Parámetros de consulta en la ruta de lista
  `apps/api/src/gastos/gastos.controller.ts` · Req: RF-055 a RF-058 · Dep: T085, T086
  *(Nota de revisión F3: DTO y ruta adelantados en T066; en Fase 5 se verifica su criterio completo)*
  ✓ Los ocho parámetros del contrato, validados y opcionales

- [x] **T088** · Panel de filtros
  `apps/web/src/app/features/gastos/filtros/` · Req: RF-055, RF-063 · Dep: T073, T087
  *(Nota de revisión F3: el botón de acceso al panel de filtros en la cabecera de la lista se adelantó inactivo en T071/T072; en esta tarea se desarrollará la hoja inferior y la aplicación de filtros)*
  ✓ Rango de fechas y tres selectores de categoría en cascada, resueltos en memoria

- [x] **T089** · Buscador
  `apps/web/src/app/features/gastos/lista/buscador.component.ts` · Req: RF-054 · Dep: T087
  *(Nota de revisión F3: el botón de acceso al buscador en la cabecera de la lista se adelantó inactivo en T071/T072; en esta tarea se desarrollará el campo de búsqueda con retardo)*
  ✓ Campo de búsqueda con retardo antes de consultar, para no lanzar una petición por tecla

- [x] **T090** · Cargar más y reinicio de paginación
  `apps/web/src/app/features/gastos/gastos.store.ts` · Req: RF-053, RF-057, RF-058 · Dep: T088, T089
  *(Nota de revisión F3: lógica de paginación y reinicio adelantada en T069; en Fase 5 se verifica en conjunto con componentes de UI)*
  ✓ "Ver más" añade 20 **conservando** filtros; cambiar un filtro o la búsqueda **reinicia** al primer bloque

- [x] **T091** · Estado sin coincidencias
  `apps/web/src/app/features/gastos/lista/` · Req: RF-059, RF-043 · Dep: T090, T072
  ✓ Mensaje propio, **distinguible del estado vacío**

---

## Fase 6 · Perfil y cuenta

- [x] **T092** · Lectura del perfil
  `apps/api/src/usuarios/usuarios.controller.ts` · Req: RF-100 · Dep: T039
  ✓ `GET /usuarios/me` devuelve el perfil; **no existe `GET /usuarios/{id}`**

- [x] **T093** · Edición del perfil
  `apps/api/src/usuarios/usuarios.controller.ts` · Req: RF-102 a RF-106 · Dep: T033, T092
  ✓ Admite nombre, apellidos, sexo y país; enviar `email` o `codMoneda` produce `400`

- [x] **T094** · Cambio de contraseña
  `apps/api/src/usuarios/usuarios.controller.ts` · Req: RF-110 a RF-114 · Dep: T034, T037, T092
  ✓ Verifica la actual, exige requisitos y que sea distinta, y **revoca todas las sesiones**

- [x] **T095** · Baja de cuenta
  `apps/api/src/usuarios/usuarios.controller.ts` · Req: RF-120 a RF-125 · Dep: T094
  ✓ Exige la contraseña; un solo `DELETE` arrastra gastos y tokens **en la misma transacción**; borra cookies

- [x] **T096** · Vista de perfil
  `apps/web/src/app/features/perfil/` · Req: RF-100, RF-101 · Dep: T092, T052
  ✓ Datos en modo consulta, con correo y moneda **marcados como no editables**

- [x] **T097** · Edición de perfil
  `apps/web/src/app/features/perfil/` · Req: RF-104, RF-105 · Dep: T096, T093
  ✓ Guardar solo aparece cuando hay cambios pendientes

- [x] **T098** · Modal de cambio de contraseña
  `apps/web/src/app/features/perfil/password/` · Req: RF-110 a RF-114 · Dep: T096, T094
  ✓ Dos campos, validación en cliente, y tras el cambio se vuelve al login

- [x] **T099** · Modal de baja de cuenta
  `apps/web/src/app/features/perfil/baja/` · Req: RF-120, RF-121, RF-125 · Dep: T079, T095
  ✓ Advertencia inequívoca de irreversibilidad, campo de contraseña, y al confirmar se vuelve a la landing

- [x] **T100** · Menú de perfil y cierre de sesión
  `apps/web/src/app/features/gastos/dashboard/` · Req: RF-034, RF-035, RF-026 · Dep: T046, T096
  *(Nota de revisión F3: el menú de perfil en cabecera con cierre de sesión hacia la landing se adelantó en T070; la opción 'Mi perfil' permanece inactiva hasta completar T096)*
  ✓ Módulo flotante con acceso al perfil y cierre de sesión; cerrar sesión lleva a la landing

---

## Fase 7 · Cierre

Las cuatro primeras tareas verifican **principios de la constitución**, no
funcionalidades. Son obligatorias.

- [x] **T101** · Prueba de aislamiento por usuario
  `apps/api/test/aislamiento.spec.ts` · Req: RF-133, CE-004, Principio I · Dep: T095
  ✓ **Para cada ruta** que devuelve o modifica datos de usuario, A no alcanza los recursos de B. Es la prueba más importante del proyecto

- [x] **T102** [P] · Prueba de exactitud de importes
  `apps/api/test/importes.spec.ts` · Req: CE-003, Principio III · Dep: T064
  ✓ Suma de un conjunto con decimales conflictivos, exacta al céntimo, de la base de datos a la respuesta

- [x] **T103** [P] · Prueba del ciclo de tokens
  `apps/api/test/sesion.spec.ts` · Req: RF-024 a RF-027 · Dep: T094
  ✓ Caducidad, refresco, rotación, **detección de reuso**, revocación al cerrar sesión y al cambiar contraseña

- [x] **T104** [P] · Prueba de borrado en cascada
  `apps/api/test/cascada.spec.ts` · Req: RF-122, RF-123, RF-124 · Dep: T095
  ✓ Tras la baja no queda ninguna fila asociada y el correo **queda libre** para un nuevo registro

- [x] **T105** · Revisión responsive
  `apps/web/` · Req: RF-134, RF-135, CE-005, Principio VI · Dep: T100
  ✓ Todas las pantallas utilizables a 360 px y a 1280 px, sin desbordamientos; **toda acción ejecutable con cursor y con dedo**
  - **Constancia de medición visual con navegador real (360 px móvil y 1280 px escritorio):**
    - Medición ejecutada con motor Chromium/Edge headless y API local con usuario y gasto de prueba autenticado. Desbordamiento horizontal: ninguno (`document.documentElement.scrollWidth <= window.innerWidth` en todas las pantallas).
    - `/` (Landing): a 360 px (viewport 360 px, doc 360 px, 0 desbordamiento; 2 botones de 320×48 px) y a 1280 px (doc 1280 px; botones de 448×48 px).
    - `/login` (Acceso): a 360 px (doc 360 px, 0 desbordamiento; volver 44×44 px, inputs 320×48 px, botón ver contraseña 44×44 px, submit 320×48 px, enlace «Crear una» 75.55×44 px con `min-w-[44px]`) y a 1280 px (doc 1280 px; volver 44×44 px, inputs 448×48 px, submit 448×48 px, enlace «Crear una» 75.55×44 px).
    - `/registro` (Alta): a 360 px (doc 360 px, 0 desbordamiento; volver 44×44 px, reintentar 204.2×44 px, inputs/selects 320×48 px, submit 320×48 px, enlace «Entrar» 49.86×44 px con `min-w-[44px] min-h-[44px]` garantizado) y a 1280 px (doc 1265 px, 0 desbordamiento; enlace «Entrar» 49.86×44 px).
    - `/gastos` (Dashboard y Lista): a 360 px (doc 360 px, 0 desbordamiento; avatar 44×44 px, buscar 44×44 px, filtrar 44×44 px, FAB 56×56 px, botón estado vacío 183.06×44 px con `min-h-[44px] min-w-[44px]`, menú ⋮ 44×44 px con item eliminar 140×44 px) y a 1280 px (doc 1265 px, 0 desbordamiento; mismos controles ≥ 44×44 px).
    - `/gastos/nuevo` (Alta gasto): a 360 px (doc 360 px, 0 desbordamiento; volver 44×44 px, cancelar 84.97×44 px, input importe 242.91×44 px con `min-h-[44px]`, inputs/selects 286×46 px, submit 320×48 px) y a 1280 px (doc 1265 px; input importe 394.91×44 px, submit 472×48 px).
    - `/gastos/:id` (Consulta y Edición): a 360 px (doc 360 px, 0 desbordamiento; volver 44×44 px, input importe 242.91×44 px con `min-h-[44px]`, inputs/selects 286×46 px, botón editar 320×48 px, botón eliminar 320×44 px) y a 1280 px (doc 1265 px; input importe 394.91×44 px, botón editar 472×48 px, botón eliminar 472×44 px).
    - `/perfil` (Perfil usuario): a 360 px (doc 360 px, 0 desbordamiento; volver 44×44 px, botones de acción en tarjeta 320×56 px) y a 1280 px (doc 1265 px; volver 44×44 px, botones de acción en tarjeta 440×56 px).
    - Elementos superpuestos:
      - Buscador en `/gastos`: botón borrar 44×44 px, botón cerrar 44×44 px.
      - Hoja de filtros: botón cerrar 44×44 px, limpiar 44×44 px (`min-w-[44px] min-h-[44px]`), inputs 48 px, aplicar 48 px.
      - Diálogo confirmación eliminación: a 360 px botones cancelar/eliminar de 272×48 px; a 1280 px cancelar 92.97×48 px y eliminar 86.38×48 px.
      - Modal cambio de contraseña: cerrar 44×44 px, inputs 48 px, visibilidad 44×48 px, botones cancelar/guardar 48 px.
      - Modal baja de cuenta: visibilidad 44×48 px, botones cancelar 48 px y eliminar cuenta 48 px.
    - Suite automatizada verificada: 26 pruebas en `apps/web/src/app/responsive.spec.ts` (194 pruebas totales pasando en web).
    - Corrección revisión F7 bloque 3 (hallazgo B-01): asegurada altura completa con clase `h-full` en los elementos `<input>` de buscador (165.03×46 px) y filtros de fecha `desde`/`hasta` (128×46 px), garantizando que el elemento interactivo real cubra todo el alto del contenedor (≥ 44 px) sin zonas muertas de pulsación.

- [x] **T106** [P] · Sonda de estado
  `apps/api/src/health/` · Req: — · Dep: T013
  ✓ `GET /health` informa del servicio y de la conexión a la base de datos

- [x] **T107** [P] · Imagen de la API
  `apps/api/Dockerfile` · Req: — · Dep: T106
  ✓ Multietapa desde la raíz del monorepo, con Corepack y las herramientas que necesita el módulo nativo de argon2; sin dependencias de desarrollo y con usuario no privilegiado (`node`). Tras generar el cliente Prisma de producción se poda activamente el utillaje de desarrollo arrastrado como dependencias de pares (`prisma` CLI, `typescript`, `@prisma/engines`), reduciendo `node_modules` de 277 MB a 185 MB sin alterar el runtime. Verificada en ejecución conectada a PostgreSQL local respondiendo `{"estado":"ok","bbdd":"ok"}` en `GET /api/health`.

- [x] **T108** [P] · Imagen del frontend
  `apps/web/Dockerfile` · Req: — · Dep: T105
  ✓ Compilación y servicio estático con nginx; usuario no privilegiado

- [x] **T109** · Verificación final contra la constitución
  `specs/001-gastos-v1/plan.md` §12, §13 · Req: Todos · Dep: T101–T108
  ✓ Los nueve principios revisados uno a uno; entregable formal post-implementación registrado en `plan.md` §12 y deuda técnica en §13 (v1.11.0), sin excepciones pendientes.

---

## Trazabilidad

Cada grupo de requisitos de `spec.md` tiene tareas asignadas. **Ningún requisito
queda huérfano.**

| Requisitos | Grupo | Tareas |
|---|---|---|
| RF-001 a RF-004 | Presentación y acceso | T047, T051, T057, T059 |
| RF-010 a RF-017 | Alta de cuenta | T022, T028, T042, T049, T059 |
| RF-020 a RF-028 | Autenticación y sesión | T035 a T047, T054 a T057 |
| RF-030 a RF-035 | Panel e indicadores | T063, T064, T069, T070, T100 |
| RF-040 a RF-043 | Estado vacío | T072, T091 |
| RF-050 a RF-066 | Lista, búsqueda y filtros | T024 a T026, T065, T066, T071, T082 a T091 |
| RF-070 a RF-080 | Alta de gasto | T017, T023, T027, T061, T062, T073 a T075 |
| RF-090 a RF-097 | Detalle, edición y baja | T076 a T082 |
| RF-100 a RF-106 | Perfil | T092, T093, T096, T097 |
| RF-110 a RF-114 | Cambio de contraseña | T094, T098 |
| RF-120 a RF-125 | Baja de cuenta | T095, T099, T104 |
| RF-130 a RF-135 | Transversales | T031, T052, T053, T101, T105 |
| RN-001 a RN-013 | Reglas de negocio | T021, T025, T034, T044, T062, T084 |
| CE-001 a CE-008 | Criterios de éxito | T101, T102, T105, T109 |
| Principios I a IX | Constitución | T005, T008, T019, T029, T031, T032, T039, T101, T102, T105, T109 |

---

## Notas de ejecución

**El orden importa dentro de cada fase, no entre tareas marcadas [P].** Las
tareas paralelizables pueden adelantarse cuando otra se atasca.

**Las fases 0 y 1 no producen nada visible** y es la parte más ingrata. Tiene
sentido: montar el esquema antes de escribir código evita rehacer la mitad
después.

**Al terminar T075 ya existe una aplicación utilizable:** te das de alta,
registras gastos y ves cuánto llevas gastado. Las fases 4 a 6 añaden gestión,
pero el producto ya existe. Si hubiera que recortar alcance, se recorta por el
final.

**T101 no es una tarea más.** Es la que verifica que nadie puede ver los datos de
otra persona. Si solo pudiera ejecutarse una prueba de todo el proyecto, sería
esa.


---

## Anexo A · Correcciones posteriores a la V1

Correcciones derivadas de `errores_&_mejorasV1.md`. No añaden tareas al plan:
cada fila corrige una tarea existente, o se registra aquí cuando no hay tarea
que corregir. El hallazgo `EM-NNN` y su análisis están en
`bugs_v1/errores_&_mejorasV1.md`; la solución, en
`bugs_v1/soluciones-EM-bloque-N.md`.

| Hallazgo | Tarea | Cambio | Criterio ✓ | Commit |
|---|---|---|---|---|
| EM-030 | T035 | El JWT se firma con el TTL convertido a segundos (número) | `exp - iat` coincide con el `Max-Age` de la cookie para `900`, `15m` y `1h` | 361040a |
| EM-038 | T045 | Todo `401` de refresco borra las dos cookies | Todo `401` de `/auth/refresh` lleva las dos cookies a `Max-Age=0` | 64e6d03 |
| EM-026 | T046 | `POST /auth/logout` sin `SesionGuard`: actúa con la cookie de refresco y responde `204` siempre. Contrato actualizado | Con el acceso caducado, el logout revoca el refresh y borra las cookies | 8919233 |
| EM-027 | T037 | Marcado de token usado condicional dentro de la transacción de rotación | Dos refrescos simultáneos nunca dejan dos tokens activos de la misma familia | 5525d5b |
| EM-027 | T056 | Coordinación del refresco entre pestañas con Web Locks API | Dos pestañas con 401 concurrente no cierran la sesión | 6b6b1c9 |
| EM-025 | — (sin tarea; exigencia de `plan.md` §4.4) | Middleware `Cache-Control: private, no-store` en toda la API salvo catálogos. Commit con prefijo `EM-025:` por no existir tarea | Toda respuesta salvo catálogos lleva `private, no-store` | dfb6b98 |
| EM-036 | T042 | RN-001 aclarada: cualquier letra Unicode cuenta como letra (`\p{L}`) en backend y en los dos validadores del frontend. `@MaxLength(64)` en login, cambio (actual) y baja | `ñ1234567!` se acepta en alta y cambio; más de 64 caracteres da `400` en las cinco entradas | 1c5f155 |
| EM-028 | T043 | Con correo inexistente se verifica contra un hash ficticio | El login ejecuta argon2 tanto si el correo existe como si no | 87adafb |
| EM-037 | T094 | Actualización de contraseña y revocación de sesiones en una única transacción | Un fallo en la revocación deja la contraseña anterior | 9b16dd2 |
| EM-029 | T044 | Un login correcto ya no reinicia el contador de fallos por IP | El sexto fallo en un minuto da `429` aunque haya aciertos intercalados | 0a88005 |
| EM-029 | T094 | Límite de 5 fallos de contraseña por minuto y cuenta en `PATCH /usuarios/me/password` y `DELETE /usuarios/me`. RN-002 aclarada y `429` en el contrato | El sexto fallo da `429` solo para esa cuenta | 314334c |
| EM-007 | T008 | `PORT`, si está presente, debe ser un entero entre 1 y 65535 | Un `PORT` no válido hace fallar el arranque con un mensaje que lo nombra | 072cbe8 |
| EM-015 | T013 | `app.enableShutdownHooks()` en `main.ts` | `docker stop` de la imagen de la API termina en menos de 2 s, sin `SIGKILL` | ac42352 |
| EM-011 | T031 | Un `403` convertido en `404` lleva el código y el mensaje de recurso inexistente | Un `403` es indistinguible de un gasto inexistente | 28b4500 |
| EM-012 | T031 | `4xx` registrados como `warn` sin traza; `5xx` como `error` con traza | Nivel según estado, siempre con `idCorrelacion` | e0427cd |
| EM-014 | T031 | Mensaje en castellano para JSON mal formado y URI inválida | JSON mal formado → `400` sin texto del parser | 653f1f2 |
| EM-010 | T062 | `@IsFechaValida` en `fechaGasto` del alta | `2026-02-30` y `2026-13-01` → `400` | 2b8fa9b |
| EM-010 | T077 | `@IsFechaValida` en `fechaGasto` de la edición | Ídem en la edición | 579608e |
| EM-034 | T062, T077 | Importe redondeado por encima de `9999999999.99` → `400` en alta y edición | `9999999999.995` → `400`, nunca `500` | 6d4a052 |
| EM-034 | T076 | Pipe de identificador: fuera de rango → `404` indistinguible | `GET /gastos/99999999999999999999` → `404` | de381e6 |
| EM-039 | T106 | `GET /health` es sonda de vida (sin base de datos); nueva `GET /health/ready` de disponibilidad con `503`. Contrato actualizado. Sustituye el cuerpo citado en el criterio de T107 | `/health` `200` siempre; `/health/ready` `503` si la base falla | 94b8c45 |
| EM-031 | T090 | Contadores de generación en `GastosStore`: se descartan las respuestas de consultas que ya no son la vigente | Con varias consultas en vuelo, la lista y los indicadores reflejan la última | 9eb0dad |
| EM-032 | T069 | `GastosStore.reiniciar()` disparado por un `effect` cuando `usuarioActual` pasa a `null` | Tras cerrar la sesión no queda ningún dato de la persona anterior en el store | ca2f84e |
| EM-035 | T081 (también T074 y T082) | El formulario muestra el `mensaje` del servidor en los `4xx` salvo `401`, distingue el `404` al cargar e ignora una segunda llamada a `guardar()` | Doble pulsación → un único gasto; los `4xx` muestran el mensaje del servidor | f9e638d |
| EM-033 | T075 (también T069 y T062) | "Hoy" es la fecha del dispositivo (`shared/fechas.ts`) en formulario e indicadores; la API rechaza solo lo futuro en UTC+14. `spec.md` 1.6.0 | Sin `Europe/Madrid` en el código; formulario e indicadores usan el reloj del dispositivo | 3cf5cf6 |
| EM-005 | T008 | Prueba automatizada de `validarEntorno` y `parsearDuracionMs` en `test/env.spec.ts` | Falta, vacío o TTL inválido → `validarEntorno` lanza nombrando la variable | 5961223 |
| EM-040 | T008 | `parsearDuracionMs` rechaza una duración de cero | Un TTL de cero, con o sin unidad, hace fallar el arranque nombrando la variable | 854532b |
| EM-020 | T017 (también T016) | Migración `fk_catalogos_no_action`: las cuatro claves hacia catálogos sin cascada | Renumerar un código en uso falla en el motor | 3add8fe |
| EM-023 | T029 | Pruebas de comportamiento contra la base efímera de `esquema.spec.ts` para T021, T022, T023, T026 y T086 | Eliminar una `CHECK`, un disparador, el índice de `lower(email)` o `f_unaccent` rompe la suite | 5ecb79b |
| EM-017 | T042 (también T093 y T028) | Los DTO de registro y perfil usan `CODIGOS_SEXO` de `@gastos/shared`; una prueba compara `OPCIONES_SEXO` con `d_sexo` | Ningún DTO escribe a mano los códigos de sexo | 1911b41 |
| EM-022 | T018 | Limpieza de `refresh_token` registrada como deuda técnica; `data-model.md` §5.4 en futuro. También en `specs/003-gastos-V3/pendientes-futuras-versiones.md` | Ningún documento afirma que exista | 5db274b |
| EM-018 | T009 | `prestart` / `prestart:dev` construyen `@gastos/shared`; el README explica `dist/` | Con `shared/dist` borrado, las apps arrancan sin pasos manuales | ca657c2 |
| EM-003 | T053 | Política única de mensajes de error (`shared/errores.ts`) en formulario, lista, perfil y modales | Todos los componentes aplican la misma regla | 7efbbd2 |
| EM-001 | — | CA-03 remite a los 7 días de la versión 1.2.0 (`spec.md` 1.6.1) | Ningún texto vigente contradice RF-025 | a79b8ae |
| EM-021 | — | `data-model.md` (§5.3, §6, §9, §11), `seed-categorias.sql`, `AGENTS.md` y `README.md` alineados con el código | Los siete puntos coinciden con el código y la base | a56b030 |
| EM-043 | — | README: siete tablas | Coincide con la base | 1805559 |
| EM-044 | T040 | README: sin variable inexistente para desactivar `Secure` | Ninguna variable citada falta en `.env.example` ni en `config/env.ts` | a1f7695 |
| EM-002, EM-003, EM-004, EM-008, EM-013 | T109 | Erratas de `plan.md` §2, §5, §8.1, §8.4, §9 y §12 corregidas en el cuerpo | Ver `plan.md` A.6 | c90fa75 |
| EM-045 | T109 | `plan.md` §11 reconoce el estado en memoria de la limitación de intentos | §11 remite a A.2 | 483182d |
| EM-009 | T056 | Diagrama de tokens con la excepción `PASSWORD_INCORRECTA` | Diagrama y §8.4 coinciden con `esErrorDeSesion()` | cc65c57 |
| EM-041 | T037 | Diagrama de tokens: reuso por `usado_en`; revocado como rama propia | `CHK` coincide con `rotar()` | 757e9ce |
| EM-042 | — | Referencias a `flujo-tokens.md` / `.mmd` sustituidas por el fichero real | Toda referencia apunta a un fichero existente | Corregido |
| EM-006 | — | Descartado: refactorización sin requisito; anotado como deuda en plan.md A.6 | — | — |
| EM-016, EM-046 | T002 | `typecheck` propio en `web` (dos `tsc -p`), `api` y `shared`; la raíz construye `shared` y ejecuta `pnpm -r typecheck` | `pnpm typecheck` funciona sin `shared/dist` y falla ante un error de tipos en la web | <hash> |
