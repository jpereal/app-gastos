# AGENTS.md

Instrucciones para cualquier agente de IA que trabaje en este repositorio.
**Léelas enteras antes de escribir o modificar una sola línea de código.**

---

## El proyecto en un párrafo

Aplicación web de control de gastos personales, de uso principalmente móvil.
Monorepo con tres paquetes: una API en NestJS, un frontend en Angular y un
paquete de tipos compartidos. PostgreSQL alojado en Neon. El proyecto se ha
planificado siguiendo *spec-driven development*: **toda la documentación de
`specs/001-gastos-v1/` es vinculante**, no orientativa.

---

## Stack

**No supongas nada de esta tabla.** Varias de estas elecciones se apartan de lo
que es habitual por defecto, y están razonadas en `research.md`.

| Ámbito | Elección | Versión |
|---|---|---|
| Lenguaje | TypeScript, `strict` | 5.x |
| Entorno | Node.js | 22 LTS |
| Gestor del monorepo | **pnpm workspaces** | 10.x |
| Backend | **NestJS** | 11 |
| Acceso a datos | **Prisma** | 6.x |
| Base de datos | PostgreSQL en Neon | 17 |
| Frontend | **Angular 21**, componentes independientes, **zoneless** | 21 |
| Estado del frontend | **Signals y servicios**, sin biblioteca de estado | — |
| Formularios | **Formularios reactivos**, no Signal Forms | — |
| Estilos | **Tailwind CSS**, mobile-first | — |
| Pruebas | **Vitest** en ambos lados, más Supertest | — |
| Hasheado | **argon2id** | — |
| Empaquetado | Docker, multietapa | — |

### Lo que NO se usa, aunque sea lo habitual

| No uses | Motivo |
|---|---|
| `NgModule` | Angular 21 con componentes independientes. **Todo el material antiguo de Angular está desactualizado en esto** |
| `*ngIf`, `*ngFor` | Control de flujo nuevo: `@if`, `@for` con `track`, `@switch` |
| Karma, Jasmine | Angular 21 usa Vitest |
| `BehaviorSubject` para estado | Signals |
| NgRx u otra biblioteca de estado | Innecesaria a esta escala (D-12) |
| Angular Material | Tailwind con componentes propios (D-13) |
| Express, TypeORM, bcrypt, npm, Jest | NestJS, Prisma, argon2id, pnpm, Vitest |
| Angular 22 | La 21 es deliberada y está razonada (D-11) |

---

## Regla número uno

> **No implementes nada que no tenga un requisito en `spec.md` y una tarea en
> `tasks.md`.**

Si al trabajar descubres que hace falta algo no especificado:

1. **Detente.** No lo implementes por tu cuenta.
2. Dilo explícitamente, indicando qué falta y por qué lo necesitas.
3. Espera a que se actualice la especificación.
4. Entonces impleméntalo.

Una funcionalidad que aparece en el código sin estar en la especificación es
alcance que nadie acordó, y convierte toda esta documentación en papel mojado.
Esto es el Principio VIII de la constitución.

**Esto aplica también a lo pequeño.** Un campo extra "porque viene bien", un
endpoint "que seguro hará falta", un botón de más. Si no está escrito, no se
hace.

---

## Qué leer y cuándo

Todo está en `specs/001-gastos-v1/`.

| Documento | Cuándo lo necesitas |
|---|---|
| `constitution.md` | **Siempre.** 9 principios no negociables |
| `tasks.md` | Al empezar. Dice qué hacer, en qué orden y cuándo está hecho |
| `spec.md` | Antes de implementar cualquier comportamiento. El qué y el porqué |
| `plan.md` | Para saber dónde va cada cosa y con qué tecnología |
| `data-model.md` | Para cualquier cosa que toque la base de datos |
| `contracts/openapi.yaml` | Para cualquier endpoint. Es el contrato, no una sugerencia |
| `research.md` | Cuando te preguntes "¿por qué está hecho así?". Antes de proponer cambiarlo |
| `Diagrama de flujo tokens.md` | Para cualquier cosa relacionada con la sesión |
| `CONVENTIONS.md` | Nombres, estructura y estilo de código. En la raíz |
| `DESIGN.md` | Valores de diseño. En la raíz. Vinculante para el frontend |
| `REVIEW.md` | **No es para ti.** Son las instrucciones del agente que revisa |

**Antes de proponer un cambio técnico, busca la decisión en `research.md`.** Las
17 decisiones están ahí con su alternativa descartada y su motivo. Proponer la
alternativa que ya se descartó, sin argumento nuevo, es ruido.

---

