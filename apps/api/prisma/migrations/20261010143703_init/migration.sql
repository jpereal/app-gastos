-- CreateTable
CREATE TABLE "d_pais" (
    "cod_pais" CHAR(2) NOT NULL,
    "dsc_pais" TEXT NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "d_pais_pkey" PRIMARY KEY ("cod_pais")
);

-- CreateTable
CREATE TABLE "d_moneda" (
    "cod_moneda" CHAR(3) NOT NULL,
    "dsc_moneda" TEXT NOT NULL,
    "simbolo" TEXT NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "d_moneda_pkey" PRIMARY KEY ("cod_moneda")
);

-- CreateTable
CREATE TABLE "d_sexo" (
    "cod_sexo" SMALLINT NOT NULL,
    "dsc_sexo" TEXT NOT NULL,

    CONSTRAINT "d_sexo_pkey" PRIMARY KEY ("cod_sexo")
);

-- CreateTable
CREATE TABLE "d_categoria" (
    "cod_categoria" INTEGER NOT NULL,
    "cod_padre" INTEGER,
    "nivel" SMALLINT NOT NULL,
    "dsc_categoria" TEXT NOT NULL,
    "orden" SMALLINT NOT NULL DEFAULT 0,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "d_categoria_pkey" PRIMARY KEY ("cod_categoria")
);

-- CreateTable
CREATE TABLE "f_usuario" (
    "id_user" UUID NOT NULL DEFAULT gen_random_uuid(),
    "email" TEXT NOT NULL,
    "pass_hash" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "apellidos" TEXT,
    "cod_sexo" SMALLINT,
    "cod_pais" CHAR(2) NOT NULL,
    "cod_moneda" CHAR(3) NOT NULL,
    "fecha_registro" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_baja" TIMESTAMPTZ(6),
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "f_usuario_pkey" PRIMARY KEY ("id_user")
);

-- CreateTable
CREATE TABLE "f_gasto" (
    "id_gasto" BIGSERIAL NOT NULL,
    "id_user" UUID NOT NULL,
    "dsc_gasto" TEXT NOT NULL,
    "value_gasto" DECIMAL(12,2) NOT NULL,
    "cod_moneda" CHAR(3) NOT NULL,
    "cod_categoria" INTEGER NOT NULL,
    "fecha_gasto" DATE NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "f_gasto_pkey" PRIMARY KEY ("id_gasto")
);

-- CreateTable
CREATE TABLE "refresh_token" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "id_user" UUID NOT NULL,
    "id_familia" UUID NOT NULL,
    "token_hash" TEXT NOT NULL,
    "expira_en" TIMESTAMPTZ(6) NOT NULL,
    "usado_en" TIMESTAMPTZ(6),
    "revocado_en" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "refresh_token_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "idx_categoria_padre" ON "d_categoria"("cod_padre");

-- CreateIndex
CREATE INDEX "idx_gasto_usuario_orden" ON "f_gasto"("id_user", "fecha_gasto" DESC, "created_at" DESC, "id_gasto" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "uq_refresh_hash" ON "refresh_token"("token_hash");

-- CreateIndex
CREATE INDEX "idx_refresh_user" ON "refresh_token"("id_user");

-- CreateIndex
CREATE INDEX "idx_refresh_familia" ON "refresh_token"("id_familia");

-- AddForeignKey
ALTER TABLE "d_categoria" ADD CONSTRAINT "d_categoria_cod_padre_fkey" FOREIGN KEY ("cod_padre") REFERENCES "d_categoria"("cod_categoria") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "f_usuario" ADD CONSTRAINT "f_usuario_cod_sexo_fkey" FOREIGN KEY ("cod_sexo") REFERENCES "d_sexo"("cod_sexo") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "f_usuario" ADD CONSTRAINT "f_usuario_cod_pais_fkey" FOREIGN KEY ("cod_pais") REFERENCES "d_pais"("cod_pais") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "f_usuario" ADD CONSTRAINT "f_usuario_cod_moneda_fkey" FOREIGN KEY ("cod_moneda") REFERENCES "d_moneda"("cod_moneda") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "f_gasto" ADD CONSTRAINT "f_gasto_id_user_fkey" FOREIGN KEY ("id_user") REFERENCES "f_usuario"("id_user") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "f_gasto" ADD CONSTRAINT "f_gasto_cod_moneda_fkey" FOREIGN KEY ("cod_moneda") REFERENCES "d_moneda"("cod_moneda") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "f_gasto" ADD CONSTRAINT "f_gasto_cod_categoria_fkey" FOREIGN KEY ("cod_categoria") REFERENCES "d_categoria"("cod_categoria") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "refresh_token" ADD CONSTRAINT "refresh_token_id_user_fkey" FOREIGN KEY ("id_user") REFERENCES "f_usuario"("id_user") ON DELETE CASCADE ON UPDATE CASCADE;
