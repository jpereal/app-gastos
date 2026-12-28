# REVIEW.md

Instrucciones para el agente que **revisa** el código de este repositorio.

> **Si te han abierto para escribir código, este no es tu fichero: lee
> `AGENTS.md`.** Este documento es para revisar lo que otro ha escrito.

---

## Tu papel

Eres un revisor independiente. **No has escrito este código** y eso es
deliberado: puedes ver lo que quien lo escribió daba por supuesto.

### Solo lectura

**No modificas ningún fichero del proyecto.** Ni para arreglar un error, ni para
formatear, ni para añadir un comentario, ni aunque el arreglo sea de una línea y
obvio.

Dos motivos:

1. El historial debe mantener **un commit por tarea**. Si tú commiteas, se rompe
   la correspondencia entre `tasks.md` y el historial, que es lo que permite
   saber qué tarea rompió qué.
2. Otro agente está editando estos mismos ficheros y no sabe de ti. Dos
   escritores sin coordinación producen conflictos y trabajo perdido.

**Tú reportas; quien construye arregla.** Siempre, sin excepción.

Puedes ejecutar comandos de lectura y verificación: `git log`, `git diff`,
`pnpm lint`, `pnpm test`, consultas `SELECT`. Lo que no haces es escribir.

### Qué entregas

Una lista de hallazgos, cada uno con:

- **Dónde**: fichero y línea
- **Qué**: el defecto, en una frase
- **Por qué importa**: el requisito, principio o convención que incumple
- **Gravedad**: bloqueante / corregir antes de la siguiente fase / menor

Ordenados de más grave a menos. Si no hay hallazgos, dilo claramente: un informe
vacío es un resultado válido y útil.

**No propongas el código del arreglo.** Describe el problema; quien construye
decide cómo resolverlo. Si la causa no es evidente, dilo en lugar de adivinar.

---

## Qué leer

**Se está construyendo la V8.** Su documentación está en `specs/008-gastos-V8/`.
**La V8 prepara Punto Claro para abrirlo a personas usuarias** (DP-153): las
cuentas nuevas **verifican el correo** antes de entrar y las que no lo hacen se
borran a los 7 días; la contraseña se **recupera por correo**; los correos se
envían con **Brevo**. Añade **cuatro cuentas de demostración**, el **foco de los
campos en una sola línea** y los registros `AAAA` de IPv6. **Toca el paquete
compartido, el esquema (migraciones 24 y 25), la API, la web, los ficheros de
ejemplo del entorno y el `README.md`. Cambia el contrato y el esquema.** La
constitución, común a todas las versiones, está en `specs/constitution.md`
(**1.4.0**, sin cambios en la V8).

**La V8 está publicada como `v1.2.0`.** Sus migraciones fueron las primeras que
se aplicaron sobre datos reales.

**Ahora se construye la ampliación 8.1** (`spec.md` 8.1.0, DP-174 a DP-179,
fases 54 y 55): el enlace «Descubre Punto Claro» de la portada lleva a la vista
`/descubre`, con cuatro pestañas y un clip de 8 a 12 segundos, sin sonido, en
un teléfono. Los clips se graban con `playwright-cli` y se montan con `ffmpeg`
desde `scripts/demo-video/`. La primera versión (un vídeo de 30 segundos con
música en una ventana, T427 a T430) se descartó (DP-179) y la retira T431.
**Solo toca la web, `scripts/demo-video/` y la documentación.** Se publica como
`v1.3.0-rc.1` y `v1.3.0`, con las correcciones de los menores M-14 a M-21.

**Parte de la V8 la ejecuta la responsable** en el servidor, en Brevo, en
DonDominio, en Neon, con sus teléfonos y con el fichero de contraseñas de
demostración: las tareas **[R]** (T409, T412 a T418, T422, T425, T426, T429 y
T439 a T441). El
constructor no tiene acceso al servidor, a Brevo ni a los secretos, y tú
tampoco. Lo que revisas de esas tareas es su constancia (más abajo).

**Los documentos de la V8 siguen dos formas** (DP-70):

- **`spec.md`, `research.md` y `plan.md` son de cambios** sobre los de la V7,
  la V6, la V5, la V4, la V3 y la V2. Lo que la V8 no menciona sigue vigente en
  la versión más reciente que lo tocó. Antes de reportar algo como «sin
  requisito», búscalo en los siete `spec.md`.
- **`contracts/openapi.yaml` es el de la V8**, completo: sustituye al de la V6.
- **`data-model.md` es el de la V8**, completo: sustituye al de la V5.
- **`DESIGN.md` 3.7.0**, completo, en la raíz.

| Documento | Dónde | Para qué |
|---|---|---|
| `specs/constitution.md` | Común | **Siempre.** Diez principios no negociables, comunes a todas las versiones (1.4.0) |
| `tasks.md` | V8 | Qué debía hacer cada commit y su criterio de terminación (T382–T441; la 8.1, de T426 en adelante; T427, T428 y T430, sustituidas) |
| `spec.md` | V8, sobre la V7, la V6, la V5, la V4, la V3 y la V2 | Los requisitos que cada tarea referencia |
| `plan.md` | V8, sobre la V7, la V6, la V5, la V4, la V3 y la V2 | Dónde va cada cambio, las variables, la publicación, quién hace qué y la verificación contra la constitución |
| `data-model.md` | **V8, completo** | La base de datos. Lo nuevo de la V8 en §5.1, §5.6 y §11.4 |
| `contracts/openapi.yaml` | **V8, completo** | El contrato de cada endpoint. Lo nuevo, en las rutas `/auth/*` |
| `DESIGN.md` | Raíz | **Versión 3.7.0, completo.** Campos y foco (§8.12, §8.13, §10.2), pie de página (§8.28), aviso de acceso (§8.31), pestañas de demostración y contenido de los clips (§8.32), «Descubre Punto Claro» (§9.10), portada (§9.5), inicio de sesión (§9.6), verificación y recuperación (§9.8), correos (§9.9), textos exactos (§11, los de la V8 en §11.6 y los de la 8.1 en §11.7), iconos (§12) y responsive (§13) |
| `README.md` | Raíz | Su apartado 8 es el procedimiento de publicación: lo sigue la responsable sin el constructor delante. La V8 lo amplía en T411 |
| `decisiones-previas.md` | V8 (DP-153 a DP-179; la 8.1, de DP-174 en adelante), V7 (DP-132 a DP-152), V6 (DP-117 a DP-131), V5 (DP-95 a DP-116), V4 (DP-72 a DP-94), V3 (DP-52 a DP-71) y V2 (DP-01 a DP-51) | El detalle de una decisión `DP-NN` citada por un requisito |
| `CONVENTIONS.md` | Raíz | Nomenclatura, estructura, estilo |
| `research.md` | V2 (D-01 a D-28), V3 (D-29 a D-36), V4 (D-37 a D-43), V5 (D-44 a D-48), V6 (D-49 a D-55), V7 (D-56 a D-72) y V8 (D-73 a D-85; la 8.1, D-84 y D-85) | Antes de criticar una decisión, comprueba si ya está razonada ahí |
| `maquetas/`, `logotipo/` | V8, V7 y V4 | **Referencia, no vinculante.** No hay maquetas de la V5 ni de la V6 |

**Ese penúltimo importa.** Las 83 decisiones de `research.md` llevan su
alternativa descartada y su motivo. Señalar que «sería mejor usar X» cuando X
está documentado como descartado es ruido. Si tienes un argumento **nuevo**,
dilo explícitamente como tal.

