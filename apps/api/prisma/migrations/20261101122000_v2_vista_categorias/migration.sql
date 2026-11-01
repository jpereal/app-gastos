DROP VIEW IF EXISTS "v_categoria_plana";

CREATE VIEW "v_categoria_plana" AS
SELECT
  c.cod_categoria,
  c.nivel,
  c.activo,
  c.tipo_movimiento,
  c.id_user,

  CASE c.nivel WHEN 1 THEN c.cod_categoria
               WHEN 2 THEN p1.cod_categoria
               ELSE        p2.cod_categoria END AS cod_categoria_n1,
  CASE c.nivel WHEN 1 THEN c.dsc_categoria
               WHEN 2 THEN p1.dsc_categoria
               ELSE        p2.dsc_categoria END AS dsc_categoria_n1,
  CASE c.nivel WHEN 1 THEN c.cod_icono
               WHEN 2 THEN p1.cod_icono
               ELSE        p2.cod_icono     END AS cod_icono_n1,

  CASE c.nivel WHEN 2 THEN c.cod_categoria
               WHEN 3 THEN p1.cod_categoria END AS cod_categoria_n2,
  CASE c.nivel WHEN 2 THEN c.dsc_categoria
               WHEN 3 THEN p1.dsc_categoria END AS dsc_categoria_n2,

  CASE c.nivel WHEN 3 THEN c.cod_categoria END AS cod_categoria_n3,
  CASE c.nivel WHEN 3 THEN c.dsc_categoria END AS dsc_categoria_n3

FROM d_categoria c
LEFT JOIN d_categoria p1 ON p1.cod_categoria = c.cod_padre     -- madre
LEFT JOIN d_categoria p2 ON p2.cod_categoria = p1.cod_padre;   -- abuela
