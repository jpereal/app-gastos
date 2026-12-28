# Prompts de trabajo V8 · Revisor

> **Anexo de apoyo al desarrollo · no vinculante.** Es una guía visual para
> que la persona responsable vea qué revisiones habrá durante el desarrollo de
> la V8 y qué mira cada una. No da instrucciones a ningún agente y no prevalece
> sobre nada: lo que hace el revisor lo deciden `REVIEW.md` y las skills de
> `.claude/skills/`, y cómo funciona el flujo lo explica
> `flujo-desarrollo/README.md`. Si este fichero no coincide con ellos, mandan
> ellos. **Se puede borrar sin problema al cerrar la V8.**

Ayuda de trabajo para la persona que lleva el proyecto. **No son instrucciones
para ningún agente**: son los mensajes con los que abrir cada sesión del agente
que revisa.

> **El ciclo normal es automático.** El constructor lanza al revisor con
> `node flujo-desarrollo/revisar.mjs` y este usa las skills `/revisar-fase`,
> `/revisar-control` y `/verificar-arreglos` de `.claude/skills/`. Los prompts
> de este documento quedan como alternativa manual.

| | Herramienta | Lee | Escribe código |
|---|---|---|---|
| Constructor | Antigravity | `AGENTS.md` | Sí · ver `PROMPTS-V8-constructor.md` |
| **Revisor** | Claude Code | `REVIEW.md` | **No** |

**Qué cambia respecto a la V7:**

- `REVIEW.md` se adapta a la V8: rutas de `specs/008-gastos-V8/`, listas de las
  fases 48 a 53 y tres puntos de control (T397, T408 y T411).
- **Lo más grave que puede encontrar el revisor** es que la recuperación revele
  quién está registrado (por el texto, el estado o **el tiempo**), que un
  enlace se pueda usar dos veces o se gaste al abrirlo, que su secreto quede en
  claro o en un registro, o que la carga de demostración toque otra cuenta.
- **Vuelven las migraciones**: dos, la 24 y la 25, que no deben tocar filas.
  Cualquier otra es bloqueante.
- **Las tareas [R] no se revisan en sí** (T409, T412 a T418, T422 y T425): se
  hacen en el servidor, en Brevo, en DonDominio, en Neon, en tus teléfonos o
  con el fichero de contraseñas. En los cierres de las fases 51 a 53 sí revisa
  sus constancias.
- **El revisor no abre el fichero de las cuentas de demostración** y no entra
  en `https://puntoclaro.es` salvo que tú lo autorices; nunca crea una cuenta ni
  pide una recuperación allí.
- Para ver las pantallas de un enlace usa el que el transporte simulado deja en
  el registro de la API en desarrollo.
- Sigue la auditoría de web-design-guidelines (fase 50 y T420) y las capturas
  con **playwright-cli** a 360, 1024 y 1280 px.

**Dónde quedan los informes.** En
`C:\Proyects\Proyectos personales\app-gastos\specs\008-gastos-V8\revisiones-v8\`,
una carpeta que git ignora salvo el registro de menores. En el ciclo automático
los escribe el script; si usas estos prompts a mano, el revisor guarda ahí el
informe, y es la única escritura que se le permite.

---

## Cuándo se revisa

| Revisión | Cuándo | Rango o tarea |
|---|---|---|
| **Cierre de fase 48** | Al terminar la sesión 2 | `T382-T389` |
| Punto de control T397 | Al cerrar T397, en la sesión 4 | T397 |
| **Cierre de fase 49** | Justo después, en la sesión 4 | `T390-T397` |
| **Cierre de fase 50** | Al terminar la sesión 6 · con auditoría | `T398-T406` |
| Punto de control T408 | Al cerrar T408, en la sesión 7 | T408 |
| **Cierre de fase 51** | Al terminar la sesión 7 | `T407-T409` |
| **Verificación de menores** | En la sesión 8 | `menores-V8.md` |
| Punto de control T411 | Al cerrar T411, en la sesión 9 | T411 |
| **Cierre de fase 52** | Al terminar la sesión 10 · sobre todo constancias | `T410-T416` |
| **Cierre de fase 53** | Al terminar la sesión 12 · con auditoría (T420) | `T417-T425` |
| **Verificación de menores** | En la sesión 13 | `menores-V8.md` |

En la fase 49 el punto de control es la última tarea: el cierre de fase va
justo después y cubre lo que el punto de control no miró.

---

## Cierre de fase

Para el primer mensaje de la V8:

```
Buenas. Vas a ser el revisor del desarrollo de la versión 8 de una aplicación
de control de gastos que ya está publicada en https://puntoclaro.es. La V8 la
prepara para abrirla a personas usuarias: verificación del correo,
recuperación de la contraseña por correo con Brevo, cuentas de demostración,
foco de los campos en una línea e IPv6. Cambia el contrato y el esquema: dos
migraciones que solo añaden.

