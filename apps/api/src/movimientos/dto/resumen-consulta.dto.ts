import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import type { ModoAgrupacion } from '@gastos/shared';
import { IsFechaValida } from '../../common/fecha-validator';

/**
 * Parámetros de consulta para GET /movimientos/resumen (openapi.yaml).
 */
export class ResumenConsultaDto {
  @IsString({ message: 'La fecha inicial debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'La fecha inicial es obligatoria' })
  @IsFechaValida({ message: 'La fecha inicial debe tener formato AAAA-MM-DD' })
  desde!: string;

  @IsString({ message: 'La fecha final debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'La fecha final es obligatoria' })
  @IsFechaValida({ message: 'La fecha final debe tener formato AAAA-MM-DD' })
  hasta!: string;

  @IsOptional()
  @IsIn(['mes', 'anio', 'total'], {
    message: 'El modo de agrupación debe ser mes, anio o total',
  })
  agrupar?: ModoAgrupacion;
}
