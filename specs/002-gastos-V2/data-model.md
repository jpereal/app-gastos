# Modelo de datos — App de Control de Gastos, V2

**Feature:** `002-gastos-v2`
**Versión:** 2.0.3
**Fecha:** 2026-11-01
**Estado:** revisado por la responsable del proyecto, listo para implementación
**Documentos de referencia:** `spec.md` v2.0.0, `research.md` v2.0.1,
`decisiones-previas.md` y `data-model.md` v1.4.0 de la V1

> **Cambios en 2.0.3** — §5.1: el bloqueo de la fila de la persona es
> `FOR NO KEY UPDATE` (`research.md` D-26, punto de control de T154).
>
> **Cambios en 2.0.2** — §6: por qué la vista lleva un solo `activo`, el de la
> propia categoría (M-04). §7.2: la coherencia de las hijas al mover la
> garantiza el servicio y no el disparador, decidido tras la revisión de T115
> (M-01). Sin cambios de esquema.
>
> **Cambios en 2.0.1** — §10: el valor por defecto de `cod_categoria` se declara
> en `schema.prisma` con `autoincrement()` y no con `dbgenerated`, que hacía a
> Prisma proponer el borrado de `seq_categoria_propia` (punto de control de
> T115, hallazgo M-02 del registro de menores).
>
> **Cambios en 2.0.0** — Documento completo y autónomo para la V2. Sustituye al
> `data-model.md` de la V1, que queda como histórico. `f_gasto` pasa a
> `f_movimiento`, con tipo e identificador público; `d_categoria` admite
> categorías propias, tipo e icono; se añade el catálogo `d_icono`; la vista
> plana se amplía y el catálogo de categorías se rehace. Se eliminan
> `f_usuario.cod_sexo` y el catálogo `d_sexo` (DP-51).

---

> **Nota sobre este documento.** Recoge el esquema completo: tablas, tipos,
> claves, restricciones, índices, vistas, disparadores y cascadas. Las
> justificaciones están en `research.md` (D-05 a D-08, D-15, D-16 y D-18 a
> D-27).
>
> Todo lo que aparece aquí se materializa como migración versionada. La base de
> datos no se modifica nunca por fuera de una migración (Principio VII).
>
> **Las migraciones de la V2 se aplican sobre una base sin movimientos** (D-27).
> En local se ejecuta una vez `prisma migrate reset`, con confirmación expresa.

---

## 1. Convenciones

| Convención | Regla |
|---|---|
| Nomenclatura | `snake_case` en minúscula, siempre |
| Prefijos | `f_` para tablas de hechos, `d_` para catálogos y para el árbol de categorías, `v_` para vistas |
| Idioma | Castellano en nombres de tabla y columna (S-05) |
| Singular | Nombres de tabla en singular: `f_movimiento`, no `f_movimientos` |
| Claves primarias | `UUID` donde el valor es visible o enumerable; `BIGSERIAL` donde no lo es. Si una fila con clave `BIGSERIAL` necesita aparecer fuera, lleva además un identificador público `UUID` (D-21) |
| Fechas | `DATE` para fechas de negocio, `TIMESTAMPTZ` para auditoría (D-06) |
| Importes | `NUMERIC(12,2)`, nunca coma flotante (D-05, Principio III) |
| Códigos de catálogo | Estándares ISO donde existen (D-16) |
| Valores enumerados cortos | Texto legible restringido por `CHECK` (D-18) |

---

## 2. Extensiones requeridas

```sql
CREATE EXTENSION IF NOT EXISTS unaccent;   -- Búsqueda insensible a acentos (RF-065, RN-016)
CREATE EXTENSION IF NOT EXISTS pg_trgm;    -- Índice de búsqueda por similitud
```

`gen_random_uuid()` no requiere extensión: forma parte del núcleo desde
PostgreSQL 13. Sin cambios respecto a la V1.

---

## 3. Diagrama de entidades

```mermaid
erDiagram
    d_pais      ||--o{ f_usuario : "reside en"
    d_moneda    ||--o{ f_usuario : "opera en"
    f_usuario   ||--o{ f_movimiento : "registra (CASCADE)"
    f_usuario   ||--o{ refresh_token : "sesiones (CASCADE)"
    f_usuario   |o--o{ d_categoria : "dueña de las propias (CASCADE)"
    d_moneda    ||--o{ f_movimiento : "foto historica"
    d_categoria ||--o{ f_movimiento : "clasifica (mismo tipo)"
    d_categoria ||--o{ d_categoria : "cuelga de (mismo tipo)"
    d_icono     ||--o{ d_categoria : "icono del nivel 1"

    f_usuario {
        uuid id_user PK
        text email UK
        text pass_hash
        text nombre
        text apellidos
        char cod_pais FK
        char cod_moneda FK
        timestamptz fecha_registro
        timestamptz fecha_baja
        timestamptz updated_at
    }

    f_movimiento {
        bigint id_movimiento PK
        uuid cod_publico UK
        uuid id_user FK
        text tipo_movimiento
        text dsc_movimiento
        numeric value_movimiento
        char cod_moneda FK
        int cod_categoria FK
        date fecha_movimiento
        timestamptz created_at
        timestamptz updated_at
    }

    d_categoria {
        int cod_categoria PK
        int cod_padre FK
        text tipo_movimiento
        uuid id_user FK
        smallint nivel
        text dsc_categoria
        smallint orden
        boolean activo
        smallint cod_icono FK
    }

    d_icono {
        smallint cod_icono PK
        text dsc_icono
        smallint orden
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

```

---