Lee REVIEW.md entero. Eres el revisor: solo lectura, no escribes ni un fichero
del proyecto. No abres el fichero de las cuentas de demostración. No entras en
https://puntoclaro.es salvo que te lo pida, y nunca creas una cuenta ni pides
una recuperación allí.

Ojo: spec.md, research.md y plan.md de specs/008-gastos-V8/ solo recogen lo
que cambia respecto a la V7 y anteriores. El contrato y el data-model.md
vigentes son los de la V8, completos.

Vamos a revisar los commits por rangos de tareas. Usa git log y git diff para
ver qué hizo cada commit. En cada revisión verificarás:

1. Las comprobaciones de constitución de REVIEW.md, todas, con la 1.4.0.
2. La lista específica de la fase en REVIEW.md.
3. Que cada tarea cumple su criterio de terminación en
   specs/008-gastos-V8/tasks.md.
4. Que no se ha implementado nada sin requisito en los spec.md de la V8 a la
   V2, ni nada visual que no esté en DESIGN.md.
5. Que no hay ningún secreto, contraseña, IP ni correo de persona en el rango
   ni en los registros.
6. Un análisis del código para verificar que cada tarea hace lo que se le pide.

Me entregarás los hallazgos ordenados de más grave a menos, cada uno con
fichero, línea, qué falla y qué requisito o principio incumple. No propongas el
código del arreglo. Si no hay hallazgos, dilo.

Cuando hayas leído la documentación y entendido cómo debes trabajar, avísame
para que te dé el OK y empecemos con las revisiones.
```

Para cada revisión de cierre de fase:

```
Lee REVIEW.md entero. Eres el revisor: solo lectura, no escribes ni un fichero
del proyecto.

Revisa los commits de [RANGO], que cierran la fase [N].

Usa git log y git diff para ver qué hizo cada commit. Verifica:
1. Las comprobaciones de constitución de REVIEW.md, todas.
2. La lista de la fase [N] en REVIEW.md y las comunes a todas las fases de la V8.
3. Que cada tarea cumple su criterio de terminación en
   specs/008-gastos-V8/tasks.md.
4. Que no se ha implementado nada sin requisito ni nada visual fuera de
   DESIGN.md.
5. Que no hay más migraciones que la 24 y la 25, ni dependencias nuevas, ni
   ningún secreto, contraseña, IP ni correo de persona en el rango.
6. Un análisis del código para verificar que cada tarea hace lo que se le pide.

Antes de reportar algo que parezca una mala decisión, comprueba si está
razonado en los research.md de la V8 (D-73 a D-83) o anteriores, o en el
apartado de decisiones que parecen errores de REVIEW.md.

Entrégame los hallazgos ordenados de más grave a menos, cada uno con fichero,
línea, qué falla, qué requisito o principio incumple y su gravedad (bloqueante,
corregir antes de la siguiente fase o menor). No propongas el código del
arreglo. Si no hay hallazgos, dilo.

