# Especificación funcional — App de Control de Gastos, V8

**Feature:** `008-gastos-v8`
**Versión:** 8.1.0
**Fecha:** 2026-12-28
**Estado:** 8.0.0 aprobada por la responsable del proyecto el 2026-12-21, con
las cuestiones CA-V8-14 a CA-V8-17 resueltas; 8.1.0, aprobada el 2026-12-28 y
revisada y aprobada el mismo día (DP-179)
**Base:** `specs/007-gastos-V7/spec.md` v7.1.0, que se apoya en
`specs/006-gastos-V6/spec.md` v6.0.1, este en `specs/005-gastos-V5/spec.md`
v5.4.0, este en `specs/004-gastos-V4/spec.md` v4.1.2, este en
`specs/003-gastos-V3/spec.md` v3.1.0 y este, en `specs/002-gastos-V2/spec.md`
v2.0.0
**Origen:** `decisiones-previas.md` de esta carpeta (DP-153 a DP-179)

> **Cambios en 8.1.0** (2026-12-28, fase 54; origen: una petición recibida
> después de publicar la `v1.2.0`, DP-174 a DP-179): el enlace «Descubre Punto
> Claro» de la portada lleva a una vista pública que enseña la aplicación con
> cuatro pestañas, cada una con un clip corto en bucle, sin sonido, dentro de
> un teléfono (HU-12, RF-263 a RF-266). La vista lleva el pie de página
> (RF-237) y, con la sesión activa, a la principal (RF-242). Se añaden CE-030,
> S-12, casos límite y exclusiones. No cambian el contrato del API ni el
> esquema de datos. Se publica como `v1.3.0`.
>
> **Revisada el mismo día** (DP-179), antes de publicar nada: sustituye al
> vídeo de unos 30 segundos con música en una ventana, que se llegó a grabar y
> se descarta.

> **Documento de cambios.** Este documento recoge **solo lo que la V8 cambia**
> respecto a las versiones anteriores (DP-70). Se lee así:
>
> - **Lo que aquí no aparece sigue vigente** tal como está en el `spec.md` de la
>   versión más reciente que lo tocó: la V7, la V6, la V5, la V4, la V3 o la V2,
>   por ese orden.
> - **Donde este documento dice algo, manda sobre las versiones anteriores.** Un
>   elemento modificado se reproduce entero, con su texto nuevo; su texto
>   vigente es el de aquí.
> - **Numeración.** Los identificadores continúan los de la V7 y no se
>   reutilizan (DP-154). La columna **Origen** indica si el elemento es
>   **nuevo** o se **modifica**, y de qué decisión previa procede.
>
> Como en las versiones anteriores, el documento describe **qué** hace el
> sistema y **por qué**, nunca **cómo**, y todo requisito es verificable. El
> aspecto concreto (colores, medidas, colocación y textos exactos de la
> interfaz y de los correos) va a `DESIGN.md`; el envío de correos, los enlaces
> y los límites, a `research.md` y `plan.md`.

> **Revisión de la constitución** (2026-12-21). La V8 no la cambia: sigue la
> 1.4.0. El borrado diario de cuentas sin verificar es un proceso del sistema
> que toma la persona del propio dato (Principio I, 1.3.0). La clave del
> proveedor de correo y las contraseñas de demostración son secretos
> (Principio II). La recuperación no revela si un correo tiene cuenta
> (Principio IV). Los tipos nuevos van al paquete compartido (Principio V). Las
> pantallas nuevas se revisan a 360, 1024 y 1280 px (Principio VI). Los cambios
> de esquema son migraciones versionadas (Principio VII), y ninguna borra ni
> altera datos de personas: las dos cuentas de prueba de producción las da de
> baja la responsable con la propia aplicación (DP-165, Principio X).
>
> **Revisión de la constitución para la 8.1.0** (2026-12-28). Sin cambios. Los
> clips solo muestran datos ficticios de una cuenta de demostración (Principio
> I), y la vista nueva se revisa a 360, 1024 y 1280 px (Principio VI). No hay
> migraciones (Principios VII y X).

---

## 1. Resumen de la V8

La V8 prepara Punto Claro para **abrirlo a personas usuarias** (DP-153):

- **Verificación del correo:** una cuenta nueva no entra hasta abrir el enlace
  que recibe en su correo, y la que no lo abre en 7 días se borra sola.
- **Recuperación de la contraseña:** quien la olvida pide un enlace por correo y
  pone una contraseña nueva, sin que la aplicación revele si un correo tiene
  cuenta.
- **Correos transaccionales** con Brevo, desde «Punto Claro»
  `<no-responder@puntoclaro.es>`.
