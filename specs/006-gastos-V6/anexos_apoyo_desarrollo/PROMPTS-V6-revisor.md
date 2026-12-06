# Prompts de trabajo V6 · Revisor

> **Anexo de apoyo al desarrollo · no vinculante.** Es una guía visual para
> que la persona responsable vea qué revisiones habrá durante el desarrollo de
> la V6 y qué mira cada una. No da instrucciones a ningún agente y no prevalece
> sobre nada: lo que hace el revisor lo deciden `REVIEW.md` y las skills de
> `.claude/skills/`, y cómo funciona el flujo lo explica
> `flujo-desarrollo/README.md`. Si este fichero no coincide con ellos, mandan
> ellos. **Se puede borrar sin problema al cerrar la V6.**

Ayuda de trabajo para la persona que lleva el proyecto. **No son instrucciones
para ningún agente**: son los mensajes con los que abrir cada sesión del agente
que revisa.

> **El ciclo normal es automático.** El constructor lanza al revisor con
> `node flujo-desarrollo/revisar.mjs` y este usa las skills `/revisar-fase`,
> `/revisar-control` y `/verificar-arreglos` de `.claude/skills/`. Los prompts
> de este documento quedan como alternativa manual.

| | Herramienta | Lee | Escribe código |
|---|---|---|---|
| Constructor | Antigravity | `AGENTS.md` | Sí · ver `PROMPTS-V6-constructor.md` |
| **Revisor** | Claude Code | `REVIEW.md` | **No** |

**Qué cambia respecto a la V5:**

- `REVIEW.md` se adapta a la V6: rutas de `specs/006-gastos-V6/`, listas de las
  fases 34 a 39 y cuatro puntos de control (T313, T316, T320 y T329).
- **La V6 no tiene migraciones.** Una migración, o un cambio en
  `schema.prisma`, es un hallazgo bloqueante.
- **El contrato vigente es el de la V6**, completo; el `data-model.md`, el de
  la V5.
- **Constitución 1.4.0**: `celdaImporte` es una conversión permitida, y hay un
  Principio X sobre la conservación de los datos.
- **T330 y T331 no se revisan**: tocan Neon, donde el revisor no entra. En el
  cierre de la fase 38 sí comprueba que sus constancias existen y no contienen
  cadenas de conexión.
- Sigue la auditoría de web-design-guidelines al cerrar cada fase de frontend
  (36 y 37) y en T334, y las capturas con **playwright-cli** a 360, 1024 y
  1280 px.

**Dónde quedan los informes.** En
`C:\Proyects\Proyectos personales\app-gastos\specs\006-gastos-V6\revisiones-v6\`,
una carpeta que git ignora salvo el registro de menores. En el ciclo automático
los escribe el script; si usas estos prompts a mano, el revisor guarda ahí el
informe, y es la única escritura que se le permite.

---

## Cuándo se revisa

| Revisión | Cuándo | Rango o tarea |
|---|---|---|
| Punto de control T313 | Al cerrar T313, en la sesión 1 del constructor | T313 |
| **Cierre de fase 34** | Al terminar la sesión 1 | `T312-T315` |
| Punto de control T316 | Al cerrar T316, en la sesión 2 | T316 |
| **Cierre de fase 35** | Al terminar la sesión 2 | `T316-T319` |
| Punto de control T320 | Al cerrar T320, en la sesión 3 | T320 |
| **Cierre de fase 36** | Al terminar la sesión 3 · con auditoría | `T320-T323` |
| **Cierre de fase 37** | Al terminar la sesión 4 · con auditoría | `T324-T327` |
| Punto de control T329 | Al cerrar T329, en la sesión 5 | T329 |
| **Cierre de fase 38** | Al terminar la sesión 5 | `T328-T331` |
| **Cierre de fase 39** | Al terminar la sesión 6 · con auditoría (T334) | `T332-T337` |
| **Verificación de menores** | En la sesión 7 | `menores-V6.md` |

**Los hallazgos menores no se corrigen en cada ciclo.** El script los lleva a
`specs/006-gastos-V6/revisiones-v6/menores-V6.md` y se corrigen todos juntos en
la sesión 7.

Una sesión por revisión, con contexto limpio.

---

## Cierre de fase

Para el primer mensaje de la V6:

```
Buenas. Vas a ser el revisor del desarrollo de la versión 6 de una aplicación
de control de gastos que ya tiene la V5 terminada. La V6 añade un periodo
personalizable y un tablón de detalle a «Análisis», exporta a Excel y prepara
el despliegue. No toca el esquema.

