# App de Control de Gastos

Aplicación web para llevar el control de gastos e ingresos personales, con el
nombre **Punto Claro**. Pensada principalmente para el móvil, utilizable también
desde el escritorio.

**Versión implementada: V5.** Gastos e ingresos con categorías en tres niveles,
categorías propias, indicadores del mes y del año, lista con búsqueda y filtros,
«Análisis de movimientos» con sus gráficos, «Grupos con más gasto», movimientos
recurrentes generados cada día y gestión del perfil. No está publicada.

**En construcción: V6.** Periodo personalizable en «Análisis», tablón de detalle
por Grupo, Categoría y Subcategoría, exportación a Excel y preparación del
despliegue: un migrador para las bases desplegadas y las bases de Neon listas.
Está planificada en `specs/006-gastos-V6/` y se implementa siguiendo su
`tasks.md`, de T312 a T337. **La primera versión publicada será la V7.**

---

## Stack

| Ámbito | Elección |
|---|---|
| Monorepo | pnpm workspaces |
| Backend | NestJS 11 + Prisma 6 |
| Frontend | Angular 21, componentes independientes y zoneless, con Tailwind |
| Base de datos | PostgreSQL 17 en Neon; en local con Docker durante el desarrollo |
| Gráficos | Apache ECharts con `ngx-echarts` |
| Proceso programado | `@nestjs/schedule` |
| Ficheros Excel | `write-excel-file` (V6) |
| Pruebas | Vitest + Supertest |

Las razones de cada elección, con sus alternativas descartadas, están en los
`research.md` de cada versión, de `specs/002-gastos-V2/` a
`specs/006-gastos-V6/`.

---

## Requisitos previos

| Herramienta | Versión | Comprobar con | Cuándo |
|---|---|---|---|
| Node.js | 22 LTS | `node --version` | Desde el principio |
| pnpm | 10.x | `pnpm --version` | Desde el principio |
| Docker | cualquiera reciente | `docker --version` | **Desde el principio en la V2**: la base de desarrollo es local |

Si no tienes pnpm, actívalo con Corepack en lugar de instalarlo a mano:

```bash
corepack enable
corepack prepare pnpm@latest --activate
```

> **Este repositorio usa pnpm.** `npm install` o `yarn` romperán la resolución de
> dependencias del monorepo.

---

## Puesta en marcha

### 1. Clonar e instalar

```bash
git clone <url-del-repositorio>
cd gastos
pnpm install
pnpm build
```

> `pnpm build` compila también `packages/shared`. Las dos aplicaciones lo
> consumen ya compilado desde su carpeta `dist/`, que no está en el
> repositorio.

### 2. Configurar el entorno

```bash
cp .env.example .env
```

Edita `.env` y rellena los valores. Para la clave de firma, genera una de verdad:

```bash
openssl rand -base64 48
```

> **La aplicación no arranca si falta una variable obligatoria.** Es
> intencionado: arrancar con un valor por defecto para `JWT_SECRET` es la clase
> de error que nadie detecta hasta que es tarde.

### 3. Apuntar a la base de datos

**Desde la V2 el desarrollo va contra el PostgreSQL local** que levanta el
`docker-compose.yml` del repositorio:

```bash
docker compose up -d
```

Las dos cadenas de conexión del `.env` apuntan a esa base. Sus migraciones están
escritas para una base sin movimientos, y la base local se limpia una sola vez
con `prisma migrate reset` al empezar (T110). Ese reset borra todos los datos y
**se confirma expresamente antes de lanzarlo**.

**Neon no se usa para el desarrollo diario ni para las pruebas.** Sus dos bases,
desarrollo y producción, conservan el esquema de la V1 y se preparan al final de
la V6 (T330 y T331), con el migrador y la confirmación expresa de la persona
responsable para vaciar cada una. Sus cadenas de conexión **no van en el
`.env`**: se pasan como variables de la terminal solo mientras se usan
(`specs/006-gastos-V6/research.md`, D-54).

### 4. Aplicar migraciones y sembrar

```bash
pnpm --filter api exec prisma migrate dev
pnpm --filter api exec prisma db seed
```

Con las migraciones de la V1, las que hay hoy en el repositorio, esto crea las
siete tablas, la vista de categorías, los índices y los disparadores, y carga los
cuatro catálogos: países, monedas, sexo y las 147 categorías de gasto.

