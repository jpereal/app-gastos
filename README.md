# App de Control de Gastos

Aplicación web para llevar el control de gastos e ingresos personales, con el
nombre **Punto Claro**. Pensada principalmente para el móvil, utilizable también
desde el escritorio.

**Versión implementada y publicada: V8** (`https://puntoclaro.es`, `v1.2.0`). Gastos e
ingresos con categorías en tres niveles, categorías propias, indicadores del mes
y del año, lista con búsqueda y filtros, «Análisis de movimientos» con sus
gráficos y periodo personalizable, «Grupos con más gasto», tablón de detalle,
exportación a Excel, movimientos recurrentes generados cada día, gestión del
perfil, migrador para entornos desplegados, publicación en producción (Caddy con
HTTPS, composición de producción y recuperación automática), instalación como
aplicación en teléfonos y tabletas (en la portada y desde el menú de la cuenta
con la sesión iniciada, con instrucciones adaptadas a cada navegador), entrada
directa a la pantalla principal con la sesión activa, mejoras en teclado móvil,
pie de página en las pantallas públicas, verificación del correo electrónico al
darse de alta (con borrado diario de cuentas sin verificar a los 7 días),
recuperación de la contraseña por correo con Brevo, cuentas de demostración,
foco en una sola línea en los campos de formulario y la vista pública
**«Descubre Punto Claro»** (`/descubre`, accesible desde la portada, con cuatro
pestañas y clips cortos sin sonido en bucle dentro de un teléfono para mostrar
cómo se registra, encuentra, analiza y automatiza en la aplicación antes de
crear una cuenta).
La documentación de esta versión está en `specs/008-gastos-V8/`.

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
| HTTPS y proxy en producción | Caddy (`2.11.x-alpine`) en Docker Compose (V7) |
| Correo transaccional | Brevo por API REST (`fetch`); transporte `simulado` en desarrollo y pruebas (V8) |
| Pruebas | Vitest + Supertest |

Las razones de cada elección, con sus alternativas descartadas, están en los
`research.md` de cada versión, de `specs/002-gastos-V2/` a
`specs/008-gastos-V8/`.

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

### 8. Publicar en producción (V7)

Este procedimiento publica Punto Claro en `https://puntoclaro.es` con Docker
Compose y Caddy en un VPS de Contabo (Ubuntu 24.04 LTS), contra la base de
producción de Neon. **No incluye valores reales** salvo el dominio: sustituye
cada marcador `<...>` directamente en tu terminal.

> **Regla de oro de los secretos:** el fichero de secretos vive en
> `/opt/puntoclaro/.env.produccion`, **fuera del clon del repositorio**
> (`/opt/puntoclaro/app`), con permisos `600`. **Nunca** lo guardes dentro de
> `/opt/puntoclaro/app` ni en el repositorio.

Las tareas de preparación (pasos 1 a 4) se hacen **una sola vez**. Los pasos 5
a 8 cubren cada publicación, la vuelta atrás, las copias y las comprobaciones.

#### 1. Preparar el servidor (una sola vez)

Conéctate al servidor recién contratado como `root` (`ssh root@<IP_DEL_VPS>`),
comprueba que es Ubuntu 24.04 y después ejecuta las órdenes siguientes en orden:

```bash
lsb_release -a
```

Debe mostrar `Distributor ID: Ubuntu` y `Release: 24.04`.

1. **Crear el usuario `despliegue` con `sudo` y clave SSH** (`ed25519`
   `id_ed25519_VPS` con frase de paso en tu equipo; si aún no existe, créala con
   `ssh-keygen -t ed25519 -f $env:USERPROFILE\.ssh\id_ed25519_VPS`):

   ```bash
   adduser despliegue
   usermod -aG sudo despliegue
   mkdir -p /home/despliegue/.ssh
   chmod 700 /home/despliegue/.ssh
   ```

   La contraseña que pide `adduser` para `despliegue` **no** sirve para entrar
   por SSH (cuando se desactive el acceso por contraseña), pero **sí** te la
   pedirá cada orden con `sudo`; guárdala en tu gestor de contraseñas.

   Copia tu clave pública desde tu equipo (en **PowerShell**) a
   `/home/despliegue/.ssh/authorized_keys` y ajusta permisos en el servidor:

   ```powershell
   # En tu equipo (PowerShell):
   Get-Content $env:USERPROFILE\.ssh\id_ed25519_VPS.pub | ssh root@<IP_DEL_VPS> "cat >> /home/despliegue/.ssh/authorized_keys"
   ```

   ```bash
   # En el servidor (como root):
   chmod 600 /home/despliegue/.ssh/authorized_keys
   chown -R despliegue:despliegue /home/despliegue/.ssh
   ```

   Justo después, **añade** (no sustituyas; créalo si no existe) este bloque a
   `$env:USERPROFILE\.ssh\config` en tu equipo:

   > **Aviso:** si `$env:USERPROFILE\.ssh\config` ya tiene un bloque `Host *`,
   > **para y pregúntame** antes de añadir nada.

   ```sshconfig
   Host puntoclaro
       HostName <IP_DEL_VPS>
       User despliegue
       IdentityFile ~/.ssh/id_ed25519_VPS
       IdentitiesOnly yes
   ```

   *(Opcional, para no teclear la frase de paso de `id_ed25519_VPS` en cada
   conexión: activa el agente SSH de Windows en PowerShell como administrador
   con `Set-Service -Name ssh-agent -StartupType Automatic; Start-Service ssh-agent`
   y carga tu clave en una PowerShell normal con
   `ssh-add $env:USERPROFILE\.ssh\id_ed25519_VPS`.)*

   Comprueba en una **segunda terminal** que entras con `ssh puntoclaro` antes
   de tocar la configuración SSH:
   - Si pide `Enter passphrase for key ...id_ed25519_VPS`, está usando tu clave
     y es lo correcto.
   - Si pide `despliegue@<IP>'s password:`, **NO** está usando la clave:
     cancela (`Ctrl+C`) y revisa antes de seguir.

