# Decisiones previas — App de Control de Gastos, V8

**Feature:** `008-gastos-v8`
**Estado:** aprobado por la responsable el 2026-12-21, con todas las
cuestiones cerradas (DP-165 a DP-173; las técnicas CA-V8-09 y CA-V8-10, en
`research.md`). Ampliación 8.1 (DP-174 a DP-178), decidida y aprobada el 2026-12-28, y
revisada el mismo día (DP-179)
**Fecha:** 2026-12-21
**Documentos de referencia:** `specs/constitution.md` 1.4.0,
`specs/002-gastos-V2/` a `specs/007-gastos-V7/` (`spec.md`, `research.md`,
`plan.md`, `decisiones-previas.md`), `specs/006-gastos-V6/contracts/openapi.yaml`,
`specs/005-gastos-V5/data-model.md`, `DESIGN.md` 3.5.0,
`specs/008-gastos-V8/pendientes-futuras-versiones.md`

> **Qué es este documento.** Recoge las decisiones de producto que tomó la
> responsable del proyecto antes de redactar la especificación de la V8. **No
> es vinculante por sí mismo.** Lo será cuando cada decisión pase a `spec.md`
> como requisito, a `DESIGN.md` como valor de diseño y, si tiene razonamiento
> técnico, a `research.md` como decisión. Hasta entonces no se implementa nada a
> partir de aquí (Principio VIII).
>
> Las decisiones continúan la numeración de la V7 (DP-153 en adelante). Las
> cuestiones que quedan abiertas están en el apartado 4 (`CA-V8-01` en
> adelante).

---

## 1. Alcance de la V8

La V8 prepara la aplicación para **abrirla a personas usuarias**. Hasta ahora
la cuenta solo se protegía con la contraseña, y quien la olvidaba la perdía.
Además, el correo de una cuenta nueva no se comprobaba (RN-006). La V8 añade la
verificación del correo y la recuperación de la contraseña. Suma también datos
de demostración, un ajuste visual y los registros IPv6 que quedaron pendientes
en la V7.

Alcance cerrado por la responsable el **2026-12-21**.

### 1.1 Cuentas y correo

| Ref. | Punto | Origen | Decisión |
|---|---|---|---|
| I-1 | Proveedor de correo transaccional | Inventario §1 («Recuperación de contraseña», proveedor sin elegir) | DP-155, DP-168, DP-171 |
| I-2 | Verificación del correo antes de entrar, en todas las cuentas | Nuevo (2026-12-14), consecuencia de I-3 | DP-156, DP-157, DP-158, DP-165, DP-167, DP-170 |
| I-3 | Recuperación de contraseña por correo | Inventario §1 | DP-159, DP-166, DP-169 |

### 1.2 Datos de demostración

| Ref. | Punto | Origen | Decisión |
|---|---|---|---|
| I-4 | Cuatro usuarios de demostración con movimientos realistas | Nuevo (2026-12-19) | DP-161, DP-172 |

### 1.3 Diseño

| Ref. | Punto | Origen | Decisión |
|---|---|---|---|
| I-5 | Foco de los campos en una sola línea | Nuevo (2026-12-19) | DP-162 |
| I-7 | Pantallas nuevas de verificación y recuperación, y los correos | Consecuencia de I-2 e I-3 | DP-173 |

### 1.4 Infraestructura

| Ref. | Punto | Origen | Decisión |
|---|---|---|---|
| I-6 | Acceso por IPv6 (registros `AAAA` de `puntoclaro.es` y `www`) | Inventario §2 | DP-163 |

### 1.5 Después de la V8

| Punto | Versión |
|---|---|
| Angular 22 y `ngx-echarts` 22 | **Antes de junio de 2027**, cuando Angular 21 deja de recibir parches de seguridad (DP-119) |
| Modificación del correo electrónico | Sin versión: se valorará si hace falta (DP-160) |
| Baja lógica de la cuenta, copias periódicas automáticas de producción, avisos de indisponibilidad, pulsación larga, presupuestos, adjuntos, varias monedas y funcionamiento sin conexión | Sin versión: «se aplicará más adelante» (DP-164) |

El resto del inventario sigue fuera de alcance, sin versión prevista.

