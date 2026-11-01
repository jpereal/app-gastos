-- Borra las 147 categorías de la V1 de las nietas a la raíz (D-27)
-- Falla si hay algún movimiento por la clave foránea NO ACTION hacia d_categoria
DELETE FROM "d_categoria" WHERE "nivel" = 3;
DELETE FROM "d_categoria" WHERE "nivel" = 2;
DELETE FROM "d_categoria" WHERE "nivel" = 1;
