-- 1. Renombrar tabla
ALTER TABLE "f_gasto" RENAME TO "f_movimiento";

-- 2. Renombrar secuencia si existe
ALTER SEQUENCE IF EXISTS "f_gasto_id_gasto_seq" RENAME TO "f_movimiento_id_movimiento_seq";

-- 3. Renombrar clave primaria
ALTER TABLE "f_movimiento" RENAME CONSTRAINT "f_gasto_pkey" TO "f_movimiento_pkey";

-- 4. Renombrar columnas
ALTER TABLE "f_movimiento" RENAME COLUMN "id_gasto" TO "id_movimiento";
ALTER TABLE "f_movimiento" RENAME COLUMN "dsc_gasto" TO "dsc_movimiento";
ALTER TABLE "f_movimiento" RENAME COLUMN "value_gasto" TO "value_movimiento";
ALTER TABLE "f_movimiento" RENAME COLUMN "fecha_gasto" TO "fecha_movimiento";

-- 5. Añadir columna tipo_movimiento NOT NULL sin valor por defecto (falla si hay filas)
ALTER TABLE "f_movimiento" ADD COLUMN "tipo_movimiento" TEXT NOT NULL;
ALTER TABLE "f_movimiento" ADD CONSTRAINT "chk_movimiento_tipo" CHECK ("tipo_movimiento" IN ('gasto', 'ingreso'));

-- 6. Renombrar claves foráneas
ALTER TABLE "f_movimiento" RENAME CONSTRAINT "f_gasto_id_user_fkey" TO "f_movimiento_id_user_fkey";
ALTER TABLE "f_movimiento" RENAME CONSTRAINT "f_gasto_cod_moneda_fkey" TO "f_movimiento_cod_moneda_fkey";
ALTER TABLE "f_movimiento" RENAME CONSTRAINT "f_gasto_cod_categoria_fkey" TO "f_movimiento_cod_categoria_fkey";

-- 7. Renombrar índices
ALTER INDEX "idx_gasto_usuario_orden" RENAME TO "idx_movimiento_usuario_orden";
ALTER INDEX "idx_gasto_busqueda" RENAME TO "idx_movimiento_busqueda";

-- 8. Renombrar disparador
ALTER TRIGGER "trg_gasto_auditoria" ON "f_movimiento" RENAME TO "trg_movimiento_auditoria";
