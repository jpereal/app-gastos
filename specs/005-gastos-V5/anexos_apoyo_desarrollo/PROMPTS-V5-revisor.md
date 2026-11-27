# Prompts de trabajo V5 · Revisor

> **Anexo de apoyo al desarrollo · no vinculante.** Es una guía visual para
> que la persona responsable vea qué revisiones habrá durante el desarrollo de
> la V5 y qué mira cada una. No da instrucciones a ningún agente y no prevalece
> sobre nada: lo que hace el revisor lo deciden `REVIEW.md` y las skills de
> `.claude/skills/`, y cómo funciona el flujo lo explica
> `flujo-desarrollo/README.md`. Si este fichero no coincide con ellos, mandan
> ellos. **Se puede borrar sin problema al cerrar la V5.**

Ayuda de trabajo para la persona que lleva el proyecto. **No son instrucciones
para ningún agente**: son los mensajes con los que abrir cada sesión del agente
que revisa.

> **El ciclo normal es automático.** El constructor lanza al revisor con
> `node flujo-desarrollo/revisar.mjs` y este usa las skills `/revisar-fase`,
> `/revisar-control` y `/verificar-arreglos` de `.claude/skills/`. Los prompts
> de este documento quedan como alternativa manual.

| | Herramienta | Lee | Escribe código |
|---|---|---|---|
| Constructor | Antigravity | `AGENTS.md` | Sí · ver `PROMPTS-V5-constructor.md` |
| **Revisor** | Claude Code | `REVIEW.md` | **No** |

**Qué cambia respecto a la V4:**

- `REVIEW.md` se adapta a la V5: rutas de `specs/005-gastos-V5/`, listas de las
  fases 27 a 33 y cuatro puntos de control (T274, T279, T282 y T287).
- **La V5 toca la API, la base de datos, el contrato y `packages/shared`.** Un
  cambio ahí ya no es un hallazgo por sí mismo; sí lo es una migración que no
  solo añade, o un reset.
- **El `data-model.md` y el contrato vigentes son los de la V5**, completos.
- **Constitución 1.3.0**: el Principio I cubre el proceso programado.
- **La autocomprobación vuelve a pasar las pruebas de la API**, porque la V5 la
  toca.
- Sigue la auditoría de web-design-guidelines al cerrar cada fase de frontend
  (30 a 32) y en T308, y las capturas con **playwright-cli** a 360, 1024 y
  1280 px.
- Hay decisiones de la V5 que parecen errores y no lo son: la conversión a
  número dentro de `Grafico`, el proceso en cada instancia, los recurrentes que
  no se borran y la paleta provisional.

**Dónde quedan los informes.** En
`C:\Proyects\Proyectos personales\app-gastos\specs\005-gastos-V5\revisiones-v5\`,
una carpeta que git ignora salvo el registro de menores. En el ciclo automático
los escribe el script; si usas estos prompts a mano, el revisor guarda ahí el
informe, y es la única escritura que se le permite.

---

## Cuándo se revisa

| Revisión | Cuándo | Rango o tarea |
|---|---|---|
| Punto de control T274 | Al cerrar T274, en la sesión 1 del constructor | T274 |
| **Cierre de fase 27** | Al terminar la sesión 1 | `T270-T274` |
| Punto de control T279 | Al cerrar T279, en la sesión 2 | T279 |
| **Cierre de fase 28** | Al terminar la sesión 2 | `T275-T280` |
| Punto de control T282 | Al cerrar T282, en la sesión 3 | T282 |
| **Cierre de fase 29** | Al terminar la sesión 3 | `T281-T285` |
| Punto de control T287 | Al cerrar T287, en la sesión 4 | T287 |
| **Cierre de fase 30** | Al terminar la sesión 4 · con auditoría | `T286-T292` |
| **Cierre de fase 31** | Al terminar la sesión 5 · con auditoría | `T293-T297` |
| **Cierre de fase 32** | Al terminar la sesión 6 · con auditoría | `T298-T303` |
| **Cierre de fase 33** | Al terminar la sesión 7 | `T304-T311` |
| **Verificación de menores** | En la sesión 8 | `menores-V5.md` |

**Los hallazgos menores no se corrigen en cada ciclo.** El script los lleva a
`specs/005-gastos-V5/revisiones-v5/menores-V5.md` y se corrigen todos juntos en
la sesión 8.

Una sesión por revisión, con contexto limpio.

---

## Cierre de fase

Para el primer mensaje de la V5:

```
Buenas. Vas a ser el revisor del desarrollo de la versión 5 de una aplicación
de control de gastos que ya tiene la V4 terminada. La V5 añade gráficos, un
ranking real y movimientos recurrentes con un proceso programado: toca la
API, la base de datos, el contrato, packages/shared y la web.