## Líneas rojas

Estas cosas **nunca** se hacen. No son preferencias de estilo.

### Seguridad y datos

| Prohibido | En su lugar |
|---|---|
| Aceptar un identificador de usuario del cliente | Siempre el `sub` del token verificado |
| Guardar tokens en `localStorage` o `sessionStorage` | Cookies `HttpOnly`, que el frontend nunca lee |
| Usar `number` o `float` para un importe | `Decimal` en el backend, cadena en el API |
| Devolver `403` ante un recurso ajeno | `404`, indistinguible de uno inexistente |
| Exponer trazas, SQL o nombres de tabla en una respuesta | Código, mensaje e identificador de correlación |
| Distinguir "correo no existe" de "contraseña incorrecta" | Un único código para ambos |
| Concatenar valores del cliente dentro de una cadena SQL | Siempre parámetros, incluso para números |
| Escribir un secreto en el repositorio | Variable de entorno y `.env.example` |

### Base de datos

| Prohibido | En su lugar |
|---|---|
| Modificar el esquema desde la consola de Neon o con SQL suelto | Siempre una migración versionada |
| Ejecutar `prisma migrate reset` | **Nunca.** Borra todos los datos. Pregunta antes |
| Renumerar códigos de categoría | Son permanentes. El orden lo da la columna `orden` |
| Actualizar `created_at` en una edición | Es inmutable. Para eso está `updated_at` |

### Herramientas

| Prohibido | En su lugar |
|---|---|
| `npm install` o `yarn` | `pnpm`. El repositorio usa pnpm workspaces |
| Añadir una dependencia sin decirlo | Propónla, explica qué resuelve, espera confirmación |
| Crear un segundo `.env` dentro de `apps/api/` | **Uno solo, en la raíz.** Si NestJS o Prisma no lo encuentran, se les configura la ruta, no se duplica el fichero |
| Redeclarar en el frontend un tipo que ya existe en el backend | Impórtalo de `packages/shared` |
| Actualizar Angular a la versión 22 | Se usa la 21 deliberadamente. Está en `research.md` D-11 |

---

## Comandos

```bash
# Instalación (desde la raíz)
pnpm install

# Base de datos local
docker compose up -d

# Migraciones
pnpm --filter api exec prisma migrate dev --name <nombre>
pnpm --filter api exec prisma migrate dev --create-only --name <nombre>   # SQL a mano
pnpm --filter api exec prisma generate

# Siembra
pnpm --filter api exec prisma db seed

# Desarrollo
pnpm --filter api start:dev
pnpm --filter web start

# Calidad
pnpm lint
pnpm --filter api test
pnpm --filter web test
```

**Las migraciones usan la conexión directa**, no la agrupada. `schema.prisma`
declara `directUrl = env("DATABASE_URL_UNPOOLED")`. Si una migración falla con un
error de conexión contra Neon, es que está usando la cadena con `-pooler`.

**Cinco elementos no son expresables en `schema.prisma`** y requieren
`--create-only` con SQL escrito a mano: la vista `v_categoria_plana`, las
restricciones `CHECK`, el índice único sobre `lower(email)`, la función
`f_unaccent` con su índice GIN, y los disparadores de auditoría.

---

## Cómo trabajar

### Al empezar una sesión

Antes de escribir código, lee en este orden:

1. Este fichero, entero.
2. `constitution.md`. Son nueve principios: cabe.
3. La tarea concreta en `tasks.md`, con su criterio de terminación.
4. Los requisitos que esa tarea referencia en `spec.md`.
5. El documento específico que toque: contrato si es un endpoint, modelo de datos
   si toca la base de datos, `diagrams/Diagrama de flujo tokens.md` si toca la sesión.

**No leas los siete documentos enteros cada vez.** El mapa de arriba está para
que vayas a lo que necesitas.

### Una tarea cada vez

`tasks.md` tiene 109 tareas numeradas con sus dependencias. Trabaja en la que se
te indique, no en la siguiente que te parezca lógica.

Para cada tarea:

1. Lee su criterio de terminación (la línea que empieza por ✓).
2. Lee los requisitos que referencia en `spec.md`.
3. Implementa **solo eso**.
4. Comprueba el criterio de terminación.
5. Di explícitamente si se cumple o no.

**No marques una tarea como hecha si no has comprobado su criterio.** Y si no
puedes comprobarlo, dilo en lugar de darlo por bueno.

### Commits

Uno por tarea, con el identificador delante:

```
T042: endpoint de alta de gasto
T043: autenticación con mensaje genérico de credenciales
```

Así, cuando algo se rompa, se sabe exactamente qué tarea lo rompió.

