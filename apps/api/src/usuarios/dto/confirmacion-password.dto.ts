import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { Transform } from 'class-transformer';
import type { ConfirmacionPassword } from '@gastos/shared';

/**
 * DTO para la confirmación de acciones irreversibles como baja de cuenta (RF-121).
 */
export class ConfirmacionPasswordDto implements ConfirmacionPassword {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'La contraseña debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'La contraseña no puede estar vacía' })
  @MaxLength(64, { message: 'La contraseña no puede superar los 64 caracteres' })
  password!: string;
}
