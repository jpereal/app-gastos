-- CreateTable
CREATE TABLE "f_recurrente" (
    "id_recurrente" BIGSERIAL NOT NULL,
    "cod_publico" UUID NOT NULL DEFAULT gen_random_uuid(),
    "id_user" UUID NOT NULL,
    "tipo_movimiento" TEXT NOT NULL,
    "dsc_recurrente" TEXT NOT NULL,
    "value_recurrente" DECIMAL(12,2) NOT NULL,
    "cod_categoria" INTEGER NOT NULL,
    "periodicidad" TEXT NOT NULL,
    "fecha_inicio" DATE NOT NULL,
    "fecha_fin" DATE,
    "estado" TEXT NOT NULL DEFAULT 'activo',
    "motivo_pausa" TEXT,
    "generado_hasta" DATE NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "f_recurrente_pkey" PRIMARY KEY ("id_recurrente"),
    CONSTRAINT "chk_recurrente_tipo" CHECK ("tipo_movimiento" IN ('gasto', 'ingreso')),
    CONSTRAINT "chk_recurrente_importe" CHECK ("value_recurrente" > 0),
    CONSTRAINT "chk_recurrente_descripcion" CHECK (length(trim("dsc_recurrente")) BETWEEN 1 AND 120),
    CONSTRAINT "chk_recurrente_periodicidad" CHECK ("periodicidad" IN ('mensual', 'semanal')),
    CONSTRAINT "chk_recurrente_fechas" CHECK ("fecha_fin" IS NULL OR "fecha_fin" >= "fecha_inicio"),
    CONSTRAINT "chk_recurrente_estado" CHECK ("estado" IN ('activo', 'pausado', 'terminado', 'eliminado')),
    CONSTRAINT "chk_recurrente_motivo" CHECK ("motivo_pausa" IS NULL OR "motivo_pausa" IN ('persona', 'categoria_desactivada')),
    CONSTRAINT "chk_recurrente_pausa" CHECK (("estado" = 'pausado') = ("motivo_pausa" IS NOT NULL))
);

-- CreateIndex
CREATE UNIQUE INDEX "uq_recurrente_publico" ON "f_recurrente"("cod_publico");

-- CreateIndex
CREATE INDEX "idx_recurrente_usuario" ON "f_recurrente"("id_user");

-- CreateIndex (parcial a mano)
CREATE INDEX "idx_recurrente_vivo" ON "f_recurrente"("id_recurrente")
  WHERE "estado" IN ('activo', 'pausado');

-- AddForeignKey
ALTER TABLE "f_recurrente" ADD CONSTRAINT "f_recurrente_id_user_fkey" FOREIGN KEY ("id_user") REFERENCES "f_usuario"("id_user") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "f_recurrente" ADD CONSTRAINT "fk_recurrente_categoria_tipo" FOREIGN KEY ("cod_categoria", "tipo_movimiento") REFERENCES "d_categoria"("cod_categoria", "tipo_movimiento") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- Disparador de auditoría
CREATE TRIGGER trg_recurrente_auditoria
  BEFORE UPDATE ON "f_recurrente"
  FOR EACH ROW EXECUTE FUNCTION trg_auditoria();