## 4. Catálogos

### 4.1 · `d_pais` y `d_moneda`

**Sin cambios respecto a la V1.** El catálogo `d_sexo` desaparece (DP-51).

```sql
CREATE TABLE d_pais (
  cod_pais  CHAR(2)  PRIMARY KEY,          -- ISO 3166-1 alfa-2
  dsc_pais  TEXT     NOT NULL,             -- En castellano
  activo    BOOLEAN  NOT NULL DEFAULT TRUE
);

CREATE TABLE d_moneda (
  cod_moneda  CHAR(3)  PRIMARY KEY,        -- ISO 4217
  dsc_moneda  TEXT     NOT NULL,           -- En castellano
  simbolo     TEXT     NOT NULL,           -- '€', '$', '£'
  activo      BOOLEAN  NOT NULL DEFAULT TRUE
);
```

- El código ISO es la clave de país y moneda (D-16). Las descripciones van en
  castellano.
- Todas las monedas del catálogo tienen dos decimales, acorde con
  `NUMERIC(12,2)`. Una moneda sin decimales exigiría una columna de decimales y
  revisar el formateo.

### 4.2 · `d_icono` — nuevo

```sql
CREATE TABLE d_icono (
  cod_icono  SMALLINT  PRIMARY KEY,
  dsc_icono  TEXT      NOT NULL,           -- Nombre legible: 'Casa', 'Maletín'
  orden      SMALLINT  NOT NULL DEFAULT 0,

  CONSTRAINT chk_icono_nombre CHECK (length(trim(dsc_icono)) BETWEEN 1 AND 60)
);

CREATE UNIQUE INDEX uq_icono_nombre ON d_icono (lower(dsc_icono));
```

Catálogo de la lista cerrada de iconos (RN-018, D-23): los de nivel 1 del
sistema, de gastos y de ingresos, y los genéricos. Las categorías propias de
nivel 1 pueden elegir cualquiera de ellos.

**El dibujo no está aquí.** El SVG vive en una constante del frontend, indexada
por `cod_icono` (D-23). Una prueba comprueba que la constante y esta tabla
tienen exactamente los mismos códigos.

**Contenido** (`DESIGN.md` §10). 34 iconos distintos, con estos códigos:

| Códigos | Iconos |
|---|---|
| `1` a `14` | Los de las categorías de gasto de nivel 1, en el orden del catálogo. El `14`, Círculo discontinuo, lo comparten «Otros gastos» y «Otros ingresos» |
| `21` a `28` | Los de las categorías de ingreso de nivel 1, en el orden del catálogo, salvo «Otros ingresos» |
| `41` a `52` | Los doce genéricos, en el orden de `DESIGN.md` §10 |

Los huecos entre bloques permiten añadir iconos sin renumerar. El icono por
defecto (Recibo) no está en `d_icono`: es solo una constante del frontend para
un código desconocido.

### 4.3 · `d_categoria` — ampliada

```sql
CREATE SEQUENCE seq_categoria_propia START WITH 10000000;

CREATE TABLE d_categoria (
  cod_categoria    INT       PRIMARY KEY DEFAULT nextval('seq_categoria_propia'),
  cod_padre        INT       NULL,
  tipo_movimiento  TEXT      NOT NULL,
  id_user          UUID      NULL REFERENCES f_usuario(id_user) ON DELETE CASCADE,
  nivel            SMALLINT  NOT NULL,
  dsc_categoria    TEXT      NOT NULL,
  orden            SMALLINT  NOT NULL DEFAULT 0,
  activo           BOOLEAN   NOT NULL DEFAULT TRUE,
  cod_icono        SMALLINT  NULL REFERENCES d_icono(cod_icono),

  CONSTRAINT chk_nivel CHECK (nivel BETWEEN 1 AND 3),

  CONSTRAINT chk_jerarquia CHECK (
    (nivel = 1 AND cod_padre IS NULL) OR
    (nivel > 1 AND cod_padre IS NOT NULL)
  ),

  CONSTRAINT chk_categoria_tipo CHECK (tipo_movimiento IN ('gasto', 'ingreso')),

  -- Los códigos del sistema se fijan en la siembra; los propios salen de la secuencia (DP-09)
  CONSTRAINT chk_categoria_rango CHECK (
    (id_user IS NULL     AND cod_categoria <  10000000) OR
    (id_user IS NOT NULL AND cod_categoria >= 10000000)
  ),

  -- Solo el nivel 1 tiene icono, y todo nivel 1 lo tiene (RN-018)
  CONSTRAINT chk_categoria_icono CHECK ((nivel = 1) = (cod_icono IS NOT NULL)),

  CONSTRAINT chk_categoria_nombre CHECK (length(trim(dsc_categoria)) BETWEEN 1 AND 60),

  -- Destino de las claves compuestas de tipo (D-19)
  CONSTRAINT uq_categoria_tipo UNIQUE (cod_categoria, tipo_movimiento),

  -- La madre es del mismo tipo (RN-019)
  CONSTRAINT fk_categoria_padre_tipo
    FOREIGN KEY (cod_padre, tipo_movimiento)
    REFERENCES d_categoria (cod_categoria, tipo_movimiento)
    ON DELETE NO ACTION ON UPDATE NO ACTION
);

-- Hermanas del sistema: nombre único por madre y tipo (RN-016)
CREATE UNIQUE INDEX uq_categoria_hermanas_sistema
  ON d_categoria (COALESCE(cod_padre, 0), tipo_movimiento, f_unaccent(lower(dsc_categoria)))
  WHERE id_user IS NULL;

-- Hermanas propias activas: nombre único por dueña, madre y tipo (RN-016)
CREATE UNIQUE INDEX uq_categoria_hermanas_propias
  ON d_categoria (id_user, COALESCE(cod_padre, 0), tipo_movimiento, f_unaccent(lower(dsc_categoria)))
  WHERE id_user IS NOT NULL AND activo;

CREATE INDEX idx_categoria_padre   ON d_categoria (cod_padre);
CREATE INDEX idx_categoria_usuario ON d_categoria (id_user) WHERE id_user IS NOT NULL;
```