2. **Desactivar acceso por contraseña y acceso `root` por SSH:**

   ```bash
   sudo tee /etc/ssh/sshd_config.d/01-endurecimiento.conf > /dev/null <<'EOF'
   PasswordAuthentication no
   KbdInteractiveAuthentication no
   PermitRootLogin no
   EOF
   sudo sshd -t && sudo systemctl reload ssh
   sudo sshd -T | grep -E 'passwordauthentication|kbdinteractiveauthentication|permitrootlogin'
   ```

   Se usa el prefijo `01-` para que prevalezca sobre `50-cloud-init.conf` (en
   OpenSSH gana la primera directiva leída), y `sshd -T` debe mostrar `no` en
   los tres parámetros.

   **Comprobación obligatoria antes de cerrar la primera sesión:** abre otra
   terminal y comprueba que `ssh puntoclaro` entra sin pedir contraseña del
   servidor y que tanto `ssh -o PubkeyAuthentication=no -o PasswordAuthentication=yes despliegue@<IP_DEL_VPS>`
   como `ssh -o PubkeyAuthentication=no -o PasswordAuthentication=yes root@<IP_DEL_VPS>`
   se rechazan. Solo entonces cierra la sesión de `root`.

3. **Cortafuegos `ufw` (solo 22, 80 y 443):**

   ```bash
   sudo ufw default deny incoming
   sudo ufw default allow outgoing
   sudo ufw allow 22/tcp
   sudo ufw allow 80/tcp
   sudo ufw allow 443/tcp
   sudo ufw allow 443/udp
   sudo ufw enable
   ```

   Comprueba con `sudo ufw status verbose`.
   *(Nota: Docker publica puertos saltándose `ufw`; por eso en
   `docker-compose.produccion.yml` solo `caddy` publica puertos.)*

4. **Actualizaciones de seguridad automáticas (sin reinicio automático):**

   ```bash
   sudo apt-get update
   sudo apt-get install -y unattended-upgrades git curl
   sudo dpkg-reconfigure -plow unattended-upgrades
   ```

   Comprueba en `/etc/apt/apt.conf.d/50unattended-upgrades` que
   `Unattended-Upgrade::Automatic-Reboot` queda en `"false"`.

5. **Instalar Docker, habilitarlo al arranque y añadir `despliegue` al grupo `docker`:**

   ```bash
   curl -fsSL https://get.docker.com | sudo sh
   sudo systemctl enable --now docker
   sudo usermod -aG docker despliegue
   ```

   Cierra sesión y vuelve a entrar con `ssh puntoclaro` para que el
   grupo `docker` surta efecto. Comprueba con `docker --version`,
   `docker compose version` y `systemctl is-enabled docker` (`enabled`).

6. **Crear el directorio `/opt/puntoclaro`:**

   ```bash
   sudo mkdir -p /opt/puntoclaro
   sudo chown despliegue:despliegue /opt/puntoclaro
   ```

7. **Temporizador de recuperación automática:** se instala justo después de
   clonar el repositorio en el paso 3, porque apunta a
   `/opt/puntoclaro/app/despliegue/reiniciar-unhealthy.sh`. Los tiempos vigentes
   son: comprobación de salud de la API en Compose cada **15 s** (5 s de margen,
   3 reintentos, 30 s de gracia) y temporizador de `systemd` cada **30 s**.

#### 2. Configurar DNS en DonDominio (una sola vez)

1. En el panel de DonDominio para `puntoclaro.es`, crea o actualiza **solo**
   registros `A` (**sin** registros `AAAA`; IPv6 se comprueba y activa aparte al
   final de T354):
   - Registro `A` para `@` (`puntoclaro.es`) apuntando a `<IP_DEL_VPS>`.
   - Registro `A` para `www` (`www.puntoclaro.es`) apuntando a `<IP_DEL_VPS>`.
