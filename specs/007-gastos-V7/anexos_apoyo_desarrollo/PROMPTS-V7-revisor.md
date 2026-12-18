# Prompts de trabajo V7 · Revisor

> **Anexo de apoyo al desarrollo · no vinculante.** Es una guía visual para
> que la persona responsable vea qué revisiones habrá durante el desarrollo de
> la V7 y qué mira cada una. No da instrucciones a ningún agente y no prevalece
> sobre nada: lo que hace el revisor lo deciden `REVIEW.md` y las skills de
> `.claude/skills/`, y cómo funciona el flujo lo explica
> `flujo-desarrollo/README.md`. Si este fichero no coincide con ellos, mandan
> ellos. **Se puede borrar sin problema al cerrar la V7.**

Ayuda de trabajo para la persona que lleva el proyecto. **No son instrucciones
para ningún agente**: son los mensajes con los que abrir cada sesión del agente
que revisa.

> **El ciclo normal es automático.** El constructor lanza al revisor con
> `node flujo-desarrollo/revisar.mjs` y este usa las skills `/revisar-fase`,
> `/revisar-control` y `/verificar-arreglos` de `.claude/skills/`. Los prompts
> de este documento quedan como alternativa manual.

| | Herramienta | Lee | Escribe código |
|---|---|---|---|
| Constructor | Antigravity | `AGENTS.md` | Sí · ver `PROMPTS-V7-constructor.md` |
| **Revisor** | Claude Code | `REVIEW.md` | **No** |

**Qué cambia respecto a la V6:**

- `REVIEW.md` se adapta a la V7: rutas de `specs/007-gastos-V7/`, listas de las
  fases 40 a 45 y tres puntos de control (T340, T349 y T350).
- **La V7 publica la aplicación.** Lo más grave que puede encontrar el revisor
  ya no es un importe mal sumado, sino **un secreto, la IP del servidor o tu
  correo** en un fichero o en una constancia, o **un puerto abierto** que no
  debía.
- **Las tareas [R] no se revisan en sí** (T351 a T359 y T366): se hacen en el
  servidor, en DonDominio, en Neon y en tus teléfonos. En los cierres de las
  fases 44 y 45 sí revisa sus constancias.
- **El revisor no entra en `https://puntoclaro.es`** salvo que la tarea lo pida
  y tú lo autorices, y nunca crea una cuenta allí.
- **Sin migraciones ni cambios en el contrato.** Una migración es un hallazgo
  bloqueante.
- El botón de instalar **se prueba emulando dispositivos**: Android, iPhone,
  iPad y un ordenador con la ventana estrecha.
- Sigue la auditoría de web-design-guidelines (fase 41 y T362) y las capturas
  con **playwright-cli** a 360, 1024 y 1280 px.

**Dónde quedan los informes.** En
`C:\Proyects\Proyectos personales\app-gastos\specs\007-gastos-V7\revisiones-v7\`,
una carpeta que git ignora salvo el registro de menores. En el ciclo automático
los escribe el script; si usas estos prompts a mano, el revisor guarda ahí el
informe, y es la única escritura que se le permite.

---

## Cuándo se revisa

| Revisión | Cuándo | Rango o tarea |
|---|---|---|
| Punto de control T340 | Al cerrar T340, en la sesión 1 del constructor | T340 |
| **Cierre de fase 40** | Al terminar la sesión 1 | `T338-T342` |
| **Cierre de fase 41** | Al terminar la sesión 2 · con auditoría | `T343-T346` |
| Punto de control T349 | Al cerrar T349, en la sesión 3 | T349 |
| **Cierre de fase 42** | Justo después, en la sesión 3 | `T347-T349` |
| Punto de control T350 | Al cerrar T350, en la sesión 4 | T350 |
| **Cierre de fase 43** | Justo después, en la sesión 4 | `T350` |
| **Cierre de fase 44** | Al terminar la sesión 5 · solo constancias | `T351-T356` |
| **Cierre de fase 45** | Al terminar la sesión 7 · con auditoría (T362) | `T357-T366` |
| **Verificación de menores** | En la sesión 8 | `menores-V7.md` |

En las fases 42 y 43 el punto de control es la última tarea: el cierre de fase
va justo después y cubre lo que el punto de control no miró.

**Los hallazgos menores no se corrigen en cada ciclo.** El script los lleva a
`specs/007-gastos-V7/revisiones-v7/menores-V7.md` y se corrigen todos juntos en
la sesión 8.

Una sesión por revisión, con contexto limpio.

---

## Cierre de fase

Para el primer mensaje de la V7:

```
Buenas. Vas a ser el revisor del desarrollo de la versión 7 de una aplicación
de control de gastos que ya tiene la V6 terminada. La V7 la publica en
https://puntoclaro.es con Docker Compose y Caddy en un VPS, añade la
instalación como aplicación y un pie de página en las pantallas públicas. No
toca el contrato ni el esquema.

