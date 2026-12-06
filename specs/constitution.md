# Constitución del proyecto — App de Control de Gastos

**Versión:** 1.4.0
**Fecha de ratificación:** 2026-09-28
**Última modificación:** 2026-12-04

> **Cambios en 1.4.0** — Revisión al empezar la planificación de la V6. Se añade
> el principio X, sobre la conservación de los datos en las migraciones, antes de
> que haya personas usuarias reales (DP-127 de la V6). El principio III admite
> una única excepción, limitada a los ficheros Excel que exporta la aplicación
> (DP-123 de la V6). Ningún principio se elimina.

> **Cambios en 1.3.0** — Revisión al empezar la planificación de la V5. Se
> amplía el principio I a los procesos del sistema que no responden a ninguna
> petición, como el proceso programado que genera los movimientos recurrentes y
> limpia las sesiones caducadas (DP-109, DP-110 y DP-112 de la V5). No tienen
> sesión de la que tomar la persona, así que la toman del propio dato. Ningún
> principio se elimina ni se redefine.

> **Cambios en 1.2.0** — Revisión al empezar la planificación de la V4. Se
> amplía la verificación del principio VI con la anchura de 1024 px, donde la
> V4 pasa de la vista móvil a la de escritorio (DP-81 de la V4). Ningún
> principio se elimina ni se redefine.

> **Cambios en 1.1.0** — Revisión al cerrar la planificación de la V2. Ningún
> principio se elimina ni se redefine. Se amplían los principios I (datos de
> usuario que comparten tabla con datos comunes, y verificación de las rutas que
> modifican) y III (restas y balances negativos), se aclara el IX (registro de
> pendientes de versiones futuras) y se añade el ámbito a la gobernanza. El
> documento pasa de `specs/001-gastos-v1/` a `specs/`, porque rige para todas
> las versiones.

---

## Propósito de este documento

La constitución recoge las reglas que **ninguna funcionalidad puede romper**. Se
escribe una vez y se modifica de forma deliberada, nunca de pasada.

Toda fase posterior se contrasta contra ella. En concreto, `plan.md` incluye un
apartado obligatorio de *Verificación contra la constitución* en el que cada
principio se marca como cumplido o como excepción justificada.

Si una decisión de diseño entra en conflicto con un principio, hay dos salidas
válidas: cambiar la decisión, o enmendar la constitución de forma explícita
dejando constancia del motivo. Lo que no es válido es ignorar el principio en
silencio.

---

## Principio I — Aislamiento de datos por usuario

**Regla.** Toda consulta que devuelva o modifique datos de un usuario DEBE
filtrar por el identificador obtenido de la sesión autenticada en el servidor.
El identificador de usuario NUNCA se acepta desde la petición del cliente: ni en
el cuerpo, ni en la ruta, ni en la query string.

Esto incluye los datos de usuario que comparten tabla con datos comunes a todo
el mundo, como las categorías propias junto a las del sistema: también se
filtran por su dueña, y un dato ajeno se trata como inexistente en cualquier
papel en que aparezca.

Un proceso del sistema que no responde a ninguna petición, como un proceso
programado, puede recorrer datos de varias personas. Cada escritura toma la
dueña del propio dato de origen (por ejemplo, el movimiento que genera un
recurrente es de la dueña del recurrente) y nunca combina datos de dos personas
en una misma operación. Ninguna petición del cliente puede dispararlo ni
indicarle a quién afecta.

**Por qué.** Es la única barrera que impide que una persona vea los movimientos
o las categorías de otra. Si el identificador llega desde el cliente, basta con cambiar un número en
la URL para acceder a datos ajenos. No es una capa de seguridad: es *la* capa.

**Cómo se verifica.** Toda ruta que devuelva o modifique datos de usuario tiene
un test automatizado que comprueba que el usuario A no puede leer, modificar ni
usar en sus propias operaciones los recursos del usuario B. Todo proceso del
sistema tiene un test con dos personas que comprueba que lo que genera o
modifica para una no toca ni usa los datos de la otra.

---

## Principio II — Los secretos nunca entran en el repositorio

**Regla.** Claves de firma, cadenas de conexión, credenciales de servicios y
cualquier otro secreto se leen de variables de entorno. El repositorio contiene
un `.env.example` con los nombres de las variables y valores ficticios, nunca
valores reales.

**Por qué.** Un secreto en el historial de Git sigue ahí aunque se borre en un
commit posterior. Rotar una clave filtrada es caro; no filtrarla es gratis.

**Cómo se verifica.** `.env` está en `.gitignore` desde el primer commit. La
aplicación falla al arrancar si falta una variable obligatoria, en lugar de
arrancar con un valor por defecto inseguro.

---

## Principio III — Exactitud en los importes

**Regla.** Los importes monetarios se almacenan, transportan y calculan con
aritmética decimal exacta. Está PROHIBIDO representar un importe con coma
flotante en cualquier punto del sistema: base de datos, backend, contrato de API
o frontend.

**Única excepción: los ficheros Excel que exporta la aplicación.** Al escribir la
celda de un importe, este puede convertirse a número, para que la persona pueda
operar con él en su hoja. La conversión es el último paso: los importes, los
totales y los porcentajes llegan ya calculados con aritmética decimal exacta, y
el número convertido no se usa para ningún cálculo, respuesta de la API ni
pantalla.

**Por qué.** En coma flotante, sumar 0,1 y 0,2 no da 0,3. En una aplicación cuyo
producto principal son sumas y restas de dinero, ese error se acumula en cada
agregación y el usuario ve un total o un balance que no cuadra con sus
movimientos.