- **Cuatro cuentas de demostración**, con movimientos realistas desde enero de
  2026, para pruebas y presentaciones.
- **Foco de los campos en una sola línea** (solo `DESIGN.md`) y **acceso por
  IPv6** (solo infraestructura).

La V8 **sí cambia el contrato del API y el esquema de datos.** Esta carpeta
tendrá su propio `contracts/openapi.yaml` y su propio `data-model.md`.

**Ampliación 8.1** (DP-174, DP-179): la vista **«Descubre Punto Claro»**, a la
que se llega desde la portada, para que quien no conoce la aplicación vea qué
le ofrece: cuatro pestañas con un clip corto de la aplicación en un teléfono.
Solo toca la web y la documentación: ni el contrato ni el esquema.

---

## 2. Historias de usuario

Las historias HU-2 a HU-10 se mantienen. La V8 modifica la HU-1 y añade la
HU-11 y, en la 8.1, la HU-12.

### HU-1 · Tener una cuenta propia y privada — **P1**

> Como persona que va a registrar información sobre mi dinero, quiero una cuenta
> protegida por contraseña y ligada a un correo que es mío, para que solo yo
> pueda ver mis movimientos.

*Se modifica en la V8 (DP-156, DP-167, DP-170): el alta ya no da acceso
directo; se entra al abrir el enlace del correo.*

**Escenarios de aceptación**

1. **Dado** que no tengo cuenta, **cuando** completo el formulario de alta con un
   correo no registrado y una contraseña válida, **entonces** la cuenta se crea,
   recibo un correo con un enlace y la aplicación me dice que lo abra. Todavía
   no entro.
2. **Dado** que he recibido el correo de verificación, **cuando** abro su enlace
   dentro de plazo, **entonces** mi correo queda verificado y accedo
   directamente a la pantalla principal.
3. **Dado** que el correo que introduzco ya está registrado, verificado o no,
   **cuando** intento darme de alta, **entonces** el sistema me lo indica y no
   crea ninguna cuenta.
4. **Dado** que tengo cuenta verificada, **cuando** introduzco mis credenciales
   correctas, **entonces** accedo a la pantalla principal.
5. **Dado** que mi cuenta está sin verificar, **cuando** introduzco mis
   credenciales correctas, **entonces** no entro, el sistema me dice que falta
   verificar el correo y me ofrece reenviar el enlace.
6. **Dado** que introduzco credenciales incorrectas, **cuando** intento acceder,
   **entonces** el sistema rechaza el intento con un mensaje que no revela si el
   error estaba en el correo o en la contraseña, ni si la cuenta está
   verificada.
7. **Dado** que acumulo varios intentos fallidos consecutivos, **cuando** sigo
   intentándolo, **entonces** el sistema rechaza nuevos intentos temporalmente.
8. **Dado** que tengo sesión iniciada, **cuando** cierro sesión, **entonces**
   vuelvo a la página de presentación y mis datos dejan de ser accesibles.

### HU-11 · Recuperar el acceso si olvido la contraseña — **P2**

*Como persona usuaria, quiero poder poner una contraseña nueva si olvido la
mía, para no perder mi cuenta ni mis movimientos.*

**Por qué esta prioridad.** Sin recuperación, quien olvida la contraseña pierde
todo lo registrado. No hace falta para empezar a usar la aplicación, pero sí
para abrirla a personas que confíen en ella.

**Prueba independiente.** Con una cuenta verificada, pedir la recuperación desde
la autenticación, abrir el enlace del correo, poner una contraseña nueva y
entrar con ella.

**Escenarios de aceptación**

1. **Dado** que he olvidado la contraseña, **cuando** pido recuperarla con mi
   correo desde la autenticación, **entonces** recibo un correo con un enlace.
2. **Dado** que abro ese enlace dentro de plazo, **cuando** escribo una
   contraseña nueva válida, **entonces** se guarda, se cierran todas mis
   sesiones abiertas y vuelvo a la autenticación, donde entro con la nueva.
3. **Dado** que pido la recuperación con un correo que no tiene cuenta,
   **cuando** envío la petición, **entonces** veo la misma respuesta que si la
   tuviera, y no se envía ningún correo.
4. **Dado** que el enlace ha caducado o ya lo he usado, **cuando** lo abro,
   **entonces** el sistema me dice que ya no vale y me ofrece pedir otro.

### HU-12 · Conocer la aplicación antes de crear la cuenta — **P3**

*Nueva en la 8.1 (DP-176, DP-179).*

> Como persona que no conoce Punto Claro, quiero ver en poco tiempo cómo
> funciona, para decidir si me interesa crear una cuenta.

