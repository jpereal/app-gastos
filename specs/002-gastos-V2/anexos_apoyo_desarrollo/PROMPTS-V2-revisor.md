# Prompts de trabajo V2 · Revisor

> **Anexo de apoyo al desarrollo · no vinculante.** Es una guía visual para
> que la persona responsable vea qué revisiones habrá durante el desarrollo de
> la V2 y qué mira cada una. No da instrucciones a ningún agente y no prevalece
> sobre nada: lo que hace el revisor lo deciden `REVIEW.md` y las skills de
> `.claude/skills/`, y cómo funciona el flujo lo explica
> `flujo-desarrollo/README.md`. Si este fichero no coincide con ellos, mandan
> ellos. **Se puede borrar sin problema al cerrar la V2.**

Ayuda de trabajo para la persona que lleva el proyecto. **No son instrucciones
para ningún agente**: son los mensajes con los que abrir cada sesión del agente
que revisa.

> **El ciclo normal ya es automático.** El constructor lanza al revisor con
> `node flujo-desarrollo/revisar.mjs` y este usa las skills `/revisar-fase`,
> `/revisar-control` y `/verificar-arreglos` de `.claude/skills/`. Los prompts
> de este documento quedan como alternativa manual, por ejemplo para repetir una
> revisión a mano desde Claude Code.

| | Herramienta | Lee | Escribe código |
|---|---|---|---|
| Constructor | Antigravity | `AGENTS.md` | Sí · ver `PROMPTS-V2-constructor.md` |
| **Revisor** | Claude Code | `REVIEW.md` | **No** |

**Qué cambia respecto a la V1:**

- `REVIEW.md` ya está adaptado a la V2: rutas de `specs/002-gastos-V2/`, listas
  de las fases 8 a 14, siete puntos de control y consultas `psql` sobre el
  esquema nuevo.
- La base que se revisa es **la local** de `docker-compose`, no Neon.
- `REVIEW.md` recoge decisiones de la V2 que parecen errores y no lo son (cursor
  sin firmar, duplicado sin clave de idempotencia, UUID v4…). El revisor no
  debería reportarlas.

**Dónde quedan los informes.** En
`C:\Proyects\Proyectos personales\app-gastos\specs\002-gastos-V2\revisiones-v2\`,
una carpeta del repositorio que git ignora. En el ciclo automático no los escribe
el revisor sino el script, a partir de su respuesta. Si usas estos prompts a
mano, el revisor sí tiene que guardar el informe ahí: es la única escritura que
se le permite, y solo en esa carpeta.

---

## Cuándo se revisa

| Revisión | Cuándo | Rango o tarea |
|---|---|---|
| Punto de control T115 | Al cerrar T115, en la sesión 1 del constructor | T115 |
| Punto de control T126 | Al cerrar T126, en la sesión 2 | T126 |
| **Cierre de fase 8** | Al terminar la sesión 2 | `T110-T132` |
| **Cierre de fase 9** | Al terminar la sesión 4 | `T133-T144` |
| Punto de control T146 | Al cerrar T146, en la sesión 5 | T146 |
| **Cierre de fase 10** | Al terminar la sesión 5 | `T145-T151` |
| Punto de control T154 | Al cerrar T154, en la sesión 6 | T154 |
| Puntos de control T161 y T163 | Al cerrar cada una, en la sesión 7 | T161, T163 |
| **Cierre de fase 11** | Al terminar la sesión 7 | `T152-T163` |
| **Cierre de fase 12** | Al terminar la sesión 9 | `T164-T174` |
| **Cierre de fase 13** | Al terminar la sesión 10 | `T175-T181` |
| Punto de control T182 | Al cerrar T182, en la sesión 11 | T182 |
| **Cierre de fase 14** | Al terminar la sesión 11 | `T182-T191` |
| **Verificación de menores** | En la sesión 12, cuando el constructor ha recorrido el registro | `menores-V2.md` |

**Los hallazgos menores no se corrigen en cada ciclo.** El script los lleva a
`specs/002-gastos-V2/revisiones-v2/menores-V2.md` al guardar cada informe, y se
corrigen todos juntos en la sesión 12. En esa verificación, un menor sin
resolver impide aprobar.

Una sesión por revisión, con contexto limpio. No encadenes la revisión de dos
fases en la misma sesión.

---

## Cierre de fase

Para el primer mensaje de la V2:

```
Buenas. Vas a ser el revisor del desarrollo de la versión 2 de una aplicación
de control de gastos que ya tiene la V1 terminada.