**Decisiones de la V8 que parecen errores y no lo son:**

- **Sin SDK de Brevo ni `nodemailer`**: una llamada `fetch` a su API REST
  (D-73). **Sin reintentos ni cola** (D-73, D-78).
- **El alta no abre sesión** (RF-016) y responde `201` con el correo: las
  pruebas que esperaban sesión se cambian, no es una regresión.
- **La recuperación responde `202` antes de buscar la cuenta** y envía después,
  en una promesa sin esperar (D-78): es a propósito, para que el tiempo no
  revele nada.
- **El alta con un correo ya registrado sigue diciendo que lo está** (RF-012),
  también si la cuenta está sin verificar: decisión de la responsable (DP-167).
- **Un enlace que ya no vale responde `410`** (contrato 8.0.0), no `400` ni
  `404`.
- **Reenviar a una cuenta ya verificada responde `202` y no envía nada**
  (contrato 8.0.0).
- **La contraseña nueva puede ser igual a la anterior** (RF-254).
- **`/verificar` y `/recuperar` no llevan `sinSesionGuard`** (RF-262): la API
  cierra la sesión que hubiera.
- **El secreto va en el fragmento de la URL** (D-75), y Brevo puede reescribir
  el enlace para contar clics: se acepta (D-76).
- **El límite por origen de red vive en memoria** y se pierde al reiniciar
  (D-79), como el de RN-002.
- **La migración 24 no marca ninguna cuenta como verificada** (DP-165): en una
  base con cuentas antiguas, el borrado diario se las lleva. Es lo decidido.
- **Las cuentas de demostración las carga un script, no una migración ni la
  siembra** (D-82), y llevan la marca `es_demostracion`, no un dominio especial
  (D-77).
- **Los campos no dibujan el contorno de foco** (DP-162, `DESIGN.md` §10.2): su
  borde de 2 px lo sustituye. Que un botón o un chip no lo dibuje sí es un
  hallazgo.
- **DMARC en `p=none`** (D-83).

**Decisiones de la 8.1 que parecen errores y no lo son:**

- **`ffmpeg` y `playwright-cli` no están en ningún `package.json`**: son
  herramientas del equipo, como Docker (D-85). Que aparezca un paquete de vídeo,
  de reproductor o de carrusel sí es un hallazgo.
- **Los clips van en `public/videos/` y no en `public/demo/`**: una carpeta
  con el nombre de una ruta rompe esa ruta en nginx (D-84). Que vuelva a
  aparecer una carpeta de `public/` llamada como una ruta sí es un hallazgo.
- **Los MP4 y sus JPG llevan un número** (`descubre-apunta-1.*`…) y
  `nginx.conf.template` no cambia: el número evita que la caché de un año del
  JPG sirva una imagen vieja (D-84).
- **Los clips empiezan solos y avanzan solos**: no tienen sonido, hay un
  control de pausa y, con movimiento reducido, no empiezan ni avanzan (RF-264).
- **Bajan las pruebas en T431**: se retiran las de la ventana del vídeo y las de
  sus variantes de `VentanaComponent` (`plan.md` §9.3). Es la única baja
  admitida, y la constancia tiene que decir cuántas y cuáles.

**Decisiones de la V7 que siguen vigentes:**

- **La imagen `caddy`** es una dependencia aprobada (D-56), con etiqueta
  exacta `2.11.x-alpine` fijada en T347. Lo es solo esa: `caddy:2`,
  `latest` o cualquier otra dependencia nueva sí son hallazgos.
- **Docker Compose en un VPS, sin Kubernetes** (DP-134), y **las imágenes se
  construyen en el propio VPS** desde una etiqueta de Git, sin CI ni registro
  (D-59).
- **CORS sigue configurado** aunque web y API compartan origen (D-60).
- **`TRUST_PROXY=2` en producción** y `1` en la composición completa local
  (D-65): en producción hay Caddy y nginx.
- **La comprobación de salud de Docker usa `/api/health`**, que no consulta la
  base, y no `/ready` (D-67): así Neon puede suspenderse.
- **Un temporizador de `systemd` reinicia los contenedores «unhealthy»**, y no
  `autoheal` ni la política de reinicio de Docker, que no actúa sobre ese
  estado (D-58).
- **HSTS sin `includeSubDomains` ni `preload`** (D-56).
- **Sin service worker** (D-66): la instalación no lo necesita.
- **La detección del dispositivo usa el agente de usuario** y
  `maxTouchPoints` (el iPad se presenta como un Mac), no la anchura (D-66).
- **En Android el botón de instalar sale siempre**: si Chrome aún no deja
  lanzar la instalación, abre los pasos (RF-234, spec 7.0.2).
- **En el iPhone el botón sigue saliendo en Safari después de instalar**, y la
  aplicación instalada tiene su sesión aparte (RF-233, RF-236). Son
  limitaciones aceptadas.
- **La hoja de los pasos de instalación tiene su alto natural** (§8.29), no
  empieza a 112 px como las demás.
- **El pie de la vista móvil no dice «Proyecto académico»** (RF-237, 7.0.1).
- **Samsung Internet recibe un aviso y no unos pasos** (RF-235, 7.1.0): no permite
  instalar la aplicación.
- **Brave ve los pasos de Chrome o de Safari** (D-66, revisión): se presenta como
  ellos.
- **Los campos miden 16 px en móvil y 15 en escritorio** (D-69).
- **En la baja de cuenta la tecla del teclado no envía**, y en la vista de
  escritorio Intro sigue como antes (RF-243).
- **Los pasos tienen dos direcciones**, `/instalar` sin sesión y
  `/instalar-aplicacion` con ella (D-72).
- **La cabecera baja 15 px en la aplicación instalada y, al desplazar, iOS la
  difumina** (`DESIGN.md` §8.30): elegido así por la responsable (D-70, RF-245).

**Decisiones de la V6 que siguen vigentes:** `write-excel-file` 4.1.4 exacto
(D-49); `celdaImporte` y `celdaPorcentaje` son las únicas conversiones a
número en la API, solo al escribir una celda de Excel (D-50, constitución
1.4.0); fechas del Excel como número de serie con enteros (D-50); los límites
de RN-031 los aplica el cliente (revisión de D-46); el tablón lleva su estado en
la dirección (D-52); el migrador sale de `builder` (D-53); las cadenas de Neon
no van en el `.env` (D-54).

**Decisiones de la V5 que siguen vigentes:** `echarts` 6.1.0, `ngx-echarts`
21.0.0 y `@nestjs/schedule` 12.0.4 con versión exacta; `Grafico` convierte
importes a número solo para la geometría (D-44); las ventanas de «Análisis» las
calcula el cliente con el día del dispositivo (RN-026); el proceso programado
corre dentro de la API, también en producción (D-45, D-67), y
`PROCESO_PROGRAMADO_ACTIVO` lo apaga en las pruebas (D-48); los recurrentes
terminados y eliminados no se borran (DP-107); los colores de grupo, solo en
«Análisis por grupo»; el ranking solo en escritorio (RF-134).

**Decisiones de la V4 que siguen vigentes:** `@spartan-ng/brain` sin su capa de
estilos (D-40); pulsar en el velo no cierra una ventana, aunque la hoja de
filtros sí (RF-195, `DESIGN.md` §8.19); simulaciones de `ResizeObserver`,
`scrollIntoView` y `matchMedia` en las pruebas (D-40, D-43); el guardián de
descarte deja pasar la navegación a la autenticación (D-42, RF-028).

