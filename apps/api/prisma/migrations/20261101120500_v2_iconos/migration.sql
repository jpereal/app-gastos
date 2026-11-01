-- CreateTable
CREATE TABLE "d_icono" (
  "cod_icono" SMALLINT NOT NULL,
  "dsc_icono" TEXT NOT NULL,
  "orden" SMALLINT NOT NULL DEFAULT 0,

  CONSTRAINT "d_icono_pkey" PRIMARY KEY ("cod_icono"),
  CONSTRAINT "chk_icono_nombre" CHECK (length(trim("dsc_icono")) BETWEEN 1 AND 60)
);

-- CreateIndex
CREATE UNIQUE INDEX "uq_icono_nombre" ON "d_icono"(lower("dsc_icono"));

-- Seed d_icono con los 34 iconos de DESIGN.md §10 y los códigos de data-model.md §4.2
INSERT INTO "d_icono" ("cod_icono", "dsc_icono", "orden") VALUES
  (1, 'Casa', 1),
  (2, 'Cesta de la compra', 2),
  (3, 'Máscaras de teatro', 3),
  (4, 'Bolsa de compras', 4),
  (5, 'Calculadora', 5),
  (6, 'Autobús', 6),
  (7, 'Cabeza de perfil con un corazón dentro, cuello corto', 7),
  (8, 'Corazón con pulso', 8),
  (9, 'Birrete', 9),
  (10, 'Familia: dos adultos y un niño', 10),
  (11, 'Avión', 11),
  (12, 'Huella', 12),
  (13, 'Mano con corazón', 13),
  (14, 'Círculo discontinuo', 14),
  (21, 'Maletín', 21),
  (22, 'Portátil', 22),
  (23, 'Gráfico ascendente', 23),
  (24, 'Llavero: anilla y dos llaves separadas que cuelgan de ella', 24),
  (25, 'Mano con moneda', 25),
  (26, 'Flecha de retorno', 26),
  (27, 'Regalo', 27),
  (28, 'Etiqueta de precio, sin símbolo de moneda', 28),
  (41, 'Estrella', 41),
  (42, 'Bandera', 42),
  (43, 'Marcador', 43),
  (44, 'Cartera', 44),
  (45, 'Hucha', 45),
  (46, 'Calendario', 46),
  (47, 'Llave inglesa', 47),
  (48, 'Hoja', 48),
  (49, 'Nota musical', 49),
  (50, 'Balón', 50),
  (51, 'Taza de café', 51),
  (52, 'Bombilla', 52);
