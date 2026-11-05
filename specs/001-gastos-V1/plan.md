# Plan técnico — App de Control de Gastos, V1

**Feature:** `001-gastos-v1`
**Versión:** 1.11.0
**Fecha:** 2026-10-20
**Especificación de referencia:** `spec.md` v1.4.0

> **Cambios en 1.11.0** — Corrección exhaustiva de evidencias en la verificación
> contra la constitución (apartado 12, revisión F7 bloque 2, hallazgos A-01, N-01
> y N-02): precisión de importes `DECIMAL(12,2)`, mecanismo de agregación en SQL
> y redondeo con `BigInt`, nombre de `ImportePipe`, código `PASSWORD_INCORRECTA`
> en baja de cuenta autenticada, y medición geométrica visual con navegador real a
> 360 px y 1280 px. Se documenta en el apartado 13 la poda de herramientas en la
> imagen final y el comportamiento de inicio fail-fast de la conexión a base de datos.
>
> **Cambios en 1.10.0** — Se actualiza la verificación contra la constitución
> (apartado 12) con las evidencias post-implementación de la Fase 7 (T101 a
> T109). Se incorpora a deuda técnica conocida (apartado 13) la observación H-12
> sobre la fijación de la URL del API en el frontend.
>
> **Cambios en 1.9.0** — Se formalizan las variables de entorno de PostgreSQL
> (`POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `POSTGRES_PORT`) para el
> servicio de base de datos local en `docker-compose.yml` (apartado 9).
>
> **Cambios en 1.8.0** — Se fija un único `.env` en la raíz del monorepo y se
> recoge la configuración que NestJS y Prisma necesitan para encontrarlo
> (apartado 9).
>
> **Cambios en 1.7.0** — Se añade `DATABASE_URL_UNPOOLED` (apartado 9): Neon
> con Prisma requiere una conexión agrupada para la aplicación y una directa
> para las migraciones.
>
> **Cambios en 1.6.0** — Corregida la nomenclatura del contrato de API: es
> `camelCase`, no `snake_case` como decía el apartado 7.1. El contrato siempre
> usó `camelCase` y es la autoridad. Detalle en `CONVENTIONS.md`.
>
> **Cambios en 1.5.0** — Se cierra CA-01: el catálogo de categorías queda
> definido y deja de figurar como deuda bloqueante. La siembra de categorías
> pasa a migración propia (apartados 5 y 13).
>
> **Cambios en 1.4.0** — Se elimina la columna numérica de fecha en `f_gasto`:
> ninguna consulta de la V1 la utilizaba (apartado 5, D-06 de `research.md`).
>
> **Cambios en 1.3.0** — Se adopta pnpm como gestor del monorepo, con sus
> ficheros propios y el uso de Corepack en las imágenes Docker (apartados 1, 2
> y 11).
>
> **Cambios en 1.2.0** — Se concreta la política de caché de catálogos (apartado
> 4.4) y se detalla el flujo unidireccional de migraciones, con la prohibición
> expresa de modificar la base de datos fuera de una migración (apartado 5).
>
> **Cambios en 1.1.0** — Se decide Tailwind CSS como capa de estilos (apartado
> 8.5) y deja de figurar como deuda bloqueante.

---

> **Nota sobre este documento.** `spec.md` describe **qué** hace el sistema. Este
> documento describe **cómo** se construye. Toda decisión aquí recogida es
> reemplazable sin tocar la especificación.
>
> Las justificaciones de cada decisión y las alternativas descartadas están en
> `research.md`. El esquema de datos completo está en `data-model.md`. Aquí solo
> se recoge la decisión tomada y sus consecuencias estructurales.

---

## 1. Contexto técnico

| Ámbito | Elección | Versión |
|---|---|---|
| Lenguaje | TypeScript | 5.x |
| Entorno de ejecución | Node.js | 22 LTS |
| Backend | NestJS | 11 |
| Frontend | Angular | 21, standalone y zoneless |
| Base de datos | PostgreSQL en Neon | 17 |
| Acceso a datos | Prisma | 6.x |
| Gestión del repositorio | pnpm workspaces | 10.x |
| Pruebas | Vitest (ambos lados) + Supertest | — |
| Empaquetado | Docker, multietapa | — |

**Angular 21 es una decisión consciente con deuda asociada.** Su soporte activo
terminó en junio de 2026; recibe solo parches de seguridad hasta junio de 2027.
Se elige por disponibilidad de material de referencia. La migración a la versión
22 queda registrada en el apartado 12 como deuda técnica con fecha límite.

---

## 2. Estructura del repositorio

Monorepo con `pnpm workspaces`. Un solo repositorio, tres paquetes.

```
gastos/
├── apps/
│   ├── api/                    NestJS
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   ├── migrations/
│   │   │   └── seed.ts         Catálogos: países, monedas y sexo (categorías: por migración)
│   │   ├── src/
│   │   │   ├── auth/
│   │   │   ├── usuarios/
│   │   │   ├── gastos/
│   │   │   ├── catalogos/       Países, monedas y categorías
│   │   │   ├── common/         Filtros, interceptores, decoradores
│   │   │   └── main.ts
│   │   └── test/
│   └── web/                    Angular
│       └── src/app/
│           ├── core/
│           ├── shared/
│           └── features/
├── packages/
│   └── shared/                 Tipos y DTOs comunes
│       └── src/
│           ├── gasto.ts
│           ├── usuario.ts
│           ├── catalogo.ts
│           └── api.ts          Envolturas de respuesta y error
├── docker-compose.yml          Postgres local para desarrollo
├── .env.example
├── pnpm-workspace.yaml         Declara apps/* y packages/*
├── pnpm-lock.yaml
└── package.json
```

**El paquete compartido es la frontera del sistema.** Cualquier tipo que cruce
entre `api` y `web` vive ahí y se importa desde los dos lados. Está prohibido
redeclarar en el frontend una interfaz que ya existe en el backend (Principio V).

El paquete compartido **no depende de nada**: ni de Prisma, ni de Angular, ni de
NestJS. Solo tipos y constantes. Si alguna vez necesita una dependencia, es señal
de que algo que no debería estar ahí se ha colado.

---

## 3. Arquitectura general

```mermaid
flowchart TB

  subgraph WEB["apps/web · Angular 21"]
    direction TB
    NAV["Navegador"]
    NAV --> INT["Interceptores: credenciales y errores"]
    INT --> GUARDS["Guards de ruta"]
  end

  subgraph SHARED["packages/shared"]
    TYPES["Tipos y DTOs comunes"]
  end

  subgraph API["apps/api · NestJS 11"]
    direction TB
    GUARD["Guard de sesion: verifica y expone sub"]
    CTRL["Controlador: valida el DTO entrante"]
    SVC["Servicio: reglas de negocio"]
    REPO["Repositorio: Prisma y SQL parametrizado"]
    GUARD --> CTRL --> SVC --> REPO
  end

  DB[("PostgreSQL en Neon")]

  WEB --"HTTPS con cookies HttpOnly"--> GUARD
  REPO --> DB
  TYPES -.-> WEB
  TYPES -.-> API

  style WEB fill:#e1f5ee,stroke:#0f6e56
  style API fill:#e6f1fb,stroke:#185fa5
  style SHARED fill:#eeedfe,stroke:#534ab7
```

Cada módulo del backend repite las cuatro capas. La regla de dependencia es
estricta y unidireccional: el controlador conoce el servicio, el servicio conoce
el repositorio, y nadie mira hacia arriba.

- **Controlador** — traduce HTTP. Valida el DTO de entrada, extrae el
  identificador de sesión, delega y devuelve. Sin lógica de negocio.
- **Servicio** — reglas de negocio, orquestación y transacciones. No conoce HTTP:
  no ve peticiones ni respuestas.
- **Repositorio** — única capa que habla con la base de datos.

---

## 4. Módulos del backend

### 4.1 · `auth`

| Ruta | Cometido | Requisitos |
|---|---|---|
| `POST /auth/register` | Alta de cuenta y emisión de sesión | RF-010 a RF-016 |
| `POST /auth/login` | Autenticación | RF-020 a RF-023 |
| `POST /auth/refresh` | Renovación del par de tokens | RF-024, RF-025 |
| `POST /auth/logout` | Cierre de sesión con revocación | RF-026 |
| `GET /auth/me` | Estado de sesión y datos básicos | RF-004 |

`GET /auth/me` existe por una razón concreta: las cookies son `HttpOnly`, así que
el frontend no puede leer el token para saber si hay sesión. Lo pregunta.

### 4.2 · `usuarios`

| Ruta | Cometido | Requisitos |
|---|---|---|
| `GET /usuarios/me` | Datos del perfil | RF-100, RF-101 |
| `PATCH /usuarios/me` | Edición de datos modificables | RF-104 a RF-106 |
| `PATCH /usuarios/me/password` | Cambio de contraseña | RF-110 a RF-114 |
| `DELETE /usuarios/me` | Baja definitiva | RF-120 a RF-125 |

Ninguna ruta acepta un identificador de usuario. `me` siempre significa el sujeto
del token verificado. No existe `GET /usuarios/:id`.

`PATCH /usuarios/me` rechaza explícitamente los campos `email` y `cod_moneda`
aunque lleguen en el cuerpo (RF-102, RF-103). El pipe de validación se configura
con `forbidNonWhitelisted`, de modo que un campo no declarado en el DTO produce
un error en lugar de ignorarse en silencio.

### 4.3 · `gastos`

| Ruta | Cometido | Requisitos |
|---|---|---|
| `GET /gastos` | Lista paginada con búsqueda y filtros | RF-050 a RF-066 |
| `GET /gastos/resumen` | Indicadores de mes y año | RF-030 a RF-033 |
| `GET /gastos/:id` | Detalle | RF-090, RF-097 |
| `POST /gastos` | Alta | RF-070 a RF-080 |
| `PATCH /gastos/:id` | Edición | RF-091 a RF-093 |
| `DELETE /gastos/:id` | Baja | RF-094 a RF-096 |

Un solo endpoint de indicadores en lugar de dos. `GET /gastos/resumen` acepta
`desde`, `hasta` y `agrupar`, y el frontend lo llama una vez por cada indicador.
Un único `GROUP BY` sirve para el mes, para el año y para cualquier periodo que
haga falta más adelante.

**Acceso a un gasto ajeno o inexistente.** Todas las rutas con `:id` filtran por
`id_gasto` **y** por el sujeto del token en la misma consulta. Si no hay
resultado se devuelve `404`, sin distinguir entre las dos causas (RF-097).
Devolver `403` en el caso ajeno confirmaría que ese gasto existe.

### 4.4 · `categorias`

| Ruta | Cometido | Requisitos |
|---|---|---|
| `GET /categorias` | Árbol de categorías | RF-071, RF-072 |
| `GET /paises` | Catálogo de países | RF-017 |
| `GET /monedas` | Catálogo de monedas | RF-017 |

Son catálogos estáticos e iguales para todo el mundo, y no revelan nada de nadie.
No requieren sesión: el formulario de registro necesita países y monedas antes de
que exista un token.

**Política de caché:**

```
Cache-Control: public, max-age=3600, stale-while-revalidate=86400
ETag: "<hash del contenido>"
```

`public` es legítimo aquí precisamente porque no hay datos personales; en
cualquier ruta de `/gastos` o `/usuarios` la cabecera es `private, no-store`.

El `ETag` se calcula como hash del JSON servido, de modo que cambia solo cuando
cambia el catálogo. Es el `ETag`, y no `max-age`, lo que garantiza que nadie se
quede con datos obsoletos: `max-age` únicamente decide cada cuánto se pregunta, y
la respuesta habitual a esa pregunta es un `304` de unos 200 bytes.

En desarrollo, `max-age` se fija a `0` por variable de entorno, para evitar el
problema recurrente de modificar la siembra y seguir viendo la copia anterior.

**El frontend los pide una sola vez al arrancar** y los mantiene en signals dentro
de `core/`. Los tres selectores en cascada del formulario de gasto y los del panel
de filtros se resuelven en memoria: cambiar de nivel no genera ninguna petición
(RF-072, RF-063).

---

## 5. Persistencia

**Prisma para el CRUD, SQL parametrizado para las consultas de lectura
complejas.** Es una decisión deliberada y conviene que quede clara:

- Alta, detalle, edición y baja de gastos, y todo lo de usuarios, va por el
  cliente de Prisma. Tipado, conciso y sin sorpresas.
- La lista de gastos y el resumen de indicadores van por SQL parametrizado, con
  el resultado mapeado a mano a los tipos del paquete compartido. Ambas consultas
  unen contra la vista plana de categorías y agregan; expresarlas con el
  constructor de consultas sería más largo y menos legible que el SQL directo.

**Parametrizado significa parametrizado.** Nunca se concatena un valor recibido
del cliente dentro de una cadena SQL, ni siquiera un número. Se usan marcadores
de posición siempre.

**Migraciones.** Todo cambio de esquema es una migración de Prisma en el
repositorio (Principio VII). El flujo es siempre el mismo y va en una sola
dirección: se edita `schema.prisma`, `prisma migrate dev` genera el SQL del
cambio como fichero versionado y lo aplica, y `prisma migrate deploy` lo lleva a
los demás entornos.

**La base de datos no se modifica nunca por fuera de una migración.** La consola
SQL de Neon se usa para consultar y depurar, jamás para un `ALTER TABLE`. Un
cambio aplicado a mano produce una derivación respecto al historial de
migraciones, y la respuesta por defecto de Prisma ante una derivación es proponer
el reinicio completo de la base de datos.

Cinco elementos no son expresables en el lenguaje de `schema.prisma`: la vista
`v_categoria_plana`, las restricciones `CHECK`, el índice único sobre
`lower(email)`, la función `f_unaccent` con su índice GIN y los disparadores de
auditoría. Para ellos se usa `prisma migrate dev --create-only`, que genera el
fichero de migración sin aplicarlo, se escribe el SQL a mano dentro y después se
aplica con normalidad. Siguen siendo migraciones versionadas del repositorio:
lo único que cambia es quién ha escrito el SQL.

**Siembra.** Cuatro catálogos: países según ISO 3166-1 alfa-2, monedas según ISO
4217, sexo, y el árbol de categorías. Todos idempotentes: ejecutarlos dos veces no
duplica nada.

El de categorías va como **migración propia** (`seed-categorias.sql`), no en el
script de `seed`, porque sus códigos son identificadores permanentes a los que
apuntan los gastos: debe aplicarse de forma idéntica y versionada en todos los
entornos. La migración termina con un bloque de verificación que aborta la
transacción si el nivel o el padre de alguna fila no coinciden con lo que implica
su código.

**Entornos.** Neon permite ramas de base de datos. Se usan tres: `main` como
producción, `dev` para desarrollo compartido, y ramas efímeras para pruebas de
integración. En local, `docker-compose` levanta un PostgreSQL propio para no
consumir el plan gratuito durante el desarrollo diario.

---

## 6. Autenticación y sesión

El ciclo completo, con todos los caminos, está en `diagrams/Diagrama de flujo tokens.md`. Aquí solo
los parámetros.

### 6.1 · Parámetros

| Elemento | Decisión |
|---|---|
| Algoritmo de firma | HS256, clave en variable de entorno |
| Token de acceso | 15 minutos, no se almacena |
| Contenido del token | `sub`, `iat`, `exp`. Nada más |
| Token de refresco | 7 días, almacenado **hasheado** |
| Rotación | En cada uso, con detección de reuso |
| Transporte | Cookies `HttpOnly`, `Secure`, `SameSite=Lax` |
| Hasheado de contraseña | argon2id |

**Nada confidencial viaja en el token.** Su contenido es legible por cualquiera
que lo tenga: la firma garantiza integridad, no secreto. Por eso no lleva correo
ni nombre, solo el identificador.

**El frontend nunca toca los tokens.** Son `HttpOnly`: JavaScript no tiene acceso
por definición. El único ajuste en Angular es `withCredentials: true`.

**Rotación con detección de reuso.** Cada refresco anula el token usado y emite
uno nuevo de la misma familia. Si llega un token ya marcado como usado, significa
que alguien conserva una copia: se revoca la familia completa. Son unas veinte
líneas y convierten un robo de token en una sesión cerrada.

**Sobre argon2id y la longitud máxima de contraseña.** El límite de 64
caracteres de RN-001 se fijó pensando en bcrypt, que trunca la entrada a 72 bytes
y haría que dos contraseñas largas con el mismo prefijo fueran equivalentes.
argon2id no tiene esa limitación, así que el límite ya no es obligatorio. Se
mantiene igualmente por un motivo distinto: acotar el coste de hashear una
entrada arbitrariamente larga, que de otro modo es un vector de saturación
barato.

### 6.2 · Limitación de intentos

`@nestjs/throttler` sobre `POST /auth/login`: 5 intentos por minuto y origen
(RN-002). Se aplica **antes** de consultar la base de datos, de modo que un
ataque por fuerza bruta no llega siquiera a generar consultas.

### 6.3 · CORS

Con cookies de por medio, el comodín `*` no es válido: hay que declarar el origen
exacto y habilitar credenciales. El origen se lee de variable de entorno para que
cambie por entorno sin tocar código.

---

## 7. Contrato de API

### 7.1 · Convenciones

**Importes como cadena.** Prisma devuelve las columnas decimales como objetos
`Decimal`, no como números. Un interceptor global los serializa a cadena
(`"12.34"`) antes de enviarlos. El frontend los formatea para mostrar y los
convierte a decimal exacto para operar. En ningún punto del recorrido existe un
`number` de coma flotante sosteniendo un importe (Principio III).

**Fechas en ISO 8601.** `fecha_gasto` viaja como `"2026-09-24"` (solo fecha). Las
marcas de auditoría viajan con instante completo y zona. La estandarización vive
en el contrato, no en el tipo de columna.

**Nombres de dominio en castellano, con la convención de cada capa.** El dominio
está pensado en castellano y traducirlo a inglés dentro del código obligaría a
mapear castellano → inglés → castellano en cada frontera, que es donde aparecen
los errores. Pero cada capa usa el separador de su propio ecosistema:

| Capa | Convención | Ejemplo |
|---|---|---|
| Base de datos | `snake_case` | `dsc_gasto` |
| JSON de la API y TypeScript | `camelCase` | `dscGasto` |

PostgreSQL pliega a minúscula todo identificador sin comillas, y `snake_case` en
TypeScript iría contra el ecosistema entero. **La conversión vive únicamente en
la capa de repositorio**: Prisma la hace con `@map` y las consultas SQL a mano la
aplican al mapear el resultado. Ninguna otra capa ve `snake_case`.

El detalle completo está en `CONVENTIONS.md`.

### 7.2 · Paginación

Paginación por desplazamiento:

```
GET /gastos?limite=20&desplazamiento=0&busqueda=&categoria_n1=&desde=&hasta=
```

```json
{
  "datos": [ ... ],
  "total": 137,
  "limite": 20,
  "desplazamiento": 0
}
```

**Por qué desplazamiento y no cursor.** La paginación por desplazamiento puede
repetir u omitir elementos si se insertan filas entre la carga de dos bloques.
Aquí no puede ocurrir: RF-066 obliga a recargar la lista desde el primer bloque
al volver a la pantalla principal, y toda alta, edición y baja pasa por ahí. El
único escritor posible es quien está mirando la lista, y cuando escribe, la lista
se rehace.

**Esta simplificación depende de RF-066.** Si en el futuro aparece un "guardar y
añadir otro", una edición en línea o cualquier escritura que no fuerce la
recarga, hay que revisar esta decisión. Queda anotado en el apartado 13.

El orden determinista de RF-050 sí es imprescindible con o sin recarga, porque
los dos bloques son dos consultas independientes:

```sql
ORDER BY g.fecha_gasto DESC, g.created_at DESC, g.id_gasto DESC
```

El tercer criterio no sobra: una siembra que inserta cien gastos en una misma
transacción les da a todos el mismo `created_at`, porque `now()` devuelve el
instante de inicio de la transacción.

### 7.3 · Filtros y búsqueda

La consulta de lista une contra `v_categoria_plana` y filtra por las columnas de
nivel, nunca por `f_gasto.cod_categoria` directamente:

```sql
FROM f_gasto g
JOIN v_categoria_plana v ON v.cod_categoria = g.cod_categoria
WHERE g.id_user = $1
  AND ($2::int IS NULL OR v.cod_categoria_n1 = $2)
  AND ($3::int IS NULL OR v.cod_categoria_n2 = $3)
  AND ($4::int IS NULL OR v.cod_categoria_n3 = $4)
  AND ($5::date IS NULL OR g.fecha_gasto >= $5)
  AND ($6::date IS NULL OR g.fecha_gasto <= $6)
```

Filtrar por la columna de nivel es lo que hace que un gasto clasificado en
"Fruta y verdura" aparezca al filtrar por "Alimentación" (RF-062, RN-013).
Filtrar por `cod_categoria` devolvería solo los asignados literalmente a ese
nodo. Los filtros se combinan con `AND` (RF-064); el patrón `$n IS NULL OR` los
hace opcionales sin construir la consulta por concatenación.

**Búsqueda insensible a mayúsculas y acentos** (RF-065): se usa la extensión
`unaccent` de PostgreSQL sobre la descripción del gasto y sobre las tres
descripciones de categoría que aporta la vista.

### 7.4 · Errores

Envoltura única para todos los errores:

```json
{
  "codigo": "CREDENCIALES_INVALIDAS",
  "mensaje": "El correo o la contraseña no son correctos",
  "idCorrelacion": "a3f2c891"
}
```

Un filtro de excepciones global captura todo. El detalle técnico y la traza van
al registro del servidor asociados al identificador de correlación; al cliente
solo llega el mensaje y ese identificador (Principio IV, RF-131). Así, cuando
alguien informa de un fallo, ese identificador localiza la traza exacta sin haber
expuesto nada.

`CREDENCIALES_INVALIDAS` es el mismo código para correo inexistente y para
contraseña incorrecta (RF-021). El fallo de sistema usa un código distinto
(RF-022).

---

## 8. Frontend

### 8.1 · Organización

```
src/app/
├── core/
│   ├── auth/
│   │   ├── auth.service.ts             signal usuarioActual, login, logout
│   │   ├── sesion.guard.ts             CanActivateFn
│   │   ├── credenciales.interceptor.ts withCredentials en toda petición
│   │   └── refresco.interceptor.ts     401, refresco compartido y reintento
│   ├── catalogos.service.ts
│   └── ui/                             confirm.service.ts, notificacion.service.ts
├── shared/
│   ├── boton/, confirm-dialog/, form-field/, mensaje/
│   ├── importe.pipe.ts
│   ├── errores.ts                      mensajeDeError (EM-003)
│   └── fechas.ts                       obtenerFechaHoy (EM-033)
└── features/                   Carga perezosa por ruta
    ├── landing/
    ├── auth/                   login, registro
    ├── gastos/                 dashboard, lista, detalle, formulario
    └── perfil/
```

La frontera entre `core` y `shared`: **`core` tiene estado y es único; `shared`
no tiene estado y se repite.** El servicio que sabe quién ha iniciado sesión va
en `core`. El modal de confirmación se parte en dos: el componente visual en
`shared`, porque lo usan gastos y perfil, y el servicio que lo abre y devuelve la
respuesta en `core`. Lo que solo usa una feature vive dentro de ella.

### 8.2 · Estado

Signals y servicios. Sin biblioteca de gestión de estado: para cuatro features y
un único usuario, sería infraestructura sin contrapartida.

- `AuthService` expone un signal `usuarioActual`, alimentado por `GET /auth/me`
  al arrancar y por la respuesta de autenticación.
- `GastosStore`, dentro de la feature, mantiene la lista cargada, los filtros
  activos y el desplazamiento. Es quien implementa RF-057 y RF-066.
- Los indicadores son un signal derivado que se recalcula tras cada escritura
  (RF-033).

### 8.3 · Formularios

Formularios reactivos clásicos. **No se usan Signal Forms**: en Angular 21 siguen
siendo experimentales, y una API experimental en la capa de validación de toda la
aplicación es un riesgo que la V1 no necesita asumir.

**Un único componente de formulario de gasto** para alta y edición, con un `id`
opcional y tres modos: alta, consulta y edición (RF-070, RF-090, RF-091).
Duplicarlo significaría duplicar las validaciones y verlas divergir.

### 8.4 · Interceptores

Dos, en este orden:

1. **Credenciales** — añade `withCredentials` a toda petición a la API.
2. **Refresco** — ante un `401`, llama a `/auth/refresh` y reintenta la petición
   original una sola vez. Si el refresco también falla, limpia el signal y navega
   al login.

Un `401` con código `PASSWORD_INCORRECTA` no es una sesión caducada: es la
contraseña actual mal escrita al cambiarla o al dar de baja la cuenta. El
interceptor no refresca y deja que el componente muestre el error. Los demás
errores no los trata ningún interceptor. En las pantallas autenticadas
(formulario, lista, perfil y modales), los errores se traducen con
`mensajeDeError()` de `shared/errores.ts` (RF-130); los modales muestran el
mensaje en el propio modal y el resto de componentes a través de
`NotificacionService`. El login y el registro quedan al margen de esta regla:
tienen su propia traducción porque en ellos el `401` y el `409` son respuestas
esperadas con texto específico.

**Un solo reintento, y las peticiones simultáneas comparten el refresco.** Si
tres peticiones reciben un `401` a la vez, se lanza un único `/auth/refresh` y
las tres esperan su resultado. Sin esta cautela se producen tres refrescos
concurrentes, y con rotación activa dos de ellos usan un token ya anulado y
disparan la revocación de la familia: el propio mecanismo de seguridad cerraría
la sesión de un usuario legítimo.

### 8.5 · Estilos

**Tailwind CSS.** Da control total sobre el resultado, que es lo que pide un
diseño mobile-first propio, a cambio de construir los componentes base. Se
descarta Angular Material, más rápido de arrancar pero con una estética
reconocible y difícil de disimular.

Los componentes base que hay que construir (campo de formulario, botón, modal,
selector, mensaje) viven en `shared/` y se definen antes de las pantallas, no
sobre la marcha dentro de cada una.

El enfoque es mobile-first: se parte del ancho de móvil y se adapta hacia arriba
con puntos de ruptura, nunca al revés (Principio VI). Las utilidades de Tailwind
sin prefijo aplican al móvil; las variantes `sm:`, `md:` y `lg:` añaden lo que
cambia en pantallas mayores.

---

## 9. Configuración y secretos

Todo por variables de entorno, con `.env.example` en el repositorio y `.env` en
`.gitignore` desde el primer commit (Principio II).

| Variable | Uso |
|---|---|
| `DATABASE_URL` | Cadena de conexión **agrupada** (host con `-pooler`). La usa la aplicación |
| `DATABASE_URL_UNPOOLED` | Cadena **directa** (sin `-pooler`). La usa la CLI de Prisma para las migraciones |
| `JWT_SECRET` | Clave de firma |
| `JWT_ACCESS_TTL` / `JWT_REFRESH_TTL` | Duraciones |
| `CORS_ORIGIN` | Origen exacto del frontend |
| `PORT` | Opcional. Puerto de la API (`3000` si falta); entero entre 1 y 65535 (ver A.3) |
| `TRUST_PROXY` | Opcional. Valor de `trust proxy` de Express: número de saltos o `true`/`false`. Determina la IP que usa la limitación de intentos |
| `CATALOGOS_MAX_AGE` | Opcional. `max-age` en segundos de los catálogos; por defecto `3600` en producción y `0` en el resto |
| `NODE_ENV` | Entorno |
| `POSTGRES_USER` | Usuario de PostgreSQL para desarrollo local con Docker |
| `POSTGRES_PASSWORD` | Contraseña de PostgreSQL para desarrollo local con Docker |
| `POSTGRES_DB` | Base de datos de PostgreSQL para desarrollo local con Docker |
| `POSTGRES_PORT` | Puerto expuesto de PostgreSQL para desarrollo local con Docker |

**Un solo `.env`, en la raíz del monorepo.** Es donde lo busca
`docker-compose`, que necesita las credenciales de PostgreSQL. Colocarlo en
`apps/api/` obligaría a duplicarlas.

Esto tiene una consecuencia que hay que resolver explícitamente: **NestJS y la
CLI de Prisma buscan `.env` en su propio directorio**, y al ejecutarse con
`pnpm --filter api ...` ese directorio es `apps/api`, de modo que no lo
encuentran. Hay que apuntarlos a la raíz:

- **NestJS:** `main.ts` busca la raíz del monorepo (`buscarRaizMonorepo`: la
  primera carpeta ascendente con `pnpm-workspace.yaml`) y carga su `.env` con
  `dotenv`. No se usa `@nestjs/config`.
- **Prisma:** `apps/api/prisma.config.ts` hace lo mismo antes de que la CLI
  lea las variables.

Sin esto, el arranque falla por variables ausentes y la salida más fácil —crear
un segundo `.env` dentro de `apps/api/`— deja las credenciales duplicadas en dos
ficheros que se desincronizan.

**Neon exige dos cadenas de conexión.** La agrupada reparte muchas conexiones
cortas, que es lo que hace la aplicación; las migraciones, en cambio, necesitan
una conexión directa y persistente, y el agrupador las rompe. Con una sola
cadena agrupada la aplicación funciona y **las migraciones fallan con errores
difíciles de interpretar**. En `schema.prisma`:

```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DATABASE_URL_UNPOOLED")
}
```

En desarrollo local, contra el PostgreSQL de Docker, ambas apuntan al mismo
sitio: no hay agrupador.

**La aplicación no arranca si falta una variable obligatoria.** Se valida el
entorno al inicio con una función propia (`validarEntorno`, `config/env.ts`) y se
falla de forma ruidosa. Arrancar con un
valor por defecto para `JWT_SECRET` es la clase de error que nadie detecta hasta
que es tarde.

---

## 10. Estrategia de pruebas

| Nivel | Herramienta | Qué cubre |
|---|---|---|
| Unitarias, backend | Vitest | Servicios, reglas de negocio, validaciones |
| Integración, backend | Vitest + Supertest + base efímera | Rutas completas contra base real |
| Unitarias, frontend | Vitest | Servicios, guards, interceptores |
| Componentes | Vitest + Testing Library | Formularios, lista, estados vacíos |

Angular 21 sustituyó Karma por Vitest, de modo que ambos lados del monorepo
comparten ejecutor.

**Cuatro conjuntos de pruebas son obligatorios** porque verifican principios de
la constitución, no funcionalidades:

1. **Aislamiento** (Principio I, CE-004) — para cada ruta que devuelve o modifica
   datos de usuario, el usuario A no alcanza los recursos de B. Es la prueba más
   importante del proyecto.
2. **Exactitud de importes** (Principio III, CE-003) — suma de un conjunto con
   decimales conflictivos, comprobando el total al céntimo.
3. **Ciclo de tokens** — caducidad, refresco, rotación, detección de reuso,
   revocación al cerrar sesión y al cambiar contraseña.
4. **Borrado en cascada** (RF-122, RF-123) — tras la baja no queda ninguna fila
   asociada en ninguna tabla.

---

## 11. Empaquetado y despliegue

**Desarrollo local.** `docker-compose` levanta PostgreSQL. Backend y frontend se
ejecutan en modo desarrollo fuera del contenedor, con recarga en caliente.

**Imágenes.** Dos `Dockerfile` multietapa: la API compila y ejecuta sobre una
imagen Node mínima; el frontend compila y el resultado estático se sirve con
nginx. Ambas imágenes sin dependencias de desarrollo y ejecutando con usuario no
privilegiado.

Ambas construyen desde la raíz del monorepo, activan pnpm con Corepack y usan
`pnpm fetch` antes de copiar el código, de modo que la capa de dependencias se
reaprovecha mientras no cambie `pnpm-lock.yaml`. La etapa de compilación de la
API incluye además las herramientas de construcción que requiere el módulo nativo
de argon2.

**Kubernetes.** Fuera del alcance de la V1, pero las decisiones ya lo contemplan:
la sesión es sin estado en el servidor, la configuración entra por entorno y
ninguna instancia guarda nada en disco. Cualquier réplica puede atender cualquier petición sin sesiones pegajosas. La
única excepción es la limitación de intentos, que vive en memoria de cada
instancia: con varias réplicas, el límite se multiplica por su número (ver
A.2). Antes de escalar habrá que moverla a un almacén compartido.

La API expone `GET /health` para las sondas de vida y disponibilidad.

---

## 12. Verificación contra la constitución (Post-implementación Fase 7)

Evaluación exhaustiva de la base de código entregada y verificada al cierre de la Fase 7 (T101 a T109).

| Principio | Estado | Evidencia concreta en el código y pruebas |
|---|---|---|
| **I** · Aislamiento por usuario | ✅ Cumplido | Ningún endpoint del sistema acepta identificadores de usuario del cliente (cuerpo, ruta o query string). Toda operación resuelve la identidad en el servidor mediante el decorador `@Sujeto()` que extrae el `sub` del token JWT verificado (`usuarios.controller.ts`, `gastos.controller.ts`). El acceso a recursos ajenos responde `404 Not Found` con código `NO_ENCONTRADO` indistinguible de recursos inexistentes, y el filtro global traduce cualquier `403` a `404` (`common/error.filter.ts:93-96`). La suite exhaustiva `apps/api/test/aislamiento.spec.ts` (18 pruebas) verifica el aislamiento estricto en todas las rutas de usuario: `/auth/me`, `/auth/logout`, `/auth/refresh`, `GET/PATCH/DELETE /usuarios/me`, `PATCH /usuarios/me/password`, `GET/POST /gastos`, `GET /gastos/resumen` y `GET/PATCH/DELETE /gastos/:id`. |
| **II** · Secretos fuera del repositorio | ✅ Cumplido | `.env` permanece en `.gitignore` desde el inicio y jamás ha entrado en el historial de Git (`git log --all --full-history -- .env` vacío). Se proporciona `.env.example` en la raíz con valores ficticios. El arranque de la aplicación valida obligatoriamente todas las variables de entorno requeridas en `apps/api/src/config/env.ts` (`validarEntorno()`), deteniendo el proceso de forma ruidosa ante faltantes o formatos de duración inválidos, sin admitir valores por defecto inseguros ni mutar el objeto global `process.env`. |
| **III** · Exactitud en los importes | ✅ Cumplido | Base de datos almacena importes como `DECIMAL(12,2)` en `f_gasto` (`schema.prisma:85`, `migration.sql:62`, `data-model.md` D-05). Prisma devuelve `Decimal` exacto. La agregación de acumulados se realiza directamente en base de datos mediante `SUM()` en SQL exacto y se serializa con `Prisma.Decimal.toFixed(2)` (`resumen.repository.ts:84`), mientras que el redondeo determinista de importes opera en céntimos enteros con `BigInt` (`gastos.service.ts:39,70`). `DecimalInterceptor` serializa importes a cadenas con 2 decimales fijos (`toFixed(2)`). Prohibido `number` o `float` en importes en backend y contrato. En frontend, `ImportePipe` (`apps/web/src/app/shared/importe.pipe.ts`) formatea cadenas sin conversión a punto flotante. La suite `apps/api/test/importes.spec.ts` (4 pruebas) verifica que 22 importes con decimales conflictivos para IEEE-754 se calculen con exactitud al céntimo desde la base de datos hasta la respuesta HTTP. |
| **IV** · Errores sin filtración | ✅ Cumplido | Envoltura única `{ codigo, mensaje, idCorrelacion }` gestionada por `apps/api/src/common/error.filter.ts`. En login, las credenciales inválidas devuelven un mensaje y código genérico unificado (`CREDENCIALES_INVALIDAS`) que no desvela si falló el correo o la contraseña. En la baja de cuenta autenticada (`DELETE /api/usuarios/me`), donde la identidad ya está comprobada, una contraseña errónea devuelve el código específico `PASSWORD_INCORRECTA` (`usuarios.service.ts:184`, `openapi.yaml:321`), evitando dar información ambigua al usuario legítimo. Los errores 5xx y fallos de base de datos registran el error técnico con identificador de correlación (8 caracteres hexadecimales) en el logger del servidor, ocultando trazas, consultas SQL y nombres de tablas al cliente (`error.filter.spec.ts`, `health.service.ts`). |
| **V** · Contrato compartido | ✅ Cumplido | Todos los tipos de frontera entre API y Web se definen exclusivamente en `packages/shared/src/` (`@gastos/shared`), consumido directamente por backend y frontend sin redeclaración de interfaces. La sonda de estado expone una única ruta canónica `GET /api/health` estrictamente alineada con `specs/001-gastos-v1/contracts/openapi.yaml`. |
| **VI** · Mobile-first | ✅ Cumplido | Maquetación con utilidades base de Tailwind orientada a móvil (360px) y escalada progresivamente a escritorio (1280px). No existen gestos táctiles exclusivos (pulsación larga descartada); toda acción es ejecutable con ratón y dedo mediante elementos `<button>` nativos o enlaces accesibles. Todos los controles interactivos y modales respetan el área táctil mínima de 44×44px (`min-h-[44px] min-w-[44px]`, `w-11 h-11`). La suite responsive `apps/web/src/app/responsive.spec.ts` (26 pruebas) valida las restricciones estructurales y dimensiones táctiles mínimas en ambos ejes sobre el DOM. Adicionalmente, se verificó mediante medición en navegador real Chromium/Edge a 360 px y 1280 px que las 7 pantallas (`/`, `/login`, `/registro`, `/gastos`, `/gastos/nuevo`, `/gastos/:id`, `/perfil`) y los 5 elementos superpuestos (buscador, filtros, confirmación, cambio de contraseña, baja de cuenta) presentan cero desbordamiento horizontal y objetivos táctiles reales >= 44x44px sin excepciones (`tasks.md:535-550`). |
| **VII** · Migraciones versionadas | ✅ Cumplido | Toda la estructura de base de datos se despliega de forma reproducible mediante migraciones SQL versionadas en `apps/api/prisma/migrations/`. La vista plana `v_categoria_plana`, las restricciones `CHECK`, la función `f_unaccent`, el índice GIN y los disparadores de auditoría están gestionados como migraciones versionadas reproducibles desde una base vacía. Validado en `apps/api/test/esquema.spec.ts` (9 pruebas). |
| **VIII** · La especificación precede al código | ✅ Cumplido | Las 109 tareas de `tasks.md` referencian los requisitos correspondientes de `spec.md` (RF-001 a RF-135, RN-001 a RN-013, CE-001 a CE-008 y Principios I a IX). No se ha implementado código huérfano ni alcance no pactado; las correcciones de revisión retiraron rutas fuera de contrato y mutaciones no especificadas. |
| **IX** · Alcance fuera de versión registrado | ✅ Cumplido | Todas las funcionalidades aplazadas están formalmente inventariadas con su motivo y versión prevista en el apartado 9 de `spec.md` y en el apartado 13 de este documento. |

**Sin excepciones. La implementación satisface plenamente los nueve principios constitucionales.**

---

## 13. Deuda técnica conocida

Registrada aquí para que ninguna decisión aplazada parezca un olvido.

| Deuda | Origen | Cuándo revisarla |
|---|---|---|
| Angular 21 fuera de soporte activo | Decisión consciente por disponibilidad de material | Antes de abrir la V2 |
| Paginación por desplazamiento | Depende de RF-066 | Al añadir cualquier escritura que no fuerce recarga |
| Iconos de categoría sin elegir | Decisión de diseño pendiente | No bloqueante: hay icono por defecto y es una constante del frontend (D-17) |
| Sin recuperación de contraseña | Excluida de la V1 | V2, con proveedor de correo |
| Moneda única por persona | Excluida de la V1 | V2, con conversión de divisa |
| Sin instalación como aplicación | Excluida de la V1 | V2 |
| URL de la API fijada en el frontend | `API_BASE_URL` en `auth.service.ts` devuelve `'http://localhost:3000/api'` sin inyección dinámica de entorno en la compilación estática de Nginx (H-12) | Antes de desplegar fuera del entorno local / V2 |
| Sonda de salud y fallo ruidoso al arranque | La conexión a base de datos se establece en `PrismaService.onModuleInit` con fallo ruidoso inmediato si es inalcanzable al arrancar (Principio II); el estado `bbdd: "error"` en `/api/health` solo se manifiesta ante caídas de conexión en caliente tras un arranque exitoso (N-02) | Arquitectura y orquestación en V2 |
| Poda de utillaje de desarrollo en imagen final | `pnpm deploy --prod` arrastra dependencias de pares opcionales (`prisma` CLI, `typescript`, `@prisma/engines`); se eliminan explícitamente en el `Dockerfile` de la API para mantener el contenedor en 185 MB limpios sin herramientas de compilación (N-01) | Mantener poda o migrar a empaquetado aislado en V2 |

---

## 14. Qué no está en este documento

| Contenido | Dónde vive |
|---|---|
| Justificación de cada decisión y alternativas descartadas | `research.md` |
| Esquema completo, tipos, claves, índices, vista y cascada | `data-model.md` |
| Contrato detallado de cada ruta | `contracts/openapi.yaml` |
| Descomposición en tareas con dependencias | `tasks.md` |
| Ciclo completo de los tokens con todos sus caminos | `diagrams/Diagrama de flujo tokens.md` |


---

## Anexo A · Cambios de diseño posteriores a la V1

Cambios introducidos al corregir los hallazgos de
`bugs_v1/errores_&_mejorasV1.md`.
Prevalecen sobre el texto anterior de este documento donde lo contradigan.

### A.1 Sesión (bloque 1)

- **Cierre de sesión sin token de acceso (EM-026).** `POST /auth/logout` no usa
  `SesionGuard`. Actúa con la cookie `refresh_token`: revoca si existe, borra
  las cookies siempre y responde `204`. Motivo: el acceso caduca a los 15
  minutos y el cierre debe revocar igualmente (RF-026). Es seguro porque solo
  afecta al token del propio navegador y `SameSite=Lax` impide forzarlo desde
  otro sitio.
- **Rotación sin carreras (EM-027).** El servidor marca el token como usado con
  `UPDATE … WHERE usado_en IS NULL AND revocado_en IS NULL` dentro de la
  transacción. Si no lo consigue, se trata como reuso. El frontend coordina el
  refresco entre pestañas con la Web Locks API (`navigator.locks`, bloqueo
  `gastos-refresco-sesion`), con el comportamiento anterior como alternativa
  si el navegador no la ofrece. No hay margen de gracia: la detección de reuso
  de D-10 no se debilita.
  El refresco que se ejecuta dentro del bloqueo tiene un límite de 10 segundos;
  agotarlo equivale a un refresco fallido y libera el bloqueo para las demás
  pestañas (revisión EM bloque 1).
- **Refresco fallido (EM-038).** Todo `401` de `/auth/refresh` borra las dos
  cookies, como indica el diagrama de tokens.
- **TTL del token de acceso (EM-030).** `TokenService` firma con el TTL
  convertido a segundos por `parsearDuracionMs`, la misma función que fija el
  `Max-Age` de la cookie. Un valor sin unidad son segundos en los dos sitios.
- **Caché de respuestas (EM-025).** Un middleware de Express
  (`common/sin-cache.middleware.ts`, registrado en `main.ts`) fija
  `Cache-Control: private, no-store` en todas las respuestas. Los catálogos la
  sobrescriben con su política pública (§4.4). Amplía §4.4, que solo
  mencionaba `/gastos` y `/usuarios`, a `/auth/*` y `/health`.

### A.2 Credenciales (bloque 2)

- **Login de tiempo constante (EM-028).** Si el correo no existe, se verifica la
  contraseña contra un hash ficticio, calculado una vez con los mismos parámetros
  de argon2id. **Riesgo aceptado:** `POST /auth/register` revela por diseño si un
  correo está registrado (`409`, RF-012), y además no tiene límite de intentos.
  Se revisará en V2 junto con la verificación de correo.
- **Limitación de intentos (EM-029).** Sustituye a §6.2, que hablaba de
  `@nestjs/throttler`. La implementación es propia (`auth/throttle.ts`):
  - **Login:** 5 fallos por minuto e IP; un acierto no reinicia el contador.
  - **Perfil:** 5 fallos de contraseña por minuto y cuenta (clave
    `usuario:<sub>`) en el cambio de contraseña y en la baja.
  - El estado vive **en memoria del proceso**: con varias réplicas el límite se
    multiplica por el número de instancias. Válido para la V1, de una sola
    instancia. Para escalar (§11), mover el estado a un almacén compartido.
- **Contraseñas (EM-036).** RN-001 acepta cualquier letra Unicode. El límite de
  64 caracteres se aplica en toda entrada de contraseña, por coherencia con
  RN-001. **Corrige §6.1:** argon2id no se encarece con entradas largas
  (medido: 90 000 caracteres ≈ 48 ms frente a 43 ms con 9), así que el límite
  no protege contra saturación; el tamaño máximo lo acota el límite de 100 KB
  del cuerpo de Express.
- **Deuda:** el validador de RN-001 del frontend está duplicado en
  `registro.component.ts` y `cambio-password-modal.component.ts`.
- **Cambio de contraseña atómico (EM-037).** El nuevo hash se calcula fuera de
  la transacción; la actualización y la revocación de sesiones van dentro de la
  misma `prisma.$transaction`.

### A.3 API de gastos, errores y salud (bloque 3)

- **Sondas (EM-039).** Sustituye la frase de §11 *"La API expone `GET /health`
  para las sondas de vida y disponibilidad"*:
  - `GET /api/health` es la sonda de **vida**: responde `200 {"estado":"ok"}`
    sin consultar la base.
  - `GET /api/health/ready` es la de **disponibilidad**: `SELECT 1`, y `503` con
    la envoltura de error si la base no responde.

  En un orquestador, la de vida decide los reinicios y la de disponibilidad el
  tráfico. Nunca usar `/health/ready` como sonda de vida: una caída de la base,
  o la reanudación de Neon tras suspenderse, reiniciaría todas las réplicas en
  bucle. La fila de deuda de §13 sobre `bbdd: "error"` queda superada.
- **Apagado ordenado (EM-015).** `main.ts` activa `enableShutdownHooks()`. En la
  imagen, `node` es el PID 1 y sin manejador ignoraría `SIGTERM`; con él, Nest
  cierra Prisma y termina al recibir la señal.
- **Entorno (EM-007).** `PORT` es opcional; si está presente, debe ser un entero
  entre 1 y 65535. Completa la tabla de §9, que no lo listaba (ver también
  EM-004).
- **Filtro de errores (EM-011, EM-012, EM-014).**
  - Un `403` sale como `404` con el código y el mensaje de recurso inexistente.
  - Los `4xx` se registran como `warn` sin traza y los `5xx` como `error` con
    traza.
  - Los errores del parser JSON y de URI se traducen a castellano en
    `traducirMensajeValidacion`, reconociéndolos por su texto, porque Nest no
    conserva la causa.
- **Validación de fechas e importes (EM-010, EM-034).** `fechaGasto` usa
  `@IsFechaValida` en alta y edición, como ya hacían las consultas. El importe
  redondeado no puede superar `9999999999.99` (`NUMERIC(12,2)`). Un
  identificador de gasto fuera del rango seguro responde `404` con el mismo
  mensaje que uno inexistente (`MENSAJE_RECURSO_INEXISTENTE`).

### A.4 Frontend: estado y fechas (bloque 4)

- **Consultas obsoletas (EM-031).** `GastosStore` numera las consultas de lista
  y de resumen con un contador de generación. Una respuesta cuya generación ya
  no es la vigente se descarta sin tocar el estado, y solo la petición vigente
  apaga el indicador de carga. "Ver más" no abre generación nueva: se descarta
  si los filtros cambiaron mientras estaba en vuelo.
- **Cierre de sesión (EM-032).** `GastosStore` observa
  `AuthService.usuarioActual` con un `effect`. Al pasar a `null`, lo que ocurre
  en toda salida de sesión a través de `limpiarSesion()`, se reinicia por
  completo e invalida las peticiones en vuelo. Se hace así para no crear una
  dependencia de `core/` hacia `features/`.
- **Mensajes del formulario (EM-035).** Completa §8.4. El formulario de gasto
  muestra el `mensaje` de `ErrorRespuesta` en los `4xx`, salvo `401`, que es del
  interceptor, y el genérico en el resto. La traducción de error a mensaje sigue
  repartida entre componentes; está pendiente de decidir en EM-003.
- **Día actual (EM-033).** Sustituye la zona fija `Europe/Madrid`:
  - En la web, "hoy" es la fecha local del dispositivo, con una única definición
    en `shared/fechas.ts`, usada por el formulario y por los indicadores.
  - La API no conoce la zona de la persona: rechaza solo las fechas posteriores a
    "hoy" en `Pacific/Kiritimati` (UTC+14), es decir, futuras en cualquier lugar.
  - **Margen aceptado:** por llamada directa a la API, alguien en España puede
    registrar durante unas 12-13 horas al día un gasto con la fecha de mañana.
    Por la interfaz es imposible y solo afecta a sus propios datos.
  - D-06 no cambia: `fecha_gasto` sigue siendo `DATE` sin zona.

### A.5 Base de datos y pruebas (bloque 5)

- **Claves foráneas hacia catálogos (EM-020).** Las seis claves hacia
  catálogos (`cod_padre`, `cod_sexo`, `cod_pais`, las dos `cod_moneda` y
  `cod_categoria`) son `ON DELETE NO ACTION ON UPDATE NO ACTION`. Renumerar un
  código en uso falla en el motor, de modo que la regla de códigos permanentes
  no depende solo de la disciplina. Migración `fk_catalogos_no_action`.
- **Pruebas de las normas de la base (EM-023).** `esquema.spec.ts` ya no solo
  comprueba que las restricciones existen: las ejecuta contra la base efímera
  que crea desde las migraciones, incluida la consulta real de búsqueda de
  `ListaRepository` con `f_unaccent`.
- **Validación del entorno (EM-005, EM-040).** `test/env.spec.ts` cubre
  `validarEntorno` y `parsearDuracionMs`. Las duraciones de los TTL deben ser
  mayores que cero; una duración de cero hace fallar el arranque.
- **Catálogo de sexo (EM-017).** `CODIGOS_SEXO` y `OPCIONES_SEXO` de
  `@gastos/shared` son la fuente para los DTO y la web. La tabla `d_sexo` y la
  siembra se mantienen por separado, para no hacer depender la siembra de la
  construcción del paquete compartido; una prueba vigila que coincidan.
- **Deuda: limpieza de `refresh_token` (EM-022).** Registrada también en
  `specs/003-gastos-V3/pendientes-futuras-versiones.md`.

  | Deuda | Origen | Cuándo revisarla |
  |---|---|---|
  | Limpieza periódica de tokens de refresco caducados | `data-model.md` §5.4 la prevé (vencidos hace más de 30 días); no existe en la V1. La tabla crece con cada inicio de sesión y refresco, sin efecto en el rendimiento gracias al índice único del hash | Antes de abrir el sistema a usuarios no conocidos / V2. Con varias réplicas, coordinar la ejecución |


### A.6 Herramientas y erratas (bloque 6)

- **Comprobación de tipos (EM-016, EM-046).** Cada paquete tiene su script
  `typecheck`. La web comprueba sus dos configuraciones (`tsconfig.app.json` y
  `tsconfig.spec.json`), porque `tsconfig.json` es de tipo solución y `tsc`
  sin `-p` no compilaba nada. La raíz construye antes `@gastos/shared`. Las
  plantillas las comprueban `ng build` y `ng test`.
- **Paquete compartido (EM-018).** Las apps consumen `@gastos/shared` compilado
  (`dist/`). `prestart`, `prestart:dev` y `pretest` lo construyen. No hay modo
  *watch*: tras cambiar `shared`, se reinician las apps.
- **Mensajes de error (EM-003).** Completa §8.4: no hay interceptor de errores.
  `mensajeDeError()` (`shared/errores.ts`) es la regla unificada para las
  pantallas autenticadas: formulario, lista y perfil la muestran mediante
  `NotificacionService`, mientras que los modales la muestran en el propio
  modal. Login y registro tienen traducción propia porque `401` y `409` son
  respuestas esperadas con texto específico (RF-130).
- **Erratas corregidas en el cuerpo:**
  - §2: carpeta `catalogos/`, `catalogo.ts` y alcance de `seed.ts` (EM-002,
    EM-008);
  - §5: cinco elementos no expresables (EM-021);
  - §8.1 y §8.4: nombres reales y excepción de `PASSWORD_INCORRECTA` (EM-003,
    EM-009);
  - §9: mecanismo de carga del `.env` y variables opcionales (EM-004);
  - §11: la limitación de intentos es estado por instancia (EM-045);
  - §12: el identificador de correlación son 8 caracteres hexadecimales
    (EM-013);
  - §14: ruta real del diagrama de tokens (EM-042).
- **Deuda (EM-006, descartado).** Cuatro ficheros (`auth/cookies.ts`,
  `auth/refresh.service.ts`, `auth/token.service.ts` y `catalogos/cache.ts`)
  leen `process.env` en lugar de recibir la configuración validada por
  `validarEntorno()`. No se corrige en V1: no hay requisito que lo pida, la
  validación ocurre antes de instanciar los servicios y la refactorización
  tocaría la parte más sensible (sesión y cookies). Revisar si se introduce
  configuración por entorno más compleja.
