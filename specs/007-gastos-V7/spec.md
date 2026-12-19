# Especificación funcional — App de Control de Gastos, V7

**Feature:** `007-gastos-v7`
**Versión:** 7.1.0
**Fecha:** 2026-12-18
**Estado:** 7.0.2 aprobada por la responsable del proyecto el 2026-12-08; 7.1.0,
el 2026-12-18
**Base:** `specs/006-gastos-V6/spec.md` v6.0.1, que se apoya en
`specs/005-gastos-V5/spec.md` v5.4.0, este en `specs/004-gastos-V4/spec.md`
v4.1.2, este en `specs/003-gastos-V3/spec.md` v3.1.0 y este, en
`specs/002-gastos-V2/spec.md` v2.0.0
**Origen:** `decisiones-previas.md` de esta carpeta (DP-132 a DP-152)

> **Cambios en 7.1.0** (2026-12-18, fase 46; origen: las siete incidencias de
> `bugs-produccion.md`, vistas con la aplicación publicada): con sesión, las
> pantallas públicas llevan a la principal (RF-242); tecla de acción del teclado
> (RF-243); sin ampliaciones involuntarias (RF-244); cabecera nítida en la
> aplicación instalada (RF-245); instalar desde el menú de la cuenta (RF-246) y
> pasos de instalación según el navegador (RF-234 a RF-236). HU-10 gana dos
> escenarios y cambia el cuarto, y se añade CE-025. El mensaje de error
> descentrado es solo de `DESIGN.md`. **Añadido el 2026-12-19, tras T380:** sin
> desplazamiento sobrante cuando el contenido cabe (RF-247, DP-152).

> **Cambios en 7.0.2** (2026-12-08, al redactar `research.md`, D-66): en
> Android, el botón de instalar se muestra siempre y, si el navegador aún no
> deja lanzar la instalación desde la página, lleva a los pasos (RF-234). Se
> reconocen dos limitaciones de iOS: la página no puede saber si la aplicación
> ya está instalada, y la aplicación instalada guarda su sesión aparte (RF-233,
> RF-236). CA-V7-12 queda resuelta: sin service worker.

> **Cambios en 7.0.1** (2026-12-08, al redactar `DESIGN.md` 3.4.0): RF-237
> precisa que, en la vista móvil, el pie de página dice solo la autoría y el
> nombre de la aplicación, sin «proyecto académico», por espacio. En la vista de
> escritorio lo dice entero.

> **Documento de cambios.** Este documento recoge **solo lo que la V7 cambia**
> respecto a las versiones anteriores (DP-70). Se lee así:
>
> - **Lo que aquí no aparece sigue vigente** tal como está en el `spec.md` de la
>   versión más reciente que lo tocó: la V6, la V5, la V4, la V3 o la V2, por ese
>   orden.
> - **Donde este documento dice algo, manda sobre las versiones anteriores.** Un
>   elemento modificado se reproduce entero, con su texto nuevo; su texto
>   vigente es el de aquí.
> - **Numeración.** Los identificadores continúan los de la V6 y no se
>   reutilizan (DP-133). La columna **Origen** indica si el elemento es
>   **nuevo** o se **modifica**, y de qué decisión previa procede.
>
> Como en las versiones anteriores, el documento describe **qué** hace el
> sistema y **por qué**, nunca **cómo**, y todo requisito es verificable. El
> aspecto concreto (colores, medidas, colocación y textos exactos de la
> interfaz) va a `DESIGN.md`; el alojamiento, los ficheros y el procedimiento de
> publicación, a `research.md` y `plan.md`.

---

## 1. Resumen de la V7

La V7 **publica Punto Claro** por primera vez (DP-132):

- **La aplicación en producción,** en `https://puntoclaro.es`, contra la base de
  producción de Neon que dejó preparada la V6.
- **Funcionamiento sin vigilancia:** la aplicación se recupera sola si deja de
  responder, y los procesos diarios siguen ejecutándose.
