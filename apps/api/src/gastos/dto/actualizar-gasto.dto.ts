import { IsInt, IsNotEmpty, IsOptional, IsString, Length, Matches } from 'class-validator';
import { IsFechaValida } from '../../common/fecha-validator';
import type { GastoActualizacion, Importe } from '@gastos/shared';

/**
 * DTO para la petición de modificación parcial de un gasto (openapi.yaml, CONVENTIONS.md §6).
 * Modificación parcial: admite los mismos campos que el alta pero opcionales (RF-091, RF-092).
 */
export class ActualizarGastoDto implements GastoActualizacion {
  @IsOptional()
  @IsString({ message: 'La descripción debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'La descripción no puede estar vacía' })
  @Length(1, 120, { message: 'La descripción debe tener entre 1 y 120 caracteres' })
  dscGasto?: string;

  @IsOptional()
  @IsString({ message: 'El importe debe ser una cadena de texto' })
  @Matches(/^(0|[1-9][0-9]{0,9})(\.[0-9]{1,6})?$/, {
    message: 'El importe debe ser un número decimal válido mayor que cero',
  })
  valueGasto?: Importe;

  @IsOptional()
  @IsString({ message: 'La fecha debe ser una cadena de texto' })
  @IsFechaValida({ message: 'La fecha del gasto debe ser una fecha válida con formato AAAA-MM-DD' })
  fechaGasto?: string;

  @IsOptional()
  @IsInt({ message: 'El código de categoría debe ser un número entero' })
  codCategoria?: number;
}