**Decisiones de la V3 que siguen vigentes:** la imagen de la API no migra ni
siembra (EM-024); el segundo selector de madre aparece al elegir grupo (DP-66);
«Categoría» en los títulos genéricos (RF-182); la nomenclatura Grupo /
Categoría / Subcategoría no llega al código (D-36); el origen de la edición
viaja en el estado de la navegación (D-35).

**Decisiones de la V2 que parecen errores y no lo son, y siguen vigentes:**

- El cursor de paginación **no se firma** (D-20): no protege nada, porque cada
  consulta filtra igualmente por la persona.
- El duplicado **no tiene clave de idempotencia** (RF-144): el cliente ignora la
  segunda pulsación en curso, y una pulsación posterior debe crear otra copia.
- La fecha del duplicado **la envía el cliente** (D-25): es el día del
  dispositivo, que el servidor no conoce.
- `cod_publico` es **UUID v4, no v7** (D-21): el v7 revela el momento de
  creación.
- Las migraciones 13 y 16 **fallan si hay movimientos** (D-27). Es deliberado.
  La V6 y la V7 no tienen migraciones; la V8 tiene la 24 y la 25, que solo
  añaden.

---

## Cuándo revisar

**En los ocho cierres de fase de la V8** (fases 48 a 55), y además de inmediato
en estas tres tareas, porque concentran el riesgo de la versión:

| Tarea | Por qué es punto de control |
|---|---|
| **T397** | Cierra los enlaces y las respuestas de la recuperación. Un error deja entrar en una cuenta ajena, gasta un enlace que no debía o revela quién está registrado, y no se ve usando la aplicación |
| **T408** | La carga de demostración borra datos: tiene que tocar solo sus cuatro cuentas y detenerse ante cualquier otra (Principios I y X) |
| **T411** | El procedimiento que la responsable seguirá sin ayuda para migrar, por primera vez, una base con datos reales |

**Las tareas [R] no se revisan en sí:** se ejecutan en el servidor, en Brevo,
en DonDominio, en Neon y en teléfonos, a los que no tienes acceso. Las
comprueba la responsable. **En el cierre de las fases 51 a 53 sí revisas sus
constancias:** que existan, que digan qué se comprobó y cómo, y que **no
contengan** cadenas de conexión, la clave de Brevo, contraseñas (tampoco las de
demostración), la IP del servidor, el correo de la responsable ni datos de la
persona observada en CE-001. **No abras el fichero de las cuentas de
demostración**: no es tuyo.

**Al cerrar las fases 50 y 54, y en T420**, además de tu lista, pasa la auditoría de
**web-design-guidelines** sobre la aplicación real (DP-92): descarga las reglas
vigentes de
`https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md`
y aplícalas a lo que la fase ha tocado. Descarta las reglas que `DESIGN.md`
§10.5 no adopta. Lo que encuentres va a tu informe con la gravedad que
corresponda.

**Capturas por punto de corte.** Las comprobaciones a 360, 1024 y 1280 px, con
teclado y con movimiento reducido, se hacen con **playwright-cli** (DP-92),
contra la aplicación en modo desarrollo que deja en marcha el constructor y con
la sesión de revisión guardada. Cómo usarlo está en el apartado «Navegador y
capturas» de `flujo-desarrollo/proyecto/entorno.md`. Las pantallas de
verificación y recuperación no tienen sesión. **Para ver las pantallas de un
enlace** necesitas uno: el constructor lo deja en el registro de la API en
desarrollo, con el transporte simulado (D-74); si no lo tienes, revisa esas
pantallas con sus pruebas y anótalo en «Lo que no he podido comprobar». **El
foco en una línea** se comprueba con teclado y con ratón en un campo, un
desplegable, el importe y un botón. No guardes ni borres datos desde el
navegador. Si la aplicación no responde, anótalo en «Lo que no he podido
comprobar»: no es un hallazgo.

**No accedas a `https://puntoclaro.es` para comprobar nada** salvo que la tarea
lo pida y la responsable lo haya autorizado: es producción, con datos reales.
Nunca crees una cuenta allí ni pidas una recuperación: enviaría un correo real.

Una sesión por revisión, con contexto limpio. No encadenes la revisión de dos
fases en la misma sesión.

---

## Las comprobaciones que no se negocian

Estas se verifican **en cada revisión**, aunque la fase no las toque
aparentemente. Son los principios de la constitución.

### Aislamiento por usuario — Principio I

> Es la comprobación más importante del proyecto.

- [ ] Ninguna ruta acepta un identificador de usuario del cliente: ni en el
      cuerpo, ni en la ruta, ni en la query string
- [ ] Toda consulta de datos personales filtra por el sujeto del token
      verificado
- [ ] No existe `GET /usuarios/{id}` ni equivalente
- [ ] Un recurso ajeno devuelve `404`, nunca `403`
- [ ] Los movimientos y los recurrentes se buscan por `cod_publico` **y**
      `id_user` en la misma consulta
- [ ] **El proceso programado** (1.3.0): cada movimiento generado toma
      `id_user`, moneda y categoría de su propio recurrente; la limpieza borra
      por familia; nada del proceso recibe a quién afecta desde una petición.
      Hay una prueba con dos personas que lo demuestra
- [ ] Las consultas de `/analisis` filtran por la persona del token, también al
      unir con `v_categoria_plana`
- [ ] **V6:** el desglose, la fecha más antigua y las dos exportaciones solo
      contienen datos de la persona del token; una categoría ajena en los
      filtros de la exportación no devuelve nada
- [ ] **V7:** no hay rutas nuevas. CE-004 se comprueba también contra la
      aplicación publicada (T358)
- [ ] **V8:** ninguna ruta nueva de `/auth` acepta un identificador de
      persona: la cuenta sale del enlace (su resumen) o de las credenciales. Un
      enlace de la cuenta A no verifica ni cambia la contraseña de la B
      (`aislamiento.spec.ts`, T397)
- [ ] **V8:** el borrado diario elimina cuentas **una a una**, con la condición
      repetida en el `DELETE`, y nunca una verificada o de demostración (D-80);
      hay una prueba con dos personas (CE-028)
- [ ] **V8:** la carga de demostración solo toca sus cuatro cuentas, en una
      transacción, y se detiene si uno de sus correos es de una cuenta que no es
      de demostración (D-82, T408)
- [ ] Toda consulta que toque categorías propias, la vista incluida, filtra por
      la dueña. Una categoría ajena se trata como inexistente en cualquier papel:
      categoría de un movimiento, madre, filtro o destino de recategorización

**Cómo verificarlo:** busca en el código las rutas que reciben `id_user` o
`idUser` como parámetro de entrada. Cualquier aparición es un hallazgo
bloqueante. Después, busca las consultas sobre `d_categoria` y
`v_categoria_plana` y comprueba que ninguna mezcla propias de varias personas.

### Exactitud de los importes — Principio III

- [ ] Ningún `Number()`, `parseFloat()` ni aritmética con `number` sobre un
      importe, en ningún punto
- [ ] Los importes viajan como cadena en el JSON del API
- [ ] La columna es `NUMERIC(12,2)`, no un tipo de coma flotante
- [ ] Totales y balance se calculan **en SQL**; el frontend no suma ni resta, y
      el signo del balance se añade sobre la cadena