Lee REVIEW.md entero. Eres el revisor: solo lectura, no escribes ni un fichero
del proyecto. No entras en https://puntoclaro.es salvo que te lo pida, y nunca
creas una cuenta allí.

Ojo: spec.md, research.md y plan.md de specs/007-gastos-V7/ solo recogen lo
que cambia respecto a la V6 y anteriores. El contrato vigente es el de la V6;
el data-model.md, el de la V5.

Vamos a revisar los commits por rangos de tareas. Usa git log y git diff para
ver qué hizo cada commit. En cada revisión verificarás:

1. Las comprobaciones de constitución de REVIEW.md, todas, con la 1.4.0.
2. La lista específica de la fase en REVIEW.md.
3. Que cada tarea cumple su criterio de terminación en
   specs/007-gastos-V7/tasks.md.
4. Que no se ha implementado nada sin requisito en los spec.md de la V7 a la
   V2, ni nada visual que no esté en DESIGN.md.
5. Que no hay ningún secreto, IP ni correo en el rango.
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
2. La lista de la fase [N] en REVIEW.md y las comunes a todas las fases de la V7.
3. Que cada tarea cumple su criterio de terminación en
   specs/007-gastos-V7/tasks.md.
4. Que no se ha implementado nada sin requisito ni nada visual fuera de
   DESIGN.md.
5. Que no hay migraciones, cambios en el contrato ni dependencias fuera de
   plan.md §1, y que no hay ningún secreto, IP ni correo en el rango.
6. Un análisis del código para verificar que cada tarea hace lo que se le pide.

Antes de reportar algo que parezca una mala decisión, comprueba si está
razonado en los research.md de la V7 (D-56 a D-67) o anteriores, o en el
apartado de decisiones que parecen errores de REVIEW.md.

Entrégame los hallazgos ordenados de más grave a menos, cada uno con fichero,
línea, qué falla, qué requisito o principio incumple y su gravedad (bloqueante,
corregir antes de la siguiente fase o menor). No propongas el código del
arreglo. Si no hay hallazgos, dilo.

