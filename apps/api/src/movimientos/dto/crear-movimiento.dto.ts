import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import type { MovimientoEntrada, Periodicidad, RepetirEntrada, TipoMovimiento } from '@gastos/shared';
import { IsFechaValida } from '../../common/fecha-validator';

export class RepetirEntradaDto implements RepetirEntrada {
  @IsNotEmpty({ message: 'La periodicidad es obligatoria al repetir' })
  @IsIn(['mensual', 'semanal'], { message: 'La periodicidad debe ser mensual o semanal' })
  periodicidad!: Periodicidad;

  @IsOptional()
  @ValidateIf((_obj, value) => value !== null)
  @IsFechaValida({ message: 'La fecha de fin debe tener formato AAAA-MM-DD o ser null' })
  fechaFin?: string | null;
}

/**
 * DTO para la petición de alta de movimiento (openapi.yaml, CONVENTIONS.md §6).
 * Valida los tipos y restricciones de entrada sin aceptar campos no permitidos (forbidNonWhitelisted).
 * El tipo de movimiento es obligatorio (RF-070, RN-014, T127).
 * Admite el campo opcional repetir para crear un recurrente asociado (RF-208).
 */
export class CrearMovimientoDto implements MovimientoEntrada {
  @IsNotEmpty({ message: 'El tipo de movimiento es obligatorio' })
  @IsIn(['gasto', 'ingreso'], { message: "El tipo de movimiento debe ser 'gasto' o 'ingreso'" })
  tipoMovimiento!: TipoMovimiento;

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

  @IsOptional()
  @ValidateNested()
  @Type(() => RepetirEntradaDto)
  repetir?: RepetirEntradaDto;
}
