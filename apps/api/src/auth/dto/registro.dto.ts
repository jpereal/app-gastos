import {
  IsEmail,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Transform } from 'class-transformer';

import { CODIGOS_SEXO, type RegistroPeticion } from '@gastos/shared';

import {
  TieneLetra,
  TieneNumero,
  TieneCaracterEspecial,
} from './password.validator';

/**
 * DTO para el alta de cuenta (RF-010 a RF-015, RN-001).
 */
export class RegistroDto implements RegistroPeticion {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail({}, { message: 'El correo electrónico no es válido' })
  @MaxLength(254, { message: 'El correo no puede superar los 254 caracteres' })
  email!: string;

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

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'El nombre debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'El nombre no puede estar vacío' })
  @MaxLength(80, { message: 'El nombre no puede superar los 80 caracteres' })
  nombre!: string;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsOptional()
  @IsString({ message: 'Los apellidos deben ser una cadena de texto' })
  @MaxLength(120, { message: 'Los apellidos no pueden superar los 120 caracteres' })
  apellidos?: string | null;

  @IsOptional()
  @IsInt({ message: 'El código de sexo debe ser un número entero' })
  @IsIn(CODIGOS_SEXO, { message: 'El código de sexo debe ser 1 (Mujer), 2 (Hombre) o 3 (Otro)' })
  codSexo?: number | null;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toUpperCase() : value,
  )
  @IsString({ message: 'El país debe ser una cadena de texto' })
  @Matches(/^[A-Z]{2}$/, { message: 'El código de país debe tener 2 letras ISO' })
  codPais!: string;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toUpperCase() : value,
  )
  @IsString({ message: 'La moneda debe ser una cadena de texto' })
  @Matches(/^[A-Z]{3}$/, { message: 'El código de moneda debe tener 3 letras ISO' })
  codMoneda!: string;
}
