# Modelo de datos — App de Control de Gastos, V1

**Feature:** `001-gastos-v1`
**Versión:** 1.4.0
**Fecha:** 2026-09-28
**Documentos de referencia:** `spec.md` v1.4.0, `plan.md` v1.5.0, `research.md` v1.3.0

> **Cambios en 1.4.0** — Se añade el bloque `datasource` con `directUrl`
> (apartado 10): Neon requiere una conexión directa para migrar.
>
> **Cambios en 1.3.0** — Corregido el extracto de Prisma: los campos van en
> `camelCase` con `@map` por columna. La versión anterior solo mapeaba el nombre
> de la tabla, lo que habría filtrado `snake_case` a todo el código TypeScript.
>
> **Cambios en 1.2.0** — Se elimina la columna `icono` de `d_categoria`: el
> icono es presentación y vive en el frontend (D-17). Se incorpora el catálogo
> de categorías ya definido, con su esquema de códigos.
>
> **Cambios en 1.1.0** — Se elimina `idx_gasto_usuario_categoria`: el índice de
> ordenación cubre el filtro por categoría con mejor plan de ejecución (apartado
> 5.3). Se amplía el apartado 6 con el análisis de por qué la vista no se
> materializa.

---

> **Nota sobre este documento.** Recoge el esquema completo: tablas, tipos,
> claves, restricciones, índices, vistas, disparadores y cascadas. Las
> justificaciones de las decisiones de modelado están en `research.md`
> (D-05 a D-08, D-15, D-16).
>
> Todo lo que aparece aquí se materializa como migración versionada. La base de
> datos no se modifica nunca por fuera de una migración (`plan.md`, apartado 5).

---

## 1. Convenciones

| Convención | Regla |
|---|---|
| Nomenclatura | `snake_case` en minúscula, siempre. PostgreSQL pliega a minúscula todo identificador sin comillas, de modo que `F_Usuarios` acabaría siendo `f_usuarios` igualmente |
| Prefijos | `f_` para tablas de hechos, `d_` para catálogos, `v_` para vistas |
| Idioma | Castellano en nombres de tabla y columna, acorde con el supuesto S-05 |
| Singular | Nombres de tabla en singular: `f_gasto`, no `f_gastos` |
| Claves primarias | `UUID` donde el valor es visible o enumerable; `BIGSERIAL` / autoincremental donde no lo es |
| Fechas | `DATE` para fechas de negocio, `TIMESTAMPTZ` para auditoría (D-06) |
| Importes | `NUMERIC(12,2)`, nunca coma flotante (D-05, Principio III) |
| Códigos de catálogo | Estándares ISO donde existen (D-16) |

---

## 2. Extensiones requeridas

```sql
CREATE EXTENSION IF NOT EXISTS unaccent;   -- Búsqueda insensible a acentos (RF-065)
CREATE EXTENSION IF NOT EXISTS pg_trgm;    -- Índice de búsqueda por similitud
```

`gen_random_uuid()` no requiere extensión: forma parte del núcleo desde
PostgreSQL 13.

---

## 3. Diagrama de entidades

```mermaid
erDiagram
    d_pais     ||--o{ f_usuario : "reside en"
    d_moneda   ||--o{ f_usuario : "opera en"
    d_sexo     ||--o{ f_usuario : "opcional"
    f_usuario  ||--o{ f_gasto : "registra (CASCADE)"
    f_usuario  ||--o{ refresh_token : "sesiones (CASCADE)"
    d_moneda   ||--o{ f_gasto : "foto historica"
    d_categoria ||--o{ f_gasto : "clasifica"
    d_categoria ||--o{ d_categoria : "cuelga de"

    f_usuario {
        uuid id_user PK
        text email UK
        text pass_hash
        text nombre
        text apellidos
        smallint cod_sexo FK
        char cod_pais FK
        char cod_moneda FK
        timestamptz fecha_registro
        timestamptz fecha_baja
        timestamptz updated_at
    }

    f_gasto {
        bigint id_gasto PK
        uuid id_user FK
        text dsc_gasto
        numeric value_gasto
        char cod_moneda FK
        int cod_categoria FK
        date fecha_gasto
        timestamptz created_at
        timestamptz updated_at
    }

    d_categoria {
        int cod_categoria PK
        int cod_padre FK
        smallint nivel
        text dsc_categoria
        smallint orden
        boolean activo
    }

    refresh_token {
        uuid id PK
        uuid id_user FK
        uuid id_familia
        text token_hash UK
        timestamptz expira_en
        timestamptz usado_en
        timestamptz revocado_en
    }

    d_pais {
        char cod_pais PK
        text dsc_pais
        boolean activo
    }

    d_moneda {
        char cod_moneda PK
        text dsc_moneda
        text simbolo
    }

    d_sexo {
        smallint cod_sexo PK
        text dsc_sexo
    }
```