Lee REVIEW.md entero. Eres el revisor: solo lectura, no escribes ni un fichero
del proyecto.

Vamos a revisar los commits por rangos de tareas. Usa git log y git diff para
ver qué hizo cada commit. En cada revisión verificarás:

1. Las ocho comprobaciones de constitución de REVIEW.md, todas, aunque la fase
   no las toque aparentemente.
2. La lista específica de la fase en REVIEW.md.
3. Que cada tarea cumple su criterio de terminación en
   specs/002-gastos-V2/tasks.md.
4. Que no se ha implementado nada sin requisito en specs/002-gastos-V2/spec.md.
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
1. Las ocho comprobaciones de constitución de REVIEW.md, todas, aunque la fase
   no las toque aparentemente.
2. La lista de la fase [N] en REVIEW.md.
3. Que cada tarea cumple su criterio de terminación en
   specs/002-gastos-V2/tasks.md.
4. Que no se ha implementado nada sin requisito en specs/002-gastos-V2/spec.md.
5. Un análisis del código para verificar que cada tarea hace lo que se le pide.

Antes de reportar algo que parezca una mala decisión, comprueba si está
razonado en specs/002-gastos-V2/research.md o en el apartado de decisiones que
parecen errores de REVIEW.md.

Entrégame los hallazgos ordenados de más grave a menos, cada uno con fichero,
línea, qué falla, qué requisito o principio incumple y su gravedad (bloqueante,
corregir antes de la siguiente fase o menor). No propongas el código del
arreglo. Si no hay hallazgos, dilo.

Al terminar, guarda un informe .md en C:\Proyects\Proyectos personales\app-gastos\specs\002-gastos-V2\revisiones-v2\ (créala si no existe), fuera del
repositorio, con el nombre revision-F[N].md. Para cada hallazgo: tarea
afectada, fichero y línea, qué falla, por qué importa y una propuesta de
solución descrita con palabras, sin código. Ese informe se lo pasaré al
constructor para que lo corrija.
```

Los rangos: `T110-T132` (fase 8), `T133-T144` (fase 9), `T145-T151` (fase 10),
`T152-T163` (fase 11), `T164-T174` (fase 12), `T175-T181` (fase 13) y
`T182-T191` (fase 14).

### Añadidos por fase

Pega el bloque que corresponda al final del prompt de cierre de fase.

**Fase 8**

```
PD: comprueba la base de datos de verdad, no solo el SQL de las migraciones.
Ejecuta las consultas psql del apartado «Cómo verificar la base de datos» de
REVIEW.md contra la base local, envolviendo en BEGIN … ROLLBACK lo que escriba.
Comprueba además que git diff de las doce migraciones de la V1 sale vacío y
que git log --follow conserva el historial de los ficheros de gastos/.
```

**Fase 9**

```
PD: busca cualquier suma o resta de importes fuera del SQL, también para el
balance y para su signo, en apps/api y en apps/web. Comprueba que el color se
usa solo en la señal de tipo y nunca en un importe (DESIGN.md §12.2).
```

**Fase 10**

```
PD: revisa en profundidad la prueba de paginación (T147). Verifica que usa
movimientos con la misma fecha Y el mismo created_at, y que mete altas,
duplicados y bajas entre bloques. Si no, no demuestra lo que dice.
```

**Fase 11**

```
PD: para cada operación de escritura de categorías, comprueba que el bloqueo
de f_usuario va dentro de la transacción y ANTES de leer las reglas. Busca
todas las consultas sobre d_categoria y v_categoria_plana y dime si alguna
podría devolver o usar una categoría propia de otra persona.
```

**Fase 14**

```
PD: revisa en profundidad T182, la prueba de aislamiento. Compara la lista de
rutas de specs/002-gastos-V2/contracts/openapi.yaml con las que la prueba
ejerce y dime si falta alguna. Para las categorías propias, comprueba que cubre
los cuatro papeles: categoría de un movimiento, madre, filtro y destino de
recategorización. Verifica también que un recurso ajeno devuelve 404 y no 403.
```

---

## Punto de control

Siete tareas que establecen patrones que el resto del código replica, o que
concentran el riesgo de la V2. Revisión inmediata al cerrarlas, antes de que el
constructor siga.

Todas terminan igual: si hay hallazgos, guarda el informe en
`C:\Proyects\Proyectos personales\app-gastos\specs\002-gastos-V2\revisiones-v2\` con el nombre `control-T[NNN].md`.

### T115 · Migración de categorías propias

```
Lee REVIEW.md. Eres el revisor, solo lectura.

