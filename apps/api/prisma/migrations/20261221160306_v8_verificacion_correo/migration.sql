-- AlterTable
ALTER TABLE "f_usuario" ADD COLUMN     "correo_verificado_en" TIMESTAMPTZ(6),
ADD COLUMN     "es_demostracion" BOOLEAN NOT NULL DEFAULT false;

-- V8: una cuenta de demostración nace verificada (RF-259)
ALTER TABLE "f_usuario"
  ADD CONSTRAINT "chk_demostracion_verificada"
    CHECK (NOT "es_demostracion" OR "correo_verificado_en" IS NOT NULL);

-- V8: cuentas que el proceso diario puede borrar (RF-250)
CREATE INDEX "idx_usuario_sin_verificar" ON "f_usuario" ("fecha_registro")
  WHERE "correo_verificado_en" IS NULL;