Al terminar, guarda un informe .md en C:\Proyects\Proyectos personales\app-gastos\specs\007-gastos-V7\revisiones-v7\ (créala si no existe) con el nombre
revision-F[N].md.
```

Los rangos: `T338-T342` (fase 40), `T343-T346` (fase 41), `T347-T349`
(fase 42), `T350` (fase 43), `T351-T356` (fase 44) y `T357-T366` (fase 45).

### Añadidos por fase

Pega el bloque que corresponda al final del prompt de cierre de fase.

**Fase 40**

```
PD: comprueba que package.json no tiene paquetes nuevos y que siguen siendo 23
migraciones. Busca window y navigator dentro de detectar-instalacion.ts: no
deben estar. Busca serviceWorker, navigator.install y esEscritorio en lo
relacionado con la instalación. Comprueba que los iconos del manifiesto son
idénticos a los de specs/004-gastos-V4/logotipo/web/.
```

**Fase 41**

```
PD: pasa la auditoría de web-design-guidelines sobre lo que ha tocado la fase,
en la aplicación real, con las reglas vigentes de
https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md
y descartando las de DESIGN.md §10.5. Comprueba a 360, 1024 y 1280 px y el
botón emulando Android, iPhone, iPad y un ordenador con la ventana estrecha;
anota cómo has hecho las capturas. Comprueba que el pie no sale con la sesión
iniciada y que todas las rutas de antes siguen funcionando.
```

**Fase 42**

```
PD: comprueba que solo caddy publica puertos, que caddy no recibe el
.env.produccion entero, que la etiqueta de Caddy es exacta y está anotada, que
la comprobación de salud va a /api/health y que .env.produccion está en
.gitignore. De T349, que el ensayo fue contra el PostgreSQL local y con
imágenes construidas después del último commit de código.
```

**Fase 43**

```
PD: lee el apartado 8 del README.md como si fueras a seguirlo sin conocer el
proyecto. Cada paso con su orden y su comprobación; ningún valor real salvo el
dominio; SSH comprobado en una segunda sesión antes de cerrar la primera; la
copia antes de migrar con su restauración; ningún migrate reset; volver atrás
escrito. Comprueba que la constancia recoge el visto bueno de la responsable.
```

**Fase 44**

```
PD: no tienes acceso al servidor, a DonDominio ni a Neon. De T351 a T356
comprueba solo que las constancias existen, siguen su criterio, dicen cómo se
comprobó cada cosa (lo de «desde fuera», desde fuera) y no contienen cadenas,
claves, contraseñas, IP ni el correo de la responsable. Revisa las
correcciones del README.md que haya en el rango.
```

**Fase 45**

```
PD: de T357 a T359 y T366, solo las constancias: CE-001 acreditado con la
persona que no conoce la aplicación, en un teléfono físico y sin datos
personales suyos; CE-022 con el recurrente del día siguiente y las cuentas de
prueba dadas de baja; CE-023 en un Android y un iPhone reales. Comprueba que
T361 se midió en navegador real, que plan.md §6 se apoya en evidencias reales
contra la constitución 1.4.0 con los diez principios, y que el inventario
pasó a la carpeta de la V8 con git mv.
```

---

## Punto de control

Tres tareas que concentran el riesgo de la V7. Revisión inmediata al
cerrarlas, antes de que el constructor siga. Si hay hallazgos, el informe va a
`specs\007-gastos-V7\revisiones-v7\control-T[NNN].md`.

### T340 · Detección de la instalación

```
Lee REVIEW.md. Eres el revisor, solo lectura.

Revisa T338 a T340. Verifica que detectar-instalacion es una función pura, sin
window ni navigator dentro; que sigue la tabla de D-66 fila a fila; que no
usa la anchura; que distingue el iPad que se presenta como Mac por
maxTouchPoints; que hay una prueba por fila y por cada caso de su criterio
(iPad como Mac, Mac sin táctil, Windows táctil, Chrome y Firefox en iPhone,
tableta Android, Android instalada, modo instalado); y, de T338 y T339, que
X-Powered-By está fuera con su prueba y que el manifiesto tiene todos los
campos de D-66.
```

### T349 · Ensayo local de la composición de producción

```
Lee REVIEW.md. Eres el revisor, solo lectura.

Revisa T347 a T349. Verifica que solo caddy publica puertos; que caddy recibe
solo DOMINIO y CORREO_ACME; que la etiqueta de Caddy es exacta y está anotada
con su fecha; que el Caddyfile quita Server, pone HSTS sin includeSubDomains y
redirige www conservando la ruta; que la comprobación de salud va a
/api/health; que el script solo reinicia contenedores del proyecto; que
.env.produccion.example no tiene valores reales y .env.produccion está en
.gitignore; y que la constancia de T349 cubre cada punto de su criterio,
contra el PostgreSQL local. Si puedes, repite el ensayo en local y anota cómo,
sin dejar nada en marcha al terminar.
```

### T350 · Procedimiento de publicación

```
Lee REVIEW.md. Eres el revisor, solo lectura.

