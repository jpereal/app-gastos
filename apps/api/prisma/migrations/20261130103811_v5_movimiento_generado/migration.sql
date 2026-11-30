-- AlterTable
ALTER TABLE "f_movimiento" ADD COLUMN     "fecha_generacion" DATE,
ADD COLUMN     "id_recurrente" BIGINT;

-- Constraint chk_movimiento_generado
ALTER TABLE "f_movimiento" ADD CONSTRAINT "chk_movimiento_generado" CHECK (("id_recurrente" IS NULL) = ("fecha_generacion" IS NULL));

-- UniqueIndex parcial uq_movimiento_generado
CREATE UNIQUE INDEX "uq_movimiento_generado" ON "f_movimiento"("id_recurrente", "fecha_generacion") WHERE "id_recurrente" IS NOT NULL;

-- AddForeignKey
ALTER TABLE "f_movimiento" ADD CONSTRAINT "f_movimiento_id_recurrente_fkey" FOREIGN KEY ("id_recurrente") REFERENCES "f_recurrente"("id_recurrente") ON DELETE NO ACTION ON UPDATE NO ACTION;
