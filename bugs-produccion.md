# Bugs y mejoras detectados en producción

Anotaciones recogidas durante la validación en producción (`https://puntoclaro.es`), sin datos personales.

> **Cómo se resuelven (decidido el 2026-12-18):** en una **fase 46 de la V7**, con su especificación (`spec.md` 7.1.0), sus tareas (T367 en adelante) y el mismo flujo de constructor y revisor. Se publican juntas como **`v1.1.0`** en la fase 47. La V8 empieza después.

---

## T357 · Observación CE-001 (2026-12-11)

1. **Teclado móvil sin salto ni botón de aceptar entre campos**
   - **Descripción:** Al rellenar un campo de formulario en el móvil, el teclado no ofrece la opción de aceptar/enter/siguiente para pasar al siguiente campo o quitar el foco.
   - **Observado en:**
     - iPhone 16 Pro (app instalada desde el menú de inicio)
     - Samsung A36 (navegador propio de Samsung)
     - iPhone 18 Pro (Safari)
   - **Análisis (2026-12-18):** ningún campo de la aplicación indica al teclado qué hacer con la tecla de acción (`enterkeyhint`). Además, entre los campos de texto hay controles propios (`Selector`, `CampoFecha`) que no son campos de texto, así que el navegador no encadena «siguiente» entre ellos.
   - **Decisión (2026-12-18):** en un campo de texto seguido de otro campo de texto, la tecla dice «Siguiente» y pasa a él; en el último campo del formulario, dice «Ir» (o «Entrar») y envía el formulario (por ejemplo, correo → contraseña → entra); si lo que sigue es un desplegable o una fecha, la tecla dice «Hecho» y solo cierra el teclado.
   - **Estado (2026-12-19):** resuelta en **T370** (`TeclaAccionDirective` y formularios de `DESIGN.md` §8.12). **Comprobada en producción (T380, `v1.1.0-rc.1`) y publicada en `v1.1.0` (T381).**

2. **Zoom automático al enfocar formularios en iOS**
   - **Descripción:** Al poner el foco en cualquier campo de formulario, se aplica un zoom innecesario que no se quita al retirar el foco.
   - **Observado en:**
     - iPhone 16 Pro (app instalada desde el menú de inicio)
     - iPhone 18 Pro (Safari)
   - **Análisis (2026-12-18):** causa confirmada. Safari en iOS amplía la pantalla al enfocar un campo cuya letra mide menos de 16 px, y los campos usan `body-md`, de **15 px** (`styles.css`). Afecta a los campos de `login`, `registro`, `filtros`, `formulario` y `entrada-importe`.
   - **Propuesta:** letra de 16 px en los campos de la vista móvil; en escritorio sigue la de 15 px. Cambia `DESIGN.md` (los campos de §8) y se comprueba en un iPhone. Sin desactivar el zoom (incidencia 6).
   - **Estado (2026-12-19):** resuelta en **T369** (`16 px` en móvil y `15 px` en escritorio en todos los campos, más marcadores cortos de categoría/subcategoría). **Comprobada en producción (T380, `v1.1.0-rc.1`) y publicada en `v1.1.0` (T381).**

