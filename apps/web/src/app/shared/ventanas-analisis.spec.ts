import { describe, expect, it } from 'vitest';

import {
  calcularVentanaAnalisis,
  calcularVentanaParaPeriodo,
  contarPeriodos,
  escribirParametrosTablon,
  formatearAriaLabelBotonPeriodo,
  formatearAyudaPeriodo,
  formatearEtiquetaBotonPeriodo,
  formatearPeriodoCompleto,
  formatearPeriodoCorto,
  leerParametrosTablon,
  listarPeriodosDisponibles,
  obtenerLimitesPeriodo,
  obtenerPeriodoPorDefecto,
  validarPeriodoAnalisis,
  VentanaAnalisis,
} from './ventanas-analisis';

describe('ventanas-analisis (T290, T320, RN-026, RN-031, D-46, D-52)', () => {
  describe('Pruebas a fin de año (31 de diciembre)', () => {
    const finDeAnio = '2026-12-31';

    it('calcula la ventana trimestral a fin de año (6 últimos trimestres naturales)', () => {
      const res = calcularVentanaAnalisis('trimestral', finDeAnio);
      expect(res).toEqual<VentanaAnalisis>({
        desde: '2025-07-01',
        hasta: '2026-12-31',
        agrupar: 'trimestre',
      });
    });

    it('calcula la ventana mensual a fin de año (12 últimos meses naturales)', () => {
      const res = calcularVentanaAnalisis('mensual', finDeAnio);
      expect(res).toEqual<VentanaAnalisis>({
        desde: '2026-01-01',
        hasta: '2026-12-31',
        agrupar: 'mes',
      });
    });

    it('calcula la ventana diaria a fin de año (30 últimos días)', () => {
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
      const res = calcularVentanaAnalisis('trimestral', bisiesto29Feb);
      expect(res).toEqual<VentanaAnalisis>({
        desde: '2022-10-01',
        hasta: '2024-02-29',
        agrupar: 'trimestre',
      });
    });

    it('calcula la ventana mensual en 29 de febrero', () => {
      const res = calcularVentanaAnalisis('mensual', bisiesto29Feb);
      expect(res).toEqual<VentanaAnalisis>({
        desde: '2023-03-01',
        hasta: '2024-02-29',
        agrupar: 'mes',
      });
    });

    it('calcula la ventana diaria en 29 de febrero (30 días)', () => {
      const res = calcularVentanaAnalisis('diaria', bisiesto29Feb);
      expect(res).toEqual<VentanaAnalisis>({
        desde: '2024-01-31',
        hasta: '2024-02-29',
        agrupar: 'dia',
      });
    });

    it('resuelve febrero cerrado en año bisiesto y no bisiesto', () => {
      expect(
        calcularVentanaParaPeriodo('mensual', '2024-02', '2024-02', '2026-06-15'),
      ).toEqual({
        desde: '2024-02-01',
        hasta: '2024-02-29',
        agrupar: 'mes',
      });
      expect(
        calcularVentanaParaPeriodo('mensual', '2025-02', '2025-02', '2026-06-15'),
      ).toEqual({
        desde: '2025-02-01',
        hasta: '2025-02-28',
        agrupar: 'mes',
      });
    });
  });

  describe('Pruebas en cambio de trimestre', () => {
    it('calcula correctamente en el primer día de T1 (1 de enero)', () => {
      const primeroEnero = '2026-01-01';

      expect(calcularVentanaAnalisis('trimestral', primeroEnero)).toEqual<VentanaAnalisis>({
        desde: '2024-10-01',
        hasta: '2026-01-01',
        agrupar: 'trimestre',
      });
      expect(calcularVentanaAnalisis('mensual', primeroEnero)).toEqual<VentanaAnalisis>({
        desde: '2025-02-01',
        hasta: '2026-01-01',
        agrupar: 'mes',
      });
      expect(calcularVentanaAnalisis('diaria', primeroEnero)).toEqual<VentanaAnalisis>({
        desde: '2025-12-03',
        hasta: '2026-01-01',
        agrupar: 'dia',
      });
    });

    it('calcula correctamente en el primer día de T3 (1 de julio)', () => {
      const primeroJulio = '2026-07-01';

      expect(calcularVentanaAnalisis('trimestral', primeroJulio)).toEqual<VentanaAnalisis>({
        desde: '2025-04-01',
        hasta: '2026-07-01',
        agrupar: 'trimestre',
      });
      expect(calcularVentanaAnalisis('mensual', primeroJulio)).toEqual<VentanaAnalisis>({
        desde: '2025-08-01',
        hasta: '2026-07-01',
        agrupar: 'mes',
      });
      expect(calcularVentanaAnalisis('diaria', primeroJulio)).toEqual<VentanaAnalisis>({
        desde: '2026-06-02',
        hasta: '2026-07-01',
        agrupar: 'dia',
      });
    });

    it('calcula correctamente en el último día de T1 (31 de marzo)', () => {
      const ultimoMarzo = '2026-03-31';

      expect(calcularVentanaAnalisis('trimestral', ultimoMarzo)).toEqual<VentanaAnalisis>({
        desde: '2024-10-01',
        hasta: '2026-03-31',
        agrupar: 'trimestre',
      });
      expect(calcularVentanaAnalisis('mensual', ultimoMarzo)).toEqual<VentanaAnalisis>({
        desde: '2025-04-01',
        hasta: '2026-03-31',
        agrupar: 'mes',
      });
      expect(calcularVentanaAnalisis('diaria', ultimoMarzo)).toEqual<VentanaAnalisis>({
        desde: '2026-03-02',
        hasta: '2026-03-31',
        agrupar: 'dia',
      });
    });

    it('calcula correctamente en el último día de T3 (30 de septiembre)', () => {
      const ultimoSeptiembre = '2026-09-30';

      expect(calcularVentanaAnalisis('trimestral', ultimoSeptiembre)).toEqual<VentanaAnalisis>({
        desde: '2025-04-01',
        hasta: '2026-09-30',
        agrupar: 'trimestre',
      });
      expect(calcularVentanaAnalisis('mensual', ultimoSeptiembre)).toEqual<VentanaAnalisis>({
        desde: '2025-10-01',
        hasta: '2026-09-30',
        agrupar: 'mes',
      });
      expect(calcularVentanaAnalisis('diaria', ultimoSeptiembre)).toEqual<VentanaAnalisis>({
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

  describe('Periodo elegido a ventana de análisis (T320)', () => {
    it('convierte trimestres cerrados y el trimestre en curso hasta hoy', () => {
      expect(
        calcularVentanaParaPeriodo('trimestral', '2025-T3', '2025-T4', '2026-06-15'),
      ).toEqual({
        desde: '2025-07-01',
        hasta: '2025-12-31',
        agrupar: 'trimestre',
      });

      expect(
        calcularVentanaParaPeriodo('trimestral', '2026-T1', '2026-T2', '2026-06-15'),
      ).toEqual({
        desde: '2026-01-01',
        hasta: '2026-06-15',
        agrupar: 'trimestre',
      });
    });

    it('convierte meses cerrados y el mes en curso hasta hoy', () => {
      expect(
        calcularVentanaParaPeriodo('mensual', '2026-01', '2026-06', '2026-12-06'),
      ).toEqual({
        desde: '2026-01-01',
        hasta: '2026-06-30',
        agrupar: 'mes',
      });

      expect(
        calcularVentanaParaPeriodo('mensual', '2026-10', '2026-12', '2026-12-06'),
      ).toEqual({
        desde: '2026-10-01',
        hasta: '2026-12-06',
        agrupar: 'mes',
      });
    });

    it('convierte días elegidos directamente', () => {
      expect(
        calcularVentanaParaPeriodo('diaria', '2026-11-05', '2026-11-30', '2026-12-06'),
      ).toEqual({
        desde: '2026-11-05',
        hasta: '2026-11-30',
        agrupar: 'dia',
      });
    });
  });

  describe('Validación de límites según RN-031', () => {
    const hoy = '2026-12-06';
    const antigua = '2024-01-15';

    it('acepta 12 meses justos y rechaza 13 meses', () => {
      expect(contarPeriodos('mensual', '2026-01', '2026-12')).toBe(12);
      expect(
        validarPeriodoAnalisis('mensual', '2026-01', '2026-12', antigua, hoy),
      ).toEqual({ valido: true, cantidad: 12 });

      expect(contarPeriodos('mensual', '2025-12', '2026-12')).toBe(13);
      expect(
        validarPeriodoAnalisis('mensual', '2025-12', '2026-12', antigua, hoy),
      ).toEqual({
        valido: false,
        error: 'maximo',
        mensajeError: 'Puedes ver hasta 12 meses.',
        cantidad: 13,
      });
    });

    it('acepta 31 días justos y rechaza 32 días', () => {
      expect(contarPeriodos('diaria', '2026-11-06', '2026-12-06')).toBe(31);
      expect(
        validarPeriodoAnalisis('diaria', '2026-11-06', '2026-12-06', antigua, hoy),
      ).toEqual({ valido: true, cantidad: 31 });

      expect(contarPeriodos('diaria', '2026-11-05', '2026-12-06')).toBe(32);
      expect(
        validarPeriodoAnalisis('diaria', '2026-11-05', '2026-12-06', antigua, hoy),
      ).toEqual({
        valido: false,
        error: 'maximo',
        mensajeError: 'Puedes ver hasta 31 días.',
        cantidad: 32,
      });
    });

    it('acepta 8 trimestres justos y rechaza 9 trimestres', () => {
      expect(
        validarPeriodoAnalisis('trimestral', '2025-T1', '2026-T4', antigua, hoy),
      ).toEqual({ valido: true, cantidad: 8 });

      expect(
        validarPeriodoAnalisis('trimestral', '2024-T4', '2026-T4', antigua, hoy),
      ).toEqual({
        valido: false,
        error: 'maximo',
        mensajeError: 'Puedes ver hasta 8 trimestres.',
        cantidad: 9,
      });
    });

    it('rechaza orden invertido («Hasta» anterior a «Desde»)', () => {
      expect(
        validarPeriodoAnalisis('mensual', '2026-06', '2026-05', antigua, hoy),
      ).toEqual({
        valido: false,
        error: 'orden',
        mensajeError: '«Hasta» no puede ser anterior a «Desde».',
        cantidad: 0,
      });
    });

    it('rechaza periodos futuros', () => {
      expect(
        validarPeriodoAnalisis('mensual', '2026-10', '2027-01', antigua, hoy).error,
      ).toBe('futuro');
      expect(
        validarPeriodoAnalisis('diaria', '2026-12-01', '2026-12-07', antigua, hoy).error,
      ).toBe('futuro');
    });

    it('para persona sin movimientos antiguos (o muy recientes), no permite retroceder antes del periodo por defecto', () => {
      // Sin movimientos: mínimo = inicio de la ventana por defecto (2026-01 en mensual para hoy=2026-12-06)
      expect(obtenerLimitesPeriodo('mensual', null, hoy)).toEqual({
        min: '2026-01',
        max: '2026-12',
      });
      expect(
        validarPeriodoAnalisis('mensual', '2025-12', '2026-11', null, hoy).error,
      ).toBe('anterior');

      // Movimiento más antiguo hace 2 meses (2026-10-05): sigue siendo 2026-01 el mínimo
      expect(obtenerLimitesPeriodo('mensual', '2026-10-05', hoy)).toEqual({
        min: '2026-01',
        max: '2026-12',
      });
    });
  });

  describe('Lista de periodos disponibles para el panel', () => {
    it('lista trimestres y meses del más reciente al más antiguo respetando RN-031', () => {
      const meses = listarPeriodosDisponibles('mensual', '2025-10-15', '2026-01-10');
      // Min = 2025-02 (por defecto 12 meses), Max = 2026-01 -> 12 opciones
      expect(meses[0]).toEqual({
        valor: '2026-01',
        etiqueta: 'Enero 2026',
        etiquetaCorta: 'ene 2026',
      });
      expect(meses[meses.length - 1]).toEqual({
        valor: '2025-02',
        etiqueta: 'Febrero 2025',
        etiquetaCorta: 'feb 2025',
      });
      expect(meses).toHaveLength(12);

      const trimestres = listarPeriodosDisponibles('trimestral', '2025-01-10', '2026-06-10');
      expect(trimestres[0]).toEqual({ valor: '2026-T2', etiqueta: 'T2 2026' });
      expect(trimestres[trimestres.length - 1]).toEqual({
        valor: '2025-T1',
        etiqueta: 'T1 2025',
      });
      expect(trimestres).toHaveLength(6);
    });
  });

  describe('Textos exactos de §11.4', () => {
    it('formatea el botón y el periodo corto en mismo año, años distintos y un solo periodo', () => {
      expect(formatearEtiquetaBotonPeriodo('mensual', '2026-01', '2026-06')).toBe(
        'Mensual · ene – jun 2026',
      );
      expect(formatearEtiquetaBotonPeriodo('mensual', '2025-11', '2026-04')).toBe(
        'Mensual · nov 2025 – abr 2026',
      );
      expect(formatearEtiquetaBotonPeriodo('mensual', '2026-06', '2026-06')).toBe(
        'Mensual · jun 2026',
      );

      expect(formatearEtiquetaBotonPeriodo('trimestral', '2026-T1', '2026-T4')).toBe(
        'Trimestral · T1 – T4 2026',
      );
      expect(formatearEtiquetaBotonPeriodo('trimestral', '2025-T3', '2026-T4')).toBe(
        'Trimestral · T3 2025 – T4 2026',
      );
      expect(formatearEtiquetaBotonPeriodo('trimestral', '2026-T2', '2026-T2')).toBe(
        'Trimestral · T2 2026',
      );

      expect(formatearEtiquetaBotonPeriodo('diaria', '2026-11-05', '2026-11-30')).toBe(
        'Diario · 5 – 30 nov 2026',
      );
      expect(formatearEtiquetaBotonPeriodo('diaria', '2026-11-05', '2026-12-04')).toBe(
        'Diario · 5 nov – 4 dic 2026',
      );
      expect(formatearEtiquetaBotonPeriodo('diaria', '2025-12-20', '2026-01-10')).toBe(
        'Diario · 20 dic 2025 – 10 ene 2026',
      );
      expect(formatearEtiquetaBotonPeriodo('diaria', '2026-11-24', '2026-11-24')).toBe(
        'Diario · 24 nov 2026',
      );
      expect(formatearPeriodoCorto('mensual', '2026-01', '2026-06')).toBe(
        'ene – jun 2026',
      );
    });

    it('formatea el periodo completo y el aria-label', () => {
      expect(formatearPeriodoCompleto('mensual', '2026-01', '2026-06')).toBe(
        'de enero a junio de 2026',
      );
      expect(formatearPeriodoCompleto('mensual', '2025-11', '2026-04')).toBe(
        'de noviembre de 2025 a abril de 2026',
      );
      expect(formatearPeriodoCompleto('mensual', '2026-06', '2026-06')).toBe(
        'de junio de 2026',
      );

      expect(formatearPeriodoCompleto('trimestral', '2025-T3', '2026-T4')).toBe(
        'del tercer trimestre de 2025 al cuarto de 2026',
      );
      expect(formatearPeriodoCompleto('trimestral', '2026-T1', '2026-T4')).toBe(
        'del primer trimestre al cuarto de 2026',
      );
      expect(formatearPeriodoCompleto('trimestral', '2026-T2', '2026-T2')).toBe(
        'del segundo trimestre de 2026',
      );

      expect(formatearPeriodoCompleto('diaria', '2026-11-05', '2026-12-04')).toBe(
        'del 5 de noviembre al 4 de diciembre de 2026',
      );
      expect(formatearPeriodoCompleto('diaria', '2026-11-05', '2026-11-30')).toBe(
        'del 5 al 30 de noviembre de 2026',
      );
      expect(formatearPeriodoCompleto('diaria', '2026-11-24', '2026-11-24')).toBe(
        'del 24 de noviembre de 2026',
      );

      expect(
        formatearAriaLabelBotonPeriodo('mensual', '2026-01', '2026-06'),
      ).toBe('Periodo: mensual, de enero a junio de 2026. Cambiar periodo');
    });

    it('formatea la ayuda de selección en singular y plural', () => {
      expect(formatearAyudaPeriodo('trimestral', 1)).toBe(
        '1 trimestre. Puedes ver hasta 8.',
      );
      expect(formatearAyudaPeriodo('trimestral', 6)).toBe(
        '6 trimestres. Puedes ver hasta 8.',
      );
      expect(formatearAyudaPeriodo('mensual', 1)).toBe(
        '1 mes. Puedes ver hasta 12.',
      );
      expect(formatearAyudaPeriodo('mensual', 6)).toBe(
        '6 meses. Puedes ver hasta 12.',
      );
      expect(formatearAyudaPeriodo('diaria', 1)).toBe(
        '1 día. Puedes ver hasta 31.',
      );
      expect(formatearAyudaPeriodo('diaria', 30)).toBe(
        '30 días. Puedes ver hasta 31.',
      );
    });
  });

  describe('Lectura y escritura de parámetros del tablón (D-52)', () => {
    const hoy = '2026-12-06';
    const antigua = '2025-01-01';

    it('lee parámetros válidos y los serializa sin datos extra', () => {
      const estado = leerParametrosTablon(
        {
          tipo: 'ingreso',
          temporalidad: 'trimestral',
          desde: '2025-T3',
          hasta: '2026-T2',
          extra: 'ignorar',
        },
        antigua,
        hoy,
      );
      expect(estado).toEqual({
        tipo: 'ingreso',
        temporalidad: 'trimestral',
        desde: '2025-T3',
        hasta: '2026-T2',
      });
      expect(escribirParametrosTablon(estado)).toEqual({
        tipo: 'ingreso',
        temporalidad: 'trimestral',
        desde: '2025-T3',
        hasta: '2026-T2',
      });
    });

    it('sustituye parámetros no válidos por gastos, mensual y periodo por defecto', () => {
      const defecto = obtenerPeriodoPorDefecto('mensual', hoy);
      const esperado = {
        tipo: 'gasto',
        temporalidad: 'mensual',
        desde: defecto.desde,
        hasta: defecto.hasta,
      };

      expect(leerParametrosTablon({}, antigua, hoy)).toEqual(esperado);
      expect(
        leerParametrosTablon(
          { tipo: 'otro', temporalidad: 'mensual', desde: '2026-01', hasta: '2026-06' },
          antigua,
          hoy,
        ),
      ).toEqual(esperado);
      expect(
        leerParametrosTablon(
          { tipo: 'gasto', temporalidad: 'mensual', desde: '2025-01', hasta: '2026-06' },
          antigua,
          hoy,
        ),
      ).toEqual(esperado);
    });
  });

  describe('Compatibilidad de nombres de agrupación y validación de entrada', () => {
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

    it('falla sin inventar año ni mes por defecto ante una fecha inválida', () => {
      expect(() => calcularVentanaAnalisis('mensual', '')).toThrow();
      expect(() => calcularVentanaAnalisis('trimestral', 'invalida')).toThrow();
      expect(() => calcularVentanaAnalisis('diaria', '2026-02-30')).toThrow();
    });
  });
});
