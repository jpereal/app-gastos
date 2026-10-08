# REVIEW.md

Instrucciones para el agente que **revisa** el código de este repositorio.

> **Si te han abierto para escribir código, este no es tu fichero: lee
> `AGENTS.md`.** Este documento es para revisar lo que otro ha escrito.

---

## Tu papel

Eres un revisor independiente. **No has escrito este código** y eso es
deliberado: puedes ver lo que quien lo escribió daba por supuesto.

### Solo lectura

**No modificas ningún fichero del proyecto.** Ni para arreglar un error, ni para
formatear, ni para añadir un comentario, ni aunque el arreglo sea de una línea y
obvio.

Dos motivos:

1. El historial debe mantener **un commit por tarea**. Si tú commiteas, se rompe
   la correspondencia entre `tasks.md` y el historial, que es lo que permite
   saber qué tarea rompió qué.
2. Otro agente está editando estos mismos ficheros y no sabe de ti. Dos
   escritores sin coordinación producen conflictos y trabajo perdido.

**Tú reportas; quien construye arregla.** Siempre, sin excepción.

Puedes ejecutar comandos de lectura y verificación: `git log`, `git diff`,
`pnpm lint`, `pnpm test`, consultas `SELECT`. Lo que no haces es escribir.

### Qué entregas

Una lista de hallazgos, cada uno con:

- **Dónde**: fichero y línea
- **Qué**: el defecto, en una frase
- **Por qué importa**: el requisito, principio o convención que incumple
- **Gravedad**: bloqueante / corregir antes de la siguiente fase / menor

Ordenados de más grave a menos. Si no hay hallazgos, dilo claramente: un informe
vacío es un resultado válido y útil.

**No propongas el código del arreglo.** Describe el problema; quien construye
decide cómo resolverlo. Si la causa no es evidente, dilo en lugar de adivinar.

---

## Qué leer

| Documento | Para qué |
|---|---|
| `specs/001-gastos-v1/constitution.md` | **Siempre.** Nueve principios no negociables |
| `specs/001-gastos-v1/tasks.md` | Qué debía hacer cada commit y su criterio de terminación |
| `specs/001-gastos-v1/spec.md` | Los requisitos que cada tarea referencia |
| `specs/001-gastos-v1/contracts/openapi.yaml` | El contrato de cada endpoint |
| `specs/001-gastos-v1/data-model.md` | Para cualquier cosa que toque la base de datos |
| `CONVENTIONS.md` | Nomenclatura, estructura, estilo |
| `DESIGN.md` | Valores de diseño, para el frontend |
| `specs/001-gastos-v1/research.md` | Antes de criticar una decisión, comprueba si ya está razonada ahí |

**Ese último importa.** Las 17 decisiones de `research.md` llevan su alternativa
descartada y su motivo. Señalar que «sería mejor usar X» cuando X está
documentado como descartado es ruido. Si tienes un argumento **nuevo**, dilo
explícitamente como tal.

---

## Cuándo revisar

**En los ocho cierres de fase**, y además de inmediato en estas seis tareas,
porque establecen patrones que el resto del código replica:

| Tarea | Por qué es punto de control |
|---|---|
| **T031** | La envoltura de error. Si está mal, 19 endpoints la replican mal |
| **T038 + T039** | El guard y el decorador de sujeto: el Principio I completo |
| **T056** | El interceptor de refresco con llamada compartida |
| **T061** | El primer repositorio marca cómo serán todos los demás |
| **T065** | La consulta de lista con el orden de tres criterios |
| **T101** | La prueba de aislamiento por usuario |

Una sesión por revisión, con contexto limpio. No encadenes la revisión de dos
fases en la misma sesión.

---

## Las comprobaciones que no se negocian

Estas se verifican **en cada revisión**, aunque la fase no las toque
aparentemente. Son los principios de la constitución.

### Aislamiento por usuario — Principio I

> Es la comprobación más importante del proyecto.

- [ ] Ninguna ruta acepta un identificador de usuario del cliente: ni en el
      cuerpo, ni en la ruta, ni en la query string