---

## 2. Decisiones

### 2.1 Generales

- **DP-153 · La V8 abre la aplicación a personas usuarias** (2026-12-17).
  `puntoclaro.es` no se anuncia a nadie hasta que esté publicada la versión que
  cierre la V8. Las dos cuentas que hay hoy en producción son de prueba y se
  borran antes de publicarla (DP-165).
- **DP-154 · Numeración.** Continúa la de la V7: decisiones desde DP-153,
  requisitos desde RF-248, reglas desde RN-033, criterios desde CE-026,
  historias desde HU-11, decisiones técnicas desde D-73, tareas desde T382 y
  fases desde la 48. Las etiquetas de producción siguen su propia numeración,
  desde la `v1.1.0` (la siguiente versión con funcionalidad nueva sería la
  `v1.2.0`; se fija en el plan).
- **La V8 sí cambia el contrato y el esquema**, al contrario que la V6 y la V7.
  Habrá un `contracts/openapi.yaml` y un `data-model.md` nuevos en esta carpeta.
  Habrá también migraciones contra una base con datos reales, con la copia
  previa del Principio X (D-61 de la V7).

### 2.2 Proveedor de correo

- **DP-155 · Brevo** (2026-12-19). Los correos de verificación y de
  recuperación se envían con Brevo.
  - **Comprobado en su web oficial el 2026-12-21**, como pedía la responsable:
    - **Plan gratuito: 300 correos al día**, campañas y transaccionales juntos.
      El envío transaccional por API o por SMTP está incluido en todos los
      planes. Fuente: `https://www.brevo.com/pricing/see-all-features/`.
    - **Marca «Sent with Brevo»:** según la misma página, el pie se mantiene en
      los planes que no incluyen quitar la marca, y el gratuito no lo incluye.
      **No se pudo confirmar si se añade también a los transaccionales
      enviados por API** con HTML propio. Si aparece, se acepta (DP-171).
    - **Alojamiento de los datos: en la Unión Europea.** OVH en Francia y
      Alemania como proveedor principal, y Google Cloud en Bélgica. Fuente:
      `https://help.brevo.com/hc/en-us/articles/360001005510`. Brevo publica un
      acuerdo de tratamiento de datos (DPA). No se leyó su contenido.
    - **Seguimiento de aperturas y clics:** se puede **anonimizar** para los
      transaccionales desde la configuración de la cuenta. Así no queda ligado a
      cada destinatario. Fuente:
      `https://help.brevo.com/hc/en-us/articles/11643306229906`. **No se encontró
      cómo desactivar del todo el seguimiento de clics.** En la API,
      `removeTrackingPixel` solo vale en el plan Enterprise y no cambia el de
      clics. Fuente: `https://developers.brevo.com/reference/send-transac-email`.
      Importa porque los enlaces de verificación y de recuperación llevan un
      secreto, y Brevo podría reescribirlos para pasar por su redirección
      (CA-V8-09).
    - **Dominio remitente:** Brevo exige un remitente verificado y guía la
      autenticación del dominio (código de Brevo, DKIM y DMARC) desde su página
      de dominios. Gmail, Yahoo y Microsoft piden además que el dominio del
      remitente coincida con el autenticado. Los registros se crean en
      DonDominio: es una tarea **[R]**.
    - **Cómo se envía:** API REST (`POST https://api.brevo.com/v3/smtp/email`,
      con cabecera `api-key`) o servidor SMTP con una clave SMTP. Hay SDK
      oficial para Node.js (`@getbrevo/brevo`). Elegir la vía, y si hace falta
      una dependencia nueva, corresponde a `research.md` (CA-V8-10).
  - **Una cuenta de Brevo de la responsable.** Ella la crea, autentica el
    dominio y guarda la clave. La clave de API va solo en
    `/opt/puntoclaro/.env.produccion` (Principio II, D-63). El repositorio solo
    lleva su nombre en los ejemplos.
  - **Desarrollo y pruebas no envían correos reales** (CA-V8-10).