Al terminar, guarda un informe .md en C:\Proyects\Proyectos personales\app-gastos\specs\008-gastos-V8\revisiones-v8\ (créala si no existe) con el nombre
revision-F[N].md.
```

Los rangos: `T382-T389` (fase 48), `T390-T397` (fase 49), `T398-T406`
(fase 50), `T407-T409` (fase 51), `T410-T416` (fase 52) y `T417-T425`
(fase 53).

### Añadidos por fase

Pega el bloque que corresponda al final del prompt de cierre de fase.

**Fase 48**

```
PD: comprueba que no hay paquetes nuevos y que hay 25 migraciones, y que la 24
y la 25 no tocan filas. Mira el código del registro de errores del transporte
brevo: no puede llevar el enlace, el cuerpo, la clave ni el correo del
destinatario. Del servicio de enlaces, que gastar es una sola sentencia y que
la URL no sale de la cabecera Host.
```

**Fase 49**

```
PD: el punto de control T397 ya miró los enlaces y la recuperación. Comprueba
además que el alta no emite cookies y envía después de responder, y que las
pruebas que esperaban sesión se cambiaron sin bajar de número.
```

**Fase 50**

```
PD: comprueba el foco en navegador real (campos sin contorno, botones con él),
que el secreto desaparece de la dirección al leerlo, que el correo no va en
ninguna dirección, y que /verificar y /recuperar no llevan sinSesionGuard. Pasa
la auditoría de web-design-guidelines y anota cómo hiciste las capturas. Para
las pantallas de un enlace, usa el del registro de la API en desarrollo.
```

**Fase 51**

```
PD: el punto de control T408 ya miró el script. Comprueba que la constancia de
T409 no lleva contraseñas y que dice que la carga se comprobó con consultas a
la base. No abras el fichero de demostración.
```

**Fase 52**

```
PD: revisa las constancias de T412 a T416: que existen, que siguen su criterio
y que no llevan la clave de Brevo, contraseñas, la IP ni el correo de la
persona. Que T413 (baja de las cuentas de prueba y copia) fue antes de T414.
Que las correcciones del README.md están en el rango.
```

**Fase 53**

```
PD: CE-001 en un teléfono físico, con la medida descontada; los escenarios de
HU-1 y HU-11 con su correspondencia; CE-005 en navegador real; plan.md §6 con
evidencias reales; el inventario en la carpeta de la V9 con git mv. Pasa la
auditoría de T420.
```

---

## Punto de control

Tres tareas que concentran el riesgo de la V8. Revisión inmediata al
cerrarlas, antes de que el constructor siga. Si hay hallazgos, el informe va a
`specs\008-gastos-V8\revisiones-v8\control-T[NNN].md`.

### T397 · Aislamiento y respuestas sin fugas

```
Lee REVIEW.md. Eres el revisor, solo lectura.

Revisa T388 y T390 a T397. Verifica en el CÓDIGO, no solo en las pruebas, que
la petición de recuperación responde 202 antes de buscar la cuenta y de enviar;
que los cinco casos de RF-252 responden igual; que CORREO_SIN_VERIFICAR solo
sale con la contraseña correcta y no cuenta para RN-002; que gastar un enlace
es una sola sentencia, con la prueba de dos a la vez; que comprobar no gasta y
una contraseña inválida tampoco; que un enlace que no vale no toca la sesión;
que ningún registro contiene un secreto; que la URL sale de URL_PUBLICA; que un
enlace de la cuenta A no sirve para la B; que el borrado diario es una cuenta
cada vez; y que una cuenta de demostración nunca recibe correo.
```

### T408 · Script de carga de la demostración

```
Lee REVIEW.md. Eres el revisor, solo lectura. No abras demostracion.local.json.

Revisa T407 y T408. Verifica que todo va en una transacción; que se detiene sin
cambiar nada si un correo es de una cuenta que no es de demostración; que solo
borra cuentas marcadas; que las crea verificadas, marcadas y con argon2id; que
ninguna contraseña sale en la salida; que los ficheros reales están en
.gitignore y el de ejemplo es ficticio; que los importes son céntimos enteros
escritos como cadena y las fechas no usan Date para la aritmética; que no hay
recurrentes; y que las pruebas cubren las dos cargas seguidas y la parada.
```

### T411 · Procedimiento de la V8 en el `README.md`

```
Lee REVIEW.md. Eres el revisor, solo lectura.

