import { describe, expect, it } from 'vitest';

import {
  calcularVentanaAnalisis,
  VentanaAnalisis,
} from './ventanas-analisis';

describe('ventanas-analisis (T290, RN-026, D-46)', () => {
  describe('Pruebas a fin de año (31 de diciembre)', () => {
    const finDeAnio = '2026-12-31';

    it('calcula la ventana trimestral a fin de año (6 últimos trimestres naturales)', () => {
      // T4 2026: trimestres cubiertos T3 2025, T4 2025, T1 2026, T2 2026, T3 2026, T4 2026
      const res = calcularVentanaAnalisis('trimestral', finDeAnio);
      expect(res).toEqual<VentanaAnalisis>({
        desde: '2025-07-01',
        hasta: '2026-12-31',
        agrupar: 'trimestre',
      });
    });

    it('calcula la ventana mensual a fin de año (12 últimos meses naturales)', () => {
      // Enero 2026 a Diciembre 2026
      const res = calcularVentanaAnalisis('mensual', finDeAnio);
      expect(res).toEqual<VentanaAnalisis>({
        desde: '2026-01-01',
        hasta: '2026-12-31',
        agrupar: 'mes',
      });
    });

    it('calcula la ventana diaria a fin de año (30 últimos días)', () => {
      // 31 - 29 = 2 de diciembre de 2026
      const res = calcularVentanaAnalisis('diaria', finDeAnio);
      expect(res).toEqual<VentanaAnalisis>({
        desde: '2026-12-02',
        hasta: '2026-12-31',
        agrupar: 'dia',
      });
    });
  });

  describe('Pruebas en un 29 de febrero (año bisiesto)', () => {
    const bisiesto29Feb = '2024-02-29';

    it('calcula la ventana trimestral en 29 de febrero', () => {
      // T1 2024: 5 trimestres atrás es T4 2022 (desde 2022-10-01)
      const res = calcularVentanaAnalisis('trimestral', bisiesto29Feb);
      expect(res).toEqual<VentanaAnalisis>({
        desde: '2022-10-01',
        hasta: '2024-02-29',
        agrupar: 'trimestre',
      });
    });

    it('calcula la ventana mensual en 29 de febrero', () => {
      // Febrero 2024: 11 meses atrás es Marzo 2023 (desde 2023-03-01)
      const res = calcularVentanaAnalisis('mensual', bisiesto29Feb);
      expect(res).toEqual<VentanaAnalisis>({
        desde: '2023-03-01',
        hasta: '2024-02-29',
        agrupar: 'mes',
      });
    });

    it('calcula la ventana diaria en 29 de febrero (30 días)', () => {
      // 29 días en febrero + 1 en enero = 31 de enero de 2024
      const res = calcularVentanaAnalisis('diaria', bisiesto29Feb);
      expect(res).toEqual<VentanaAnalisis>({
        desde: '2024-01-31',
        hasta: '2024-02-29',
        agrupar: 'dia',
      });
    });
  });

  describe('Pruebas en el primer día de un trimestre', () => {
    it('calcula correctamente en el primer día de T1 (1 de enero)', () => {
      const primeroEnero = '2026-01-01';

      const trimestral = calcularVentanaAnalisis('trimestral', primeroEnero);
      expect(trimestral).toEqual<VentanaAnalisis>({
        desde: '2024-10-01',
        hasta: '2026-01-01',
        agrupar: 'trimestre',
      });

      const mensual = calcularVentanaAnalisis('mensual', primeroEnero);
      expect(mensual).toEqual<VentanaAnalisis>({
        desde: '2025-02-01',
        hasta: '2026-01-01',
        agrupar: 'mes',
      });

      const diaria = calcularVentanaAnalisis('diaria', primeroEnero);
      // 1 día en enero + 29 días en diciembre (del 3 al 31 = 29 días)
      expect(diaria).toEqual<VentanaAnalisis>({
        desde: '2025-12-03',
        hasta: '2026-01-01',
        agrupar: 'dia',
      });
    });

    it('calcula correctamente en el primer día de T3 (1 de julio)', () => {
      const primeroJulio = '2026-07-01';

      // T3 2026: 5 trimestres atrás es T2 2025 (desde 2025-04-01)
      const trimestral = calcularVentanaAnalisis('trimestral', primeroJulio);
      expect(trimestral).toEqual<VentanaAnalisis>({
        desde: '2025-04-01',
        hasta: '2026-07-01',
        agrupar: 'trimestre',
      });

      // Julio 2026: 11 meses atrás es Agosto 2025 (desde 2025-08-01)
      const mensual = calcularVentanaAnalisis('mensual', primeroJulio);
      expect(mensual).toEqual<VentanaAnalisis>({
        desde: '2025-08-01',
        hasta: '2026-07-01',
        agrupar: 'mes',
      });

      // 1 de julio - 29 días: 1 día de julio + 28 días de junio (junio tiene 30: 30 - 28 + 1 = 2 de junio)
      const diaria = calcularVentanaAnalisis('diaria', primeroJulio);
      expect(diaria).toEqual<VentanaAnalisis>({
        desde: '2026-06-02',
        hasta: '2026-07-01',
        agrupar: 'dia',
      });
    });
  });

  describe('Pruebas en el último día de un trimestre', () => {
    it('calcula correctamente en el último día de T1 (31 de marzo)', () => {
      const ultimoMarzo = '2026-03-31';

      const trimestral = calcularVentanaAnalisis('trimestral', ultimoMarzo);
      expect(trimestral).toEqual<VentanaAnalisis>({
        desde: '2024-10-01',
        hasta: '2026-03-31',
        agrupar: 'trimestre',
      });

      const mensual = calcularVentanaAnalisis('mensual', ultimoMarzo);
      expect(mensual).toEqual<VentanaAnalisis>({
        desde: '2025-04-01',
        hasta: '2026-03-31',
        agrupar: 'mes',
      });

      // 31 - 29 = 2 de marzo
      const diaria = calcularVentanaAnalisis('diaria', ultimoMarzo);
      expect(diaria).toEqual<VentanaAnalisis>({
        desde: '2026-03-02',
        hasta: '2026-03-31',
        agrupar: 'dia',
      });
    });

    it('calcula correctamente en el último día de T3 (30 de septiembre)', () => {
      const ultimoSeptiembre = '2026-09-30';

      const trimestral = calcularVentanaAnalisis('trimestral', ultimoSeptiembre);
      expect(trimestral).toEqual<VentanaAnalisis>({
        desde: '2025-04-01',
        hasta: '2026-09-30',
        agrupar: 'trimestre',
      });

      const mensual = calcularVentanaAnalisis('mensual', ultimoSeptiembre);
      expect(mensual).toEqual<VentanaAnalisis>({
        desde: '2025-10-01',
        hasta: '2026-09-30',
        agrupar: 'mes',
      });

      // 30 - 29 = 1 de septiembre
      const diaria = calcularVentanaAnalisis('diaria', ultimoSeptiembre);
      expect(diaria).toEqual<VentanaAnalisis>({
        desde: '2026-09-01',
        hasta: '2026-09-30',
        agrupar: 'dia',
      });
    });
  });

  describe('Pruebas en días 31 de varios meses', () => {
    it('calcula correctamente en 31 de mayo (seguido de mes de 30 días)', () => {
      const fecha = '2026-05-31';

      const trimestral = calcularVentanaAnalisis('trimestral', fecha);
      expect(trimestral.desde).toBe('2025-01-01');
      expect(trimestral.hasta).toBe('2026-05-31');

      const mensual = calcularVentanaAnalisis('mensual', fecha);
      expect(mensual.desde).toBe('2025-06-01');
      expect(mensual.hasta).toBe('2026-05-31');

      const diaria = calcularVentanaAnalisis('diaria', fecha);
      expect(diaria.desde).toBe('2026-05-02');
      expect(diaria.hasta).toBe('2026-05-31');
    });

    it('calcula correctamente en 31 de agosto (dos meses consecutivos de 31 días)', () => {
      const fecha = '2026-08-31';

      const trimestral = calcularVentanaAnalisis('trimestral', fecha);
      expect(trimestral.desde).toBe('2025-04-01');
      expect(trimestral.hasta).toBe('2026-08-31');

      const mensual = calcularVentanaAnalisis('mensual', fecha);
      expect(mensual.desde).toBe('2025-09-01');
      expect(mensual.hasta).toBe('2026-08-31');

      const diaria = calcularVentanaAnalisis('diaria', fecha);
      expect(diaria.desde).toBe('2026-08-02');
      expect(diaria.hasta).toBe('2026-08-31');
    });

    it('calcula correctamente en 31 de octubre', () => {
      const fecha = '2026-10-31';

      const trimestral = calcularVentanaAnalisis('trimestral', fecha);
      expect(trimestral.desde).toBe('2025-07-01');
      expect(trimestral.hasta).toBe('2026-10-31');

      const mensual = calcularVentanaAnalisis('mensual', fecha);
      expect(mensual.desde).toBe('2025-11-01');
      expect(mensual.hasta).toBe('2026-10-31');

      const diaria = calcularVentanaAnalisis('diaria', fecha);
      expect(diaria.desde).toBe('2026-10-02');
      expect(diaria.hasta).toBe('2026-10-31');
    });
  });

  describe('Compatibilidad de nombres de agrupación', () => {
    it('acepta los valores del API: trimestre, mes, dia', () => {
      const fecha = '2026-11-30';
      expect(calcularVentanaAnalisis('trimestre', fecha)).toEqual(
        calcularVentanaAnalisis('trimestral', fecha),
      );
      expect(calcularVentanaAnalisis('mes', fecha)).toEqual(
        calcularVentanaAnalisis('mensual', fecha),
      );
      expect(calcularVentanaAnalisis('dia', fecha)).toEqual(
        calcularVentanaAnalisis('diaria', fecha),
      );
    });
  });

  describe('Validación de fecha de entrada (M-22)', () => {
    it('falla sin inventar año ni mes por defecto ante una fecha inválida', () => {
      expect(() => calcularVentanaAnalisis('mensual', '')).toThrow();
      expect(() => calcularVentanaAnalisis('trimestral', 'invalida')).toThrow();
      expect(() => calcularVentanaAnalisis('diaria', '2026-02-30')).toThrow();
    });
  });
});