- **DP-171 · Remitente y forma de los correos** (2026-12-21, CA-V8-07).
  - **Remitente: «Punto Claro» `<no-responder@puntoclaro.es>`.** El dominio no
    tiene buzón, así que una respuesta no llega a nadie, y el correo lo dice.
  - **HTML sencillo, sin imágenes,** con los colores y la tipografía de
    `DESIGN.md` y «Punto Claro» escrito como texto, para que se vea bien aunque
    el programa de correo bloquee las imágenes.
  - **Un botón con el enlace y, debajo, el mismo enlace en texto**, por si el
    botón no funciona. También el plazo en que caduca (DP-166).
  - **Siempre con una versión en texto plano.**
  - **Si el plan gratuito añade el pie «Sent with Brevo», se acepta**
    (2026-12-21, CA-V8-08). Se sigue en el plan gratuito. Quitarlo costaría un
    plan de pago: el complemento de 8,10 €/mes sobre Starter, o Standard, desde
    13,50 €/mes con pago anual (precios en euros de su web, 2026-12-21). Se puede
    quitar más adelante sin tocar el código.
  - **En castellano.** Los textos exactos van a `DESIGN.md` §11, como el resto
    de la interfaz. Los correos dicen además qué hacer si no los ha pedido la
    persona: ignorarlos.

### 2.3 Verificación del correo

- **DP-156 · Las cuentas verifican el correo antes de entrar**
  (2026-12-17).
  - **Cambia RF-016.** Hoy, tras un alta correcta, la persona queda
    autenticada. En la V8, el alta envía un correo con un enlace, y la persona
    no entra hasta abrirlo.
  - **Matiza RN-006:** el correo sigue siendo el identificador y sigue sin
    poder modificarse, pero ahora se comprueba que es de quien se registra.
  - **Motivo:** sin verificar, la recuperación de contraseña podría mandar el
    enlace a quien no es dueño de la dirección.
- **DP-157 · Las cuentas sin verificar se borran a los 7 días** (2026-12-17).
  - Las borra el **proceso programado que ya existe** (D-45, `@nestjs/schedule`
    dentro de la API), como la limpieza de sesiones.
  - Cada borrado se refiere a una sola cuenta y no toca datos de otra persona
    (Principio I, 1.3.0). Una cuenta sin verificar no ha podido entrar, así que
    no tiene movimientos, categorías propias ni recurrentes.
  - El plazo se cuenta desde el alta, con «hoy» calculado como hasta ahora
    (D-47).
- **DP-167 · Entrar o darse de alta con la cuenta sin verificar** (2026-12-21,
  CA-V8-03).
  - **Con la contraseña correcta, no entra:** se le dice que falta verificar el
    correo y se le ofrece reenviar el enlace. El reenvío sigue DP-166 (anula el
    anterior) y los límites de CA-V8-04.
  - **Con la contraseña incorrecta, ve el error de siempre** (RF-021). El aviso
    solo aparece tras acertar la contraseña, así que no revela a nadie más si la
    cuenta existe ni si está verificada (Principio IV).
  - Un intento con la contraseña correcta en una cuenta sin verificar no cuenta
    como fallido para RN-002.
  - **Un alta con un correo ya registrado, verificado o no, se rechaza como
    ahora** (RF-012). Desde el inicio de sesión, la persona puede reenviar el
    enlace.
- **DP-158 · CE-001 mantiene sus 2 minutos** (2026-12-17), **contados desde que
  la persona activa la verificación**. El tiempo de ir al correo y abrirlo no
  cuenta.
- **DP-165 · Las cuentas que ya existen en producción se borran antes de
  publicar la V8** (2026-12-21, CA-V8-01).
  - Hoy hay **dos cuentas en producción, y las dos son de prueba**, según la
    responsable. **Esto corrige lo que dice DP-141 de la V7**, que la cuenta de
    la responsable era real y se quedaba en producción.
  - **La responsable las da de baja con la baja de cuenta de la aplicación**
    (RF-120 a RF-125 de la V2), antes de aplicar la primera migración de la
    V8 a producción. Es una tarea **[R]**, y la constancia dice cuántas cuentas
    quedan, sin correos ni nombres.
  - **Ninguna migración borra ni marca cuentas.** La migración añade la
    verificación y no trata de forma especial las cuentas anteriores. Así no
    destruye datos de personas (Principio X). La copia previa a la migración se
    hace igual (D-61 de la V7).
  - **A partir de la V8, todas las cuentas verifican el correo**, también la que
    la responsable cree después para su uso real.