Lee REVIEW.md entero. Eres el revisor: solo lectura, no escribes ni un fichero
del proyecto.

Ojo: spec.md, research.md y plan.md de specs/006-gastos-V6/ solo recogen lo
que cambia respecto a la V5 y anteriores. El contrato de la V6 es completo y
es el vigente; el data-model.md vigente es el de la V5.

Vamos a revisar los commits por rangos de tareas. Usa git log y git diff para
ver qué hizo cada commit. En cada revisión verificarás:

1. Las comprobaciones de constitución de REVIEW.md, todas, con la 1.4.0.
2. La lista específica de la fase en REVIEW.md.
3. Que cada tarea cumple su criterio de terminación en
   specs/006-gastos-V6/tasks.md.
4. Que no se ha implementado nada sin requisito en los spec.md de la V6 a la
   V2, ni nada visual que no esté en DESIGN.md.
5. Un análisis del código para verificar que cada tarea hace lo que se le pide.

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
2. La lista de la fase [N] en REVIEW.md y las comunes a todas las fases de la V6.
3. Que cada tarea cumple su criterio de terminación en
   specs/006-gastos-V6/tasks.md.
4. Que no se ha implementado nada sin requisito ni nada visual fuera de
   DESIGN.md.
5. Que el contrato y los tipos coinciden con el contrato de la V6, que no hay
   migraciones y que no hay dependencias fuera de plan.md §1.
6. Un análisis del código para verificar que cada tarea hace lo que se le pide.

Antes de reportar algo que parezca una mala decisión, comprueba si está
razonado en los research.md de la V6 (D-49 a D-55) o anteriores, o en el
apartado de decisiones que parecen errores de REVIEW.md.

Entrégame los hallazgos ordenados de más grave a menos, cada uno con fichero,
línea, qué falla, qué requisito o principio incumple y su gravedad (bloqueante,
corregir antes de la siguiente fase o menor). No propongas el código del
arreglo. Si no hay hallazgos, dilo.