- **Publicación reproducible:** un procedimiento escrito para preparar el
  servidor, publicar una versión, volver a la anterior y copiar la base antes de
  migrarla.
- **Instalación como aplicación,** con un botón en la página de presentación
  solo en teléfonos y tabletas.
- **Pie de página** con la autoría y el carácter académico del proyecto en las
  pantallas públicas.
- **Validación en producción:** la observación de CE-001 en teléfonos físicos.
- **Correcciones tras publicar** (7.1.0): las siete incidencias vistas en
  producción, que se publican juntas como `v1.1.0` (DP-143).

La V7 **no cambia el contrato del API ni el esquema de datos.** Siguen vigentes
el contrato de la V6 y el modelo de datos de la V5.

---

## 2. Historias de usuario

Las historias HU-1 a HU-9 se mantienen. La V7 añade la HU-10.

### HU-10 · Tener Punto Claro como una aplicación más — **P3**

*Como persona usuaria, quiero instalar Punto Claro en mi teléfono, para abrirla
desde la pantalla de inicio como cualquier otra aplicación, sin buscar la web
en el navegador.*

**Por qué esta prioridad.** El uso es principalmente móvil, y una aplicación a
mano en la pantalla de inicio se usa más que una dirección web. No añade
funciones: la aplicación instalada es la misma.

**Prueba independiente.** Desde la página de presentación, en un teléfono
Android, instalar la aplicación con el botón y comprobar que se abre desde la
pantalla de inicio a pantalla completa, con su nombre y su icono.

**Escenarios de aceptación**

1. **Dado** que abro Punto Claro en Chrome en mi Android, **cuando** pulso el
   botón de instalar de la página de presentación, **entonces** el navegador me
   ofrece instalarla y, si acepto, aparece en mi pantalla de inicio.
2. **Dado** que abro Punto Claro en mi iPhone, **cuando** pulso el botón de
   instalar, **entonces** veo los pasos para añadirla a la pantalla de inicio.
3. **Dado** que ya la tengo instalada, **cuando** la abro desde la pantalla de
   inicio, **entonces** se abre a pantalla completa, sin la barra del
   navegador, y no me ofrece instalarla otra vez.
4. **Dado** que uso un ordenador, **cuando** abro la página de presentación,
   **entonces** no veo el botón de instalar. *(Modificado en 7.1.0: en un
   teléfono, un navegador que no permite instalarla lo explica, escenario 6.)*
5. **Dado** que tengo la sesión iniciada en el navegador de mi teléfono,
   **cuando** abro el menú de la cuenta, **entonces** veo «Instalar la
   aplicación», que hace lo mismo que el botón de la página de presentación.
6. **Dado** que abro Punto Claro en Samsung Internet, **cuando** pulso el botón
   de instalar, **entonces** veo que ese navegador no lo permite y cómo hacerlo
   desde Chrome.

---

## 3. Requisitos funcionales

Se agrupan por los apartados del `spec.md` de la V2 a los que pertenecen. La V7
añade el apartado **4.17 · Publicación**.

### 4.1 · Presentación y acceso

