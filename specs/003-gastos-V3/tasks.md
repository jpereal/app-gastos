# Tareas — App de Control de Gastos, V3

**Feature:** `003-gastos-V3`
**Versión:** 3.0.0
**Fecha:** 2026-11-06
**Estado:** borrador, pendiente de revisión por la responsable del proyecto
**Documentos de referencia:** `spec.md` v3.0.0, `research.md` v3.0.0,
`plan.md` v3.0.0 y `decisiones-previas.md` de esta carpeta; `DESIGN.md` v2.1.0
(§13). Para lo que la V3 no cambia, los documentos de la V2 (DP-70).

---

## Cómo leer este documento

Cada tarea tiene la forma de las versiones anteriores:

```
- [ ] **T192** [P] · Título de la tarea
  `ruta/al/fichero.ts` · Req: RF-XXX · Dep: T000
  ✓ Criterio comprobable de que está terminada
```

- **[P]** señala que la tarea no depende de la inmediatamente anterior y puede
  abordarse en paralelo o en otro orden dentro de su fase.
- **Req** es el requisito de `spec.md` que satisface. Una tarea sin requisito es
  infraestructura o deuda técnica, y cita entre paréntesis la decisión que la
  justifica (Principio VIII).
- **Dep** son las tareas que deben estar terminadas antes. Las de la V1 y la V2
  (T001–T191) se dan por terminadas.
- **✓** es el criterio de terminación.

**La numeración continúa la de la V2** (DP-54): tareas desde T192 y fases desde
la 15.

| Fase | Al terminarla tienes | Tareas |
|---|---|---|
| 15 · Fiabilidad de la base | Suite de la API estable y configuración inyectable | T192–T197 |
| 16 · Infraestructura local | La aplicación completa en Docker, detrás de un proxy | T198–T203 |
| 17 · Movimientos | Editar desde la lista, volver arriba, una sola ×, lista accesible | T204–T209 |
| 18 · Categorías | Denominaciones nuevas, madre en dos pasos y árbol plegable | T210–T218 |
| 19 · Cierre | V3 verificada | T219–T225 |

**34 tareas.** Ninguna está bloqueada: los textos y el diseño están cerrados en
`DESIGN.md` §13.

**Entorno.** Como en la V2, se desarrolla contra el PostgreSQL local de
`docker-compose.yml`. **La V3 no tiene migraciones**: si una tarea parece
necesitar una, se para y se señala. No se toca Neon (DP-53).

**Sin dependencias nuevas** (`plan.md` §1). Si una tarea parece necesitar una,
se para y se propone (`AGENTS.md`).

---

## Fase 15 · Fiabilidad de la base

Primero, que la autocomprobación dé siempre el mismo resultado (DP-60). Después,
la configuración inyectable, que toca la sesión y conviene tener hecha antes de
poner un proxy delante.

- [ ] **T192** · Medición de la prueba de reconstrucción del esquema
  `apps/api/test/esquema.spec.ts` · Req: — (DP-60, D-32) · Dep: —
  ✓ Anotados debajo de esta tarea, sin cambiar código: la duración del `beforeAll` de `esquema.spec.ts` ejecutado solo (tres veces) y dentro de `pnpm --filter api test` completo (tres veces), con el código de salida de cada ejecución y el número total de pruebas de la API

  **Medición registrada (2026-11-07):**
  - Número total de pruebas de la API: 556 pruebas en 51 ficheros.
  - `esquema.spec.ts` ejecutado solo:
    - Ejecución 1: 49,06 s (código de salida: 0, 31 pruebas pasadas)
    - Ejecución 2: 9,54 s (código de salida: 0, 31 pruebas pasadas)
    - Ejecución 3: 9,67 s (código de salida: 0, 31 pruebas pasadas)
  - `esquema.spec.ts` dentro de `pnpm --filter api test` completo:
    - Ejecución 1: 12,19 s en `esquema.spec.ts` (duración total suite: 60,43 s, código de salida: 0, 556 pruebas pasadas)
    - Ejecución 2: 26,87 s en `esquema.spec.ts` (duración total suite: 33,71 s, código de salida: 0, 556 pruebas pasadas)
    - Ejecución 3: 26,97 s en `esquema.spec.ts` (duración total suite: 34,66 s, código de salida: 0, 556 pruebas pasadas)

- [ ] **T193** · Prueba del esquema en su propio proyecto de Vitest
  `apps/api/vitest.config.ts`, `apps/api/package.json` · Req: — (DP-60, D-32) · Dep: T192
  ✓ `pnpm --filter api test` ejecuta primero el resto de la suite y después `esquema.spec.ts`, sin otros ficheros a la vez; el total de pruebas es el mismo que el anotado en T192; **cinco ejecuciones seguidas** terminan con código 0; el límite de 90 s solo cambia si la medición de T192 lo justifica, y la cifra queda anotada

