ALTER TABLE "d_categoria"
  ADD CONSTRAINT "chk_nivel" CHECK ("nivel" BETWEEN 1 AND 3);

ALTER TABLE "d_categoria"
  ADD CONSTRAINT "chk_jerarquia" CHECK (
    ("nivel" = 1 AND "cod_padre" IS NULL) OR
    ("nivel" > 1 AND "cod_padre" IS NOT NULL)
  );

CREATE UNIQUE INDEX "uq_categoria_hermanas"
  ON "d_categoria" (COALESCE("cod_padre", 0), lower("dsc_categoria"));