2. **Comprueba que los `A` resuelven y que no existe ningún `AAAA` antes de continuar:**

   - En **PowerShell** (Windows):
     ```powershell
     Resolve-DnsName -Name puntoclaro.es -Type A
     Resolve-DnsName -Name www.puntoclaro.es -Type A
     Resolve-DnsName -Name puntoclaro.es -Type AAAA
     Resolve-DnsName -Name www.puntoclaro.es -Type AAAA
     ```
   - En **bash / Linux** (`dig`):
     ```bash
     dig +short puntoclaro.es A
     dig +short www.puntoclaro.es A
     dig +short puntoclaro.es AAAA
     dig +short www.puntoclaro.es AAAA
     ```

   Los registros `A` deben devolver `<IP_DEL_VPS>`, y las consultas `AAAA` no
   deben devolver ningún registro `AAAA` (salida vacía o sin registros `AAAA`).
   Si los `A` no propagaron todavía, espera antes de arrancar Caddy o Let's
   Encrypt fallará al emitir el certificado.

#### 3. Clonar el repositorio y activar la recuperación automática (una sola vez)

> **Ramas y responsable:** en producción se despliega **siempre `main`**. Todos
> los `merge`, `push` y etiquetas los hace la responsable desde su equipo. En las
> tareas **[R]**, cuando toque uno de estos pasos, el agente se detiene y avisa
> para que lo ejecutes tú, y no continúa hasta que confirmes que está hecho.

1. **Actualizar GitHub desde tu equipo (en PowerShell)** antes de tocar el
   servidor, sin cambiar de rama, para que `main` en GitHub tenga los ficheros
   de la V7:

   ```powershell
   git push origin develop
   git push origin develop:main
   ```

   > **Si GitHub rechaza el push a `main`** por no ser avance rápido, **para y
   > pregúntame** antes de hacer ningún otro `merge` o `rebase`. Si alguna vez
   > necesitas poner al día tu `main` local sin cambiar de rama:
   > `git fetch origin main:main`.

2. **Clonar `main` entero en `/opt/puntoclaro/app`** (en el servidor, como
   `despliegue` mediante `ssh puntoclaro`):

   ```bash
   git clone https://github.com/jpereal/app-gastos.git /opt/puntoclaro/app
   ```

3. **Instalar y activar las unidades de `systemd`** que vigilan los contenedores
   `unhealthy` cada **30 s**:

   ```bash
   sudo cp /opt/puntoclaro/app/despliegue/puntoclaro-salud.service /etc/systemd/system/
   sudo cp /opt/puntoclaro/app/despliegue/puntoclaro-salud.timer /etc/systemd/system/
   sudo systemctl daemon-reload
   sudo systemctl enable --now puntoclaro-salud.timer
   ```

4. **Comprobar:**

   ```bash
   systemctl status puntoclaro-salud.timer
   systemctl list-timers --all | grep puntoclaro
   ```

   Debe aparecer `active (waiting)` y con la próxima ejecución en menos de 30 s.

#### 4. Configurar secretos en `/opt/puntoclaro/.env.produccion` (una sola vez)

1. **Copiar la plantilla fuera del clon** y restringir permisos a `600`:

   ```bash
   cp /opt/puntoclaro/app/.env.produccion.example /opt/puntoclaro/.env.produccion
   chmod 600 /opt/puntoclaro/.env.produccion
   ```

2. **Generar una `JWT_SECRET` nueva para producción** (no reutilices la de local):

   ```bash
   openssl rand -base64 48
   ```

3. **Editar `/opt/puntoclaro/.env.produccion`** (`nano /opt/puntoclaro/.env.produccion`)
   y rellenar los valores reales directamente en tu terminal:
   - `DATABASE_URL`: cadena **agrupada** (`-pooler`) de Neon producción.
   - `DATABASE_URL_UNPOOLED`: cadena **directa** (sin `-pooler`) de Neon producción.
   - `JWT_SECRET`: la clave generada en el paso anterior.
   - `CORREO_ACME`: `<TU_CORREO>` para avisos de Let's Encrypt.
   - **Variables de correo transaccional (V8, D-74, D-75):**
     - `CORREO_TRANSPORTE=brevo` (en producción la API no arranca con `simulado`).
     - `BREVO_API_KEY`: `<CLAVE_API_DE_BREVO>` obtenida en el panel de Brevo (paso 4b). **Secreto.**
     - `CORREO_REMITENTE=no-responder@puntoclaro.es`
     - `URL_PUBLICA=https://puntoclaro.es` (obligatoria; base para construir los enlaces).
   - Verifica el resto: `CORS_ORIGIN=https://puntoclaro.es`, `TRUST_PROXY=2`,
     `PROCESO_PROGRAMADO_ACTIVO=true`, `CATALOGOS_MAX_AGE=3600`,
     `NODE_ENV=production`, `PORT=3000`, `DOMINIO=puntoclaro.es`.

