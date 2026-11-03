import {
  IsBoolean,
  Equals,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';
import type { CategoriaPropiaActualizacion } from '@gastos/shared';

/**
 * DTO para la modificación parcial de una categoría propia (RF-160, RF-161, RF-173, openapi.yaml).
 */
export class ActualizarCategoriaPropiaDto implements CategoriaPropiaActualizacion {
  @IsOptional()
  @IsString({ message: 'El nombre de la categoría debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'El nombre de la categoría no puede estar vacío' })
  @Length(1, 60, { message: 'El nombre de la categoría debe tener entre 1 y 60 caracteres' })
  dscCategoria?: string;

  @IsOptional()
  @ValidateIf((_, val) => val !== null)
  @IsInt({ message: 'El código de la categoría madre debe ser un número entero o null' })
  @Min(1, { message: 'El código de la categoría madre debe ser positivo' })
  @Max(2_147_483_647, { message: 'El código de la categoría madre supera el límite permitido' })
  codPadre?: number | null;

  @IsOptional()
  @ValidateIf((_, val) => val !== null)
  @IsInt({ message: 'El código de icono debe ser un número entero o null' })
  @Min(1, { message: 'El código de icono debe ser positivo' })
  @Max(2_147_483_647, { message: 'El código de icono supera el límite permitido' })
  codIcono?: number | null;

  @IsOptional()
  @Equals(true, { message: 'El campo activo solo admite el valor true' })
  @IsBoolean({ message: 'El campo activo debe ser un booleano' })
  activo?: true;
}