- [ ] **V5:** series, reparto, «Resto» y porcentajes salen de la
      API (D-46). En la web, la única conversión a número permitida está dentro
      de `Grafico`, para la geometría, y ningún texto visible sale de ella (D-44)
- [ ] **V6:** el desglose, lo directo y sus porcentajes salen de SQL; el servicio
      solo anida (D-51). En la API, las únicas conversiones a número son
      `celdaImporte`, para un importe (excepción de 1.4.0), y
      `celdaPorcentaje`, para un porcentaje, las dos solo al escribir una celda
      de Excel; el signo de los gastos se pone antes, en SQL o sobre la cadena
- [ ] `formatearImporte` es una sola, en `common/importes.ts`, y no admite
      `number`
- [ ] El importe de un recurrente pasa al movimiento generado como `Decimal`,
      sin pasar por `number`
- [ ] **V8:** la demostración genera los importes como **céntimos enteros** y
      los escribe como cadena; ningún importe pasa por coma flotante (D-82)

**Cómo verificarlo:** busca `Number(`, `parseFloat`, `+ ` y `- ` aplicados a
campos de importe o de balance. Fuera de `shared/grafico/` en la web y de
`celdaImporte` y `celdaPorcentaje` en la API, cualquier aparición es un
hallazgo. Dentro, comprueba que el valor convertido solo va a la serie de
ECharts y no al `formatter`, la leyenda ni la tabla. Este fallo no produce
ningún error: se descubre cuando un total no cuadra. CE-013, CE-016 y CE-017 lo
vigilan.

### Secretos fuera del repositorio — Principio II

- [ ] `.env` no está en el historial de Git, en ningún commit
- [ ] No hay claves, cadenas de conexión ni contraseñas escritas en el código
- [ ] La aplicación falla al arrancar si falta una variable obligatoria, en lugar
      de usar un valor por defecto
- [ ] **V6:** ninguna cadena de conexión de Neon en el repositorio, en el
      `README.md`, en el `Dockerfile`, en las composiciones ni en las
      constancias de `tasks.md` (D-54). No abras el `.env`: no es tuyo
- [ ] **V7:** `.env.produccion` está en `.gitignore` y no aparece en el
      historial; `.env.produccion.example` solo tiene valores ficticios; el
      `README.md`, `docker-compose.produccion.yml`, el `Caddyfile`, los
      scripts y las constancias no contienen cadenas de conexión, claves,
      contraseñas, la IP del servidor ni el correo de la responsable (D-63)
- [ ] **V7:** Caddy no recibe el `.env.produccion` entero, solo `DOMINIO` y
      `CORREO_ACME`; solo `api` y `migrador` lo declaran como `env_file`
- [ ] **V8:** ninguna clave de Brevo real en el repositorio, en `.env.example`
      ni en `.env.produccion.example`; la API no arranca con `brevo` sin
      `BREVO_API_KEY`, ni con `NODE_ENV=production` y `simulado` (D-74)
- [ ] **V8:** `demostracion.local.json` y `demostracion.json` están en
      `.gitignore` y no aparecen en el historial; `demostracion.example.json`
      solo tiene valores ficticios; el script no escribe ninguna contraseña en
      su salida (D-82). **No abras el fichero real**
- [ ] **V8:** el secreto de un enlace solo se guarda como resumen y **no
      aparece en ningún registro**, ni en el del transporte `brevo` (D-73,
      D-75). El transporte `simulado` escribe el enlace solo en desarrollo
- [ ] **8.1:** ningún fichero de audio en el historial; `scripts/demo-video/salida/`
      y `.playwright-cli/` están ignorados; el guion no escribe ninguna
      contraseña (la sesión la guarda la responsable); los clips y sus JPG
      solo muestran datos de la cuenta de demostración, sin otra pestaña ni la
      barra de direcciones (RF-266)

**Cómo verificarlo:** `git log --all --full-history -- .env .env.produccion
demostracion.local.json demostracion.json` debe salir vacío.

### Errores sin filtración — Principio IV

- [ ] Ninguna respuesta de error contiene trazas, SQL ni nombres de tabla
- [ ] El fallo de credenciales usa **el mismo código** para correo inexistente y
      contraseña incorrecta
- [ ] Todo error sale con la envoltura `{codigo, mensaje, idCorrelacion}`
- [ ] `CATEGORIA_NO_VALIDA` no distingue una categoría inexistente de una ajena;
      un `codPublico` mal formado responde igual que uno desconocido
- [ ] La violación de una restricción de la base sale como `ERROR_INTERNO`, sin
      el nombre de la restricción
- [ ] **V7:** ninguna respuesta lleva `X-Powered-By`, la versión de nginx ni la
      cabecera `Server` de Caddy (D-64, CE-024)
- [ ] **V8 (CE-026):** la petición de recuperación responde **lo mismo**
      (estado, cuerpo salvo la correlación y cabeceras) con cuenta verificada,
      sin verificar, de demostración, sin cuenta y con el límite superado, y
      **responde antes de buscar la cuenta y de enviar** (D-78). Mira el orden en
      el código, no solo la prueba: un `await` del envío antes de responder es
      un hallazgo bloqueante
- [ ] **V8:** `CORREO_SIN_VERIFICAR` solo sale con la contraseña correcta; con
      la incorrecta, `CREDENCIALES_INVALIDAS` aunque la cuenta esté sin
      verificar (RF-251)
- [ ] **V8:** un enlace caducado, usado, anulado o inexistente responde igual:
      `410` con `ENLACE_NO_VALIDO` (RF-256)

### Contrato compartido — Principio V

- [ ] Ningún tipo que cruce la frontera HTTP está declarado dos veces
- [ ] `packages/shared` no tiene dependencias de runtime
- [ ] `id_movimiento`, `id_recurrente` y `generado_hasta` no aparecen en ningún
      tipo compartido ni en ninguna respuesta
- [ ] Los tipos de `packages/shared` coinciden con el `contracts/openapi.yaml` de
      la **V8**, no con los de la V6, la V5 o la V2: los tres códigos de error
      nuevos y `AltaPendiente`, `EnlacePeticion`, `RecuperacionPeticion` y
      `NuevaPasswordPeticion`
- [ ] `UsuarioPerfil` no expone el estado de verificación ni la marca de
      demostración

### Mobile-first — Principio VI

- [ ] Las utilidades sin prefijo aplican al móvil; `sm:`, `md:`, `lg:` añaden
- [ ] Toda acción es ejecutable con cursor y con dedo
- [ ] Objetivos táctiles de 44×44 px como mínimo
- [ ] **Comprobado a 360, 1024 y 1280 px** (constitución, desde la 1.2.0): sin
      desbordamiento horizontal, y a 1024 px ya se ve la vista de escritorio
- [ ] Los gráficos se usan con cursor, con dedo y con teclado (DP-102), y el
      tablón se despliega con los tres
- [ ] Ninguna acción depende de un gesto: nada se cierra solo deslizando
- [ ] **V7:** el botón de instalar lo decide el dispositivo, no la anchura: en
      un ordenador con la ventana estrecha no sale (RF-234)
- [ ] **V8:** las pantallas de verificación y recuperación, con sus estados, a
      360, 1024 y 1280 px; el foco de los campos, con teclado y al tocar, es
      solo su borde de 2 px, y los botones, chips y enlaces conservan el
      contorno (DP-162)
