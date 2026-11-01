import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Length, Matches } from 'class-validator';
import type { MovimientoEntrada, TipoMovimiento } from '@gastos/shared';
import { IsFechaValida } from '../../common/fecha-validator';

/**
 * DTO para la petición de alta de movimiento (openapi.yaml, CONVENTIONS.md §6).
 * Valida los tipos y restricciones de entrada sin aceptar campos no permitidos (forbidNonWhitelisted).
 */
export class CrearMovimientoDto implements Partial<MovimientoEntrada> {
  @IsOptional()
  @IsIn(['gasto', 'ingreso'], { message: "El tipo de movimiento debe ser 'gasto' o 'ingreso'" })
  tipoMovimiento?: TipoMovimiento;

  @IsString({ message: 'La descripción debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'La descripción no puede estar vacía' })
  @Length(1, 120, { message: 'La descripción debe tener entre 1 y 120 caracteres' })
  dscMovimiento!: string;

  @IsString({ message: 'El importe debe ser una cadena de texto' })
  @Matches(/^(0|[1-9][0-9]{0,9})(\.[0-9]{1,6})?$/, {
    message: 'El importe debe ser un número decimal válido mayor que cero',
  })
  valueMovimiento!: string;

  @IsString({ message: 'La fecha debe ser una cadena de texto' })
  @IsFechaValida({ message: 'La fecha del movimiento debe ser una fecha válida con formato AAAA-MM-DD' })
  fechaMovimiento!: string;

  @IsInt({ message: 'El código de categoría debe ser un número entero' })
  codCategoria!: number;
}