### 2.4 Recuperación de contraseña

- **DP-159 · Recuperación de contraseña por correo** (2026-12-14).
  - Desde el inicio de sesión, la persona pide un enlace con su correo y, al
    abrirlo, escribe una contraseña nueva, que cumple RN-001.
  - **La respuesta a la petición es la misma exista o no la cuenta**
    (Principio IV), igual que el error de credenciales (RF-021).
  - Solo se envía a cuentas con el correo verificado (DP-156).
  - Cuántas veces se puede pedir y qué pasa con las sesiones abiertas quedan en
    el apartado 4. Cuánto dura el enlace, en DP-166.
- **DP-160 · La modificación del correo no entra** (2026-12-14). Se valorará en
  una versión posterior si hace falta. RF-102 y RN-006 siguen como están.
- **DP-166 · Duración y uso de los enlaces** (2026-12-21, CA-V8-02).
  - **El enlace de verificación vale 24 horas, y el de recuperación, 1 hora.**
  - **Los dos son de un solo uso:** una vez usado, el enlace deja de valer.
  - **Pedir un enlace nuevo anula el anterior** del mismo tipo y de la misma
    cuenta.
  - Un enlace caducado, ya usado o anulado no sirve, y la persona puede pedir
    otro. Cuánto se puede pedir lo dice CA-V8-04, y qué se le muestra, `DESIGN.md`.
  - El plazo de 24 horas cabe dentro de los 7 días tras los que se borra una
    cuenta sin verificar (DP-157): quien deja caducar el enlace puede pedir otro
    mientras la cuenta exista.
- **DP-168 · Límites de envío** (2026-12-21, CA-V8-04). Brevo gratuito da 300
  correos al día (DP-155), así que nadie debe poder gastarlos.
  - **Por cuenta:** como mucho un correo por minuto y 5 por hora, sumando la
    verificación, sus reenvíos y la recuperación.
  - **Por origen de red:** como mucho 10 peticiones de envío por hora, como
    RN-002 hace con los intentos de autenticación.
  - **Al superar el límite de la recuperación, la respuesta es la misma de
    siempre** (DP-159), para no revelar si la cuenta existe (Principio IV).
  - **Al superar el límite del reenvío de la verificación, se pide esperar un
    poco.** No revela nada: solo llega quien ya acertó la contraseña (DP-167).
  - Las cifras pueden ajustarse en `research.md` con su razonamiento. Dónde se
    guarda la cuenta de los envíos también se decide allí: el límite de RN-002
    vive hoy en memoria, en una sola réplica (D-67).
- **DP-169 · Después de recuperar la contraseña** (2026-12-21, CA-V8-05).
  - **Se cierran todas las sesiones abiertas de la cuenta**, como al cambiar la
    contraseña (RF-027, RF-114). Si alguien había entrado en la cuenta, queda
    fuera.
  - **La persona vuelve al inicio de sesión**, con un aviso de que ya puede
    entrar con la contraseña nueva. No se inicia sesión sola.
- **DP-170 · Abrir el enlace de verificación inicia sesión** (2026-12-21,
  CA-V8-06).
  - Al abrir el enlace, el correo queda verificado y **la persona entra en la
    pantalla principal**, como hoy al terminar el alta. Se mantiene la idea de
    RF-016: tras verificar, no hace falta otro paso.
  - Entra en el dispositivo donde abre el correo, que puede no ser el del alta.
    Se acepta: el enlace solo llega a quien tiene acceso a ese correo.
  - Es lo que permite cumplir CE-001 con sus 2 minutos contados desde la
    verificación (DP-158).
  - Un enlace ya usado no inicia sesión (DP-166).

### 2.5 Datos de demostración

- **DP-161 · Cuatro usuarios de demostración** (2026-12-19).
  - **Para qué:** pruebas y presentaciones a otras personas y al profesor del
    máster.
  - **Movimientos amplios, variados y realistas, desde enero de 2026 hasta el
    día en que se cargan.** Así aparecen todos los meses de 2026 y, en 2027, el
    mes y el año en curso no salen vacíos.
  - **La responsable facilita los datos de alta** (nombre, correo, moneda…).
  - **Nacen con el correo verificado** (DP-156), para que no las borre el
    proceso de DP-157.
  - **Las contraseñas no van al repositorio ni se escriben en la
    conversación** (Principio II).