4. **Comprobar permisos y sintaxis de Compose** desde `/opt/puntoclaro/app`:

   ```bash
   ls -l /opt/puntoclaro/.env.produccion
   cd /opt/puntoclaro/app
   VERSION=comprobacion docker compose -f docker-compose.produccion.yml --env-file /opt/puntoclaro/.env.produccion config --quiet
   ```

   `ls -l` debe mostrar `-rw-------` perteneciente a `despliegue`, y `config --quiet`
   debe terminar con código `0` sin errores.

   > **Por qué `../.env.produccion` es opcional en Compose:** `docker-compose.produccion.yml`
   > declara `env_file` con `required: false` para que `docker compose ... --env-file .env.produccion.example config`
   > funcione también fuera del servidor sin que exista el fichero real de secretos.
   > Con las órdenes del procedimiento, que pasan `--env-file /opt/puntoclaro/.env.produccion`,
   > si falta el fichero Compose se detiene antes de arrancar nada; si se arrancara
   > sin esa opción, la API se detendría con `Faltan variables de entorno obligatorias: …`.
   > Comprueba siempre antes que existe con `ls -l /opt/puntoclaro/.env.produccion`.

#### 4b. Configurar Brevo y autenticar el dominio (una sola vez, V8)

1. **Crear la cuenta de Brevo** (plan gratuito) y generar una clave de API v3.
   Guárdala fuera del repositorio (en `/opt/puntoclaro/.env.produccion` como
   `BREVO_API_KEY`).
2. **Autenticar `puntoclaro.es` en Brevo** desde su panel de dominios y crear en
   DonDominio los registros DNS que indique (código de verificación de Brevo,
   DKIM y DMARC con `p=none`; **no** crees registros `MX`, ya que el dominio no
   tiene buzón).
   - **Cómo se comprueba:** el panel de Brevo muestra el dominio como
     autenticado y los registros responden desde fuera:
     ```powershell
     Resolve-DnsName -Name puntoclaro.es -Type TXT
     Resolve-DnsName -Name _dmarc.puntoclaro.es -Type TXT
     ```
     *(Y los registros DKIM concretos indicados por Brevo.)*
3. **Crear el remitente** en Brevo: dirección `no-responder@puntoclaro.es` con
   el nombre **«Punto Claro»**.
4. **Anonimizar el seguimiento** de los correos transaccionales en la
   configuración de Brevo (D-76).
5. **Añadir `BREVO_API_KEY` y las variables de correo** a
   `/opt/puntoclaro/.env.produccion` (paso 4) y verificar la sintaxis con la
   orden del paso 4.4 desde `/opt/puntoclaro/app`:
   ```bash
   cd /opt/puntoclaro/app
   VERSION=comprobacion docker compose -f docker-compose.produccion.yml --env-file /opt/puntoclaro/.env.produccion config --quiet
   ```

#### 5. Publicar una versión (en cada publicación)

El código de la V7 vive en `develop` y cada versión publicada se etiqueta
sobre `main`. Todos los `merge`, `push` y etiquetas los hace la responsable
(en las tareas **[R]**, el agente para y avisa hasta que confirmes que está
hecho).

Antes de conectarte al servidor (`ssh puntoclaro`), desde tu equipo (en
PowerShell, sin cambiar de rama) sube `develop`, actualiza `main` en GitHub,
crea la etiqueta sobre `develop` y súbela:

```powershell
git push origin develop
git push origin develop:main
git tag <etiqueta> develop
git push origin <etiqueta>
```

> **Si GitHub rechaza el push a `main`** por no ser avance rápido, **para y
> pregúntame** antes de hacer ningún otro `merge` o `rebase`. Para poner al día
> tu `main` local sin cambiar de rama: `git fetch origin main:main`.

Luego, en el servidor, entra en `/opt/puntoclaro/app` y lanza todas las
órdenes de Compose con `--env-file /opt/puntoclaro/.env.produccion` y
`VERSION=<etiqueta>`:

```bash
cd /opt/puntoclaro/app
```

1. **Situarse en la etiqueta:**

   ```bash
   git fetch --tags
   git checkout <etiqueta>
   ```

2. **Construir las tres imágenes de la versión** (`web`, `api` y `migrador`):

   ```bash
   VERSION=<etiqueta> docker compose -f docker-compose.produccion.yml --env-file /opt/puntoclaro/.env.produccion --profile migracion build
   ```

3. **Si la versión trae migraciones nuevas** (en la V8 hay dos migraciones nuevas,
   la 24 y la 25):
   - **Paso previo obligatorio antes de la primera publicación de la V8:**
     1. Da de baja las dos cuentas de prueba de producción desde la propia
        aplicación (`https://puntoclaro.es`).
     2. Comprueba en el editor SQL de la consola de Neon que no queda ninguna
        cuenta:
        ```sql
        SELECT count(*) FROM f_usuario;
        ```
        Debe devolver `0`. Si devuelve cualquier otro valor, **detente aquí** y no sigas con la copia ni con el migrador hasta aclararlo.
   - Haz la **copia antes de migrar** del paso 7 (rama de Neon y volcado externo).

