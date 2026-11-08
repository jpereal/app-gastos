# Investigación y decisiones técnicas — App de Control de Gastos, V3

**Feature:** `003-gastos-v3`
**Versión:** 3.0.0
**Fecha:** 2026-11-05
**Estado:** borrador, pendiente de revisión por la responsable del proyecto
**Base:** `specs/002-gastos-V2/research.md` v2.0.1
**Documentos de referencia:** `spec.md` v3.0.0 y `decisiones-previas.md`
(DP-52 a DP-70) de esta carpeta

> **Documento de cambios** (DP-70). Recoge solo las decisiones técnicas nuevas
> de la V3, de D-29 en adelante, y las revisiones de decisiones anteriores.
> **Las decisiones D-01 a D-28 siguen vigentes** tal como están en el
> `research.md` de la V2, salvo lo que diga el apartado «Revisiones de
> decisiones de la V2». Donde este documento dice algo, manda sobre la V2.
>
> Como en las versiones anteriores, `plan.md` recoge **qué** se ha decidido y
> este documento **por qué**, qué alternativas se descartaron y cuándo conviene
> revisar cada decisión.

---

## Resumen

| ID | Ámbito | Decisión | Principal descartada | Origen |
|---|---|---|---|---|
| D-29 | Frontend · API | El frontend llama a `/api` por ruta relativa, a través de un proxy | Fichero de configuración leído al arrancar | DP-55 |
| D-30 | Comprobación local | Composición completa (base, API y web) con las imágenes reales, reutilizando la base de desarrollo | Comprobar cada imagen por separado | DP-56 |
| D-31 | Imagen de la API | Se mantiene la poda, con un script que la comprueba | Empaquetar la API en un único fichero | DP-57 |
| D-32 | Pruebas | La prueba de reconstrucción del esquema se ejecuta aparte, después del resto | Subir el límite de tiempo | DP-60 |
| D-33 | Configuración | La configuración validada se inyecta como proveedor propio de Nest | `@nestjs/config` | DP-61 |
| D-34 | Accesibilidad | La lista agrupada por día sin `role="feed"` | Mantener el patrón feed | DP-59 |
| D-35 | Edición | Ruta propia de edición; el origen viaja en el estado de la navegación | Parámetro en la URL | DP-63 |
| D-36 | Interfaz | Las denominaciones de los niveles, en una constante del frontend | En `packages/shared` | DP-65 |

**Revisiones de decisiones de la V2:** D-10 (sesión), por D-29. Ninguna
decisión de la V2 queda sustituida.

---

## D-29 · El frontend llama a `/api` por ruta relativa, a través de un proxy

**Contexto.** `API_BASE_URL` devuelve `'http://localhost:3000/api'`, fijado al
compilar. La imagen de la web es una compilación estática servida por nginx y
no puede recibir la dirección por entorno (H-12 de la V1). Decidido en DP-55.

| Opción | Valoración |
|---|---|
| **Ruta relativa `/api` y proxy delante** | Una sola imagen sirve en cualquier entorno. Web y API comparten origen: sin CORS en el navegador y sin cookies entre sitios |
| Fichero de configuración generado al arrancar nginx y leído antes de iniciar Angular | Mantiene dos orígenes, CORS y cookies entre sitios. Añade una petición y código de arranque |
| Una compilación por entorno | Rompe el principio de una imagen para todos los entornos |

**Cómo queda.**

- `API_BASE_URL` pasa a valer `'/api'`. Se conserva como `InjectionToken`, para
  que las pruebas puedan sustituirlo.
- **En la imagen de la web**, la configuración de nginx pasa a ser una
  plantilla. La imagen `nginx-unprivileged` sustituye las variables de entorno
  definidas al arrancar, y la plantilla reenvía `/api/` al destino de la
  variable `API_UPSTREAM` (por ejemplo, `http://api:3000`). Las variables
  propias de nginx (`$uri`, `$host`…) no se tocan, porque no están definidas en
  el entorno.
- **En desarrollo**, `ng serve` hace lo mismo con un `proxy.conf.json` enlazado
  desde `angular.json`. Es una función del propio servidor de desarrollo de
  Angular: no hay dependencia nueva.
- **IP del cliente detrás del proxy.** Con un proxy delante, la API ve la IP
  del proxy, y el límite de intentos de RN-002 contaría a todas las personas
  como una sola. Se resuelve con dos mitades a la vez: el proxy añade
  `X-Forwarded-For` con la IP original y la API lo lee con `TRUST_PROXY=1`.
  - En desarrollo no se configura ninguna de las dos, porque navegador,
    `ng serve` y API son todos `127.0.0.1` y no cambiaría nada. El `.env`
    sigue con `TRUST_PROXY=0`.
  - En la composición completa (D-30) se configuran las dos: nginx añade la
    cabecera y la API arranca con `TRUST_PROXY=1`.
  - En un despliegue son obligatorias.
  - `TRUST_PROXY` nunca debe superar el número real de proxies: si la API se
    fía de la cabecera sin proxy delante, cualquiera puede falsearla.

