-- AlterTable
ALTER TABLE "f_movimiento" ADD COLUMN "cod_publico" UUID NOT NULL DEFAULT gen_random_uuid();

-- CreateIndex
CREATE UNIQUE INDEX "uq_movimiento_publico" ON "f_movimiento"("cod_publico");

-- DropIndex & CreateIndex
DROP INDEX "idx_movimiento_usuario_orden";
CREATE INDEX "idx_movimiento_usuario_orden" ON "f_movimiento"("id_user", "fecha_movimiento" DESC, "created_at" DESC, "cod_publico" DESC);