4. **Ejecutar el migrador** (`run --rm`, nunca `prisma migrate reset`):

   ```bash
   VERSION=<etiqueta> docker compose -f docker-compose.produccion.yml --env-file /opt/puntoclaro/.env.produccion run --rm migrador
   ```

   Si falla, **detente aquí**: la versión anterior sigue en marcha. Si la
   migración quedó a medias, restaura la copia del paso 7.

5. **Levantar la nueva versión:**

   ```bash
   VERSION=<etiqueta> docker compose -f docker-compose.produccion.yml --env-file /opt/puntoclaro/.env.produccion up -d
   ```

6. **Comprobar que está publicada** (hasta que `/api/health/ready` responda
   `200`, la versión no se da por publicada):

   ```bash
   VERSION=<etiqueta> docker compose -f docker-compose.produccion.yml --env-file /opt/puntoclaro/.env.produccion ps
   curl -fsS https://puntoclaro.es/api/health/ready
   ```

7. **Limpiar imágenes antiguas** conservando las dos últimas versiones:

   ```bash
   docker image ls 'puntoclaro-*'
   docker image rm puntoclaro-api:<etiqueta_antigua> puntoclaro-web:<etiqueta_antigua> puntoclaro-migrador:<etiqueta_antigua>
   ```

8. **Cargar las cuentas de demostración (solo en la primera publicación de la V8, `v1.2.0-rc.1`, o si cambian las cuentas; D-82):**
   1. En el servidor, copia la plantilla fuera del clon, restringe sus permisos
      a `600`, rellena los datos y contraseñas de las cuatro cuentas
      (`example.com`) y comprueba el resultado:
      ```bash
      cp /opt/puntoclaro/app/demostracion.example.json /opt/puntoclaro/demostracion.json
      chmod 600 /opt/puntoclaro/demostracion.json
      nano /opt/puntoclaro/demostracion.json
      ls -l /opt/puntoclaro/demostracion.json
      ```
      Debe mostrar `-rw-------` perteneciente a `despliegue`.
   2. Lanza la carga con la imagen del migrador de la versión publicada:
      ```bash
      cd /opt/puntoclaro/app
      VERSION=<etiqueta> docker compose -f docker-compose.produccion.yml \
        --env-file /opt/puntoclaro/.env.produccion run --rm \
        -v /opt/puntoclaro/demostracion.json:/datos/demostracion.json:ro \
        -e DEMOSTRACION_FICHERO=/datos/demostracion.json \
        migrador pnpm --filter api demostracion
      ```
   3. **Cómo se comprueba:** termina con código `0` mostrando el resumen de las
      cuatro cuentas cargadas (sin contraseñas), y al entrar en
      `https://puntoclaro.es` con una de ellas se ven movimientos desde enero
      de 2026.

9. **Comprobar un envío real de Brevo (en la primera publicación de la V8, `v1.2.0-rc.1`, si cambia la configuración de correo o si cambian las plantillas de los correos; CE-027, D-76):**
   1. Date de alta en `https://puntoclaro.es` con un correo real tuyo.
   2. Comprueba que llega el correo de verificación con remitente «Punto Claro»
      `<no-responder@puntoclaro.es>`, el texto esperado y, en las cabeceras del
      mensaje recibido («Mostrar original» en Gmail o equivalente), que DKIM y
      DMARC aparecen superados (`PASS`).
   3. Comprueba si el enlace llega reescrito por Brevo: antes de abrirlo,
      mira a qué dominio apunta (por ejemplo, pasando el cursor sobre el botón
      o revisando la dirección del enlace en el cuerpo): si apunta a un dominio
      de seguimiento de Brevo en lugar de `https://puntoclaro.es/verificar#…`,
      llega reescrito. Ábrelo igualmente y verifica que la redirección conserva
      el fragmento (`#...`) y completa el acceso. **Si la redirección pierde el
      fragmento, detente aquí** (D-76).
   4. Comprueba también la recuperación de contraseña y da de baja la cuenta de
      prueba al terminar.

#### 6. Volver a la versión anterior

Desde `/opt/puntoclaro/app`:

1. **Si la versión nueva no cambió el esquema** (o la anterior es compatible):

   ```bash
   cd /opt/puntoclaro/app
   git checkout <etiqueta_anterior>
   VERSION=<etiqueta_anterior> docker compose -f docker-compose.produccion.yml --env-file /opt/puntoclaro/.env.produccion up -d
   ```

   - **Caso concreto de la V8 (`v1.2.0-rc.1` / `v1.2.0` → `v1.1.0`):** las
     migraciones 24 y 25 solo añaden columnas y una tabla nueva, por lo que
     `v1.1.0` es compatible con el esquema y puedes volver con las órdenes de
     este punto 1 sin restaurar la copia (salvo si la migración falló a medias
     o hay datos afectados, en cuyo caso aplica el punto 2).
   - **Advertencia sobre la vuelta atrás en la V8:** mientras esté en marcha
     `v1.1.0`, las cuentas sin verificar creadas con la V8 podrán entrar sin
     verificar su correo, y todas las cuentas nuevas que se creen durante
     `v1.1.0` quedarán con `correo_verificado_en` a `NULL`. **Si después se
     vuelve a publicar la V8**, el borrado diario eliminará con todos sus
     movimientos cualquier cuenta con `correo_verificado_en` a `NULL` que tenga
     más de 7 días desde su alta; por ello, antes de volver a publicar la V8
     haz obligatoriamente la copia del paso 7 y decide cómo tratar esas cuentas.

