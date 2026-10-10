ALTER TABLE "f_usuario"
  ADD CONSTRAINT "chk_email_formato" CHECK ("email" ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  ADD CONSTRAINT "chk_nombre"        CHECK (length(trim("nombre")) BETWEEN 1 AND 80),
  ADD CONSTRAINT "chk_apellidos"     CHECK ("apellidos" IS NULL OR length(trim("apellidos")) <= 120);

ALTER TABLE "f_gasto"
  ADD CONSTRAINT "chk_importe_positivo" CHECK ("value_gasto" > 0),
  ADD CONSTRAINT "chk_descripcion"      CHECK (length(trim("dsc_gasto")) BETWEEN 1 AND 120);