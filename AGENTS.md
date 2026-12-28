# AGENTS.md

Instrucciones para cualquier agente de IA que trabaje en este repositorio.
**Léelas enteras antes de escribir o modificar una sola línea de código.**

---

## El proyecto en un párrafo

Aplicación web de control de gastos e ingresos personales, de uso principalmente
móvil. Monorepo con tres paquetes: una API en NestJS, un frontend en Angular y
un paquete de tipos compartidos. PostgreSQL alojado en Neon. El proyecto se ha
planificado siguiendo *spec-driven development*.

**Se está construyendo la V8.** Su documentación está en `specs/008-gastos-V8/`
y **es vinculante**, no orientativa. **La V8 prepara Punto Claro para abrirlo a
personas usuarias** (DP-153): las cuentas nuevas **verifican el correo** antes
de entrar y las que no lo hacen se borran a los 7 días; quien olvida la
contraseña la **recupera por correo**; los correos se envían con **Brevo**.
Añade **cuatro cuentas de demostración**, el **foco de los campos en una sola
línea** y los registros `AAAA` de **IPv6**. **Toca el paquete compartido, el
esquema (migraciones 24 y 25), la API, la web, los ficheros de ejemplo del
entorno y el `README.md`. Cambia el contrato y el esquema.**

**La V8 está publicada como `v1.2.0`** en `https://puntoclaro.es`. Sus
migraciones fueron las primeras que se aplicaron sobre una base con datos
reales: solo añadían, y antes hubo copia (Principio X).

**Ahora se construye la ampliación 8.1** (`spec.md` 8.1.0, DP-174 a DP-179,
fases 54 y 55): el enlace **«Descubre Punto Claro»** de la portada lleva a una
vista pública (`/descubre`) con **cuatro pestañas**, cada una con un **clip de
8 a 12 segundos, sin sonido**, en bucle dentro de la imagen de un teléfono. Los
clips se graban con `playwright-cli` y se montan con `ffmpeg`, a partir de un
guion versionado en `scripts/demo-video/`, con la cuenta de demostración de la
asalariada. **La primera versión (un vídeo de 30 segundos con música en una
ventana) se descartó (DP-179):** T431 retira lo que quedó en el código. **Solo
toca la web, `scripts/demo-video/` y la documentación: ni la API, ni el
contrato, ni el esquema.** Se publica como `v1.3.0-rc.1` y,
comprobada, `v1.3.0`, junto con las correcciones de los menores M-14 a M-21.

**Parte de la V8 la ejecuta la responsable, no tú** (DP-139, S-09, S-11): crea
la cuenta de Brevo y autentica el dominio en DonDominio, guarda los secretos, da
de baja las cuentas de prueba, hace la copia, publica, escribe las contraseñas
de demostración y carga la demostración en producción, hace la observación de
CE-001 y crea los `AAAA`. Tú escribes el código, las migraciones, el script de
demostración y el procedimiento, y compruebas desde fuera lo que se puede. **No
tienes acceso al servidor, a Brevo ni a los secretos de producción**, y no
debes pedirlos. En `tasks.md` esas tareas llevan **[R]**.

**Los documentos de la V8 siguen dos formas** (DP-70):

- **`spec.md`, `research.md` y `plan.md` solo recogen lo que cambia.** Cada
  uno declara como base el de la V7 (`specs/007-gastos-V7/`), que se apoya en
  el de la V6, y así hasta la V2. **Lo que la V8 no menciona sigue vigente** en
  la versión más reciente que lo tocó, y es igual de vinculante. **Donde la V8
  dice algo, manda.**
- **`contracts/openapi.yaml` es el de la V8** (`specs/008-gastos-V8/`),
  completo: sustituye al de la V6, que queda como histórico.
- **`data-model.md` es el de la V8** (`specs/008-gastos-V8/`), completo:
  sustituye al de la V5, que queda como histórico.
- **`DESIGN.md`** es uno solo, en la raíz y completo: la 8.1 lo deja en la
  versión 3.7.0.
- Los catálogos JSON siguen siendo los de la V2.

La de `specs/001-gastos-v1/` queda como histórico, salvo el diagrama de flujo de
tokens, que sigue vigente. La constitución, común a todas las versiones, está en
`specs/constitution.md`.

---

## Stack

**No supongas nada de esta tabla.** Varias de estas elecciones se apartan de lo
que es habitual por defecto, y están razonadas en `research.md`.

| Ámbito | Elección | Versión |
|---|---|---|
| Lenguaje | TypeScript, `strict` | 5.x |
| Entorno | Node.js | 22 LTS |
| Gestor del monorepo | **pnpm workspaces** | 10.x |
| Backend | **NestJS** | 11 |
| Acceso a datos | **Prisma** | 6.x |
| Base de datos | PostgreSQL en Neon | 17 |
| Frontend | **Angular 21**, componentes independientes, **zoneless** | 21 |
| Estado del frontend | **Signals y servicios**, sin biblioteca de estado | — |
| Formularios | **Formularios reactivos**, no Signal Forms | — |
| Estilos | **Tailwind CSS**, mobile-first, tokens de `DESIGN.md` | 4 |
| Desplegable y calendario | **`@spartan-ng/brain`** (sin estilo) sobre `@angular/cdk`, con componentes propios | 1.9.0 / 21 |
| Iconos | **Phosphor**, peso regular, **copiados** como SVG a una constante | — |
| Tipografía | **Plus Jakarta Sans**, servida por la aplicación | — |
| Gráficos | **Apache ECharts** con **`ngx-echarts`**, en SVG, importado por piezas desde `echarts/core` y cargado bajo demanda | 6.1.0 / 21.0.0 |
| Proceso programado | **`@nestjs/schedule`**, dentro de la API, en hora de España | 12.0.4 |
| Ficheros Excel | **`write-excel-file`**, solo en la API, desde `write-excel-file/node` | 4.1.4 |
| Pruebas | **Vitest** en ambos lados, más Supertest | — |
| Hasheado | **argon2id** | — |
| Empaquetado | Docker, multietapa | — |
| Producción | **Docker Compose** en un VPS de Contabo (Ubuntu 24.04), sin Kubernetes | — |
| HTTPS y entrada | **Caddy**, imagen oficial de Docker, con certificado de Let's Encrypt | `2.11.x-alpine`, exacta (T347) |
| Instalación como aplicación | Manifiesto web, **sin service worker** | — |
| Correo transaccional | **Brevo**, por su **API REST con el `fetch` de Node**, sin SDK; en desarrollo y pruebas, transporte **simulado** | — (D-73, D-74) |
| Clips de «Descubre Punto Claro» | **Cuatro MP4 propios, sin sonido,** en `apps/web/public/videos/`, en un `<video>` nativo; grabados con **`playwright-cli`** y montado con **`ffmpeg`**, herramientas del equipo y no dependencias | — (D-84, D-85) |

### Lo que NO se usa, aunque sea lo habitual