Al terminar, guarda un informe .md en C:\Proyects\Proyectos personales\app-gastos\specs\006-gastos-V6\revisiones-v6\ (créala si no existe) con el nombre
revision-F[N].md.
```

Los rangos: `T312-T315` (fase 34), `T316-T319` (fase 35), `T320-T323`
(fase 36), `T324-T327` (fase 37), `T328-T331` (fase 38) y `T332-T337` (fase 39).

### Añadidos por fase

Pega el bloque que corresponda al final del prompt de cierre de fase.

**Fases 34 y 35**

```
PD: busca cualquier Number(, parseFloat o aritmética sobre importes en
apps/api: fuera de celdaImporte es un hallazgo. Busca new Date( en el módulo
de exportación. Comprueba que hay 23 migraciones, ninguna nueva, y la versión
exacta de write-excel-file. En la fase 35, comprueba que la exportación
reutiliza los fragmentos de la lista y que CE-016 y CE-017 leen datos reales.
```

**Fases 36 y 37**

```
PD: pasa la auditoría de web-design-guidelines sobre lo que ha tocado la fase,
en la aplicación real, con las reglas vigentes de
https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md
y descartando las de DESIGN.md §10.5. Comprueba a 360, 1024 y 1280 px y anota
cómo has hecho las capturas. Busca toISOString(), localStorage y colores de
grupo fuera de «Análisis por grupo».
```

**Fase 38**

```
PD: comprueba que la imagen de la API no ha cambiado y que el migrador no usa
migrate reset. No tienes acceso a Neon: de T330 y T331 comprueba solo que la
constancia existe, cita la confirmación de la responsable y no contiene
cadenas de conexión, y que el .env no aparece en el rango.
```

**Fase 39**

```
PD: comprueba que T333 se midió en navegador real con una descarga real de
cada fichero, que la composición completa se probó con imágenes
reconstruidas, que plan.md §8 se apoya en evidencias reales contra la
constitución 1.4.0 con los diez principios, y que el inventario pasó a la
carpeta de la V7 con git mv.
```

---

## Punto de control

Cuatro tareas que concentran el riesgo de la V6. Revisión inmediata al
cerrarlas, antes de que el constructor siga. Si hay hallazgos, el informe va a
`specs\006-gastos-V6\revisiones-v6\control-T[NNN].md`.

### T313 · Escritor de celdas

```
Lee REVIEW.md. Eres el revisor, solo lectura.

Revisa T312 y T313. Verifica que write-excel-file 4.1.4 está exacta y solo en
apps/api; que celdaImporte es la única conversión de un importe a número en
la API y recibe la cadena; que celdaFecha calcula el número de serie con
enteros, sin Date; que los casos esperados de las fechas están escritos a mano;
que un texto que empieza por = se escribe como texto; y que leer-xlsx.ts no
usa ninguna biblioteca.
```

### T316 · Desglose

```
Lee REVIEW.md. Eres el revisor, solo lectura.

Revisa T314 a T316. Verifica que el SQL es parametrizado, usa GROUPING SETS
sobre los niveles de v_categoria_plana y filtra las categorías por la persona;
que importes, lo directo, porcentajes y orden salen de SQL y el servicio solo
anida; que directo solo aparece en líneas con hijos; y que CE-016 compara sin
number y en las tres temporalidades más un periodo elegido.
```

### T320 · Ventanas con periodo elegido

```
Lee REVIEW.md. Eres el revisor, solo lectura.

Revisa T320. Verifica que las funciones son puras y usan el día del
dispositivo, sin toISOString() ni UTC; que aplican RN-031 con sus bordes; que
los textos coinciden con DESIGN.md §11.4 en el mismo año y en años distintos;
y que los parámetros del tablón no válidos se sustituyen por los de por
defecto sin error.
```

### T329 · Migrador

```
Lee REVIEW.md. Eres el revisor, solo lectura.

Revisa T328 y T329. Verifica que la etapa final de la API no ha cambiado; que
el migrador ejecuta migrate deploy y db seed, nunca reset, y sale con error si
algo falla; que el README se puede seguir sin leer el código e incluye la
copia previa del Principio X; y que CE-018 se comprobó sobre una base vacía
local nueva. Si puedes, repítelo con una base local nueva y anota cómo.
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
spec.md, research.md y plan.md de la V6 solo recogen lo que cambia. Busca ese
requisito en los spec.md de la V5, la V4, la V3 y la V2 antes de reportarlo
como alcance no acordado.
```

## El revisor compara con el contrato de la V5

```
El contrato vigente es el de specs/006-gastos-V6/, completo. El de la V5 es
histórico. El data-model.md vigente sí es el de la V5.
```

## El revisor reporta la conversión a número en `celdaImporte`

```
Es la excepción del Principio III de la constitución 1.4.0 (D-50). Si el
número convertido se usa para algo más que escribir la celda, sí es un
hallazgo; si no, retíralo.
```

## El revisor quiere comprobar Neon

```
No tienes acceso a Neon y no lo necesitas: T330 y T331 las compruebo yo. Revisa
solo la constancia y que no contenga cadenas de conexión.
```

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

1. **Que el informe distingue de verdad la gravedad.** Un bloqueante tiene que
   corregirse antes de seguir.
2. **Que las pruebas pasan cuando el revisor dice que pasan.** Ejecútalas tú.
3. **Los hallazgos que contradicen la documentación.** Si el revisor tiene
   razón y la documentación está mal, se corrige primero el documento.
4. **Que no hay migraciones ni dependencias nuevas.** Es lo primero que mirar
   en el cierre de la fase 34.
5. **Los ficheros Excel**: CE-017 lo prueban las pruebas, pero ábrelos tú.
6. **T330 y T331**, que el revisor no ve: el estado de las dos bases de Neon.
7. **Las capturas y la auditoría.** Que el método esté anotado y que la
   auditoría no haya descartado reglas fuera de `DESIGN.md` §10.5.
