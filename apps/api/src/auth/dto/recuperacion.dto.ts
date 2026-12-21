import { IsEmail, MaxLength } from 'class-validator';
import { Transform } from 'class-transformer';

import type { RecuperacionPeticion } from '@gastos/shared';

/**
 * DTO para la petición de recuperación de contraseña (RF-252, contrato 8.0.0).
 */
export class RecuperacionDto implements RecuperacionPeticion {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail({}, { message: 'El correo electrónico no es válido' })
  @MaxLength(254, { message: 'El correo no puede superar los 254 caracteres' })
  email!: string;
}
