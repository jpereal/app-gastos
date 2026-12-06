import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

import type { ExportacionMovimientosConsulta, TipoMovimiento } from '@gastos/shared';
import { IsFechaValida } from '../../common/fecha-validator';

/**
 * Parámetros de consulta para GET /movimientos/exportacion (openapi.yaml, RF-226, RF-227).
 * Reutiliza los filtros de la lista sin paginación y con periodo obligatorio.
 */
export class ExportacionMovimientosConsultaDto
  implements ExportacionMovimientosConsulta
{
  @IsString({ message: 'La fecha desde debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'La fecha desde es obligatoria' })
  @IsFechaValida({ message: 'La fecha desde debe tener formato AAAA-MM-DD' })
  desde!: string;

  @IsString({ message: 'La fecha hasta debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'La fecha hasta es obligatoria' })
  @IsFechaValida({ message: 'La fecha hasta debe tener formato AAAA-MM-DD' })
  hasta!: string;

  @IsOptional()
  @IsIn(['gasto', 'ingreso'], {
    message: 'El tipo debe ser gasto o ingreso',
  })
  tipo?: TipoMovimiento;

  @IsOptional()
  @IsString({ message: 'La búsqueda debe ser una cadena de texto' })
  @MaxLength(120, { message: 'La búsqueda no puede superar los 120 caracteres' })
  busqueda?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'La categoría de nivel 1 debe ser un número entero' })
  @Min(1, { message: 'La categoría de nivel 1 debe ser un código positivo' })
  @Max(2_147_483_647, {
    message: 'La categoría de nivel 1 supera el límite permitido',
  })
  categoria_n1?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'La categoría de nivel 2 debe ser un número entero' })
  @Min(1, { message: 'La categoría de nivel 2 debe ser un código positivo' })
  @Max(2_147_483_647, {
    message: 'La categoría de nivel 2 supera el límite permitido',
  })
  categoria_n2?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'La categoría de nivel 3 debe ser un número entero' })
  @Min(1, { message: 'La categoría de nivel 3 debe ser un código positivo' })
  @Max(2_147_483_647, {
    message: 'La categoría de nivel 3 supera el límite permitido',
  })
  categoria_n3?: number;
}
