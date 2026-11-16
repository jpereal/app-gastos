# Plan técnico — App de Control de Gastos, V4

**Feature:** `004-gastos-v4`
**Versión:** 4.0.0
**Fecha:** 2026-11-16
**Estado:** aprobado por la responsable del proyecto el 2026-11-16
**Base:** `specs/003-gastos-V3/plan.md` v3.0.0, que a su vez se apoya en
`specs/002-gastos-V2/plan.md` v2.0.1
**Documentos de referencia:** `spec.md` v4.0.0, `research.md` v4.0.0,
`decisiones-previas.md` (DP-72 a DP-92) de esta carpeta y `DESIGN.md` 3.0.0

> **Documento de cambios** (DP-70, DP-75). Recoge solo lo que la V4 cambia en
> cómo se construye el sistema. **Todo lo que aquí no aparece sigue como en los
> `plan.md` de la V3 y la V2**: estructura del repositorio, arquitectura,
> backend, persistencia, sesión, contrato, estado del frontend y estrategia
> general de pruebas. Donde este documento dice algo, manda sobre los
> anteriores.
>
> `data-model.md` y `contracts/openapi.yaml` no tienen versión V4: la V4 no
> cambia el esquema ni el contrato (S-08). Siguen vigentes los de la V2.

---

## 1. Contexto técnico

La V4 **solo toca el frontend** (`apps/web`) y la documentación. El backend, la
base de datos, el contrato y `packages/shared` no cambian.

**Dependencias nuevas**, aprobadas con `research.md` el 2026-11-16, con versión
exacta y solo en `apps/web`:

| Paquete | Versión | Tipo | Para qué | Decisión |
|---|---|---|---|---|
| `tailwindcss` | 4.3.5 | desarrollo | Sustituye a la 3.4 | D-39 |
| `@tailwindcss/postcss` | 4.3.5 | desarrollo | Integración con el compilador de Angular | D-39 |
| `@spartan-ng/brain` | 1.9.0 | ejecución | Desplegable y calendario sin estilo | D-40 |
| `@angular/cdk` | 21.2.14 | ejecución | Requisito de Spartan; foco atrapado y punto de corte | D-40, D-41, D-43 |
| `clsx` | la vigente al instalar, fijada | ejecución | Requisito declarado por Spartan | D-40 |
| `tw-animate-css` | la vigente al instalar, fijada | ejecución | Requisito declarado por Spartan | D-40 |

Se instalan con `pnpm --filter web add`, nunca con `npm` ni `yarn`. Se retira
`tailwindcss` 3.4. **Ninguna otra dependencia entra sin proponerla antes**
(`AGENTS.md`).

**Ficheros que entran sin ser dependencias:**

- La fuente variable de Plus Jakarta Sans y su licencia, en
  `apps/web/public/fuentes/` (D-38).
- Los iconos del logotipo para la web (favicon `.ico` y `.svg`,
  `apple-touch-icon.png`), copiados de `specs/004-gastos-V4/logotipo/web/` a
  `apps/web/public/`. **No** se copian el manifiesto ni los iconos de 192 y
  512 (instalación aplazada, H-3).
- El aviso de licencia de Phosphor, junto a la constante de iconos (D-37).

---

## 2. Mapa de cambios sobre el código de la V3

### 2.1 Configuración y base de estilos

| Fichero | Cambio | Decisión |
|---|---|---|
| `apps/web/package.json`, `pnpm-lock.yaml` | Dependencias del apartado 1 | D-39, D-40 |
| `apps/web/.postcssrc.json` | Nuevo: plugin `@tailwindcss/postcss` | D-39 |
| `apps/web/src/styles.css` | `@import "tailwindcss"`; `@config` mientras conviven los tokens; `@theme` con los tokens de `DESIGN.md`; `@font-face`; barras de desplazamiento; foco visible; movimiento reducido | D-38, D-39 |
| `apps/web/tailwind.config.js` | Se mantiene durante la migración y **se borra al final** | D-39 |
| `apps/web/src/index.html` | Título «Punto Claro», precarga de la fuente, favicon, `apple-touch-icon`, `theme-color`; fuera Google Fonts | RF-188, D-38 |
| `apps/web/src/app/app.config.ts` | `withRouterConfig({ canceledNavigationResolution: 'computed' })` | D-42 |
| Configuración común de pruebas | Simulación de `ResizeObserver`, `scrollIntoView` y `matchMedia` en jsdom | D-40, D-43 |