**Por qué esta prioridad.** La aplicación funciona sin esta vista. Ayuda a
decidirse a quien llega a la portada sin saber qué ofrece.

**Prueba independiente.** Sin sesión, pulsar «Descubre Punto Claro» en la
portada, recorrer las pestañas y crear una cuenta o volver al inicio.

**Escenarios de aceptación**

1. **Dado** que estoy en la página de presentación sin sesión, **cuando** pulso
   «Descubre Punto Claro», **entonces** llego a una vista que enseña la
   aplicación con cuatro pestañas, y el clip de la primera empieza a
   reproducirse sin sonido.
2. **Dado** que no toco nada, **cuando** termina el clip de una pestaña,
   **entonces** pasa a la siguiente, y tras la última vuelve a la primera.
3. **Dado** que elijo una pestaña, **cuando** la pulso, **entonces** el teléfono
   enseña su clip en bucle y las pestañas dejan de avanzar solas.
4. **Dado** que tengo pedido al dispositivo que reduzca el movimiento,
   **cuando** abro la vista, **entonces** ningún clip empieza solo ni las
   pestañas avanzan solas; veo una imagen fija de cada una y puedo reproducir
   el clip yo.
5. **Dado** que un clip se está reproduciendo, **cuando** pulso pausa,
   **entonces** se para el clip y el avance de las pestañas.
6. **Dado** que estoy en la vista, **cuando** pulso «Crear cuenta» o «Volver al
   inicio», **entonces** llego al alta de cuenta o a la página de presentación.
7. **Dado** que miro la página de presentación sin pulsar el enlace,
   **entonces** no se descarga ningún clip.

---

## 3. Requisitos funcionales

Se agrupan por los apartados del `spec.md` de la V2 a los que pertenecen. La V8
añade los apartados **4.18 · Correos** y **4.19 · Datos de demostración**.

### 4.1 · Presentación y acceso

| ID | Requisito | Origen |
|---|---|---|
| **RF-237** | La página de presentación, la autenticación, el alta de cuenta, la vista «Descubre Punto Claro» (**RF-263**) y las pantallas públicas de la verificación y la recuperación (el aviso de revisar el correo, la petición de recuperación, la contraseña nueva y el aviso de enlace que ya no vale) DEBEN mostrar un **pie de página** que diga quién ha hecho la aplicación y, en la vista de escritorio, que es un proyecto académico; en la vista móvil, por espacio, basta con la autoría y el nombre de la aplicación. El pie DEBE llevar un enlace al perfil de LinkedIn y otro al de GitHub de su autor. Los enlaces DEBEN abrirse en una pestaña nueva, sin dar a la página de destino acceso a la de origen, y DEBEN poder identificarse con un lector de pantalla aunque solo se vea su icono. Las pantallas con la sesión iniciada NO DEBEN mostrarlo. | Se modifica · CA-V8-16; en 8.1.0, DP-179 |
| **RF-242** | Con la sesión activa, la página de presentación, la autenticación, el alta de cuenta, el aviso de revisar el correo, la petición de recuperación, la dirección de los pasos de instalación de la página de presentación y la vista «Descubre Punto Claro» (**RF-263**) DEBEN llevar directamente a la pantalla principal, en el navegador y en la aplicación instalada. Una sesión cuya credencial de acceso ha caducado pero que todavía puede renovarse (**RF-024**) cuenta como activa. Sin sesión, o si no se puede comprobar, esas pantallas se muestran como hasta ahora (**RF-001**, **RF-002**). Los enlaces de los correos siguen **RF-262**. | Se modifica · CA-V8-15; en 8.1.0, DP-175 |
| **RF-262** | Abrir un enlace de verificación o de recuperación válido con una sesión iniciada en ese dispositivo DEBE cerrar primero esa sesión, como al cerrar sesión (**RF-026**), sea de la misma cuenta o de otra. Después, el enlace de verificación sigue **RF-248** y entra en la cuenta verificada, y el de recuperación sigue **RF-254**. Un enlace que ya no vale (**RF-256**) NO DEBE cerrar la sesión. | Nuevo · CA-V8-15 |
| **RF-263** | La página de presentación DEBE ofrecer, en todos los dispositivos, un enlace «Descubre Punto Claro» que lleve a una **vista pública** propia que enseñe la aplicación en la vista móvil con **cuatro pestañas**: apuntar un gasto, encontrar movimientos con la búsqueda o los filtros, analizar los gastos por grupo con su detalle, y los recurrentes. Cada pestaña DEBE tener un título y un texto breve, y mostrar dentro de la imagen de un teléfono un **clip** de 8 a 12 segundos de esa función. La vista DEBE ofrecer ir al alta de cuenta y volver a la página de presentación. | Nuevo · DP-176, DP-179 |
| **RF-264** | Los clips NO DEBEN llevar sonido. Al abrirse la vista, el clip de la primera pestaña DEBE empezar solo; al terminar cada clip, la vista DEBE pasar a la pestaña siguiente, y tras la última, a la primera. Al elegir la persona una pestaña, su clip DEBE repetirse en bucle y las pestañas DEJAN de avanzar solas. Un control DEBE permitir pausar y reanudar el clip y el avance. Si la persona tiene pedido reducir el movimiento, ningún clip DEBE empezar solo ni las pestañas avanzar solas: se muestra la imagen fija de cada clip, y el control lo reproduce. | Nuevo · DP-179 |
| **RF-265** | NO DEBE descargarse ningún clip al cargar la página de presentación. En la vista, solo DEBE descargarse el clip de la pestaña que se muestra. Si un clip no se puede cargar, la vista DEBE indicarlo en su lugar, y el texto de la pestaña sigue explicando la función (**S-07**). | Nuevo · DP-179 |
| **RF-266** | Los clips DEBEN mostrar solo datos ficticios de una cuenta de demostración (**RF-259**), sin rótulos dentro de la imagen, y DEBEN poder grabarse de nuevo con un procedimiento repetible cuando cambie la interfaz. | Nuevo · DP-177, DP-179 |