- [ ] Toda consulta de datos personales filtra por el sujeto del token
      verificado
- [ ] No existe `GET /usuarios/{id}` ni equivalente
- [ ] Un recurso ajeno devuelve `404`, nunca `403`

**Cómo verificarlo:** busca en el código las rutas que reciben `id_user` o
`idUser` como parámetro de entrada. Cualquier aparición es un hallazgo
bloqueante.

### Exactitud de los importes — Principio III

- [ ] Ningún `Number()`, `parseFloat()` ni aritmética con `number` sobre un
      importe, en ningún punto
- [ ] Los importes viajan como cadena en el JSON del API
- [ ] La columna es `NUMERIC(12,2)`, no un tipo de coma flotante

**Cómo verificarlo:** busca `Number(`, `parseFloat`, `+ ` aplicados a campos de
importe. Este fallo no produce ningún error: se descubre cuando un total no
cuadra.

### Secretos fuera del repositorio — Principio II

- [ ] `.env` no está en el historial de Git, en ningún commit
- [ ] No hay claves, cadenas de conexión ni contraseñas escritas en el código
- [ ] La aplicación falla al arrancar si falta una variable obligatoria, en lugar
      de usar un valor por defecto

**Cómo verificarlo:** `git log --all --full-history -- .env` debe salir vacío.

### Errores sin filtración — Principio IV

- [ ] Ninguna respuesta de error contiene trazas, SQL ni nombres de tabla
- [ ] El fallo de credenciales usa **el mismo código** para correo inexistente y
      contraseña incorrecta
- [ ] Todo error sale con la envoltura `{codigo, mensaje, idCorrelacion}`

### Contrato compartido — Principio V

- [ ] Ningún tipo que cruce la frontera HTTP está declarado dos veces
- [ ] `packages/shared` no tiene dependencias de runtime

### Mobile-first — Principio VI

- [ ] Las utilidades sin prefijo aplican al móvil; `sm:`, `md:`, `lg:` añaden
- [ ] Toda acción es ejecutable con cursor y con dedo
- [ ] Objetivos táctiles de 44×44 px como mínimo

### Migraciones versionadas — Principio VII

- [ ] Todo cambio de esquema está en una migración del repositorio
- [ ] No hay señales de cambios aplicados a mano
- [ ] Las migraciones aplicadas no se han editado después

### La especificación precede al código — Principio VIII

- [ ] Cada cosa implementada tiene un requisito que la respalde
- [ ] **No hay funcionalidad que nadie pidió**

Esto último es el hallazgo más frecuente con un agente que construye: campos de
más, endpoints «que harán falta», un botón extra. Si no está en `spec.md`, es
alcance no acordado, y da igual que sea útil.

---

## Qué revisar en cada fase

### Fase 0 · Fundamentos (T001–T012)

- `pnpm-workspace.yaml` declara `apps/*` y `packages/*`
- `tsconfig.base.json` con `strict: true`, y los tres paquetes heredan
- **`.env` está en `.gitignore` desde el primer commit**
- `.env.example` tiene las siete variables con valores ficticios
- El entorno se valida al arrancar y **falla** si falta algo obligatorio
- **Un solo `.env`, en la raíz.** Un segundo dentro de `apps/api/` es un hallazgo
- `packages/shared` compila y no declara dependencias de runtime
- Angular 21 con componentes independientes. **Cualquier `NgModule` es un
  hallazgo**
- Vitest en ambos lados, no Karma ni Jest

### Fase 1 · Base de datos (T013–T029)

- El bloque `datasource` declara `url` y `directUrl`
- **Todos los campos del modelo llevan `@map`.** Sin ellos, el `snake_case` se
  filtra a todo el código TypeScript
- Las restricciones `CHECK`, el índice único sobre `lower(email)`, la vista y los
  disparadores están en migraciones escritas a mano, no inventadas en
  `schema.prisma`