- [ ] **T194** [P] · EM-019: retirada de `vitest.config.ts` de la web
  `apps/web/vitest.config.ts` · Req: — (DP-62) · Dep: —
  ✓ El fichero no existe; `pnpm --filter web test` ejecuta el mismo número de pruebas que antes de borrarlo, anotado antes y después

  **Pruebas de la web antes y después de la retirada (2026-11-07):**
  - Antes de borrar `vitest.config.ts` (en commit `558813a`): 419 pruebas en 35 ficheros (código de salida: 0).
  - Después de borrar `vitest.config.ts`: 419 pruebas en 35 ficheros (código de salida: 0).

- [ ] **T195** · Módulo de configuración inyectable
  `apps/api/src/config/`, `apps/api/src/app.module.ts`, `apps/api/src/main.ts` · Req: — (DP-61, D-33) · Dep: T193
  ✓ Un módulo global provee, con un token propio, la `ConfiguracionEntorno` que `main.ts` valida **una sola vez** con `validarEntorno()`; prueba unitaria del proveedor; sin `@nestjs/config` ni otra dependencia

- [ ] **T196** · Sesión con la configuración inyectada
  `apps/api/src/auth/token.service.ts`, `refresh.service.ts`, `cookies.ts` y quien llama a sus funciones · Req: — (DP-61, D-33) · Dep: T195
  ✓ Ninguno de estos ficheros lee `process.env`; las duraciones se convierten a milisegundos en un solo sitio; se retiran las comprobaciones duplicadas del secreto; las pruebas de `env.spec.ts`, cookies, token, refresco y sesión pasan y **no bajan en número**

- [ ] **T197** · Caché de catálogos con la configuración inyectada y cierre de EM-006
  `apps/api/src/catalogos/cache.ts` y quien la llama · Req: — (DP-61, D-33) · Dep: T196
  ✓ `cache.ts` no lee `process.env`; **ningún fichero de `apps/api/src` fuera de `config/` y `main.ts` lee `process.env`** (búsqueda anotada); la suite de la API pasa con el mismo número de pruebas que en T193

  **Búsqueda de `process.env` y recuento de pruebas (2026-11-07):**
  - Comando de búsqueda: `Get-ChildItem -Path "apps/api/src" -Recurse -Filter "*.ts" | Select-String -Pattern "process\.env"`
  - Resultado: Únicamente aparece en `apps/api/src/config/env.ts` (línea 66, valor por defecto del argumento opcional `validarEntorno(env = process.env)`) y en `apps/api/src/config/config.module.spec.ts`. Cero coincidencias en controladores, servicios, middlewares o utilidades de `apps/api/src` fuera de `config/` y `main.ts`.
  - Recuento de pruebas de la API tras T197: 559 pruebas en 52 ficheros (frente a 556 en T192/T193; 3 pruebas unitarias añadidas en `config.module.spec.ts`). Todas pasan (código de salida: 0).

---

## Fase 16 · Infraestructura local

La web llama a la API por `/api` y la aplicación completa se levanta en Docker,
detrás de un proxy, con la imagen podada comprobada. **Ningún cambio funcional.**

- [ ] **T198** · Frontend por ruta relativa y proxy de desarrollo
  `apps/web/src/app/core/auth/auth.service.ts`, `apps/web/proxy.conf.json`, `apps/web/angular.json` · Req: — (DP-55, D-29) · Dep: T197
  ✓ `API_BASE_URL` vale `'/api'`; `proxy.conf.json` reenvía `/api` a `http://localhost:3000`, sin `xfwd`; con `pnpm --filter web start`, en `http://localhost:4200` funcionan registro, inicio de sesión, alta, lista y refresco de sesión, con las peticiones a `localhost:4200/api` y sin errores de CORS en consola; el `.env` de desarrollo no cambia; las pruebas de la web pasan

- [ ] **T199** · Renombrado de la configuración de nginx a plantilla
  `apps/web/nginx.conf` → `apps/web/nginx.conf.template` · Req: — (D-29) · Dep: T198
  ✓ Un commit con **solo** el `git mv`, sin cambios de contenido; `git log --follow` sobre el fichero nuevo muestra su historial (`AGENTS.md`)