### 2.2 Núcleo y componentes compartidos

| Pieza | Dónde | Qué es | Decisión |
|---|---|---|---|
| Servicio de vista | `core/ui/vista.service.ts` | Señal `esEscritorio` desde `BreakpointObserver` | D-43 |
| Guardián de descarte | `core/ui/descarte.guard.ts` | `canDeactivate` común; interfaz de «cambios sin guardar» | D-42, RN-024 |
| `Ventana` | `shared/ventana/` | Marco de las ventanas: cabecera, cuerpo, pie, velo, foco, `inert`, Escape | D-41, `DESIGN.md` §8.9 |
| `Selector` | `shared/selector/` | Desplegable propio con `ControlValueAccessor` | D-40, RF-199 |
| `CampoFecha` | `shared/campo-fecha/` | Campo con calendario propio, `'YYYY-MM-DD'` | D-40, RF-199 |
| `Chips`, `Menu`, `Insignia`, `Logo` | `shared/` | Componentes de `DESIGN.md` §8 que hoy están repartidos por las pantallas | `DESIGN.md` §8, §14 |
| `Boton`, `FormField`, `ConfirmDialog`, `Mensaje` | `shared/` (ya existen) | Se restilan con los tokens nuevos | `DESIGN.md` §8.8, §8.10, §8.12 |
| Iconos | `shared/iconos.ts` | Dibujos de Phosphor; iconos de interfaz | D-37 |

### 2.3 Rutas

`app.routes.ts` pasa de rutas de primer nivel a una **ruta de diseño** (D-41):

```
''              → portada (sin cambios, pública)
'login'         → inicio de sesión (sin cambios)
'registro'      → alta de cuenta (sin cambios)
'' (sin path, sesionGuard, componente: pantalla principal con su salida)
  ├─ 'movimientos'                      → sin ventana
  ├─ 'movimientos/nuevo'                → ventana: formulario   [descarte]
  ├─ 'movimientos/:codPublico'          → ventana: formulario (detalle)
  ├─ 'movimientos/:codPublico/editar'   → ventana: formulario   [descarte]
  ├─ 'perfil'                           → ventana: Mi perfil    [descarte]
  ├─ 'categorias'                       → ventana: Mis categorías
  └─ 'categorias/nueva'                 → ventana: Mis categorías con el alta [descarte]
```

`[descarte]` marca las rutas con el guardián de D-42. En el detalle, el
guardián no tiene nada que comprobar: al pulsar «Editar» se navega a la ruta de
edición (D-35).

### 2.4 Pantallas

| Componente actual | Qué pasa |
|---|---|
| `dashboard` | Pasa a ser la **pantalla principal** de la ruta de diseño: cabecera, módulo de indicadores, ranking, selector móvil, columnas de escritorio, análisis y salida de la ventana |
| `lista`, `buscador`, `vacio`, `filtros` | Se restilan; la lista se desplaza dentro de su tarjeta en escritorio; volver arriba en las dos vistas; los filtros usan `CampoFecha` y `Selector` |
| `formulario` | Dentro de `Ventana`; dos columnas en escritorio; `Selector` y `CampoFecha`; implementa «cambios sin guardar» |
| `categoria-selector`, `categoria-madre-selector` | Usan `Selector` |
| `categorias`, `categoria-formulario` y sus modales | Dentro de `Ventana`; el alta como ruta hija; el formulario implementa «cambios sin guardar» |
| `perfil` y sus modales | Dentro de `Ventana`; dos columnas en escritorio; la edición implementa «cambios sin guardar» |
| `landing`, `login`, `registro` | Restilo; el registro usa `Selector` para país y moneda |

