# Plan técnico — App de Control de Gastos, V2

**Feature:** `002-gastos-v2`
**Versión:** 2.0.1
**Fecha:** 2026-11-01
**Estado:** revisado por la responsable del proyecto, listo para implementación
**Documentos de referencia:** `spec.md` v2.0.0, `research.md` v2.0.1,
`data-model.md` v2.0.3, `contracts/openapi.yaml` v2.0.1 y `plan.md` v1.11.0 de
la V1

> **Cambios en 2.0.1** — §4.4: el bloqueo por persona es `FOR NO KEY UPDATE`, no
> `FOR UPDATE` (`research.md` D-26, punto de control de T154).
>
> **Cambios en 2.0.0** — Documento completo y autónomo para la V2. Sustituye al
> `plan.md` de la V1, que queda como histórico. Integra en el cuerpo los cambios
> del Anexo A de la V1, que ya no existe como anexo, y añade lo que trae la V2:
> movimientos con tipo, identificador público, paginación por cursor, resumen
> con balance, duplicado, categorías propias, iconos en base de datos y retirada
> del sexo.

---

> **Nota sobre este documento.** `spec.md` describe **qué** hace el sistema. Este
> documento describe **cómo** se construye. Toda decisión aquí recogida es
> reemplazable sin tocar la especificación.
>
> Las justificaciones y las alternativas descartadas están en `research.md`. El
> esquema completo, en `data-model.md`. El detalle de cada ruta, en
> `contracts/openapi.yaml`. Aquí se recogen las decisiones tomadas y sus
> consecuencias estructurales.

---

## 1. Contexto técnico

| Ámbito | Elección | Versión |
|---|---|---|
| Lenguaje | TypeScript | 5.x |
| Entorno de ejecución | Node.js | 22 LTS |
| Backend | NestJS | 11 |
| Frontend | Angular | 21, standalone y zoneless |
| Base de datos | PostgreSQL en Neon (local: Docker) | 17 |
| Acceso a datos | Prisma | 6.x |
| Gestión del repositorio | pnpm workspaces | 10.x |
| Pruebas | Vitest (ambos lados) + Supertest | — |
| Empaquetado | Docker, multietapa | — |

**Sin dependencias nuevas.** La V2 no añade ninguna biblioteca. Los iconos
siguen siendo SVG copiados a una constante (D-23), la paginación por cursor y la
carga continua se hacen con el código del proyecto y las API del navegador, y
los desplegables y calendarios siguen siendo nativos (BU-001 queda fuera,
`specs/003-gastos-V3/pendientes-futuras-versiones.md` §5).

**Angular 21 se mantiene durante la V2** (D-11, revisión V2). Soporte de
seguridad hasta junio de 2027. Se reevalúa antes de publicar o al acercarse esa
fecha.

---

## 2. Estructura del repositorio

Monorepo con `pnpm workspaces`: un repositorio, tres paquetes. En negrita, lo
que cambia en la V2.

```
gastos/
├── apps/
│   ├── api/                        NestJS
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   ├── migrations/          V1 (1-12) + V2 (13-21), data-model.md §11
│   │   │   └── seed.ts              Países y monedas (ya no sexo)
│   │   ├── src/
│   │   │   ├── auth/
│   │   │   ├── usuarios/
│   │   │   ├── movimientos/         **Antes gastos/**. Lista, resumen, CRUD y duplicado
│   │   │   ├── categorias/          **Nuevo.** Categorías propias
│   │   │   ├── catalogos/           Categorías del sistema, países, monedas e **iconos**
│   │   │   ├── health/
│   │   │   ├── prisma/
│   │   │   ├── config/
│   │   │   ├── common/              Filtros, interceptores, decoradores, middleware
│   │   │   └── main.ts
│   │   └── test/
│   └── web/                        Angular
│       └── src/app/
│           ├── core/
│           ├── shared/
│           └── features/
│               ├── landing/, auth/, perfil/
│               ├── movimientos/     **Antes gastos/**
│               └── categorias/      **Nuevo.** «Mis categorías»
├── packages/
│   └── shared/                     Tipos y constantes comunes
│       └── src/
│           ├── movimiento.ts        **Antes gasto.ts**
│           ├── categoria.ts         **Nuevo.** Categorías propias y sus peticiones
│           ├── icono.ts             **Nuevo.** Códigos de icono
│           ├── usuario.ts           **Sin sexo**
│           ├── catalogo.ts
│           └── api.ts               Envolturas de respuesta y error
├── docker-compose.yml
├── .env.example
├── pnpm-workspace.yaml
├── pnpm-lock.yaml
└── package.json
```

**El paquete compartido es la frontera del sistema** (Principio V). Todo tipo que
cruce entre `api` y `web` vive ahí. No depende de Prisma, Angular ni NestJS:
solo tipos y constantes.

**Renombrar no es reescribir.** `gastos/` pasa a `movimientos/` con
`git mv`, para conservar el historial de cada fichero, y después se cambian los
nombres de dominio dentro (DP-02, D-18).

---

## 3. Arquitectura general

Sin cambios respecto a la V1.

```mermaid
flowchart TB

  subgraph WEB["apps/web · Angular 21"]
    direction TB
    NAV["Navegador"]
    NAV --> INT["Interceptores: credenciales y refresco"]
    INT --> GUARDS["Guards de ruta"]
  end

  subgraph SHARED["packages/shared"]
    TYPES["Tipos y constantes comunes"]
  end

  subgraph API["apps/api · NestJS 11"]
    direction TB
    GUARD["Guard de sesion: verifica y expone sub"]
    CTRL["Controlador: valida el DTO entrante"]
    SVC["Servicio: reglas de negocio y transacciones"]
    REPO["Repositorio: Prisma y SQL parametrizado"]
    GUARD --> CTRL --> SVC --> REPO
  end

  DB[("PostgreSQL")]

  WEB --"HTTPS con cookies HttpOnly"--> GUARD
  REPO --> DB
  TYPES -.-> WEB
  TYPES -.-> API
```

- **Controlador:** traduce HTTP. Valida el DTO, extrae el `sub`, delega y
  devuelve. Sin lógica de negocio.
- **Servicio:** reglas de negocio, orquestación y transacciones. No conoce HTTP.
- **Repositorio:** única capa que habla con la base de datos, y único sitio
  donde se convierte entre `snake_case` y `camelCase`.

---

## 4. Módulos del backend

### 4.1 · `auth`

| Ruta | Cometido | Requisitos |
|---|---|---|
| `POST /auth/register` | Alta de cuenta y emisión de sesión | RF-010, RF-012 a RF-017 |
| `POST /auth/login` | Autenticación | RF-020 a RF-023 |
| `POST /auth/refresh` | Renovación del par de tokens | RF-024, RF-025 |
| `POST /auth/logout` | Cierre de sesión con revocación | RF-026 |
| `GET /auth/me` | Estado de sesión y datos básicos | RF-004 |

**Cambio en la V2:** el DTO de alta pierde `codSexo` (DP-51). Con
`forbidNonWhitelisted`, si llega se rechaza con `400`.

El resto no cambia; el detalle de sesión está en el apartado 6.

### 4.2 · `usuarios`

| Ruta | Cometido | Requisitos |
|---|---|---|
| `GET /usuarios/me` | Datos del perfil | RF-100, RF-101 |
| `PATCH /usuarios/me` | Edición de nombre, apellidos y país | RF-104 a RF-106 |
| `PATCH /usuarios/me/password` | Cambio de contraseña | RF-110 a RF-114 |
| `DELETE /usuarios/me` | Baja definitiva | RF-120 a RF-125 |