Revisa T115: la migración 17, de categorías propias.

Toda la integridad del árbol de categorías depende de ella. Verifica contra
specs/002-gastos-V2/data-model.md:
- Claves compuestas de tipo: de movimiento a categoría y de categoría a madre
- Los índices de nombres de hermanas incluyen el tipo y comparan con
  f_unaccent(lower())
- chk_categoria_rango, chk_categoria_icono y chk_jerarquia
- La secuencia de categorías propias empieza en 10 000 000
- El disparador de jerarquía impide colgar de una categoría ajena o de otro
  tipo

Compruébalo en la base local, no solo leyendo el SQL: intenta las inserciones
que deberían fallar dentro de BEGIN … ROLLBACK.

Si hay hallazgos, guarda el informe en C:\Proyects\Proyectos personales\app-gastos\specs\002-gastos-V2\revisiones-v2\ (créala si no existe) con el nombre
control-T115.md.
```

### T126 · Identificación por código público

```
Lee REVIEW.md. Eres el revisor, solo lectura.

Revisa T126: la identificación de movimientos por codPublico.

Importa porque la replican detalle, edición, baja y duplicado. Verifica:
- La consulta busca por cod_publico Y id_user a la vez, no por uno y luego
  comprueba el otro
- Inexistente, ajeno y codPublico mal formado devuelven el mismo 404, con el
  mismo mensaje
- id_movimiento no sale en ninguna respuesta ni en ningún tipo compartido
- El identificador de usuario no es parámetro de ningún controlador

Si hay hallazgos, guarda el informe en C:\Proyects\Proyectos personales\app-gastos\specs\002-gastos-V2\revisiones-v2\ (créala si no existe) con el nombre
control-T126.md.
```

### T146 · Consulta de lista por cursor

```
Lee REVIEW.md. Eres el revisor, solo lectura.

Revisa T146: la consulta de lista por cursor.

Verifica:
- Ordena por los TRES criterios, fecha_movimiento, created_at y cod_publico,
  en el mismo orden y sentido que idx_movimiento_usuario_orden
- La continuación es una comparación de tupla sobre los tres, parametrizada,
  sin una sola concatenación de valores del cliente
- Pide 21 filas para devolver 20 y siguienteCursor es null al final
- Ya no hay desplazamiento ni total
- Une contra v_categoria_plana y mapea el resultado a los tipos de
  packages/shared, sin devolver filas crudas

Si hay hallazgos, guarda el informe en C:\Proyects\Proyectos personales\app-gastos\specs\002-gastos-V2\revisiones-v2\ (créala si no existe) con el nombre
control-T146.md.
```

### T154 · Bloqueo por persona

```
Lee REVIEW.md. Eres el revisor, solo lectura.

Revisa T154: el módulo de categorías y su bloqueo por persona.

Importa porque toda escritura de categorías propias lo va a replicar.
Verifica:
- Toda escritura corre en una transacción que empieza con
  SELECT 1 FROM f_usuario WHERE id_user = $1 FOR NO KEY UPDATE
- El patrón obliga a leer las reglas después del bloqueo, no antes
- Toda consulta filtra por el sujeto del token
- Ninguna ruta acepta un identificador de usuario
- El repositorio es la única capa que importa Prisma, y el servicio no conoce
  HTTP