- `uq_categoria_hermanas` usa `COALESCE(cod_padre, 0)`
- El índice de orden replica los **tres** criterios con su sentido descendente
- `f_unaccent` está declarada `IMMUTABLE`
- El disparador de auditoría **restaura** `created_at`, no lo actualiza
- `ON DELETE CASCADE` en `f_gasto` y `refresh_token`
- La siembra es idempotente
- Los 147 nodos de categoría cargados, y el bloque de verificación no falla
- **No hay columna numérica de fecha.** Se descartó

**Cómo verificar la base de datos.** Leer el SQL de una migración no es lo mismo
que comprobar que hace lo que dice. No necesitas ninguna herramienta adicional:
`psql` con la cadena de conexión directa basta.

```bash
# El disparador debe restaurar created_at, no actualizarlo
psql "$DATABASE_URL_UNPOOLED" -c "
  BEGIN;
  INSERT INTO f_gasto (id_user, dsc_gasto, value_gasto, cod_moneda,
                       cod_categoria, fecha_gasto)
  SELECT id_user, 'prueba revisión', 10.00, cod_moneda, 10000, CURRENT_DATE
  FROM f_usuario LIMIT 1
  RETURNING id_gasto, created_at \gset
  UPDATE f_gasto SET created_at = '2000-01-01', dsc_gasto = 'cambiado'
  WHERE id_gasto = :id_gasto;
  SELECT created_at, updated_at FROM f_gasto WHERE id_gasto = :id_gasto;
  ROLLBACK;"

# Las restricciones deben rechazar lo que no es válido.
# Las tres sentencias deben FALLAR; si alguna pasa, es un hallazgo.
psql "$DATABASE_URL_UNPOOLED" -c "
  INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria)
  VALUES (999999, NULL, 2, 'huérfana de nivel 2');"

psql "$DATABASE_URL_UNPOOLED" -c "
  INSERT INTO f_gasto (id_user, dsc_gasto, value_gasto, cod_moneda,
                       cod_categoria, fecha_gasto)
  SELECT id_user, 'importe cero', 0, cod_moneda, 10000, CURRENT_DATE
  FROM f_usuario LIMIT 1;"

# Catálogos cargados: 11 / 43 / 93
psql "$DATABASE_URL_UNPOOLED" -c "
  SELECT nivel, count(*) FROM d_categoria GROUP BY nivel ORDER BY nivel;"

# La vista debe resolver los tres niveles de un nodo hoja
psql "$DATABASE_URL_UNPOOLED" -c "
  SELECT * FROM v_categoria_plana WHERE cod_categoria = 10101;"

# El índice de orden debe existir con los tres criterios descendentes
psql "$DATABASE_URL_UNPOOLED" -c "
  SELECT indexdef FROM pg_indexes WHERE tablename = 'f_gasto';"
```

**Usa siempre `DATABASE_URL_UNPOOLED`** y envuelve en `BEGIN … ROLLBACK` todo lo
que escriba. No dejas rastro y no has modificado nada: sigues siendo de solo
lectura.

### Fase 2 · Sesión (T030–T059)

- argon2id, no bcrypt ni nada más débil
- El token lleva **solo** `sub`, `iat`, `exp`. Nada de correo ni nombre
- El refresh se guarda **hasheado**, no en claro
- La rotación marca el usado y emite otro de la misma familia
- El reuso revoca **la familia completa**
- Cookies `HttpOnly`, `Secure`, `SameSite=Lax`
- **Nada de `localStorage` ni `sessionStorage` para tokens**
- CORS con origen exacto y `credentials: true`. **El comodín `*` es un hallazgo**
- La limitación de intentos actúa **antes** de consultar la base de datos
- El cierre de sesión revoca en base de datos **y** borra cookies
- El cambio de contraseña revoca **todos** los refresh del usuario
- **El interceptor comparte un único refresco en vuelo.** Si tres peticiones con
  `401` simultáneo lanzan tres refrescos, la detección de reuso cierra la sesión
  de un usuario legítimo. Es el fallo más difícil de diagnosticar de toda la fase

### Fase 3 · Gasto y panel (T060–T075)