**Una sola tabla para las categorías del sistema y las propias** (D-22, DP-49).
`id_user` es `NULL` en las del sistema y apunta a la dueña en las propias. Toda
consulta de categorías filtra por `id_user IS NULL OR id_user = :sub`
(RF-176).

**Tipo y coherencia** (D-19). `tipo_movimiento` dice a qué árbol pertenece la
categoría. `uq_categoria_tipo` permite que el movimiento y la madre la
referencien con una clave compuesta `(cod_categoria, tipo_movimiento)`, de modo
que el motor impide colgar una categoría de ingreso de una de gasto y guardar un
ingreso en una categoría de gasto.

**Códigos** (DP-09).

- Las categorías del sistema reciben su código en la siembra, con el esquema
  `cod = N1 × 10000 + N2 × 100 + N3` (apartado 4.4).
- Las propias lo reciben de `seq_categoria_propia`, que empieza en `10.000.000`.
  No codifican su posición en el árbol: moverlas no cambia el código.
- `chk_categoria_rango` impide que una propia tenga un código del rango del
  sistema, y al revés.
- Un código borrado no se reutiliza: la secuencia nunca retrocede.

**Nombres de hermanas** (RN-016).

- **Se incluye el tipo en los dos índices únicos.** Cada tipo tiene su propio
  árbol (RN-004), así que dos categorías de distinto tipo nunca son hermanas.
  Sin el tipo, el índice prohibiría nombres que RN-016 permite, por ejemplo una
  categoría propia «Freelance» de nivel 1 en gastos y otra en ingresos.
- El nombre se compara con `f_unaccent(lower(…))`: RN-016 no distingue
  mayúsculas ni acentos. La V1 solo usaba `lower`.
- Las propias desactivadas quedan fuera del índice: por eso, al reactivar una, se
  puede pedir que se renombre (RF-173).
- El choque entre una propia y una hermana del sistema lo comprueba el servicio
  dentro de la transacción. El catálogo del sistema no cambia en ejecución
  (S-04), así que no hay carrera posible por ese lado (D-22).

**Icono** (D-23). `chk_categoria_icono` obliga a que el nivel 1 tenga icono y
los niveles 2 y 3 no lo tengan. Al mover una categoría propia a nivel 1 hay que
asignarle uno, y al moverla fuera del nivel 1 hay que quitárselo (RF-161), en la
misma sentencia que cambia el nivel.

**Orden.** Las categorías del sistema usan `sort_order` del catálogo. Las propias
se crean con `orden = 1000`, de modo que aparecen detrás de sus hermanas del
sistema, y entre ellas se ordenan por nombre. *Supuesto de este documento:* la
especificación no fija el orden de presentación de las propias.

**`activo`.** Existe desde la V1 y ahora se usa para desactivar ramas propias
(RF-168). Las categorías del sistema nunca se desactivan (RF-162).

**Lo que no puede expresar un `CHECK`** lo garantiza el disparador
`trg_categoria_jerarquia` (apartado 7):

- que la madre de una propia sea del sistema o de la misma dueña;
- que el nivel de la madre sea exactamente el del hijo menos uno. En la V1 era
  una limitación conocida, aceptable porque solo escribía la siembra; ahora
  escriben las personas usuarias.

### 4.4 · Contenido del catálogo de categorías

| Catálogo | Fuente | Nivel 1 | Nivel 2 | Nivel 3 | Total | Códigos de nivel 1 |
|---|---|---|---|---|---|---|
| Gastos | `categorias_gastos.json` v2.0 | 14 | 65 | 105 | 184 | `10000` a `140000` |
| Ingresos | `categorias_ingresos.json` v1.0 | 9 | 29 | 0 | 38 | `500000` a `580000` |

El código implica el nivel y la madre:

| Comprobación | Nivel | Código de la madre |
|---|---|---|
| `cod % 10000 = 0` | 1 | — |
| `cod % 100 = 0` | 2 | `cod - (cod % 10000)` |
| resto | 3 | `cod - (cod % 100)` |

Esa propiedad solo vale para las categorías del sistema y se usa como
verificación al final de la siembra.

**Los códigos del sistema se congelan desde la primera publicación con datos
reales** (DP-38). Hasta entonces, el catálogo de gastos se ha renumerado por
completo y no guarda correspondencia con el de la V1. A partir de esa
publicación, una categoría nueva recibe el siguiente código libre y la
presentación la gobierna `orden`.

---

## 5. Tablas de hechos

### 5.1 · `f_usuario`

**Un cambio respecto a la V1:** desaparece `cod_sexo` (DP-51, RF-011 retirado).