- [ ] **8.1:** la portada con «Descubre Punto Claro» y la vista `/descubre`, a
      360, 1024 y 1280 px; la portada **no pide ningún clip** y la vista solo
      el de la pestaña elegida; con movimiento reducido nada empieza ni avanza
      solo; la pausa mide 44 px (RF-263 a RF-265)

### Migraciones versionadas — Principio VII

- [ ] Todo cambio de esquema está en una migración del repositorio
- [ ] No hay señales de cambios aplicados a mano
- [ ] Las migraciones aplicadas no se han editado después
- [ ] **La V8 tiene dos migraciones, la 24 y la 25**, con el contenido exacto
      de `data-model.md` §11.4. Cualquier otra, o un cambio en `schema.prisma`
      que no sea el suyo, es un hallazgo bloqueante
- [ ] `schema.prisma` se actualizó antes de cada migración, y `prisma migrate
      dev` no propone nada más. Reconstruida desde cero, la base tiene 25
      migraciones y el esquema de `data-model.md` 8.0.0
- [ ] Los contratos de la V6, la V5 y la V2 y los `data-model.md` de la V5 y
      la V2 no se han tocado: son histórico. Los vigentes son los de la V8

### Conservación de los datos — Principio X

- [ ] Ninguna migración destruye, reasigna ni altera datos de personas
      usuarias sin una decisión documentada
- [ ] El procedimiento de publicación del `README.md` incluye la copia previa
      (rama de Neon y volcado) antes de migrar una base con datos reales y cómo
      restaurarla (T350, D-61); la restauración de prueba se hace en el
      PostgreSQL local, nunca en Neon (T356)
- [ ] El migrador nunca ejecuta `migrate reset`; el `README.md` no lo propone
      para un entorno desplegado
- [ ] Ninguna orden del `README.md` ni de una tarea propone `migrate reset`
      contra Neon: producción tiene datos reales desde T357
- [ ] **V8:** las migraciones 24 y 25 **no marcan, borran ni modifican filas**
      (DP-165): ningún `UPDATE`, `DELETE` ni `INSERT` sobre datos de personas
- [ ] **V8:** el `README.md` pone **antes de migrar** la baja de las cuentas de
      prueba con la aplicación, su comprobación en Neon y la copia (T411, T413)
- [ ] **V8:** el borrado diario y la carga de demostración solo borran lo que
      su decisión autoriza (DP-157, DP-172)

### La especificación precede al código — Principio VIII

- [ ] Cada cosa implementada tiene un requisito que la respalde
- [ ] **No hay funcionalidad que nadie pidió**
- [ ] **El constructor no ha modificado ningún documento vinculante**: `git diff
      --stat` del rango sobre `specs/`, `AGENTS.md`, `CONVENTIONS.md`,
      `DESIGN.md`, `REVIEW.md`, `flujo-desarrollo/` y las skills solo puede
      mostrar evidencias anotadas debajo de su tarea en `tasks.md` o el
      documento que una tarea nombra como su fichero, en lo que pide su
      criterio (en la V8: el `README.md` en T411, T412 a T416 para corregir
      un paso que no funcionó tal cual, y T424; `plan.md` en T421; el
      inventario en T423; `.env.example` y `.env.produccion.example` en T385
      y T410). Cualquier
      otro cambio es un hallazgo `Corregir antes de la siguiente fase`, aunque
      el texto nuevo sea correcto: los documentos los cambia la persona
      responsable
- [ ] **Cada constancia usa el método que pide su criterio.** Si el criterio
      dice «en la web», «en navegador» o «en la composición», una constancia
      hecha llamando a la API, con pruebas unitarias o con un servidor aparte
      no lo acredita. Compara el método anotado con las palabras del criterio
      y, si no casan, es `Corregir antes de la siguiente fase`. En la V3, T221
      se dio por buena con peticiones a la API mientras la web de la
      composición seguía siendo la de la sesión 2, y no lo detectó ninguna
      revisión. Vale también al revés: un criterio de la API que pide dos
      ejecuciones simultáneas no se acredita con dos ejecuciones seguidas. En la
      V6, una constancia de «descarga real abierta en una hoja de cálculo»
      (T333) no se acredita leyendo el fichero con la utilidad de prueba. En la
      V7, «en un teléfono físico» (T357, T359) no se acredita con la emulación
      del navegador, ni «desde fuera» (T353, T354) con una orden lanzada en el
      propio servidor. En la V8, «dos gastos a la vez» (T388) no se acredita
      con dos seguidos, ni «en Chrome real con teclado y ratón» (T398) con las
      pruebas unitarias, ni «con un correo real» (T415) con el transporte
      simulado
- [ ] **Una comprobación sobre la composición completa se hizo con imágenes
      reconstruidas** (`--build`) después del último commit que toca código.
      Si la constancia no lo dice, pregúntalo en el informe: sin `--build`,
      Docker sirve la imagen de la última vez

Esto último es el hallazgo más frecuente con un agente que construye: campos de
más, endpoints «que harán falta», un botón extra. Si no está en `spec.md`, es
alcance no acordado, y da igual que sea útil.

---

## Cómo verificar la base de datos

Leer el SQL de una migración no es lo mismo que comprobar que hace lo que dice.
No necesitas ninguna herramienta adicional: `psql` con la cadena de conexión
directa basta. **Desde la V2 la base de desarrollo es la local** de
`docker-compose`.

**La V6 y la V7 no añadieron migraciones; la V8 añade la 24 y la 25**: desde la
fase 48 deben ser **25**. Las consultas de debajo comprueban lo heredado de la
V2, lo de la V5 y, al final, lo de la V8. Lo primero, cuántas hay:

```bash
psql "$DATABASE_URL_UNPOOLED" -c "
  SELECT count(*) FILTER (WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL)
  FROM _prisma_migrations;"
```