---

## 4. Catálogos

### 4.1 · `d_pais`

```sql
CREATE TABLE d_pais (
  cod_pais  CHAR(2)  PRIMARY KEY,          -- ISO 3166-1 alfa-2
  dsc_pais  TEXT     NOT NULL,             -- En castellano
  activo    BOOLEAN  NOT NULL DEFAULT TRUE
);
```

El código ISO es la clave; no hay identificador numérico adicional (D-16). La
descripción va en castellano: `('ES', 'España')`, `('FR', 'Francia')`.

### 4.2 · `d_moneda`

```sql
CREATE TABLE d_moneda (
  cod_moneda  CHAR(3)  PRIMARY KEY,        -- ISO 4217
  dsc_moneda  TEXT     NOT NULL,           -- En castellano
  simbolo     TEXT     NOT NULL,           -- '€', '$', '£'
  activo      BOOLEAN  NOT NULL DEFAULT TRUE
);
```

`('EUR', 'Euro', '€')`, `('USD', 'Dólar estadounidense', '$')`.

El símbolo lo usa el frontend para formatear importes sin tener que mantener su
propia tabla de equivalencias.

**Supuesto de la V1:** todas las monedas del catálogo tienen dos decimales, acorde
con `NUMERIC(12,2)`. Monedas sin decimales, como el yen, quedarían fuera. Si
alguna vez entran, habrá que añadir una columna de decimales y revisar el
formateo.

### 4.3 · `d_sexo`

```sql
CREATE TABLE d_sexo (
  cod_sexo  SMALLINT  PRIMARY KEY,
  dsc_sexo  TEXT      NOT NULL
);
```

Valores: `(1, 'Mujer')`, `(2, 'Hombre')`, `(3, 'Otro')`.

**No existe un código para "prefiero no indicarlo".** Esa opción del formulario
se almacena como `NULL` en `f_usuario.cod_sexo` (RF-011). Un código específico
para la no respuesta añadiría una segunda forma de representar lo mismo, porque
`NULL` ya es la ausencia de dato.

**Tres valores, decidido expresamente.** Se valoró añadir «No binario» como
cuarto valor y se decidió mantener los tres. Ampliar el catálogo más adelante no
tiene coste: es una fila nueva en la siembra, sin cambio de esquema ni migración
de datos.

### 4.4 · `d_categoria`

```sql
CREATE TABLE d_categoria (
  cod_categoria  INT       PRIMARY KEY,
  cod_padre      INT       NULL REFERENCES d_categoria(cod_categoria),
  nivel          SMALLINT  NOT NULL,
  dsc_categoria  TEXT      NOT NULL,
  orden          SMALLINT  NOT NULL DEFAULT 0,
  activo         BOOLEAN   NOT NULL DEFAULT TRUE,

  CONSTRAINT chk_nivel CHECK (nivel BETWEEN 1 AND 3),

  CONSTRAINT chk_jerarquia CHECK (
    (nivel = 1 AND cod_padre IS NULL) OR
    (nivel > 1 AND cod_padre IS NOT NULL)
  )
);

CREATE UNIQUE INDEX uq_categoria_hermanas
  ON d_categoria (COALESCE(cod_padre, 0), lower(dsc_categoria));

CREATE INDEX idx_categoria_padre ON d_categoria (cod_padre);
```

Tabla autorreferenciada en lugar de tres columnas denormalizadas (D-07). La
jerarquía es de tres niveles fijos, no de profundidad libre, y por eso la vista
del apartado 6 se resuelve con autouniones y no con recursión.

`chk_jerarquia` impide los dos casos imposibles: una categoría de nivel 1 que
cuelgue de otra, y una de nivel 2 o 3 que sea huérfana.

`uq_categoria_hermanas` impide dos hermanas con la misma descripción, que
produciría un desplegable con dos entradas idénticas e indistinguibles.
`COALESCE(cod_padre, 0)` es necesario porque en SQL dos `NULL` no son iguales
entre sí, de modo que sin él la restricción no aplicaría a las categorías de
primer nivel.

