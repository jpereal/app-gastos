import { IsIn, IsNotEmpty, IsString } from 'class-validator';
import type { TipoMovimiento } from '@gastos/shared';
import { IsFechaValida } from '../../common/fecha-validator';

/**
 * Parámetros de consulta para GET /analisis/desglose (openapi.yaml, RF-223, RF-224, RN-032).
 */
export class DesgloseConsultaDto {
  @IsString({ message: 'El tipo de movimiento debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'El tipo de movimiento es obligatorio' })
  @IsIn(['gasto', 'ingreso'], {
    message: 'El tipo de movimiento debe ser gasto o ingreso',
  })
  tipo!: TipoMovimiento;

  @IsString({ message: 'La fecha inicial debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'La fecha inicial es obligatoria' })
  @IsFechaValida({ message: 'La fecha inicial debe tener formato AAAA-MM-DD' })
  desde!: string;

  @IsString({ message: 'La fecha final debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'La fecha final es obligatoria' })
  @IsFechaValida({ message: 'La fecha final debe tener formato AAAA-MM-DD' })
  hasta!: string;
}
