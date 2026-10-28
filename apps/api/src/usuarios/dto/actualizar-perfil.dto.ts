import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { CODIGOS_SEXO, type PerfilActualizacion } from '@gastos/shared';

/**
 * DTO para la modificación de datos del perfil (RF-102 a RF-106).
 * Solo admite nombre, apellidos, codSexo y codPais.
 * El envío de cualquier otro campo (como email o codMoneda) es rechazado con 400 por forbidNonWhitelisted.
 */
export class ActualizarPerfilDto implements PerfilActualizacion {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsOptional()
  @IsString({ message: 'El nombre debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'El nombre no puede estar vacío' })
  @MaxLength(80, { message: 'El nombre no puede superar los 80 caracteres' })
  nombre?: string;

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
  @IsOptional()
  @IsString({ message: 'El país debe ser una cadena de texto' })
  @Matches(/^[A-Z]{2}$/, { message: 'El código de país debe tener 2 letras ISO' })
  codPais?: string;
}
