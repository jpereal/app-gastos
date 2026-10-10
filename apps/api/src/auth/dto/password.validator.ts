import {
  registerDecorator,
  type ValidationOptions,
} from 'class-validator';

/**
 * Validador que comprueba que la cadena contenga al menos una letra (RN-001).
 */
export function TieneLetra(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'tieneLetra',
      target: object.constructor,
      propertyName,
      options: {
        message: 'La contraseña debe incluir al menos una letra',
        ...validationOptions,
      },
      validator: {
        validate(value: unknown) {
          return typeof value === 'string' && /[a-zA-Z]/.test(value);
        },
      },
    });
  };
}

/**
 * Validador que comprueba que la cadena contenga al menos un número (RN-001).
 */
export function TieneNumero(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'tieneNumero',
      target: object.constructor,
      propertyName,
      options: {
        message: 'La contraseña debe incluir al menos un número',
        ...validationOptions,
      },
      validator: {
        validate(value: unknown) {
          return typeof value === 'string' && /[0-9]/.test(value);
        },
      },
    });
  };
}

/**
 * Validador que comprueba que la cadena contenga al menos un carácter especial
 * no alfanumérico imprimible del conjunto ASCII (RN-001).
 */
export function TieneCaracterEspecial(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'tieneCaracterEspecial',
      target: object.constructor,
      propertyName,
      options: {
        message: 'La contraseña debe incluir al menos un carácter especial',
        ...validationOptions,
      },
      validator: {
        validate(value: unknown) {
          return (
            typeof value === 'string' &&
            /[\x21-\x2f\x3a-\x40\x5b-\x60\x7b-\x7e]/.test(value)
          );
        },
      },
    });
  };
}