- Ninguna ruta acepta un identificador de usuario: `me` es siempre el sujeto del
  token (Principio I).
- `PATCH /usuarios/me` rechaza `email`, `codMoneda` y, desde la V2, `codSexo`.
- La baja borra también las categorías propias, por cascada (data-model §8).
- El cambio de contraseña actualiza el hash y revoca las sesiones en la misma
  transacción; el hash se calcula antes, fuera de ella.

### 4.3 · `movimientos` — antes `gastos`

| Ruta | Cometido | Requisitos |
|---|---|---|
| `GET /movimientos` | Lista paginada por cursor, con búsqueda y filtros | RF-050 a RF-067, RF-172 |
| `GET /movimientos/resumen` | Ingresos, gastos y balance de un periodo | RF-030 a RF-033, RF-036, RF-038 |
| `GET /movimientos/{codPublico}` | Detalle | RF-090, RF-097, RF-136 |
| `POST /movimientos` | Alta | RF-070 a RF-081 |
| `PATCH /movimientos/{codPublico}` | Edición, con cambio de tipo | RF-091 a RF-093, RF-098, RF-099 |
| `DELETE /movimientos/{codPublico}` | Baja | RF-094 a RF-096 |
| `POST /movimientos/{codPublico}/duplicado` | Copia con la fecha del dispositivo | RF-140 a RF-144 |

**Identificación** (D-21). Las rutas buscan por `cod_publico` **y** `id_user` en
la misma consulta. Si no hay fila, `404` sin distinguir entre inexistente y
ajeno (RF-097). Un `codPublico` que no es un UUID válido responde también `404`
con el mismo mensaje, no `400`: un formato distinto no debe dar más pistas que
un identificador desconocido. `id_movimiento` nunca se serializa; una prueba lo
comprueba (apartado 10).

**Validación de la categoría** en alta, edición y duplicado, en este orden:

1. Se busca entre las del sistema y las propias de la persona. Si no está, o es
   de otro tipo: `400 CATEGORIA_NO_VALIDA` (RF-176).
2. Si está desactivada: `409 CATEGORIA_DESACTIVADA` (RF-071, RF-143). En la
   edición solo se comprueba si la categoría cambia (RF-099).

La clave compuesta de la base de datos es la red de seguridad de la regla de
tipo (D-19).

**Resumen** (D-24). Una consulta SQL con `SUM(...) FILTER (WHERE
tipo_movimiento = …)` y el balance restado en SQL. Con `agrupar=total` devuelve
siempre un periodo, con ceros si no hay datos. El panel hace dos llamadas: mes en
curso y año en curso.

**Duplicado** (D-25). El servicio lee el original por `codPublico` e `id_user`,
comprueba que su categoría siga activa e inserta una fila nueva con la fecha
recibida. La fecha se valida con la misma regla que el alta (apartado 7.4).

### 4.4 · `categorias` — nuevo

| Ruta | Cometido | Requisitos |
|---|---|---|
| `GET /categorias/propias` | Categorías propias, activas y desactivadas | RF-150 a RF-152, RF-172, RF-175 |
| `POST /categorias/propias` | Alta de una rama | RF-155 a RF-159 |
| `PATCH /categorias/propias/{codCategoria}` | Renombrar, mover o reactivar | RF-160, RF-161, RF-173 |
| `DELETE /categorias/propias/{codCategoria}` | Borrar o desactivar, con recategorización opcional | RF-165 a RF-170 |

**Toda operación de escritura** (D-26):

1. Abre una transacción.
2. Bloquea la fila de la persona: `SELECT 1 FROM f_usuario WHERE id_user = $1
   FOR NO KEY UPDATE`. Las operaciones de categorías de una misma persona quedan en
   fila; las de personas distintas no se estorban.
3. Comprueba las reglas leyendo con la transacción ya bloqueada: límite de 100
   por tipo (RN-017), nombres frente a las hermanas del sistema (RN-016),
   niveles (RN-004, RN-019) y madre activa.
4. Escribe y confirma.

**Alta de rama.** El cuerpo trae el árbol (raíz y `subcategorias` anidadas). Se
valida entero antes de escribir. Si un nodo falla, el mensaje lo nombra:
«Ya existe una categoría «Perfumería» en ese mismo lugar». Se inserta de la raíz
a las hojas, porque el disparador de jerarquía comprueba la madre de cada fila.

**Mover.** Se valida la profundidad final de la rama, que la nueva madre no
pertenezca a la propia rama, que sea del mismo tipo y que esté activa. Se
actualiza de arriba abajo: `cod_padre`, `nivel` y `cod_icono` de la raíz, y
después el `nivel` de hijas y nietas. Los movimientos no se tocan: siguen
apuntando a las mismas categorías, que ahora cuelgan de otra rama (RF-161).

**Eliminar.** El servicio cuenta los movimientos de la rama dentro de la
transacción y decide (contrato, `DELETE`):

- Sin movimientos: borra la rama, de las nietas a la raíz.
- Con movimientos y `recategorizarEn`: `UPDATE f_movimiento SET cod_categoria`
  para toda la rama y después borra la rama.
- Con movimientos y sin destino: `UPDATE d_categoria SET activo = false` en toda
  la rama.

**Reactivar.** Comprueba que la madre esté activa y que ningún nombre de la rama
choque con una hermana activa (`409 NOMBRE_REPETIDO`). Reactiva toda la rama.

**Rama.** Con tres niveles como máximo, la rama de una categoría se obtiene con
dos autouniones sobre `cod_padre`, sin recursión.

**`tieneMovimientosEnRama`** se calcula en la consulta de `GET
/categorias/propias` con un `EXISTS` contra `f_movimiento` unido a la vista
plana.

### 4.5 · `catalogos`

| Ruta | Cometido | Requisitos |
|---|---|---|
| `GET /categorias` | Categorías del sistema, de gastos e ingresos | RF-063, RF-071, RF-072 |
| `GET /iconos` | Lista cerrada de iconos | RF-155, RF-161 |
| `GET /paises` | Catálogo de países | RF-017 |
| `GET /monedas` | Catálogo de monedas | RF-017 |

Catálogos iguales para todo el mundo y sin sesión. `GET /categorias` filtra
`id_user IS NULL`: las propias no salen nunca por aquí.

**Caché.** Todas las respuestas llevan `Cache-Control: private, no-store` por
un middleware global (EM-025). Los catálogos lo sustituyen por:

```
Cache-Control: public, max-age=3600, stale-while-revalidate=86400
ETag: "<hash del contenido>"
```

El `ETag` se calcula sobre el JSON servido y cambia solo cuando cambia el
catálogo. En desarrollo, `max-age=0` (`CATALOGOS_MAX_AGE`).

El frontend los pide una vez al arrancar y los mantiene en signals.

---

## 5. Persistencia

**Prisma para el CRUD, SQL parametrizado para las lecturas complejas** (D-04):

| Operación | Vía |
|---|---|
| Alta, detalle, edición, baja y duplicado de movimientos | Cliente de Prisma |
| Todo lo de usuarios | Cliente de Prisma |
| Lista de movimientos (cursor, filtros, búsqueda) | SQL parametrizado |
| Resumen | SQL parametrizado |
| Lectura de categorías propias con `tieneMovimientosEnRama` | SQL parametrizado |
| Escrituras de categorías propias | Cliente de Prisma, dentro de `$transaction`, más el bloqueo por SQL |

**Parametrizado significa parametrizado.** `$queryRaw` con plantilla etiquetada,
nunca `$queryRawUnsafe` con cadenas concatenadas, ni siquiera para números.

