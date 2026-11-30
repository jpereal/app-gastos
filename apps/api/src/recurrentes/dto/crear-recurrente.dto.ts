import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches,
} from 'class-validator';
import type { Periodicidad, RecurrenteEntrada, TipoMovimiento } from '@gastos/shared';
import { IsFechaValida } from '../../common/fecha-validator';

/**
 * DTO para la petición de alta de un recurrente desde «Mis recurrentes» (openapi.yaml, RF-209, RF-211).
 * additionalProperties: false (forbidNonWhitelisted).
 */
export class CrearRecurrenteDto implements RecurrenteEntrada {
  @IsNotEmpty({ message: 'El tipo de movimiento es obligatorio' })
  @IsIn(['gasto', 'ingreso'], { message: "El tipo de movimiento debe ser 'gasto' o 'ingreso'" })
  tipoMovimiento!: TipoMovimiento;

  @IsString({ message: 'La descripción debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'La descripción no puede estar vacía' })
  @Length(1, 120, { message: 'La descripción debe tener entre 1 y 120 caracteres' })
  dscRecurrente!: string;

  @IsString({ message: 'El importe debe ser una cadena de texto' })
  @Matches(/^(0|[1-9][0-9]{0,9})(\.[0-9]{1,6})?$/, {
    message: 'El importe debe ser un número decimal válido mayor que cero',
  })
  valueRecurrente!: string;

  @IsInt({ message: 'El código de categoría debe ser un número entero' })
  codCategoria!: number;

  @IsNotEmpty({ message: 'La periodicidad es obligatoria' })
  @IsIn(['mensual', 'semanal'], { message: "La periodicidad debe ser 'mensual' o 'semanal'" })
  periodicidad!: Periodicidad;

  @IsString({ message: 'La fecha de inicio debe ser una cadena de texto' })
  @IsFechaValida({ message: 'La fecha de inicio debe ser una fecha válida con formato AAAA-MM-DD' })
  fechaInicio!: string;

  @IsOptional()
  @IsFechaValida({ message: 'La fecha de fin debe ser una fecha válida con formato AAAA-MM-DD' })
  fechaFin?: string | null;
}