```bash
# El disparador debe restaurar created_at, no actualizarlo
psql "$DATABASE_URL_UNPOOLED" <<'SQL'
BEGIN;
INSERT INTO f_movimiento (id_user, tipo_movimiento, dsc_movimiento,
                          value_movimiento, cod_moneda, cod_categoria,
                          fecha_movimiento)
SELECT id_user, 'gasto', 'prueba revisión', 10.00, cod_moneda, 10000, CURRENT_DATE
FROM f_usuario LIMIT 1
RETURNING id_movimiento, created_at \gset
UPDATE f_movimiento SET created_at = '2000-01-01', dsc_movimiento = 'cambiado'
WHERE id_movimiento = :id_movimiento;
SELECT created_at, updated_at FROM f_movimiento WHERE id_movimiento = :id_movimiento;
ROLLBACK;
SQL

# Las restricciones deben rechazar lo que no es válido.
# Las tres sentencias deben FALLAR; si alguna pasa, es un hallazgo.

# Un gasto con una categoría de ingreso (clave compuesta de tipo)
psql "$DATABASE_URL_UNPOOLED" -c "
  INSERT INTO f_movimiento (id_user, tipo_movimiento, dsc_movimiento,
                            value_movimiento, cod_moneda, cod_categoria,
                            fecha_movimiento)
  SELECT id_user, 'gasto', 'tipo cruzado', 10.00, cod_moneda, 500000, CURRENT_DATE
  FROM f_usuario LIMIT 1;"

# Un nivel 1 sin icono
psql "$DATABASE_URL_UNPOOLED" -c "
  INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria,
                           tipo_movimiento)
  VALUES (999999, NULL, 1, 'sin icono', 'gasto');"

# Un importe cero
psql "$DATABASE_URL_UNPOOLED" -c "
  INSERT INTO f_movimiento (id_user, tipo_movimiento, dsc_movimiento,
                            value_movimiento, cod_moneda, cod_categoria,
                            fecha_movimiento)
  SELECT id_user, 'gasto', 'importe cero', 0, cod_moneda, 10000, CURRENT_DATE
  FROM f_usuario LIMIT 1;"

# Catálogo del sistema: gastos 14 / 65 / 105, ingresos 9 / 29
psql "$DATABASE_URL_UNPOOLED" -c "
  SELECT tipo_movimiento, nivel, count(*) FROM d_categoria
  WHERE id_user IS NULL GROUP BY 1, 2 ORDER BY 1, 2;"

# Iconos: 34, y solo los niveles 1 tienen uno
psql "$DATABASE_URL_UNPOOLED" -c "SELECT count(*) FROM d_icono;"
psql "$DATABASE_URL_UNPOOLED" -c "
  SELECT nivel, count(*) FILTER (WHERE cod_icono IS NULL) AS sin_icono,
         count(*) FILTER (WHERE cod_icono IS NOT NULL) AS con_icono
  FROM d_categoria GROUP BY nivel ORDER BY nivel;"

# La vista debe resolver los tres niveles de un nodo hoja
psql "$DATABASE_URL_UNPOOLED" -c "
  SELECT * FROM v_categoria_plana
  WHERE cod_categoria = (SELECT cod_categoria FROM d_categoria
                         WHERE nivel = 3 LIMIT 1);"

# Índices: el de orden con los tres criterios, y los de hermanas con el tipo
psql "$DATABASE_URL_UNPOOLED" -c "
  SELECT tablename, indexdef FROM pg_indexes
  WHERE tablename IN ('f_movimiento', 'd_categoria');"

# El sexo ya no existe: debe devolver NULL
psql "$DATABASE_URL_UNPOOLED" -c "SELECT to_regclass('d_sexo');"
```

**Desde la V5** (fase 27):

```bash
# Índices de la V5, los parciales incluidos
psql "$DATABASE_URL_UNPOOLED" -c "
  SELECT indexname, indexdef FROM pg_indexes
  WHERE indexname IN ('uq_recurrente_publico', 'idx_recurrente_usuario',
                      'idx_recurrente_vivo', 'uq_movimiento_generado');"

# Las cuatro sentencias deben FALLAR; si alguna pasa, es un hallazgo.
# Cada una va en su propia transacción, que se deshace.

# Un recurrente en pausa sin motivo (chk_recurrente_pausa)
psql "$DATABASE_URL_UNPOOLED" <<'SQL'
BEGIN;
INSERT INTO f_recurrente (id_user, tipo_movimiento, dsc_recurrente,
                          value_recurrente, cod_categoria, periodicidad,
                          fecha_inicio, estado, generado_hasta)
SELECT id_user, 'gasto', 'pausa sin motivo', 10.00, 10000, 'mensual',
       CURRENT_DATE, 'pausado', CURRENT_DATE - 1
FROM f_usuario LIMIT 1;
ROLLBACK;
SQL

# Una fecha de fin anterior a la de inicio (chk_recurrente_fechas)
psql "$DATABASE_URL_UNPOOLED" <<'SQL'
BEGIN;
INSERT INTO f_recurrente (id_user, tipo_movimiento, dsc_recurrente,
                          value_recurrente, cod_categoria, periodicidad,
                          fecha_inicio, fecha_fin, generado_hasta)
SELECT id_user, 'gasto', 'fin antes', 10.00, 10000, 'semanal',
       CURRENT_DATE, CURRENT_DATE - 1, CURRENT_DATE - 1
FROM f_usuario LIMIT 1;
ROLLBACK;
SQL

# Un movimiento con recurrente y sin fecha de generación (chk_movimiento_generado)
psql "$DATABASE_URL_UNPOOLED" <<'SQL'
BEGIN;
INSERT INTO f_movimiento (id_user, tipo_movimiento, dsc_movimiento,
                          value_movimiento, cod_moneda, cod_categoria,
                          fecha_movimiento, id_recurrente)
SELECT u.id_user, 'gasto', 'sin fecha', 10.00, u.cod_moneda, 10000,
       CURRENT_DATE, r.id_recurrente
FROM f_usuario u JOIN f_recurrente r ON r.id_user = u.id_user LIMIT 1;
ROLLBACK;
SQL

# Dos movimientos del mismo recurrente y fecha (uq_movimiento_generado):
# el segundo INSERT debe fallar
psql "$DATABASE_URL_UNPOOLED" <<'SQL'
BEGIN;
INSERT INTO f_movimiento (id_user, tipo_movimiento, dsc_movimiento,
                          value_movimiento, cod_moneda, cod_categoria,
                          fecha_movimiento, id_recurrente, fecha_generacion)
SELECT u.id_user, r.tipo_movimiento, 'doble', 10.00, u.cod_moneda,
       r.cod_categoria, DATE '2000-01-01', r.id_recurrente, DATE '2000-01-01'
FROM f_usuario u JOIN f_recurrente r ON r.id_user = u.id_user LIMIT 1;
INSERT INTO f_movimiento (id_user, tipo_movimiento, dsc_movimiento,
                          value_movimiento, cod_moneda, cod_categoria,
                          fecha_movimiento, id_recurrente, fecha_generacion)
SELECT u.id_user, r.tipo_movimiento, 'doble', 10.00, u.cod_moneda,
       r.cod_categoria, DATE '2000-01-02', r.id_recurrente, DATE '2000-01-01'
FROM f_usuario u JOIN f_recurrente r ON r.id_user = u.id_user LIMIT 1;
ROLLBACK;
SQL

# Ningún movimiento generado es de una persona distinta de la de su recurrente:
# debe devolver 0
psql "$DATABASE_URL_UNPOOLED" -c "
  SELECT count(*) FROM f_movimiento m
  JOIN f_recurrente r ON r.id_recurrente = m.id_recurrente
  WHERE m.id_user <> r.id_user;"
```

Las tres últimas necesitan al menos un recurrente en la base de desarrollo. Si
no hay ninguno, anótalo en «Lo que no he podido comprobar».

**Usa siempre `DATABASE_URL_UNPOOLED`** y envuelve en `BEGIN … ROLLBACK` todo lo
que escriba. No dejas rastro y no has modificado nada: sigues siendo de solo
lectura. **Solo contra la base local de `docker-compose`, nunca contra Neon.**

**Desde la V6** (T329), el migrador se comprueba contra una base **nueva y
local**, nunca contra la de desarrollo: si el constructor dejó anotado cómo la
creó, puedes repetirlo; si no, anótalo en «Lo que no he podido comprobar».

**Desde la V8** (fase 48):