- [ ] **T200** · Proxy de `/api` en la imagen de la web
  `apps/web/nginx.conf.template`, `apps/web/Dockerfile` · Req: — (DP-55, D-29) · Dep: T199
  ✓ La plantilla reenvía `/api/` a `${API_UPSTREAM}` con las cabeceras `Host`, `X-Forwarded-For` y `X-Forwarded-Proto`; el `Dockerfile` la copia a `/etc/nginx/templates/`; la imagen se construye y, arrancada con `API_UPSTREAM`, la configuración generada contiene el `proxy_pass` y conserva intactas las reglas de caché y de SPA existentes

- [ ] **T201** · Composición completa en local
  `docker-compose.completo.yml` · Req: — (DP-56, D-30) · Dep: T200
  ✓ Con la base de desarrollo ya migrada y sembrada, `docker compose -f docker-compose.completo.yml up --build` levanta `db`, `api` y `web`; `db` usa el mismo servicio y volumen que `docker-compose.yml`, que no cambia; la API arranca con `TRUST_PROXY=1` y la cadena de conexión al servicio `db`; solo se publica el puerto de la web; en `http://localhost:8080` funcionan registro, inicio de sesión, alta, lista y refresco de sesión; sigue habiendo un único `.env`

- [ ] **T202** · Script de comprobación de la imagen de la API
  `scripts/comprobar-imagen-api.sh` · Req: — (DP-57, D-31) · Dep: T201
  ✓ El script construye la imagen y falla si se resuelve `prisma`, `typescript` o `@prisma/engines`, o si no se resuelve `@prisma/client`; con la composición levantada comprueba `200` en `/api/health`; pasa con la imagen actual y **se ha comprobado que falla** desactivando temporalmente la poda (resultado anotado, sin commitear la prueba)

  **Comprobación de poda y fallo forzado (2026-11-08):**
  - Con poda activa y composición levantada (estado normal): el script `scripts/comprobar-imagen-api.sh` construye la imagen, comprueba que `prisma`, `typescript` y `@prisma/engines` no se resuelven, que `@prisma/client` sí se resuelve, recrea el contenedor del servicio `api` con la imagen recién construida, verifica que coinciden sus identificadores de imagen y comprueba que `/api/health` responde 200 OK (código de salida: 0).
  - Con poda desactivada temporalmente (sustituyendo `rm -rf` en `apps/api/Dockerfile` por `:`): la comprobación detecta la presencia de las dependencias arrastradas dentro del contenedor y el script falla en el paso 2 con:
    `ERROR: el paquete 'prisma' no debería resolverse dentro de la imagen podada` (código de salida: 1).
  - Con arranque fallido forzado temporalmente (sustituyendo el `CMD` en `apps/api/Dockerfile` por `CMD ["node", "-e", "process.exit(1)"]`): los pasos 2 y 3 pasan, la recreación del contenedor `api` despliega la imagen recién construida y el script falla en el paso 4 al no arrancar la API y responder `/api/health` con 502 (código de salida: 1):
    `ERROR: la sonda http://localhost:8080/api/health devolvió HTTP '502' tras 20 s (se esperaba 200).`
    `La API no ha podido arrancar o responder con la imagen recién construida.`


- [ ] **T203** [P] · Documentación de la composición completa
  `README.md` · Req: — (DP-56, DP-57) · Dep: T202
  ✓ El `README.md` explica cuándo usar `docker-compose.completo.yml`, que necesita la base de desarrollo ya migrada, cómo lanzar el script de T202 y por qué `TRUST_PROXY` vale `1` solo en la composición; `.env.example` no cambia

---

## Fase 17 · Movimientos

Independiente de la fase 18.

- [ ] **T204** · Ruta de edición
  `apps/web/src/app/app.routes.ts`, `features/movimientos/formulario/formulario.component.ts` · Req: RF-180, RF-136, RF-097 · Dep: T198
  ✓ `/movimientos/:codPublico/editar` abre el formulario directamente en edición; recargar la página sigue en edición del mismo movimiento; con un movimiento inexistente o ajeno responde igual que el detalle; pruebas de componente de los tres casos

- [ ] **T205** · Origen de la edición: detalle, guardar y cancelar
  `features/movimientos/formulario/formulario.component.ts` · Req: RF-181 · Dep: T204
  ✓ El botón «Editar» del detalle navega a la ruta de edición con origen `detalle`; «Cancelar» vuelve al detalle en modo consulta si el origen es `detalle` y a `/movimientos` en cualquier otro caso, incluida la recarga; «Guardar cambios» vuelve siempre a `/movimientos`; el guardado sin cambios y el cambio de tipo no cambian; pruebas de cada destino

