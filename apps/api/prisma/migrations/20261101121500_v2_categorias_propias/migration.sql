-- 1. Crear secuencia para categorías propias
CREATE SEQUENCE seq_categoria_propia START WITH 10000000;

-- 2. Modificar d_categoria para usar el valor por defecto de la secuencia
ALTER TABLE "d_categoria" ALTER COLUMN "cod_categoria" SET DEFAULT nextval('seq_categoria_propia');

-- 3. Añadir columnas a d_categoria (sobre tabla vacía)
ALTER TABLE "d_categoria" ADD COLUMN "tipo_movimiento" TEXT NOT NULL;
ALTER TABLE "d_categoria" ADD COLUMN "id_user" UUID NULL;
ALTER TABLE "d_categoria" ADD COLUMN "cod_icono" SMALLINT NULL;

-- 4. Claves foráneas de id_user y cod_icono
ALTER TABLE "d_categoria" ADD CONSTRAINT "d_categoria_id_user_fkey"
  FOREIGN KEY ("id_user") REFERENCES "f_usuario"("id_user") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "d_categoria" ADD CONSTRAINT "d_categoria_cod_icono_fkey"
  FOREIGN KEY ("cod_icono") REFERENCES "d_icono"("cod_icono") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- 5. Restricciones CHECK
ALTER TABLE "d_categoria" ADD CONSTRAINT "chk_categoria_tipo"
  CHECK ("tipo_movimiento" IN ('gasto', 'ingreso'));

ALTER TABLE "d_categoria" ADD CONSTRAINT "chk_categoria_rango"
  CHECK (
    ("id_user" IS NULL AND "cod_categoria" < 10000000) OR
    ("id_user" IS NOT NULL AND "cod_categoria" >= 10000000)
  );

ALTER TABLE "d_categoria" ADD CONSTRAINT "chk_categoria_icono"
  CHECK (("nivel" = 1) = ("cod_icono" IS NOT NULL));

ALTER TABLE "d_categoria" ADD CONSTRAINT "chk_categoria_nombre"
  CHECK (length(trim("dsc_categoria")) BETWEEN 1 AND 60);

-- 6. uq_categoria_tipo
ALTER TABLE "d_categoria" ADD CONSTRAINT "uq_categoria_tipo"
  UNIQUE ("cod_categoria", "tipo_movimiento");

-- 7. Clave foránea autorreferencial compuesta fk_categoria_padre_tipo
ALTER TABLE "d_categoria" DROP CONSTRAINT IF EXISTS "d_categoria_cod_padre_fkey";

ALTER TABLE "d_categoria" ADD CONSTRAINT "fk_categoria_padre_tipo"
  FOREIGN KEY ("cod_padre", "tipo_movimiento")
  REFERENCES "d_categoria"("cod_categoria", "tipo_movimiento")
  ON DELETE NO ACTION ON UPDATE NO ACTION;

-- 8. Clave foránea compuesta en f_movimiento hacia d_categoria
ALTER TABLE "f_movimiento" DROP CONSTRAINT IF EXISTS "f_movimiento_cod_categoria_fkey";

ALTER TABLE "f_movimiento" ADD CONSTRAINT "fk_movimiento_categoria_tipo"
  FOREIGN KEY ("cod_categoria", "tipo_movimiento")
  REFERENCES "d_categoria"("cod_categoria", "tipo_movimiento")
  ON DELETE NO ACTION ON UPDATE NO ACTION;

-- 9. Índices de hermanas del sistema y propias
DROP INDEX IF EXISTS "uq_categoria_hermanas";

CREATE UNIQUE INDEX "uq_categoria_hermanas_sistema"
  ON "d_categoria" (COALESCE("cod_padre", 0), "tipo_movimiento", f_unaccent(lower("dsc_categoria")))
  WHERE "id_user" IS NULL;

CREATE UNIQUE INDEX "uq_categoria_hermanas_propias"
  ON "d_categoria" ("id_user", COALESCE("cod_padre", 0), "tipo_movimiento", f_unaccent(lower("dsc_categoria")))
  WHERE "id_user" IS NOT NULL AND "activo";

CREATE INDEX "idx_categoria_usuario" ON "d_categoria"("id_user") WHERE "id_user" IS NOT NULL;

-- 10. Función y disparador de jerarquía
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