```sql
CREATE TABLE f_usuario (
  id_user         UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  email           TEXT         NOT NULL,
  pass_hash       TEXT         NOT NULL,
  nombre          TEXT         NOT NULL,
  apellidos       TEXT         NULL,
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

- Clave `UUID`: un entero secuencial revelaría el número de personas
  registradas.
- `uq_usuario_email` sobre `lower(email)` cumple RF-015 en el motor.
- `pass_hash` guarda un hash argon2id, no un cifrado (D-09).
- `fecha_baja` sigue inactiva: la baja lógica está fuera de alcance (RN-011).
- **Nuevo uso en la V2:** las operaciones sobre categorías propias bloquean la
  fila de la persona con `SELECT … FOR NO KEY UPDATE` para serializarse (D-26). No
  cambia el esquema.

### 5.2 · `f_movimiento` — antes `f_gasto`

```sql
CREATE TABLE f_movimiento (
  id_movimiento     BIGSERIAL     PRIMARY KEY,
  cod_publico       UUID          NOT NULL DEFAULT gen_random_uuid(),
  id_user           UUID          NOT NULL REFERENCES f_usuario(id_user) ON DELETE CASCADE,
  tipo_movimiento   TEXT          NOT NULL,
  dsc_movimiento    TEXT          NOT NULL,
  value_movimiento  NUMERIC(12,2) NOT NULL,
  cod_moneda        CHAR(3)       NOT NULL REFERENCES d_moneda(cod_moneda)
                                  ON DELETE NO ACTION ON UPDATE NO ACTION,
  cod_categoria     INT           NOT NULL,
  fecha_movimiento  DATE          NOT NULL,
  created_at        TIMESTAMPTZ   NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ   NOT NULL DEFAULT now(),

  CONSTRAINT chk_movimiento_tipo   CHECK (tipo_movimiento IN ('gasto', 'ingreso')),
  CONSTRAINT chk_importe_positivo  CHECK (value_movimiento > 0),
  CONSTRAINT chk_descripcion       CHECK (length(trim(dsc_movimiento)) BETWEEN 1 AND 120),

  -- La categoría es del mismo tipo que el movimiento (RN-014, D-19)
  CONSTRAINT fk_movimiento_categoria_tipo
    FOREIGN KEY (cod_categoria, tipo_movimiento)
    REFERENCES d_categoria (cod_categoria, tipo_movimiento)
    ON DELETE NO ACTION ON UPDATE NO ACTION
);

CREATE UNIQUE INDEX uq_movimiento_publico ON f_movimiento (cod_publico);
```

**Una tabla para gastos e ingresos** (D-18). `tipo_movimiento` decide si el
importe suma o resta en el balance; el importe es siempre positivo (RN-009).

**`cod_publico`, el identificador que sale de la API** (D-21, RF-136). UUID
versión 4 generado por el motor. Detalle, edición, borrado y duplicado buscan
por `cod_publico` **y** `id_user`. `id_movimiento` no aparece en ninguna
respuesta.

**Las fechas:**

| Campo | Quién lo escribe | Función |
|---|---|---|
| `fecha_movimiento` | La persona usuaria, o el cliente al duplicar (D-25) | Cuándo ocurrió. Alimenta indicadores, filtros y la agrupación por día |
| `created_at` | El sistema, en el `INSERT` | **Inmutable.** Desempata el orden de la lista |
| `updated_at` | El sistema, en cada `UPDATE` | Auditoría |

**`created_at` es inmutable** (apartado 7). Forma parte del orden y del cursor
(D-20): si se moviera al editar, el movimiento saltaría de posición.

**`cod_moneda` es una fotografía histórica** (D-08). Siempre coincide con la del
perfil (RF-078).

**La categoría es la más concreta asignada**, de cualquier nivel (RF-071). La
clave hacia ella es `NO ACTION`: una categoría con movimientos no puede borrarse
(RN-020). Que la categoría esté **activa** al crear o al cambiarla lo comprueba
el servicio (RF-071, RF-099): el motor no puede exigirlo, porque un movimiento
existente sí puede conservar una categoría desactivada (RF-171).

**Cambiar el tipo** (RF-098) exige cambiar `tipo_movimiento` y `cod_categoria`
en la misma sentencia; si no, la clave compuesta lo rechaza.

**RF-077 no se valida con una restricción.** `CURRENT_DATE` no es inmutable y el
«hoy» es el del dispositivo. La comprobación la hace el backend, igual que en la
V1.

### 5.3 · Índices de `f_movimiento`

```sql
-- Lista paginada por cursor de una persona (RF-050 a RF-058, RF-067, D-20)
CREATE INDEX idx_movimiento_usuario_orden
  ON f_movimiento (id_user, fecha_movimiento DESC, created_at DESC, cod_publico DESC);

-- Búsqueda textual insensible a acentos (RF-054, RF-065)
CREATE INDEX idx_movimiento_busqueda
  ON f_movimiento USING gin (f_unaccent(lower(dsc_movimiento)) gin_trgm_ops);
```

La función `f_unaccent` se conserva de la V1:

```sql
CREATE FUNCTION f_unaccent(TEXT) RETURNS TEXT AS
  $$ SELECT public.unaccent('public.unaccent'::regdictionary, $1) $$
  LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE;
```

**`idx_movimiento_usuario_orden` replica el `ORDER BY` y la comparación del
cursor** (D-20):

```sql
WHERE m.id_user = :sub
  AND (m.fecha_movimiento, m.created_at, m.cod_publico) < (:fecha, :creado, :publico)