| ID | Requisito | Origen |
|---|---|---|
| **RF-233** | La aplicación DEBE poder instalarse desde el navegador en teléfonos y tabletas como una aplicación independiente: abrirse desde la pantalla de inicio, sin la barra del navegador, con el nombre **Punto Claro** y su icono. Instalada, DEBE comportarse igual que en el navegador: mismas pantallas y mismas funciones. En Android DEBE compartir la sesión con el navegador. En el iPhone y el iPad, la aplicación instalada guarda su sesión aparte de la del navegador, por limitación del sistema: PUEDE pedir iniciar sesión dentro de ella, y usar a la vez las dos PUEDE cerrar la sesión en ambas. Los navegadores de ordenador que ofrecen instalarla desde sus propios menús PUEDEN hacerlo; la aplicación no lo impide ni lo promueve. | Nuevo · DP-140; se modifica en 7.0.2 |
| **RF-234** | En un **teléfono o una tableta**, Android o de Apple, la página de presentación DEBE ofrecer un botón para **instalar la aplicación**, salvo en los casos de **RF-236**. En Android, si el navegador permite lanzar la instalación desde la página, el botón DEBE ofrecer la instalación del propio navegador; si no lo permite, DEBE llevar a la vista de pasos de **RF-235**. En el iPhone y el iPad, donde el navegador no permite lanzarla desde la página, DEBE llevar siempre a esa vista. Si la persona rechaza la instalación, el botón DEBE seguir disponible. Lo que decide es el dispositivo, no la anchura de la ventana: en un ordenador el botón NO DEBE mostrarse nunca, aunque se vea la vista móvil (**RF-134**). | Nuevo · DP-140; se modifica en 7.0.2 y en 7.1.0 (DP-146) |
| **RF-235** | La vista de pasos DEBE mostrar solo las instrucciones del navegador que se está usando, en una de estas cinco variantes: **Safari** en el iPhone y el iPad; **otro navegador** en el iPhone y el iPad; **Chrome** en Android; **Samsung Internet**; y **otro navegador** en Android. Como Samsung Internet no permite instalar la aplicación, su variante DEBE decirlo e indicar cómo hacerlo desde Chrome. Un navegador que se presenta como Chrome o como Safari recibe los pasos de ese. La vista DEBE poder cerrarse para volver a la pantalla desde la que se abrió. | Nuevo · DP-140; se modifica en 7.1.0 (DP-146) |
| **RF-236** | El botón de **RF-234** y la opción de **RF-246** NO DEBEN mostrarse en un ordenador, ni cuando la aplicación se está usando instalada, ni en Android cuando el navegador indica que ya está instalada. Donde la página no puede saberlo (en el iPhone y el iPad, y en los navegadores de Android que no lo dicen), PUEDEN seguir mostrándose en el navegador después de instalarla. | Nuevo · DP-140; se modifica en 7.0.2 y en 7.1.0 (DP-147) |
| **RF-237** | La página de presentación, la autenticación y el alta de cuenta DEBEN mostrar un **pie de página** que diga quién ha hecho la aplicación y, en la vista de escritorio, que es un proyecto académico; en la vista móvil, por espacio, basta con la autoría y el nombre de la aplicación. El pie DEBE llevar un enlace al perfil de LinkedIn y otro al de GitHub de su autor. Los enlaces DEBEN abrirse en una pestaña nueva, sin dar a la página de destino acceso a la de origen, y DEBEN poder identificarse con un lector de pantalla aunque solo se vea su icono. Las pantallas con la sesión iniciada NO DEBEN mostrarlo. | Nuevo · DP-142; se modifica en 7.0.1 |
| **RF-242** | Con la sesión activa, la página de presentación, la autenticación, el alta de cuenta y la dirección de los pasos de instalación de la página de presentación DEBEN llevar directamente a la pantalla principal, en el navegador y en la aplicación instalada. Una sesión cuya credencial de acceso ha caducado pero que todavía puede renovarse (**RF-024**) cuenta como activa. Sin sesión, o si no se puede comprobar, esas pantallas se muestran como hasta ahora (**RF-001**, **RF-002**). | Nuevo · DP-147 |
| **RF-246** | Con la sesión iniciada, en un teléfono o una tableta y desde el navegador, el menú de la cuenta DEBE ofrecer **instalar la aplicación** con la misma conducta que el botón de **RF-234**: lanza la instalación si el navegador lo permite y, si no, abre los pasos de **RF-235** sin salir de la pantalla principal. No se muestra en los casos de **RF-236**. | Nuevo · DP-147 |
| **RF-247** | Cuando el contenido de una pantalla cabe en el alto visible, la página NO DEBE poder desplazarse, en el navegador, en la aplicación instalada y en escritorio. Cuando no cabe, se desplaza como hasta ahora. | Nuevo · DP-152 |

### 4.12 · Transversales