Las migraciones de la V2 (13 a 21, `specs/002-gastos-V2/data-model.md` §11.2)
cambian el resultado: `f_gasto` pasa a ser `f_movimiento`, se añade el catálogo
de 34 iconos, el catálogo de categorías se rehace con 184 de gasto y 38 de
ingreso, y desaparece el sexo.

### 5. Arrancar

En dos terminales:

```bash
pnpm --filter api start:dev     # http://localhost:3000
pnpm --filter web start         # http://localhost:4200
```

> Cada arranque recompila `packages/shared`. Si cambias algo en ese paquete
> con las aplicaciones en marcha, reinícialas: no lo vigilan.

### 6. Composición completa en local (V3, D-30)

Permite comprobar la aplicación completa (PostgreSQL, API NestJS y frontend Angular servido por Nginx como proxy inverso hacia `/api`) con sus imágenes reales de Docker bajo un único origen en `http://localhost:8080`.

**Cuándo usarla:** Para verificar el comportamiento empaquetado de producción, las cookies `SameSite=Lax` en el mismo origen y el proxy inverso local sin levantar los servidores de desarrollo de Node.

**Requiere la base de desarrollo previamente migrada:** Ambas composiciones (`docker-compose.yml` y `docker-compose.completo.yml`) heredan con `extends` el servicio `db` definido en `docker-compose.db.yml` (sin puertos publicados) y comparten el volumen persistente `postgres_data`. Solo `docker-compose.yml` publica el puerto de PostgreSQL hacia el anfitrión. La imagen de la API no aplica migraciones ni siembra en el contenedor (EM-024). Por ello, la base debe haberse migrado y sembrado antes con los comandos de desarrollo habituales (paso 4).

```bash
# Levantar la aplicación completa detrás del proxy
docker compose -f docker-compose.completo.yml up --build
```

**Alternancia con el entorno de desarrollo:**
Ambas composiciones comparten el volumen de datos, pero **no conviven a la vez**. La composición completa arranca la base de datos sin publicar puertos hacia el anfitrión (solo se publica el puerto `8080` de la web). Para volver a desarrollar en local o ejecutar las pruebas de integración de la API (`pnpm --filter api test`), hay que detener la composición completa y restaurar la de desarrollo:

```bash
docker compose -f docker-compose.completo.yml down
docker compose up -d
```

**Comprobación de la imagen de producción de la API (D-31):**
El script automatizado verifica que la poda de utillaje de desarrollo (`prisma`, `typescript`, `@prisma/engines`) se mantiene efectiva en la imagen de la API, que `@prisma/client` se resuelve y que con la composición completa levantada la sonda de salud responde `200`:

```bash
bash scripts/comprobar-imagen-api.sh
```

### 7. Migrar y sembrar un entorno desplegado (V6, D-53)

La imagen de producción de la API no incluye la CLI de Prisma ni `ts-node` (D-31). Para migrar y sembrar una base de datos desplegada (por ejemplo, Neon) se usa la etapa `migrador` de `apps/api/Dockerfile`, que ejecuta `prisma migrate deploy` y después `prisma db seed`, y termina con código `0` (o distinto de `0` si falla algún paso). Nunca ejecuta `migrate reset`.

#### Paso previo obligatorio con datos reales (Principio X)

Antes de migrar una base que ya tenga datos reales:

1. **Crea una rama de copia en Neon** desde la consola o con la CLI de Neon (por ejemplo, `backup-antes-<fecha>`) apuntando al estado actual de la rama que vas a migrar.
2. **Anota el nombre o identificador de la rama de copia** antes de continuar.
3. **Si la migración falla o deja datos en mal estado**, restaura la rama principal en Neon desde esa rama de copia (*Restore branch* en la consola de Neon, seleccionando la rama `backup-antes-<fecha>` y el instante previo a la migración) antes de reintentar.

#### Procedimiento

1. **Construir la imagen del migrador** desde la raíz del repositorio:

   ```bash
   docker build -f apps/api/Dockerfile --target migrador -t gastos-migrador .
   ```

2. **Pasar las cadenas de conexión en variables de la terminal**, nunca en `.env` ni en ningún fichero del repositorio (D-54). `DATABASE_URL_UNPOOLED` debe ser la conexión **directa** (sin `-pooler`); si usas la agrupada para migrar, Prisma fallará:

   - En **bash**:
     ```bash
     export DATABASE_URL="postgresql://...pooler..."
     export DATABASE_URL_UNPOOLED="postgresql://..."   # directa, sin -pooler
     ```
   - En **PowerShell**:
     ```powershell
     $env:DATABASE_URL = "postgresql://...pooler..."
     $env:DATABASE_URL_UNPOOLED = "postgresql://..."   # directa, sin -pooler
     ```

