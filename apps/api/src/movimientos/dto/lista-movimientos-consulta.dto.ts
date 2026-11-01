import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

import type { MovimientosConsulta, TipoMovimiento } from '@gastos/shared';
import { IsFechaValida } from '../../common/fecha-validator';

/**
 * Parámetros de consulta para el listado paginado GET /movimientos (openapi.yaml).
 */
export class ListaMovimientosConsultaDto implements MovimientosConsulta {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'El límite debe ser un número entero' })
  @Min(1, { message: 'El límite mínimo es 1' })
  @Max(100, { message: 'El límite máximo es 100' })
  limite?: number = 20;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'El desplazamiento debe ser un número entero' })
  @Min(0, { message: 'El desplazamiento mínimo es 0' })
  desplazamiento?: number = 0;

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
  categoria_n1?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'La categoría de nivel 2 debe ser un número entero' })
  categoria_n2?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'La categoría de nivel 3 debe ser un número entero' })
  categoria_n3?: number;

  @IsOptional()
  @IsString({ message: 'La fecha desde debe ser una cadena de texto' })
  @IsFechaValida({ message: 'La fecha desde debe tener formato AAAA-MM-DD' })
  desde?: string;

  @IsOptional()
  @IsString({ message: 'La fecha hasta debe ser una cadena de texto' })
  @IsFechaValida({ message: 'La fecha hasta debe tener formato AAAA-MM-DD' })
  hasta?: string;
}