`orden` controla la presentación en los desplegables, que no tiene por qué ser
alfabética.

**Limitación conocida.** Ninguna restricción declarativa garantiza que el nivel de
la categoría padre sea exactamente el nivel del hijo menos uno: eso exige mirar
otra fila y un `CHECK` no puede hacerlo. El riesgo es bajo porque el único
escritor de esta tabla es el script de siembra, que se revisa. Si llegara a
importar, se resuelve con un disparador de validación.

**El icono de categoría no está en la base de datos.** Se valoró una columna
`icono` en el primer nivel y se descartó: es presentación, no dato. El backend
nunca la leería, nunca filtraría por ella y solo la transportaría para que el
cliente la pintase. Vive como constante en el frontend, indexada por el código de
primer nivel (RF-051, D-17 de `research.md`).

**Contenido del catálogo: resuelto.** 147 nodos —11 de primer nivel, 43 de
segundo y 93 de tercero— definidos en `categorias_gastos.json` v1.0 y cargados
por `seed-categorias.sql`. Cierra la cuestión abierta CA-01 de `spec.md`.

El esquema de códigos es `cod = N1 × 10000 + N2 × 100 + N3`, con cada componente
entre 1 y 99. No puede haber solapamiento por construcción, y el propio código
implica el nivel y el padre:

| Comprobación | Nivel | Código del padre |
|---|---|---|
| `cod % 10000 = 0` | 1 | — |
| `cod % 100 = 0` | 2 | `cod - (cod % 10000)` |
| resto | 3 | `cod - (cod % 100)` |

Esa propiedad se usa como verificación al final de la siembra, no como sustituto
de `cod_padre`: la jerarquía la garantiza la clave foránea.

**Los códigos son permanentes y no se renumeran nunca.** Una categoría nueva de
primer nivel recibe el siguiente libre, con independencia de dónde deba aparecer
en el desplegable; la presentación la gobierna `orden`. Renumerar con gastos ya
apuntando a un código significaría corromper datos.

---

## 5. Tablas de hechos

### 5.1 · `f_usuario`

```sql
CREATE TABLE f_usuario (
  id_user         UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  email           TEXT         NOT NULL,
  pass_hash       TEXT         NOT NULL,
  nombre          TEXT         NOT NULL,
  apellidos       TEXT         NULL,
  cod_sexo        SMALLINT     NULL REFERENCES d_sexo(cod_sexo),
  cod_pais        CHAR(2)      NOT NULL REFERENCES d_pais(cod_pais),
  cod_moneda      CHAR(3)      NOT NULL REFERENCES d_moneda(cod_moneda),
  fecha_registro  TIMESTAMPTZ  NOT NULL DEFAULT now(),
  fecha_baja      TIMESTAMPTZ  NULL,
  updated_at      TIMESTAMPTZ  NOT NULL DEFAULT now(),

  CONSTRAINT chk_email_formato CHECK (email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  CONSTRAINT chk_nombre        CHECK (length(trim(nombre)) BETWEEN 1 AND 80),
  CONSTRAINT chk_apellidos     CHECK (apellidos IS NULL OR length(trim(apellidos)) <= 120)
);

CREATE UNIQUE INDEX uq_usuario_email ON f_usuario (lower(email));
```

**Clave primaria `UUID`.** El identificador de usuario no aparece en ninguna URL
(todas las rutas usan `me`), pero un entero secuencial revelaría el número total
de personas registradas y permitiría enumerarlas si alguna vez se filtrara.

**Unicidad por índice funcional, no por restricción de columna.**
`uq_usuario_email` se construye sobre `lower(email)`, lo que satisface RF-015 en
el motor y no solo en el backend. Con una restricción `UNIQUE` corriente,
`Ana@correo.com` y `ana@correo.com` serían dos cuentas distintas si el backend se
olvidara de normalizar.

**`pass_hash` guarda un hash, no un cifrado** (D-09). El nombre de la columna es
deliberado: `pass` invitaba a confundirlos.

**Apellidos en un solo campo y nullable.** Unificar los dos apellidos evita
asumir la convención española, y permitir `NULL` admite a quien tiene un solo
nombre.