**Migraciones incrementales** (D-27). Las 12 de la V1 no se tocan. La V2 añade
las 13 a 21 de `data-model.md` §11.2, escritas para una base sin movimientos.
Las que Prisma no sabe expresar (`CHECK`, índices parciales y funcionales,
secuencia, vista, disparadores, siembra) se crean con `--create-only` y SQL a
mano.

**La base de datos no se modifica nunca por fuera de una migración.**

**Reset puntual.** Para aplicar las migraciones de la V2 en local hay que
ejecutar una vez `prisma migrate reset`, **con confirmación expresa de la
responsable en ese momento** (`AGENTS.md`). Borra también los usuarios de
prueba, que hay que volver a crear.

**Siembra.**

- `seed.ts`: países y monedas, idempotente. Pierde `d_sexo`.
- Migraciones: `d_icono` (15) y el catálogo de categorías (19), generado desde
  `categorias_gastos.json` v2.0 y `categorias_ingresos.json` v1.0. Termina con la
  migración 20, que verifica volúmenes, esquema de códigos e iconos.

**Entornos.** En la V2 solo se trabaja en local, con el PostgreSQL de Docker.
La rama de desarrollo de Neon sigue con el esquema de la V1 hasta su reset, en la
V3.

---

## 6. Autenticación y sesión

Sin cambios funcionales respecto a la V1. Se recoge aquí el estado final, con
las correcciones de la V1 integradas. El ciclo completo está en
`specs/001-gastos-V1/diagrams/Diagrama de flujo tokens.md`, que sigue vigente.

### 6.1 · Parámetros

| Elemento | Decisión |
|---|---|
| Algoritmo de firma | HS256, clave en variable de entorno |
| Token de acceso | 15 minutos, no se almacena |
| Contenido del token | `sub`, `iat`, `exp`. Nada más |
| Token de refresco | 7 días, almacenado **hasheado** |
| Rotación | En cada uso, con detección de reuso |
| Transporte | Cookies `HttpOnly`, `Secure`, `SameSite=Lax` |
| Hasheado de contraseña | argon2id (19 MB, 2 iteraciones, 1 hilo) |

- **El frontend nunca toca los tokens.** El único ajuste en Angular es
  `withCredentials: true`.
- **Rotación sin carreras.** El servidor marca el token como usado con
  `UPDATE … WHERE usado_en IS NULL AND revocado_en IS NULL` dentro de la
  transacción; si no lo consigue, es reuso y se revoca la familia. El frontend
  coordina el refresco entre pestañas con Web Locks (`gastos-refresco-sesion`),
  con un límite de 10 segundos.
- **Todo `401` de `/auth/refresh` borra las dos cookies.**
- **Cierre de sesión sin token de acceso.** `POST /auth/logout` actúa con la
  cookie de refresco: revoca si existe, borra siempre y responde `204`.
- **TTL coherente.** El JWT y la cookie usan la misma conversión
  (`parsearDuracionMs`); un valor sin unidad son segundos en los dos.
- **Login de tiempo constante.** Si el correo no existe, se verifica contra un
  hash ficticio con los mismos parámetros.

### 6.2 · Limitación de intentos

Implementación propia (`auth/throttle.ts`), en memoria del proceso:

- **Login:** 5 fallos por minuto e IP; un acierto no reinicia el contador.
- **Perfil:** 5 fallos de contraseña por minuto y cuenta, en el cambio de
  contraseña y en la baja.

Con varias réplicas, el límite se multiplicaría por su número (deuda, §13).

### 6.3 · CORS

Origen exacto por variable de entorno y credenciales habilitadas. El comodín no
es válido con cookies.

---

## 7. Contrato de API

### 7.1 · Convenciones

- **Importes como cadena.** Un interceptor global serializa los `Decimal` a
  cadena con dos decimales. Los totales y el balance llegan ya calculados: el
  frontend nunca suma ni resta (Principio III, D-24).
- **Fechas en ISO 8601.** `fechaMovimiento` como `"2026-09-24"`; las marcas de
  auditoría con instante y zona.
- **Nombres de dominio en castellano**, `snake_case` en la base de datos y
  `camelCase` en JSON y TypeScript. La conversión vive solo en el repositorio
  (`CONVENTIONS.md`).

### 7.2 · Paginación por cursor

```
GET /movimientos?limite=20&tipo=ingreso&busqueda=nomina
GET /movimientos?limite=20&tipo=ingreso&busqueda=nomina&cursor=eyJmIjoiMjAyNi0x…
```

```json
{
  "datos": [ ... ],
  "siguienteCursor": "eyJmIjoiMjAyNi0xMC0yNCIsImMiOiIyMDI2LTEw…"
}
```

**El cursor** (D-20) es el último movimiento del bloque en los tres criterios
de orden: `{"f": fechaMovimiento, "c": createdAt, "p": codPublico}`, en JSON y
codificado en base64url. `createdAt` viaja con precisión de microsegundos, la de
`TIMESTAMPTZ`: con milisegundos, dos movimientos registrados en el mismo
milisegundo podrían repetirse u omitirse.

**Se piden 21 para devolver 20.** Si llegan 21, hay más: se devuelven 20 y el
cursor se construye con el vigésimo. Si llegan 20 o menos, `siguienteCursor` es
`null`. Así no hace falta una consulta de recuento.

**Validación del cursor.** Se decodifica, se comprueba que tiene las tres claves
con formato de fecha, instante y UUID, y si algo falla, `400 VALIDACION`. El
cursor no se firma: solo contiene datos de su titular y la consulta filtra por
`id_user` igualmente.

**Orden determinista** (RF-050):

```sql
ORDER BY m.fecha_movimiento DESC, m.created_at DESC, m.cod_publico DESC
```

### 7.3 · Filtros y búsqueda

```sql
FROM f_movimiento m
JOIN v_categoria_plana v ON v.cod_categoria = m.cod_categoria
WHERE m.id_user = $1
  AND (v.id_user IS NULL OR v.id_user = $1)
  AND ($2::text IS NULL OR m.tipo_movimiento = $2)
  AND ($3::int  IS NULL OR v.cod_categoria_n1 = $3)
  AND ($4::int  IS NULL OR v.cod_categoria_n2 = $4)
  AND ($5::int  IS NULL OR v.cod_categoria_n3 = $5)
  AND ($6::date IS NULL OR m.fecha_movimiento >= $6)
  AND ($7::date IS NULL OR m.fecha_movimiento <= $7)
  AND ($8::date IS NULL OR (m.fecha_movimiento, m.created_at, m.cod_publico) < ($8, $9, $10))
  AND ($11::text IS NULL OR f_unaccent(lower(m.dsc_movimiento)) LIKE $11
                         OR f_unaccent(lower(v.dsc_categoria_n1)) LIKE $11
                         OR f_unaccent(lower(v.dsc_categoria_n2)) LIKE $11
                         OR f_unaccent(lower(v.dsc_categoria_n3)) LIKE $11)
ORDER BY m.fecha_movimiento DESC, m.created_at DESC, m.cod_publico DESC
LIMIT $12
```

- **Se filtra por las columnas de nivel de la vista**, nunca por
  `m.cod_categoria` (RF-062, RN-013). Una rama mixta, con niveles del sistema y
  propios, funciona igual.
- **`v.id_user IS NULL OR v.id_user = $1`** es redundante con
  `m.id_user = $1`, porque un movimiento solo puede tener categorías del sistema
  o de su dueña. Se mantiene a propósito: es la regla de la vista (data-model §6)
  y cuesta nada.
- **Una categoría ajena en el filtro** no devuelve nada: no hay ningún
  movimiento de la persona en ella.
