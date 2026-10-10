import { describe, it, expect } from 'vitest';
import { Prisma } from '@prisma/client';
import { of, firstValueFrom } from 'rxjs';
import { ExecutionContext, CallHandler } from '@nestjs/common';
import { DecimalInterceptor, transformarDecimales } from '../src/common/decimal.interceptor';

describe('DecimalInterceptor (T032, Principio III)', () => {
  it('transformarDecimales convierte Prisma.Decimal a cadena con dos decimales', () => {
    const dec = new Prisma.Decimal('12.34');
    expect(transformarDecimales(dec)).toBe('12.34');

    const entero = new Prisma.Decimal('1250');
    expect(transformarDecimales(entero)).toBe('1250.00');

    const unDecimal = new Prisma.Decimal('0.5');
    expect(transformarDecimales(unDecimal)).toBe('0.50');
  });

  it('transformarDecimales recorre estructuras complejas, arrays y objetos anidados', () => {
    const estructura = {
      idGasto: 10,
      dscGasto: 'Compra semanal',
      importe: new Prisma.Decimal('45.6'),
      fechaGasto: '2026-10-10',
      metadatos: {
        totalPrevio: new Prisma.Decimal('100.00'),
        subtotales: [new Prisma.Decimal('20.10'), new Prisma.Decimal('25.50')],
      },
      nulo: null,
      indefinido: undefined,
    };

    const resultado = transformarDecimales(estructura) as Record<string, unknown>;

    expect(resultado.idGasto).toBe(10);
    expect(resultado.dscGasto).toBe('Compra semanal');
    expect(resultado.importe).toBe('45.60');
    expect(typeof resultado.importe).toBe('string');
    expect((resultado.metadatos as Record<string, unknown>).totalPrevio).toBe('100.00');
    expect((resultado.metadatos as Record<string, unknown>).subtotales).toEqual(['20.10', '25.50']);
  });

  it('el interceptor transforma el flujo emitido por CallHandler', async () => {
    const interceptor = new DecimalInterceptor();
    const mockContext = {} as ExecutionContext;
    const mockHandler: CallHandler = {
      handle: () => of({ importe: new Prisma.Decimal('99.99') }),
    };

    const resultado$ = interceptor.intercept(mockContext, mockHandler);
    const resultado = await firstValueFrom(resultado$) as Record<string, unknown>;

    expect(resultado.importe).toBe('99.99');
    expect(typeof resultado.importe).toBe('string');
  });
});
