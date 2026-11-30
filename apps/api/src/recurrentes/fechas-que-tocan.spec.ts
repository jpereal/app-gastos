import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import {
  fechasQueTocan,
  esBisiesto,
  diasEnMes,
  type ParametrosRecurrenteFechas,
} from './fechas-que-tocan';

describe('T274 · Cálculo de fechas que tocan (RN-028, CE-015, D-47)', () => {
  describe('calendario auxiliar (aritmética pura de enteros)', () => {
    it('detecta correctamente años bisiestos y comunes', () => {
      expect(esBisiesto(2024)).toBe(true);
      expect(esBisiesto(2028)).toBe(true);
      expect(esBisiesto(2000)).toBe(true);
      expect(esBisiesto(2400)).toBe(true);

      expect(esBisiesto(2025)).toBe(false);
      expect(esBisiesto(2026)).toBe(false);
      expect(esBisiesto(2100)).toBe(false);
      expect(esBisiesto(1900)).toBe(false);
    });

    it('devuelve el número exacto de días para cada mes', () => {
      expect(diasEnMes(2026, 1)).toBe(31);
      expect(diasEnMes(2026, 2)).toBe(28); // no bisiesto
      expect(diasEnMes(2024, 2)).toBe(29); // bisiesto
      expect(diasEnMes(2026, 3)).toBe(31);
      expect(diasEnMes(2026, 4)).toBe(30);
      expect(diasEnMes(2026, 5)).toBe(31);
      expect(diasEnMes(2026, 6)).toBe(30);
      expect(diasEnMes(2026, 7)).toBe(31);
      expect(diasEnMes(2026, 8)).toBe(31);
      expect(diasEnMes(2026, 9)).toBe(30);
      expect(diasEnMes(2026, 10)).toBe(31);
      expect(diasEnMes(2026, 11)).toBe(30);
      expect(diasEnMes(2026, 12)).toBe(31);
    });
  });

  describe('mensual · año simulado estándar (CE-015)', () => {
    it('genera exactamente los 12 días 15 a lo largo de un año', () => {
      const recurrente: ParametrosRecurrenteFechas = {
        periodicidad: 'mensual',
        fechaInicio: '2026-01-15',
        fechaFin: null,
      };

      const resultado = fechasQueTocan(recurrente, '2025-12-31', '2026-12-31');

      expect(resultado).toEqual([
        '2026-01-15',
        '2026-02-15',
        '2026-03-15',
        '2026-04-15',
        '2026-05-15',
        '2026-06-15',
        '2026-07-15',
        '2026-08-15',
        '2026-09-15',
        '2026-10-15',
        '2026-11-15',
        '2026-12-15',
      ]);
    });
  });

  describe('mensual · días límite de fin de mes: 29, 30 y 31 (RN-028, CE-015)', () => {
    it('inicio en día 31 en año no bisiesto ajusta a 30 en meses de 30 y 28 en febrero', () => {
      const recurrente: ParametrosRecurrenteFechas = {
        periodicidad: 'mensual',
        fechaInicio: '2026-01-31',
      };

      const resultado = fechasQueTocan(recurrente, '2026-01-01', '2026-12-31');

      expect(resultado).toEqual([
        '2026-01-31',
        '2026-02-28', // Febrero no bisiesto: día 28
        '2026-03-31', // Marzo vuelve al día 31 original
        '2026-04-30', // Abril: 30
        '2026-05-31',
        '2026-06-30',
        '2026-07-31',
        '2026-08-31',
        '2026-09-30',
        '2026-10-31',
        '2026-11-30',
        '2026-12-31',
      ]);
    });

    it('inicio en día 31 en año bisiesto ajusta a 29 en febrero y vuelve a 31 en marzo', () => {
      const recurrente: ParametrosRecurrenteFechas = {
        periodicidad: 'mensual',
        fechaInicio: '2024-01-31',
      };

      const resultado = fechasQueTocan(recurrente, '2024-01-01', '2024-12-31');

      expect(resultado).toEqual([
        '2024-01-31',
        '2024-02-29', // Febrero bisiesto: día 29
        '2024-03-31', // Marzo: vuelve al día 31 original
        '2024-04-30',
        '2024-05-31',
        '2024-06-30',
        '2024-07-31',
        '2024-08-31',
        '2024-09-30',
        '2024-10-31',
        '2024-11-30',
        '2024-12-31',
      ]);
    });

    it('inicio en día 30 ajusta a 28 en feb no bisiesto, 29 en feb bisiesto y 30 en los demás', () => {
      const recurrenteNoBisiesto: ParametrosRecurrenteFechas = {
        periodicidad: 'mensual',
        fechaInicio: '2025-01-30',
      };

      const resNoBisiesto = fechasQueTocan(recurrenteNoBisiesto, '2025-01-01', '2025-04-30');
      expect(resNoBisiesto).toEqual([
        '2025-01-30',
        '2025-02-28', // Febrero ajustado a 28
        '2025-03-30', // Marzo mantiene el día 30
        '2025-04-30', // Abril mantiene el día 30
      ]);

      const recurrenteBisiesto: ParametrosRecurrenteFechas = {
        periodicidad: 'mensual',
        fechaInicio: '2024-01-30',
      };

      const resBisiesto = fechasQueTocan(recurrenteBisiesto, '2024-01-01', '2024-04-30');
      expect(resBisiesto).toEqual([
        '2024-01-30',
        '2024-02-29', // Febrero bisiesto ajustado a 29
        '2024-03-30',
        '2024-04-30',
      ]);
    });

    it('inicio en día 29 ajusta a 28 solo en feb no bisiesto y 29 en todos los demás', () => {
      const recurrenteNoBisiesto: ParametrosRecurrenteFechas = {
        periodicidad: 'mensual',
        fechaInicio: '2025-01-29',
      };

      const resNoBisiesto = fechasQueTocan(recurrenteNoBisiesto, '2025-01-01', '2025-04-30');
      expect(resNoBisiesto).toEqual([
        '2025-01-29',
        '2025-02-28', // Febrero común ajusta a 28
        '2025-03-29',
        '2025-04-29',
      ]);

      const recurrenteBisiesto: ParametrosRecurrenteFechas = {
        periodicidad: 'mensual',
        fechaInicio: '2024-01-29',
      };

      const resBisiesto = fechasQueTocan(recurrenteBisiesto, '2024-01-01', '2024-04-30');
      expect(resBisiesto).toEqual([
        '2024-01-29',
        '2024-02-29', // Febrero bisiesto tiene 29
        '2024-03-29',
        '2024-04-29',
      ]);
    });
  });

  describe('semanal · año simulado (RN-028, CE-015)', () => {
    it('genera exactamente cada 7 días desde fechaInicio a lo largo de 52 semanas', () => {
      const recurrente: ParametrosRecurrenteFechas = {
        periodicidad: 'semanal',
        fechaInicio: '2026-01-05', // Lunes
        fechaFin: null,
      };

      const resultado = fechasQueTocan(recurrente, '2026-01-01', '2026-12-31');

      expect(resultado).toHaveLength(52);
      expect(resultado[0]).toBe('2026-01-05');
      expect(resultado[1]).toBe('2026-01-12');
      expect(resultado[2]).toBe('2026-01-19');
      expect(resultado[3]).toBe('2026-01-26');
      expect(resultado[4]).toBe('2026-02-02');
      expect(resultado[7]).toBe('2026-02-23');
      expect(resultado[8]).toBe('2026-03-02');
      expect(resultado[51]).toBe('2026-12-28');
    });

    it('funciona a través del cambio de año y meses bisiestos', () => {
      const recurrente: ParametrosRecurrenteFechas = {
        periodicidad: 'semanal',
        fechaInicio: '2024-02-15', // Jueves en febrero bisiesto
      };

      const resultado = fechasQueTocan(recurrente, '2024-02-15', '2024-03-15');

      expect(resultado).toEqual([
        '2024-02-22',
        '2024-02-29', // Febrero bisiesto
        '2024-03-07',
        '2024-03-14',
      ]);
    });
  });

  describe('fechaFin · corte de periodo (RN-028)', () => {
    it('mensual: corta antes de que caiga la fecha si supera fechaFin', () => {
      const recurrente: ParametrosRecurrenteFechas = {
        periodicidad: 'mensual',
        fechaInicio: '2026-01-15',
        fechaFin: '2026-04-10', // Corta antes del 15 de abril
      };

      const resultado = fechasQueTocan(recurrente, '2026-01-01', '2026-06-01');

      expect(resultado).toEqual([
        '2026-01-15',
        '2026-02-15',
        '2026-03-15',
      ]);
    });

    it('mensual: incluye fechaFin si coincide exactamente con la fecha que toca', () => {
      const recurrente: ParametrosRecurrenteFechas = {
        periodicidad: 'mensual',
        fechaInicio: '2026-01-15',
        fechaFin: '2026-03-15',
      };

      const resultado = fechasQueTocan(recurrente, '2026-01-01', '2026-06-01');

      expect(resultado).toEqual([
        '2026-01-15',
        '2026-02-15',
        '2026-03-15',
      ]);
    });

    it('semanal: corta antes de superar fechaFin', () => {
      const recurrente: ParametrosRecurrenteFechas = {
        periodicidad: 'semanal',
        fechaInicio: '2026-01-05',
        fechaFin: '2026-01-20', // Corta entre el 19 y el 26
      };

      const resultado = fechasQueTocan(recurrente, '2026-01-01', '2026-02-01');

      expect(resultado).toEqual([
        '2026-01-05',
        '2026-01-12',
        '2026-01-19',
      ]);
    });
  });

  describe('intervalos vacíos, límites y exclusiones (RN-028)', () => {
    it('devuelve vacío si desdeExclusive >= hastaInclusive', () => {
      const recurrente: ParametrosRecurrenteFechas = {
        periodicidad: 'mensual',
        fechaInicio: '2026-01-15',
      };

      expect(fechasQueTocan(recurrente, '2026-02-15', '2026-02-15')).toEqual([]);
      expect(fechasQueTocan(recurrente, '2026-02-16', '2026-02-15')).toEqual([]);
    });

    it('devuelve vacío si hastaInclusive es anterior a fechaInicio', () => {
      const recurrente: ParametrosRecurrenteFechas = {
        periodicidad: 'mensual',
        fechaInicio: '2026-06-01',
      };

      expect(fechasQueTocan(recurrente, '2026-01-01', '2026-05-31')).toEqual([]);
    });

    it('no genera fechas anteriores a fechaInicio aunque el intervalo empiece antes', () => {
      const recurrente: ParametrosRecurrenteFechas = {
        periodicidad: 'mensual',
        fechaInicio: '2026-03-15',
      };

      const resultado = fechasQueTocan(recurrente, '2026-01-01', '2026-04-01');
      expect(resultado).toEqual(['2026-03-15']);
    });

    it('devuelve vacío si desdeExclusive ya supera fechaFin', () => {
      const recurrente: ParametrosRecurrenteFechas = {
        periodicidad: 'mensual',
        fechaInicio: '2026-01-15',
        fechaFin: '2026-03-31',
      };

      expect(fechasQueTocan(recurrente, '2026-03-31', '2026-05-01')).toEqual([]);
      expect(fechasQueTocan(recurrente, '2026-04-01', '2026-05-01')).toEqual([]);
    });

    it('devuelve vacío si fechaFin es anterior a fechaInicio', () => {
      const recurrente: ParametrosRecurrenteFechas = {
        periodicidad: 'mensual',
        fechaInicio: '2026-03-15',
        fechaFin: '2026-03-01',
      };

      expect(fechasQueTocan(recurrente, '2026-01-01', '2026-05-01')).toEqual([]);
    });
  });

  describe('ejecución incremental del proceso programado (RN-028, RN-029)', () => {
    it('comportamiento día a día: solo genera el día exacto que toca', () => {
      const recurrente: ParametrosRecurrenteFechas = {
        periodicidad: 'mensual',
        fechaInicio: '2026-01-31',
      };

      // Recurrente ya generado hasta 2026-01-31
      let generadoHasta = '2026-01-31';

      // 1 de febrero
      expect(fechasQueTocan(recurrente, generadoHasta, '2026-02-01')).toEqual([]);
      // 15 de febrero
      expect(fechasQueTocan(recurrente, generadoHasta, '2026-02-15')).toEqual([]);
      // 27 de febrero
      expect(fechasQueTocan(recurrente, generadoHasta, '2026-02-27')).toEqual([]);
      // 28 de febrero (toca en no bisiesto)
      const tocanHoy = fechasQueTocan(recurrente, generadoHasta, '2026-02-28');
      expect(tocanHoy).toEqual(['2026-02-28']);

      // El proceso actualiza generado_hasta = 2026-02-28
      generadoHasta = '2026-02-28';

      // 1 de marzo
      expect(fechasQueTocan(recurrente, generadoHasta, '2026-03-01')).toEqual([]);
      // Si se vuelve a ejecutar el 28 de febrero, no duplica
      expect(fechasQueTocan(recurrente, generadoHasta, '2026-02-28')).toEqual([]);
    });

    it('recuperación tras días o meses parado (RN-029): devuelve todas las pendientes', () => {
      const recurrente: ParametrosRecurrenteFechas = {
        periodicidad: 'mensual',
        fechaInicio: '2026-01-10',
      };

      // La API estuvo apagada 3 meses
      const resultado = fechasQueTocan(recurrente, '2026-01-10', '2026-04-10');

      expect(resultado).toEqual([
        '2026-02-10',
        '2026-03-10',
        '2026-04-10',
      ]);
    });
  });

  describe('cumplimiento de directrices (D-47, AGENTS.md)', () => {
    it('el código fuente de fechas-que-tocan.ts no usa "Date"', () => {
      const rutaFichero = path.resolve(__dirname, 'fechas-que-tocan.ts');
      const contenido = fs.readFileSync(rutaFichero, 'utf8');

      // Buscar instancias de la palabra clave Date en el código (fuera de comentarios)
      const lineasSinComentarios = contenido
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => !l.startsWith('//') && !l.startsWith('*'));

      const contieneDate = lineasSinComentarios.some((linea) => /\bDate\b/.test(linea));
      expect(contieneDate).toBe(false);
    });

    it('lanza error si la periodicidad no es válida', () => {
      const recurrente = {
        periodicidad: 'anual' as unknown as ParametrosRecurrenteFechas['periodicidad'],
        fechaInicio: '2026-01-10',
      };
      expect(() => fechasQueTocan(recurrente, '2026-01-01', '2026-12-31')).toThrowError(
        /Periodicidad no soportada/,
      );
    });
  });
});
