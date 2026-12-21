import {
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Transform } from 'class-transformer';

import type { NuevaPasswordPeticion } from '@gastos/shared';

import {
  TieneCaracterEspecial,
  TieneLetra,
  TieneNumero,
} from './password.validator';

/**
 * DTO para establecer una nueva contraseña con un enlace de recuperación (RF-254, RN-001, contrato 8.0.0).
 */
export class NuevaPasswordDto implements NuevaPasswordPeticion {
  @IsString({ message: 'El enlace debe ser una cadena de texto' })
  @Matches(/^[A-Za-z0-9_-]{43}$/, {
    message: 'El formato del enlace no es válido',
  })
  enlace!: string;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'La contraseña debe ser una cadena de texto' })
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  @MaxLength(64, { message: 'La contraseña no puede superar los 64 caracteres' })
  @TieneLetra()
  @TieneNumero()
  @TieneCaracterEspecial()
  password!: string;
}