3. **Lanzar el migrador** pasando ambas variables al contenedor:

   ```bash
   docker run --rm -e DATABASE_URL -e DATABASE_URL_UNPOOLED gastos-migrador
   ```

   - Si la base es un contenedor local de Docker (por ejemplo, una base vacía de prueba para CE-018), `localhost` dentro del contenedor apunta al propio contenedor, no al anfitrión. Conecta el migrador a la misma red de Docker (`--network <red>`) usando el nombre del contenedor de la base como host, o apunta a `host.docker.internal:<puerto>` si el puerto está publicado en el anfitrión.

   El comando es idempotente: lanzarlo dos veces seguidas no modifica datos ni vuelve a aplicar migraciones ya registradas.

4. **Comprobar el resultado:**
   - Verifica que todas las migraciones están aplicadas y sin pendientes:
     ```bash
     docker run --rm -e DATABASE_URL -e DATABASE_URL_UNPOOLED gastos-migrador pnpm --filter api exec prisma migrate status
     ```
   - Con consultas de solo lectura (por ejemplo, desde `psql`), comprueba que `_prisma_migrations` tiene las migraciones esperadas y que los catálogos (`d_categoria`, `d_icono`, `d_pais`, `d_moneda`) están sembrados.
   - Con la API arrancada contra esa base (usando las mismas variables de la terminal, sin modificar `.env`), comprueba que las rutas de catálogo (`/api/categorias`, `/api/iconos`, `/api/paises`, `/api/monedas`) responden `200`:
     ```bash
     pnpm --filter api start:dev
     ```

5. **Limpiar las variables de la terminal** al terminar (o cerrar la sesión de terminal).

---

## Comandos

```bash
# Desarrollo
pnpm --filter api start:dev
pnpm --filter web start

# Base de datos (desarrollo local)
docker compose up -d
docker compose down
pnpm --filter api exec prisma studio          # Interfaz web para ver datos
pnpm --filter api exec prisma generate        # Regenera el cliente tipado

# Composición completa en local (V3, D-30)
docker compose -f docker-compose.completo.yml up --build
docker compose -f docker-compose.completo.yml down

# Comprobación de la imagen de producción de la API (V3, D-31)
bash scripts/comprobar-imagen-api.sh

# Migraciones
pnpm --filter api exec prisma migrate dev --name <nombre>
pnpm --filter api exec prisma migrate dev --create-only --name <nombre>
pnpm --filter api exec prisma migrate deploy   # En entornos desplegados
docker build -f apps/api/Dockerfile --target migrador -t gastos-migrador .

# Compilación
pnpm build

# Calidad
pnpm lint
pnpm --filter api test
pnpm --filter web test
```

### Sobre las migraciones

**El esquema se modifica únicamente mediante migraciones.** Nunca con un `ALTER
TABLE` desde la consola de Neon ni desde Prisma Studio. Un cambio aplicado a mano
produce una derivación respecto al historial, y la respuesta por defecto de
Prisma ante una derivación es proponer el **reinicio completo de la base de
datos**.

Parte del esquema no es expresable en `schema.prisma` y requiere
`--create-only` con SQL escrito a mano. De la V1: la vista `v_categoria_plana`,
las restricciones `CHECK`, el índice único sobre `lower(email)`, la función
`f_unaccent` con su índice y los disparadores de auditoría. De la V2, además: la
secuencia de categorías propias, los índices de nombres de hermanas, el
disparador de jerarquía, la carga del catálogo y su verificación.

---

## Estructura

```
gastos/
├── apps/
│   ├── api/                NestJS
│   │   ├── prisma/         Esquema, migraciones y siembra
│   │   └── src/
│   │       ├── auth/       Sesión, tokens, guard
│   │       ├── usuarios/   Perfil y cuenta
│   │       ├── gastos/     Gastos e indicadores (en la V2, movimientos/ y categorias/)
│   │       ├── catalogos/  Países, monedas y categorías
│   │       └── common/     Filtros, interceptores, decoradores
│   └── web/                Angular
│       └── src/app/
│           ├── core/       Con estado, instancia única
│           ├── shared/     Sin estado, reutilizable
│           └── features/   Una carpeta por área funcional
├── packages/
│   └── shared/             Tipos comunes. Sin dependencias
├── specs/
│   ├── constitution.md     Principios comunes a todas las versiones
│   ├── 001-gastos-v1/      Planificación de la V1 (histórico)
│   ├── 002-gastos-V2/      Planificación de la V2 (vigente)
│   └── 003-gastos-V3/      Pendientes para versiones futuras
├── AGENTS.md               Instrucciones para agentes de IA
├── REVIEW.md               Instrucciones para el agente revisor
├── CONVENTIONS.md          Nomenclatura y estilo de código
├── DESIGN.md               Valores de diseño
├── docker-compose.db.yml   Servicio db común (sin puertos)
├── docker-compose.yml      Composición de desarrollo (publica el puerto de db)
└── docker-compose.completo.yml
```