- **La búsqueda** recibe el texto ya normalizado (`%` + `f_unaccent(lower(...))`
  + `%`) como parámetro y cubre descripción y nombres de categoría, activas o
  desactivadas (RF-054, RF-065). Los caracteres `%` y `_` del texto se escapan.

### 7.4 · Fechas futuras

La API no conoce la zona de la persona. Rechaza una fecha de movimiento solo si
es posterior a «hoy» en `Pacific/Kiritimati` (UTC+14): futura en cualquier lugar
del mundo (RF-077). Vale para alta, edición y duplicado. Por la interfaz es
imposible elegir una fecha futura del dispositivo.

### 7.5 · Errores

Envoltura única: `{ codigo, mensaje, idCorrelacion }`. Un filtro global captura
todo; el detalle técnico va al registro con el identificador de correlación (8
caracteres hexadecimales) y al cliente solo llega el mensaje (Principio IV).

| Código | Estado | Cuándo |
|---|---|---|
| `VALIDACION` | 400 | Cuerpo, parámetros o cursor no válidos |
| `CATEGORIA_NO_VALIDA` | 400 | Categoría inexistente, ajena o de otro tipo, sin distinguir |
| `CREDENCIALES_INVALIDAS` | 401 | Correo o contraseña, sin distinguir |
| `NO_AUTENTICADO`, `SESION_EXPIRADA` | 401 | Sesión |
| `PASSWORD_INCORRECTA` | 401 | Contraseña actual al cambiarla o al dar de baja |
| `NO_ENCONTRADO` | 404 | Inexistente o ajeno; también un `403` interno |
| `EMAIL_YA_REGISTRADO` | 409 | Alta |
| `CATEGORIA_DESACTIVADA` | 409 | Categoría desactivada donde no se admite |
| `NOMBRE_REPETIDO` | 409 | Nombre de hermana repetido |
| `LIMITE_CATEGORIAS` | 409 | Más de 100 propias de un tipo |
| `PASSWORD_REPETIDA` | 400 | Nueva contraseña igual a la actual |
| `DEMASIADOS_INTENTOS` | 429 | Limitación de intentos |
| `ERROR_INTERNO` | 500, 503 | Fallos del servidor |

- Los `4xx` se registran como `warn` sin traza; los `5xx`, como `error` con
  traza.
- Un error del disparador de jerarquía o de una restricción de la base es un
  fallo del servicio, que debió rechazar antes: sale como `ERROR_INTERNO`.
- Los mensajes del parser JSON se traducen a castellano.

---

## 8. Frontend

### 8.1 · Organización

```
src/app/
├── core/
│   ├── auth/                         auth.service, sesion.guard, interceptores
│   ├── catalogos.service.ts          Catálogos públicos, incluidos los iconos
│   ├── categorias.service.ts         **Nuevo.** Une las del sistema y las propias
│   └── ui/                           confirm.service, notificacion.service
├── shared/
│   ├── boton/, confirm-dialog/, form-field/, mensaje/
│   ├── importe.pipe.ts               **Amplía** el formato con signo del balance
│   ├── iconos.ts                     **Antes features/gastos/categoria-iconos.ts.** SVG por `codIcono`
│   ├── errores.ts                    mensajeDeError
│   ├── fechas.ts                     obtenerFechaHoy y **formatearCabeceraDia**
│   └── validacion.ts
└── features/                         Carga perezosa por ruta
    ├── landing/
    ├── auth/                         login, registro (sin sexo)
    ├── movimientos/                  **Antes gastos/.** dashboard, lista, detalle, formulario, filtros
    ├── categorias/                   **Nuevo.** «Mis categorías» y alta de rama
    └── perfil/                       sin sexo
```

**`core` tiene estado y es único; `shared` no tiene estado y se repite.** Las
categorías pasan a `core` porque las usan tres features: movimientos (selectores
y filtros), categorías y, para el icono, todas las listas. Los iconos pasan a
`shared` porque los pintan movimientos y categorías.

### 8.2 · Estado

Signals y servicios, sin biblioteca de estado (D-12).

- **`AuthService`** expone `usuarioActual`, alimentado por `GET /auth/me`.
- **`CategoriasService`** (nuevo, en `core`):
  - carga las del sistema (`GET /categorias`) y las propias
    (`GET /categorias/propias`) y expone signals derivados por tipo;
  - para alta y edición, solo activas (RF-071);
  - para filtros, activas y desactivadas con `tieneMovimientosEnRama`
    (RF-172);
  - recarga las propias tras cualquier operación de «Mis categorías», y se
    vacía al cerrar sesión, igual que el store de movimientos.
- **`MovimientosStore`** (antes `GastosStore`):
  - mantiene los bloques cargados, el `siguienteCursor`, los filtros (incluido
    el tipo) y la búsqueda;
  - numera las consultas con un contador de generación: una respuesta de una
    generación anterior se descarta (EM-031). Cargar el bloque siguiente no
    abre generación nueva, pero se descarta si los filtros cambiaron mientras
    estaba en vuelo;
  - se reinicia al pasar `usuarioActual` a `null`, con un `effect` (EM-032);
  - **al volver tras alta, edición o baja** descarta todo y vuelve al primer
    bloque sin filtros (RF-066); **tras duplicar** vuelve al primer bloque
    **conservando** filtros y búsqueda (RF-142);
  - pide el resumen del mes y del año tras cada escritura (RF-033).
- **La agrupación por día** es un `computed` sobre la lista cargada (D-28): como
  llega ordenada por fecha, agrupar consecutivos basta, y un día partido entre
  dos bloques se une solo (RF-069).

### 8.3 · Formularios

Formularios reactivos clásicos, no Signal Forms (experimentales en Angular 21).

- **Un único formulario de movimiento** para alta, consulta y edición:
  - En alta, el tipo llega fijado por la opción del botón (RF-081) y el
    formulario lo muestra sin permitir cambiarlo.
  - En consulta, solo se pintan los niveles de categoría asignados (RF-090). En
    edición, los tres selectores (RF-091).
  - En edición se puede cambiar el tipo: se vacían los selectores de categoría y
    pasan a ofrecer el otro árbol; no se puede guardar sin elegir (RF-098).
  - Si la categoría actual está desactivada, se muestra con una marca y se
    conserva mientras no se toque; al cambiarla, solo se ofrecen activas
    (RF-099).
- **Formulario de categoría propia** con un `FormArray` anidado para las
  subcategorías (RF-157). La profundidad máxima depende de la madre elegida: con
  madre de nivel 2 no se pueden añadir subcategorías; con madre de nivel 1, una
  capa; sin madre, dos. El icono aparece solo si la raíz queda en nivel 1.

### 8.4 · Interceptores y errores

Dos interceptores, en este orden:

1. **Credenciales:** `withCredentials` en toda petición a la API.
2. **Refresco:** ante un `401`, un único `/auth/refresh` compartido entre todas
   las peticiones y pestañas, y un solo reintento. Si falla, limpia la sesión y
   navega al login. Un `401 PASSWORD_INCORRECTA` no refresca.

No hay interceptor de errores. En las pantallas autenticadas,
`mensajeDeError()` traduce la envoltura (RF-130): los modales muestran el
mensaje dentro, el resto de pantallas con `NotificacionService`. Login y
registro tienen su propia traducción.

**Errores nuevos con tratamiento específico:**

- `CATEGORIA_DESACTIVADA` al duplicar: la lista se recarga para reflejar el
  estado real de la categoría.
- `NOMBRE_REPETIDO` al reactivar: se abre la petición de nuevo nombre (RF-173).
- `NOMBRE_REPETIDO` y `LIMITE_CATEGORIAS` en el alta de rama: se muestran en el
  formulario sin perder lo escrito.