### 4.2 · Alta de cuenta

| ID | Requisito | Origen |
|---|---|---|
| **RF-016** | Tras un alta correcta, la persona NO DEBE quedar autenticada. El sistema DEBE enviar al correo indicado un enlace de verificación (**RF-248**) y mostrar que lo abra para entrar. Hasta entonces, la cuenta queda sin verificar (**RN-033**). | Se modifica · DP-156 |
| **RF-248** | Abrir un enlace de verificación válido (**RN-034**) DEBE marcar el correo de la cuenta como verificado, iniciar sesión y llevar a la pantalla principal, sin otro paso. | Nuevo · DP-156, DP-170 |
| **RF-249** | Desde la autenticación, una persona con la cuenta sin verificar que introduce sus credenciales correctas DEBE poder pedir que se le reenvíe el enlace de verificación. El reenvío DEBE anular el enlace anterior (**RN-034**) y respetar los límites de **RN-035**. Si se supera el límite, el sistema DEBE pedir que espere. | Nuevo · DP-166, DP-167, DP-168 |
| **RF-250** | El sistema DEBE eliminar una vez al día las cuentas que sigan sin verificar 7 días después del alta (**RN-033**). Al eliminarse, su correo DEBE quedar disponible para un alta nueva, como en **RF-124**. El proceso DEBE tratar cada cuenta por separado y NO DEBE tocar ninguna cuenta verificada. | Nuevo · DP-157 |

### 4.3 · Autenticación y sesión

| ID | Requisito | Origen |
|---|---|---|
| **RF-251** | Una cuenta sin verificar NO DEBE poder autenticarse. Con las credenciales correctas, el sistema DEBE indicar que falta verificar el correo y ofrecer el reenvío de **RF-249**. Con credenciales incorrectas, el mensaje DEBE ser el de **RF-021**, sin revelar si la cuenta existe ni si está verificada. Un intento con credenciales correctas en una cuenta sin verificar NO DEBE contar como fallido para **RN-002**. | Nuevo · DP-167 |
| **RF-252** | Desde la autenticación, el sistema DEBE permitir pedir la recuperación de la contraseña indicando un correo. La respuesta visible DEBE ser la misma en todos los casos: si el correo tiene cuenta verificada, si la tiene sin verificar, si es de una cuenta de demostración, si no tiene cuenta y si se ha superado el límite de **RN-035**. | Nuevo · DP-159, DP-168, DP-172 |
| **RF-253** | El sistema DEBE enviar el enlace de recuperación solo cuando el correo pertenece a una cuenta verificada que no es de demostración y no se ha superado el límite de **RN-035**. Un enlace nuevo DEBE anular el anterior de la misma cuenta (**RN-034**). | Nuevo · DP-159, DP-166, DP-172 |
| **RF-254** | Abrir un enlace de recuperación válido (**RN-034**) DEBE permitir escribir una contraseña nueva, que DEBE cumplir **RN-001**. PUEDE coincidir con la anterior: a diferencia del cambio de contraseña (**RF-113**), no se comprueba, porque quien la recupera no recuerda la anterior. | Nuevo · DP-159; CA-V8-17 |
| **RF-255** | Tras guardar la contraseña nueva, el sistema DEBE invalidar todas las sesiones de la cuenta, como en **RF-027**, y el propio enlace. NO DEBE iniciar sesión: DEBE llevar a la autenticación con un aviso de que ya puede entrar con la contraseña nueva. | Nuevo · DP-169 |
| **RF-256** | Un enlace de verificación o de recuperación caducado, ya usado o anulado (**RN-034**) NO DEBE verificar, iniciar sesión ni cambiar la contraseña. El sistema DEBE indicar que el enlace ya no vale y ofrecer el camino para conseguir otro: la autenticación, para el de verificación (**RF-249**), y la petición de **RF-252**, para el de recuperación. | Nuevo · DP-166 |

