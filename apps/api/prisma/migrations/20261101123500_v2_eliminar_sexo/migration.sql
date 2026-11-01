-- DropForeignKey
ALTER TABLE "f_usuario" DROP CONSTRAINT IF EXISTS "f_usuario_cod_sexo_fkey";

-- AlterTable
ALTER TABLE "f_usuario" DROP COLUMN IF EXISTS "cod_sexo";

-- DropTable
DROP TABLE IF EXISTS "d_sexo";