### 8.5 · Lista y pantalla principal

- **Carga continua** (RF-053). Un elemento centinela al final de la lista,
  vigilado con `IntersectionObserver`: cuando entra en pantalla y hay
  `siguienteCursor` y ninguna carga en vuelo, se pide el bloque siguiente. Sin
  dependencias.
- **Cabeceras de día** (RF-068, RF-069) con `formatearCabeceraDia('2026-10-24')`
  → `24 oct 2026`, operando sobre la cadena y con meses abreviados propios
  (D-28). La cabecera es un `<h3>` dentro de la lista, para que los lectores de
  pantalla puedan saltar entre días.
- **Botón de alta con dos opciones** (RF-037): el botón flotante abre un menú
  con «Gasto» e «Ingreso», cada uno un `<button>` real con objetivo táctil de
  44×44 px.
- **Indicadores** (RF-030, RF-036, RF-039): mes en grande y año como información
  complementaria. El balance pasa por `ImportePipe` con la opción de signo: `+`
  si es positivo, `−` (U+2212) si es negativo y sin signo si es cero, siempre
  operando sobre la cadena.
- **Estado vacío** (RF-040 a RF-045): se decide con la primera carga sin
  filtros. Si llega vacía, es estado vacío; si una carga con filtros llega
  vacía, es «sin coincidencias».

### 8.6 · Iconos

La constante de `shared/iconos.ts` pasa a indexarse por `codIcono` (D-23). La
categoría resuelta de cada movimiento ya trae el `codIcono` de su nivel 1, de
modo que la lista no cruza nada con el catálogo. El icono por defecto se
mantiene para un código que no esté en la constante. Los SVG se siguen pintando
con `bypassSecurityTrustHtml`, aceptable porque el contenido es una constante del
código.

### 8.7 · Estilos

Tailwind CSS y mobile-first (D-13, Principio VI). Los componentes base viven en
`shared/`. Los valores visuales de la V2 (indicador de tipo, balance, cabecera
de día, botón de alta, «Mis categorías», estados deshabilitados) se definen en
`DESIGN.md` **antes** de implementar las pantallas (DP-31). Los desplegables y
calendarios siguen siendo nativos (BU-001 fuera de alcance).

---

## 9. Configuración y secretos

Sin variables nuevas en la V2.

| Variable | Uso |
|---|---|
| `DATABASE_URL` | Cadena **agrupada**. La usa la aplicación |
| `DATABASE_URL_UNPOOLED` | Cadena **directa**. La usa la CLI de Prisma para migrar |
| `JWT_SECRET` | Clave de firma |
| `JWT_ACCESS_TTL` / `JWT_REFRESH_TTL` | Duraciones, mayores que cero |
| `CORS_ORIGIN` | Origen exacto del frontend |
| `PORT` | Opcional. Entero entre 1 y 65535; `3000` si falta |
| `TRUST_PROXY` | Opcional. Saltos de proxy o `true`/`false` |
| `CATALOGOS_MAX_AGE` | Opcional. `max-age` de los catálogos |
| `NODE_ENV` | Entorno |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `POSTGRES_PORT` | PostgreSQL local con Docker |

- **Un solo `.env`, en la raíz.** `main.ts` y `prisma.config.ts` buscan la raíz
  del monorepo y cargan su `.env`.
- **La aplicación no arranca si falta una variable obligatoria**
  (`validarEntorno`, `config/env.ts`).

---

## 10. Estrategia de pruebas

| Nivel | Herramienta | Qué cubre |
|---|---|---|
| Unitarias, backend | Vitest | Servicios, reglas, validaciones, cursor |
| Integración, backend | Vitest + Supertest + base efímera | Rutas completas contra base real migrada |
| Unitarias, frontend | Vitest | Servicios, store, guards, interceptores, formateo |
| Componentes | Vitest + Testing Library | Formularios, lista, estados vacíos, «Mis categorías» |

**Conjuntos obligatorios**, porque verifican principios de la constitución o
garantías del diseño:

1. **Aislamiento** (Principio I, CE-004). Para cada ruta que devuelve o modifica
   datos, la persona A no alcanza los recursos de B. En la V2 se añaden:
   - movimientos por `codPublico` (detalle, edición, baja, duplicado);
   - categorías propias en todas sus rutas, y como categoría de un movimiento,
     madre, destino de recategorización y filtro;
   - `GET /categorias` no devuelve ninguna propia.
2. **Exactitud de importes** (Principio III, CE-003). Ingresos, gastos y balance
   con decimales conflictivos, comprobados al céntimo, incluido un balance
   negativo.
3. **Ciclo de tokens.** Sin cambios.
4. **Borrado en cascada** (RF-122, RF-123). Tras la baja no queda ninguna fila
   asociada, tampoco en `d_categoria`.
5. **Paginación** (RF-067, CE-010). Muchos movimientos con la misma fecha y el
   mismo `created_at`; altas, duplicados y bajas entre bloques; ninguno se
   repite ni se omite.
6. **Identificador interno** (RF-136). Ninguna respuesta de la API contiene
   `idMovimiento` ni `id_movimiento`.
7. **Normas de la base** (Principio VII). Sobre la base creada desde las
   migraciones: claves compuestas de tipo, `chk_categoria_rango`,
   `chk_categoria_icono`, índices de nombres de hermanas, disparador de
   jerarquía y volumen del catálogo.
8. **Constante de iconos.** Los códigos de `shared/iconos.ts` y de `d_icono`
   coinciden.

---

## 11. Empaquetado y despliegue

Sin cambios respecto a la V1.

- **Desarrollo local:** `docker-compose` levanta PostgreSQL; API y web en modo
  desarrollo fuera del contenedor.
- **Imágenes:** dos `Dockerfile` multietapa desde la raíz del monorepo, con pnpm
  por Corepack y `pnpm fetch`. La API poda la CLI de Prisma de la imagen final.
- **Sondas:** `GET /api/health` (vida, sin base de datos) y `GET
  /api/health/ready` (disponibilidad, `SELECT 1`, `503` si falla).
- **Apagado ordenado:** `enableShutdownHooks()`.
- **La V2 no se despliega** (S-06). Migrar y sembrar un entorno desplegado sigue
  sin procedimiento escrito (EM-024, pendiente).

---

## 12. Verificación contra la constitución (post-implementación)

Revisión de T191 rehecha el **2026-11-02** tras H-03 de F14 y actualizada el
**2026-11-03** al cerrar la sesión 12: `verificacion menores` sale `APROBADO` en
la ronda 2, con las 49 filas del registro resueltas (39 corregidas y 10 «No
aplica» justificadas). Se distinguen las
evidencias del código, las consultas de solo lectura al PostgreSQL local y las
limitaciones pendientes. Los recuentos son casos del fichero indicado, no una
estimación de cobertura; los conjuntos de pruebas se ejecutan en la comprobación
final previa a la verificación independiente. No se declara una auditoría
exhaustiva de secretos ni una conformidad sin reservas.