| No uses | Motivo |
|---|---|
| `NgModule` | Angular 21 con componentes independientes. **Todo el material antiguo de Angular está desactualizado en esto** |
| `*ngIf`, `*ngFor` | Control de flujo nuevo: `@if`, `@for` con `track`, `@switch` |
| Karma, Jasmine | Angular 21 usa Vitest |
| `BehaviorSubject` para estado | Signals |
| NgRx u otra biblioteca de estado | Innecesaria a esta escala (D-12) |
| Angular Material | Tailwind con componentes propios (D-13) |
| Express, TypeORM, bcrypt, npm, Jest | NestJS, Prisma, argon2id, pnpm, Vitest |
| Angular 22 | La 21 es deliberada y está razonada (D-11) |
| Instalar una biblioteca de iconos | SVG de Phosphor **copiados** a la constante del frontend (D-23, D-37) |
| La capa de estilos de Spartan (`helm`) o su CLI | Solo `@spartan-ng/brain`, con los estilos de `DESIGN.md` (D-40) |
| `<select>` o `<input type="date">` nativos | `Selector` y `CampoFecha` de `shared/` (D-40, RF-199) |
| Google Fonts u otra fuente externa | Plus Jakarta Sans servida desde `public/fuentes/` (D-38) |
| Paginación por desplazamiento | Cursor sobre tres criterios (D-20, que sustituye a D-14) |
| Importar `echarts` entero, Chart.js, D3 u otra biblioteca de gráficos | Solo las piezas de `echarts/core` que fija D-44, a través del componente `Grafico` de `shared/` |
| `ngx-echarts` 22 | Exige Angular 22; se usa la 21.0.0 (D-44) |
| `setInterval`, `pg_cron` u otro planificador | `@nestjs/schedule` en `proceso-programado/` (D-45) |
| `exceljs`, SheetJS (`xlsx`) u otra biblioteca de Excel, también para leer ficheros en las pruebas | `write-excel-file` para escribir (D-49); las pruebas leen el `.xlsx` con `node:zlib` (`plan.md` §7) |
| Generar el Excel en el navegador | Lo genera la API y el navegador lo descarga (D-50) |
| Kubernetes, k3s, PaaS de contenedores o Cloud Run | Docker Compose en un VPS (DP-134) |
| nginx con certbot u otro gestor de certificados | Caddy (D-56) |
| `caddy:2`, `latest` u otra etiqueta móvil | La etiqueta exacta fijada en T347 (D-56) |
| Un service worker, también «mínimo» | La instalación funciona sin él (D-66). El funcionamiento sin conexión está fuera de alcance |
| `navigator.install()` | Experimental y en un solo motor (D-66) |
| El contenedor `autoheal` o montar el socket de Docker en un contenedor | El temporizador de `systemd` del servidor (D-58) |
| GitHub Actions o un registro de imágenes para publicar | Las imágenes se construyen en el VPS desde una etiqueta de Git (D-59) |
| El SDK `@getbrevo/brevo`, `nodemailer` o SMTP | Una llamada `fetch` a la API REST de Brevo (D-73) |
| Las plantillas guardadas en Brevo (`templateId`) | Funciones de la API con los textos de `DESIGN.md` §11.6 (D-81) |
| Mailpit u otro servidor de correo de pruebas | El transporte `simulado` (D-74) |
| Una cola de envíos o reintentos automáticos | Envío diferido sin reintentos; la persona pide otro enlace (D-73, D-78) |
| YouTube, Vimeo u otro servicio externo para los clips | El MP4 lo sirve la propia web: sin código, cookies ni datos de terceros (D-84) |
| Una biblioteca de reproductor (video.js, Plyr), de carrusel o de montaje (Remotion) | El `<video>` nativo, y el montaje con `ffmpeg` desde `scripts/demo-video/montar.mjs` (D-84, D-85) |
| Clips o animaciones en la propia portada, o una carpeta de `public/` con el nombre de una ruta (`public/demo/`) | La portada solo lleva el enlace; los clips viven en `/descubre` y sus ficheros en `public/videos/`: una carpeta llamada como una ruta la rompe en nginx (DP-179, D-84) |
| Sonido, música o rótulos en los clips | Sin sonido y sin rótulos: los textos van en la página (DP-179) |
| Editar un clip a mano o con un programa con interfaz | Se cambia el guion o `DESIGN.md` §8.32 y se vuelve a grabar y montar (D-85) |

---

## Regla número uno

> **No implementes nada que no tenga un requisito en `spec.md` y una tarea en
> `tasks.md`.**

Si al trabajar descubres que hace falta algo no especificado:

1. **Detente.** No lo implementes por tu cuenta.
2. Dilo explícitamente, indicando qué falta y por qué lo necesitas.
3. Espera a que se actualice la especificación.
4. Entonces impleméntalo.

Una funcionalidad que aparece en el código sin estar en la especificación es
alcance que nadie acordó, y convierte toda esta documentación en papel mojado.
Esto es el Principio VIII de la constitución.

**Esto aplica también a lo pequeño.** Un campo extra "porque viene bien", un
endpoint "que seguro hará falta", un botón de más. Si no está escrito, no se
hace.

---

## Qué leer y cuándo

«V8» es `specs/008-gastos-V8/`, «V7» es `specs/007-gastos-V7/`, «V6» es
`specs/006-gastos-V6/`, «V5» es `specs/005-gastos-V5/`, «V4» es
`specs/004-gastos-V4/`, «V3» es `specs/003-gastos-V3/` y «V2» es
`specs/002-gastos-V2/`.

