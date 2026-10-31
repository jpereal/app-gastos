# App de Control de Gastos

Aplicación web para llevar el control de gastos personales. Pensada
principalmente para el móvil, utilizable también desde el escritorio.

**Versión actual: V1.** Alta de cuenta, autenticación, registro de gastos con
categorización en tres niveles, indicadores de mes y año, búsqueda, filtros y
gestión del perfil.

---

## Stack

| Ámbito | Elección |
|---|---|
| Monorepo | pnpm workspaces |
| Backend | NestJS 11 + Prisma 6 |
| Frontend | Angular 21, componentes independientes y zoneless, con Tailwind |
| Base de datos | PostgreSQL 17 en Neon |
| Pruebas | Vitest + Supertest |

Las razones de cada elección, con sus alternativas descartadas, están en
`specs/001-gastos-v1/research.md`.

---

## Requisitos previos

| Herramienta | Versión | Comprobar con | Cuándo |
|---|---|---|---|
| Node.js | 22 LTS | `node --version` | Desde el principio |
| pnpm | 10.x | `pnpm --version` | Desde el principio |
| Docker | cualquiera reciente | `docker --version` | **Solo desde la Fase 7**, para construir las imágenes |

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

El desarrollo va contra la rama `dev` de Neon. Copia sus dos cadenas de conexión
al `.env` y listo: no hay nada que levantar.

**Docker es opcional hasta la Fase 7.** El `docker-compose.yml` del repositorio
levanta un PostgreSQL local equivalente si lo prefieres:

```bash
docker compose up -d
```

Trabajar contra Neon desde el principio tiene una ventaja concreta: sus
particularidades —conexión agrupada, SSL, arranque en frío tras inactividad—
aparecen durante el desarrollo y no el día del despliegue.

### 4. Aplicar migraciones y sembrar

```bash
pnpm --filter api exec prisma migrate dev
pnpm --filter api exec prisma db seed
```

Esto crea las siete tablas, la vista de categorías, los índices y los
disparadores, y carga los cuatro catálogos: países, monedas, sexo y las 147
categorías de gasto.

### 5. Arrancar

En dos terminales:

```bash
pnpm --filter api start:dev     # http://localhost:3000
pnpm --filter web start         # http://localhost:4200
```

> Cada arranque recompila `packages/shared`. Si cambias algo en ese paquete
> con las aplicaciones en marcha, reinícialas: no lo vigilan.

---

## Comandos

```bash
# Desarrollo
pnpm --filter api start:dev
pnpm --filter web start

# Base de datos
docker compose up -d
docker compose down
pnpm --filter api exec prisma studio          # Interfaz web para ver datos
pnpm --filter api exec prisma generate        # Regenera el cliente tipado

# Migraciones
pnpm --filter api exec prisma migrate dev --name <nombre>
pnpm --filter api exec prisma migrate dev --create-only --name <nombre>
pnpm --filter api exec prisma migrate deploy   # En entornos desplegados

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

Cinco elementos no son expresables en `schema.prisma` y requieren
`--create-only` con SQL escrito a mano: la vista `v_categoria_plana`, las
restricciones `CHECK`, el índice único sobre `lower(email)` y la función
`f_unaccent` con su índice, y los disparadores de auditoría.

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
│   │       ├── gastos/     Gastos e indicadores
│   │       ├── catalogos/  Países, monedas y categorías
│   │       └── common/     Filtros, interceptores, decoradores
│   └── web/                Angular
│       └── src/app/
│           ├── core/       Con estado, instancia única
│           ├── shared/     Sin estado, reutilizable
│           └── features/   Una carpeta por área funcional
├── packages/
│   └── shared/             Tipos comunes. Sin dependencias
├── specs/001-gastos-v1/    Documentación de planificación
├── AGENTS.md               Instrucciones para agentes de IA
├── CONVENTIONS.md          Nomenclatura y estilo de código
└── docker-compose.yml
```

---

## Documentación

Toda la planificación está en `specs/001-gastos-v1/`. **Es vinculante, no
orientativa.**

| Documento | Contenido |
|---|---|
| `constitution.md` | Nueve principios no negociables. Está en `specs/`, porque rige para todas las versiones |
| `spec.md` | Qué hace el sistema: historias, 96 requisitos, reglas de negocio |
| `plan.md` | Cómo se construye: arquitectura, stack, decisiones estructurales |
| `research.md` | Por qué: 17 decisiones con sus alternativas descartadas |
| `data-model.md` | Esquema completo: tipos, claves, índices, vista, cascadas |
| `contracts/openapi.yaml` | Contrato de la API: 19 operaciones |
| `tasks.md` | 109 tareas con dependencias y criterios de terminación |
| `Diagrama de flujo tokens.md` | Ciclo completo de la sesión, con todos sus caminos |

En la raíz, además:

- **`AGENTS.md`** — qué debe saber un agente de IA antes de tocar nada.
- **`CONVENTIONS.md`** — idioma, nomenclatura, estructura y estilo.
- **`DESIGN.md`** — valores de diseño: paleta, tipografía, componentes.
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

**Dos cadenas de conexión, no una.** Neon da ambas: la agrupada lleva `-pooler`
en el host y la usa la aplicación; la directa no lo lleva y la usa la CLI de
Prisma para migrar. Con una sola cadena agrupada la aplicación arranca bien y
**las migraciones fallan**. En local, contra Docker, ambas apuntan al mismo sitio.

**`.env` nunca se comete.** Está en `.gitignore` desde el primer commit, y
`.env.example` lleva los nombres con valores ficticios.

`CORS_ORIGIN` no admite comodín: con cookies de por medio, `*` no es válido y hay
que declarar el origen exacto.

---

## Flujo de trabajo

**Una tarea de `tasks.md` por commit**, con el identificador delante:

```
T042: endpoint de alta de gasto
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