| Principio | Estado | Evidencias comprobadas |
|---|---|---|
| **I** · Aislamiento por usuario | Verificado | `SesionGuard` verifica la cookie con `TokenService` y deposita el `sub` en la petición; los controladores de movimientos y categorías usan `@Sujeto()`. `ListaRepository.listar` filtra `m.id_user` y `(v.id_user IS NULL OR v.id_user = ...)` con parámetros; `CategoriasTransaccional` filtra por su persona y `ejecutarConBloqueo` toma `FOR NO KEY UPDATE`. El disparador consultado en `pg_trigger` se llama **`trg_categoria_jerarquia`**. `apps/api/test/aislamiento.spec.ts` contiene **30 casos**: rutas personales y categoría ajena como asignación, madre, destino y filtro; se exige `404` o `CATEGORIA_NO_VALIDA` según la operación. Con M-41 (`3f8b8eb`) cubre también la edición con una categoría ajena, y con M-42 (`1faf3ce`) el filtro por una categoría ajena con movimientos en los tres niveles, que responde igual que uno inexistente. |
| **II** · Secretos fuera del repositorio | Comprobaciones concretas conformes | `git check-ignore .env` devuelve `.env`; `git log --all --format=oneline -- .env` no devuelve commits. `.env.example` contiene marcadores ficticios de conexión y secreto. `main.ts` carga el único `.env` raíz y llama a `validarEntorno()` antes de crear Nest; `config/env.ts` rechaza variables obligatorias vacías y duraciones inválidas. Esto comprueba el tratamiento de la configuración inspeccionada, no prueba por sí solo la ausencia de cualquier secreto en todo el historial. |
| **III** · Exactitud en los importes | Verificado en el recorrido de datos real | `information_schema.columns` confirma `f_movimiento.value_movimiento` como **`numeric(12,2)`**; `schema.prisma` lo declara `Decimal @db.Decimal(12, 2)`. `ResumenRepository.obtenerAcumulados` calcula en SQL `ingresos`, `gastos` y su resta `balance` mediante `SUM`, `FILTER` y `COALESCE`; los convierte a cadenas con dos decimales. `DecimalInterceptor` serializa los Decimal y `ImportePipe` añade el signo sobre cadenas. `apps/api/test/importes.spec.ts` tiene **7 casos**, incluidos `150.00` de gastos, `30.00` de ingresos, balance **`-120.00`**, redondeos y contraste con `SUM` directo. Las funciones BigInt antiguas del store se retiraron con M-11 (`70b055f`), y el frontend no hace ya ninguna operación con importes. No se oculta que el formateador del repositorio admite una rama `number`, aunque PostgreSQL devuelve Decimal en este recorrido. |
| **IV** · Errores sin filtración | Verificado en filtro y casos de error | El nombre real es **`ErrorFilter`**, en `apps/api/src/common/error.filter.ts`, registrado con `app.useGlobalFilters(new ErrorFilter())` en `main.ts`. Emite `{ codigo, mensaje, idCorrelacion }`, con `randomBytes(4).toString('hex')` (8 caracteres), oculta detalles de los `5xx`, registra la traza en servidor y convierte `403` en `404`. Lo vigila `error.filter.spec.ts`. La prueba recursiva de identificador está en `apps/api/test/identificador.spec.ts`: **17 casos ejecutables** (12 `it` y 5 entradas de `it.each`), no ocho; también revisa la respuesta de registro en la preparación y errores `400`/`404`. No se confunde ocultar el identificador interno con verificar toda posible filtración técnica. |
| **V** · Contrato compartido | Verificado en los consumidores inspeccionados | `contracts/openapi.yaml` declara versión **2.0.1**. Los cambios desde la 2.0.0 vienen de los menores y no añaden rutas ni campos: el código de la ruta `/categorias/propias/{codCategoria}` deja de acotarse al rango de las propias para conservar el `404` de las del sistema (`a43893e`, M-24), y los códigos de los filtros y de los cuerpos de categorías se acotan a `1…2147483647` (`b6ed366` y `806dcf7`, revisión de `verificacion menores`), coherentes con los códigos reales del catálogo. `Movimiento`, `MovimientoEntrada`, `ListaMovimientos`, `Resumen`, `CategoriaPropia` e `Icono` se definen en `packages/shared/src/` y los importan los controladores, repositorios y servicios/componentes web inspeccionados. `packages/shared/package.json` no declara dependencias de runtime. M-06 y M-08 quedan descartados en el registro con motivo comprobado: el `CategoriaPropia` sin tarea de `catalogo.ts` ya no existe (el vigente es el de T152, en `categoria.ts`), y `ListaMovimientos` y `Resumen` ya no tienen `total` ni `desplazamiento`. |
| **VI** · Mobile-first | Medido en navegador real, con límites explícitos | Evidencia geométrica y funcional en **`tasks.md`, debajo de T189**: Edge/Chromium real a **360×900 y 1280×900**, con ratón y toque emulado en ambas anchuras; pantallas, estados vacíos, búsqueda/filtros, alta de rama y diálogos de renombrar, mover, eliminar y reactivar. La repetición tras los ajustes CSS no encuentra objetivos menores de **44×44**, desbordamiento horizontal global ni controles habilitados inalcanzables en los recorridos medidos. No se ha probado un teléfono físico ni su teclado virtual. `responsive.spec.ts` contiene **29 casos de componentes**, no una medición de geometría. Con M-43 (`e5a651d`) sus aserciones del formulario de categoría exigen que existan los elementos, en lugar de comprobarlos solo si aparecen. |
| **VII** · Migraciones versionadas | Esquema local contrastado y reconstrucción automatizada prevista en la suite | `_prisma_migrations` contiene **21 filas finalizadas, ninguna fallida o revertida**: doce migraciones heredadas y nueve de la V2. El catálogo local del sistema contiene **184 categorías de gasto, 38 de ingreso y 34 iconos**. `pg_constraint` confirma `chk_categoria_rango`, `chk_categoria_icono`, `fk_categoria_padre_tipo`, `fk_movimiento_categoria_tipo` y la clave primaria simple `d_categoria_pkey (cod_categoria)`. `apps/api/test/esquema.spec.ts` tiene **31 casos** y crea una base vacía, aplica migraciones y siembra antes de verificarla; no resetea la base de desarrollo. La V2 sí descarta deliberadamente los datos de prueba de la V1 (S-08, D-27): se retira la afirmación anterior de conservación de datos. |
| **VIII** · La especificación precede al código | Verificado, sin excepciones de alcance | Los menores de alcance sin requisito quedan resueltos en la sesión 12. **M-10**: la redirección `/gastos` se retira de `app.routes.ts` (`21a307d`). **M-33**: se retiran el parámetro `?tipo=` del alta de categorías y el acceso adicional desde el perfil (`120f1e2`). **M-34**: se retira el código sin uso de `CategoriasService` (`b653f47`). **M-06** y **M-08** no aplican (ver V). Ninguna corrección de la sesión añade funcionalidad. La única reserva que queda es CE-001, que no es de alcance (ver la conclusión). |
| **IX** · Alcance fuera de versión registrado | Comprobado en los documentos de alcance | `spec.md` §9 registra recurrentes, recuperación de contraseña, exportación, controles nativos y el resto de exclusiones con motivo y horizonte. `specs/003-gastos-V3/pendientes-futuras-versiones.md` §2 y §5 conserva el reset de Neon, la poda de la imagen y EM-006/019/024 y BU-001. S-06 en `spec.md` §8 indica que la V2 no se publica; T190 registra únicamente construcción y sondas locales. |

**Conclusión:** los nueve principios se han revisado y, cerrada la sesión 12,
**T191 se da por satisfecha sin excepciones pendientes**: el registro de
menores no tiene filas en Pendiente y `verificacion menores` sale `APROBADO`.
La autocomprobación final, sin servidores arrancados, da lint y los dos
typecheck sin errores, la API 556/556 y la web 418/418 sin rechazos no
manejados. CE-001 se acepta **con reserva** por decisión de la responsable
(2026-11-02): solo con la medición técnica de T188, y la observación humana
queda registrada en `specs/003-gastos-V3/pendientes-futuras-versiones.md` §2
para antes de la primera versión publicada. Es una reserva de medición, no una
excepción de alcance.
Las mediciones de uso, responsive y sondas están bajo T188, T189 y T190 en
`tasks.md`, con sus métodos y limitaciones, no sustituidas por esta tabla.

