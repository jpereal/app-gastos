-- NOTA: fichero de referencia. La fuente vigente es la migración
-- apps/api/prisma/migrations/20261010145301_seed_categorias (más la
-- verificación de volumen de 20261010170547_verificar_volumen_categorias).
-- La migración no lleva BEGIN/COMMIT porque Prisma ya ejecuta cada migración
-- en su propia transacción; el recuento de volumen está en una migración
-- aparte porque una migración aplicada no se edita (8705ab2).

-- Siembra del catálogo de categorías · d_categoria
-- Generado a partir de categorias_gastos.json v1.0
-- Resuelve CA-01 de spec.md · Requisitos RF-071, RF-072, RN-004, RN-005
--
-- Esquema de códigos: cod = N1*10000 + N2*100 + N3
--   N1 ∈ 1..99, N2 ∈ 1..99, N3 ∈ 1..99 → sin solapamiento posible por construcción
--   El código implica el nivel y el padre, lo que permite verificarlo al final
--
-- IDEMPOTENTE: puede ejecutarse varias veces sin duplicar.
-- Los códigos son PERMANENTES: no se renumeran nunca. El orden de
-- presentación lo gobierna la columna 'orden', no el código.

BEGIN;

-- ───────── Nivel 1 ─────────
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (10000, NULL, 1, 'Hogar', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (20000, NULL, 1, 'Alimentación', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (30000, NULL, 1, 'Transporte', 3, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (40000, NULL, 1, 'Cuidado personal', 4, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (50000, NULL, 1, 'Salud', 5, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (60000, NULL, 1, 'Ocio y cultura', 6, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (70000, NULL, 1, 'Viajes y vacaciones', 7, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (80000, NULL, 1, 'Compras y servicios digitales', 8, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (90000, NULL, 1, 'Educación y desarrollo', 9, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (100000, NULL, 1, 'Finanzas y seguros', 10, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (110000, NULL, 1, 'Otros', 11, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- ───────── Nivel 2 ─────────
-- Hogar > Vivienda
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (10100, 10000, 2, 'Vivienda', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Hogar > Suministros
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (10200, 10000, 2, 'Suministros', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Hogar > Mantenimiento y reparaciones
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (10300, 10000, 2, 'Mantenimiento y reparaciones', 3, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Hogar > Mobiliario y decoración
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (10400, 10000, 2, 'Mobiliario y decoración', 4, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Hogar > Limpieza y hogar
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (10500, 10000, 2, 'Limpieza y hogar', 5, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Alimentación > Supermercado
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (20100, 20000, 2, 'Supermercado', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Alimentación > Restauración
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (20200, 20000, 2, 'Restauración', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Alimentación > Bebidas y ocio gastronómico
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (20300, 20000, 2, 'Bebidas y ocio gastronómico', 3, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Transporte > Vehículo propio
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (30100, 30000, 2, 'Vehículo propio', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Transporte > Transporte público
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (30200, 30000, 2, 'Transporte público', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Transporte > Taxi y VTC
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (30300, 30000, 2, 'Taxi y VTC', 3, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Transporte > Viajes largos
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (30400, 30000, 2, 'Viajes largos', 4, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Cuidado personal > Gimnasio y deporte
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (40100, 40000, 2, 'Gimnasio y deporte', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Cuidado personal > Peluquería y estética
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (40200, 40000, 2, 'Peluquería y estética', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Cuidado personal > Higiene y cosmética
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (40300, 40000, 2, 'Higiene y cosmética', 3, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Salud > Consultas médicas
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (50100, 50000, 2, 'Consultas médicas', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Salud > Farmacia
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (50200, 50000, 2, 'Farmacia', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Salud > Seguros de salud
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (50300, 50000, 2, 'Seguros de salud', 3, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Salud > Óptica y audición
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (50400, 50000, 2, 'Óptica y audición', 4, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Ocio y cultura > Entretenimiento
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (60100, 60000, 2, 'Entretenimiento', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Ocio y cultura > Suscripciones digitales
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (60200, 60000, 2, 'Suscripciones digitales', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Ocio y cultura > Cultura
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (60300, 60000, 2, 'Cultura', 3, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Viajes y vacaciones > Alojamiento
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (70100, 70000, 2, 'Alojamiento', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Viajes y vacaciones > Transporte del viaje
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (70200, 70000, 2, 'Transporte del viaje', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Viajes y vacaciones > Actividades y excursiones
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (70300, 70000, 2, 'Actividades y excursiones', 3, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Viajes y vacaciones > Comidas durante el viaje
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (70400, 70000, 2, 'Comidas durante el viaje', 4, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Compras y servicios digitales > Electrónica
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (80100, 80000, 2, 'Electrónica', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Compras y servicios digitales > Software y servicios
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (80200, 80000, 2, 'Software y servicios', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Compras y servicios digitales > Ropa y calzado
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (80300, 80000, 2, 'Ropa y calzado', 3, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Compras y servicios digitales > Regalos
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (80400, 80000, 2, 'Regalos', 4, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Compras y servicios digitales > Caprichos
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (80500, 80000, 2, 'Caprichos', 5, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Educación y desarrollo > Formación reglada
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (90100, 90000, 2, 'Formación reglada', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Educación y desarrollo > Cursos online
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (90200, 90000, 2, 'Cursos online', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Educación y desarrollo > Libros y material
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (90300, 90000, 2, 'Libros y material', 3, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Educación y desarrollo > Certificaciones
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (90400, 90000, 2, 'Certificaciones', 4, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Finanzas y seguros > Impuestos
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (100100, 100000, 2, 'Impuestos', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Finanzas y seguros > Comisiones bancarias
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (100200, 100000, 2, 'Comisiones bancarias', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Finanzas y seguros > Seguros
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (100300, 100000, 2, 'Seguros', 3, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Finanzas y seguros > Préstamos y deudas
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (100400, 100000, 2, 'Préstamos y deudas', 4, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Finanzas y seguros > Ahorro e inversión
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (100500, 100000, 2, 'Ahorro e inversión', 5, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Otros > Gastos imprevistos
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (110100, 110000, 2, 'Gastos imprevistos', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Otros > Bodas
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (110200, 110000, 2, 'Bodas', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Otros > Aficiones/hobbies
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (110300, 110000, 2, 'Aficiones/hobbies', 3, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- ───────── Nivel 3 ─────────
-- Vivienda > Alquiler
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (10101, 10100, 3, 'Alquiler', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Vivienda > Hipoteca
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (10102, 10100, 3, 'Hipoteca', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Vivienda > Comunidad
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (10103, 10100, 3, 'Comunidad', 3, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Vivienda > IBI y tasas
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (10104, 10100, 3, 'IBI y tasas', 4, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Vivienda > Seguro del hogar
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (10105, 10100, 3, 'Seguro del hogar', 5, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Suministros > Electricidad
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (10201, 10200, 3, 'Electricidad', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Suministros > Gas
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (10202, 10200, 3, 'Gas', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Suministros > Agua
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (10203, 10200, 3, 'Agua', 3, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Suministros > Internet y telefonía fija
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (10204, 10200, 3, 'Internet y telefonía fija', 4, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Suministros > Basuras
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (10205, 10200, 3, 'Basuras', 5, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Mantenimiento y reparaciones > Reparaciones menores
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (10301, 10300, 3, 'Reparaciones menores', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Mantenimiento y reparaciones > Fontanería
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (10302, 10300, 3, 'Fontanería', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Mantenimiento y reparaciones > Electricidad
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (10303, 10300, 3, 'Electricidad', 3, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Mantenimiento y reparaciones > Pintura
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (10304, 10300, 3, 'Pintura', 4, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Mantenimiento y reparaciones > Electrodomésticos
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (10305, 10300, 3, 'Electrodomésticos', 5, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Mobiliario y decoración > Muebles
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (10401, 10400, 3, 'Muebles', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Mobiliario y decoración > Textiles del hogar
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (10402, 10400, 3, 'Textiles del hogar', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Mobiliario y decoración > Menaje
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (10403, 10400, 3, 'Menaje', 3, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Mobiliario y decoración > Objetos decorativos
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (10404, 10400, 3, 'Objetos decorativos', 4, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Limpieza y hogar > Productos de limpieza
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (10501, 10500, 3, 'Productos de limpieza', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Limpieza y hogar > Servicio doméstico
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (10502, 10500, 3, 'Servicio doméstico', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Supermercado > Frutas y verduras
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (20101, 20100, 3, 'Frutas y verduras', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Supermercado > Carne
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (20102, 20100, 3, 'Carne', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Supermercado > Pescado
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (20103, 20100, 3, 'Pescado', 3, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Supermercado > Lácteos
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (20104, 20100, 3, 'Lácteos', 4, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Supermercado > Panadería
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (20105, 20100, 3, 'Panadería', 5, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Supermercado > Bebidas
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (20106, 20100, 3, 'Bebidas', 6, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Supermercado > Congelados
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (20107, 20100, 3, 'Congelados', 7, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Supermercado > Aperitivos y picoteo
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (20108, 20100, 3, 'Aperitivos y picoteo', 8, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Supermercado > Otros
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (20109, 20100, 3, 'Otros', 9, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Restauración > Restaurantes
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (20201, 20200, 3, 'Restaurantes', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Restauración > Cafeterías
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (20202, 20200, 3, 'Cafeterías', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Restauración > Comida a domicilio
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (20203, 20200, 3, 'Comida a domicilio', 3, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Restauración > Menú del día
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (20204, 20200, 3, 'Menú del día', 4, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Bebidas y ocio gastronómico > Bares
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (20301, 20300, 3, 'Bares', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Bebidas y ocio gastronómico > Copas
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (20302, 20300, 3, 'Copas', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Vehículo propio > Combustible
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (30101, 30100, 3, 'Combustible', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Vehículo propio > Seguro
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (30102, 30100, 3, 'Seguro', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Vehículo propio > Mantenimiento
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (30103, 30100, 3, 'Mantenimiento', 3, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Vehículo propio > ITV
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (30104, 30100, 3, 'ITV', 4, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Vehículo propio > Impuesto de circulación
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (30105, 30100, 3, 'Impuesto de circulación', 5, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Vehículo propio > Parking
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (30106, 30100, 3, 'Parking', 6, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Vehículo propio > Peajes
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (30107, 30100, 3, 'Peajes', 7, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Transporte público > Metro y bus
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (30201, 30200, 3, 'Metro y bus', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Transporte público > Abono transporte
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (30202, 30200, 3, 'Abono transporte', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Transporte público > Tren
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (30203, 30200, 3, 'Tren', 3, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Viajes largos > Avión
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (30401, 30400, 3, 'Avión', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Viajes largos > Tren largo recorrido
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (30402, 30400, 3, 'Tren largo recorrido', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Gimnasio y deporte > Cuota gimnasio
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (40101, 40100, 3, 'Cuota gimnasio', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Gimnasio y deporte > Material deportivo
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (40102, 40100, 3, 'Material deportivo', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Gimnasio y deporte > Clases
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (40103, 40100, 3, 'Clases', 3, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Peluquería y estética > Peluquería
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (40201, 40200, 3, 'Peluquería', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Peluquería y estética > Barbería
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (40202, 40200, 3, 'Barbería', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Peluquería y estética > Estética
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (40203, 40200, 3, 'Estética', 3, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Higiene y cosmética > Productos de higiene
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (40301, 40300, 3, 'Productos de higiene', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Higiene y cosmética > Perfumería
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (40302, 40300, 3, 'Perfumería', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Higiene y cosmética > Maquillaje
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (40303, 40300, 3, 'Maquillaje', 3, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Consultas médicas > Médico privado
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (50101, 50100, 3, 'Médico privado', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Consultas médicas > Dentista
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (50102, 50100, 3, 'Dentista', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Consultas médicas > Fisioterapia
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (50103, 50100, 3, 'Fisioterapia', 3, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Consultas médicas > Psicología
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (50104, 50100, 3, 'Psicología', 4, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Farmacia > Medicamentos
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (50201, 50200, 3, 'Medicamentos', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Farmacia > Parafarmacia
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (50202, 50200, 3, 'Parafarmacia', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Entretenimiento > Cine
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (60101, 60100, 3, 'Cine', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Entretenimiento > Conciertos
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (60102, 60100, 3, 'Conciertos', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Entretenimiento > Eventos deportivos
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (60103, 60100, 3, 'Eventos deportivos', 3, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Suscripciones digitales > Streaming de vídeo
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (60201, 60200, 3, 'Streaming de vídeo', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Suscripciones digitales > Streaming de música
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (60202, 60200, 3, 'Streaming de música', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Suscripciones digitales > Videojuegos
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (60203, 60200, 3, 'Videojuegos', 3, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Suscripciones digitales > Prensa digital
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (60204, 60200, 3, 'Prensa digital', 4, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Cultura > Libros
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (60301, 60300, 3, 'Libros', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Cultura > Museos
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (60302, 60300, 3, 'Museos', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Cultura > Teatros
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (60303, 60300, 3, 'Teatros', 3, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Electrónica > Móviles
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (80101, 80100, 3, 'Móviles', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Electrónica > Ordenadores
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (80102, 80100, 3, 'Ordenadores', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Electrónica > Auriculares y audio
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (80103, 80100, 3, 'Auriculares y audio', 3, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Electrónica > Accesorios
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (80104, 80100, 3, 'Accesorios', 4, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Software y servicios > Apps
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (80201, 80200, 3, 'Apps', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Software y servicios > Cloud
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (80202, 80200, 3, 'Cloud', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Software y servicios > Herramientas de desarrollo
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (80203, 80200, 3, 'Herramientas de desarrollo', 3, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Software y servicios > Suscripciones IA
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (80204, 80200, 3, 'Suscripciones IA', 4, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Ropa y calzado > Ropa
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (80301, 80300, 3, 'Ropa', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Ropa y calzado > Calzado
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (80302, 80300, 3, 'Calzado', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Ropa y calzado > Complementos
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (80303, 80300, 3, 'Complementos', 3, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Impuestos > IRPF
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (100101, 100100, 3, 'IRPF', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Impuestos > Otros impuestos
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (100102, 100100, 3, 'Otros impuestos', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Seguros > Vida
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (100301, 100300, 3, 'Vida', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Seguros > Accidentes
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (100302, 100300, 3, 'Accidentes', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Seguros > Responsabilidad civil
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (100303, 100300, 3, 'Responsabilidad civil', 3, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Préstamos y deudas > Cuotas
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (100401, 100400, 3, 'Cuotas', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Préstamos y deudas > Intereses
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (100402, 100400, 3, 'Intereses', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Ahorro e inversión > Aportación a fondo
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (100501, 100500, 3, 'Aportación a fondo', 1, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- Ahorro e inversión > Plan de pensiones
INSERT INTO d_categoria (cod_categoria, cod_padre, nivel, dsc_categoria, orden, activo)
VALUES (100502, 100500, 3, 'Plan de pensiones', 2, TRUE)
ON CONFLICT (cod_categoria) DO UPDATE
  SET dsc_categoria = EXCLUDED.dsc_categoria,
      orden         = EXCLUDED.orden,
      cod_padre     = EXCLUDED.cod_padre,
      nivel         = EXCLUDED.nivel;

-- ───────── Verificación ─────────
-- El código debe implicar el nivel y el padre. Si algo no cuadra, aborta.
DO $$
DECLARE n INT;
BEGIN
  SELECT count(*) INTO n FROM d_categoria;
  IF n <> 147 THEN RAISE EXCEPTION 'Volumen incorrecto en d_categoria: esperado 147, obtenido %', n; END IF;

  SELECT count(*) INTO n FROM d_categoria WHERE nivel = 1;
  IF n <> 11 THEN RAISE EXCEPTION 'Volumen de nivel 1 incorrecto: esperado 11, obtenido %', n; END IF;

  SELECT count(*) INTO n FROM d_categoria WHERE nivel = 2;
  IF n <> 43 THEN RAISE EXCEPTION 'Volumen de nivel 2 incorrecto: esperado 43, obtenido %', n; END IF;

  SELECT count(*) INTO n FROM d_categoria WHERE nivel = 3;
  IF n <> 93 THEN RAISE EXCEPTION 'Volumen de nivel 3 incorrecto: esperado 93, obtenido %', n; END IF;

  SELECT count(*) INTO n FROM d_categoria WHERE
    nivel <> CASE WHEN cod_categoria % 10000 = 0 THEN 1
                  WHEN cod_categoria %   100 = 0 THEN 2 ELSE 3 END;
  IF n > 0 THEN RAISE EXCEPTION 'Nivel incoherente con el código en % filas', n; END IF;

  SELECT count(*) INTO n FROM d_categoria WHERE cod_padre IS DISTINCT FROM
    CASE WHEN cod_categoria % 10000 = 0 THEN NULL
         WHEN cod_categoria %   100 = 0 THEN cod_categoria - (cod_categoria % 10000)
         ELSE cod_categoria - (cod_categoria % 100) END;
  IF n > 0 THEN RAISE EXCEPTION 'Padre incoherente con el código en % filas', n; END IF;
END $$;

COMMIT;