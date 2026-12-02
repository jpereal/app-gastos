import { describe, it, expect } from 'vitest';
import { Prisma } from '@prisma/client';
import { formatearImporte } from './analisis.repository';

describe('AnalisisRepository · formatearImporte (Principio III)', () => {
  it('formatea Prisma.Decimal y cadenas con dos decimales sin usar number', () => {
    expect(formatearImporte(new Prisma.Decimal('12.3'))).toBe('12.30');
    expect(formatearImporte(new Prisma.Decimal('-0.00'))).toBe('0.00');
    expect(formatearImporte('42')).toBe('42.00');
    expect(formatearImporte('42.5')).toBe('42.50');
    expect(formatearImporte('0.00')).toBe('0.00');
    expect(formatearImporte('-0.00')).toBe('0.00');
    expect(formatearImporte(null)).toBe('0.00');
    expect(formatearImporte(undefined)).toBe('0.00');
  });

  it('no admite number en la firma de tipos (M-09)', () => {
    // @ts-expect-error formatearImporte no acepta number (Principio III)
    const resultado = formatearImporte(12.34);
    expect(typeof resultado).toBe('string');
  });
});