Si hay hallazgos, guarda el informe en C:\Proyects\Proyectos personales\app-gastos\specs\002-gastos-V2\revisiones-v2\ (créala si no existe) con el nombre
control-T154.md.
```

### T161 · Eliminar o desactivar una rama

```
Lee REVIEW.md. Eres el revisor, solo lectura.

Revisa T161: eliminar o desactivar una rama de categorías propias.

Es la operación más compleja de la V2. Verifica contra el DELETE de
/categorias/propias en specs/002-gastos-V2/contracts/openapi.yaml:
- Los movimientos de la rama se cuentan DENTRO de la transacción bloqueada
- Tres desenlaces: sin movimientos se borra; con movimientos y destino válido
  se recategoriza y se borra; con movimientos y sin destino se desactiva
- Un destino de la propia rama, de otro tipo o ajeno se rechaza con
  CATEGORIA_NO_VALIDA; uno desactivado, con 409
- Si cualquier paso falla, no cambia nada
- Una categoría del sistema responde 404

Si hay hallazgos, guarda el informe en C:\Proyects\Proyectos personales\app-gastos\specs\002-gastos-V2\revisiones-v2\ (créala si no existe) con el nombre
control-T161.md.
```

### T163 · Búsqueda y filtros con categorías propias

```
Lee REVIEW.md. Eres el revisor, solo lectura.

Revisa T163: búsqueda y filtros con categorías propias.

Es donde más fácil es filtrar mal y donde una categoría ajena podría colarse.
Verifica:
- Los filtros van contra las columnas de nivel de v_categoria_plana, NUNCA
  contra f_movimiento.cod_categoria, e incluyen las descendientes
- Toda consulta filtra por la dueña: una categoría ajena en un filtro no
  devuelve nada
- La búsqueda cubre la descripción y los nombres de la categoría y de todas sus
  ascendientes, del sistema o propias, activas o desactivadas, sin mayúsculas
  ni acentos
- Todo el SQL está parametrizado

Si hay hallazgos, guarda el informe en C:\Proyects\Proyectos personales\app-gastos\specs\002-gastos-V2\revisiones-v2\ (créala si no existe) con el nombre
control-T163.md.
```

### T182 · Prueba de aislamiento ampliada

```
Lee REVIEW.md. Eres el revisor, solo lectura.

Revisa T182: la prueba de aislamiento por usuario.

Es la prueba más importante del proyecto. Verifica que cubre TODAS las rutas
que devuelven o modifican datos, no una muestra. Compara la lista de rutas de
specs/002-gastos-V2/contracts/openapi.yaml con las que la prueba ejerce y dime
si falta alguna.

Para las categorías propias, comprueba que cubre sus cuatro rutas y los cuatro
papeles en que puede aparecer una ajena: categoría de un movimiento, madre,
filtro y destino de recategorización. Y que GET /categorias no devuelve
ninguna propia.

Verifica también que un recurso ajeno devuelve 404 y no 403.

Si hay hallazgos, guarda el informe en C:\Proyects\Proyectos personales\app-gastos\specs\002-gastos-V2\revisiones-v2\ (créala si no existe) con el nombre
control-T182.md.
```

---

# Situaciones

## El revisor reporta una decisión ya tomada

Si un hallazgo critica algo razonado en `research.md` sin un argumento nuevo:

```
Ese punto está decidido en [D-NN] de specs/002-gastos-V2/research.md. Léelo y
dime si tienes un argumento que no esté contemplado ahí. Si no lo tienes,
retíralo del informe.
```

## El revisor propone código o quiere arreglar algo

```
Recuerda que eres de solo lectura. Describe el problema y su motivo; el
arreglo lo hace el constructor.
```

## Comprobar que los arreglos están bien

Después de que el constructor corrija un informe:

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
   corregirse antes de seguir; no lo dejes pasar a la siguiente sesión del
   constructor.
2. **Que las pruebas pasan cuando el revisor dice que pasan.** Ejecútalas tú.
3. **Los hallazgos que contradicen la documentación.** Si el revisor tiene
   razón y la documentación está mal, se corrige primero el documento y después
   el código.