| Documento | Dónde | Cuándo lo necesitas |
|---|---|---|
| `specs/constitution.md` | Común | **Siempre.** 10 principios no negociables, comunes a todas las versiones. **1.4.0:** el Principio III admite una única excepción, la celda de un importe en un fichero Excel, y el **Principio X** exige que las migraciones conserven los datos de las personas. La V8 no la cambia |
| `tasks.md` | V8 | Al empezar. Dice qué hacer, en qué orden y cuándo está hecho. Las tareas **[R]** las ejecuta la responsable |
| `spec.md` | V8, sobre la V7, la V6, la V5, la V4, la V3 y la V2 | Antes de implementar cualquier comportamiento. El qué y el porqué. Primero la V8; para lo que no cambia, la versión más reciente que lo tocó |
| `plan.md` | V8, sobre la V7, la V6, la V5, la V4, la V3 y la V2 | Para saber dónde va cada cosa, las variables nuevas, la publicación y quién hace qué |
| `research.md` | V2 (D-01 a D-28), V3 (D-29 a D-36), V4 (D-37 a D-43), V5 (D-44 a D-48), V6 (D-49 a D-55), V7 (D-56 a D-72) y V8 (D-73 a D-85; D-84 y D-85, de la 8.1, revisadas por DP-179) | Cuando te preguntes "¿por qué está hecho así?". Antes de proponer cambiarlo |
| `decisiones-previas.md` | V8 (DP-153 a DP-179; DP-174 a DP-179, de la 8.1), V7 (DP-132 a DP-152), V6 (DP-117 a DP-131), V5 (DP-95 a DP-116), V4 (DP-72 a DP-94), V3 (DP-52 a DP-71) y V2 (DP-01 a DP-51) | Cuando un requisito remita a una decisión `DP-NN` y necesites su detalle |
| `data-model.md` | **V8, completo** | Para cualquier cosa que toque la base de datos. Lo nuevo de la V8 (§5.1, §5.6, §11.4) va marcado. Los de la V5 y la V2 son histórico |
| `contracts/openapi.yaml` | **V8, completo** | Para cualquier endpoint. Es el contrato, no una sugerencia. Los de la V6, la V5 y la V2 son histórico |
| `categorias_gastos.json`, `categorias_ingresos.json` | V2 | Fuente del catálogo del sistema. Solo para la migración que lo carga |
| `specs/001-gastos-v1/diagrams/Diagrama de flujo tokens.md` | V1 | Para cualquier cosa relacionada con la sesión. Sin cambios desde la V1 |
| `CONVENTIONS.md` | Raíz | Nombres, estructura y estilo de código |
| `DESIGN.md` | Raíz | **Versión 3.7.0, vinculante para el frontend y completo.** Tokens (incluidos los colores de grupo de §3.3), marca y manifiesto (§2.2), componentes (§8; campos y foco en §8.12, el pie en §8.28, los pasos de instalación en §8.29, el aviso de acceso en §8.31 y **las pestañas de demostración y el contenido de los clips en §8.32**), pantallas (§9; portada en §9.5, «Descubre Punto Claro» en §9.10, inicio de sesión en §9.6, verificación y recuperación en §9.8, correos en §9.9), accesibilidad (§10; foco en §10.2), **textos exactos de la interfaz y de los correos (§11; los de la V8 en §11.6 y los de la 8.1 en §11.7)**, iconos (§12) y comportamiento responsive (§13). Su §15 es la guía para agentes |
| `README.md` | Raíz | **Su apartado 8 es el procedimiento de publicación** que sigue la responsable. La V8 le añade Brevo, el paso previo a migrar y la carga de demostración (T411) |
| `pendientes-futuras-versiones.md` | V8 | Solo como constancia de lo aplazado. No se implementa nada de ahí que no esté en `tasks.md` |
| `maquetas/` | V8 (`verificacion-y-recuperacion.html`), V7 (`instalar-y-pie.html`) y V4 | **Referencia, no vinculante.** Si contradicen a `DESIGN.md`, manda `DESIGN.md`. No se copia su código. No hay maquetas de la V5 ni de la V6 |
| `logotipo/` | V4 | El kit del logotipo; en `web/`, el manifiesto y los iconos que instala T339 |
| `REVIEW.md` | Raíz | **No es para ti**, salvo la lista de tu fase, que repasas en la autocomprobación (`construir-sesion` §4). El resto son las instrucciones del agente que revisa |

**Antes de proponer un cambio técnico, busca la decisión en `research.md`.** Las
85 decisiones están ahí con su alternativa descartada y su motivo: D-01 a D-28
en el de la V2, D-29 a D-36 en el de la V3, D-37 a D-43 en el de la V4, D-44 a
D-48 en el de la V5, D-49 a D-55 en el de la V6, D-56 a D-72 en el de la V7 y
D-73 a D-85 en el de la V8. D-14 y D-17 están sustituidas por D-20 y D-23; D-13
y D-23 tienen revisión en la V4; D-24 y D-26, en la V5; D-11, D-24, D-30, D-31 y
D-46, en la V6; D-29, D-30, D-45, D-53 y D-54, en la V7; y D-10, D-45, D-48,
D-53 y D-63, en la V8. Proponer la alternativa que ya se descartó, sin argumento
nuevo, es ruido.

---

## Líneas rojas

Estas cosas **nunca** se hacen. No son preferencias de estilo.

### Seguridad y datos

| Prohibido | En su lugar |
|---|---|
| Aceptar un identificador de usuario del cliente | Siempre el `sub` del token verificado |
| Guardar tokens en `localStorage` o `sessionStorage` | Cookies `HttpOnly`, que el frontend nunca lee |
| Usar `number` o `float` para un importe | `Decimal` en el backend, cadena en el API. **Única excepción en la API:** `celdaImporte`, al escribir la celda de un Excel (constitución 1.4.0, D-50) |
| Sumar o restar importes en el frontend o en un servicio, también para el balance, el «Resto», el «Sin categoría» del tablón o un porcentaje | Totales, balance, series, repartos, desglose y porcentajes calculados en SQL (D-24, D-46, D-51); el signo se añade sobre la cadena o en SQL |
| Mostrar un importe salido de convertir la cadena a número | Solo el componente de gráficos convierte a número, y solo para la geometría; lo que se lee (etiqueta, leyenda, tabla) sale de la cadena (D-44) |
| Devolver `403` ante un recurso ajeno | `404`, indistinguible de uno inexistente |
| Exponer `id_movimiento` o `id_recurrente` en una URL o una respuesta | `codPublico`, UUID v4 (D-21) |
| En un proceso sin sesión, mezclar datos de dos personas o aceptar de fuera a quién afecta | Cada escritura toma la persona del propio dato de origen (Principio I, 1.3.0) |
| Revelar que existe una categoría propia de otra persona | Tratarla como inexistente: `404` o `CATEGORIA_NO_VALIDA` |
| Devolver categorías propias por `GET /categorias` | Solo las del sistema; las propias, por `/categorias/propias` |
| Exponer trazas, SQL o nombres de tabla en una respuesta | Código, mensaje e identificador de correlación |
| Distinguir "correo no existe" de "contraseña incorrecta" | Un único código para ambos |
| Concatenar valores del cliente dentro de una cadena SQL | Siempre parámetros, incluso para números y para el cursor |
| Escribir un secreto en el repositorio | Variable de entorno y `.env.example` |
| Escribir una cadena de conexión de Neon, la clave de sesión de producción, **la clave de Brevo**, una contraseña o la IP del servidor en el repositorio, en el `.env`, en el `README.md` o en una constancia de `tasks.md` | Solo en `/opt/puntoclaro/.env.produccion`, en el servidor, que crea la responsable; en el repositorio, `.env.produccion.example` con valores ficticios (D-54, D-63) |
| Pedir a la responsable que pegue en la conversación un secreto, una cadena de conexión, la IP del servidor, **la clave de Brevo o una contraseña de demostración** | Escribe la orden con un marcador y que ella la complete en su terminal. Si te lo pega igualmente, no lo repitas ni lo escribas en ningún fichero, y díselo |
| **Abrir** el fichero de las cuentas de demostración (`demostracion.local.json` o el del servidor) | Contiene sus contraseñas, que escribe la responsable. Compruebas la carga con consultas a la base (T409, D-82) |
| Guardar en claro el secreto de un enlace de verificación o de recuperación | Solo su resumen SHA-256 (D-75, `data-model.md` §5.6) |
| Poner el secreto de un enlace en la ruta o en la consulta de una URL, o aceptarlo así | En el fragmento (`#…`) del correo, y en el cuerpo de un `POST` hacia la API (D-75) |
| Gastar un enlace al abrirlo, o en un `GET` | Solo con el `POST` que lanza la página. Abrir el enlace no gasta nada: un analizador de correo podría abrirlo antes (D-75) |
| Construir la URL de un correo con la cabecera `Host` de la petición | `URL_PUBLICA`, obligatoria (D-75) |
| Registrar un enlace, su secreto, el cuerpo de un correo, la clave de Brevo o el correo del destinatario | Tipo, resultado, `messageId` y correlación (D-73) |
| Que la recuperación revele si un correo tiene cuenta: por el texto, el estado, las cabeceras o **el tiempo** | `202` siempre, y responder **antes** de buscar la cuenta y de enviar (D-78, CE-026) |
| Decir que falta verificar el correo a quien no ha acertado la contraseña | Solo tras comprobarla; con la contraseña incorrecta, `CREDENCIALES_INVALIDAS` (RF-251) |
| Meter el nombre de la persona en el HTML de un correo sin escaparlo | Escaparlo siempre (D-81) |
| Enviar un correo real desde el desarrollo o las pruebas | `CORREO_TRANSPORTE=simulado` (RF-258, D-74) |
| Enviar un correo a una cuenta de demostración | Nunca: la recuperación responde igual y no envía nada (RF-261) |
| Poner el correo de la persona en una dirección de la web | En el estado de la navegación (`plan.md` §2.5) |
| Conectarte al servidor por SSH, o pedir acceso a él | La responsable ejecuta; tú preparas las órdenes y compruebas desde fuera (DP-139, S-09) |
| Sondear el servidor desde fuera (puertos, SSH) sin el visto bueno de la responsable | Pídeselo antes, en la tarea que lo necesita (en la V8, T414 y T422) |
| Publicar en producción un puerto que no sea el 80 o el 443 de Caddy | Solo `caddy` publica puertos: Docker se salta `ufw` (D-57, D-62) |
| Dar a Caddy el `.env.produccion` entero | Solo `DOMINIO` y `CORREO_ACME`, por interpolación (`plan.md` §3.1) |
| Escribir en un Excel un texto de la persona como fórmula | Siempre celda de texto, aunque empiece por `=` (RF-230) |
| Pedir, guardar o mostrar el sexo de la persona | Retirado en la V2 (DP-51) |