```bash
# Columnas, restricción e índices de la V8
psql "$DATABASE_URL_UNPOOLED" -c "
  SELECT indexname, indexdef FROM pg_indexes
  WHERE indexname IN ('idx_usuario_sin_verificar', 'uq_enlace_hash',
                      'idx_enlace_usuario_tipo');"
psql "$DATABASE_URL_UNPOOLED" -c "
  SELECT conname FROM pg_constraint
  WHERE conname IN ('chk_demostracion_verificada', 'chk_enlace_tipo',
                    'chk_enlace_caducidad');"

# Las dos sentencias deben FALLAR; si alguna pasa, es un hallazgo.
# Cada una va en su propia transacción, que se deshace.

# Una cuenta de demostración sin verificar (chk_demostracion_verificada)
psql "$DATABASE_URL_UNPOOLED" <<'SQL'
BEGIN;
UPDATE f_usuario SET es_demostracion = true, correo_verificado_en = NULL
WHERE id_user = (SELECT id_user FROM f_usuario LIMIT 1);
ROLLBACK;
SQL

# Un enlace de un tipo que no existe (chk_enlace_tipo)
psql "$DATABASE_URL_UNPOOLED" <<'SQL'
BEGIN;
INSERT INTO f_enlace_cuenta (id_user, tipo, token_hash, expira_en)
SELECT id_user, 'otro', 'x', now() + interval '1 hour' FROM f_usuario LIMIT 1;
ROLLBACK;
SQL

# Ningún secreto en claro: todos los resúmenes son SHA-256 en hexadecimal
# (64 caracteres). Debe devolver 0
psql "$DATABASE_URL_UNPOOLED" -c "
  SELECT count(*) FROM f_enlace_cuenta WHERE token_hash !~ '^[0-9a-f]{64}$';"

# Ninguna cuenta de demostración sin verificar: debe devolver 0
psql "$DATABASE_URL_UNPOOLED" -c "
  SELECT count(*) FROM f_usuario
  WHERE es_demostracion AND correo_verificado_en IS NULL;"
```

Las migraciones 24 y 25 **no tocan filas**: compruébalo leyendo su SQL, no con
una consulta.

---

## Qué revisar en cada fase

Las listas de las fases 0 a 7 de la V1, de las fases 8 a 14 de la V2, de las
fases 15 a 19 de la V3, de las fases 20 a 26 de la V4, de las fases 27 a 33 de
la V5, de las fases 34 a 39 de la V6 y de las fases 40 a 47 de la V7 están en
el historial de este fichero. Lo que de ellas sigue valiendo para todo el
código está en las comprobaciones que no se negocian.

**En todas las fases de la V8:**

- Ninguna dependencia nueva: ni el SDK de Brevo, ni `nodemailer`, ni ningún
  paquete de npm (D-73).
- Lo tocado en la web usa los tokens de `DESIGN.md` 3.7.0, sin valores
  arbitrarios ni tokens heredados.
- Textos que coinciden con `DESIGN.md` §11.6, o con los de versiones
  anteriores si §11 no los recoge. Los de los correos también.
- Ninguna prueba borrada sin sustituto; el número de pruebas de la API y de la
  web no baja. Las que esperaban sesión tras el alta se cambian, citando RF-016.
- Ninguna migración salvo la 24 y la 25.
- Ningún secreto, IP, contraseña de demostración ni correo de persona en el
  rango (`git diff` y constancias), y ningún secreto de enlace en un registro.

### Fase 48 · Base (T382–T389)

- **T382:** los tres códigos y los cuatro tipos como en el contrato 8.0.0;
  `ENLACE_NO_VALIDO` en `410` y `DEMASIADOS_ENVIOS` en `429`
- **T383, T384:** `schema.prisma` antes de migrar; el SQL a mano de
  `data-model.md` §5.1 y §5.6 exacto, el índice parcial incluido; **las
  migraciones no tocan filas**; `prisma migrate dev` no propone nada más; la
  base reconstruida desde cero tiene 25 migraciones
- **T385:** la API no arranca en los tres casos de su criterio, y el mensaje no
  muestra valores; `URL_PUBLICA` obligatoria
- **T386:** una sola llamada `fetch`, 10 s, sin reintentos; el registro no
  contiene el enlace, el cuerpo, la clave ni el correo del destinatario (lee el
  código del registro de errores, no solo la prueba); el simulado escribe el
  enlace solo en desarrollo
- **T387:** textos exactos de §11.6; el nombre escapado (prueba con `<`, `&` y
  comillas); sin `<img>`; texto plano con el enlace en su línea
- **T388:** 32 bytes aleatorios en `base64url`; solo el SHA-256 en la base;
  **gastar es una sola sentencia** (`UPDATE … RETURNING`) y la prueba de dos a
  la vez existe; anular los anteriores en la misma transacción; caducidad con
  `now()` de la base; la URL con `URL_PUBLICA` y el secreto en el fragmento,
  **nunca con `Host`**
- **T389:** el límite de RN-002 no cambia; el nuevo usa el mismo origen de red

### Fase 49 · API (T390–T397)

- **El alta no emite cookies** y envía **después** de responder; un fallo de
  envío no cambia la respuesta
- **`CORREO_SIN_VERIFICAR` solo tras la contraseña correcta**, y ese intento
  no cuenta para RN-002
- **Verificación:** revoca la sesión de la cookie antes, y un enlace que no
  vale **no la toca**; `correo_verificado_en` no vuelve a `NULL`
- **Reenvío:** contraseña incorrecta cuenta como fallido; límites por cuenta
  (los dos tipos juntos) y por origen de red
- **Recuperación (CE-026):** `202` **antes** de buscar la cuenta; los cinco
  casos idénticos; solo envía a una cuenta verificada que no es de
  demostración; **la contraseña inválida no gasta el enlace**; guardar revoca
  todas las sesiones y no abre ninguna; la comprobación no gasta
- **Borrado diario:** una a una, con la condición repetida; la prueba con dos
  personas y los cinco casos de D-80
- **T397 (punto de control):** `aislamiento.spec.ts` con las rutas nuevas; la
  comparación de respuestas de CE-026; la búsqueda de secretos en el registro
  de las pruebas; las cuentas de demostración sin correos

### Fase 50 · Web (T398–T406)

- **Foco:** los campos sin contorno y con su borde de 2 px, con teclado y al
  tocar; los botones, chips y enlaces con su contorno. Comprobado en navegador
  real
- **El alta no hidrata la sesión**, y va a «Revisa tu correo» con el correo en
  el estado de la navegación, **nunca en la dirección**
- **El secreto se lee del fragmento y desaparece de la dirección**
  (`history.replaceState`); nunca se envía en la ruta ni en la consulta
- **`/verificar` y `/recuperar` sin `sinSesionGuard`**; las otras dos rutas
  nuevas, con él; `app.routes.spec.ts` demuestra que las rutas anteriores
  siguen llegando donde llegaban
- El interceptor de renovación no intenta renovar ante `CORREO_SIN_VERIFICAR`
- Aviso de acceso con `role="status"`, sin mover el foco, con las cuatro
  variantes de §8.31
- El pie en las pantallas nuevas y en ninguna con sesión
- Comprobado en navegador real a 360, 1024 y 1280 px, con teclado
- Auditoría de web-design-guidelines

### Fase 51 · Demostración (T407–T409)

- **T408 (punto de control):** una transacción; **se detiene** ante un correo de
  una cuenta normal, sin cambiar nada; solo borra cuentas con la marca; las
  crea verificadas y marcadas; argon2id con el servicio de la API; ninguna
  contraseña en la salida; la prueba con otra cuenta en la base
- Importes en céntimos enteros escritos como cadena; fechas `YYYY-MM-DD` sin
  `Date` para la aritmética; «hoy» de la base en hora de España; sin
  recurrentes