**`fecha_baja` existe pero está inactiva en V1** (RN-011). Nadie escribe nunca en
ella porque la única baja disponible es el borrado definitivo. Se crea para no
migrar en V2, cuando se incorpore la baja lógica.

**No hay `created_at`** porque `fecha_registro` cumple esa función y duplicarla
sería tener el mismo dato dos veces con dos nombres.

### 5.2 · `f_gasto`

```sql
CREATE TABLE f_gasto (
  id_gasto       BIGSERIAL    PRIMARY KEY,
  id_user        UUID         NOT NULL REFERENCES f_usuario(id_user) ON DELETE CASCADE,
  dsc_gasto      TEXT         NOT NULL,
  value_gasto    NUMERIC(12,2) NOT NULL,
  cod_moneda     CHAR(3)      NOT NULL REFERENCES d_moneda(cod_moneda),
  cod_categoria  INT          NOT NULL REFERENCES d_categoria(cod_categoria),
  fecha_gasto    DATE         NOT NULL,
  created_at     TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ  NOT NULL DEFAULT now(),

  CONSTRAINT chk_importe_positivo CHECK (value_gasto > 0),
  CONSTRAINT chk_descripcion      CHECK (length(trim(dsc_gasto)) BETWEEN 1 AND 120)
);
```

**Los tres campos de fecha y para qué sirve cada uno:**

| Campo | Quién lo escribe | Función |
|---|---|---|
| `fecha_gasto` | La persona usuaria | Cuándo ocurrió el gasto. Alimenta indicadores y filtros |
| `created_at` | El sistema, en el `INSERT` | **Inmutable.** Desempata el orden de la lista |
| `updated_at` | El sistema, en cada `UPDATE` | Auditoría |

No existe ninguna columna de fecha en formato numérico: se valoró y se descartó
porque ninguna consulta de la V1 la usaría (D-06).

**`created_at` es inmutable y eso importa.** Forma parte del criterio de
ordenación (RF-050). Si se actualizara al editar, un gasto saltaría de posición
en la lista cada vez que se corrige una errata, y con dos bloques cargados
reordenaría el conjunto bajo los pies de la paginación. Se protege con el
disparador del apartado 7.

**`cod_moneda` no es redundante** aunque en la V1 siempre coincida con la del
perfil. Es una fotografía histórica: si en V2 se permite cambiar de moneda, los
gastos antiguos conservan aquella con la que se registraron y el pasado no se
reescribe (D-08).

**Importe en `NUMERIC(12,2)`, nunca coma flotante** (D-05, Principio III). El tope
de 12 dígitos admite hasta 9.999.999.999,99, sobrado para gasto personal.

**RF-077 no se valida con una restricción.** La prohibición de fechas futuras se
aplica en el backend, no con `CHECK (fecha_gasto <= CURRENT_DATE)`. El motivo es
que `CURRENT_DATE` no es inmutable: una fila válida al insertarse dejaría de
cumplir la restricción con el paso del tiempo, y una restauración de copia de
seguridad podría fallar al revalidar filas antiguas contra la fecha de hoy.

### 5.3 · Índices de `f_gasto`

```sql
-- Consulta principal: lista paginada de una persona (RF-050 a RF-058)
CREATE INDEX idx_gasto_usuario_orden
  ON f_gasto (id_user, fecha_gasto DESC, created_at DESC, id_gasto DESC);

-- Búsqueda textual insensible a acentos (RF-065)
CREATE FUNCTION f_unaccent(TEXT) RETURNS TEXT AS
  $$ SELECT public.unaccent('public.unaccent'::regdictionary, $1) $$
  LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE;

CREATE INDEX idx_gasto_busqueda
  ON f_gasto USING gin (f_unaccent(lower(dsc_gasto)) gin_trgm_ops);
```

> Se cualifican el esquema y el diccionario para que la función no dependa del
> `search_path`, requisito para declararla `IMMUTABLE` con seguridad.

**`idx_gasto_usuario_orden` replica exactamente el `ORDER BY` de la consulta de
lista**, incluyendo el sentido descendente de cada columna. Es el índice más
importante del esquema: sin él, cada "ver más" ordena la tabla entera.

**La función envoltorio no es un capricho.** `unaccent()` está declarada como
`STABLE`, no como `IMMUTABLE`, y PostgreSQL no permite indexar expresiones que no
sean inmutables. La envoltura declara explícitamente el diccionario y marca la
función como inmutable, que es el procedimiento documentado para poder construir
el índice.