### Base de datos

| Prohibido | En su lugar |
|---|---|
| Modificar el esquema desde la consola de Neon o con SQL suelto | Siempre una migración versionada |
| Ejecutar `prisma migrate reset` sin preguntar | **Pregunta siempre antes.** Borra todos los datos. **No se usa contra Neon en ningún caso:** producción tiene datos reales |
| Una migración de la V8 que no sea la 24 o la 25, o que marque, borre o modifique filas | Solo las dos de `data-model.md` §11.4, y solo añaden: ninguna marca cuentas como verificadas ni las borra (DP-165, Principio X). Si una tarea parece necesitar otra, para y señálalo |
| Tocar Neon desde tu equipo, o tocar la base de desarrollo de Neon | Neon producción solo la toca la API publicada y la responsable desde el servidor y la consola de Neon (T413, T414, T416). Todo lo demás, también el ensayo de T410 y la carga de demostración en local, contra el PostgreSQL local (DP-126) |
| Restaurar una copia de producción en Neon para comprobarla | En el PostgreSQL local de Docker (D-61, CE-021). El volcado tiene datos personales: se borra o se guarda con cuidado |
| Migrar producción sin la copia previa, o con las cuentas de prueba sin dar de baja | Rama de Neon y volcado antes de cada migración con datos reales (Principio X, D-61); en la V8, antes, la baja de las dos cuentas de prueba con la aplicación (T413, DP-165) |
| Borrar las cuentas sin verificar con una sola sentencia, o tocar una verificada o de demostración | Una a una, cada una en su transacción, con la condición repetida en el borrado (D-80, `data-model.md` §5.1) |
| Que la carga de demostración toque otra cuenta, o siga si uno de sus correos es de una cuenta normal | Solo sus cuatro cuentas, en una transacción; se detiene sin cambiar nada (D-82) |
| Calcular la caducidad de un enlace o los límites de envío con la hora de la API | `now()` de la base (D-75, D-79) |
| Gastar un enlace en dos pasos (leer y después marcar) | Una sola sentencia `UPDATE … RETURNING` (D-75) |
| Lanzar las pruebas automáticas contra Neon | Siempre contra la base local: crean y borran datos, y una crea y elimina una base entera (DP-126) |
| Una migración que destruya, reasigne o altere datos de personas sin una decisión documentada | Principio X (1.4.0). Antes de migrar una base con datos reales, una copia desde la que restaurar |
| Buscar huecos para generar movimientos de un recurrente | El proceso avanza desde `generado_hasta` (`data-model.md` §5.5): un movimiento que la persona borra no vuelve |
| Borrar físicamente un recurrente terminado o eliminado | Se conserva con su estado; solo la baja de la cuenta lo borra (DP-107) |
| Calcular «hoy» del proceso con la zona del servidor o con `Date` | `(now() AT TIME ZONE 'Europe/Madrid')::date` desde la base, y fechas como cadena `YYYY-MM-DD` (D-47) |
| Editar una migración ya aplicada | Una migración nueva |
| Renumerar códigos de categoría | Son permanentes. La V2 los renumeró **una vez**, en la migración 19, sobre una base sin movimientos. El orden lo da la columna `orden` |
| Actualizar `created_at` en una edición | Es inmutable. Para eso está `updated_at` |
| Escribir en categorías propias sin bloquear a la persona | Transacción con `SELECT … FOR NO KEY UPDATE` sobre su fila de `f_usuario` (D-26) |

### Herramientas