### 4.18 · Correos

| ID | Requisito | Origen |
|---|---|---|
| **RF-257** | Los correos de verificación y de recuperación DEBEN enviarse con el remitente **«Punto Claro» `<no-responder@puntoclaro.es>`**, en castellano. Cada correo DEBE llevar una versión HTML sin imágenes y una versión en texto plano; el enlace, como botón y también escrito; el plazo en que caduca (**RN-034**); que no se responda a esa dirección; y qué hacer si no lo ha pedido la persona: ignorarlo. NO DEBEN incluir la contraseña. | Nuevo · DP-155, DP-171 |
| **RF-258** | Los entornos de desarrollo y las pruebas automáticas NO DEBEN enviar correos reales. | Nuevo · DP-155 |

### 4.19 · Datos de demostración

| ID | Requisito | Origen |
|---|---|---|
| **RF-259** | DEBE existir un procedimiento repetible, que no es una migración, para cargar **cuatro cuentas de demostración** en la base local y en la de producción. Cada cuenta DEBE crearse con el correo ya verificado, con un correo ficticio del dominio `example.com` y con la contraseña que fije la responsable fuera del repositorio. Las cuentas DEBEN corresponder a cuatro perfiles (estudiante, asalariada que vive sola, familia y autónomo), una de ellas en una moneda distinta del euro, y llevar categorías propias y movimientos de gasto y de ingreso variados en todos los meses desde enero de 2026 hasta el día de la carga, incluidos movimientos en sus categorías propias. NO DEBEN llevar recurrentes. | Nuevo · DP-161, DP-172 |
| **RF-260** | Ejecutar de nuevo el procedimiento de **RF-259** DEBE eliminar esas cuatro cuentas con todos sus datos y volver a crearlas con movimientos hasta el día de la nueva carga. NO DEBE crear, modificar ni eliminar ningún dato de otra cuenta. | Nuevo · DP-172 |
| **RF-261** | El sistema NO DEBE enviar ningún correo a una cuenta de demostración. | Nuevo · DP-172 |

---

## 4. Reglas de negocio

| ID | Regla | Origen |
|---|---|---|
| **RN-006** | El correo electrónico es el identificador de la cuenta y no es modificable. Antes de que la cuenta pueda usarse, se comprueba que el correo es de quien se registra (**RN-033**). | Se modifica · DP-156, DP-160 |
| **RN-033** | Toda cuenta tiene el correo **verificado** o **sin verificar**. Nace sin verificar, salvo las cuentas de demostración (**RF-259**), y pasa a verificada al abrir un enlace de verificación válido. Una cuenta sin verificar no puede autenticarse ni recibir la recuperación de la contraseña, y se elimina cuando han pasado 7 días desde su alta sin verificarse. Una cuenta verificada no vuelve a estar sin verificar. | Nuevo · DP-156, DP-157 |
| **RN-034** | Un **enlace de verificación** vale 24 horas desde que se envía, y uno de **recuperación**, 1 hora. Los dos son de un solo uso. Enviar un enlace nuevo a una cuenta anula los anteriores del mismo tipo que no se hayan usado. | Nuevo · DP-166 |
| **RN-035** | Para cada cuenta se envían como mucho un correo por minuto y 5 por hora, contando juntos la verificación, sus reenvíos y la recuperación. Desde un mismo origen de red se admiten como mucho 10 peticiones de envío por hora (alta, reenvío y recuperación), envíen o no un correo. | Nuevo · DP-168 |

---

## 5. Casos límite

Se añaden a los de las versiones anteriores.

