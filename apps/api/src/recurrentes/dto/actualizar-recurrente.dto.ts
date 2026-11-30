import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Matches,
  ValidateIf,
} from 'class-validator';
import type { Periodicidad, RecurrenteActualizacion } from '@gastos/shared';
import { IsFechaValida } from '../../common/fecha-validator';

const PATRON_IMPORTE = /^(0|[1-9][0-9]{0,9})(\.[0-9]{1,6})?$/;

export class ActualizarRecurrenteDto implements RecurrenteActualizacion {
  @IsOptional()
  @IsString({ message: 'La descripción debe ser un texto' })
  @Length(1, 120, { message: 'La descripción debe tener entre 1 y 120 caracteres' })
  dscRecurrente?: string;

  @IsOptional()
  @IsString({ message: 'El importe debe ser una cadena' })
  @Matches(PATRON_IMPORTE, {
    message: 'El importe debe ser un número decimal válido (hasta 10 enteros y 6 decimales)',
  })
  valueRecurrente?: string;

  @IsOptional()
  @IsInt({ message: 'El código de categoría debe ser un número entero' })
  codCategoria?: number;

  @IsOptional()
  @IsIn(['mensual', 'semanal'], {
    message: 'La periodicidad debe ser mensual o semanal',
  })
  periodicidad?: Periodicidad;

  @IsOptional()
  @IsString({ message: 'La fecha de inicio debe ser una cadena de texto' })
  @IsFechaValida({ message: 'La fecha de inicio debe ser una fecha válida con formato AAAA-MM-DD' })
  fechaInicio?: string;

  @IsOptional()
  @ValidateIf((_obj, value) => value !== null)
  @IsString({ message: 'La fecha de fin debe ser una cadena de texto' })
  @IsFechaValida({ message: 'La fecha de fin debe ser una fecha válida con formato AAAA-MM-DD' })
  fechaFin?: string | null;

  @IsOptional()
  @IsBoolean({ message: 'enPausa debe ser un booleano' })
  enPausa?: boolean;

  /**
   * Si viene tipoMovimiento en la petición, se rechaza en el servicio con 400 (RF-212).
   */
  @IsOptional()
  tipoMovimiento?: unknown;
}