ORDER BY m.fecha_movimiento DESC, m.created_at DESC, m.cod_publico DESC
LIMIT 20
```

El tercer criterio es `cod_publico` y no `id_movimiento` (DP-25, D-20). Para el
primer bloque se omite la comparación.

**No hay índices específicos para el filtro por tipo ni por categoría.** Con
`LIMIT 20` y el volumen de S-03, recorrer el índice de orden y descartar filas
al vuelo sale más barato que ordenar un conjunto obtenido por otro índice. El
razonamiento es el de la V1 y vale igual para el tipo, que además solo tiene dos
valores. Si `EXPLAIN ANALYZE` mostrara una degradación, se añade en una
migración.

**Búsqueda por categoría** (RF-054). La búsqueda sobre los nombres de categoría
se resuelve contra la vista plana (apartado 6), cuyo volumen es pequeño. El
índice GIN cubre la descripción del movimiento.

### 5.4 · `refresh_token`

**Sin cambios respecto a la V1.**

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

CREATE UNIQUE INDEX uq_refresh_hash     ON refresh_token (token_hash);
CREATE INDEX        idx_refresh_user    ON refresh_token (id_user);
CREATE INDEX        idx_refresh_familia ON refresh_token (id_familia);
```

El token se guarda hasheado; `id_familia` permite la detección de reuso (D-10).
La limpieza periódica sigue siendo deuda técnica (EM-022), registrada en
`specs/003-gastos-V3/pendientes-futuras-versiones.md`.

---

## 6. Vista `v_categoria_plana`

Convierte el árbol en una tabla plana para consultar y filtrar (D-07). Se sigue
resolviendo con dos autouniones porque la profundidad sigue siendo tres, también
para las categorías propias.

```sql
CREATE VIEW v_categoria_plana AS
SELECT
  c.cod_categoria,
  c.nivel,
  c.activo,
  c.tipo_movimiento,
  c.id_user,

  CASE c.nivel WHEN 1 THEN c.cod_categoria
               WHEN 2 THEN p1.cod_categoria
               ELSE        p2.cod_categoria END AS cod_categoria_n1,
  CASE c.nivel WHEN 1 THEN c.dsc_categoria
               WHEN 2 THEN p1.dsc_categoria
               ELSE        p2.dsc_categoria END AS dsc_categoria_n1,
  CASE c.nivel WHEN 1 THEN c.cod_icono
               WHEN 2 THEN p1.cod_icono
               ELSE        p2.cod_icono     END AS cod_icono_n1,

  CASE c.nivel WHEN 2 THEN c.cod_categoria
               WHEN 3 THEN p1.cod_categoria END AS cod_categoria_n2,
  CASE c.nivel WHEN 2 THEN c.dsc_categoria
               WHEN 3 THEN p1.dsc_categoria END AS dsc_categoria_n2,

  CASE c.nivel WHEN 3 THEN c.cod_categoria END AS cod_categoria_n3,
  CASE c.nivel WHEN 3 THEN c.dsc_categoria END AS dsc_categoria_n3

FROM d_categoria c
LEFT JOIN d_categoria p1 ON p1.cod_categoria = c.cod_padre     -- madre
LEFT JOIN d_categoria p2 ON p2.cod_categoria = p1.cod_padre;   -- abuela
```

**Columnas nuevas respecto a la V1:**

- `tipo_movimiento` e `id_user`, para filtrar por tipo y por dueña.
- `cod_icono_n1`: el icono que muestra cualquier categoría, el de su nivel 1
  (RN-018, RF-051).

**Un solo `activo`, el de la propia categoría.** No hace falta el de cada nivel:
una categoría activa nunca cuelga de una desactivada. Lo garantizan cuatro
reglas:

- desactivar desactiva la rama entera (RF-168);
- no se puede reactivar una categoría con la madre desactivada (RF-173);
- una desactivada no se ofrece como madre (RF-170);
- no se puede mover a una madre desactivada (RN-019).

Por tanto, el `activo` de la categoría asignada a un movimiento ya refleja el de
sus ascendientes, y es el que sirve `CategoriaResuelta.activa`.

**Toda consulta sobre la vista filtra por dueña:**
`id_user IS NULL OR id_user = :sub`. La vista no lo hace sola porque no conoce
la sesión. Es la regla más importante de este apartado: sin ella, los
selectores, los filtros y la búsqueda mostrarían categorías de otras personas
(RF-176, Principio I).

**Los filtros van contra las columnas de nivel**, igual que en la V1 (RN-013,
RF-062): un movimiento de «Frutas y verduras» y otro de «Alimentación» comparten
`cod_categoria_n1`. Lo mismo vale para una rama mixta, por ejemplo una categoría
propia de nivel 3 bajo dos del sistema.

**Sigue sin materializarse** (D-07, revisión V2). Ahora el catálogo cambia en
ejecución, lo que obligaría a refrescarla en cada cambio de categoría de
cualquier persona. Con unas 220 categorías del sistema y como mucho 200 propias
por persona, la expansión de la vista dentro de cada consulta sigue siendo
barata. Se revisa si la lista o la búsqueda superaran el objetivo de CE-006.

---

## 7. Disparadores

### 7.1 · Auditoría

Sin cambios de lógica respecto a la V1. El disparador de `f_gasto` se renombra.

```sql
CREATE FUNCTION trg_auditoria() RETURNS TRIGGER AS $$
BEGIN
  NEW.created_at := OLD.created_at;   -- Inmutable: se restaura siempre
  NEW.updated_at := now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_movimiento_auditoria
  BEFORE UPDATE ON f_movimiento
  FOR EACH ROW EXECUTE FUNCTION trg_auditoria();
```

Para `f_usuario` se mantiene la variante sobre `fecha_registro`.

**El duplicado no toca `created_at` del original:** crea una fila nueva, con su
propio `created_at` y su propio `cod_publico` (D-25).

### 7.2 · Jerarquía de categorías — nuevo