| Situación | Comportamiento esperado |
|---|---|
| La persona cierra la aplicación tras el alta sin abrir el correo | Puede volver más tarde: al autenticarse con sus credenciales, se le ofrece reenviar el enlace (**RF-249**, **RF-251**). |
| Se abre el enlace de verificación en otro dispositivo distinto del del alta | Se verifica y se entra en ese dispositivo (**RF-248**). |
| Se abre el enlace de verificación dos veces | La primera verifica y entra; la segunda indica que el enlace ya no vale (**RF-256**). Desde la autenticación, la cuenta ya verificada entra con sus credenciales. |
| Se abre el primer enlace de verificación después de pedir un reenvío | Ya no vale: lo anuló el reenvío (**RN-034**, **RF-256**). |
| El enlace de verificación caduca y la cuenta aún no tiene 7 días | La persona entra en la autenticación con sus credenciales y pide otro (**RF-249**). |
| Pasan 7 días sin verificar | La cuenta se elimina y el correo queda libre para un alta nueva (**RF-250**). Si la persona abre después un enlace antiguo, no vale (**RF-256**). |
| Alta con un correo que ya tiene una cuenta sin verificar | Se rechaza como correo ya registrado (**RF-012**). La persona puede reenviar el enlace desde la autenticación. |
| Se pide la recuperación con un correo sin cuenta, sin verificar o de demostración | Misma respuesta que con una cuenta verificada, y no se envía nada (**RF-252**, **RF-253**, **RF-261**). |
| Se pide la recuperación dos veces seguidas | La segunda petición recibe la misma respuesta; si respeta **RN-035**, se envía un enlace nuevo y el primero deja de valer (**RN-034**). |
| Se abre el enlace de recuperación después de 1 hora | Indica que ya no vale y ofrece pedir otro (**RF-256**). |
| Se recupera la contraseña con sesiones abiertas en otros dispositivos | Todas se cierran (**RF-255**). |
| Se superan los límites de envío al reenviar la verificación | Se pide esperar; no se envía nada (**RF-249**, **RN-035**). |
| El proveedor de correo no responde al darse de alta | La cuenta se crea igualmente sin verificar; la persona puede pedir el reenvío desde la autenticación (**RF-249**). |
| El proveedor de correo no responde al pedir la recuperación | La respuesta visible es la misma de siempre (**RF-252**). La persona puede volver a pedirla. |
| Se entra en una cuenta de demostración | Funciona como cualquier otra cuenta verificada. |
| Se vuelve a cargar la demostración con alguien dentro de una de esas cuentas | Su sesión deja de valer, porque la cuenta se ha eliminado y creado de nuevo (**RF-260**). |
| Se abre un enlace de verificación con la sesión de otra cuenta iniciada | Se cierra esa sesión y se entra en la cuenta verificada (**RF-262**). |
| Se abre un enlace que ya no vale con la sesión iniciada | La sesión sigue; se indica que el enlace ya no vale (**RF-256**, **RF-262**). |
| Se abre la petición de recuperación con la sesión activa | Lleva a la pantalla principal (**RF-242**). |
| Al recuperar la contraseña se escribe la misma que se tenía | Se acepta si cumple **RN-001** (**RF-254**). |
| Se da de baja una cuenta de demostración desde la aplicación | Se borra como cualquier otra (**RF-122**). Vuelve al cargar de nuevo la demostración (**RF-259**). |
| Se abre directamente o se recarga la dirección de «Descubre Punto Claro», sin sesión | Se muestra la vista, como desde el enlace (**RF-263**). |
| Se abre la dirección de «Descubre Punto Claro» con la sesión activa | Lleva a la pantalla principal (**RF-242**). |
| El navegador no deja reproducir el clip solo | Se queda la imagen fija del clip, y el control lo reproduce (**RF-264**). |
| Un clip tarda en cargar | Se ve su imagen fija hasta que puede reproducirse (**RF-265**). |
| Un clip no se puede cargar | La vista lo indica en el teléfono; las pestañas y sus textos siguen funcionando (**RF-265**). |
| Se pausa y se cambia de pestaña | El clip de la pestaña elegida se queda parado hasta reanudar (**RF-264**). |
| Se vuelve atrás desde el alta de cuenta | Se vuelve a la vista, que empieza de nuevo por la primera pestaña (**RF-263**). |

---

## 6. Criterios de éxito