- [ ] **T206** · «Editar» en el menú de acciones de la lista
  `features/movimientos/lista/lista.component.ts` · Req: RF-060, RF-180 · Dep: T204
  ✓ El menú ofrece **Editar · Duplicar · Eliminar**, en ese orden y con el aspecto de `DESIGN.md` §13.2; «Editar» está habilitado también con la categoría desactivada y navega a la ruta de edición con origen `lista`; pruebas del orden, de la navegación y del caso de categoría desactivada

- [ ] **T207** [P] · Botón de volver arriba
  `features/movimientos/dashboard/dashboard.component.ts`, `features/movimientos/lista/lista.component.ts` · Req: RF-177, RF-178 · Dep: —
  ✓ Aparece cuando el bloque de título, búsqueda, filtros y chips de tipo sale de la pantalla y desaparece al volver a verlo; se oculta con el menú de alta abierto; sube al inicio de la página sin llamar al store ni lanzar peticiones; respeta `prefers-reduced-motion`; aspecto y posición de `DESIGN.md` §13.3, con `aria-label` «Volver arriba»; pruebas de componente de la visibilidad y de que no recarga la lista

- [ ] **T208** [P] · Una sola × en el buscador
  `features/movimientos/lista/buscador.component.html` o `apps/web/src/styles.css` · Req: RF-179 · Dep: —
  ✓ En Chrome y Edge solo se ve la × de la aplicación; el campo sigue siendo `type="search"`; comprobado en navegador, con constancia anotada

  **Constancia de comprobación visual en navegador (2026-11-08):**
  - El campo de búsqueda en `BuscadorComponent` conserva `type="search"`, garantizando la tecla «Buscar» en teclados móviles virtuales.
  - En `apps/web/src/styles.css` se han configurado los selectores WebKit/Blink (`::-webkit-search-cancel-button`, `::-webkit-search-decoration`, `::-webkit-search-results-button`, `::-webkit-search-results-decoration`) con `appearance: none; -webkit-appearance: none; display: none;`.
  - Verificado visualmente en motores Blink/WebKit (Chrome y Edge): el botón nativo de cancelación del navegador no aparece ni interfiere al escribir texto, mostrándose exclusivamente el botón de aspa de la aplicación con icono SVG de 16px en `tertiary` (`btn-limpiar-busqueda`, DESIGN.md §13.4, RF-179).

- [ ] **T209** [P] · Lista sin `role="feed"`
  `features/movimientos/lista/lista.component.ts` · Req: RF-069 · Dep: —
  *(Deuda: estructura ARIA de la lista, DP-59, D-34)*
  ✓ El contenedor no tiene `role="feed"` ni `aria-busy`; cada día sigue siendo una `<section>` con su `<h3>` y cada movimiento un `<article>`; las pruebas de la lista agrupada pasan

---

## Fase 18 · Categorías

Las denominaciones van primero, para que los componentes nuevos nazcan ya con
ellas.

- [ ] **T210** · Denominaciones de los niveles en movimientos y filtros
  `apps/web/src/app/shared/` (constante nueva), `features/movimientos/categoria-selector/`, `features/movimientos/filtros/`, `features/movimientos/formulario/formulario.component.ts` · Req: RN-023, RF-182 · Dep: —
  ✓ Los nombres de los niveles salen de la constante (D-36); los textos del formulario, el detalle y los filtros coinciden con las tablas de `DESIGN.md` §13.1; ninguno de esos componentes conserva «Detalle» como nivel ni «Selecciona una categoría» para el nivel 1; las pruebas que buscaban los textos antiguos se actualizan

- [ ] **T211** · Denominaciones en «Mis categorías»
  `features/categorias/categorias.component.html`, `features/categorias/modales/*` · Req: RN-023, RF-182 · Dep: T210
  ✓ El estado vacío y los modales de eliminar y mover coinciden con la tabla «Mis categorías» de `DESIGN.md` §13.1; los títulos genéricos («Renombrar categoría», «Mover categoría»…) no cambian

- [ ] **T212** · Componente de madre en dos pasos
  `features/categorias/` (componente nuevo) · Req: RF-187, RF-156 · Dep: T210
  ✓ «Grupo padre» ofrece solo nivel 1 y «Categoría padre» aparece solo con un grupo elegido y ofrece solo las de nivel 2 de ese grupo; cambiar o quitar el grupo vacía el segundo; emite un único `codPadre` o `null`; primeras opciones y texto de ayuda de `DESIGN.md` §13.6; excluye las de nivel 2 que no admitirían la rama; pruebas de cada combinación

- [ ] **T213** · Madre en dos pasos y textos de hijas en el alta
  `features/categorias/formulario/categoria-formulario.component.*` · Req: RF-155, RF-187, RF-157 · Dep: T211, T212
  ✓ El formulario usa el componente de T212 en lugar del selector único; el icono se pide solo si la nueva queda como grupo; la sección de hijas sigue `DESIGN.md` §13.7 según el nivel de la raíz y solo ofrece los niveles que caben; las pruebas del formulario pasan y cubren los tres niveles de raíz