---

## 3. Backend

Sin cambios. Ni código, ni migraciones, ni pruebas nuevas de la API. La suite
de la API se ejecuta igualmente al cerrar cada fase para confirmar que no se ha
roto nada.

---

## 4. Frontend

### 4.1 Base de estilos en dos pasos (D-39)

1. **Versión.** Tailwind 4 con la configuración heredada (`@config`), como en
   la prueba. Criterio: compila, el CSS trae las utilidades y **pasan todas
   las pruebas sin tocar ninguna**.
2. **Tokens.** Los tokens de la cabecera de `DESIGN.md` se declaran con
   `@theme`. Durante la migración conviven con los heredados (`surface`,
   `primary`, `tertiary`…). Cada pantalla pasa a los nuevos en su tarea.
3. **Retirada.** Al terminar la última pantalla se borran `tailwind.config.js`
   y `@config`. Un script (`scripts/comprobar-tokens.sh` o equivalente en
   Node) busca en `apps/web/src` las clases heredadas y falla si encuentra
   alguna. Hoy hay unas **755 apariciones**.

### 4.2 Iconos y marca (D-37, RF-188)

- La constante de iconos guarda trazado y `viewBox` de Phosphor; el componente
  que los pinta pasa a relleno. La prueba que compara la constante con
  `d_icono` se mantiene.
- Los SVG escritos dentro de las plantillas (flechas de tipo, lupa, cerrar…)
  pasan a la constante.
- «Cuentas claras» desaparece del código y de las pruebas que lo citan
  (`app.routes.spec.ts`, `sesion.guard.spec.ts`, la portada y la pantalla
  principal).

### 4.3 Ventanas y descarte (D-41, D-42)

- `Ventana` usa `cdkTrapFocus`, marca la pantalla principal como `inert`
  mientras está abierta, bloquea su desplazamiento y escucha Escape.
- Cerrar navega a `/movimientos`; la flecha de volver del alta de categoría,
  a `/categorias`. Atrás lo resuelve el navegador.
- El guardián deja pasar sin preguntar: la navegación tras guardar, y la que
  lleva a la autenticación (sesión caducada, RF-028).
- La pantalla principal no se destruye al abrir o cerrar una ventana: hay que
  comprobar que la recarga de la lista tras guardar (RF-066) sigue llegando
  por el almacén de movimientos.

### 4.4 Controles propios (D-40)

- `Selector` sobre `BrnSelect` y `BrnPopover`; `CampoFecha` sobre `BrnCalendar`
  dentro de un `BrnPopover`, con `provideNativeDateAdapter` y
  `provideBrnCalendarI18n` en castellano y lunes.
- La conversión entre `'YYYY-MM-DD'` y `Date` local vive en `shared/fechas.ts`,
  que ya existe, y nunca usa `toISOString()`.
- Sustituyen a todos los `<select>` y `<input type="date">`: registro, perfil,
  formulario de movimiento (categoría y fecha), filtros (categoría y fechas),
  madre en dos pasos y eliminar categoría (destino de los movimientos).

### 4.5 Pantalla principal (RF-030, RF-036, RF-177 a RF-178, RF-189 a RF-192)

- **Escritorio:** la pantalla ocupa el alto de la ventana del navegador y no se
  desplaza; la lista se desplaza dentro de su tarjeta. El botón de volver
  arriba observa ese contenedor.
- **Móvil:** como ahora, con el selector Movimientos | Análisis. El botón de
  volver arriba observa la página.
- **Ranking estático** (RF-192, RN-025): una constante en el propio componente,
  con un comentario que diga que es temporal y que la V5 la sustituye. Nada en
  `packages/shared` ni en la API.
- **Análisis:** los dos huecos son contenido estático.

---

## 5. Empaquetado y comprobación local