---

## Documentación

La planificación vigente es la de la V6, en `specs/006-gastos-V6/`. **Es
vinculante, no orientativa.** Desde la V3, `spec.md`, `research.md` y `plan.md`
solo recogen los cambios sobre la versión anterior, y lo que no mencionan sigue
vigente en la versión más reciente que lo tocó. La de `specs/001-gastos-v1/`
queda como histórico.

| Documento | Dónde | Contenido |
|---|---|---|
| `specs/constitution.md` | Común | Diez principios no negociables, comunes a todas las versiones (1.4.0) |
| `spec.md` | V6, sobre la V5 a la V2 | Qué hace el sistema: historias, requisitos, reglas de negocio y criterios de éxito |
| `plan.md` | V6, sobre la V5 a la V2 | Cómo se construye: dónde va cada cambio, dependencias y verificación contra la constitución |
| `research.md` | V2 a V6 | Por qué: 55 decisiones técnicas con sus alternativas descartadas |
| `data-model.md` | **V5, completo** | Esquema completo: tablas, claves, índices, vista, cascadas y migraciones. La V6 no lo cambia |
| `contracts/openapi.yaml` | **V6, completo** | Contrato de la API |
| `tasks.md` | V6 | 26 tareas, de T312 a T337, con dependencias y criterios de terminación |
| `decisiones-previas.md` | V2 a V6 | Las decisiones de producto de las que salen los requisitos |
| `categorias_gastos.json`, `categorias_ingresos.json` | V2 | El catálogo de categorías del sistema |
| `specs/001-gastos-v1/diagrams/Diagrama de flujo tokens.md` | V1 | Ciclo completo de la sesión, con todos sus caminos. Sin cambios desde la V1 |

Lo que se ha pospuesto a versiones futuras, con su motivo, está en
`specs/006-gastos-V6/pendientes-futuras-versiones.md`.

En la raíz, además:

- **`AGENTS.md`** — qué debe saber un agente de IA antes de tocar nada.
- **`CONVENTIONS.md`** — idioma, nomenclatura, estructura y estilo.
- **`DESIGN.md`** — sistema de diseño de la interfaz, versión 3.3.0: tokens,
  componentes, pantallas, accesibilidad y textos exactos.
- **`REVIEW.md`** — instrucciones para el agente que revisa, no para el que
  construye. El revisor es de solo lectura: reporta, no arregla.

---

## Variables de entorno

| Variable | Uso | Ejemplo |
|---|---|---|
| `DATABASE_URL` | Conexión **agrupada**, para la aplicación | `postgresql://…-pooler…` |
| `DATABASE_URL_UNPOOLED` | Conexión **directa**, para las migraciones | `postgresql://…` sin `-pooler` |
| `JWT_SECRET` | Clave de firma de los tokens | Genérala con `openssl` |
| `JWT_ACCESS_TTL` | Vida del token de acceso | `15m` |
| `JWT_REFRESH_TTL` | Vida del token de refresco | `7d` |
| `CORS_ORIGIN` | Origen exacto del frontend | `http://localhost:4200` |
| `NODE_ENV` | Entorno | `development` |
| `TRUST_PROXY` | Saltos de proxy inverso de confianza (0 en desarrollo) | `0` |

**Dos cadenas de conexión, no una.** Neon da ambas: la agrupada lleva `-pooler`
en el host y la usa la aplicación; la directa no lo lleva y la usa la CLI de
Prisma para migrar. Con una sola cadena agrupada la aplicación arranca bien y
**las migraciones fallan**. En local, contra Docker, ambas apuntan al mismo sitio.

**`.env` nunca se comete.** Está en `.gitignore` desde el primer commit, y
`.env.example` lleva los nombres con valores ficticios.