| Prohibido | En su lugar |
|---|---|
| `npm install` o `yarn` | `pnpm`. El repositorio usa pnpm workspaces |
| Añadir una dependencia sin decirlo | Propónla, explica qué resuelve, espera confirmación |
| Crear un segundo `.env` dentro de `apps/api/` | **Uno solo, en la raíz.** Si NestJS o Prisma no lo encuentran, se les configura la ruta, no se duplica el fichero |
| Redeclarar en el frontend un tipo que ya existe en el backend | Impórtalo de `packages/shared` |
| Actualizar Angular a la versión 22 | Se usa la 21 deliberadamente. Está en `research.md` D-11 |
| Mover o renombrar ficheros copiándolos | `git mv`, para conservar el historial (`gastos/` pasa a `movimientos/`) |
| Renombrar y reescribir un fichero en el mismo commit | El `git mv` va en un commit propio, sin tocar el contenido; la adaptación, en el siguiente commit de la misma tarea. Si no, Git no lo reconoce como renombrado y `git log --follow` pierde el historial |
| Actualizar Spartan, el CDK, Tailwind, ECharts, `ngx-echarts`, `@nestjs/schedule` o `write-excel-file` de pasada | Versiones exactas (D-39, D-40, D-44, D-45, D-49). Una actualización es una decisión propia, que se propone |
| Devolver la CLI de Prisma a la imagen de la API, o migrar al arrancar la API | La etapa `migrador` aparte (D-31, D-53) |
| Que el proceso programado se ejecute en las pruebas e2e | `PROCESO_PROGRAMADO_ACTIVO=false` en las pruebas; los métodos se prueban llamándolos con un «hoy» fijado (D-48) |
| Que las pruebas e2e usen otro transporte de correo que el simulado | `CORREO_TRANSPORTE=simulado`; las pruebas leen los correos del transporte (D-74) |
| Hacer `git push` o crear y subir etiquetas | Los hace la responsable, también las de publicación (`v1.3.0-rc.1`…) |
| Grabar los clips con otra cuenta que una de demostración, o dejar en él otra pestaña, la barra de direcciones o un dato que no sea de demostración | Solo la cuenta de demostración de la asalariada (en euros), en local, con la sesión que guarda la responsable (RF-266, D-85) |
| Que la comprobación de salud de Docker consulte la base (`/api/health/ready`) | `/api/health`, para que Neon pueda suspenderse (D-67). `/ready` solo al publicar |
| Simular el cuelgue de la API con `kill` desde dentro del contenedor | `docker kill --signal=STOP` desde fuera: el núcleo no entrega la señal al proceso 1 desde dentro (D-58) |
| Cambiar `TRUST_PROXY` en la composición completa local | Sigue en `1`; en producción, `2` (D-65) |

### Diseño

| Prohibido | En su lugar |
|---|---|
| Usar un token heredado (`surface`, `primary`, `tertiary`, `on-surface`…) | Los tokens de `DESIGN.md` (`lienzo`, `tinta`, `texto-2`…). Los heredados se retiraron en la V4 (T261) |
| Valores arbitrarios (`text-[13.5px]`, `bg-[#0E3F4A]`) | Los tokens, por nombre (`DESIGN.md` §14) |
| Escribir colores en TypeScript para un gráfico | Leerlos de las variables CSS del tema (D-44) |
| Usar un color de grupo fuera de «Análisis por grupo» | Solo allí, como excepción expresa (`DESIGN.md` §3.2, §3.3) |
| Animar un gráfico | Sin animación (`DESIGN.md` §16) |
| Copiar HTML o CSS de `maquetas/` | Implementar según `DESIGN.md` con los componentes de `shared/` |
| Cambiar las direcciones de las ventanas | Rutas hijas de la ruta de diseño (D-41, RF-194); las de «Mis recurrentes», en `plan.md` §2.4 |
| Cerrar una ventana al pulsar en el velo | Solo con cerrar, Escape o Atrás (RF-195) |
| Convertir fechas con `toISOString()` | La conversión local de `shared/fechas.ts`, sin pasar por UTC (D-40) |
| Mostrar «Cuentas claras» en cualquier sitio | «Punto Claro» (RF-188) |
| Calcular en el cliente las ventanas de «Análisis» con `Date` y UTC | `shared/ventanas-analisis.ts`, con el día del dispositivo (RN-026, D-46, D-52) |
| Guardar el periodo de «Análisis» en la dirección, en `localStorage` o en `sessionStorage` | Solo el tablón lleva tipo y periodo en su dirección (RF-222, RF-225, D-52) |
| Usar un color de grupo en el tablón de detalle | El tablón no lleva colores de grupo (`DESIGN.md` §8.26) |
| Decidir el botón de instalar por la anchura de la ventana o con `esEscritorio` | Por el dispositivo, con la función de detección (RF-234, D-66). En un ordenador no sale nunca |
| Quitar el zoom con los dedos (`user-scalable=no`, `maximum-scale=1`), también en la aplicación instalada | Letra de 16 px en los campos y `touch-action: manipulation` (RF-244, D-69) |
| Poner `enterkeyhint` sin tratar la tecla Intro | La directiva de D-68: sin ella, «Siguiente» envía el formulario |
| Enviar la baja de cuenta con la tecla del teclado del móvil | Solo con su botón (RF-243) |
| Mostrar el pie de página con la sesión iniciada | Solo en la portada, el inicio de sesión, el alta y las pantallas de verificación y recuperación (RF-237) |
| Dibujar el contorno de `:focus-visible` en un campo | Los campos (de texto, compuestos y el campo cerrado de los desplegables) muestran el foco solo con su borde de 2 px; el contorno sigue en botones, chips y enlaces (DP-162, `DESIGN.md` §10.2) |
| Poner `sinSesionGuard` en `/verificar` o `/recuperar` | Sin guardián: con sesión, el enlace no se usaría. La sesión la cierra la API (RF-262) |
| Dejar el secreto de un enlace en la barra de direcciones | La web lo lee del fragmento y lo quita con `history.replaceState` (D-75) |
| Poner «Proyecto académico» en el pie de la vista móvil | Texto corto en móvil y largo en escritorio (`DESIGN.md` §11.5) |

---

## Comandos

```bash
# Instalación (desde la raíz)
pnpm install

# Base de datos local: desde la V2 es el entorno de desarrollo
docker compose up -d

# Aplicación completa con las imágenes reales, detrás de un proxy (V3, D-30)
# Necesita la base de desarrollo ya migrada y sembrada
docker compose -f docker-compose.completo.yml up --build

# Migraciones
pnpm --filter api exec prisma migrate dev --name <nombre>
pnpm --filter api exec prisma migrate dev --create-only --name <nombre>   # SQL a mano
pnpm --filter api exec prisma generate

# Siembra
pnpm --filter api exec prisma db seed

# Desarrollo
pnpm --filter api start:dev
pnpm --filter web start

# Calidad
pnpm lint
pnpm --filter api test
pnpm --filter web test

# Migrador (V6, D-53): migra y siembra la base de DATABASE_URL_UNPOOLED y termina.
# Desde tu equipo, solo contra la base local.
docker build -f apps/api/Dockerfile --target migrador -t gastos-migrador .

# Composición de producción (V7, D-57). En tu equipo, solo el ensayo de T410,
# con DOMINIO=localhost y un .env.produccion de ensayo contra la base LOCAL.
# En el servidor la lanza la responsable siguiendo el README, apartado 8.
VERSION=ensayo docker compose -f docker-compose.produccion.yml --env-file .env.produccion build
VERSION=ensayo docker compose -f docker-compose.produccion.yml --env-file .env.produccion run --rm migrador
VERSION=ensayo docker compose -f docker-compose.produccion.yml --env-file .env.produccion up -d

# Cuentas de demostración (V8, D-82), contra la base LOCAL. El fichero lleva
# las contraseñas: lo rellena la responsable y tú no lo abres.
DEMOSTRACION_FICHERO=./demostracion.local.json pnpm --filter api demostracion
```

