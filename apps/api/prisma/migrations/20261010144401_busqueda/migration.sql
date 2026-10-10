CREATE FUNCTION f_unaccent(TEXT) RETURNS TEXT AS
  $$ SELECT public.unaccent('public.unaccent'::regdictionary, $1) $$
  LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE;

CREATE INDEX idx_gasto_busqueda
  ON "f_gasto" USING gin (f_unaccent(lower("dsc_gasto")) gin_trgm_ops);