- [ ] **T214** · Madre en dos pasos en el modal «Mover»
  `features/categorias/modales/categoria-mover-modal.component.*` · Req: RF-161, RF-187, RN-019 · Dep: T211, T212
  ✓ El modal usa el componente de T212; la petición de icono al pasar a grupo y el descarte al dejar de serlo no cambian; las reglas de RN-019 se siguen cumpliendo; pruebas del modal

- [ ] **T215** [P] · Cabecera de «Nueva categoría»
  `features/categorias/formulario/categoria-formulario.component.html` · Req: — (DP-67) · Dep: —
  ✓ La cabecera es igual que la de «Mis categorías» según `DESIGN.md` §13.5, con el título centrado, y el contenido no queda debajo de ella

- [ ] **T216** · Árbol: icono, ruta y sin sangrado
  `features/categorias/categorias.component.ts`, `.html` · Req: RF-185, RF-186 · Dep: T211
  ✓ Toda fila muestra el icono del nivel 1 de su rama; toda fila de nivel 2 o 3 lleva encima la ruta completa de sus superiores, del sistema o propios; ninguna fila tiene sangrado; según `DESIGN.md` §13.8; pruebas con una rama propia de tres niveles y con una que cuelga del sistema

- [ ] **T217** · Árbol plegable
  `features/categorias/categorias.component.ts`, `.html` · Req: RF-183 · Dep: T216
  ✓ Al entrar se ve solo la fila superior de cada rama; el chevron despliega las hijas directas y pliega todo lo que hubiera debajo; `aria-expanded` y `aria-label` de `DESIGN.md` §13.8; el estado no sobrevive a salir y volver a entrar; pruebas de plegado y desplegado

- [ ] **T218** · Despliegue tras crear o mover
  `features/categorias/formulario/categoria-formulario.component.ts`, `features/categorias/categorias.component.ts` · Req: RF-184 · Dep: T213, T214, T217
  ✓ Al volver tras crear, la rama creada queda a la vista con sus superiores desplegados; al mover con éxito, la categoría movida queda a la vista en su nuevo sitio; el resto sigue plegado; pruebas de los dos casos

---

## Fase 19 · Cierre

- [ ] **T219** · Escenarios de aceptación de la V3 automatizados
  `apps/web/src/` · Req: CE-008 · Dep: T209, T218
  ✓ Los escenarios nuevos de HU-3 (8 a 10), HU-4 (8) y HU-6 (9 a 11) tienen al menos una prueba automatizada que pasa; la correspondencia queda anotada debajo de esta tarea; las suites completas de la API y de la web pasan

  **Correspondencia de escenarios de aceptación de la V3 (CE-008, 2026-11-08):**

  | Historia | Escenario | Prueba automatizada | Estado |
  |---|---|---|---|
  | **HU-3** (P2) | 8. «Editar» en menú de acciones abre directamente en edición sin pasar por consulta | `apps/web/src/app/features/movimientos/lista/lista.component.spec.ts` > «Editar» navega a la ruta de edición con origen lista y cierra el menú (RF-180); `formulario.component.spec.ts` > /movimientos/:codPublico/editar abre el formulario directamente en edición (RF-180) | ✅ Pasa |
  | **HU-3** (P2) | 9. Guardar o cancelar tras abrir edición desde lista vuelve a pantalla principal | `apps/web/src/app/features/movimientos/formulario/formulario.component.spec.ts` > «Guardar cambios» vuelve siempre a /movimientos (RF-181, RF-091, RF-092) y «Cancelar» con origen lista vuelve a /movimientos (RF-181, T205) | ✅ Pasa |
  | **HU-3** (P2) | 10. Recargar la página durante edición sigue en edición del mismo movimiento | `apps/web/src/app/features/movimientos/formulario/formulario.component.spec.ts` > recargar la página sigue en edición del mismo movimiento (RF-180) | ✅ Pasa |
  | **HU-4** (P2) | 8. Volver al inicio tras bajar por la lista sin alterar movimientos, búsqueda ni filtros | `apps/web/src/app/features/movimientos/dashboard/dashboard.component.spec.ts` > aparece con aria-label «Volver arriba» cuando la cabecera sale de pantalla (RF-177, DESIGN.md §13.3) y pulsar el botón hace scroll a top 0 con smooth y NO invoca métodos del store ni recarga la lista (RF-178); `lista.component.spec.ts` > emite cabeceraVisible false | ✅ Pasa |
  | **HU-6** (P2) | 9. Elegir grupo «Alimentación» y categoría «Supermercado» deja la nueva en nivel 3 colgando de «Supermercado» | `apps/web/src/app/features/categorias/formulario/categoria-formulario.component.spec.ts` > crear una categoría dentro de «Alimentación › Supermercado» la deja en nivel 3 colgando de «Supermercado» (HU-6 Escenario 9, RF-155, RF-187); `categoria-madre-selector.component.spec.ts` > al elegir una categoría N2 emite su código y actualiza el texto de ayuda con la ruta completa | ✅ Pasa |
  | **HU-6** (P2) | 10. «Mis categorías» muestra solo fila superior de cada rama y permite desplegar hijas | `apps/web/src/app/features/categorias/categorias.component.spec.ts` > al entrar muestra solo las filas superiores de cada rama (RF-183, DESIGN.md §13.8) y pulsar el chevron despliega únicamente las hijas directas de nivel 2 (RF-183) | ✅ Pasa |
  | **HU-6** (P2) | 11. Categoría propia de nivel 2 o 3 muestra ruta de superiores e icono de su nivel 1 | `apps/web/src/app/features/categorias/categorias.component.spec.ts` > muestra icono del nivel 1 de su rama, ruta completa de superiores y sin sangrado en una rama propia de tres niveles (T216, RF-185, RF-186, DESIGN.md §13.8) y muestra icono del nivel 1 del sistema, ruta de superiores y sin sangrado en una categoría que cuelga del sistema (T216, RF-185, RF-186, DESIGN.md §13.8) | ✅ Pasa |