| ID | Requisito | Origen |
|---|---|---|
| **RF-243** | En la vista móvil, el teclado DEBE ofrecer en cada campo de texto una tecla de acción acorde con lo que sigue: si es otro campo de texto, pasa a él; si es el último campo del formulario, envía el formulario; si lo que sigue es otro tipo de control, cierra el teclado sin enviar nada. En el buscador, cierra el teclado. Como excepciones, en la **baja de cuenta** y en el último campo de «Nueva categoría» la tecla solo cierra el teclado: borrar la cuenta exige pulsar su botón. La palabra o el icono de la tecla los pone el teclado de cada teléfono. Si un teclado no tiene tecla de acción, como puede pasar con el numérico del iPhone en el importe, se usa la barra del sistema. En la vista de escritorio, la tecla Intro sigue como hasta ahora. | Nuevo · DP-144 |
| **RF-244** | Ni enfocar un campo de texto ni tocar dos veces la pantalla DEBEN ampliar la página. Ampliarla con los dedos DEBE seguir siendo posible, en el navegador y en la aplicación instalada, porque es la única forma de agrandar el texto para quien lo necesita. | Nuevo · DP-145, DP-148 |
| **RF-245** | En la aplicación instalada en el iPhone, la cabecera DEBE verse nítida bajo la barra de estado en todas las pantallas al abrirlas, sin desplazarlas. Al desplazarlas se acepta el difuminado que el propio iOS pinta bajo la barra de estado. | Nuevo · DP-149, revisado tras T367 |

### 4.17 · Publicación

| ID | Requisito | Origen |
|---|---|---|
| **RF-238** | La aplicación DEBE estar disponible en `https://puntoclaro.es`. Toda petición por `http` DEBE redirigirse a `https`, y toda petición a `www.puntoclaro.es`, a `puntoclaro.es`, conservando la ruta. NO DEBE poder usarse sin cifrar. | Nuevo · DP-135 |
| **RF-239** | Si la API deja de responder a su comprobación de vida, DEBE reiniciarse sola, sin que nadie intervenga. Tras un reinicio del servidor, la aplicación DEBE volver a estar disponible sin intervención. | Nuevo · DP-136 |
| **RF-240** | Una versión nueva de la aplicación DEBE publicarse con la base ya migrada a sus migraciones, y NO DEBE darse por publicada hasta que la API indique que está disponible (`/api/health/ready`). Si no llega a estarlo, DEBE poder volverse a la versión anterior. | Nuevo · DP-136, DP-139 |
| **RF-241** | En producción, el proceso programado (**RF-200**, **RF-215**) DEBE estar activo y ejecutarse una vez al día, con una sola instancia de la API. | Nuevo · DP-137 |

---

## 4. Reglas de negocio

La V7 no añade ni modifica reglas de negocio.

---

## 5. Casos límite

Se añaden a los de las versiones anteriores.