| ID | Criterio | Origen |
|---|---|---|
| **CE-001** | Una persona sin cuenta previa consigue registrar su primer movimiento en menos de 2 minutos desde la página de presentación, sin ayuda externa. **No cuenta el tiempo entre enviar el alta y abrir el enlace de verificación** (ir al correo y abrirlo). Se acredita contra la aplicación publicada, observando en un teléfono físico a una persona que no conozca la aplicación, y anotando el tiempo, el dispositivo y las dificultades. | Se modifica · DP-158 |
| **CE-026** | Ninguna respuesta de la petición de recuperación ni de la autenticación con credenciales incorrectas permite distinguir si un correo tiene cuenta, si está verificada o si es de demostración, comprobado con pruebas automáticas que comparan las respuestas de cada caso (**Principio IV**). | Nuevo · DP-159, DP-167 |
| **CE-027** | En producción, con un correo real de la responsable: el alta envía el correo de verificación, que llega con el remitente de **RF-257** y con el dominio autenticado; su enlace verifica y entra; la recuperación envía su correo y su enlace cambia la contraseña. Se anota en qué proveedores de correo se ha comprobado. | Nuevo · DP-155, DP-171 |
| **CE-028** | Con dos personas en la base, el borrado diario elimina solo las cuentas sin verificar de más de 7 días y no toca las verificadas, las de menos de 7 días ni los datos de la otra persona; y la carga de la demostración solo crea, elimina o modifica las cuatro cuentas de demostración (**Principio I**). | Nuevo · DP-157, DP-172 |
| **CE-029** | Tras cargar la demostración, cada una de las cuatro cuentas entra con su contraseña y tiene movimientos en todos los meses desde enero de 2026 hasta el de la carga, y sus totales coinciden al céntimo con los de la base (**Principio III**). | Nuevo · DP-161, DP-172 |
| **CE-030** | Cada uno de los cuatro clips dura entre 8 y 12 segundos y pesa como mucho 1,5 MB. Comprobado en la aplicación publicada, con las peticiones de red del navegador: al cargar la página de presentación no se pide ningún clip, y en la vista solo se pide el de la pestaña que se muestra; los clips se reproducen en un iPhone y en un Android físicos. | Nuevo · DP-179 |

Los demás criterios se mantienen y se comprueban de nuevo al cierre de la V8.
**CE-004** y **CE-007** se comprueban también sobre los caminos nuevos.

---

## 7. Supuestos

Sustituyen a los de la V7 con el mismo identificador. Los demás se mantienen.

- **S-02** — Cada persona opera en una única moneda durante toda la V8.
- **S-05** — El idioma de la interfaz, de los catálogos, de los ficheros
  exportados y de los correos es el castellano. No hay internacionalización en
  V8.
- **S-07** — No hay requisitos de accesibilidad certificada en V8, aunque se
  evitan patrones que la impidan (ver **RF-135**, **RF-039**, **RF-069**,
  **RF-199**, **RF-203**, **RF-205**, **RF-224**, **RF-231**, **RF-237**). Las
  pantallas nuevas siguen las mismas pautas.
- **S-08** — La V8 cambia el contrato del API y el esquema de datos. Antes de
  migrar producción hay una copia (**CE-021**), y las dos cuentas de prueba que
  hay hoy se dan de baja con la propia aplicación (DP-165).
- **S-10** — El plan gratuito de Brevo (300 correos al día) basta para el uso
  previsto. Si se queda corto, se cambia de plan sin cambiar la aplicación.
- **S-11** — La responsable crea la cuenta de Brevo, autentica el dominio
  `puntoclaro.es` en DonDominio y guarda la clave del servicio en el servidor.
  Quien desarrolla no tiene acceso a ninguno de los tres (S-09).
- **S-12** (8.1) — Los clips de «Descubre Punto Claro» se quedan desactualizados cuando
  cambian las pantallas que muestra. Se graban de nuevo en la versión que las
  cambie (**RF-266**).

---

## 8. Fuera de alcance

Conforme al **Principio IX**, la tabla completa de exclusiones es la de los
`spec.md` de la V7, la V6, la V5, la V4, la V3 y la V2, con estos cambios. El
inventario detallado está en `pendientes-futuras-versiones.md` de esta carpeta.

**Entran en la V8** y salen de la tabla: la recuperación de contraseña por
correo y el acceso por IPv6.

**Exclusiones nuevas**

| Funcionalidad | Motivo | Versión prevista |
|---|---|---|
| Modificación del correo | Se valorará si hace falta (DP-160) | Por definir |
| Quitar la marca de Brevo de los correos | Exige un plan de pago; se acepta mientras tanto (DP-171) | Por definir |
| Recurrentes en las cuentas de demostración | No se han pedido (DP-172) | — |
| Pedir la verificación a las cuentas creadas antes de la V8 | No quedan: las dos de prueba se dan de baja (DP-165) | — |
| Clips o animaciones en la propia portada | La portada se queda como está; la aplicación se enseña en su vista (DP-179) | — |
| Sonido, música o voz en los clips | Van sin sonido; los textos van en la página (DP-179) | — |
| Clips de la vista de escritorio de la aplicación | Se enseña la vista móvil, la de uso principal (DP-176) | Por definir |