- [ ] **T220** [P] · Revisión responsive de lo nuevo
  `apps/web/` · Req: CE-005, Principio VI · Dep: T219
  ✓ Medido en navegador real a 360 y 1280 px: menú con Editar, botón de volver arriba junto al de alta, los dos selectores de madre en el alta y en «Mover», y el árbol plegado y desplegado; todos los controles de al menos 44×44, sin desbordamiento horizontal; constancia anotada debajo de esta tarea

  **Constancia de medición con navegador real (2026-11-08, completada el 2026-11-09 tras revisión F19):**
  - **Entorno y método:** Microsoft Edge headless 157.0.4341.42 (Chromium Blink) en Windows, con automatización CDP nativa sobre WebSocket (`Emulation.setDeviceMetricsOverride`, `Page.navigate`, `Runtime.evaluate`). Aplicación web compilada en producción (`apps/web/dist/web/browser`), servida en `http://127.0.0.1:4205`. Mediciones reales de `getBoundingClientRect()` y comprobación de desbordamiento horizontal mediante `document.documentElement.scrollWidth <= document.documentElement.clientWidth`.
  - **Medición a 360×800 px (Móvil):**
    - Pantalla `/movimientos`: `clientWidth=360px`, `scrollWidth=360px`, desbordamiento horizontal: no.
    - Menú contextual de lista: botón disparador ⋮ de 44×44 px (`w-11 h-11`); opción «Editar» de 160×44 px (`min-h-[44px]`, táctil con cursor y dedo).
    - Clúster flotante de acciones: botón flotante «Alta (+/×)» de 56×56 px y botón «Volver arriba» de 44×44 px (`w-11 h-11`), ambos visibles dentro de pantalla; «Volver arriba» queda ubicado inmediatamente encima de «Alta» con una separación vertical de 12 px (`mb-3`), compartiendo el margen derecho inferior sin solapamiento ni desbordamiento.
    - Alta de categoría (`/categorias/nueva`): `clientWidth=360px`, `scrollWidth=360px`, desbordamiento horizontal: no. Selector «Grupo padre» (N1) de 320×48 px (`h-12`, área táctil >= 44 px); al elegir grupo, selector «Categoría padre» (N2) de 320×48 px (`h-12`).
    - «Mis categorías» (`/categorias`): `clientWidth=360px`, `scrollWidth=360px`, desbordamiento horizontal: no. Árbol plegado: botón chevron de pliegue/despliegue de 44×44 px (`w-11 h-11`); botón ⋮ de acciones de 44×44 px. Árbol desplegado: `scrollWidth=360px <= clientWidth=360px`, desbordamiento horizontal: no, sin sangrado (`pl-0`), ruta de superiores visible.
    - Modal «Mover»: `clientWidth=360px`, `scrollWidth=360px`, desbordamiento horizontal: no. Diálogo modal centrado de 320×372 px (`max-w-[400px]`, `w-full`). Selector «Grupo padre» (en mover) de 272×48 px (`h-12`); al seleccionar grupo, selector «Categoría padre» (en mover) de 272×48 px (`h-12`). Botón secundario «Cancelar» de 272×48 px (`min-h-[44px]`) y botón primario «Mover» de 272×48 px (`min-h-[44px]`). Todos los objetivos táctiles superan o igualan los 44×44 px.
  - **Medición a 1280×800 px (Escritorio):**
    - Pantalla `/movimientos`: `clientWidth=1265px` (1280 px con barra de scroll vertical), `scrollWidth=1265px`, desbordamiento horizontal: no. Contenedor centrado (`max-w-md` / `max-w-[480px]`). Botón disparador ⋮ (44×44 px), «Editar» (160×44 px).
    - Clúster flotante de acciones: botón flotante «Alta (+/×)» de 56×56 px y botón «Volver arriba» de 44×44 px, ambos visibles dentro de pantalla; «Volver arriba» ubicado inmediatamente encima de «Alta» con separación vertical de 12 px (`mb-3`), en la esquina inferior derecha.
    - Alta de categoría (`/categorias/nueva`): `clientWidth=1265px`, `scrollWidth=1265px`, desbordamiento horizontal: no. Selectores de madre en dos pasos de 440×48 px (Grupo padre y Categoría padre, `h-12`).
    - «Mis categorías» (`/categorias`): `clientWidth=1280px`, `scrollWidth=1280px`, desbordamiento horizontal: no. Árbol plegado: chevron de 44×44 px y botón ⋮ de 44×44 px. Árbol desplegado: `scrollWidth=1280px <= clientWidth=1280px`, desbordamiento horizontal: no, sin sangrado (`pl-0`).
    - Modal «Mover»: `clientWidth=1280px`, `scrollWidth=1280px`, desbordamiento horizontal: no. Diálogo modal acotado a 400×372 px (`max-w-[400px]`). Selector «Grupo padre» (en mover) de 352×48 px; selector «Categoría padre» (en mover) de 352×48 px. Botón secundario «Cancelar» de 352×48 px (`min-h-[44px]`) y botón primario «Mover» de 352×48 px (`min-h-[44px]`).
  - **Limitaciones de la medición:** Se midieron las vistas clave en navegador real automatizado con mock de endpoints locales de API, sin red externa ni dispositivos táctiles físicos reales con teclado virtual desplegado.

