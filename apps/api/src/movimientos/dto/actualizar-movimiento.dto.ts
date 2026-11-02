import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Length, Matches } from 'class-validator';
import { IsFechaValida } from '../../common/fecha-validator';
import type { Importe, MovimientoActualizacion, TipoMovimiento } from '@gastos/shared';

/**
 * DTO para la petición de modificación parcial de un movimiento (openapi.yaml, CONVENTIONS.md §6).
 * Modificación parcial: admite los mismos campos que el alta pero opcionales (RF-091, RF-092).
 * Cambio de tipo de movimiento (RF-098, T175).
 */
export class ActualizarMovimientoDto implements MovimientoActualizacion {
  @IsOptional()
  @IsIn(['gasto', 'ingreso'], { message: "El tipo de movimiento debe ser 'gasto' o 'ingreso'" })
  tipoMovimiento?: TipoMovimiento;

  @IsOptional()
  @IsString({ message: 'La descripción debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'La descripción no puede estar vacía' })
  @Length(1, 120, { message: 'La descripción debe tener entre 1 y 120 caracteres' })
  dscMovimiento?: string;

  @IsOptional()
  @IsString({ message: 'El importe debe ser una cadena de texto' })
  @Matches(/^(0|[1-9][0-9]{0,9})(\.[0-9]{1,6})?$/, {
    message: 'El importe debe ser un número decimal válido mayor que cero',
  })
  valueMovimiento?: Importe;

  @IsOptional()
  @IsString({ message: 'La fecha debe ser una cadena de texto' })
  @IsFechaValida({ message: 'La fecha del movimiento debe ser una fecha válida con formato AAAA-MM-DD' })
  fechaMovimiento?: string;

  @IsOptional()
  @IsInt({ message: 'El código de categoría debe ser un número entero' })
  codCategoria?: number;
}
