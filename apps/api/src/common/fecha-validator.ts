import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
} from 'class-validator';

/**
 * Comprueba que una cadena represente una fecha de calendario gregoriano real en formato AAAA-MM-DD (H-04).
 */
export function esFechaCalendarioValida(valor: unknown): boolean {
  if (typeof valor !== 'string') return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;

  const [anioStr, mesStr, diaStr] = valor.split('-');
  const anio = Number(anioStr);
  const mes = Number(mesStr);
  const dia = Number(diaStr);

  if (mes < 1 || mes > 12 || dia < 1 || dia > 31) {
    return false;
  }

  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  return (
    fecha.getUTCFullYear() === anio &&
    fecha.getUTCMonth() === mes - 1 &&
    fecha.getUTCDate() === dia
  );
}

/**
 * Decorador class-validator para validar fechas de calendario reales en formato AAAA-MM-DD.
 */
export function IsFechaValida(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isFechaValida',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: unknown, _args: ValidationArguments) {
          if (value === undefined || value === null) {
            return true;
          }
          return esFechaCalendarioValida(value);
        },
      },
    });
  };
}