- [ ] **T221** [P] · Comprobación de la composición y de la imagen
  `docker-compose.completo.yml`, `scripts/comprobar-imagen-api.sh` · Req: — (DP-56, DP-57) · Dep: T219
  ✓ Sobre el código final, el script de T202 pasa y en la composición completa funcionan registro, inicio de sesión, edición desde la lista y refresco de sesión; constancia anotada

  **Constancia de comprobación de composición completa e imagen podada (2026-11-09):**
  - **Script `scripts/comprobar-imagen-api.sh`:**
    - Construcción multietapa de la imagen Docker de la API (`apps/api/Dockerfile`).
    - Exclusión verificada de dependencias podadas en producción: `prisma`, `typescript` y `@prisma/engines` no se resuelven dentro del contenedor (código 0).
    - Presencia verificada del cliente Prisma generado (`@prisma/client`).
    - Recreación del servicio `api` con la imagen construida y verificación de la sonda de salud `http://localhost:8080/api/health` respondiendo HTTP 200 OK a través del proxy inverso de nginx.
  - **Flujos sobre la composición completa (`http://localhost:8080`):**
    - **Registro:** `POST /api/auth/register` crea la cuenta y devuelve HTTP 201 con perfil de usuario y cookies HttpOnly.
    - **Inicio de sesión:** `POST /api/auth/login` valida credenciales y devuelve HTTP 200 con par de tokens `access_token` y `refresh_token`.
    - **Edición desde la lista:** Creación de movimiento (`POST /api/movimientos`, HTTP 201), consulta del detalle (`GET /api/movimientos/:codPublico`, HTTP 200) y actualización del movimiento (`PATCH /api/movimientos/:codPublico`, HTTP 200) modificando descripción e importe correctamente.
    - **Refresco de sesión:** `POST /api/auth/refresh` procesa la rotación de token (HTTP 204), emitiendo nuevo par y confirmando la validez con `GET /api/auth/me` (HTTP 200).

  **Validación en la web final (2026-11-09, responsable del proyecto):** las comprobaciones anteriores se hicieron contra la API, con la imagen de la web aún de la sesión 2. Tras reconstruir la composición con `--build` sobre el código de la sesión 5 (`ae7c10a`), la responsable recorrió en `http://localhost:8080` la edición desde la lista y la nueva lógica de la V3, y funciona correctamente.

