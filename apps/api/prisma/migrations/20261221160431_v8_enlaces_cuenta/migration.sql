-- CreateTable
CREATE TABLE "f_enlace_cuenta" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "id_user" UUID NOT NULL,
    "tipo" TEXT NOT NULL,
    "token_hash" TEXT NOT NULL,
    "expira_en" TIMESTAMPTZ(6) NOT NULL,
    "usado_en" TIMESTAMPTZ(6),
    "anulado_en" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "f_enlace_cuenta_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "uq_enlace_hash" ON "f_enlace_cuenta"("token_hash");

-- CreateIndex
CREATE INDEX "idx_enlace_usuario_tipo" ON "f_enlace_cuenta"("id_user", "tipo", "created_at");

-- AddForeignKey
ALTER TABLE "f_enlace_cuenta" ADD CONSTRAINT "f_enlace_cuenta_id_user_fkey" FOREIGN KEY ("id_user") REFERENCES "f_usuario"("id_user") ON DELETE CASCADE ON UPDATE CASCADE;

-- V8: restricciones CHECK de f_enlace_cuenta (data-model.md §5.6)
ALTER TABLE "f_enlace_cuenta"
  ADD CONSTRAINT "chk_enlace_tipo" CHECK ("tipo" IN ('verificacion', 'recuperacion')),
  ADD CONSTRAINT "chk_enlace_caducidad" CHECK ("expira_en" > "created_at");