Siguen fuera, sin versión: la baja lógica de la cuenta, las copias periódicas
automáticas de producción, los avisos de indisponibilidad, la pulsación larga,
los presupuestos, los adjuntos, varias monedas y el funcionamiento sin conexión
(DP-164). Angular 22 tiene que hacerse **antes de junio de 2027** (DP-119).

---

## 9. Trazabilidad

### Historias y requisitos de la V8

| Historia | Requisitos de la V8 |
|---|---|
| HU-1 · Tener una cuenta propia y privada | RF-016, RF-237, RF-242, RF-248 a RF-251, RF-256, RF-257, RF-262 |
| HU-11 · Recuperar el acceso si olvido la contraseña | RF-237, RF-242, RF-252 a RF-257, RF-262 |
| HU-12 · Conocer la aplicación antes de crear la cuenta (8.1) | RF-237, RF-242, RF-263 a RF-266 |
| Transversal | RF-258 a RF-261 |

### Decisiones previas que no generan requisitos funcionales

| Decisión | Destino |
|---|---|
| DP-153 (la V8 abre la aplicación), DP-154 (numeración) | Este documento (apartados 1 y 7), `plan.md`, `tasks.md`, `AGENTS.md` |
| DP-155 (Brevo): vía de envío, seguimiento de clics y autenticación del dominio | S-10, S-11, `research.md` (CA-V8-09, CA-V8-10), `plan.md`, `README.md` |
| DP-162 (foco en una sola línea) | `DESIGN.md` §8.12 y §10.2 |
| DP-163 (registros `AAAA` de IPv6) | `plan.md`, `tasks.md` (tarea [R]); no bloquea el cierre |
| DP-164 (fuera de la V8) | Apartado 8 |
| DP-165 (cuentas de prueba de producción) | S-08, `plan.md`, `tasks.md` (tarea [R]) |
| DP-171 (forma de los correos) y DP-173 (maqueta) | RF-257 y `DESIGN.md` |
| DP-174 (organización de la 8.1 y `v1.3.0`) | Este documento (apartado 1), `plan.md`, `tasks.md` (fases 54 y 55) |
| DP-177 (grabación y edición) | RF-266, `research.md` (D-85), `plan.md` |
| DP-175 y DP-178 (ventana y música) | Sustituidas por DP-179: sin efecto |

### Elementos anteriores que se mantienen sin cambio de texto

Siguen vigentes tal cual y se aplican también a lo nuevo: **RF-012** (alta con
un correo ya registrado, verificado o no), **RF-021** y **RF-022** (mensajes de
autenticación), **RF-027** y **RF-114** (invalidar sesiones al cambiar la
contraseña), **RF-102** (el correo no se modifica), **RF-122** y **RF-124**
(baja de cuenta y correo libre), **RF-200** (limpieza de sesiones), **RF-241**
(el proceso programado en producción, que ahora también borra las cuentas sin
verificar), **RN-001** (requisitos de la contraseña) y **RN-002** (intentos de
autenticación).

---

## 10. Cuestiones abiertas

| Ref. | Cuestión | Estado |
|---|---|---|
| CA-V8-14 | **CE-001.** DP-158 dice que los 2 minutos se cuentan «desde que la persona activa la verificación»: ¿tiempo total descontando el que pasa entre enviar el alta y abrir el enlace, o solo desde que se abre el enlace? | **Resuelta (2026-12-21):** el tiempo total desde la página de presentación, descontando solo el que pasa entre enviar el alta y abrir el enlace (**CE-001**) |
| CA-V8-15 | **Pantallas nuevas con la sesión iniciada**, y enlaces abiertos con otra sesión iniciada en el dispositivo | **Resuelta (2026-12-21):** la petición de recuperación y el aviso de revisar el correo llevan a la principal (**RF-242**); un enlace válido cierra primero la sesión que hubiera (**RF-262**) |
| CA-V8-16 | **Pie de página (RF-237)** en las pantallas públicas nuevas | **Resuelta (2026-12-21):** lo llevan todas (**RF-237**) |
| CA-V8-17 | **Contraseña nueva igual a la anterior** al recuperarla | **Resuelta (2026-12-21):** se permite; solo tiene que cumplir **RN-001** (**RF-254**) |

**Resueltas:** CA-V8-14 a CA-V8-17, en la tabla de arriba, y CA-V8-01 a
CA-V8-08 y CA-V8-11 a CA-V8-13, en `decisiones-previas.md` de esta carpeta. Quedan para `research.md` el
seguimiento de clics de Brevo (CA-V8-09) y la vía de envío con el transporte
simulado (CA-V8-10). Ninguna cambia lo que se especifica aquí.