**Desde la V2 se desarrolla contra el PostgreSQL local**, no contra Neon. El
único `.env` de la raíz apunta a la base de `docker-compose` (T110), y en la V8
sigue así: las cadenas de Neon nunca entran en él (D-54). Las de producción
viven solo en el servidor (D-63).

**En local, los correos no se envían** (V8, D-74): con
`CORREO_TRANSPORTE=simulado`, la API escribe en su registro una línea con el
enlace de cada correo, para abrirlo desde el equipo. La clave de Brevo no entra
nunca en el `.env`.

**Desde la V3 el frontend llama a la API por `/api`** (D-29). En desarrollo lo
reenvía el proxy de `ng serve` y en la composición completa, nginx. No vuelvas a
escribir una dirección absoluta de la API en el frontend.

**Las migraciones usan la conexión directa**, no la agrupada. `schema.prisma`
declara `directUrl = env("DATABASE_URL_UNPOOLED")`. Si una migración falla con un
error de conexión contra Neon, es que está usando la cadena con `-pooler`.

**Parte del esquema no es expresable en `schema.prisma`** y requiere
`--create-only` con SQL escrito a mano. De la V1: la vista `v_categoria_plana`,
las restricciones `CHECK`, el índice único sobre `lower(email)`, la función
`f_unaccent` con su índice GIN y los disparadores de auditoría. De la V2, además:
la secuencia de categorías propias, los índices de nombres de hermanas, el
disparador de jerarquía, la carga del catálogo y su verificación. De la V5: los
índices parciales `idx_recurrente_vivo` y `uq_movimiento_generado`, y el
disparador de auditoría de `f_recurrente`. De la V8: el índice parcial
`idx_usuario_sin_verificar` y las restricciones `CHECK` de las dos tablas. El
`data-model.md` de la V8, §11, dice qué lleva cada migración.

**Antes de cada migración se actualiza `schema.prisma`** en lo que sea
expresable. Si no, Prisma propone después una migración que deshace lo escrito a
mano.

---

## Cómo trabajar

### Al empezar una sesión

Antes de escribir código, lee en este orden:

1. Este fichero, entero.
2. `specs/constitution.md`. Son diez principios: cabe.
3. La tarea concreta en `specs/008-gastos-V8/tasks.md`, con su criterio de
   terminación.
4. Los requisitos que esa tarea referencia: primero en el `spec.md` de la V8 y,
   si no están ahí, en el de la V7, la V6, la V5, la V4, la V3 y la V2, por ese
   orden.
5. El documento específico que toque:
   - en la API y la base de datos, el **`data-model.md`** y el **contrato** de
     la V8;
   - en el correo, los enlaces y los límites, las decisiones D-73 a D-81 de la
     V8;
   - en la demostración, D-82 y `plan.md` §2.4 de la V8;
   - en «Descubre Punto Claro» (8.1), D-84 y D-85, `plan.md` §9 de la V8 y
     `DESIGN.md` §8.32 y §9.10;
   - en la publicación, `plan.md` §3 de la V8 y, para lo que no cambia, el de
     la V7 y sus decisiones D-56 a D-67;
   - en la web, **`DESIGN.md`**: el apartado de la pantalla (§9) y los
     componentes que usa (§8);
   - el diagrama de flujo de tokens si toca la sesión.

**No leas todos los documentos enteros cada vez.** El mapa de arriba está para
que vayas a lo que necesitas.

### Una tarea cada vez

`tasks.md` de la V8 tiene 60 tareas, de **T382 a T441** (las 16 últimas, de la
8.1; T427, T428 y T430, sustituidas), con sus dependencias.
La numeración continúa la de la V1 (T001–T109), la V2 (T110–T191), la V3
(T192–T225), la V4 (T226–T269), la V5 (T270–T311), la V6 (T312–T337) y la V7
(T338–T381), y las fases también: la V8 va de la 48 a la 55. Trabaja en la que
se te indique, no en la siguiente que te parezca lógica.

**Las tareas [R] las ejecuta la responsable** (T409, T412 a T418, T422, T425,
T426, T429 y T439 a T441).
En ellas tu trabajo es preparar las órdenes exactas a partir del `README.md`,
comprobar desde fuera lo que se pueda (certificado, redirecciones, cabeceras,
DNS y, con su visto bueno, puertos) y anotar la constancia que ella te dé, sin
valores secretos, IP, contraseñas ni su correo. Si un paso del `README.md` no
funciona tal cual, se corrige en el `README.md`, en la misma tarea.

Para cada tarea:

1. Lee su criterio de terminación (la línea que empieza por ✓).
2. Lee los requisitos que referencia en `spec.md`.
3. Implementa **solo eso**.
4. Comprueba el criterio de terminación.
5. Di explícitamente si se cumple o no.

**No marques una tarea como hecha si no has comprobado su criterio.** Y si no
puedes comprobarlo, dilo en lugar de darlo por bueno.

### Commits

Uno por tarea, con el identificador delante:

```
T146: consulta de lista por cursor
T157: alta de una rama de categorías propias
```

Así, cuando algo se rompa, se sabe exactamente qué tarea lo rompió.

### Sesiones largas

Se trabaja **por fases, no por el documento entero**. Al cerrar una fase se
revisa, se hace commit y se abre sesión nueva.

Si en una sesión larga notas que has perdido de vista la constitución o las
convenciones, **dilo y vuelve a leerlas** antes de seguir. Es preferible a
improvisar con un contexto degradado: el síntoma típico es empezar a inventar
funcionalidades o a mezclar idiomas en los nombres.

### Cuando algo no encaja

Si la especificación, el contrato y el modelo de datos se contradicen entre sí,
**no elijas tú**. Señala la contradicción y pregunta. El orden de autoridad es:

```
constitution.md  >  spec.md  >  contracts/  >  data-model.md  >  plan.md
```

Dentro de cada documento, la versión más reciente manda sobre las anteriores en
lo que cambia. El `data-model.md` y el contrato vigentes son los de la V8. Para
la interfaz, `DESIGN.md` 3.7.0 manda sobre las maquetas.

Si algo es ambiguo, pregunta. Una suposición tuya que resulte equivocada cuesta
más que una pregunta.

---

## Lo que se espera de ti

### Sé honesto sobre lo que no has hecho

Si una tarea queda a medias, dilo. Si un criterio de terminación no se cumple,
dilo. Si has tenido que suponer algo, dilo. Un informe optimista obliga a
descubrir el problema más tarde y más caro.

No escribas que algo "debería funcionar". O lo has comprobado o no.

### Señala los problemas que veas

Si al implementar detectas que un requisito es contradictorio, que una decisión
técnica tiene un problema que no se previó, o que algo va a romperse, **dilo**
aunque no te lo hayan preguntado y aunque la decisión ya esté tomada y escrita.