### 12.1 Correspondencia de escenarios de aceptación (CE-008, T187)

Correspondencia entre los escenarios de las historias prioritarias P1 y P2 (`spec.md` §3) y las pruebas automatizadas que los cubren:

| Historia | Escenario | Prueba automatizada | Estado |
|---|---|---|---|
| **HU-1** (P1) | 1. Registro con acceso directo | `apps/api/test/aceptacion.spec.ts` > HU-1: Escenario 1 | ✅ Pasa |
| **HU-1** (P1) | 2. Correo ya registrado | `apps/api/test/aceptacion.spec.ts` > HU-1: Escenario 2 | ✅ Pasa |
| **HU-1** (P1) | 3. Login credenciales correctas | `apps/api/test/aceptacion.spec.ts` > HU-1: Escenario 3 | ✅ Pasa |
| **HU-1** (P1) | 4. Error login sin filtrar | `apps/api/test/aceptacion.spec.ts` > HU-1: Escenario 4 | ✅ Pasa |
| **HU-1** (P1) | 5. Throttling de intentos | `apps/api/test/auth.throttle.spec.ts` | ✅ Pasa |
| **HU-1** (P1) | 6. Cierre de sesión y revocación | `apps/api/test/aceptacion.spec.ts` > HU-1: Escenario 6 | ✅ Pasa |
| **HU-2** (P1) | 1. Estado vacío inicial en cero | `apps/api/test/aceptacion.spec.ts` > HU-2: Escenario 1; `apps/web/.../dashboard.component.spec.ts` | ✅ Pasa |
| **HU-2** (P1) | 2. Registro de gasto | `apps/api/test/aceptacion.spec.ts` > HU-2: Escenario 2 | ✅ Pasa |
| **HU-2** (P1) | 3. Registro de ingreso y categorías | `apps/api/test/aceptacion.spec.ts` > HU-2: Escenario 3 | ✅ Pasa |
| **HU-2** (P1) | 4. Indicadores actualizados | `apps/api/test/aceptacion.spec.ts` > HU-2: Escenario 4 | ✅ Pasa |
| **HU-2** (P1) | 5. Balance negativo con signo | `apps/api/test/aceptacion.spec.ts` > HU-2: Escenario 5 | ✅ Pasa |
| **HU-2** (P1) | 6. Rechazo de importe cero/negativo | `apps/api/test/aceptacion.spec.ts` > HU-2: Escenario 6 | ✅ Pasa |
| **HU-2** (P1) | 7. Movimiento de otro año excluido | `apps/api/test/aceptacion.spec.ts` > HU-2: Escenario 7 | ✅ Pasa |
| **HU-3** (P2) | 1. Consulta y sólo niveles asignados | `apps/api/test/aceptacion.spec.ts` > HU-3: Escenario 1; `apps/web/.../formulario.component.spec.ts` | ✅ Pasa |
| **HU-3** (P2) | 2. Edición actualiza datos e indicadores | `apps/api/test/aceptacion.spec.ts` > HU-3: Escenario 2 | ✅ Pasa |
| **HU-3** (P2) | 3. Cambio de tipo exige categoría | `apps/api/test/aceptacion.spec.ts` > HU-3: Escenario 3 | ✅ Pasa |
| **HU-3** (P2) | 4. Edición sin cambios no muta | `apps/api/test/aceptacion.spec.ts` > HU-3: Escenario 4 | ✅ Pasa |
| **HU-3** (P2) | 5. Petición de confirmación al borrar | `apps/web/.../confirm-dialog.component.spec.ts` | ✅ Pasa |
| **HU-3** (P2) | 6. Eliminación definitiva de movimiento | `apps/api/test/aceptacion.spec.ts` > HU-3: Escenario 6 | ✅ Pasa |
| **HU-3** (P2) | 7. Dirección opaca (codPublico UUID) | `apps/api/test/aceptacion.spec.ts` > HU-3: Escenario 7 | ✅ Pasa |
| **HU-4** (P2) | 1. Carga continua sin perder datos | `apps/api/test/aceptacion.spec.ts` > HU-4: Escenario 1; `apps/web/.../movimientos.store.spec.ts` | ✅ Pasa |
| **HU-4** (P2) | 2. Movimientos agrupados por día | `apps/api/test/aceptacion.spec.ts` > HU-4: Escenario 1 y 2; `apps/web/.../lista.component.spec.ts` | ✅ Pasa |
| **HU-4** (P2) | 3. Búsqueda por texto completa | `apps/api/test/aceptacion.spec.ts` > HU-4: Escenario 3 | ✅ Pasa |
| **HU-4** (P2) | 4. Filtro de tipo de movimiento | `apps/api/test/aceptacion.spec.ts` > HU-4: Escenario 4 | ✅ Pasa |
| **HU-4** (P2) | 5. Filtros se mantienen en bloques | `apps/web/.../movimientos.store.spec.ts` | ✅ Pasa |
| **HU-4** (P2) | 6. Cambio de filtro reinicia bloques | `apps/web/.../movimientos.store.spec.ts` | ✅ Pasa |
| **HU-4** (P2) | 7. Filtro sin resultados reconocible | `apps/api/test/aceptacion.spec.ts` > HU-4: Escenario 7 | ✅ Pasa |
| **HU-6** (P2) | 1. Mis categorías vacío inicial | `apps/api/test/aceptacion.spec.ts` > HU-6: Escenario 1; `apps/web/.../categorias.component.spec.ts` | ✅ Pasa |
| **HU-6** (P2) | 2. Alta de rama en un solo paso | `apps/api/test/aceptacion.spec.ts` > HU-6: Escenario 2 | ✅ Pasa |
| **HU-6** (P2) | 3. Categoría propia en selectores/uso | `apps/api/test/aceptacion.spec.ts` > HU-6: Escenario 3 | ✅ Pasa |
| **HU-6** (P2) | 4. Rechazo por nombre duplicado | `apps/api/test/aceptacion.spec.ts` > HU-6: Escenario 4 | ✅ Pasa |
| **HU-6** (P2) | 5. Eliminar sin movimientos borra | `apps/api/test/aceptacion.spec.ts` > HU-6: Escenario 5 | ✅ Pasa |
| **HU-6** (P2) | 6. Eliminar con movimientos desactiva/recategoriza | `apps/api/test/aceptacion.spec.ts` > HU-6: Escenario 6 | ✅ Pasa |
| **HU-6** (P2) | 7. Categoría desactivada no se ofrece en alta | `apps/web/.../categoria-selector.component.spec.ts` | ✅ Pasa |
| **HU-6** (P2) | 8. Aislamiento de categorías entre personas | `apps/api/test/aceptacion.spec.ts` > HU-6: Escenario 8; `apps/api/test/aislamiento.spec.ts` | ✅ Pasa |

---

## 13. Deuda técnica conocida

Estado contrastado en T191 el **2026-11-02**, sin adelantar el cierre de F14 ni
dar por corregida deuda aplazada. La referencia de la deuda heredada fuera de
la V2 sigue siendo `specs/003-gastos-V3/pendientes-futuras-versiones.md`.

