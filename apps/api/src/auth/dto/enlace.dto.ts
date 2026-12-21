import { IsString, Matches } from 'class-validator';

import type { EnlacePeticion } from '@gastos/shared';

/**
 * DTO para peticiones con el secreto de un enlace de verificación o recuperación (D-75, contrato 8.0.0).
 */
export class EnlaceDto implements EnlacePeticion {
  @IsString({ message: 'El enlace debe ser una cadena de texto' })
  @Matches(/^[A-Za-z0-9_-]{43}$/, {
    message: 'El formato del enlace no es válido',
  })
  enlace!: string;
}
