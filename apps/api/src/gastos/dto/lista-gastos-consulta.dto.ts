import { Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

/**
 * Parámetros de consulta para el listado paginado GET /gastos (openapi.yaml).
 */
export class ListaGastosConsultaDto {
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
  @Type(() => Number)
  @IsInt({ message: 'La categoría de nivel 1 debe ser un número entero' })
  categoriaN1?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'La categoría de nivel 2 debe ser un número entero' })
  categoriaN2?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'La categoría de nivel 3 debe ser un número entero' })
  categoriaN3?: number;

  @IsOptional()
  @IsString({ message: 'La fecha desde debe ser una cadena de texto' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'La fecha desde debe tener formato AAAA-MM-DD' })
  desde?: string;

  @IsOptional()
  @IsString({ message: 'La fecha hasta debe ser una cadena de texto' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'La fecha hasta debe tener formato AAAA-MM-DD' })
  hasta?: string;
}