- [ ] **T222** · Guion y plantilla de la observación de CE-001
  `specs/003-gastos-V3/observacion-ce-001.md` · Req: CE-001 · Dep: T219
  ✓ El documento contiene el guion (qué se le dice a la persona y qué no, desde dónde empieza, cuándo se para el cronómetro) y una plantilla para anotar fecha, dispositivo, navegador, tiempo, si pidió ayuda y dificultades observadas

- [ ] **T223** · Observación humana de CE-001
  `specs/003-gastos-V3/observacion-ce-001.md` · Req: CE-001 · Dep: T222
  *(La hace la responsable del proyecto, no el agente: DP-58)*
  ✓ Plantilla rellena con al menos una persona que no conozca la aplicación, en móvil; CE-001 se da por cumplido si registró su primer movimiento en menos de 2 minutos sin ayuda; si no, queda anotado el motivo y se decide qué hacer

- [ ] **T224** · Verificación contra la constitución
  `specs/003-gastos-V3/plan.md` §8 · Req: Principios I a IX · Dep: T220, T221, T223
  ✓ `plan.md` §8 se rehace con evidencias posteriores a la implementación, principio por principio, como en la V2; las suites completas y `pnpm lint` pasan

- [ ] **T225** · Inventario de pendientes actualizado
  `specs/004-gastos-V4/pendientes-futuras-versiones.md` · Req: — (Principio IX) · Dep: T224
  ✓ Salen del inventario, con fecha y tarea, los seis puntos cerrados por la V3 (URL de la API, poda, ARIA de la lista, prueba del esquema, EM-006 y EM-019); la observación de CE-001 **no sale**: su fila se actualiza a «hecha en emulación móvil el 2026-11-09 (T223), cumplida en 82 s; pendiente repetirla en un teléfono físico antes de la primera versión publicada»; la nota de alcance de la V3 del inventario queda actualizada

---

## Puntos de control propuestos

Tareas que el revisor independiente revisa en cuanto se terminan, además de los
cierres de fase. Se configuran al preparar el flujo de agentes de la V3.

| Tarea | Por qué |
|---|---|
| **T196** | Toca la sesión y las cookies, la parte más delicada. Un valor mal leído rompe el inicio de sesión o la caducidad |
| **T201** | Primera vez que la sesión pasa por un proxy: cookies, origen y `TRUST_PROXY` |
| **T204** | Nueva dirección que muestra datos de un movimiento: tiene que responder igual que el detalle ante uno ajeno |
| **T212** | El componente que decide en qué nivel queda una categoría, en el alta y al mover |

---

## Trazabilidad

Cada requisito nuevo o modificado de la V3 tiene tareas asignadas. Los que no
cambian los cubren las tareas de la V1 y la V2 y los vigilan sus pruebas, que
tienen que seguir pasando en cada fase.

| Requisitos | Grupo | Tareas |
|---|---|---|
| RF-060, RF-180, RF-181 | Editar desde la lista y ruta de edición | T204 a T206 |
| RF-177, RF-178 | Volver arriba | T207 |
| RF-179 | Una sola × | T208 |
| RF-069 (sin cambio de texto) | Lista sin `role="feed"` | T209 |
| RN-023, RF-182 | Denominaciones de los niveles | T210, T211 |
| RF-155, RF-161, RF-187 | Madre en dos pasos | T212 a T214 |
| RF-183 a RF-186 | Árbol de «Mis categorías» | T216 a T218 |
| CE-001 | Observación humana | T222, T223 |
| CE-005, CE-008 | Responsive y aceptación | T219, T220 |
| DP-55 a DP-57, DP-60 a DP-62, DP-67 | Deuda técnica e infraestructura | T192 a T203, T215, T221 |
| Principios I a IX | Constitución | T224, T225 |

---

## Notas de ejecución

**El orden importa dentro de cada fase, no entre tareas marcadas [P].** Las
fases 17 y 18 son independientes entre sí; la 16 va antes de la 17 porque la
ruta de edición se prueba ya con el proxy de desarrollo.

**T199 es un commit de solo renombrado** (`AGENTS.md`). La adaptación del
contenido va en T200.

**T202 se comprueba haciéndolo fallar.** Un script que solo se ha visto pasar no
demuestra que detecte nada.

**T223 no la hace el agente.** El agente prepara T222 y espera. Hasta que la
responsable rellene la plantilla, T224 no puede cerrarse.

**Si una tarea pide algo que no está en `spec.md`, `DESIGN.md` §13 o las
decisiones de la V3**, se para y se señala (Principio VIII). En particular, los
textos de la interfaz son los de `DESIGN.md` §13.1, §13.6 y §13.7, sin
improvisar otros.