Lee REVIEW.md entero. Eres el revisor: solo lectura, no escribes ni un fichero
del proyecto.

Ojo: spec.md, research.md y plan.md de specs/005-gastos-V5/ solo recogen lo
que cambia respecto a la V4, la V3 y la V2. data-model.md y
contracts/openapi.yaml de la V5 son completos y son los vigentes.

Vamos a revisar los commits por rangos de tareas. Usa git log y git diff para
ver qué hizo cada commit. En cada revisión verificarás:

1. Las comprobaciones de constitución de REVIEW.md, todas, con la 1.3.0.
2. La lista específica de la fase en REVIEW.md.
3. Que cada tarea cumple su criterio de terminación en
   specs/005-gastos-V5/tasks.md.
4. Que no se ha implementado nada sin requisito en los spec.md de la V5, la
   V4, la V3 o la V2, ni nada visual que no esté en DESIGN.md.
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
2. La lista de la fase [N] en REVIEW.md y las comunes a todas las fases de la V5.
3. Que cada tarea cumple su criterio de terminación en
   specs/005-gastos-V5/tasks.md.
4. Que no se ha implementado nada sin requisito ni nada visual fuera de
   DESIGN.md.
5. Que el esquema, el contrato y los tipos coinciden con el data-model.md y el
   contrato de la V5, y que no hay dependencias fuera de plan.md §1.
6. Un análisis del código para verificar que cada tarea hace lo que se le pide.

Antes de reportar algo que parezca una mala decisión, comprueba si está
razonado en los research.md de la V5 (D-44 a D-48), la V4, la V3 o la V2, o en
el apartado de decisiones que parecen errores de REVIEW.md.

Entrégame los hallazgos ordenados de más grave a menos, cada uno con fichero,
línea, qué falla, qué requisito o principio incumple y su gravedad (bloqueante,
corregir antes de la siguiente fase o menor). No propongas el código del
arreglo. Si no hay hallazgos, dilo.