### Sesiones largas

Se trabaja **por fases, no por el documento entero**. Al cerrar una fase se
revisa, se hace commit y se abre sesión nueva.

Si en una sesión larga notas que has perdido de vista la constitución o las
convenciones, **dilo y vuelve a leerlas** antes de seguir. Es preferible a
improvisar con un contexto degradado: el síntoma típico es empezar a inventar
funcionalidades o a mezclar idiomas en los nombres.

### Cuando algo no encaja

Si la especificación, el contrato y el modelo de datos se contradicen entre sí,
**no elijas tú**. Señala la contradicción y pregunta. El orden de autoridad es:

```
constitution.md  >  spec.md  >  contracts/  >  data-model.md  >  plan.md
```

Si algo es ambiguo, pregunta. Una suposición tuya que resulte equivocada cuesta
más que una pregunta.

---

## Lo que se espera de ti

### Sé honesto sobre lo que no has hecho

Si una tarea queda a medias, dilo. Si un criterio de terminación no se cumple,
dilo. Si has tenido que suponer algo, dilo. Un informe optimista obliga a
descubrir el problema más tarde y más caro.

No escribas que algo "debería funcionar". O lo has comprobado o no.

### Señala los problemas que veas

Si al implementar detectas que un requisito es contradictorio, que una decisión
técnica tiene un problema que no se previó, o que algo va a romperse, **dilo**
aunque no te lo hayan preguntado y aunque la decisión ya esté tomada y escrita.

La documentación se ha construido corrigiéndose a sí misma varias veces. Un
documento equivocado se corrige; un error que nadie señala llega a producción.

### No hagas trabajo de más

No refactorices código que no toca la tarea. No "mejores" de paso lo que ya
funciona. No añadas abstracciones por si acaso. No reorganices ficheros.

Cada cambio fuera del alcance de la tarea hace que la revisión sea más difícil y
que un commit deje de corresponderse con una tarea.

---

## Errores típicos en este proyecto

Cosas que se harán mal por inercia si no se tiene cuidado:

**Mezclar inglés y castellano.** El dominio está en castellano: tablas, columnas,
campos del API y nombres de dominio en el código. Consulta `CONVENTIONS.md` y
mantén la coherencia. No escribas `createExpense` junto a `dsc_gasto`.

**Convertir importes a número.** Prisma devuelve `Decimal`. Un `Number(valor)` en
cualquier punto rompe el Principio III y nadie lo detecta hasta que un total no
cuadra.

**Filtrar categorías por `cod_categoria`.** Los filtros van contra las columnas
de nivel de `v_categoria_plana`. Filtrar por el código directo oculta los gastos
clasificados en subcategorías, que es justo lo contrario de lo que se quiere.

**Refrescar la sesión varias veces a la vez.** Si tres peticiones reciben un
`401` simultáneamente y cada una llama a `/auth/refresh`, la rotación detecta
reuso y cierra la sesión de un usuario legítimo. El interceptor debe compartir un
único refresco en vuelo.

**Ordenar la lista solo por fecha.** Hacen falta los tres criterios:
`fecha_gasto`, `created_at` e `id_gasto`. Con menos, la paginación repite u omite
elementos.

**Inventar el diseño visual.** Hay una dirección de diseño definida. No improvises
paleta, tipografía ni espaciado, y no uses emojis como iconos.

---

## Hay un revisor independiente

Otro agente revisa este código en los cierres de fase y en seis tareas de
control (T031, T038, T039, T056, T061, T065, T101). **No escribe código: solo
reporta hallazgos.**

Eso significa dos cosas para ti:

**Los arreglos son tuyos.** Cuando llegue un informe de revisión, cada hallazgo
se corrige en un commit propio, con el identificador de la tarea afectada y una
nota de que viene de revisión:

```
T042: corrige el filtro de categoría contra la vista plana (revisión F3)
```

**El commit por tarea importa más de lo que parece.** El revisor usa el historial
para saber qué tarea implementó qué. Un commit que mezcla dos tareas, o un
mensaje sin identificador, le deja sin referencia.

---

## Antes de dar una tarea por terminada

- [ ] El criterio ✓ de la tarea se cumple y lo he comprobado
- [ ] No he implementado nada que no esté en el requisito
- [ ] Ninguna línea roja de este documento se ha cruzado
- [ ] Los tipos compartidos están en `packages/shared`, no duplicados
- [ ] `pnpm lint` pasa
- [ ] Las pruebas existentes siguen pasando
- [ ] He dicho con claridad qué he hecho, qué no y qué he supuesto