3. **Difuminado en la parte superior de la pantalla (app instalada en iOS)**
   - **Descripción:** Aparece un difuminado en la parte superior de la pantalla que emborrona la aplicación.
   - **Observado en:**
     - iPhone 16 Pro (app instalada desde el menú de inicio)
   - **Evidencias (2026-12-18):** tres capturas de la responsable, en la aplicación instalada (iOS 27.2.1), en «Movimientos», el inicio de sesión y el alta. El difuminado está siempre, también sin desplazar la pantalla: es una franja blanquecina que empieza bajo la barra de estado y llega hasta la cabecera, de modo que el logotipo, el nombre «Punto Claro» y la flecha de volver se ven borrosos. El resto de la pantalla se ve nítido.
   - **Análisis (2026-12-18):** no sale del código de la aplicación: ninguna cabecera usa desenfoque (`backdrop-blur`). Todo apunta al efecto que el propio iOS pinta bajo la barra de estado en las aplicaciones web instaladas cuando la página ocupa también esa zona (`viewport-fit=cover` en `index.html`): un desenfoque con degradado para que la hora y la batería se lean sobre el contenido. Como nuestra cabecera empieza justo bajo la barra de estado (`pt-safe`), el degradado la alcanza. Influyen también el color de tema (`theme-color` y `theme_color` del manifiesto son `#0E3F4A`, oscuro, mientras la cabecera es clara) y que no hay `apple-mobile-web-app-status-bar-style`. No se ha podido comprobar cuál de estos factores lo provoca: hace falta probarlo en el iPhone.
   - **Propuesta:** una tarea de diagnóstico en la fase 46, con la responsable probando en su iPhone una versión de la aplicación servida desde su PC en la red de casa (instalada en la pantalla de inicio), una variante cada vez:
     1. color de tema igual al fondo de la cabecera (`lienzo`) en lugar de `tinta`;
     2. `apple-mobile-web-app-status-bar-style` con `default`, para que iOS pinte la barra de estado con un fondo propio en lugar de dejar el contenido debajo;
     3. una franja de fondo sólido, del color de la cabecera y del alto de la zona segura, fija arriba;
     4. más separación entre la barra de estado y la cabecera.

     Se adopta la primera que lo resuelva sin romper Android, y se documenta en `DESIGN.md` y en `research.md`.
   - **Corrección de la propuesta (2026-12-18, `research.md` D-70):** según las fuentes consultadas después, iOS quita el difuminado cuando hay **un elemento fijo, opaco y de todo el ancho arriba del todo**; cambiar el color de tema, la etiqueta de la barra de estado o la separación no lo quita. Las pruebas 1, 2 y 4 se descartan y se empieza por la 3, la franja sólida (T367).
   - **En Safari sin instalar no pasa** (confirmado por la responsable el 2026-12-18). Refuerza la hipótesis: el difuminado solo aparece cuando la aplicación ocupa la zona de la barra de estado, lo que ocurre en la aplicación instalada; en Safari esa zona la pinta el propio navegador. La prueba se hace con la aplicación instalada.
   - **Resultado del diagnóstico (2026-12-18, T367):** las franjas fijas se descartan, porque ocultan el logotipo al desplazar (12 px) o siempre (44 px). Se baja la cabecera 15 px en la aplicación instalada: se ve nítida al abrir la pantalla y se acepta el difuminado de iOS al desplazar. Se implementa en T368.
   - **Estado (2026-12-19):** resuelta en **T367** y **T368** (`.pt-safe` + `15 px` en `display-mode: standalone` y `pt-16` en `/login` móvil). **Comprobada en producción (T380, `v1.1.0-rc.1`) y publicada en `v1.1.0` (T381).**

---

## Instalación en Samsung Internet (2026-12-11)