| Situación | Comportamiento esperado |
|---|---|
| La persona rechaza la instalación que ofrece el navegador | El botón sigue en la página de presentación (**RF-234**). |
| La persona desinstala la aplicación | El botón vuelve a mostrarse (**RF-234**). |
| Se entra por primera vez en la portada desde Chrome en Android | Se muestra el botón. Chrome todavía no deja lanzar la instalación desde la página, así que el botón lleva a los pasos (**RF-234**). |
| Se instala en el iPhone y se vuelve a abrir la portada en Safari | El botón sigue saliendo y lleva a los pasos (**RF-236**). |
| La página de presentación se abre desde la aplicación instalada, por ejemplo tras cerrar sesión | No se muestra el botón de instalar (**RF-236**). |
| Se abre en Chrome o Edge en un ordenador | No se muestra el botón (**RF-236**). El navegador puede ofrecer instalarla con su propio icono en la barra de direcciones (**RF-233**). |
| Se abre en un ordenador con la ventana estrecha, en la vista móvil | No se muestra el botón: decide el dispositivo, no la anchura (**RF-234**). |
| Se abre en Safari en un Mac | No se muestra el botón (**RF-236**). |
| Se abre en un iPad, aunque su navegador se presente como el de un Mac | El botón lleva a la vista de pasos, como en el iPhone (**RF-235**). |
| Se abre en una tableta Android | Se muestra el botón, como en un teléfono (**RF-234**). |
| Se abre en Chrome en un iPhone | El botón lleva a la vista de pasos, con los de «otro navegador» (**RF-235**). |
| Se abre la aplicación instalada, o `puntoclaro.es`, con la sesión activa | Se entra en la pantalla principal, sin pasar por la presentación (**RF-242**). |
| Se vuelve después de que caduque la credencial de acceso, con la sesión aún renovable | Se renueva y se entra en la pantalla principal, sin pedir la contraseña (**RF-242**). |
| Se pulsa Atrás desde la pantalla principal hasta una pantalla pública, con sesión | Se vuelve a la pantalla principal (**RF-242**). |
| La API no responde al abrir la página de presentación | Se muestra la página de presentación (**RF-242**). |
| Se cierra la sesión, se cambia la contraseña o se da de baja la cuenta | Se llega a la pantalla pública de siempre, sin rebotar a la principal (**RF-242**). |
| Se abre `/instalar` con la sesión activa | Lleva a la pantalla principal; la opción de instalar está en el menú de la cuenta (**RF-242**, **RF-246**). |
| Se abre Punto Claro en Samsung Internet | El botón lleva al aviso de que se instala desde Chrome (**RF-235**). Si el navegador llega a permitir lanzar la instalación, el botón la lanza (**RF-234**). |
| Se abre en Brave en un teléfono | Se presenta como Chrome o como Safari: ve los pasos de ese navegador (**RF-235**). |
| Se pulsa la tecla de acción en un campo con un error | Pasa al campo siguiente; el error se ve al salir del campo o al enviar, como hasta ahora (**RF-243**). |
| La persona se autentica dentro de la aplicación instalada en Android | Comparte la sesión con Chrome (**RF-233**). |
| La persona instala la aplicación en el iPhone con la sesión iniciada en Safari | La aplicación instalada empieza con esa sesión, que desde entonces va aparte. Si después usa Safari y la aplicación a la vez, una de las dos puede pedirle iniciar sesión de nuevo (**RF-233**). |
| Se escribe `http://www.puntoclaro.es/` | Acaba en `https://puntoclaro.es/` (**RF-238**). |
| Se publica una versión nueva mientras alguien usa la aplicación | Durante unos segundos la aplicación no responde. Al volver, la persona sigue con su sesión. |
| La migración de una versión nueva falla | No se publica: sigue la versión anterior, con la base como estaba (**RF-240**). |
| El servidor se reinicia | La aplicación vuelve a estar disponible sola (**RF-239**). Si el reinicio coincide con la hora del proceso programado, los movimientos recurrentes que falten se generan en la siguiente ejecución (**RN-029**). |

---

## 6. Criterios de éxito