Revisa T410 y T411. Lee el apartado 8 del README.md como lo leería quien lo va
a seguir sin ayuda para migrar, por primera vez, una base con datos reales.
Verifica que antes de migrar están la baja de las cuentas de prueba, su
comprobación en Neon y la copia; Brevo y el dominio con DMARC en p=none y la
anonimización; las variables nuevas; la carga de demostración con el fichero en
600; qué mirar en el envío de prueba y qué hacer si se pierde el fragmento; la
vuelta atrás a v1.1.0 con su advertencia; ningún valor real ni migrate reset.
De T410, que el ensayo fue contra el PostgreSQL local y las migraciones no
cambiaron filas.
```

---

# Situaciones

## El revisor reporta una decisión ya tomada

```
Ese punto está decidido en [D-NN / DP-NN]. Léelo en el research.md o en las
decisiones previas de la versión que corresponda y dime si tienes un argumento
que no esté contemplado ahí. Si no lo tienes, retíralo del informe.
```

## El revisor dice que algo no tiene requisito, y está en una versión anterior

```
spec.md, research.md y plan.md de la V8 solo recogen lo que cambia. Busca ese
requisito en los spec.md de la V7, la V6, la V5, la V4, la V3 y la V2 antes de
reportarlo como alcance no acordado.
```

## El revisor reporta que el alta con un correo registrado dice que lo está

```
Está decidido (RF-012 se mantiene, DP-167). La recuperación es la que no debe
revelar nada. Retíralo del informe.
```

## El revisor reporta que no hay reintentos, cola ni SDK de Brevo

```
Están decididos en D-73 y D-78. Retíralos salvo que tengas un argumento nuevo.
```

## El revisor reporta que los campos no dibujan el contorno de foco

```
Es la decisión DP-162 (DESIGN.md §8.12 y §10.2): su borde de 2 px lo
sustituye. Sí es un hallazgo si un botón, un chip o un enlace no lo dibujan.
```

## El revisor quiere comprobar el servidor, Brevo, Neon o la aplicación publicada

```
No tienes acceso, y no lo necesitas: las tareas [R] las compruebo yo. Revisa
solo las constancias y que no contengan secretos, contraseñas, IP ni correos.
No entres en https://puntoclaro.es salvo que te lo pida.
```

## El revisor encuentra un secreto en el rango

Es bloqueante, y además **no basta con borrarlo**: sigue en el historial. Cambia
el secreto (la clave de Brevo en su panel, una contraseña de demostración en el
fichero y volviendo a cargar) antes de nada, y después decide si hay que
reescribir el historial antes de hacer push.

## El revisor propone código o quiere arreglar algo

```
Recuerda que eres de solo lectura. Describe el problema y su motivo; el
arreglo lo hace el constructor.
```

## Comprobar que los arreglos están bien

```
Lee REVIEW.md. Eres el revisor, solo lectura.

El constructor ha corregido los hallazgos de [INFORME]. Revisa solo los
commits marcados con «(revisión F[N])» o con la tarea de control, y dime para
cada hallazgo si queda corregido, corregido a medias o sin corregir. Señala
también si alguna corrección ha roto otra cosa.
```

---

# Lo que no delegues

Aunque el revisor diga que algo está bien, compruébalo tú:

1. **Que no hay secretos, contraseñas, IP ni tu correo** en el repositorio ni en
   los registros. Es lo primero que mirar en cada cierre.
2. **Que la recuperación responde lo mismo** con un correo que existe y con uno
   que no. Pruébalo tú en desarrollo.
3. **Que el informe distingue de verdad la gravedad.** Un bloqueante tiene que
   corregirse antes de seguir.
4. **Que las pruebas pasan cuando el revisor dice que pasan.** Ejecútalas tú.
5. **Los hallazgos que contradicen la documentación.** Si el revisor tiene
   razón y la documentación está mal, se corrige primero el documento.
6. **El procedimiento del `README.md`**: el revisor lo lee, pero lo vas a seguir
   tú. Léelo entero.
7. **Las tareas [R]**, que el revisor no ve: Brevo, los DNS, la copia, la
   publicación, la demostración en producción y las pruebas con tus teléfonos.
8. **Las capturas y la auditoría.** Que el método esté anotado y que la
   auditoría no haya descartado reglas fuera de `DESIGN.md` §10.5.

---

## Revisiones de la 8.1 (2026-12-28)

Las lanza el script, como las demás. Lo específico está en
`flujo-desarrollo/versiones/V8/fases.md` (54 y 55). La 8.1 no tiene puntos de
control.

| Cuándo | Orden |
|---|---|
| Al cerrar T433 | `node flujo-desarrollo/revisar.mjs fase 54` |
| En la sesión 17 | `node flujo-desarrollo/revisar.mjs verificacion menores` |
| Al cerrar T436 | `node flujo-desarrollo/revisar.mjs fase 55` |

**El revisor reporta que no ha podido oír la música o ver el vídeo en un
teléfono.** No es un hallazgo: se comprueba en T435. Solo lo es si la constancia
de T432 no lo dice.

**Además de lo de arriba, compruébalo tú:** que la licencia de la música permite
usarla sin pagar ni atribuir, y que el vídeo, visto entero, solo enseña datos de
demostración.