- **DP-172 · Cómo se cargan los usuarios de demostración** (2026-12-21,
  CA-V8-11).
  - **Un script repetible, que no es una migración y solo toca esas cuatro
    cuentas.** Al ejecutarlo otra vez, borra esas cuatro cuentas y las vuelve a
    crear con movimientos hasta el día de la carga. **Esta es la decisión
    expresa que exige el Principio X** para borrar y recrear sus datos: son
    ficticios y no son de ninguna persona usuaria. El script no toca ninguna
    otra cuenta, y una prueba con otra persona en la base lo comprueba
    (Principio I).
  - **Se cargan en local y en producción.** En producción lo lanza la
    responsable en el servidor ([R]).
  - **Perfiles:** estudiante, asalariada que vive sola, familia y autónomo.
    **Uno de ellos, en otra moneda.**
  - **Con categorías propias** en cada perfil y movimientos clasificados en
    ellas. **Sin recurrentes.**
  - **Correos ficticios del dominio reservado `example.com`**, que no es de
    nadie. Los facilita la responsable. Por eso el script crea las cuentas **con
    el correo ya verificado**.
  - **La aplicación no envía nunca correos a las cuentas de demostración**
    (2026-12-21). Si alguien pide recuperar su contraseña, la respuesta es la de
    siempre (DP-159), pero no se manda nada. Así no se gasta el cupo de Brevo ni
    rebota un correo. Cómo reconoce la aplicación una cuenta de demostración
    (una marca en el esquema o el dominio del correo) se decide en
    `research.md` y en `data-model.md`.
  - **Contraseñas:** las elige la responsable y **no se escriben en la
    conversación ni en el repositorio** (Principio II). Las pone ella en un
    fichero local que Git ignora (en producción, en el servidor), y el script las
    lee de ahí. El repositorio solo lleva un ejemplo con valores ficticios. Cómo
    se llama el fichero y qué forma tiene, lo dice el plan.

### 2.6 Diseño

- **DP-162 · Foco de los campos en una sola línea** (2026-12-19).
  - Hoy, al enfocar un campo se ve un borde de 2 px y, separado otros 2 px, el
    contorno general de `:focus-visible`: una doble línea que no gusta a la
    responsable. Pasa a **una sola línea más gruesa, como la de los
    selectores**.
  - **Botones, chips y enlaces conservan su contorno de teclado.**
  - Se cambia antes `DESIGN.md` (§8.12, que recoge AJ-09, y §10.2) y después el
    código. Hay que seguir cumpliendo el contraste del foco de §10.
- **DP-173 · Las pantallas nuevas y el correo se diseñan con maqueta**
  (2026-12-21, CA-V8-12), como en la V7.
  - Una maqueta HTML en `specs/008-gastos-V8/maquetas/`, a 360 y a 1280 px:
    «revisa tu correo», pedir la recuperación, contraseña nueva, enlace
    caducado o ya usado, el aviso de cuenta sin verificar con su reenvío, el
    enlace «¿Has olvidado tu contraseña?» en el inicio de sesión y los dos
    correos.
  - La responsable la revisa con cambios concretos, y después pasa a
    `DESIGN.md`. **La maqueta es referencia y no es vinculante:** manda
    `DESIGN.md`, y su código no se copia.
  - **No lleva nada que no se haya pedido**, como pasó con los movimientos de
    ejemplo en la maqueta de la V7.

### 2.7 Infraestructura

- **DP-163 · Registros `AAAA` de IPv6** (2026-12-21).
  - El servidor ya está preparado (T354 de la V7). Falta comprobarlo desde una
    red con salida IPv6, crear en DonDominio los `AAAA` de `puntoclaro.es` y de
    `www`, y volver a comprobar la web con candado por IPv6.
  - **Lo ejecuta la responsable** ([R]). El agente prepara las órdenes y
    comprueba desde fuera lo que pueda.
  - Si algo falla, no se crean los registros.
  - **No bloquea el cierre de la V8** (2026-12-21, CA-V8-13). Si al terminar
    no hay una red con IPv6 para probarlo, la V8 se cierra sin los `AAAA` y el
    punto vuelve al inventario con la misma nota que hoy.