Para el volumen esperado (S-03), el índice de búsqueda es prescindible en la V1 y
un recorrido secuencial bastaría. Se incluye porque crearlo ahora cuesta lo mismo
que después y evita una degradación silenciosa.

**No existe un índice específico para el filtro por categoría**, y la ausencia es
deliberada. Se valoró uno sobre `(id_user, cod_categoria)` y se descartó al
analizar los dos planes posibles:

| Plan | Cómo procede | Coste |
|---|---|---|
| Con `idx_gasto_usuario_orden` | Recorre los gastos ya ordenados, descarta los de otra categoría y **se detiene al reunir 20** | No ordena |
| Con un índice de categoría | Localiza rápido las filas, pero las obtiene **desordenadas** | Debe ordenarlas antes de aplicar el límite |

Con `LIMIT 20` siempre presente y el volumen del supuesto S-03, el primer plan
gana en la práctica: descartar filas al vuelo sale más barato que ordenar el
conjunto. Un índice que el planificador no elige es coste puro, porque hay que
mantenerlo en cada escritura.

Si `EXPLAIN ANALYZE` mostrara algún día que el filtro por categoría degrada, se
añade en una migración de dos líneas. Añadir un índice tarde es barato; mantener
uno inútil desde el principio, no.

### 5.4 · `refresh_token`

```sql
CREATE TABLE refresh_token (
  id           UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  id_user      UUID         NOT NULL REFERENCES f_usuario(id_user) ON DELETE CASCADE,
  id_familia   UUID         NOT NULL,
  token_hash   TEXT         NOT NULL,
  expira_en    TIMESTAMPTZ  NOT NULL,
  usado_en     TIMESTAMPTZ  NULL,
  revocado_en  TIMESTAMPTZ  NULL,
  created_at   TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX uq_refresh_hash    ON refresh_token (token_hash);
CREATE INDEX        idx_refresh_user   ON refresh_token (id_user);
CREATE INDEX        idx_refresh_familia ON refresh_token (id_familia);
```

**El token se guarda hasheado**, por el mismo motivo que la contraseña: quien
obtuviera acceso de lectura a la tabla no podría suplantar ninguna sesión.

**`id_familia` es lo que hace posible la detección de reuso.** Todos los tokens
que descienden de un mismo inicio de sesión comparten familia. Al refrescar, se
marca `usado_en` en el token entrante y se emite otro de la misma familia. Si
llega uno que ya tiene `usado_en`, significa que alguien conserva una copia: se
revoca la familia completa (D-10).

**Tres estados, tres columnas:**

| Situación | `usado_en` | `revocado_en` |
|---|---|---|
| Vigente | `NULL` | `NULL` |
| Rotado con normalidad | con valor | `NULL` |
| Revocado | indiferente | con valor |

**Limpieza.** Los tokens caducados no se borran solos. **Está previsto** un
proceso periódico que elimine los que lleven más de 30 días vencidos. No
existe en la V1 —la tabla crece despacio y las consultas usan el índice
único del hash— y está registrado como deuda técnica (`plan.md`, anexo A,
EM-022). Conviene que exista antes de abrir el sistema.

---

## 6. Vista `v_categoria_plana`

Convierte la tabla autorreferenciada en la tabla plana de nueve columnas que
resulta cómoda para consultar y filtrar (D-07). Se resuelve con dos autouniones
—padre y abuelo— porque la profundidad es fija.

```sql
CREATE VIEW v_categoria_plana AS
SELECT
  c.cod_categoria,
  c.nivel,
  c.activo,

  CASE c.nivel WHEN 1 THEN c.cod_categoria
               WHEN 2 THEN p1.cod_categoria
               ELSE        p2.cod_categoria END AS cod_categoria_n1,
  CASE c.nivel WHEN 1 THEN c.dsc_categoria
               WHEN 2 THEN p1.dsc_categoria
               ELSE        p2.dsc_categoria END AS dsc_categoria_n1,

  CASE c.nivel WHEN 2 THEN c.cod_categoria
               WHEN 3 THEN p1.cod_categoria END AS cod_categoria_n2,
  CASE c.nivel WHEN 2 THEN c.dsc_categoria
               WHEN 3 THEN p1.dsc_categoria END AS dsc_categoria_n2,

  CASE c.nivel WHEN 3 THEN c.cod_categoria END AS cod_categoria_n3,
  CASE c.nivel WHEN 3 THEN c.dsc_categoria END AS dsc_categoria_n3

FROM d_categoria c
LEFT JOIN d_categoria p1 ON p1.cod_categoria = c.cod_padre     -- padre
LEFT JOIN d_categoria p2 ON p2.cod_categoria = p1.cod_padre;   -- abuelo
```