4. **Los pasos de instalación de Android no sirven en Samsung Internet**
   - **Descripción:** en el navegador propio de Samsung no se consigue instalar la aplicación siguiendo los pasos de la portada. Los pasos de Android (`DESIGN.md` §11.5) dicen «Abre el menú ⋮ del navegador», que es como funciona Chrome. En Samsung Internet el menú es ☰, abajo a la derecha, y la opción se llama de otra forma (aproximadamente, «Añadir página a › Pantalla de inicio»).
   - **Observado en:**
     - Samsung A36 (navegador propio de Samsung)
   - **Análisis:** la especificación no cambia: RF-234 y RF-235 ya piden llevar «a los pasos para instalarla desde el menú del navegador». Lo que falla es que los textos solo contemplan Chrome. Samsung Internet se distingue por su agente de usuario (`SamsungBrowser/`), que la función de detección de T340 ya lee.
   - **Propuesta acordada (2026-12-11):**
     - Pasos propios para Samsung Internet, con el menú ☰ de abajo y sus opciones.
     - Para el resto de navegadores de Android (Firefox, Edge…), un texto genérico sobre «el menú del navegador», sin asumir el ⋮.
     - Chrome en Android y el iPhone y el iPad, sin cambios.
     - Afecta a `DESIGN.md` (§8.29 y §11.5), a `research.md` (D-66, una fila más en la tabla de detección) y a la detección y la ventana de pasos (con sus pruebas).
   - **Qué navegadores llevan pasos propios (decidido el 2026-12-18):** según el uso en móvil en España (StatCounter, noviembre de 2026: Chrome 73,4 %, Safari 20,6 %, Samsung Internet 3,7 %; el resto, menos del 1 % cada uno), solo tres:
     - **Chrome en Android** y **Safari en el iPhone y el iPad**, con los pasos que ya existen.
     - **Samsung Internet**, con un aviso propio en lugar de pasos (ver la decisión de abajo). Es el único navegador propio de una marca con un uso relevante; Xiaomi, Motorola y Pixel suelen usar Chrome en España.
     - Regla: solo tiene pasos propios un navegador que la responsable puede probar en sus teléfonos.
     - **El resto, con un texto genérico de su sistema:** en Android, «Abre el menú de tu navegador y busca *Instalar aplicación* o *Añadir a pantalla de inicio*»; en el iPhone y el iPad con otro navegador (Chrome, Firefox, Edge), «Pulsa *Compartir* y luego *Añadir a pantalla de inicio*». La responsable comprobó el 2026-12-18 que con Chrome en el iPhone se instala siguiendo ese texto. Los textos exactos se fijan en `DESIGN.md` §11.5.
     - **Quedan cinco versiones de los pasos** (decidido el 2026-12-18; cada persona ve solo la de su navegador): 1) Safari en el iPhone y el iPad y 2) Chrome en Android, que ya existen; 3) Samsung Internet (aviso), 4) otro navegador en Android y 5) otro navegador en el iPhone y el iPad, nuevas. La 1 y la 5 se mantienen separadas: la de Safari dice exactamente dónde está «Compartir» y la genérica no puede.
   - **Por qué no se puede instalar desde Samsung Internet (2026-12-18):** probado por la responsable en el Samsung A36 con la versión 27.0.9.7. En el menú ☰, «Añadir página a» solo ofrece «Marcadores» y «Páginas guardadas», sin «Pantalla de inicio», y la barra de direcciones no muestra ningún icono de instalar. La documentación de Samsung (`samsunginternet.github.io/docs/ambient-badging`) exige un service worker para ofrecer la instalación, y la V7 no lo lleva (D-66). Es la causa más probable; no se ha confirmado probando con uno.
   - **Decisión (2026-12-18), sustituye a los pasos propios de la propuesta del 11/12:** en Samsung Internet la ventana avisa de que ese navegador no permite instalar la aplicación y lleva a Chrome: abrir `puntoclaro.es` en Chrome y pulsar «Instalar la aplicación». En el A36 ya se comprobó que desde Chrome se instala (T359). Descartado añadir un service worker mínimo: contradice D-66 y la línea roja de `AGENTS.md`, y no hay garantía de que funcione. El texto exacto se fija en `DESIGN.md` §11.5.
   - **Cuándo:** al finalizar la V7, junto con el resto de este registro.
   - **Estado (2026-12-19):** resuelta en **T372** (detección de los siete modos) y **T373** (cinco variantes de pasos en `PasosInstalacionContenidoComponent`, con aviso propio en Samsung Internet). **Comprobada en producción (T380, `v1.1.0-rc.1`) y publicada en `v1.1.0` (T381).**

---

## Sesión que parece perdida al entrar por la portada (2026-12-15)