### 2.8 Lo que queda fuera

- **DP-164 · Fuera de la V8** (2026-12-21). Baja lógica de la cuenta, copias
  periódicas automáticas de producción, Angular 22, avisos de indisponibilidad,
  pulsación larga, presupuestos, adjuntos, varias monedas y funcionamiento sin
  conexión. Siguen en el inventario.

### 2.9 Decisiones de la 8.1 (2026-12-28)

Tomadas por la responsable después de cerrar la V8 (`v1.2.0`), sobre una
petición recibida: mostrar en la portada, a quien no conoce la aplicación, qué
ofrece.

- **DP-174 · Organización.** El vídeo de demostración se especifica como
  **ampliación 8.1 de la V8**, con el mismo flujo, como la 7.1.0 en la V7. Es
  una funcionalidad nueva, así que se publica como **`v1.3.0`**, primero como
  `v1.3.0-rc.1`. La `v1.2.1` con los menores M-14 a M-21 no se publica aparte:
  esas correcciones (entre ellas el botón del correo, M-18, y el aviso de 44 px,
  M-21) salen con la `v1.3.0`. La **fase 54** construye la demo; la **55** la
  publica y la comprueba.
- **DP-175 · Botón y ventana.** *Sustituida por DP-179.* La ilustración de la portada se queda como está.
  Un botón «Ver la demo» abre el vídeo en una ventana, que se cierra como las
  demás (cerrar, Escape, Atrás). **Sin carrusel**: casi nadie pasa a la segunda
  diapositiva, y un movimiento que empieza solo necesita poder pararse. El vídeo
  **no se reproduce en la portada** ni se descarga hasta abrir la ventana.
- **DP-176 · Guion.** *Revisada por DP-179: cuatro clips cortos, sin rótulos ni cierre.* Unos **30 segundos** en la vista móvil, con una cuenta de
  demostración (DP-172): la lista con el resumen del mes, apuntar un gasto,
  buscar o filtrar, «Análisis» con su gráfico y el tablón de un grupo, «Mis
  recurrentes», y un cierre con el logotipo. Cada escena lleva un rótulo corto.
- **DP-177 · Producción.** *Sigue, sin rótulos ni música (DP-179).* El vídeo lo graba el agente con **Playwright**, a
  partir de un guion versionado en el repositorio, para poder grabarlo de nuevo
  cuando cambie la interfaz. Después lleva una **edición rápida**: recortar los
  tiempos muertos, los rótulos, la música y el cierre.
- **DP-178 · Música de fondo.** *Sustituida por DP-179: sin música.* El vídeo lleva **música de fondo, sin voz**: en
  silencio quedaría raro. Tiene que ser de una licencia que permita usarla en
  el vídeo sin pagar y sin obligación de atribuir. **La elige y la descarga la
  responsable** ([R]), porque el agente no descarga ficheros sin autorización
  expresa.
- **DP-179 · Vista «Descubre Punto Claro»** (2026-12-28, revisión el mismo
  día). Tras ver el vídeo grabado en la sesión 15, a la responsable le resulta
  anticuado: una ventana con 30 segundos de grabación, rótulos de capítulo y
  música. Decide:
  - **La portada se queda como está.** El botón «Ver la demo» se sustituye por
    un **enlace de texto, «Descubre Punto Claro»**, en el mismo sitio.
  - El enlace lleva a una **vista propia**, con **cuatro pestañas** («Apunta»,
    «Encuentra», «Analiza» y «Automatiza»). Cada una tiene un título, un texto
    breve y un **clip de 8 a 12 segundos** en bucle dentro de la imagen de un
    teléfono. Las pestañas avanzan solas hasta que la persona elige una o pausa.
  - Desde la vista se puede **crear cuenta** o **volver al inicio**.
  - Los clips se graban de nuevo, más largos para este formato, **sin música**,
    **sin rótulos** y con el punto de pulsación.
  - Sustituye a DP-175 y DP-178, y revisa DP-176. La ventana, el vídeo de
    30 segundos y la música se descartan; no llegaron a publicarse.