```sql
CREATE FUNCTION trg_categoria_jerarquia() RETURNS TRIGGER AS $$
DECLARE
  madre d_categoria%ROWTYPE;
BEGIN
  IF NEW.cod_padre IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT * INTO madre FROM d_categoria WHERE cod_categoria = NEW.cod_padre;

  -- El nivel de la madre es exactamente el del hijo menos uno
  IF madre.nivel <> NEW.nivel - 1 THEN
    RAISE EXCEPTION 'Nivel incoherente con el de la categoría madre';
  END IF;

  -- Una categoría del sistema solo cuelga de otra del sistema;
  -- una propia, de una del sistema o de otra de la misma dueña
  IF madre.id_user IS NOT NULL AND madre.id_user IS DISTINCT FROM NEW.id_user THEN
    RAISE EXCEPTION 'La categoría madre pertenece a otra persona';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_categoria_jerarquia
  BEFORE INSERT OR UPDATE OF cod_padre, nivel, id_user ON d_categoria
  FOR EACH ROW EXECUTE FUNCTION trg_categoria_jerarquia();
```

**Por qué un disparador.** Ni una clave foránea ni un `CHECK` pueden mirar otra
fila de la misma tabla con una condición. El servicio valida antes para devolver
un mensaje comprensible; el disparador es la garantía de que ningún camino
rompe el árbol (D-22).

**Los mensajes del disparador no llegan a la persona.** Si saltara, el filtro de
errores lo traduce a la envoltura genérica (Principio IV). Que salte significa
que el servicio dejó pasar algo que debía rechazar.

**Mover una rama** (RF-161) cambia `cod_padre` de la raíz y `nivel` de toda la
rama en la misma transacción. Cada fila se valida al actualizarse, así que el
servicio actualiza de arriba abajo: primero la raíz, después sus hijas y por
último las nietas.

**La coherencia de las hijas al mover la garantiza el servicio, no el
disparador.** El disparador solo comprueba la fila que se inserta o actualiza:
si el servicio cambiara el `nivel` de la raíz y no el de sus descendientes, la
base no lo rechazaría. Se acepta así, decidido el 2026-11-01 (revisión de T115,
M-01): T159 obliga a actualizar el `nivel` de toda la rama y su prueba lo
comprueba. Reforzar el disparador para que valide también las hijas al final de
la transacción exigiría un disparador de restricción diferido, más complejo,
para un error que la propia tarea ya obliga a evitar.

**Lo que el disparador no comprueba:** que la madre esté activa (RN-019). Esa
regla solo aplica al crear y al mover, no a toda actualización, y la aplica el
servicio.

---

## 8. Mapa de cascadas

Al eliminar una persona (RF-122, RF-123):

| Tabla | Clave foránea | Acción | Efecto |
|---|---|---|---|
| `f_movimiento` | `id_user` | `ON DELETE CASCADE` | Se eliminan todos sus movimientos |
| `d_categoria` | `id_user` | `ON DELETE CASCADE` | Se eliminan todas sus categorías propias |
| `refresh_token` | `id_user` | `ON DELETE CASCADE` | Se eliminan todas sus sesiones |

```sql
DELETE FROM f_usuario WHERE id_user = $1;
```

Una sola sentencia, una sola transacción (D-15).

**Por qué no lo impiden las claves `NO ACTION`.** El movimiento apunta a la
categoría, y la categoría propia a su madre, con `NO ACTION`. Esa acción se
comprueba al final de la sentencia, no fila a fila. Como el mismo borrado
elimina movimientos y categorías propias, al terminar no queda ninguna referencia
rota y el borrado se completa.

**Ninguna clave hacia los catálogos lleva cascada.** Una categoría con
movimientos no se puede borrar (RN-020); para retirarla se desactiva (RF-168).

**Recategorizar y borrar** (RF-169) se hace en una transacción: primero se
mueven los movimientos de la rama a la categoría destino y después se borra la
rama, de las nietas a la raíz. Si quedara algún movimiento, `NO ACTION` rechaza
el borrado y la transacción entera se deshace.

---

## 9. Siembra

| Catálogo | Dónde se carga | Origen | Volumen |
|---|---|---|---|
| `d_pais` | `prisma/seed.ts` | ISO 3166-1 alfa-2, en castellano | ~249 |
| `d_moneda` | `prisma/seed.ts` | ISO 4217, de dos decimales | ~20 |
| `d_icono` | **Migración** | Lista cerrada de iconos (`DESIGN.md` §10) | 34 |
| `d_categoria` | **Migración** | `categorias_gastos.json` v2.0 y `categorias_ingresos.json` v1.0 | 222 |

**`d_icono` y `d_categoria` se cargan en migraciones**, como las categorías de
la V1. Son parte del esquema funcional: `chk_categoria_icono` exige un icono a
cada categoría de nivel 1, así que ambas tienen que existir antes de que la
aplicación arranque.

`seed.ts` sigue siendo idempotente. Los catálogos no son datos de prueba: se
cargan en todos los entornos.

---

## 10. Correspondencia con Prisma

| Elemento | Dónde se define |
|---|---|
| Tablas, columnas, tipos, claves y relaciones, incluidas las compuestas | `schema.prisma` |
| Índices simples y únicos sin condición | `schema.prisma`, con `@@index` y `@@unique` |
| Valor por defecto de `cod_categoria` desde la secuencia | `schema.prisma` con `@default(autoincrement())`, y la secuencia y el `DEFAULT nextval(...)` en migración a mano (ver nota) |
| Extensiones | Migración a mano |
| Restricciones `CHECK` | Migración a mano |
| Índices únicos parciales y funcionales (`uq_categoria_hermanas_*`, `uq_usuario_email`) | Migración a mano |
| Función `f_unaccent` e índice GIN | Migración a mano |
| Vista `v_categoria_plana` | Migración a mano |
| Disparadores de auditoría y de jerarquía | Migración a mano |
| Siembra de `d_icono` y `d_categoria` | Migración a mano |