**Consecuencias en la sesión.** Ver la revisión de D-10.

**Cuándo revisarla.** Si la API tuviera que servir a otros clientes con su
propio dominio, o si el despliegue separase web y API en orígenes distintos.

---

## D-30 · Composición completa en local, reutilizando la base de desarrollo

**Contexto.** D-29 y D-31 solo se comprueban de verdad con las imágenes reales
funcionando juntas. La V3 no se despliega (DP-53), y la configuración de las
sondas en un orquestador se aplaza. Decidido en DP-56.

**Decisión.** Un segundo fichero de composición en la raíz, distinto del
`docker-compose.yml` de desarrollo, que solo levanta PostgreSQL y no cambia.
Levanta tres servicios:

- **`db`:** el mismo servicio y el mismo volumen que el de desarrollo. La base
  ya está migrada y sembrada con los comandos habituales.
- **`api`:** la imagen de `apps/api/Dockerfile`, con la cadena de conexión
  apuntando al servicio `db` y `TRUST_PROXY=1`.
- **`web`:** la imagen de `apps/web/Dockerfile`, con `API_UPSTREAM` apuntando
  al servicio `api`. Es el único puerto que se publica.

**Por qué reutilizar la base de desarrollo.** La imagen de la API no puede
migrar ni sembrar (EM-024, D-31). Resolver eso es trabajo de despliegue y queda
fuera de la V3. Reutilizar la base que ya migra y siembra `prisma migrate dev`
evita resolverlo a medias.

**Variables.** Se leen del único `.env` de la raíz (`AGENTS.md`). Las que
cambian dentro de la composición (cadena de conexión, `API_UPSTREAM`,
`TRUST_PROXY`, `CORS_ORIGIN`) se fijan en el propio fichero de composición, a
partir de las del `.env`. No se crea un segundo `.env`.

**Cookies sin HTTPS.** Las cookies llevan `Secure` siempre (D-10). Funcionan
igual en `http://localhost`, porque los navegadores tratan `localhost` como
contexto seguro. Fuera de `localhost` haría falta HTTPS, como ya exige el
contrato.

**Lo que no es.** No configura las sondas para ningún orquestador ni sirve como
receta de despliegue. Esas dos cosas siguen pendientes en
`specs/004-gastos-V4/pendientes-futuras-versiones.md`.

**Cuándo revisarla.** Al abordar el despliegue: la composición local puede
servir de punto de partida, pero no lo sustituye.

---

## D-31 · Se mantiene la poda de la imagen de la API, con un script que la comprueba

**Contexto.** Tras `pnpm deploy --prod`, el `Dockerfile` borra a mano la CLI de
Prisma, `typescript` y `@prisma/engines`, que llegan como dependencias
arrastradas (N-01 de la V1). En la V2, T190 comprobó a mano que la imagen
arranca, que esos módulos no se resuelven y que las sondas responden `200`. Lo
que falta es que esa comprobación se pueda repetir sin depender de que alguien
se acuerde. Decidido en DP-57.

| Opción | Valoración |
|---|---|
| **Mantener la poda y automatizar la comprobación** | Sin dependencias nuevas. Si se cuela otra herramienta o la poda deja de funcionar, el script falla |
| Empaquetar la API en un único fichero | Dependencia nueva. Prisma y argon2 traen binarios nativos que no se empaquetan: habría que copiarlos aparte, con más fragilidad que la poda |
| Dejarla como está | La deuda sigue abierta: nadie se entera de un cambio |

**Decisión.** Un script versionado que construye la imagen de la API y
comprueba, dentro de ella, que:

1. no se resuelven `prisma`, `typescript` ni `@prisma/engines`;
2. sí se resuelve el cliente de Prisma generado, que la API necesita;
3. la API arranca y su sonda de vida responde `200`. Esto se comprueba dentro
   de la composición de D-30, porque necesita una base.

No forma parte de `pnpm test`, porque exige Docker y tarda minutos. Se ejecuta
al tocar el `Dockerfile` o sus dependencias, y en el cierre de la fase que lo
implementa. Con esto se cierra la deuda N-01: la poda pasa de solución
provisional a decisión con comprobación.

**Cuándo revisarla.** Si Prisma deja de arrastrar su CLI como dependencia de
producción, la poda sobra. Si el empaquetado de binarios nativos se vuelve
sencillo, conviene reconsiderar el empaquetado único.

---

## D-32 · La prueba de reconstrucción del esquema se ejecuta aparte, después del resto