**Cómo se verifica.** Existe un test que suma y resta un conjunto de importes
con decimales conflictivos y comprueba que los totales y el balance, también
cuando es negativo, son exactos al céntimo. Otro test lee el fichero Excel
generado y comprueba que cada importe coincide al céntimo con el de la base de
datos.

---

## Principio IV — Los mensajes de error no filtran información

**Regla.** Los errores devueltos al cliente describen *qué* falló en términos
que el usuario pueda accionar, nunca *por qué* en términos internos. En concreto:
un intento de autenticación fallido NO revela si el fallo fue del identificador
o de la contraseña. Ningún error expone trazas, nombres de tabla, consultas ni
versiones de dependencias.

**Por qué.** Distinguir "ese email no existe" de "la contraseña es incorrecta"
permite averiguar qué direcciones están registradas. Las trazas técnicas dan a
un atacante el mapa del sistema.

**Cómo se verifica.** El detalle técnico se registra en el log del servidor con
un identificador de correlación; el cliente recibe ese identificador y un
mensaje genérico.

---

## Principio V — El contrato es la fuente de verdad compartida

**Regla.** Los tipos que cruzan la frontera entre frontend y backend se definen
UNA sola vez, en el paquete compartido, y ambos lados los importan. Está
prohibido redeclarar en el frontend una interfaz que ya existe en el backend.

**Por qué.** Cuando el mismo tipo está escrito dos veces, tarde o temprano
divergen, y la divergencia no se descubre al compilar sino en producción. Con
una única definición, un cambio incompatible rompe la compilación de inmediato.

**Cómo se verifica.** El proyecto no compila si un consumidor usa un campo que
ya no existe en el tipo compartido.

---

## Principio VI — Mobile-first, sin excepciones

**Regla.** Toda vista se diseña primero para la anchura de un móvil y después se
adapta a pantallas mayores. Toda acción disponible en la aplicación DEBE poder
ejecutarse con cursor y con dedo. Ningún gesto táctil puede ser la única vía de
acceso a una funcionalidad.

**Por qué.** El uso previsto es principalmente móvil, pero la aplicación también
debe funcionar en escritorio. Un gesto como la pulsación larga no existe con
ratón y no es descubrible: si es el único camino, la funcionalidad no existe
para parte de los usuarios.

**Cómo se verifica.** Revisión de cada vista a 360 px, a 1024 px y a 1280 px
antes de darla por terminada. La de 1024 px comprueba el borde en el que la
aplicación pasa de la vista móvil a la de escritorio.

---

## Principio VII — El esquema de datos evoluciona por migraciones versionadas

**Regla.** Ningún cambio en la base de datos se aplica a mano. Todo cambio de
esquema es una migración versionada, en el repositorio, aplicable de forma
reproducible sobre una base vacía.

**Por qué.** Sin esto, el esquema de desarrollo y el de producción divergen sin
que nadie se entere, y no hay forma de recrear el entorno desde cero.

**Cómo se verifica.** Partiendo de una base vacía, ejecutar las migraciones en
orden produce el esquema vigente.

---

## Principio VIII — La especificación precede al código

**Regla.** Ninguna funcionalidad se implementa sin un requisito verificable que
la respalde en `spec.md`. Si al implementar aparece una necesidad no
especificada, se actualiza primero la especificación y después se escribe el
código.

**Por qué.** Es el fundamento del método. Si el código se adelanta a la
especificación, la especificación pasa a ser documentación desactualizada y
pierde todo su valor.

**Cómo se verifica.** Cada tarea de `tasks.md` referencia el identificador del
requisito que satisface. Un requisito sin tareas es alcance sin implementar; una
tarea sin requisito es alcance no acordado.

---

## Principio IX — El alcance fuera de versión se registra, no se descarta

**Regla.** Toda funcionalidad debatida y excluida de la versión actual queda
anotada de forma explícita en el apartado *Fuera de alcance* de `spec.md`, o en
el registro de pendientes de versiones futuras de la carpeta de la versión
siguiente, con el motivo de la exclusión y la versión prevista.

**Por qué.** Una decisión de posponer que no se registra es indistinguible de un
olvido. Meses después nadie recuerda si algo falta porque se decidió o porque se
pasó por alto.

---

## Principio X — Las migraciones conservan los datos de las personas

**Regla.** Ninguna migración destruye, reasigna ni altera datos de las personas
usuarias sin una decisión expresa y documentada. Antes de migrar una base con
datos reales existe una copia desde la que se puede restaurar.

**Por qué.** Mientras no hubo personas usuarias reales, vaciar la base era una
salida válida. Con la aplicación publicada, una migración que borra o reasigna
movimientos destruye información que nadie puede volver a escribir.

**Cómo se verifica.** Toda migración que borra, reasigna o modifica filas de datos
de usuario cita la decisión que lo autoriza. El procedimiento de despliegue
incluye la copia previa y cómo restaurarla.

---

## Gobernanza

Esta constitución prevalece sobre cualquier otra práctica del proyecto.

**Ámbito.** Rige para todas las versiones. Por eso vive en `specs/`, fuera de
las carpetas de cada versión, y no se copia en ellas.

**Enmiendas.** Requieren modificar este documento, incrementar su versión y
anotar el motivo. El versionado es semántico:

- **MAYOR**: se elimina o se redefine un principio de forma incompatible.
- **MENOR**: se añade un principio nuevo o se amplía uno existente.
- **PARCHE**: aclaración de redacción sin cambio de significado.

**Revisión.** `plan.md` incluye la verificación contra la constitución antes de
generar tareas. Un plan que no supere esa verificación no avanza a la fase de
implementación.