2. **Si la versión nueva migró la base** y la versión anterior **no es compatible**
   con el esquema nuevo, restaura primero la copia de D-61 (paso 7) antes de
   levantar `<etiqueta_anterior>`.

3. **Comprobar:**

   ```bash
   curl -fsS https://puntoclaro.es/api/health/ready
   ```

   **Nunca** ejecutes `prisma migrate reset`.

#### 7. Copia antes de migrar y restauración (D-61, Principio X)

> **Aviso de privacidad:** los volcados contienen datos personales reales de las
> personas usuarias. Guárdalos cifrados o en un lugar con el mismo cuidado que
> tu gestor de contraseñas, y bórralos cuando dejen de ser necesarios.

**Antes de migrar producción:**

1. **Rama de Neon:** en la consola de Neon, crea la rama
   `copia-antes-<etiqueta>` desde la rama de producción. (Cuando publiques la
   versión siguiente y todo funcione, borra la rama de copia anterior para no
   acumular ramas.)
2. **Volcado externo (`pg_dump -Fc`)** desde tu equipo (fuera del repositorio).

   > **Aviso:** el fichero `.dump` contiene **datos personales de producción** y
   > **nunca debe crearse dentro de la carpeta del repositorio**. Crea y entra
   > primero en una carpeta aparte:
   >
   > ```powershell
   > New-Item -ItemType Directory -Force "$env:USERPROFILE\copias-puntoclaro"
   > Set-Location "$env:USERPROFILE\copias-puntoclaro"
   > ```
   > *(En bash: `mkdir -p ~/copias-puntoclaro && cd ~/copias-puntoclaro`.)*

   - En **PowerShell** (usando tu variable de entorno `NEON_PROD_URL_UNPOOLED`
     sin pegar la cadena):
     ```powershell
     docker run --rm -v "${PWD}:/copia" -e DATABASE_URL_UNPOOLED=$env:NEON_PROD_URL_UNPOOLED postgres:17 sh -c 'pg_dump -Fc -f "/copia/copia-antes-<etiqueta>.dump" "$DATABASE_URL_UNPOOLED"'
     ```
     Alternativa con variable temporal en la sesión si no la tienes definida:
     ```powershell
     $env:DATABASE_URL_UNPOOLED = "<CADENA_DIRECTA_NEON_PRODUCCION>"
     docker run --rm -v "${PWD}:/copia" -e DATABASE_URL_UNPOOLED postgres:17 sh -c 'pg_dump -Fc -f "/copia/copia-antes-<etiqueta>.dump" "$DATABASE_URL_UNPOOLED"'
     Remove-Item Env:DATABASE_URL_UNPOOLED
     ```
   - En **bash**:
     ```bash
     export DATABASE_URL_UNPOOLED="<CADENA_DIRECTA_NEON_PRODUCCION>"
     docker run --rm -v "$(pwd):/copia" -e DATABASE_URL_UNPOOLED postgres:17 sh -c 'pg_dump -Fc -f "/copia/copia-antes-<etiqueta>.dump" "$DATABASE_URL_UNPOOLED"'
     unset DATABASE_URL_UNPOOLED
     ```

**Cómo restaurar:**

- **Con la rama de Neon:** en la consola de Neon, usa *Restore branch* sobre la
  rama de producción eligiendo `copia-antes-<etiqueta>`.
- **Con el volcado (`pg_restore --clean`)** en una base nueva y vacía creada
  solo para la prueba dentro del contenedor local `app-gastos-db` (nunca en
  Neon).

  > **Aviso:** restaurar con `--clean` sobre tu base de desarrollo (`gastos`)
  > **borra sus datos**. Usa siempre una base aparte (`copia_prueba`) y
  > bórrala al terminar.

  1. **Crear la base de prueba vacía** (en el contenedor `app-gastos-db` de
     `docker compose up -d`):

     ```bash
     docker exec app-gastos-db sh -c 'createdb -U "$POSTGRES_USER" copia_prueba'
     ```

  2. **Situarse en la carpeta de copias y restaurar el volcado en `copia_prueba`**
     (se filtra `pg_attver`, un parámetro interno de Neon que el `postgres:17`
     estándar no usa, y se evita anidar comillas para que funcione en PowerShell 5.1):

     ```powershell
     New-Item -ItemType Directory -Force "$env:USERPROFILE\copias-puntoclaro"
     Set-Location "$env:USERPROFILE\copias-puntoclaro"
     docker cp copia-antes-<etiqueta>.dump app-gastos-db:/tmp/copia.dump
     docker exec app-gastos-db sh -c 'pg_restore --clean --if-exists --no-owner -f - /tmp/copia.dump | grep -v pg_attver | psql -v ON_ERROR_STOP=1 -U $POSTGRES_USER -d copia_prueba'
     ```

  3. **Comprobar las cuentas en la copia local** y ejecutar **la misma consulta
     en producción desde el editor SQL de la consola de Neon** para comparar:

     ```powershell
     "SELECT (SELECT count(*) FROM _prisma_migrations) AS migraciones, (SELECT count(*) FROM d_categoria) AS categorias, (SELECT count(*) FROM f_usuario) AS usuarios, (SELECT count(*) FROM f_movimiento) AS movimientos;" | docker exec -i app-gastos-db sh -c 'psql -U $POSTGRES_USER -d copia_prueba'
     ```

     Consulta equivalente para el editor SQL de Neon:

     ```sql
     SELECT count(*) AS migraciones FROM _prisma_migrations;
     SELECT count(*) AS categorias FROM d_categoria;
     SELECT count(*) AS usuarios FROM f_usuario;
     SELECT count(*) AS movimientos FROM f_movimiento;
     ```

  4. **Borrar la base de prueba y el fichero temporal del contenedor:**

     ```bash
     docker exec app-gastos-db rm -f /tmp/copia.dump
     docker exec app-gastos-db sh -c 'dropdb -U "$POSTGRES_USER" copia_prueba'
     ```