**Contexto.** `apps/api/test/esquema.spec.ts` crea una base vacía, aplica las 21
migraciones con `prisma migrate deploy` y siembra con `ts-node`, todo en un
`beforeAll` de 90 s. Vitest ejecuta los ficheros de prueba en paralelo, y esa
preparación compite con el resto de suites de integración. El 2026-11-04 tardó
97,6 s, se omitieron sus 31 pruebas y el comando acabó con código 1. Decidido
en DP-60.

| Opción | Valoración |
|---|---|
| **Separarla en su propio grupo, que corre cuando han terminado los demás** | Deja de competir. El resultado no depende de la carga del momento |
| Subir el límite de tiempo | Solo aplaza el problema. Con más migraciones o más suites, vuelve |
| Desactivar el paralelismo de toda la suite | Resuelve el conflicto, pero alarga mucho todas las ejecuciones |

**Decisión.**

1. **Medir antes de cambiar:** cuánto tarda la prueba sola y con la suite
   completa. Las cifras se anotan en la tarea.
2. **Separarla** en un proyecto de Vitest propio, configurado para ejecutarse
   después del resto de la suite de la API y sin otros ficheros en paralelo.
   Vitest 4 permite repartir una configuración en proyectos y ordenar en qué
   turno se ejecuta cada uno. El mecanismo concreto se comprueba al
   implementarlo.
3. `pnpm --filter api test` sigue ejecutando las dos partes, con el mismo
   número de pruebas que antes.

El límite de 90 s solo se ajusta si la medición aislada lo justifica, y con esa
cifra como argumento.

**Por qué importa.** La autocomprobación del flujo de agentes tiene que dar
siempre el mismo resultado. Si el script la usa como corte antes de revisar
(mejora 2 del README del flujo, §15), un fallo intermitente bloquea revisiones
sin motivo.

**Cuándo revisarla.** Si el número de migraciones crece tanto que la prueba
aislada se acerca al límite: entonces conviene partir de una base de referencia
en lugar de reconstruir desde cero.

---

## D-33 · La configuración validada se inyecta como proveedor propio de Nest

**Contexto.** `validarEntorno()` comprueba el entorno al arrancar, pero cuatro
ficheros vuelven a leer `process.env` por su cuenta: `auth/cookies.ts`,
`auth/token.service.ts`, `auth/refresh.service.ts` y `catalogos/cache.ts`,
algunos con comprobaciones repetidas (EM-006). Decidido en DP-61.

| Opción | Valoración |
|---|---|
| **Proveedor propio con la configuración ya validada** | Sin dependencias. Reutiliza `validarEntorno()` tal como está |
| `@nestjs/config` | Dependencia nueva para algo que el proyecto ya resuelve. Su validación habitual pasa por otra biblioteca de esquemas |

**Decisión.**

- Un módulo global de configuración expone, con un token de inyección, el
  objeto `ConfiguracionEntorno` que devuelve `validarEntorno()`. Se valida una
  sola vez, al arrancar, como hoy.
- Los servicios la reciben por constructor.
- Las funciones sueltas (`cookies.ts`, `cache.ts`) la reciben como parámetro
  desde quien las llama, que ya es un componente de Nest. Así siguen siendo
  funciones puras y fáciles de probar.
- Se quitan las comprobaciones duplicadas. Los valores derivados, como las
  duraciones en milisegundos, se calculan una vez a partir de la configuración.

**Criterio** (DP-61). Ningún fichero de `apps/api/src` fuera de `config/` y
`main.ts` lee `process.env`, y las pruebas de sesión y de `env.spec.ts` siguen
pasando sin bajar en número.

**Riesgo.** Toca la sesión y las cookies, la parte más delicada. Se mitiga
comprobando antes y después las pruebas de sesión, cookies, refresco y token.

**Cuándo revisarla.** Si la configuración necesitara recargarse en caliente o
por entorno de forma más compleja.

---

## D-34 · La lista agrupada por día, sin `role="feed"`

**Contexto.** El contenedor de la lista declara `role="feed"` con
`aria-busy="false"` fijo. Desde T151 hay una `<section>` por día entre el feed
y los `<article>` de cada movimiento, y el patrón feed exige que los artículos
sean hijos directos. Un lector de pantalla puede navegar mal y no se avisa de la
carga. Decidido en DP-59.

| Opción | Valoración |
|---|---|
| **Quitar `role="feed"`** | Cambio mínimo. Las secciones con su encabezado `<h3>` ya dan una estructura navegable (RF-069) |
| Mantener el feed con una estructura que el patrón admita | Obliga a reestructurar la lista y a ligar `aria-busy` a la carga. Ningún requisito lo pide |

**Decisión.** Se quita `role="feed"` y con él su `aria-busy`. Cada día sigue
siendo una sección con su encabezado, y cada movimiento un `<article>`.

