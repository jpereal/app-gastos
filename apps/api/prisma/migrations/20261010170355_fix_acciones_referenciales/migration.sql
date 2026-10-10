-- DropForeignKey
ALTER TABLE "d_categoria" DROP CONSTRAINT "d_categoria_cod_padre_fkey";

-- DropForeignKey
ALTER TABLE "f_usuario" DROP CONSTRAINT "f_usuario_cod_sexo_fkey";

-- AddForeignKey
ALTER TABLE "d_categoria" ADD CONSTRAINT "d_categoria_cod_padre_fkey" FOREIGN KEY ("cod_padre") REFERENCES "d_categoria"("cod_categoria") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "f_usuario" ADD CONSTRAINT "f_usuario_cod_sexo_fkey" FOREIGN KEY ("cod_sexo") REFERENCES "d_sexo"("cod_sexo") ON DELETE NO ACTION ON UPDATE NO ACTION;