5. **Con la sesión activa, la portada y el inicio de sesión no llevan dentro de la aplicación**
   - **Descripción:** al volver a la aplicación tras un rato sin usarla, en Safari o abriendo la aplicación instalada, se muestra la portada con «Crear cuenta» e «Iniciar sesión», como si la sesión se hubiera perdido. Al pulsar «Iniciar sesión» se pide la contraseña de nuevo.
   - **Observado en:** **todos los navegadores y sistemas** (confirmado por la responsable el 2026-12-15). Pasa siempre que se entra por `https://puntoclaro.es/`:
     - iPhone (Safari y aplicación instalada)
     - Samsung A36 (aplicación instalada)
     - Chrome de escritorio, al entrar por la portada (con la pestaña en `/movimientos` no se nota, porque esa página exige sesión y la renueva)
   - **Análisis:** la sesión **no se pierde**. En los registros de nginx del 14/12 a las 23:19 (UTC), desde la portada (`/`) de Safari en el iPhone: `GET /api/auth/me` responde `401` (la credencial de acceso, de 15 minutos, había caducado), `POST /api/auth/refresh` responde `204` y `GET /api/auth/me` responde `200`. Las cookies se crean con la duración correcta (`access_token` 15 minutos, `refresh_token` 7 días, comprobado en las herramientas de Chrome). La causa está en la web:
     - la portada (`features/landing/`) no comprueba si hay sesión y se muestra siempre;
     - el inicio de sesión tampoco redirige a quien ya la tiene;
     - la aplicación instalada arranca siempre en la portada (`start_url: "/"` del manifiesto), por eso al cerrarla y abrirla parece que se ha perdido la sesión;
     - no depende del navegador: en cualquiera, entrar por la portada muestra la portada aunque haya sesión.
   - **Propuesta (2026-12-15):** si hay sesión activa, al entrar en la portada, en el inicio de sesión o en el alta, llevar directamente a la pantalla principal (`/movimientos`); sin sesión, todo sigue igual. Necesita un requisito nuevo en `spec.md` (RF-001 y RF-002 solo dicen que la portada se ve sin sesión, no qué pasa con ella), su reflejo en `DESIGN.md` (§9.5 y §9.6) y el cambio en las rutas o en las pantallas, con sus pruebas. Hay que decidir qué pasa con `/instalar` con sesión activa.
   - **Decisión (2026-12-18):** con sesión activa, la portada, el inicio de sesión, el alta y `/instalar` llevan a `/movimientos`. Como así quien se registra en el navegador ya no vería el botón de la portada (la sesión dura 7 días), se adelanta del inventario el **botón de instalar dentro de la aplicación**. Es alcance nuevo y sale del inventario de la V8.
   - **Precisión (2026-12-18):** no va dentro de la pantalla «Mi perfil», sino como **una opción más del menú de la cuenta** (el que se abre desde la inicial, junto a «Mi perfil», «Mis categorías», «Mis recurrentes» y «Cerrar sesión»). Sigue las mismas reglas que el botón de la portada (D-66): solo en teléfonos y tabletas y solo desde el navegador; **no aparece si la aplicación ya se está usando instalada** (`display-mode: standalone` o `navigator.standalone`, que el servicio de instalación ya detecta). En Android lanza la instalación si el navegador la permite y, si no, abre los pasos, igual que en la portada. Falta fijar en `DESIGN.md` su texto, su icono y su posición en el menú.
   - **Estado (2026-12-19):** resuelta en **T371** (`sinSesionGuard` en `/`, `/instalar`, `/login` y `/registro`) y **T374** (opción «Instalar la aplicación» en el menú de la cuenta y ruta `/instalar-aplicacion`). **Comprobada en producción (T380, `v1.1.0-rc.1`) y publicada en `v1.1.0` (T381).**
   - **Cuándo:** al finalizar la V7, junto con el resto de este registro.

---

## Zoom con los dedos en la aplicación instalada (2026-12-15)

6. **La aplicación instalada deja ampliar la pantalla con los dedos, como una página web**
   - **Descripción:** abierta desde el icono de inicio, la aplicación se puede ampliar pellizcando la pantalla, igual que en el navegador. En una aplicación instalada no se espera ese comportamiento.
   - **Observado en:** aplicación instalada en el móvil (detectado por la responsable el 2026-12-15).
   - **Análisis:** no es un fallo del código, sino una regla de diseño. `DESIGN.md` §10.4 dice: «Nunca se desactiva el zoom (`user-scalable=no` ni `maximum-scale=1`)», y la etiqueta `viewport` de `apps/web/src/index.html` lo cumple. La regla viene de las guías de accesibilidad (WCAG 1.4.4, texto ampliable hasta el 200 %) y de la auditoría de web-design-guidelines, que señala como error desactivar el zoom. Una aplicación nativa no necesita el zoom porque sigue el tamaño de letra del sistema; una aplicación web no lo sigue, así que el zoom es la única forma de ampliar para quien ve mal.
     - Se puede desactivar **solo en la aplicación instalada**: al arrancar, si `display-mode` es `standalone`, se cambia la etiqueta `viewport` para añadir `maximum-scale=1, user-scalable=no`. En el navegador seguiría habiendo zoom.
     - Android lo respeta, salvo que la persona active «Forzar zoom» en la accesibilidad del sistema. En iOS no está garantizado: Safari ignora `user-scalable=no` desde iOS 10, y hay que comprobar en un iPhone si la aplicación instalada lo respeta.
     - Parte de la sensación de «página web» viene de zooms involuntarios: el del foco en iOS (incidencia 2) y el doble toque fuera de los controles (`touch-action: manipulation` solo está en los controles, §10.4). Corregirlos no requiere desactivar el zoom.
   - **Opciones:**
     - **A (recomendada):** mantener el zoom con los dedos y quitar solo los involuntarios: la incidencia 2 (letra de 16 px en los campos) y `touch-action: manipulation` en toda la página. Sin cambios de especificación.
     - **B:** desactivar el zoom solo en la aplicación instalada. Necesita una excepción expresa en `DESIGN.md` §10.4 (y en §10.5, como regla de las guías que no se adopta), una decisión en `research.md`, el cambio al arrancar la aplicación con su prueba, y aceptar que la auditoría lo marque.
   - **Decisión (2026-12-15):** opción A. Se mantiene el zoom con los dedos, también en la aplicación instalada, y se quitan los involuntarios: el del foco en iOS (incidencia 2) y el del doble toque, extendiendo `touch-action: manipulation` a toda la página. Hay que ajustar la línea de `DESIGN.md` §10.4, que hoy lo limita a los controles.
   - **Estado (2026-12-19):** resuelta en **T369** (`touch-action: manipulation` en `html` y `body`, `16 px` en campos en móvil y `viewport` sin `user-scalable=no`). **Comprobada en producción (T380, `v1.1.0-rc.1`) y publicada en `v1.1.0` (T381).**
   - **Cuándo:** al finalizar la V7, junto con el resto de este registro.