`CORS_ORIGIN` no admite comodín: con cookies de por medio, `*` no es válido y hay
que declarar el origen exacto.

**`TRUST_PROXY` vale `1` solo en la composición completa.** Para que la limitación de intentos de autenticación (RN-002) cuente las peticiones por la IP real de cada cliente y no por la del proxy inverso, hacen falta dos mitades: Nginx añade la cabecera `X-Forwarded-For` y la API la interpreta activando `TRUST_PROXY=1`. En desarrollo local (`ng serve`), tanto el navegador como la API se comunican directamente en `127.0.0.1`, por lo que ninguna de las dos partes aporta nada y `TRUST_PROXY` se mantiene en `0` en el `.env`. Nunca debe configurarse `TRUST_PROXY` con más saltos de los proxies reales presentes, pues permitiría a un cliente falsear su IP.

---

## Flujo de trabajo

**Una tarea de `tasks.md` por commit**, con el identificador delante:

```
T146: consulta de lista por cursor
```

Así, cuando algo se rompa, se sabe qué tarea lo rompió.

**Nada se implementa sin un requisito en `spec.md`.** Si al desarrollar aparece
una necesidad no prevista, primero se actualiza la especificación y después se
escribe el código. En cuanto el código se adelanta, la documentación se convierte
en papel mojado.

---

## Problemas frecuentes

**La primera consulta tarda casi un segundo contra Neon.**
No es un fallo. La capa gratuita suspende la instancia por inactividad y la
primera conexión la despierta. En local con Docker no ocurre.

**Las migraciones fallan contra Neon con un error de conexión o de advisory
lock.**
Estás usando la cadena agrupada para migrar. `DATABASE_URL_UNPOOLED` debe ser la
directa, sin `-pooler` en el host, y `schema.prisma` debe declararla en
`directUrl`.

**Las migraciones 13 o 16 de la V2 fallan por una columna `NOT NULL` o por una
clave foránea.**
Es deliberado: están escritas para una base sin movimientos (D-27) y fallan en
lugar de inventar un tipo o reasignar categorías. La base tiene movimientos de
la V1. En local, la salida prevista es el reset de T110, con confirmación
expresa antes de lanzarlo.

**Prisma avisa de una derivación del esquema y propone reiniciar la base de
datos.**
Algo se modificó fuera de una migración. **No aceptes el reinicio sin pensarlo:
borra todos los datos.** Revisa qué cambió y recógelo en una migración.

**El frontend recibe 401 en todas las peticiones aunque acabes de entrar.**
Casi siempre son las cookies. Comprueba que `CORS_ORIGIN` coincide **exactamente**
con la URL del frontend, incluido el puerto, que CORS tiene `credentials: true`, y
que el cliente HTTP envía las peticiones con credenciales. Las cookies son siempre `Secure` (T040): los navegadores actuales las aceptan
en `http://localhost`, así que en desarrollo local no hace falta desactivar
nada. Si accedes por una IP o un nombre distinto de `localhost` sin HTTPS, el
navegador las descartará.

**La sesión se cierra sola al cargar una pantalla con varias peticiones.**
Es la detección de reuso de tokens haciendo su trabajo sobre un fallo propio: si
varias peticiones reciben un `401` a la vez y cada una llama a `/auth/refresh`,
todas menos la primera presentan un token ya anulado. El interceptor debe
compartir **un único refresco en vuelo**.

**`pnpm install` falla al compilar argon2.**
El módulo es nativo y necesita herramientas de construcción. En Linux,
`build-essential` y `python3`. Si no hay forma, bcrypt con coste 12 es una
alternativa defendible, aunque menos resistente a ataques con tarjeta gráfica
(ver D-09).

**Un paquete no encuentra una dependencia que sí está instalada.**
pnpm construye un `node_modules` estricto: un paquete solo puede importar lo que
declara. Añade la dependencia al `package.json` del paquete que la usa, no al de
la raíz.

**Error al crear el índice de búsqueda, sobre funciones no inmutables.**
`unaccent()` está declarada `STABLE` y PostgreSQL no indexa expresiones que no
sean inmutables. Hace falta la función envoltorio `f_unaccent`, que se crea en su
propia migración. Comprueba que esa migración se aplicó.

**Los totales no cuadran por unos céntimos.**
Alguien ha convertido un importe a `number` en algún punto. Los importes viajan
como cadena de principio a fin y se operan con aritmética decimal. Es el
Principio III de la constitución.