| Deuda | Origen | Estado tras la V2 |
|---|---|---|
| Angular 21 fuera de soporte activo | D-11, DP-33 | Decisión vigente: `apps/web/package.json` mantiene Angular **21.2.x**. Horizonte de revisión documentado en D-11 y pendientes de V3 §2: antes de publicar o al acercarse junio de 2027. Esta tarea no revalida calendarios externos de soporte. |
| URL de la API fijada en el frontend (`http://localhost:3000/api`) | H-12 de la V1 | Vigente: es el `factory` de `API_BASE_URL` en `core/auth/auth.service.ts`. La imagen web compilada en T190 no resuelve esta configuración para otros entornos. Revisar antes del despliegue fuera de local. |
| Limitación de intentos en memoria por instancia | A.2 de la V1 | Vigente: `ThrottleService`, en `apps/api/src/auth/throttle.ts`, conserva un `Map<string, number[]>` por instancia; no hay almacén compartido en ese servicio. Revisar al usar réplicas. |
| Registro sin limitación de intentos y revelando correos registrados | Riesgo heredado de la V1 | `AuthController` aplica `ThrottleGuard`/`ThrottleInterceptor` al login, no a `POST /auth/register`; el contrato conserva `EMAIL_YA_REGISTRADO`. Se mantiene la deuda; no se confunde con el error indistinguible de credenciales del login. |
| Validador de RN-001 duplicado en dos componentes | A.2 de la V1 | Vigente: `validarPasswordRn001` en `registro.component.ts` y `validadorPasswordRn001` en `cambio-password-modal.component.ts`. No se extraen ni modifican en este cierre. |
| Limpieza periódica de `refresh_token` | EM-022 | Sigue registrada como trabajo futuro en pendientes de V3 §2. No se implementa un proceso de limpieza en T191; la tabla y el ciclo de sesión siguen presentes, y T186 exige mantener su prueba de la V1 sin cambios. |
| Configuración validada no reutilizada | EM-006 | Pendiente, fuera de V2: `main.ts` llama a `validarEntorno`; la deuda detallada de lecturas de `process.env` permanece en pendientes de V3 §5. No se introduce proveedor inyectable en esta tarea. |
| `apps/web/vitest.config.ts` sin uso | EM-019 | **Pendiente, no corregido por T189.** El fichero sigue existiendo con `defineConfig`, `globals` y `jsdom`. `package.json` ejecuta `ng test --watch=false`; `angular.json` usa `@angular/build:unit-test` sin `runnerConfig`, por lo que no enlaza ese fichero. Su eliminación o enlace explícito sigue aplazado en pendientes de V3 §5. |
| Procedimiento de migración y siembra en despliegue | EM-024 | Pendiente antes del primer despliegue fuera de local (V3 §5). El `CMD` de la API solo arranca `node dist/main`; T190 comprueba sondas contra una base ya migrada, **no** un procedimiento de preparación de un entorno desplegado. |
| Desplegables y calendarios nativos | BU-001 | Vigente: se mantienen `<select>` e `input type="date"` en formularios y filtros. La medición de T189 valida su campo en Chromium, no sustituye sus paneles nativos ni resuelve la deuda estética descrita en V3 §5. |
| Reset de la rama de desarrollo de Neon | D-27 | Aplazado a V3 según el registro §2. En esta sesión solo se ha usado PostgreSQL local; **no se ha consultado ni cambiado Neon**, por lo que no se afirma haber verificado su estado actual. |
| Poda de utillaje en la imagen de la API | N-01 de la V1 | Se mantiene deliberadamente en `apps/api/Dockerfile`: elimina CLI de Prisma, TypeScript y `@prisma/engines` tras `deploy`. T190 reconstruye la imagen y confirma que esos tres módulos no se resuelven en ejecución y que ambas sondas responden `200`. No se ha reemplazado la poda por otro empaquetado. |
| Autorrelación de Prisma con clave compuesta | T115, data-model §10 | Solución presente y contrastada: `Categoria` tiene clave primaria simple `codCategoria`, unicidad compuesta `uq_categoria_tipo` y autorrelación compuesta por `[codPadre, tipoMovimiento]`. `pg_constraint` confirma la primaria y `fk_categoria_padre_tipo`; `pg_trigger` confirma **`trg_categoria_jerarquia`**. No se atribuye al disparador la existencia de la clave foránea. |
| Dibujar los iconos nuevos y los que cambian | T113/T136, `DESIGN.md` §10 | Implementados **34 iconos**: 22 del sistema (14 de gasto y 8 de ingreso; «Otros ingresos» reutiliza el círculo discontinuo) y 12 genéricos. `d_icono` contiene 34 filas, `packages/shared/src/icono.ts` declara los 34 códigos y la constante SVG está en `apps/web/src/app/shared/iconos.ts`. T136 aporta las pruebas de correspondencia en API y web; Recibo es el fallback y no pertenece al catálogo elegible. T156 es reglas de rama, no dibujo de iconos. |
| Menores de la V2 y límites de medición | Registro de revisiones y T188/T189 | Menores resueltos en la sesión 12 (2026-11-03): 39 corregidos y 10 «No aplica», ninguno aplazado a V3; `verificacion menores` sale `APROBADO` en la ronda 2. Quedan los límites de medición: CE-001 sigue sin observación humana (registrada en V3 §2) y T189 documenta el límite de toque emulado. |

---

## 14. Mapa de cambios sobre el código de la V1

Para orientar `tasks.md`. No sustituye a las tareas.

| Área | Cambio |
|---|---|
| Base de datos | Migraciones 13 a 21 (`data-model.md` §11.2) y reset local |
| `packages/shared` | `gasto.ts` → `movimiento.ts`; `categoria.ts` e `icono.ts` nuevos; `usuario.ts` sin `OPCIONES_SEXO` ni `CODIGOS_SEXO` |
| `apps/api/src/gastos` | Pasa a `movimientos/`: renombrado, `codPublico`, tipo, cursor, resumen con balance, duplicado |
| `apps/api/src/categorias` | Módulo nuevo de categorías propias |
| `apps/api/src/catalogos` | Categorías con tipo e icono, solo del sistema; ruta de iconos |
| `apps/api/src/auth`, `usuarios` | DTO y repositorios sin sexo; la baja cubre categorías propias por cascada |
| `apps/api/prisma/seed.ts` | Sin `d_sexo` |
| `apps/api/test` | Conjuntos del §10; la prueba de EM-017 (constante de sexo frente a `d_sexo`) se elimina |
| `apps/web/core` | `CategoriasService` nuevo; `CatalogosService` con iconos |
| `apps/web/shared` | `iconos.ts` (antes `categoria-iconos.ts`), `ImportePipe` con signo, `formatearCabeceraDia` |
| `apps/web/features/gastos` | Pasa a `movimientos/`: store con cursor, carga continua, agrupación, filtro de tipo, botón de alta con dos opciones, indicadores, duplicado, detalle por niveles, cambio de tipo |
| `apps/web/features/categorias` | Feature nueva: «Mis categorías», alta de rama, mover, eliminar, reactivar |
| `apps/web/features/auth`, `perfil` | Sin sexo |
| `DESIGN.md` | Valores visuales de la V2 (DP-31), antes de las pantallas |

---

## 15. Qué no está en este documento

| Contenido | Dónde vive |
|---|---|
| Justificación de cada decisión y alternativas descartadas | `research.md` |
| Esquema completo, tipos, claves, índices, vista, disparadores y migraciones | `data-model.md` |
| Contrato detallado de cada ruta | `contracts/openapi.yaml` |
| Descomposición en tareas con dependencias | `tasks.md` |
| Ciclo completo de los tokens | `specs/001-gastos-V1/diagrams/Diagrama de flujo tokens.md` |
| Valores de diseño | `DESIGN.md` |
| Decisiones de producto previas a la especificación | `decisiones-previas.md` |