#### 8. Comprobaciones desde fuera (CE-024 y RF-238)

Desde tu equipo local (en PowerShell usa `curl.exe`):

1. **Redirecciones (`http` → `https` y `www` → sin `www` conservando la ruta):**

   ```bash
   curl.exe -I http://puntoclaro.es/ruta-prueba
   curl.exe -I https://www.puntoclaro.es/ruta-prueba
   ```

   Ambas deben responder `301` o `308` hacia `https://puntoclaro.es/ruta-prueba`.

2. **Certificado, HSTS y ausencia de versiones (`Server`, `Via`, `X-Powered-By`):**

   ```bash
   curl.exe -I https://puntoclaro.es/
   curl.exe -I https://puntoclaro.es/api/health
   ```

   La portada debe responder `200`, incluir `Strict-Transport-Security: max-age=31536000`
   y **no** mostrar `Server`, `Via`, `X-Powered-By` ni versiones.

3. **Puertos y SSH:** desde fuera solo deben responder los puertos `22`, `80` y
   `443`, y un intento SSH con contraseña o como `root` debe rechazarse.

   En **PowerShell** (Windows):

   ```powershell
   # Puertos que deben responder (TcpTestSucceeded : True)
   22, 80, 443 | ForEach-Object { Test-NetConnection -ComputerName <IP_DEL_VPS> -Port $_ }

   # Puertos habituales que deben estar cerrados (TcpTestSucceeded : False)
   3000, 5432, 8080 | ForEach-Object { Test-NetConnection -ComputerName <IP_DEL_VPS> -Port $_ }

   # SSH con contraseña o como root debe rechazarse (Permission denied)
   ssh -o PubkeyAuthentication=no -o PasswordAuthentication=yes despliegue@<IP_DEL_VPS>
   ssh -o PubkeyAuthentication=no -o PasswordAuthentication=yes root@<IP_DEL_VPS>
   ```

#### 9. Activar IPv6 (al final de T354)

Solo después de tener la aplicación publicada y comprobada en IPv4 (al final de
T354):

1. **Comprobar la dirección IPv6 en el servidor** (`ssh puntoclaro`):

   ```bash
   ip -6 addr
   ```

   Identifica **una dirección IPv6 global concreta** (`scope global`, sin
   `/64` al escribirla en DNS).

2. **Comprobar que `ufw` cubre IPv6:**

   ```bash
   grep '^IPV6=' /etc/default/ufw
   sudo ufw status verbose
   ```

   Debe mostrar `IPV6=yes` y reglas `ALLOW IN` para `22/tcp`, `80/tcp`, `443/tcp`
   y `443/udp` también en `(v6)`.

3. **Comprobar que Caddy escucha en IPv6 (`[::]:80` y `[::]:443`):**

   ```bash
   sudo ss -tlnp | grep -E ':80|:443'
   ```

   Debe aparecer escuchando en `[::]:80` y `[::]:443` (o `*:80` y `*:443` con
   soporte dual).

4. **Comprobar que se llega desde una red con IPv6** (por ejemplo, desde una red
   con conectividad IPv6 antes de tocar el DNS):

   ```powershell
   curl.exe -6 --resolve puntoclaro.es:443:[<IPv6_CONCRETA_DEL_VPS>] -I https://puntoclaro.es/
   ```

   Debe responder `200` con certificado válido. Si tu conexión actual no tiene
   IPv6, `curl.exe -6` fallará con `Couldn't connect` y eso **no** indica un
   fallo del servidor; puedes probar compartiendo los datos del móvil si tu
   operador da IPv6. Si no hay ninguna red con IPv6 disponible, **no crees** los
   registros `AAAA` y déjalo como pendiente.

