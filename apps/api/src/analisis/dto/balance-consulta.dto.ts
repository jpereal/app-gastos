import { IsIn, IsNotEmpty, IsString } from 'class-validator';
import type { Agrupacion } from '@gastos/shared';
import { IsFechaValida } from '../../common/fecha-validator';

/**
 * Parámetros de consulta para GET /analisis/balance (openapi.yaml, RF-201, RN-026).
 */
export class BalanceConsultaDto {
  @IsString({ message: 'La fecha inicial debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'La fecha inicial es obligatoria' })
  @IsFechaValida({ message: 'La fecha inicial debe tener formato AAAA-MM-DD' })
  desde!: string;

  @IsString({ message: 'La fecha final debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'La fecha final es obligatoria' })
  @IsFechaValida({ message: 'La fecha final debe tener formato AAAA-MM-DD' })
  hasta!: string;

  @IsString({ message: 'El modo de agrupación debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'El modo de agrupación es obligatorio' })
  @IsIn(['trimestre', 'mes', 'dia'], {
    message: 'El modo de agrupación debe ser trimestre, mes o dia',
  })
  agrupar!: Agrupacion;
}