**Nota sobre la secuencia de categorías propias.** Prisma interpreta cualquier
`DEFAULT nextval(...)` de la base como `autoincrement()`. Si `schema.prisma` lo
declara con `@default(dbgenerated("nextval('seq_categoria_propia')"))`, Prisma
ve una diferencia y propone una migración que borra la secuencia. Por eso se
declara como `autoincrement()`, aunque la secuencia no sea propia de la columna:
es `seq_categoria_propia`, empieza en 10 000 000 y la crea a mano la migración
17. Detectado en el punto de control de T115 (corregido en `270723d`).

El bloque `datasource` no cambia: `url` para la aplicación y `directUrl` para
las migraciones.

Extracto representativo:

```prisma
model Movimiento {
  idMovimiento    BigInt   @id @default(autoincrement())            @map("id_movimiento")
  codPublico      String   @unique @default(dbgenerated("gen_random_uuid()")) @db.Uuid @map("cod_publico")
  idUser          String   @db.Uuid                                 @map("id_user")
  tipoMovimiento  String                                            @map("tipo_movimiento")
  dscMovimiento   String                                            @map("dsc_movimiento")
  valueMovimiento Decimal  @db.Decimal(12, 2)                       @map("value_movimiento")
  codMoneda       String   @db.Char(3)                              @map("cod_moneda")
  codCategoria    Int                                               @map("cod_categoria")
  fechaMovimiento DateTime @db.Date                                 @map("fecha_movimiento")
  createdAt       DateTime @default(now()) @db.Timestamptz(6)       @map("created_at")
  updatedAt       DateTime @default(now()) @db.Timestamptz(6)       @map("updated_at")

  usuario   Usuario   @relation(fields: [idUser], references: [idUser], onDelete: Cascade)
  moneda    Moneda    @relation(fields: [codMoneda], references: [codMoneda], onDelete: NoAction, onUpdate: NoAction)
  categoria Categoria @relation(fields: [codCategoria, tipoMovimiento], references: [codCategoria, tipoMovimiento], onDelete: NoAction, onUpdate: NoAction)

  @@index([idUser, fechaMovimiento(sort: Desc), createdAt(sort: Desc), codPublico(sort: Desc)])
  @@map("f_movimiento")
}

model Categoria {
  codCategoria   Int     @id @default(autoincrement()) @map("cod_categoria") // DEFAULT nextval('seq_categoria_propia'), en la migración 17
  codPadre       Int?                                    @map("cod_padre")
  tipoMovimiento String                                  @map("tipo_movimiento")
  idUser         String? @db.Uuid                        @map("id_user")
  nivel          Int     @db.SmallInt                    @map("nivel")
  dscCategoria   String                                  @map("dsc_categoria")
  orden          Int     @default(0) @db.SmallInt        @map("orden")
  activo         Boolean @default(true)                  @map("activo")
  codIcono       Int?    @db.SmallInt                    @map("cod_icono")

  madre       Categoria?   @relation("Jerarquia", fields: [codPadre, tipoMovimiento], references: [codCategoria, tipoMovimiento], onDelete: NoAction, onUpdate: NoAction)
  hijas       Categoria[]  @relation("Jerarquia")
  usuario     Usuario?     @relation(fields: [idUser], references: [idUser], onDelete: Cascade)
  icono       Icono?       @relation(fields: [codIcono], references: [codIcono])
  movimientos Movimiento[]

  @@unique([codCategoria, tipoMovimiento])
  @@index([codPadre])
  @@map("d_categoria")
}
```

- **`@map` por campo en todos los modelos**, como en la V1 (`CONVENTIONS.md`).
- `value_movimiento` llega como `Decimal` y se serializa a cadena. Convertirlo a
  `number` rompe el Principio III.
- La vista, la búsqueda, los totales (D-24) y la paginación por cursor (D-20) se
  consultan con SQL parametrizado, no como modelos de Prisma.
- *A comprobar al implementar:* que Prisma 6 acepta la autorrelación con clave
  compuesta que comparte la columna `tipo_movimiento` con otra relación. Si no la
  aceptara, la clave `fk_categoria_padre_tipo` se declara en la migración a mano
  y la relación de Prisma se queda solo con `cod_padre`.

---

## 11. Orden de las migraciones

### 11.1 · Heredadas de la V1, sin tocar

1. `20261010143703_init` — catálogos, `f_usuario`, `f_gasto`, `refresh_token`
2. `20261010143804_extensiones` — `unaccent` y `pg_trgm`
3. `20261010143941_checks_categoria`
4. `20261010144100_uq_email`
5. `20261010144221_checks` — restricciones de `f_gasto`
6. `20261010144401_busqueda` — `f_unaccent` e índice GIN
7. `20261010144905_vista_categorias`
8. `20261010145041_auditoria` — disparadores
9. `20261010145301_seed_categorias` — 147 categorías de la V1
10. `20261010170355_fix_acciones_referenciales`
11. `20261010170547_verificar_volumen_categorias`
12. `20261028193750_fk_catalogos_no_action`

### 11.2 · Nuevas de la V2

Escritas para aplicarse sobre una base sin movimientos (D-27). Los nombres son
orientativos; la fecha la pone Prisma al crearlas.