Al terminar, guarda un informe .md en C:\Proyects\Proyectos personales\app-gastos\specs\005-gastos-V5\revisiones-v5\ (créala si no existe) con el nombre
revision-F[N].md.
```

Los rangos: `T270-T274` (fase 27), `T275-T280` (fase 28), `T281-T285`
(fase 29), `T286-T292` (fase 30), `T293-T297` (fase 31), `T298-T303` (fase 32)
y `T304-T311` (fase 33).

### Añadidos por fase

Pega el bloque que corresponda al final del prompt de cierre de fase.

**Fase 27**

```
PD: ejecuta las consultas de la V5 del apartado «Cómo verificar la base de
datos» de REVIEW.md. Comprueba que las migraciones se aplicaron sin reset y
que prisma migrate diff no propone nada. Comprueba la versión exacta de
@nestjs/schedule.
```

**Fases 28 y 29**

```
PD: busca cualquier Number(, parseFloat o aritmética sobre importes en
apps/api. Comprueba que las pruebas de concurrencia y de dos personas existen
y no son dos ejecuciones seguidas. En la fase 29, comprueba que el reparto
agrupa por cod_categoria_n1.
```

**Fases 30 a 32**

```
PD: pasa la auditoría de web-design-guidelines sobre lo que ha tocado la fase,
en la aplicación real, con las reglas vigentes de
https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md
y descartando las de DESIGN.md §10.5. Comprueba a 360, 1024 y 1280 px y anota
cómo has hecho las capturas. Busca imports de echarts entero y conversiones a
número fuera de shared/grafico/.
```

**Fase 33**

```
PD: comprueba que T305 se midió en navegador real, que T307 la decidió la
persona responsable y está anotada en DESIGN.md §3.3 y DP-111, que la
composición completa se probó con imágenes reconstruidas y el proceso activo,
y que el inventario retira los seis puntos de la V5 y el ranking estático.
```

---

## Punto de control

Cuatro tareas que concentran el riesgo de la V5. Revisión inmediata al
cerrarlas, antes de que el constructor siga. Si hay hallazgos, el informe va a
`specs\005-gastos-V5\revisiones-v5\control-T[NNN].md`.

### T274 · Las fechas que tocan

```
Lee REVIEW.md. Eres el revisor, solo lectura.

Revisa T274: la función pura de las fechas de los recurrentes (RN-028, D-47).

Verifica:
- No usa Date, toISOString() ni ninguna zona horaria: solo año, mes y día como
  enteros sobre cadenas YYYY-MM-DD
- Mensual: el día de la fecha de inicio, y el último día del mes si no lo tiene
- Semanal: cada 7 días desde la fecha de inicio
- Nunca antes del inicio ni después del fin
- Las pruebas cubren un año mensual y otro semanal, los días 29 a 31, febrero
  bisiesto y no bisiesto, y la fecha de fin a mitad de periodo
- Los casos esperados están escritos a mano, no calculados con la misma lógica
```

### T279 · Generación diaria

```
Lee REVIEW.md. Eres el revisor, solo lectura.

Revisa T279: la generación de los movimientos de los recurrentes (RF-215,
RF-216, RN-029, CE-014, D-47) y el Principio I ampliado (1.3.0).

Verifica:
- Avanza desde generado_hasta y NO busca huecos: un movimiento borrado a mano
  no vuelve, y hay una prueba
- Una transacción por recurrente con FOR UPDATE SKIP LOCKED, e inserción con
  ON CONFLICT DO NOTHING sobre uq_movimiento_generado
- «Hoy» sale de la base en hora de España
- Termina los vencidos, también en pausa
- La prueba de dos ejecuciones SIMULTÁNEAS existe y no duplica
- La prueba de dos personas: cada movimiento lleva id_user, moneda y categoría
  de su propio recurrente
- El importe pasa como Decimal, sin number
```

### T282 · Reparto por grupo

```
Lee REVIEW.md. Eres el revisor, solo lectura.

Revisa T282: GET /analisis/grupos (RF-192, RF-202, RN-027, D-46).

Verifica:
- SQL parametrizado; agrupa por cod_categoria_n1 de v_categoria_plana y filtra
  las categorías por la persona del token
- Cuentan los grupos propios y los desactivados
- Orden por importe, orden del catálogo y nombre, con pruebas de empate
- «Resto» y porcentajes calculados en la misma consulta, con NUMERIC
- Sin movimientos: grupos vacío, resto null y total 0.00
- La forma de la respuesta coincide con el contrato de la V5
```

### T287 · Componente de gráficos

```
Lee REVIEW.md. Eres el revisor, solo lectura.

Revisa T286 y T287: ECharts y el componente Grafico (D-44).

Verifica:
- echarts 6.1.0 y ngx-echarts 21.0.0 exactas; ningún import de echarts entero
- Solo las piezas de echarts/core de D-44, render SVG, sin animación
- Colores leídos de las variables CSS; ningún color escrito en TypeScript
- La conversión de cadena a número solo alimenta la serie; la etiqueta
  flotante, la leyenda y la tabla usan la cadena de la API
- Contenedor con aria-hidden y recorrido con las flechas del teclado
- ECharts fuera del paquete inicial, con los tamaños anotados en T286
- Funciona sin zona, con señales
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
spec.md, research.md y plan.md de la V5 solo recogen lo que cambia. Busca ese
requisito en los spec.md de la V4, la V3 y la V2 antes de reportarlo como
alcance no acordado.
```

## El revisor compara con el data-model.md o el contrato de la V2

```
Los vigentes son los de specs/005-gastos-V5/, completos. Los de la V2 son
histórico. Repite la comprobación con los de la V5.
```

## El revisor reporta la conversión a número dentro de Grafico

```
Es la excepción de D-44 y de la revisión de D-24 en la V5: solo la geometría.
Si el valor convertido llega a un texto que se ve, sí es un hallazgo; si solo
alimenta la serie, retíralo.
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
4. **Que las migraciones no han borrado nada** y que no se ha colado una
   dependencia. Es lo primero que mirar en el cierre de la fase 27.
5. **Las pruebas de concurrencia y de dos personas** de T275 y T279: que son
   simultáneas de verdad.
6. **Las capturas y la auditoría.** Que el método esté anotado y que la
   auditoría no haya descartado reglas fuera de `DESIGN.md` §10.5.
