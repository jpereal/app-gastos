DO $$
DECLARE
  n INT;
BEGIN
  -- 1. Volúmenes de gasto
  SELECT count(*) INTO n FROM "d_categoria" WHERE "tipo_movimiento" = 'gasto' AND "id_user" IS NULL;
  IF n <> 184 THEN RAISE EXCEPTION 'Volumen incorrecto de gastos: esperado 184, obtenido %', n; END IF;

  SELECT count(*) INTO n FROM "d_categoria" WHERE "tipo_movimiento" = 'gasto' AND "nivel" = 1 AND "id_user" IS NULL;
  IF n <> 14 THEN RAISE EXCEPTION 'Volumen incorrecto de gastos nivel 1: esperado 14, obtenido %', n; END IF;

  SELECT count(*) INTO n FROM "d_categoria" WHERE "tipo_movimiento" = 'gasto' AND "nivel" = 2 AND "id_user" IS NULL;
  IF n <> 65 THEN RAISE EXCEPTION 'Volumen incorrecto de gastos nivel 2: esperado 65, obtenido %', n; END IF;

  SELECT count(*) INTO n FROM "d_categoria" WHERE "tipo_movimiento" = 'gasto' AND "nivel" = 3 AND "id_user" IS NULL;
  IF n <> 105 THEN RAISE EXCEPTION 'Volumen incorrecto de gastos nivel 3: esperado 105, obtenido %', n; END IF;

  -- 2. Volúmenes de ingreso
  SELECT count(*) INTO n FROM "d_categoria" WHERE "tipo_movimiento" = 'ingreso' AND "id_user" IS NULL;
  IF n <> 38 THEN RAISE EXCEPTION 'Volumen incorrecto de ingresos: esperado 38, obtenido %', n; END IF;

  SELECT count(*) INTO n FROM "d_categoria" WHERE "tipo_movimiento" = 'ingreso' AND "nivel" = 1 AND "id_user" IS NULL;
  IF n <> 9 THEN RAISE EXCEPTION 'Volumen incorrecto de ingresos nivel 1: esperado 9, obtenido %', n; END IF;

  SELECT count(*) INTO n FROM "d_categoria" WHERE "tipo_movimiento" = 'ingreso' AND "nivel" = 2 AND "id_user" IS NULL;
  IF n <> 29 THEN RAISE EXCEPTION 'Volumen incorrecto de ingresos nivel 2: esperado 29, obtenido %', n; END IF;

  SELECT count(*) INTO n FROM "d_categoria" WHERE "tipo_movimiento" = 'ingreso' AND "nivel" = 3 AND "id_user" IS NULL;
  IF n <> 0 THEN RAISE EXCEPTION 'Volumen incorrecto de ingresos nivel 3: esperado 0, obtenido %', n; END IF;

  -- 3. Verificación de iconos
  SELECT count(*) INTO n FROM "d_categoria" WHERE "id_user" IS NULL AND "nivel" = 1 AND "cod_icono" IS NULL;
  IF n > 0 THEN RAISE EXCEPTION 'Hay % categorías de nivel 1 sin icono', n; END IF;

  SELECT count(*) INTO n FROM "d_categoria" WHERE "id_user" IS NULL AND "nivel" > 1 AND "cod_icono" IS NOT NULL;
  IF n > 0 THEN RAISE EXCEPTION 'Hay % categorías de nivel > 1 con icono', n; END IF;

  -- 4. Esquema de códigos: nivel 1
  SELECT count(*) INTO n FROM "d_categoria"
  WHERE "id_user" IS NULL AND "nivel" = 1 AND (
    "cod_categoria" % 10000 <> 0 OR
    "cod_padre" IS NOT NULL OR
    ("tipo_movimiento" = 'gasto' AND ("cod_categoria" < 10000 OR "cod_categoria" > 140000)) OR
    ("tipo_movimiento" = 'ingreso' AND ("cod_categoria" < 500000 OR "cod_categoria" > 580000))
  );
  IF n > 0 THEN RAISE EXCEPTION 'Hay % categorías de nivel 1 con esquema de código inválido', n; END IF;

  -- 5. Esquema de códigos: nivel 2
  SELECT count(*) INTO n FROM "d_categoria"
  WHERE "id_user" IS NULL AND "nivel" = 2 AND (
    "cod_categoria" % 100 <> 0 OR
    "cod_categoria" % 10000 = 0 OR
    "cod_padre" <> ("cod_categoria" - ("cod_categoria" % 10000))
  );
  IF n > 0 THEN RAISE EXCEPTION 'Hay % categorías de nivel 2 con esquema de código o madre inválido', n; END IF;

  -- 6. Esquema de códigos: nivel 3
  SELECT count(*) INTO n FROM "d_categoria"
  WHERE "id_user" IS NULL AND "nivel" = 3 AND (
    "cod_categoria" % 100 = 0 OR
    "cod_padre" <> ("cod_categoria" - ("cod_categoria" % 100))
  );
  IF n > 0 THEN RAISE EXCEPTION 'Hay % categorías de nivel 3 con esquema de código o madre inválido', n; END IF;

END $$;