### Ejemplo

Con este contenido en `d_categoria`:

| cod | padre | nivel | descripción |
|---|---|---|---|
| 20000 | — | 1 | Alimentación |
| 20100 | 20000 | 2 | Supermercado |
| 20101 | 20100 | 3 | Frutas y verduras |

La vista devuelve:

| cod_categoria | nivel | activo | cod_categoria_n1 | dsc_categoria_n1 | cod_categoria_n2 | dsc_categoria_n2 | cod_categoria_n3 | dsc_categoria_n3 |
|---|---|---|---|---|---|---|---|---|
| 20000 | 1 | true | 20000 | Alimentación | — | — | — | — |
| 20100 | 2 | true | 20000 | Alimentación | 20100 | Supermercado | — | — |
| 20101 | 3 | true | 20000 | Alimentación | 20100 | Supermercado | 20101 | Frutas y verduras |

### Por qué los filtros van contra la vista

Una categoría de nivel 1 es su propio `cod_categoria_n1`. Esa es la propiedad que
hace funcionar RN-013: un gasto clasificado en "Frutas y verduras" y otro
clasificado directamente en "Alimentación" comparten el mismo `cod_categoria_n1`,
de modo que **ambos aparecen al filtrar por Alimentación**.

Filtrar en cambio por `f_gasto.cod_categoria = 20000` devolvería solo el segundo, y
ocultaría precisamente los gastos que alguien se molestó en clasificar con más
detalle (RF-062).

### Por qué la vista no se materializa

Es una **vista normal**, no materializada. Conviene precisar qué significa: la
vista existe en la base de datos como objeto y se consulta igual que una tabla,
pero **no guarda filas propias**. Es una consulta con nombre, que se resuelve
contra `d_categoria` en el momento de usarla y por tanto siempre refleja el
estado actual del catálogo.

| | Vista normal | Vista materializada |
|---|---|---|
| Guarda filas en disco | No | Sí |
| Al consultarla | Ejecuta la consulta | Lee lo almacenado |
| Al cambiar el origen | Refleja el cambio al instante | Queda desactualizada |
| Para ponerla al día | Nada que hacer | `REFRESH MATERIALIZED VIEW`, manual |

Se valoró materializarla y se descartó por cuatro motivos:

**1 · No depende de los gastos.** La vista se construye solo a partir de
`d_categoria`. Insertar, editar o borrar un gasto no altera ni una de sus filas.
Solo cambia cuando cambia el catálogo de categorías, y por RN-005 ese catálogo lo
define el sistema y únicamente se toca en un despliegue. Un refresco ligado a la
escritura de gastos recalcularía constantemente algo que varía cada varios meses.

**2 · En PostgreSQL el refresco no es automático.** Una vista materializada no se
actualiza sola: exige un `REFRESH` explícito, por tarea programada o por
disparador. Es trabajo de orquestación que aquí no compra nada.

**3 · Materializarla podría salir más lenta.** PostgreSQL **expande las vistas
simples dentro de la consulta que las invoca** antes de planificarla, de modo que
optimiza ambas como un todo y puede aplicar el filtro por usuario y el de
categoría a la vez. Una vista materializada es una tabla congelada: el
planificador pierde esa capacidad de fusión y necesitaría índices propios.

**4 · Introduce un modo de fallo silencioso.** Si alguien modifica el catálogo y
olvida refrescar, los filtros por categoría empiezan a devolver resultados
incorrectos sin que nada falle de forma visible. Un resultado erróneo es peor que
uno lento.

**Cuándo cambiaría la decisión.** Si `d_categoria` creciera a miles de entradas y
la expansión dejara de ser gratuita. En ese caso se materializaría y el `REFRESH`
iría **dentro de la propia migración** que modifica el catálogo, de forma que no
fuera posible cambiarlo sin refrescar. No es el caso de la V1.

---

## 7. Disparadores