- **Imagen de la web:** el `Dockerfile` no cambia; Tailwind 4 se ejecuta dentro
  de `ng build`. Se comprueba que la imagen sigue construyéndose y que sirve la
  fuente y los iconos desde `public/`.
- **Composición completa** (`docker-compose.completo.yml`): sin cambios. Se usa
  para el recorrido final por la aplicación.

---

## 6. Configuración y secretos

Sin cambios. La V4 no añade variables de entorno.

---

## 7. Pruebas

- **API:** sin pruebas nuevas; su suite completa debe seguir pasando.
- **Web, sin pérdidas:** tras el paso 1 de D-39, el número de pruebas no baja.
  Las pruebas que dependen de clases o textos que cambian se actualizan en la
  tarea que los cambia, nunca se borran sin sustituto.
- **Pruebas nuevas:**
  - `Selector` y `CampoFecha`: lo comprobado en la prueba de D-40 (castellano,
    lunes, sin fechas futuras, teclado, `'YYYY-MM-DD'`, `null` y valores
    numéricos) y su uso como control de formulario.
  - `Ventana`: foco atrapado y devuelto, Escape, el velo no cierra, `inert`.
  - Guardián de descarte: **cada vía de salida en cada ventana con formulario**
    (CE-012), los casos de RN-024 (fecha por defecto, campo devuelto a su
    valor), guardar sin pregunta y sesión caducada sin pregunta.
  - Rutas: abrir cada dirección directamente muestra la pantalla principal y la
    ventana; Atrás cierra.
  - Pantalla principal: selector móvil, ranking solo en escritorio, huecos de
    análisis, volver arriba en las dos vistas (con `esEscritorio` fijado).
  - `responsive.spec.ts`: se añade 1024 px a 360 y 1280 (CE-005).
  - Comprobación de tokens heredados (apartado 4.1).
- **En navegador real**, al cierre: CE-005 a 360, 1024 y 1280 px; CE-011 (ningún
  panel nativo); recorrido con teclado; movimiento reducido.
- **Auditoría con web-design-guidelines** al cerrar cada fase de frontend,
  sobre la aplicación real (DP-92), con los hallazgos al registro de menores o
  al informe del revisor.
- **Capturas por punto de corte con playwright-cli** para el revisor (DP-92).
  Su instalación es una herramienta del revisor, no una dependencia del
  proyecto, y **se propone y se confirma antes** de la primera revisión que la
  necesite.

---

## 8. Verificación contra la constitución (pre-implementación)

| Principio | Cómo lo cumple la V4 |
|---|---|
| **I** · Aislamiento por usuario | Sin cambios en la API. Las ventanas conservan las rutas con `codPublico`; abrir la de un movimiento ajeno responde como inexistente (RF-097), con una prueba nueva de apertura directa |
| **II** · Secretos | Sin variables nuevas. La fuente y los iconos son ficheros públicos |
| **III** · Importes | Sin aritmética nueva en el frontend. El ranking no lleva importes. Los indicadores siguen mostrando cadenas del API con `ImportePipe` |
| **IV** · Errores | Sin cambios. Los textos nuevos (descartar, huecos) no muestran nada técnico |
| **V** · Contrato compartido | Sin tipos nuevos que crucen la frontera. El ranking estático y las denominaciones son del frontend |
| **VI** · Mobile-first | Utilidades sin prefijo para móvil y `lg:` para escritorio (D-43). Comprobación a **360, 1024 y 1280 px** (constitución 1.2.0, CE-005). Ninguna acción depende de un gesto: las ventanas no se cierran deslizando |
| **VII** · Migraciones | Ninguna (S-08) |
| **VIII** · Especificación antes del código | Cada cambio tiene su DP, su requisito (RF-188 a RF-199, RN-024, RN-025, y los modificados) y tendrá su tarea. La migración de estilos y los componentes base no son funcionalidad: se apoyan en `DESIGN.md` y en D-37 a D-43 |
| **IX** · Alcance registrado | Lo aplazado está en el apartado 8 de `spec.md` y en `pendientes-futuras-versiones.md` |