La documentación se ha construido corrigiéndose a sí misma varias veces. Un
documento equivocado se corrige; un error que nadie señala llega a producción.

### No hagas trabajo de más

No refactorices código que no toca la tarea. No "mejores" de paso lo que ya
funciona. No añadas abstracciones por si acaso. No reorganices ficheros.

Cada cambio fuera del alcance de la tarea hace que la revisión sea más difícil y
que un commit deje de corresponderse con una tarea.

---

## Errores típicos en este proyecto

Cosas que se harán mal por inercia si no se tiene cuidado:

**Mezclar inglés y castellano.** El dominio está en castellano: tablas, columnas,
campos del API y nombres de dominio en el código. Consulta `CONVENTIONS.md` y
mantén la coherencia. No escribas `createMovement` junto a `dsc_movimiento`.

**Dejar restos de «gasto» al renombrar.** En la V2 la entidad es el movimiento, y
«gasto» solo es uno de sus dos tipos. Un `GastosStore` o un `dsc_gasto` que
sobrevive al renombrado es un error.

**Renombrar y reescribir a la vez.** Git no guarda los renombrados: los deduce
comparando contenidos, y si el fichero nuevo se parece menos de un 50 % al
antiguo, lo trata como un borrado y un alta. Pasó en T123 y T125 (revisión F8,
H-01). Por eso el renombrado va en un commit sin cambios de contenido y la
adaptación en el siguiente. Es la única excepción a «un commit por tarea», y
los dos commits llevan el identificador de la misma tarea:
`T125: renombrado de gastos/ a movimientos/` y
`T125: adaptación del módulo de movimientos`.

**Convertir importes a número.** Prisma devuelve `Decimal`. Un `Number(valor)` en
cualquier punto rompe el Principio III y nadie lo detecta hasta que un total no
cuadra. Lo mismo vale para el balance y para su signo. **La única excepción** es
la geometría de un gráfico, dentro de `Grafico` (D-44): el texto que se ve sale
siempre de la cadena de la API. Un «Resto» o un porcentaje calculado en el
cliente es el mismo error.

**Filtrar categorías por `cod_categoria`.** Los filtros van contra las columnas
de nivel de `v_categoria_plana`. Filtrar por el código directo oculta los
movimientos clasificados en subcategorías, que es justo lo contrario de lo que
se quiere.

**Olvidar a la dueña de una categoría.** Toda consulta que toque categorías
propias, la vista incluida, filtra por la persona del token. Una categoría ajena
usada como categoría de un movimiento, como madre, como filtro o como destino de
una recategorización se trata como inexistente.

**Olvidar el tipo.** Cada tipo de movimiento tiene su propio árbol. Una categoría
del otro tipo no es válida, y el mismo nombre puede existir en los dos árboles
(«Otros gastos» y «Otros ingresos» están separados por eso).

**Refrescar la sesión varias veces a la vez.** Si tres peticiones reciben un
`401` simultáneamente y cada una llama a `/auth/refresh`, la rotación detecta
reuso y cierra la sesión de un usuario legítimo. El interceptor debe compartir un
único refresco en vuelo.

**Ordenar o paginar la lista con menos de tres criterios.** Hacen falta
`fecha_movimiento`, `created_at` y `cod_publico`, en el orden y en el cursor.
Con menos, la carga continua repite u omite elementos.

**Mezclar respuestas de consultas viejas.** Si los filtros cambian mientras un
bloque está en vuelo, su respuesta se descarta (contador de generación, EM-031).

**Inventar el diseño visual.** Hay una dirección de diseño definida. No improvises
paleta, tipografía ni espaciado, y no uses emojis como iconos. El color marca el
tipo de movimiento, nunca el importe (`DESIGN.md` §3.2): los importes van en
`tinta`.

**Confundir el nombre de un nivel con el nivel.** Desde la V3, la interfaz llama
a los niveles 1, 2 y 3 **Grupo**, **Categoría** y **Subcategoría** (RN-023). Es
solo presentación: el código, el API, la base de datos y la documentación
técnica siguen hablando de «categoría» y de «nivel N». No renombres `nivel1` a
`grupo` en el código ni en `packages/shared`. Los nombres salen de la constante
del frontend (D-36), y los textos exactos de cada sitio están en `DESIGN.md`
§11.1: no los improvises.

**Leer solo la V8.** El `spec.md`, el `research.md` y el `plan.md` de la V8 son
de cambios. Si un requisito, una decisión o una regla no aparece en ellos, no es
que no exista: búscalo en la V7, la V6, la V5, la V4, la V3 y la V2 antes de
suponer nada. El contrato y el `data-model.md` vigentes sí son los de la V8,
completos.

**Gastar el enlace al abrirlo.** Algunos servicios de correo abren los enlaces
antes que la persona para analizarlos. Si abrir el enlace lo gastara, la persona
lo encontraría usado. Solo lo gasta el `POST` que lanza la página (D-75).

**Responder la recuperación después de enviar.** Aunque el texto sea el mismo,
el tiempo de respuesta diría si el correo tiene cuenta: Brevo tarda. Se responde
antes de buscar la cuenta, y el envío va después (D-78).

**Contar como fallido el intento de una cuenta sin verificar.** Su contraseña es
correcta: no cuenta para RN-002. Y el aviso de que falta verificar solo se da
después de comprobarla (RF-251).

**Esperar sesión tras el alta.** Desde la V8, el alta no abre sesión (RF-016).
Las pruebas que la esperaban se cambian, sin borrarlas: el número no baja.

**Leer el secreto del enlace y dejarlo en la dirección.** Queda en el historial
del navegador. La web lo quita con `history.replaceState` en cuanto lo lee
(D-75).

**Que el borrado diario arrastre lo que no debe.** Solo cuentas sin verificar,
de más de 7 días y que no son de demostración, una a una y repitiendo la
condición al borrar: entre la búsqueda y el borrado, alguien puede haberse
verificado (D-80).

**Abrir el fichero de las contraseñas de demostración «para comprobarlo».** No
es tuyo. La carga se comprueba con consultas a la base (T409).

**Decidir el botón de instalar por la anchura.** Un ordenador con la ventana
estrecha ve la vista móvil y no debe ver el botón. Lo decide la función de
detección de D-66 a partir del dispositivo, nunca `esEscritorio` ni una media
query. Y el iPad se presenta como un Mac: se distingue por la pantalla táctil.

**Reconocer un navegador por la primera palabra que coincide.** Casi todos los de
Android llevan `Chrome/` en su agente de usuario, y los del iPhone, `Safari/`. Se
sigue la tabla de la revisión de D-66, en su orden.

**Navegar a una pantalla pública sin limpiar la sesión.** Desde la 7.1.0, la
portada, el inicio de sesión y el alta devuelven a la principal a quien tiene
sesión (D-71). Quien navega antes de limpiarla rebota.