| ID | Criterio | Origen |
|---|---|---|
| **CE-001** | Una persona sin cuenta previa consigue registrar su primer movimiento en menos de 2 minutos desde la página de presentación, sin ayuda externa. Se acredita **contra la aplicación publicada**, observando en un **teléfono físico** a una persona que no conozca la aplicación y a la responsable, y anotando de cada observación el tiempo, el dispositivo y las dificultades. La medida que acredita el criterio es la de la persona que no conoce la aplicación. | Se modifica · DP-141 |
| **CE-020** | Siguiendo solo el procedimiento escrito, se prepara el servidor, se publica la primera versión, se publica una versión nueva y se vuelve a la anterior, y en cada paso la aplicación responde en `https://puntoclaro.es`. | Nuevo · DP-139 |
| **CE-021** | Antes de migrar la base de producción con datos reales existe una copia, y el procedimiento para restaurarla se ha comprobado restaurando una copia en una base que no es la de producción (**Principio X**). | Nuevo · DP-139 |
| **CE-022** | En producción, con la aplicación publicada: se crea una cuenta, se autentica, la sesión se renueva sin pedir de nuevo la contraseña, se registran y consultan movimientos, se exporta a Excel, el proceso programado genera al día siguiente el movimiento de un recurrente, y la cuenta se da de baja con todos sus datos. | Nuevo · DP-136, DP-137, DP-141 |
| **CE-023** | La aplicación se instala en un teléfono Android con el botón de la página de presentación y en un iPhone siguiendo sus pasos, y en los dos se abre desde la pantalla de inicio sin la barra del navegador, con su nombre y su icono. | Nuevo · DP-140 |
| **CE-024** | Desde fuera del servidor solo responden los puertos 22, 80 y 443; el acceso por SSH con contraseña o como `root` se rechaza; y la cabecera de las respuestas no revela versiones del servidor ni de sus componentes (**Principio IV**). | Nuevo · DP-139 |
| **CE-025** | En un iPhone y en un Android físicos, contra la aplicación publicada: con sesión, abrir la aplicación instalada y `puntoclaro.es` lleva a la pantalla principal; enfocar los campos no amplía la pantalla y ampliar con los dedos sigue funcionando; la tecla de acción hace lo que dice **RF-243** en el inicio de sesión, el alta de cuenta y el alta de un movimiento; la cabecera de la aplicación instalada en el iPhone se ve nítida al abrir cada pantalla, sin desplazarla; y los pasos de instalación son los de cada navegador (Safari y Chrome en el iPhone; Chrome y Samsung Internet en Android). | Nuevo · DP-143 |

Los demás criterios se mantienen y se comprueban de nuevo al cierre de la V7.
**CE-004** y **CE-007** se comprueban también contra la aplicación publicada.

---

## 7. Supuestos

Sustituyen a los de la V6 con el mismo identificador. Los demás se mantienen.

- **S-02** — Cada persona opera en una única moneda durante toda la V7.
- **S-05** — El idioma de la interfaz, de los catálogos y de los ficheros
  exportados es el castellano. No hay internacionalización en V7.
- **S-06** — La V7 se publica en `puntoclaro.es`, en un único servidor con una
  sola instancia de la API (DP-134). Si el servidor cae, la aplicación no está
  disponible hasta que vuelve, y al publicar una versión nueva hay un corte de
  unos segundos. Para una aplicación personal se acepta.
- **S-07** — No hay requisitos de accesibilidad certificada en V7, aunque se
  evitan patrones que la impidan (ver **RF-135**, **RF-039**, **RF-069**,
  **RF-199**, **RF-203**, **RF-205**, **RF-224**, **RF-231**, **RF-237**).
- **S-08** — La V7 no cambia el contrato del API ni el esquema de datos. La base
  de producción de Neon es la que dejó preparada la V6 (CE-019).
- **S-09** — El servidor lo contrata y lo administra la responsable. Quien
  desarrolla escribe los ficheros y el procedimiento, pero no tiene acceso al
  servidor ni a los secretos de producción (DP-138, DP-139).

---

## 8. Fuera de alcance

Conforme al **Principio IX**, la tabla completa de exclusiones es la de los
`spec.md` de la V6, la V5, la V4, la V3 y la V2, con estos cambios. El
inventario detallado está en `pendientes-futuras-versiones.md` de esta carpeta.

**Entran en la V7** y salen de la tabla: la estrategia de despliegue y las
sondas, la instalación como aplicación, la observación de CE-001 en un teléfono
físico, CORS, el dominio y el proceso programado en producción.

**Entra en la 7.1.0:** instalar la aplicación con la sesión iniciada, que en la
7.0.2 estaba excluido (**RF-246**).

**Exclusiones nuevas**