**Excepción justificada:** ninguna. **Atención:** RN-025 impide publicar la V4
con el ranking estático; como la V4 no se despliega (DP-73), no hay conflicto.

---

## 9. Deuda técnica

**Se cierra en la V4**, y al cerrarla sale de
`pendientes-futuras-versiones.md`:

- BU-001, desplegables y calendarios nativos (D-40).
- Copiar los iconos de una biblioteca libre (D-37).

**Sigue abierta**, sin cambios: Angular 21 fuera de soporte activo, sondas,
reset de Neon, conservación de datos en migraciones, EM-024, Kubernetes,
limpieza de `refresh_token`, CORS, servicio `db` duplicado e instalación como
aplicación.

**Nueva:**

- **Ranking estático** (RN-025): bloquea cualquier publicación hasta que la V5
  lo sustituya.
- **Versión fija de Spartan**: se actualiza a propósito, no de pasada (D-40).
- **Simulaciones de jsdom** (`ResizeObserver`, `scrollIntoView`,
  `matchMedia`): necesarias para probar los controles; se revisan si se cambia
  de entorno de pruebas.

---

## 10. Fases propuestas para `tasks.md`

Continúan la numeración de la V3 (DP-74): fases desde la 20, tareas desde T226.

| Fase | Contenido | Por qué en este orden |
|---|---|---|
| **20** · Base | Tailwind 4 con la configuración heredada; dependencias de Spartan y CDK; simulaciones de jsdom; tokens nuevos con `@theme`; fuente propia; iconos de Phosphor; marca en `index.html` (título, favicon, color del tema); servicio de vista | Todo lo demás se apoya en esto. El paso 1 de D-39 se comprueba solo, sin otros cambios |
| **21** · Componentes compartidos | `Ventana`, `Selector`, `CampoFecha`, botones, campos, chips, menú, insignia, diálogo de confirmación, notificación, logotipo | `DESIGN.md` §14: los componentes antes que las pantallas |
| **22** · Navegación | Ruta de diseño con las ventanas; guardián de descarte y `canceledNavigationResolution`; apertura directa y Atrás | Las pantallas de las fases 23 y 24 ya nacen dentro de su ventana |
| **23** · Pantalla principal | Cabecera, indicadores, ranking, selector móvil, columnas de escritorio, lista con desplazamiento propio, análisis, volver arriba, filtros con los controles propios | La pantalla que más cambia; las ventanas se abren sobre ella |
| **24** · Ventanas | Formulario de movimiento, «Mis categorías» con su alta y Mi perfil, con los controles propios y la confirmación de descartar | Dependen de las fases 21 a 23 |
| **25** · Páginas públicas y retirada de tokens | Portada, inicio de sesión y registro; retirada de los tokens heredados, de `tailwind.config.js` y de «Cuentas claras»; comprobación sin restos | La retirada solo puede ir cuando ya no queda ninguna pantalla con los tokens antiguos |
| **26** · Cierre | CE-005 a 360, 1024 y 1280 px; CE-011; CE-012; auditoría final con web-design-guidelines; verificación contra la constitución; BU-001 y los iconos salen del inventario | Al final, sobre la aplicación terminada |

**Puntos de control propuestos** (revisión inmediata de una tarea, como en la
V3): el paso 1 de D-39 (que no cambia nada visible), `Selector` y `CampoFecha`
(lo que justificó la migración), la ruta de diseño con el guardián (lo que más
puede romper la navegación) y las columnas de escritorio de la pantalla
principal (la pieza nueva más grande). Se fijan en `tasks.md`.

---

## 11. Qué no está en este documento

- Los valores visuales y los textos: `DESIGN.md` 3.0.0.
- El porqué de cada decisión técnica: `research.md`.
- El detalle de cada tarea y su criterio de terminación: `tasks.md`.
- Lo que no cambia: los `plan.md` de la V3 y la V2.