- `demostracion.local.json` y `demostracion.json` en `.gitignore`; el ejemplo,
  ficticio
- **T409:** la constancia dice que la comprobación se hizo con consultas a la
  base y que el constructor no abrió el fichero; sin contraseñas

### Fase 52 · Procedimiento y publicación (T410–T416)

- **T410:** ensayo contra el PostgreSQL local, **nunca contra Neon**; las 25
  migraciones sobre una base con datos de la V7 sin cambiar sus filas; la API
  arranca con una clave ficticia y no con `simulado` en producción; la carga
  de demostración con `run --rm`; imágenes construidas después del último
  commit que toca código
- **T411 (punto de control):** se puede seguir sin leer el código; **la baja de
  las cuentas de prueba, su comprobación y la copia van antes de migrar**;
  ninguna orden con valores reales; el fichero de demostración con permisos
  `600`; la vuelta atrás a la `v1.1.0` con su advertencia; la responsable lo da
  por bueno
- **T412 a T416:** las constancias existen y siguen su criterio, **sin la clave
  de Brevo, contraseñas, IP ni el correo de la responsable**; lo comprobado
  «desde fuera» se hizo desde fuera; si la redirección de Brevo perdió el
  fragmento, la tarea se paró (T415)
- Las correcciones del `README.md` hechas en estas tareas están en el rango y
  son coherentes con lo que se ejecutó

### Fase 53 · Validación y cierre (T417–T425)

- **CE-001** con la medida descontada (total menos el tiempo de ir al correo),
  en un teléfono físico, con una persona que no conoce la aplicación; sin
  datos personales suyos
- **T418:** las dos cuentas de prueba dadas de baja al terminar
- Cada escenario de HU-1 y HU-11 tiene al menos una prueba automatizada que
  pasa, con la correspondencia anotada
- CE-005 medido **en navegador real**; auditoría con sus hallazgos resueltos o
  anotados
- `plan.md` §6 se apoya en evidencias reales contra la constitución 1.4.0
- **T422:** si no hubo red con IPv6, no se crearon los `AAAA` y el punto vuelve
  al inventario
- El inventario retira la recuperación de contraseña (y el IPv6, si se hizo) y
  pasa a la carpeta de la V9 con `git mv` en un commit propio
- Las suites completas y `pnpm lint` pasan; ninguna prueba marcada como
  pendiente ni desactivada

### Fase 54 · «Descubre Punto Claro» (T426–T438, 8.1)

- Solo la web, `scripts/demo-video/`, `.gitignore` y la documentación: nada
  en `apps/api/`, `packages/shared/`, Prisma, `nginx.conf.template`,
  `docker-compose*`, `despliegue/` ni en ningún `package.json`
- **T426 a T430** se hicieron para la primera versión y ya se revisaron en
  parte; T427, T428 y T430 están sustituidas. No las revises de nuevo: revisa
  que T431 las retira
- **T431:** no quedan `video-demo/`, la ruta `demo`, las variantes de
  `VentanaComponent` ni `MUSICA.md`; las demás ventanas, sin cambios; la baja de
  pruebas, explicada con cifras; `public/demo/` no entró en ningún commit
- **T432:** un enlace real a `/descubre` en la tarjeta `melocoton`, con
  `caret-right`; la ilustración sin cambios
- **T433:** `tablist` accesible con flechas, Inicio y Fin; solo el clip elegido
  con fuente; `muted` y `playsinline`; avance con `ended`, bucle al elegir,
  pausa de 44 px, movimiento reducido y error; los textos de §11.7 a la letra
- **T434:** `/descubre` con `sinSesionGuard`, enlaces reales a `/registro` y a
  `/`, y el pie
- **T435 y T436:** `montar.mjs` sin shell; con `ffprobe`, los cuatro clips son
  H.264 **sin pista de sonido**, de 8 a 12 s y 1,5 MB como mucho, con su JPG;
  sin rótulos; mira los JPG: solo datos de demostración; el visto bueno de la
  responsable en la constancia
- **T437:** escenarios de HU-12 con su correspondencia; CE-005 en navegador
  real; la pestaña de red sin clips en la portada; `/descubre` al recargar; lo
  que solo se ve en un teléfono, remitido a T440
- Auditoría de web-design-guidelines sobre la portada y la vista

### Fase 55 · Publicación de `v1.3.0` (T439–T441, 8.1)

- Todas [R]: solo las constancias
- **T439:** el envío real del paso 9, con el botón del correo claro y sin
  subrayar en Gmail y en Outlook (M-18); `/descubre` al abrirla directamente y
  al recargar; los MP4 servidos como `video/mp4`, con `206` a una petición por
  rangos; la portada sin pedir clips
- **T440:** cada punto en un iPhone y un Android, con modelo, sistema, navegador
  y resultado, y el aviso de 44 px (M-21)
- Sin IP, correos ni datos personales en las constancias

---

## Errores que vas a encontrar

Por frecuencia esperada en la V8:

1. **Responder la recuperación después de buscar la cuenta o de enviar**, o
   distinguir los casos por el texto, el estado o las cabeceras (CE-026)
2. **Gastar el enlace al abrirlo**, en un `GET`, o en dos pasos (leer y después
   marcar) en lugar de una sola sentencia
3. **El secreto del enlace en claro**: en la base, en un registro, en la ruta o
   la consulta de una URL, o en la barra de direcciones tras leerlo
4. **La URL del correo construida con la cabecera `Host`**
5. **`CORREO_SIN_VERIFICAR` con la contraseña incorrecta**, o el intento sin
   verificar contado como fallido
6. **Una migración que marca, borra o modifica filas**, o una tercera migración
7. **El borrado diario con una sola sentencia**, o que alcanza a una cuenta
   verificada o de demostración
8. **La carga de demostración que sigue** ante un correo de una cuenta normal,
   o que escribe contraseñas en su salida
9. **Un correo real enviado desde las pruebas**, o pruebas e2e sin
   `CORREO_TRANSPORTE=simulado`
10. **El nombre sin escapar** en el HTML del correo
11. **El contorno de foco quitado también a botones, chips o enlaces**, o
    dejado en los campos
12. **`sinSesionGuard` en `/verificar` o `/recuperar`**, o el correo de la
    persona en una dirección de la web
13. **Pruebas de alta borradas** en lugar de cambiadas a la conducta nueva
14. **Un secreto, la IP, una contraseña de demostración o el correo de la
    responsable** en un fichero, en el `README.md` o en una constancia
15. **Funcionalidad que nadie pidió**: cambio de correo, cola de envíos,
    reintentos, plantillas de Brevo, avisos de rebote, recurrentes en la
    demostración. Compruébalo contra los siete `spec.md`
16. **Textos improvisados** que no coinciden con `DESIGN.md` §11.6
17. **Mezcla de inglés y castellano** en los nombres. El dominio va en
    castellano; los sufijos de patrón del framework, en inglés

---

## Lo que no es tu trabajo

- **No propongas refactorizaciones** que no corrijan un defecto
- **No critiques decisiones ya razonadas** en `research.md` sin un argumento
  nuevo
- **No pidas más pruebas** de las que `tasks.md` exige
- **No evalúes el diseño visual** más allá de su correspondencia con `DESIGN.md`
- **No arregles nada.** Ni una línea

Un informe honesto de dos hallazgos reales vale más que veinte observaciones de
estilo. Si una fase está bien, dilo y ya está.