5. **Solo si todo lo anterior sale bien:**
   - Crea en DonDominio los registros `AAAA` para `@` (`puntoclaro.es`) y `www`
     (`www.puntoclaro.es`) apuntando a **esa dirección IPv6 concreta** (no el
     bloque `/64`) con **TTL de 10 minutos**.
   - Comprueba la resolución y de nuevo la web con candado por IPv6:

     ```powershell
     Resolve-DnsName -Name puntoclaro.es -Type AAAA
     Resolve-DnsName -Name www.puntoclaro.es -Type AAAA
     curl.exe -6 -I https://puntoclaro.es/
     ```

   - **Si algo falla** en cualquiera de los pasos anteriores, **no crees** los
     registros `AAAA` (o **bórralos** si ya los habías creado) y déjalo como
     pendiente.

#### 10. Qué hacer si…

- **El certificado de Let's Encrypt no se emite:** verifica que `puntoclaro.es` y
  `www.puntoclaro.es` resuelven a `<IP_DEL_VPS>`, que `ufw` permite `80/tcp` y
  `443/tcp`, y que `DOMINIO` y `CORREO_ACME` son correctos en
  `/opt/puntoclaro/.env.produccion`. Revisa los registros con:
  `VERSION=<etiqueta> docker compose -f docker-compose.produccion.yml --env-file /opt/puntoclaro/.env.produccion logs caddy`.
- **La migración falla:** si falló antes de aplicar cambios, la versión anterior
  sigue en marcha; si quedó a medias, restaura la copia del paso 7 (rama de Neon
  o volcado) y revisa la salida antes de reintentar. **Nunca** ejecutes
  `prisma migrate reset`.
- **La API no arranca:** revisa sus registros (`... logs api`); lo habitual es
  que falte una variable obligatoria en `/opt/puntoclaro/.env.produccion` o que
  `DATABASE_URL` sea incorrecta. Si ocurre tras actualizar de versión, vuelve a
  la anterior (paso 6).
- **El disco se llena:** comprueba el espacio con `df -h`, borra las imágenes
  antiguas conservando las dos últimas versiones (`docker image ls 'puntoclaro-*'`
  y `docker image rm ...`) y, si hace falta, limpia la caché de construcción
  (`docker builder prune`). Los registros de los contenedores ya están acotados
  a `10m` y 3 ficheros.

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
├── docker-compose.db.yml         Servicio db común (sin puertos)
├── docker-compose.yml            Composición de desarrollo (publica el puerto de db)
├── docker-compose.completo.yml   Composición completa en local (V3)
├── docker-compose.produccion.yml Composición de producción con Caddy (V7)
├── .env.produccion.example       Plantilla de secretos de producción (V7)
├── scripts/
│   └── demo-video/               Guion, montaje y procedimiento de los clips de «Descubre Punto Claro» (8.1)
└── despliegue/                   Caddyfile y recuperación automática (V7)
```

---

## Documentación

La planificación vigente es la de la V8, en `specs/008-gastos-V8/`. **Es
vinculante, no orientativa.** Desde la V3, `spec.md`, `research.md` y `plan.md`
solo recogen los cambios sobre la versión anterior, y lo que no mencionan sigue
vigente en la versión más reciente que lo tocó. La de `specs/001-gastos-v1/`
queda como histórico.

| Documento | Dónde | Contenido |
|---|---|---|
| `specs/constitution.md` | Común | Diez principios no negociables, comunes a todas las versiones (1.4.0) |
| `spec.md` | V8, sobre la V7 a la V2 | Qué hace el sistema: historias, requisitos, reglas de negocio y criterios de éxito |
| `plan.md` | V8, sobre la V7 a la V2 | Cómo se construye: dónde va cada cambio, dependencias y verificación contra la constitución |
| `research.md` | V2 a V8 | Por qué: 83 decisiones técnicas (D-01 a D-83) con sus alternativas descartadas |
| `data-model.md` | **V8, completo** | Esquema completo: tablas, claves, índices, vista, cascadas y migraciones (incluidas 24 y 25) |
| `contracts/openapi.yaml` | **V8, completo** | Contrato completo de la API (8.0.0) |
| `tasks.md` | V8 | 44 tareas, de T382 a T425, con dependencias y criterios de terminación |
| `decisiones-previas.md` | V2 a V8 | Las decisiones de producto de las que salen los requisitos |
| `categorias_gastos.json`, `categorias_ingresos.json` | V2 | El catálogo de categorías del sistema |
| `specs/001-gastos-v1/diagrams/Diagrama de flujo tokens.md` | V1 | Ciclo completo de la sesión, con todos sus caminos. Sin cambios desde la V1 |

Lo que se ha pospuesto a versiones futuras, con su motivo, está en
`specs/009-gastos-V9/pendientes-futuras-versiones.md`.

En la raíz, además:

- **`AGENTS.md`** — qué debe saber un agente de IA antes de tocar nada.
- **`CONVENTIONS.md`** — idioma, nomenclatura, estructura y estilo.
- **`DESIGN.md`** — sistema de diseño de la interfaz, versión 3.6.0: tokens,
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