---

## 3. Requisitos y documentos afectados

| Elemento | Qué cambia | Decisión |
|---|---|---|
| `constitution.md` | Revisión sin cambios previstos. El Principio I (1.3.0) ya cubre el borrado programado y el X, la migración | DP-157, DP-165 |
| `spec.md` de la V8 | Cambian RF-016 y CE-001 y se matiza RN-006. Requisitos nuevos de verificación, recuperación y datos de demostración. Casos límite (enlace caducado o ya usado, alta repetida sin verificar, petición de recuperación con un correo inexistente) | DP-156 a DP-159, DP-161 |
| `DESIGN.md` | Foco de los campos (§8.12, §10.2). Pantallas nuevas: «revisa tu correo», recuperar contraseña y contraseña nueva. Enlace «¿Has olvidado tu contraseña?» en el inicio de sesión. Textos en §11, incluidos los de los correos | DP-156, DP-159, DP-162, CA-V8-12 |
| `contracts/openapi.yaml` | Nuevo en esta carpeta: verificación, reenvío, petición y uso de la recuperación. El alta ya no inicia sesión | DP-156, DP-159 |
| `data-model.md` | Nuevo en esta carpeta: marca de correo verificado en `f_usuario` y los enlaces de un solo uso, guardados como resumen y no en claro | DP-156, DP-159 |
| Migraciones | Una o varias, con copia previa (Principio X, D-61). Antes de migrar producción, la responsable da de baja las dos cuentas de prueba | DP-156, DP-165 |
| `research.md` de la V8 | Vía de envío y dependencia, enlaces seguros, transporte simulado, límites de envío y seguimiento de Brevo | DP-155, CA-V8-04, CA-V8-09, CA-V8-10 |
| `.env.example`, `.env.produccion.example` | Variables nuevas del correo, con valores ficticios | DP-155 |
| `README.md` | Apartado 8: la variable de Brevo en producción, la autenticación del dominio y los `AAAA` | DP-155, DP-163 |
| `AGENTS.md`, `REVIEW.md` | Versión activa, migraciones permitidas con copia y líneas rojas del correo | DP-153 a DP-159 |
| `pendientes-futuras-versiones.md` | Nota de alcance de la V8. Al cerrar, salen la recuperación de contraseña y el acceso por IPv6 | DP-153 |

---

## 4. Cuestiones abiertas

Pendientes de decidir con la responsable. Las técnicas quedan para
`research.md`, con el código delante.

