import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';
import { Transform } from 'class-transformer';
import type { CambioPassword } from '@gastos/shared';

import {
  TieneLetra,
  TieneNumero,
  TieneCaracterEspecial,
} from '../../auth/dto/password.validator';

/**
 * DTO para la solicitud de cambio de contraseña (RF-110, RF-112, RN-001).
 */
export class CambioPasswordDto implements CambioPassword {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'La contraseña actual debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'La contraseña actual no puede estar vacía' })
  @MaxLength(64, { message: 'La contraseña no puede superar los 64 caracteres' })
  passwordActual!: string;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'La contraseña debe ser una cadena de texto' })
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  @MaxLength(64, { message: 'La contraseña no puede superar los 64 caracteres' })
  @TieneLetra()
  @TieneNumero()
  @TieneCaracterEspecial()
  passwordNueva!: string;
}