Revisa T350. Lee el apartado 8 del README.md como lo leería alguien que va a
administrar un servidor expuesto por primera vez. Verifica que cada paso dice
qué hace, la orden exacta y cómo se comprueba; que no hay valores reales salvo
el dominio; que SSH se comprueba en una segunda sesión antes de cerrar la
primera; que el cortafuegos y la advertencia de que Docker se lo salta
están; que la copia antes de migrar y su restauración están, con el aviso de
datos personales; que volver atrás está escrito; que no aparece migrate reset;
y que hay un apartado «Qué hacer si». Señala cualquier orden ambigua o
peligrosa.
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
spec.md, research.md y plan.md de la V7 solo recogen lo que cambia. Busca ese
requisito en los spec.md de la V6, la V5, la V4, la V3 y la V2 antes de
reportarlo como alcance no acordado.
```

## El revisor reporta que el botón sigue saliendo en un iPhone ya instalado

```
Es una limitación aceptada (RF-236, spec 7.0.2, D-66): en el iPhone la página
no puede saber si la aplicación está instalada. Retíralo del informe.
```

## El revisor reporta que CORS sigue configurado o que no hay service worker

```
Están decididos en D-60 y D-66. Retíralos salvo que tengas un argumento nuevo.
```

## El revisor quiere comprobar el servidor, Neon o la aplicación publicada

```
No tienes acceso al servidor ni a Neon, y no lo necesitas: las tareas [R] las
compruebo yo. Revisa solo las constancias y que no contengan secretos, IP ni
correo. No entres en https://puntoclaro.es salvo que te lo pida.
```

## El revisor encuentra un secreto en el rango

Es bloqueante, y además **no basta con borrarlo**: sigue en el historial. Cambia
el secreto (contraseña de Neon, `JWT_SECRET` o clave SSH) antes de nada, y
después decide si hay que reescribir el historial antes de hacer push.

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

1. **Que no hay secretos, IP ni tu correo** en el repositorio. Es lo primero
   que mirar en cada cierre.
2. **Que el informe distingue de verdad la gravedad.** Un bloqueante tiene que
   corregirse antes de seguir.
3. **Que las pruebas pasan cuando el revisor dice que pasan.** Ejecútalas tú.
4. **Los hallazgos que contradicen la documentación.** Si el revisor tiene
   razón y la documentación está mal, se corrige primero el documento.
5. **El procedimiento del `README.md`**: el revisor lo lee, pero lo vas a seguir
   tú. Léelo entero.
6. **Las tareas [R]**, que el revisor no ve: el servidor, los DNS, la copia y
   las pruebas con tus teléfonos.
7. **Las capturas y la auditoría.** Que el método esté anotado y que la
   auditoría no haya descartado reglas fuera de `DESIGN.md` §10.5.

---

## Revisiones de la 7.1.0 (2026-12-18)

Las lanza el script, como las demás. Lo específico está en
`flujo-desarrollo/versiones/V7/fases.md` (46 y 47) y `controles.md` (T371 y T372).

| Cuándo | Orden |
|---|---|
| Al cerrar T371 | `node flujo-desarrollo/revisar.mjs control T371` |
| Al cerrar T372 | `node flujo-desarrollo/revisar.mjs control T372` |
| Al cerrar T378 | `node flujo-desarrollo/revisar.mjs fase 46` |
| En la sesión 13 | `node flujo-desarrollo/revisar.mjs verificacion menores` |
| Al cerrar T381 | `node flujo-desarrollo/revisar.mjs fase 47` |

**El revisor reporta que el teclado, la ampliación de iOS o el difuminado no están
probados.** No se pueden emular: se comprueban en T380. Solo es un hallazgo si la
constancia de T376 no lo dice.
