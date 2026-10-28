-- DropForeignKey
ALTER TABLE "f_gasto" DROP CONSTRAINT "f_gasto_cod_categoria_fkey";

-- DropForeignKey
ALTER TABLE "f_gasto" DROP CONSTRAINT "f_gasto_cod_moneda_fkey";

-- DropForeignKey
ALTER TABLE "f_usuario" DROP CONSTRAINT "f_usuario_cod_moneda_fkey";

-- DropForeignKey
ALTER TABLE "f_usuario" DROP CONSTRAINT "f_usuario_cod_pais_fkey";

-- AddForeignKey
ALTER TABLE "f_usuario" ADD CONSTRAINT "f_usuario_cod_pais_fkey" FOREIGN KEY ("cod_pais") REFERENCES "d_pais"("cod_pais") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "f_usuario" ADD CONSTRAINT "f_usuario_cod_moneda_fkey" FOREIGN KEY ("cod_moneda") REFERENCES "d_moneda"("cod_moneda") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "f_gasto" ADD CONSTRAINT "f_gasto_cod_moneda_fkey" FOREIGN KEY ("cod_moneda") REFERENCES "d_moneda"("cod_moneda") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "f_gasto" ADD CONSTRAINT "f_gasto_cod_categoria_fkey" FOREIGN KEY ("cod_categoria") REFERENCES "d_categoria"("cod_categoria") ON DELETE NO ACTION ON UPDATE NO ACTION;