```sql
CREATE FUNCTION trg_auditoria() RETURNS TRIGGER AS $$
BEGIN
  NEW.created_at := OLD.created_at;   -- Inmutable: se restaura siempre
  NEW.updated_at := now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_gasto_auditoria
  BEFORE UPDATE ON f_gasto
  FOR EACH ROW EXECUTE FUNCTION trg_auditoria();
```

Para `f_usuario`, cuya columna de creación se llama `fecha_registro`, se usa una
variante equivalente.

**Dos decisiones del disparador, explicadas:**

**Restaurar en silencio en lugar de lanzar un error.** Un `UPDATE` que envíe la
fila completa —comportamiento habitual de algunos clientes— incluiría
`created_at` sin intención de cambiarla, y lanzar un error ahí sería ruido. La
columna queda igualmente protegida: cualquier valor entrante se descarta.

**`updated_at` se asigna en el motor, no en la aplicación.** Así vale para
cualquier escritura, incluidas migraciones o correcciones manuales de datos, y no
depende de que todos los caminos del código se acuerden de ponerla.

---

## 8. Mapa de cascadas

Al eliminar una persona (RF-122, RF-123) se dispara esta propagación:

| Tabla | Clave foránea | Acción | Efecto |
|---|---|---|---|
| `f_gasto` | `id_user` | `ON DELETE CASCADE` | Se eliminan todos sus gastos |
| `refresh_token` | `id_user` | `ON DELETE CASCADE` | Se eliminan todas sus sesiones |

```sql
DELETE FROM f_usuario WHERE id_user = $1;
```

Una sola sentencia, una sola transacción. **La atomicidad la garantiza el motor,
no el servicio** (D-15): borrar tabla por tabla desde el código abre la
posibilidad de fallar a medias y dejar gastos huérfanos.

Ninguna clave foránea hacia los catálogos lleva cascada. `f_gasto.cod_categoria`
es `NO ACTION` por omisión: una categoría usada por algún gasto no puede
eliminarse, que es el comportamiento correcto. Para retirar una categoría del
catálogo se marca `activo = false`, con lo que deja de ofrecerse en los
desplegables sin romper el histórico.

**Consecuencia favorable:** al desaparecer la fila, el índice único del correo
deja de aplicar y esa dirección queda libre para un nuevo registro (RF-124), sin
necesidad de ninguna lógica adicional.

---

## 9. Siembra

El script `prisma/seed.ts` carga los catálogos de países, monedas y sexo. Es **idempotente**: se puede
ejecutar varias veces sin duplicar nada, usando inserción con actualización sobre
conflicto de clave.

| Catálogo | Origen | Volumen |
|---|---|---|
| `d_pais` | Lista ISO 3166-1 alfa-2, descripciones en castellano | ~249 |
| `d_moneda` | Lista ISO 4217, restringida a las de dos decimales | ~20 en V1 |
| `d_sexo` | Fijo: Mujer, Hombre, Otro | 3 |
| `d_categoria` | Migración `20261010145301_seed_categorias`, generada desde `categorias_gastos.json` (CA-01, resuelta) | 147 |

Los catálogos no son datos de prueba: forman parte del esquema funcional y se
cargan en todos los entornos, incluido el de producción.

---

## 10. Correspondencia con Prisma

Lo que se declara en `schema.prisma` y lo que va en migraciones escritas a mano
(`plan.md`, apartado 5):

| Elemento | Dónde se define |
|---|---|
| Tablas, columnas, tipos, claves y relaciones | `schema.prisma` |
| Índices simples y únicos | `schema.prisma`, con `@@index` y `@@unique` |
| Extensiones `unaccent` y `pg_trgm` | Migración a mano |
| Restricciones `CHECK` | Migración a mano |
| Índice único funcional sobre `lower(email)` | Migración a mano |
| Función `f_unaccent` e índice GIN | Migración a mano |
| Vista `v_categoria_plana` | Migración a mano |
| Función y disparadores de auditoría | Migración a mano |

El bloque `datasource` declara las dos conexiones:

```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")            // agrupada, para la aplicación
  directUrl = env("DATABASE_URL_UNPOOLED")   // directa, para las migraciones
}
```

Extracto representativo:

**Los nombres de campo van en `camelCase` y cada uno declara su columna con
`@map`.** Es lo que hace que el cliente de Prisma exponga `gasto.dscGasto` en
lugar de `gasto.dsc_gasto`, de acuerdo con `CONVENTIONS.md`. Sin `@map` por
campo, el `snake_case` de la base de datos se filtraría a todo el código
TypeScript.