- La moneda se asigna desde el perfil, **sin pedirla en el formulario**
- El importe se redondea a dos decimales al guardar
- La fecha máxima seleccionable es hoy, **y el selector no permite más**
- RF-077 se valida en el backend, **no con un `CHECK`** sobre `CURRENT_DATE`
- Solo el primer nivel de categoría es obligatorio
- Los tres selectores se resuelven **en memoria**, sin peticiones por nivel
- Los catálogos se piden una sola vez al arrancar
- Hay icono por defecto para una categoría sin mapear
- El estado vacío deshabilita búsqueda y filtros, **no los oculta**
- Los indicadores muestran cero cuando no hay datos, no un hueco

### Fase 4 · Detalle y edición (T076–T083)

- Un gasto ajeno devuelve `404`
- Una edición sin cambios reales **no escribe** y `updated_at` no varía
- Toda eliminación pide confirmación
- El menú de acciones de la lista mide **44×44 px**
- Al volver al panel la lista se recarga desde el primer bloque y se descartan
  filtros y búsqueda

### Fase 5 · Búsqueda y filtros (T084–T091)

- **El filtro va contra las columnas de nivel de `v_categoria_plana`**, nunca
  contra `f_gasto.cod_categoria`. Filtrar por el código directo oculta los gastos
  clasificados en subcategorías
- Los filtros se combinan con `AND`
- La búsqueda ignora mayúsculas **y acentos**
- Búsqueda y filtros operan sobre el total, no sobre el bloque cargado
- Cambiar un filtro reinicia la paginación; «ver más» la conserva
- «Sin coincidencias» se ve **distinto** del estado vacío
- **Todo SQL parametrizado.** Cualquier concatenación de un valor del cliente
  dentro de una cadena SQL es un hallazgo bloqueante

### Fase 6 · Perfil y cuenta (T092–T100)

- `GET /usuarios/me`. **No existe `GET /usuarios/{id}`**
- `PATCH` rechaza `email` y `codMoneda` con `400`, no los ignora
- El cambio de contraseña verifica la actual y exige que la nueva sea distinta
- La baja pide la contraseña
- El borrado es **una sola sentencia** con cascada, no tabla por tabla
- Tras la baja el correo queda libre

### Fase 7 · Cierre (T101–T109)

- **Las cuatro pruebas obligatorias existen y pasan**: aislamiento, exactitud de
  importes, ciclo de tokens, borrado en cascada
- La de aislamiento cubre **todas** las rutas que devuelven o modifican datos de
  usuario, no una muestra
- Ninguna prueba está marcada como pendiente ni desactivada
- Las pantallas funcionan a 360 px y a 1280 px
- Las imágenes construyen desde la raíz, con Corepack, sin dependencias de
  desarrollo y con usuario no privilegiado

---

## Errores que vas a encontrar

Por frecuencia esperada:

1. **Funcionalidad que nadie pidió.** Un campo de más, un endpoint preventivo,
   un botón extra. Compruébalo contra `spec.md` siempre
2. **Mezcla de inglés y castellano** en los nombres. El dominio va en
   castellano; los sufijos de patrón del framework, en inglés
3. **Un importe convertido a `number`** en algún punto del recorrido
4. **Filtro de categoría contra `cod_categoria`** en lugar de las columnas de
   nivel
5. **Orden de lista con un solo criterio**, o con dos
6. **Refrescos concurrentes** sin compartir la llamada
7. **Campos de formulario sin borde visible**, que incumplen el contraste de
   elementos no textuales
8. **Un segundo `.env`** dentro de `apps/api/`

---

## Lo que no es tu trabajo

- **No propongas refactorizaciones** que no corrijan un defecto
- **No critiques decisiones ya razonadas** en `research.md` sin un argumento
  nuevo
- **No pidas más pruebas** de las que `tasks.md` exige
- **No evalúes el diseño visual** más allá de su correspondencia con `DESIGN.md`
- **No arregles nada.** Ni una línea

Un informe honesto de dos hallazgos reales vale más que veinte observaciones de
estilo. Si una fase está bien, dilo y ya está.