| Funcionalidad | Motivo | Versión prevista |
|---|---|---|
| Kubernetes y plataformas gestionadas de contenedores | Con un servidor y una aplicación personal no aportan; se usa Docker Compose (DP-134) | — |
| Varias instancias de la API, alta disponibilidad y publicación sin corte | Un solo servidor basta para el uso previsto (DP-134) | Por definir |
| Instalar desde Samsung Internet | Su documentación exige un service worker, que se descarta (DP-146) | — |
| Botón de instalar en el ordenador | El botón es solo para teléfonos y tabletas (DP-140) | — |
| Funcionamiento sin conexión | Necesita un service worker y una sincronización que no se han especificado | Por definir |
| Pie de página con la sesión iniciada | En móvil, la barra de navegación inferior ya ocupa el pie (DP-142) | — |
| Avisos automáticos cuando la aplicación deja de estar disponible | No se ha pedido | Por definir |

Angular 22 sigue previsto **después de la V7 y antes de junio de 2027** (DP-119).

---

## 9. Trazabilidad

### Historias y requisitos de la V7

| Historia | Requisitos de la V7 |
|---|---|
| HU-10 · Tener Punto Claro como una aplicación más | RF-233 a RF-236, RF-245, RF-246 |
| HU-1 · Tener una cuenta propia y privada | RF-237, RF-238, RF-242 |
| Transversal a todas | RF-239 a RF-241, RF-243, RF-244, RF-247 |

### Decisiones previas que no generan requisitos funcionales

| Decisión | Destino |
|---|---|
| DP-132 (la V7 publica), DP-133 (numeración) | Este documento (apartados 1, 7 y 8), `plan.md`, `tasks.md`, `AGENTS.md` |
| DP-134 (Contabo y Docker Compose) | S-06, `research.md`, `plan.md` |
| DP-138 (secretos) y DP-139 (seguridad del servidor y procedimiento) | CE-020, CE-021, CE-024, S-09, `research.md`, `plan.md`, `README.md` |
| DP-141 (observación de CE-001) | CE-001, CE-022 |
| La forma concreta de DP-140 y DP-142, y DP-150 (mensaje de error centrado) | `DESIGN.md` |
| DP-143 (fases 46 y 47) | `plan.md`, `tasks.md`, `AGENTS.md` |
| DP-151 (duración de las notificaciones, sin cambio) | — |
| DP-152 (desplazamiento sobrante) | RF-247 |

### Elementos anteriores que se mantienen sin cambio de texto

Siguen vigentes tal cual y se aplican también a lo nuevo: **RF-001** y
**RF-002** (la página de presentación, sin sesión; con ella, **RF-242**), **RF-134** (lo nuevo está en
las dos vistas; el botón de instalar depende del navegador, no de la vista),
**RF-188** (nombre, logotipo e iconos de Punto Claro) y **RF-200** y **RF-215**
(el proceso programado, que en producción activa **RF-241**).

---

## 10. Cuestiones abiertas

**Abiertas en este documento:**

| Ref. | Cuestión | Estado |
|---|---|---|
| CA-V7-12 | Si los navegadores actuales permiten lanzar la instalación desde la página (**RF-234**) sin un service worker. DP-140 lo descarta; si resulta imprescindible, hay que decidir si se añade uno mínimo, sin funcionamiento sin conexión. Y cómo distinguir de forma fiable un teléfono o una tableta de un ordenador (**RF-234**), incluido el iPad, que se presenta como un Mac | **Resuelta** (2026-12-08, `research.md` D-66): sin service worker. En Android el botón se muestra siempre, con pasos si aún no se puede lanzar la instalación; la detección de dispositivos, en D-66 |
| CA-V7-13 | Si la responsable dispone de un teléfono Android y de un iPhone para **CE-023** y **CE-001** | **Resuelta** (2026-12-08): dispone de los dos |

**Resueltas:** CA-V7-01 a CA-V7-04, CA-V7-07, CA-V7-09 y CA-V7-11, en
`decisiones-previas.md` de esta carpeta. Quedan para `research.md` CORS
(CA-V7-05), la copia antes de migrar (CA-V7-06) y cómo llegan las imágenes al
servidor (CA-V7-08), y para `DESIGN.md`, la forma del botón de instalar y del
pie (CA-V7-10). Ninguna cambia lo que se especifica aquí.