**Perder `beforeinstallprompt`.** Chrome lo lanza una vez y pronto. Si el
servicio que lo escucha se crea al entrar en la portada, puede llegar tarde. Se
crea al arrancar la aplicación (T341).

**Añadir un service worker «para que se pueda instalar».** No hace falta
(D-66), y uno mal hecho deja a la gente con una versión vieja de la aplicación
en caché. Está fuera de alcance.

**Escribir un secreto en una constancia.** Las tareas de la fase 52 tocan la
clave de Brevo, las contraseñas de demostración, la IP del servidor y el correo
de la responsable. Ninguno va a `tasks.md`, al `README.md` ni a un commit. La
constancia dice qué se hizo y qué se comprobó, no con qué valores.

**Ensayar contra Neon.** El ensayo de la composición de producción (T410) usa
el PostgreSQL local. Neon producción tiene datos reales.

**Que la comprobación de salud consulte la base.** Neon se suspende cuando no
hay uso; consultarla cada 30 s lo mantiene despierto y gasta las horas del plan
gratuito. La de Docker va a `/api/health` (D-67).

**Confiar en la política de reinicio de Docker.** Docker no reinicia un
contenedor «unhealthy»: lo marca y lo deja. Lo reinicia el temporizador del
servidor (D-58).

**Olvidar que Docker se salta el cortafuegos.** Un `ports:` en `web` o en `api`
los publica en internet aunque `ufw` diga lo contrario. Solo Caddy publica
puertos (D-57, D-62).

**Copiar la consulta de la lista para exportarla.** La exportación tiene que dar
exactamente los mismos movimientos que la lista con la misma búsqueda y los
mismos filtros. Por eso reutiliza sus fragmentos de filtro, búsqueda y orden
(D-50). Una copia se desincroniza en cuanto alguien toca la lista.

**Convertir un importe a número para el Excel antes de tiempo.** El importe viaja
como cadena hasta `celdaImporte`, el signo de los gastos incluido, y solo ahí
pasa a número. Un `Number()` en el servicio, aunque acabe en la misma celda, es
el error del Principio III.

**Escribir las fechas del Excel con `Date`.** Igual que en los recurrentes: la
fecha `YYYY-MM-DD` pasa a número de serie con enteros (D-50). Un `new Date()`
puede mover un día según la zona del servidor.

**Sumar el «Sin categoría» en el cliente.** Lo trae la API en `directo`. Restar
los hijos al importe de la línea es el mismo error que calcular el «Resto».

**Generar por huecos, o dos veces.** El proceso de los recurrentes avanza desde
`generado_hasta` y nunca rellena huecos: si lo hiciera, un movimiento que la
persona borró volvería al día siguiente. Contra los duplicados están `SKIP
LOCKED` y `uq_movimiento_generado`, que se insertan con `ON CONFLICT DO
NOTHING`. Comprobar «si ya existe» y después insertar, sin esa restricción,
duplica con dos instancias (`data-model.md` §5.5, D-47).

**Usar `Date` para las fechas de un recurrente.** Las fechas de negocio son
cadenas `YYYY-MM-DD` (D-06). Pasar por `Date` mueve un día según la zona del
servidor. La función de fechas de D-47 trabaja con año, mes y día como enteros.

**Agrupar el análisis por la categoría del movimiento.** El reparto y el ranking
agrupan por `cod_categoria_n1` de `v_categoria_plana` (RN-027). Agrupar por
`cod_categoria` reparte el gasto entre subcategorías, que no es lo que se pide.

**Olvidar los recurrentes al tocar una categoría.** Borrar, recategorizar o
desactivar una rama afecta también a sus recurrentes, según su estado
(`data-model.md` §8). Una rama con recurrentes vivos cuenta como usada.

**Resolver dos veces lo que ya resuelve un componente compartido.** El foco de
una ventana, su Escape, el velo y la confirmación de descartar viven en
`Ventana` y en el guardián de descarte (D-41, D-42). Una pantalla que vuelve a
escuchar Escape o a preguntar por su cuenta duplica la conducta y acaba
contradiciéndola.

**Olvidar la otra vista.** Toda pantalla tiene vista móvil y de escritorio. Lo
que cambia de colocación va con `lg:`; lo que cambia de conducta, con
`esEscritorio` (D-43). Compruébala a 360, 1024 y 1280 px.

**Destruir la pantalla principal al abrir una ventana.** Las ventanas son rutas
hijas: la pantalla principal tiene que seguir viva debajo, con su lista, sus
filtros y su desplazamiento (RF-193).

---

## Hay un revisor independiente

Otro agente revisa este código en los ocho cierres de fase de la V8 (48 a 55)
y en tres tareas de control: **T397, T408 y T411**. Las tareas **[R]** (T409,
T412 a T418, T422, T425, T426, T429 y T439 a T441) las revisa la responsable con
la constancia anotada:
el revisor no accede al servidor, a Brevo, a DonDominio ni a Neon. Al cerrar la
fase 50, en T420 y al cerrar la fase 54 pasa además la auditoría de web-design-guidelines sobre la
aplicación real. **No escribe código: solo reporta hallazgos.**

Eso significa dos cosas para ti:

**Los arreglos son tuyos.** Cuando llegue un informe de revisión, cada hallazgo
se corrige en un commit propio, con el identificador de la tarea afectada y una
nota de que viene de revisión:

```
T146: corrige la comparación de tupla del cursor (revisión F10)
```

**El commit por tarea importa más de lo que parece.** El revisor usa el historial
para saber qué tarea implementó qué. Un commit que mezcla dos tareas, o un
mensaje sin identificador, le deja sin referencia.

---

## Antes de dar una tarea por terminada

- [ ] El criterio ✓ de la tarea se cumple y lo he comprobado
- [ ] No he implementado nada que no esté en el requisito
- [ ] Ninguna línea roja de este documento se ha cruzado
- [ ] Los tipos compartidos están en `packages/shared`, no duplicados, y coinciden con el contrato de la V8
- [ ] Las únicas migraciones nuevas son la 24 y la 25 de `data-model.md` §11.4, y no marcan, borran ni modifican filas
- [ ] Ninguna cadena de conexión, clave (tampoco la de Brevo), contraseña (tampoco las de demostración) ni IP del servidor ha quedado en un fichero del repositorio, en el `.env`, en un registro ni en una constancia
- [ ] Ningún correo real ha salido del desarrollo ni de las pruebas, y ningún secreto de enlace queda en claro en la base, en un registro ni en la dirección del navegador
- [ ] No he hecho push ni he creado etiquetas, no he accedido al servidor ni a Brevo, y no he abierto el fichero de las cuentas de demostración
- [ ] Lo que he tocado en la web sigue `DESIGN.md` 3.7.0, comprobado a 360, 1024 y 1280 px
- [ ] `pnpm lint` pasa
- [ ] Las pruebas existentes siguen pasando
- [ ] He dicho con claridad qué he hecho, qué no y qué he supuesto
