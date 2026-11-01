import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { CatalogosService } from '../core/catalogos.service';
import { ImportePipe } from './importe.pipe';

describe('ImportePipe (T137, RF-039, Principio III, DESIGN.md §4, H-10, H-13)', () => {
  let pipe: ImportePipe;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ImportePipe,
        {
          provide: CatalogosService,
          useValue: {
            monedas: signal([
              { codMoneda: 'EUR', simbolo: '€', nombre: 'Euro', decimales: 2 },
              {
                codMoneda: 'USD',
                simbolo: '$',
                nombre: 'Dólar estadounidense',
                decimales: 2,
              },
              {
                codMoneda: 'GBP',
                simbolo: '£',
                nombre: 'Libra esterlina',
                decimales: 2,
              },
            ]),
          },
        },
      ],
    });

    pipe = TestBed.inject(ImportePipe);
  });

  it('formatea un importe simple con dos decimales y símbolo €', () => {
    const resultado = pipe.transform('12.34', 'EUR');
    expect(resultado).toBe('12,34\u00A0€');
  });

  it('aplica separación de millares con puntos en formato español', () => {
    expect(pipe.transform('1234.56', 'EUR')).toBe('1.234,56\u00A0€');
    expect(pipe.transform('1000000.00', 'EUR')).toBe('1.000.000,00\u00A0€');
    expect(pipe.transform('999999999.99', 'EUR')).toBe('999.999.999,99\u00A0€');
  });

  it('formatea cero correctamente sin signo cuando no se solicita', () => {
    expect(pipe.transform('0.00', 'EUR')).toBe('0,00\u00A0€');
    expect(pipe.transform('0', 'EUR')).toBe('0,00\u00A0€');
  });

  it('completa decimales si llega solo uno o ninguno', () => {
    expect(pipe.transform('15.5', 'EUR')).toBe('15,50\u00A0€');
    expect(pipe.transform('20', 'EUR')).toBe('20,00\u00A0€');
  });

  it('resuelve símbolos desde el catálogo de monedas inyectado (data-model.md §4.2, H-10)', () => {
    expect(pipe.transform('50.00', 'USD')).toBe('50,00\u00A0$');
    expect(pipe.transform('75.25', '$')).toBe('75,25\u00A0$');
    expect(pipe.transform('100.00', 'GBP')).toBe('100,00\u00A0£');
  });

  it('devuelve cadena vacía si el valor es null, undefined o vacío', () => {
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform(undefined)).toBe('');
    expect(pipe.transform('   ')).toBe('');
  });

  it('no utiliza Number() ni parseFloat() garantizando exactitud decimal (Principio III)', () => {
    const numberSpy = vi.spyOn(globalThis, 'Number');
    const parseFloatSpy = vi.spyOn(globalThis, 'parseFloat');

    const resultado = pipe.transform('1234567890123456.78', 'EUR', true);

    expect(resultado).toBe('+1.234.567.890.123.456,78\u00A0€');
    expect(numberSpy).not.toHaveBeenCalled();
    expect(parseFloatSpy).not.toHaveBeenCalled();

    numberSpy.mockRestore();
    parseFloatSpy.mockRestore();
  });

  it('formatearCifra devuelve la cifra en formato español sin símbolo (DESIGN.md §4)', () => {
    expect(ImportePipe.formatearCifra('45.50')).toBe('45,50');
    expect(ImportePipe.formatearCifra('1234.50')).toBe('1.234,50');
    expect(ImportePipe.formatearCifra('0.00')).toBe('0,00');
    expect(ImportePipe.formatearCifra(null)).toBe('');
  });

  describe('Opción de signo (T137, RF-039)', () => {
    it('muestra + si es positivo', () => {
      expect(pipe.transform('1250.00', 'EUR', true)).toBe('+1.250,00\u00A0€');
      expect(pipe.transform('0.01', 'EUR', true)).toBe('+0,01\u00A0€');
      expect(ImportePipe.formatearCifra('1250.00', true)).toBe('+1.250,00');
    });

    it('muestra − (U+2212) si es negativo', () => {
      expect(pipe.transform('-312.40', 'EUR', true)).toBe('−312,40\u00A0€');
      expect(pipe.transform('-0.05', 'EUR', true)).toBe('−0,05\u00A0€');
      expect(ImportePipe.formatearCifra('-312.40', true)).toBe('−312,40');
      // Verifica que el carácter es estrictamente U+2212 (menos tipográfico)
      expect(pipe.transform('-312.40', 'EUR', true).charCodeAt(0)).toBe(0x2212);
    });

    it('muestra sin signo si es cero (RF-039)', () => {
      expect(pipe.transform('0.00', 'EUR', true)).toBe('0,00\u00A0€');
      expect(pipe.transform('0', 'EUR', true)).toBe('0,00\u00A0€');
      expect(pipe.transform('-0.00', 'EUR', true)).toBe('0,00\u00A0€');
      expect(ImportePipe.formatearCifra('0.00', true)).toBe('0,00');
      expect(ImportePipe.formatearCifra('-0.00', true)).toBe('0,00');
    });

    it('sin la opción de signo se comporta exactamente como en la V1', () => {
      expect(pipe.transform('1250.00', 'EUR')).toBe('1.250,00\u00A0€');
      expect(pipe.transform('1250.00', 'EUR', false)).toBe('1.250,00\u00A0€');
      expect(ImportePipe.formatearCifra('1250.00')).toBe('1.250,00');
      expect(ImportePipe.formatearCifra('1250.00', false)).toBe('1.250,00');
    });

    it('acepta la opción de signo mediante objeto de configuración o como segundo argumento boolean', () => {
      expect(pipe.transform('50.00', { conSigno: true, moneda: 'USD' })).toBe('+50,00\u00A0$');
      expect(pipe.transform('-50.00', true)).toBe('−50,00\u00A0€');
    });
  });
});
