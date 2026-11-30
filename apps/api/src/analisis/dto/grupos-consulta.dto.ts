import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Max, Min } from 'class-validator';
import { Transform } from 'class-transformer';
import type { TipoMovimiento } from '@gastos/shared';
import { IsFechaValida } from '../../common/fecha-validator';

/**
 * Parámetros de consulta para GET /analisis/grupos (openapi.yaml, RF-192, RF-202, RF-203, RN-027).
 */
export class GruposConsultaDto {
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

  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    const num = Number(value);
    return Number.isNaN(num) ? value : num;
  })
  @IsInt({ message: 'El número de grupos principales debe ser un entero' })
  @Min(1, { message: 'El número de grupos principales debe ser al menos 1' })
  @Max(14, { message: 'El número de grupos principales no puede superar 14' })
  principales?: number;
}