**Cuándo revisarla.** Si una versión futura tuviera requisitos de accesibilidad
certificada (S-07), o si una revisión de accesibilidad pidiera anunciar la
carga de bloques.

---

## D-35 · Ruta propia de edición; el origen viaja en el estado de la navegación

**Contexto.** En la V2 la edición es un modo en memoria del formulario de
`/movimientos/:codPublico`. RF-180 exige una dirección propia, que se mantenga
al recargar. RF-181 hace depender el destino de «Cancelar» de dónde se abrió la
edición. Decidido en DP-63.

**Decisión.**

- **Ruta nueva** `/movimientos/:codPublico/editar`. Usa el mismo componente de
  formulario, que entra directamente en modo edición. El identificador es el
  público (D-21), igual que en el detalle.
- **El botón «Editar» del detalle también navega a esa ruta**, en lugar de
  cambiar el modo en memoria. Así el modo edición siempre tiene su dirección,
  se entre por donde se entre.
- **El origen viaja en el estado de la navegación** (`history.state`), no en la
  URL: `lista` o `detalle`. Al abrir la dirección directamente el estado no existe,
  y al recargar la página de edición el frontend descarta el estado en la primera
  navegación del documento (`idNavegacion === 1`); en ambos casos «Cancelar»
  vuelve a la pantalla principal, como pide RF-181. En navegaciones internas
  posteriores (`idNavegacion > 1`) el origen se conserva aunque el documento se
  haya cargado por recarga.

| Opción para el origen | Valoración |
|---|---|
| **Estado de la navegación** | No ensucia la URL. En apertura directa o al descartarse en la primera navegación tras recargar, «Cancelar» vuelve a la pantalla principal como pide RF-181 |
| Parámetro en la URL (`?desde=detalle`) | Sobrevive a la recarga, pero eso no aporta nada y la URL deja de describir solo lo que se ve |

**Cuándo revisarla.** Si se añadieran más orígenes posibles para la edición.

---

## D-36 · Las denominaciones de los niveles, en una constante del frontend

**Contexto.** RN-023 y RF-182 fijan que la interfaz nombra los niveles 1, 2 y
3 como Grupo, Categoría y Subcategoría. Hoy esos textos están repartidos por
los componentes. Decidido en DP-65.

| Opción | Valoración |
|---|---|
| **Una constante en el frontend** | Las denominaciones son solo de presentación. Un único sitio que cambiar |
| En `packages/shared` | El API no las usa: no cruzan la frontera, y el Principio V no aplica |
| Textos sueltos en cada plantilla | Es lo que hay hoy, y por eso hay que buscarlos uno a uno |

**Decisión.** Una constante en `apps/web/src/app/shared/` con el nombre de cada
nivel. Los componentes la usan para etiquetas, marcadores y textos que nombran
un nivel. Los textos con frase propia («+ Añadir subcategoría a «…»») se
escriben con la denominación que corresponda, pero el nombre del nivel sale de
la constante.

**Cuándo revisarla.** Si la aplicación se tradujera a otros idiomas (S-05):
entonces pasarían a la solución de internacionalización.

---

## Revisiones de decisiones de la V2

### D-10 · JWT en cookies `HttpOnly`, con rotación — Revisión V3

**Qué cambia con D-29.** Web y API pasan a compartir origen, tanto en
desarrollo (proxy de `ng serve`) como en la composición local (proxy de nginx).

- **Las cookies no cambian.** `HttpOnly`, `Secure`, `SameSite=Lax` y ruta `/`.
  Al no llevar `Domain`, quedan asociadas al host que ve el navegador, que
  ahora es el de la web.
- **CORS se mantiene configurado** con origen exacto (`CORS_ORIGIN`), aunque
  con el mismo origen el navegador no lo aplica. Retirarlo sería un cambio de
  seguridad sin necesidad en una versión que no se despliega. Se revisará al
  desplegar.
- **La protección frente a peticiones falsificadas entre sitios** sigue siendo
  `SameSite=Lax`, y con el mismo origen es más sólida: la sesión no depende de
  cookies entre sitios, que los navegadores restringen cada vez más.

---

## Decisiones aplazadas

Se añaden a las del `research.md` de la V2. La de la V2 sobre el reset de la
rama de desarrollo de Neon pasa de «V3» a la primera versión que se despliegue
(DP-53).

| Cuestión | Motivo del aplazamiento | Cuándo |
|---|---|---|
| Configurar las sondas de salud en un orquestador | Sin despliegue no hay orquestador que las consulte (DP-53) | Junto con la estrategia de despliegue y EM-024 |
| Retirar CORS de la API | Con el proxy no se aplica, pero retirarlo es un cambio de seguridad sin beneficio mientras no se despliegue | Al desplegar |
| Instalación como aplicación (manifiesto web) | Aplazada por decisión de la responsable. Técnicamente no exige service worker ni dependencias nuevas | V4+ |
