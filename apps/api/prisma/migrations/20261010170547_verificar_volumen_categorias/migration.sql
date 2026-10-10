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
END $$;