CREATE FUNCTION trg_auditoria() RETURNS TRIGGER AS $$
BEGIN
  NEW.created_at := OLD.created_at;   -- Inmutable: se restaura siempre
  NEW.updated_at := now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_gasto_auditoria
  BEFORE UPDATE ON "f_gasto"
  FOR EACH ROW EXECUTE FUNCTION trg_auditoria();

CREATE FUNCTION trg_usuario_auditoria() RETURNS TRIGGER AS $$
BEGIN
  NEW.fecha_registro := OLD.fecha_registro;   -- Inmutable: se restaura siempre
  NEW.updated_at := now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_usuario_auditoria
  BEFORE UPDATE ON "f_usuario"
  FOR EACH ROW EXECUTE FUNCTION trg_usuario_auditoria();