| # | Migración | Contenido |
|---|---|---|
| 13 | `v2_movimiento` | `ALTER TABLE f_gasto RENAME TO f_movimiento`; renombrado de columnas, índices, restricciones y disparador; columna `tipo_movimiento` con su `CHECK` |
| 14 | `v2_codigo_publico` | Columna `cod_publico`, `uq_movimiento_publico` y nuevo `idx_movimiento_usuario_orden` en lugar del anterior |
| 15 | `v2_iconos` | Tabla `d_icono` y su siembra |
| 16 | `v2_vaciar_catalogo` | Borra las 147 categorías de la V1, de las nietas a la raíz |
| 17 | `v2_categorias_propias` | Sobre la tabla ya vacía: columnas `tipo_movimiento`, `id_user` y `cod_icono`; secuencia; `CHECK`; `uq_categoria_tipo`; claves compuestas de madre y de movimiento; índices de hermanas en lugar de `uq_categoria_hermanas`; disparador de jerarquía |
| 18 | `v2_vista_categorias` | `v_categoria_plana` recreada con las columnas nuevas |
| 19 | `v2_catalogo` | Carga el catálogo de gastos v2.0 y el de ingresos v1.0, de nivel 1 a nivel 3, con sus iconos |
| 20 | `v2_verificar_catalogo` | Comprueba volúmenes (184 y 38), esquema de códigos, un icono por cada nivel 1 y ninguno en los demás |
| 21 | `v2_eliminar_sexo` | Elimina la columna `f_usuario.cod_sexo`, con su clave foránea, y la tabla `d_sexo` (DP-51) |

**Por qué se vacía el catálogo antes de cambiar su estructura.** `d_categoria`
nunca está vacía: la V1 la sembró en una migración. Si las columnas nuevas y
`chk_categoria_icono` se añadieran con el catálogo antiguo dentro, fallarían,
porque sus categorías de nivel 1 no tienen icono. Vaciarla primero permite
declarar las columnas `NOT NULL` y las restricciones sin valores provisionales.

**Las migraciones 13 y 16 fallan si hay movimientos.** Es deliberado (D-27): la
13 añade `tipo_movimiento` como `NOT NULL` sin valor por defecto, y la 16 choca
con la clave `NO ACTION` de los movimientos hacia su categoría. Un fallo ruidoso
es mejor que reasignar datos sin que nadie lo decida. Borrar el catálogo antiguo
no es borrar datos de usuario: es deshacer la siembra de la migración 9.

**La migración 21 no falla con datos:** borra el sexo de las personas que ya
existan, que es justo lo decidido en DP-51.

**En local, una vez:** `prisma migrate reset`, con confirmación expresa
(`AGENTS.md`). Borra también los usuarios de prueba. La rama de desarrollo de
Neon necesitará lo mismo en la V3.

---

## 12. Trazabilidad

| Elemento del modelo | Requisitos y decisiones |
|---|---|
| `uq_usuario_email` sobre `lower(email)` | RF-012, RF-015 |
| `pass_hash` | RN-001, D-09 |
| Sin `cod_sexo` ni `d_sexo` | RF-011 (retirado), RF-100, RF-104, DP-51 |
| `cod_moneda` en `f_usuario` y en `f_movimiento` | RN-007, RN-008, RF-078 |
| `f_movimiento` con `tipo_movimiento` | RN-014, RF-081, D-18 |
| `chk_importe_positivo` | RF-074, RN-009 |
| `value_movimiento NUMERIC(12,2)` | RF-075, RN-012, Principio III |
| `cod_publico` y `uq_movimiento_publico` | RF-136, RF-097, D-21 |
| `fk_movimiento_categoria_tipo` | RN-014, RF-071, RF-098, D-19 |
| `fk_categoria_padre_tipo` | RN-019, D-19 |
| `cod_categoria` apuntando a la más concreta | RF-071, RN-004 |
| `chk_jerarquia` y `trg_categoria_jerarquia` | RN-004, RN-019, RF-156, RF-157, RF-176 |
| `id_user` en `d_categoria` | RN-005, RF-133, RF-176, D-22 |
| `seq_categoria_propia` y `chk_categoria_rango` | DP-09, D-22 |
| `uq_categoria_hermanas_sistema` y `_propias` | RN-016, RF-159, RF-160, RF-173 |
| `activo` en categorías propias | RF-168, RF-170 a RF-173 |
| `cod_icono`, `chk_categoria_icono` y `d_icono` | RN-018, RF-051, RF-155, RF-161, D-23 |
| `v_categoria_plana` y filtrado por nivel y dueña | RF-054, RF-062, RF-063, RF-172, RF-175, RF-176, RN-013 |
| `idx_movimiento_usuario_orden` | RF-050, RF-052, RF-053, RF-067, D-20 |
| `f_unaccent` e índice GIN | RF-054, RF-065 |
| `fecha_movimiento DATE` sin zona | RN-003, RF-068, D-06, D-28 |
| `created_at` inmutable y su disparador | RF-050, RF-067 |
| `ON DELETE CASCADE` hacia movimientos, categorías propias y sesiones | RF-122, RF-123, RF-124 |
| Claves `NO ACTION` hacia la categoría | RN-020, RF-166 a RF-169 |
| Bloqueo de la fila de `f_usuario` | RN-017, RF-158, D-26 |
| `fecha_baja` creada pero inactiva | RN-011 |
| `refresh_token` con familia y rotación | RF-024 a RF-027 |
| `id_user` nunca aceptado del cliente | RF-133, Principio I |