```prisma
model Gasto {
  idGasto      BigInt   @id @default(autoincrement()) @map("id_gasto")
  idUser       String   @db.Uuid                      @map("id_user")
  dscGasto     String                                 @map("dsc_gasto")
  valueGasto   Decimal  @db.Decimal(12, 2)            @map("value_gasto")
  codMoneda    String   @db.Char(3)                   @map("cod_moneda")
  codCategoria Int                                    @map("cod_categoria")
  fechaGasto   DateTime @db.Date                      @map("fecha_gasto")
  createdAt    DateTime @default(now()) @db.Timestamptz(6) @map("created_at")
  updatedAt    DateTime @default(now()) @db.Timestamptz(6) @map("updated_at")

  usuario   Usuario   @relation(fields: [idUser], references: [idUser], onDelete: Cascade)
  moneda    Moneda    @relation(fields: [codMoneda], references: [codMoneda])
  categoria Categoria @relation(fields: [codCategoria], references: [codCategoria])

  @@index([idUser, fechaGasto(sort: Desc), createdAt(sort: Desc), idGasto(sort: Desc)])
  @@map("f_gasto")
}
```

**El `@map` por campo es obligatorio en todos los modelos**, no solo en este. Es
el único punto del sistema donde ocurre la conversión entre convenciones: a
partir de ahí, ninguna capa vuelve a ver un guion bajo.

La excepción son las consultas SQL escritas a mano, que devuelven las columnas
tal como se llaman en la base de datos. Esas sí se mapean a mano, de inmediato,
a los tipos de `packages/shared`.

**`value_gasto` llega al código como `Decimal`, no como `number`.** Se serializa a
cadena en el contrato de API (`plan.md`, apartado 7.1). Convertirlo a `number` en
cualquier punto rompería el Principio III.

La vista se consulta mediante SQL parametrizado, no como modelo de Prisma.

---

## 11. Orden de las migraciones

> Orden real de `apps/api/prisma/migrations/`. Las extensiones se instalan
> después de las tablas porque ninguna tabla las necesita; sí las necesitan la
> función `f_unaccent` y su índice, que van detrás.

1. `20261010143703_init` — catálogos, `f_usuario`, `f_gasto`, `refresh_token`
2. `20261010143804_extensiones` — `unaccent` y `pg_trgm`
3. `20261010143941_checks_categoria`
4. `20261010144100_uq_email` — índice único sobre `lower(email)`
5. `20261010144221_checks` — restricciones de `f_gasto`
6. `20261010144401_busqueda` — `f_unaccent` e índice GIN
7. `20261010144905_vista_categorias`
8. `20261010145041_auditoria` — disparadores
9. `20261010145301_seed_categorias` — 147 categorías
10. `20261010170355_fix_acciones_referenciales`
11. `20261010170547_verificar_volumen_categorias`
12. `20261028193750_fk_catalogos_no_action` — claves foráneas hacia catálogos sin cascada

---

## 12. Trazabilidad

| Elemento del modelo | Requisitos |
|---|---|
| `uq_usuario_email` sobre `lower(email)` | RF-012, RF-015 |
| `pass_hash` | RN-001, D-09 |
| `cod_sexo` nullable, sin código de no respuesta | RF-011 |
| `cod_moneda` en `f_usuario` | RN-007 |
| `cod_moneda` en `f_gasto` | RN-008 |
| `chk_importe_positivo` | RF-074, RN-009 |
| `value_gasto NUMERIC(12,2)` | RF-075, RN-012, Principio III |
| `cod_categoria` apuntando a la hoja | RF-071, RN-004 |
| `chk_jerarquia` | RN-004 |
| `v_categoria_plana` y filtrado por nivel | RF-062, RF-063, RN-013 |
| `idx_gasto_usuario_orden` | RF-050, RF-052, RF-053 |
| `f_unaccent` e índice GIN | RF-065 |
| `fecha_gasto DATE` sin zona | RN-003, D-06 |
| `created_at` inmutable y su disparador | RF-050 |
| `ON DELETE CASCADE` | RF-122, RF-123, RF-124 |
| `fecha_baja` creada pero inactiva | RN-011 |
| `refresh_token` con familia y rotación | RF-024 a RF-027 |
| `id_user` nunca aceptado del cliente | RF-133, Principio I |