| Ref. | Cuestión | Estado |
|---|---|---|
| CA-V8-01 | **Cuentas que ya existen en producción.** Si la migración las deja sin verificar, el proceso de DP-157 las borra a los 7 días con todos sus datos, incluida la cuenta real de la responsable (DP-141). Eso va contra el Principio X si no hay una decisión expresa. Opciones: (a) la migración marca como verificadas las cuentas que ya existen; (b) se borran a propósito, con una decisión que lo diga, después de que la responsable exporte lo que quiera conservar; (c) se dejan sin verificar y se les pide verificar al entrar, sin borrarlas | **Resuelta (2026-12-21):** las dos cuentas son de prueba; la responsable las da de baja antes de publicar la V8 y, desde entonces, todas verifican (DP-165) |
| CA-V8-02 | Cuánto dura cada enlace. Propuesta: el de verificación, 24 horas, y el de recuperación, 1 hora. Los dos de un solo uso, y pedir uno nuevo anula el anterior | **Resuelta (2026-12-21):** aprobada la propuesta (DP-166) |
| CA-V8-03 | **Quien intenta entrar sin haber verificado.** Con la contraseña correcta, ¿se le dice que falta verificar y se le ofrece reenviar el correo? (No revela nada a quien no conoce la contraseña.) ¿Y si vuelve a darse de alta con el mismo correo antes de verificar: se rechaza (RF-012) o se reenvía el correo? | **Resuelta (2026-12-21):** aviso y reenvío con la contraseña correcta; el alta repetida se rechaza como ahora (DP-167) |
| CA-V8-04 | **Límites de envío.** El plan gratuito da 300 correos al día. Propuesta: un tope por cuenta (por ejemplo, un reenvío por minuto y unos pocos por hora) y por origen de red, como RN-002. Las cifras exactas van a `research.md` | **Resuelta (2026-12-21):** aprobada la propuesta (DP-168) |
| CA-V8-05 | Tras recuperar la contraseña, ¿se cierran todas las sesiones abiertas, como al cambiarla (RF-027, RF-114)? ¿Entra directamente o vuelve al inicio de sesión? Propuesta: se cierran todas y vuelve al inicio de sesión | **Resuelta (2026-12-21):** se cierran todas las sesiones y vuelve al inicio de sesión (DP-169) |
| CA-V8-06 | Abrir el enlace de verificación, ¿inicia sesión directamente? Influye en CE-001: si no la inicia, la persona tiene que volver a escribir su correo y su contraseña dentro de los 2 minutos | **Resuelta (2026-12-21):** sí, abrir el enlace inicia sesión (DP-170) |
| CA-V8-07 | Remitente y forma de los correos: dirección (por ejemplo, `no-responder@puntoclaro.es`), nombre visible («Punto Claro»), si llevan el logotipo o solo texto, y versión en texto plano | **Resuelta (2026-12-21):** «Punto Claro» `<no-responder@puntoclaro.es>`, HTML sencillo sin imágenes y versión en texto plano (DP-171) |
| CA-V8-08 | **Marca «Sent with Brevo»** en el plan gratuito: ¿se acepta si aparece en los correos transaccionales? Se comprobará con un envío de prueba | **Resuelta (2026-12-21):** se acepta si aparece; se sigue en el plan gratuito (DP-171) |
| CA-V8-09 | **Seguimiento de clics de Brevo** en los enlaces con secreto: anonimizarlo y comprobar con un envío de prueba si Brevo reescribe el enlace. Si lo hace, buscar en `research.md` cómo evitar que el secreto pase por su redirección | **Resuelta (2026-12-21):** `research.md` D-76 |
| CA-V8-10 | Vía de envío (API REST con `fetch`, SDK `@getbrevo/brevo` o SMTP) y si hace falta una dependencia nueva, que se propondría expresamente. En desarrollo y en las pruebas, un transporte simulado que no envíe nada | **Resuelta (2026-12-21):** `research.md` D-73 y D-74 |
| CA-V8-11 | **Usuarios de demostración:** confirmar las propuestas de DP-161 (script repetible, los cuatro perfiles, otra moneda, categorías propias, recurrentes y contraseñas en un fichero local ignorado). Además: si se cargan también en producción (las contraseñas, entonces, solo en el servidor) y si volver a ejecutar el script borra y recrea esas cuatro cuentas, lo que exige una decisión expresa por el Principio X, aunque sean datos ficticios | **Resuelta (2026-12-21):** script repetible, local y producción, cuatro perfiles (uno en otra moneda), categorías propias sin recurrentes, correos ficticios ya verificados y contraseñas en un fichero ignorado (DP-172) |
| CA-V8-12 | Pantallas nuevas («revisa tu correo», pedir la recuperación, contraseña nueva, enlace caducado): ¿se diseñan con maqueta, como en la V7, o directamente en `DESIGN.md` con los componentes que ya existen? | **Resuelta (2026-12-21):** con maqueta, como en la V7 (DP-173) |
| CA-V8-13 | **IPv6 y el cierre de la V8.** Si al terminar no hay una red con IPv6 para probarlo, ¿la V8 se cierra sin los `AAAA` y el punto vuelve al inventario? | **Resuelta (2026-12-21):** no bloquea el cierre; si no se puede probar, vuelve al inventario (DP-163) |

---

## 5. Siguiente paso

Cerrar las cuestiones del apartado 4 y volcar las decisiones en este orden:

```
constitution.md (revisar)  →  spec.md  →  DESIGN.md  →  research.md
  →  data-model.md y openapi.yaml  →  plan.md  →  tasks.md  →  AGENTS.md y REVIEW.md
```

Después, los anexos PROMPTS y la preparación del flujo
(`flujo-desarrollo/README.md` §12.1).