---

## Mensaje de error del inicio de sesión descentrado (2026-12-15)

7. **El mensaje de error del inicio de sesión no sale centrado**
   - **Descripción:** al fallar el inicio de sesión, el mensaje «El correo o la contraseña no son correctos» aparece pegado a la izquierda del formulario, ocupando solo el ancho del texto, mientras que los campos y el botón «Entrar» ocupan todo el ancho.
   - **Observado en:** inicio de sesión, vista de escritorio (captura de la responsable del 2026-12-15).
   - **Análisis:** los formularios reutilizan el componente de notificación (`shared/mensaje/mensaje.component.ts`, `DESIGN.md` §8.20), pensado para mostrarse flotando abajo en la pantalla. Lleva `inline-flex`, así que dentro del formulario se ajusta a su texto y queda alineado a la izquierda. `DESIGN.md` §9.6 no dice cómo se coloca el error dentro del formulario. Pasa igual en el alta, que lo usa en dos sitios (error del servidor y error al cargar los catálogos): `features/auth/login.component.ts` y `features/auth/registro.component.ts`.
   - **Propuesta:** centrar el mensaje en el formulario del inicio de sesión y del alta, sin cambiar el componente (que sigue sirviendo para las notificaciones flotantes). Hay que indicar en `DESIGN.md` §9.6 que el error del formulario va centrado y comprobarlo a 360, 1024 y 1280 px.
   - **Estado (2026-12-19):** resuelta en **T375** (centrado en `/login` y en los dos sitios de `/registro`), comprobada en navegador real (T377) y publicada en **`v1.1.0` (T381)**. **Comprobada en producción** con la `v1.1.0`, en el iPhone, en el inicio de sesión.
   - **Cuándo:** al finalizar la V7, junto con el resto de este registro.

---

## Desplazamiento sobrante en el iPhone (2026-12-19)

8. **Las pantallas cortas se desplazan aunque quepan**
   - **Descripción:** en pantallas públicas cortas, como el inicio de sesión, la página se puede arrastrar unos 50–60 px y la cabecera sube hasta la barra de estado.
   - **Observado en:** iPhone 16 Pro, aplicación instalada, durante T380 (`v1.1.0-rc.1`).
   - **Comportamiento esperado:** si el contenido cabe, la página no se desplaza; si no cabe, se desplaza con normalidad.
   - **Corrección:** `min-h-dvh` en lugar de `min-h-screen` en el `<body>`, el contenedor raíz y la pantalla principal; en la portada, el contenedor interior ya no repite el alto completo (`eb2743d`).
   - **Decisión (2026-12-19):** se mantiene en la `v1.1.0` y se documenta en la 7.1.0 (DP-152, RF-247, `DESIGN.md` §5.1).
   - **Estado (2026-12-19):** publicada en `v1.1.0` (T381). **Comprobada en producción** en el iPhone, con la aplicación instalada: la página se queda quieta y la cabecera se ve nítida.
