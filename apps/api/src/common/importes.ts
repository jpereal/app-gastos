import { Prisma } from '@prisma/client';

/**
 * Formatea un importe decimal proveniente de la base de datos a cadena con dos decimales,
 * sin pasar nunca por `number` (Principio III, DP-130).
 */
export function formatearImporte(
  valor: Prisma.Decimal | string | null | undefined,
): string {
  if (valor === null || valor === undefined) {
    return '0.00';
  }
  let res: string;
  if (typeof valor === 'object' && 'toFixed' in valor) {
    res = valor.toFixed(2);
  } else {
    const s = String(valor).trim();
    if (s.includes('.')) {
      const [entera, decimal] = s.split('.');
      res = `${entera}.${decimal.padEnd(2, '0').slice(0, 2)}`;
    } else {
      res = `${s}.00`;
    }
  }
  if (res === '-0.00' || res === '-0') {
    return '0.00';
  }
  return res;
}
