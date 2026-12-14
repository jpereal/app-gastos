# Bugs y mejoras detectados en producción

Anotaciones recogidas durante la validación en producción (`https://puntoclaro.es`), sin datos personales.

---

## T357 · Observación CE-001 (2026-12-11)

1. **Teclado móvil sin salto ni botón de aceptar entre campos**
   - **Descripción:** Al rellenar un campo de formulario en el móvil, el teclado no ofrece la opción de aceptar/enter/siguiente para pasar al siguiente campo o quitar el foco.
   - **Observado en:**
     - iPhone 16 Pro (app instalada desde el menú de inicio)
     - Samsung A36 (navegador propio de Samsung)
     - iPhone 18 Pro (Safari)

2. **Zoom automático al enfocar formularios en iOS**
   - **Descripción:** Al poner el foco en cualquier campo de formulario, se aplica un zoom innecesario que no se quita al retirar el foco.
   - **Observado en:**
     - iPhone 16 Pro (app instalada desde el menú de inicio)
     - iPhone 18 Pro (Safari)

3. **Difuminado en la parte superior de la pantalla (app instalada en iOS)**
   - **Descripción:** Aparece un difuminado en la parte superior de la pantalla que emborrona la aplicación.
   - **Observado en:**
     - iPhone 16 Pro (app instalada desde el menú de inicio)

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
   - **Falta antes de escribir los textos:** los nombres exactos que muestra Samsung Internet en el menú ☰ (la opción y el paso siguiente) y su versión (☰ › Configuración › Acerca de Samsung Internet).
   - **Cuándo:** al finalizar la V7, junto con el resto de este registro.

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
   - **Cuándo:** al finalizar la V7, junto con el resto de este registro.
