import {
  IsArray,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import type { CategoriaPropiaEntrada, SubcategoriaEntrada, TipoMovimiento } from '@gastos/shared';

/**
 * DTO para una subcategoría anidada en el alta de una rama (openapi.yaml).
 */
export class SubcategoriaEntradaDto implements SubcategoriaEntrada {
  @IsString({ message: 'El nombre de la subcategoría debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'El nombre de la subcategoría no puede estar vacío' })
  @Length(1, 60, { message: 'El nombre de la subcategoría debe tener entre 1 y 60 caracteres' })
  dscCategoria!: string;

  @IsOptional()
  @IsArray({ message: 'Las subcategorías deben ser una lista' })
  @ValidateNested({ each: true })
  @Type(() => SubcategoriaEntradaDto)
  subcategorias?: SubcategoriaEntradaDto[];
}

/**
 * DTO para la creación de una categoría propia y su rama (RF-155, RF-157, openapi.yaml).
 */
export class CrearCategoriaPropiaDto implements CategoriaPropiaEntrada {
  @IsNotEmpty({ message: 'El tipo de movimiento es obligatorio' })
  @IsIn(['gasto', 'ingreso'], { message: "El tipo de movimiento debe ser 'gasto' o 'ingreso'" })
  tipoMovimiento!: TipoMovimiento;

  @IsString({ message: 'El nombre de la categoría debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'El nombre de la categoría no puede estar vacío' })
  @Length(1, 60, { message: 'El nombre de la categoría debe tener entre 1 y 60 caracteres' })
  dscCategoria!: string;

  @IsOptional()
  @IsInt({ message: 'El código de la categoría madre debe ser un número entero' })
  @Min(1, { message: 'El código de la categoría madre debe ser positivo' })
  @Max(2_147_483_647, { message: 'El código de la categoría madre supera el límite permitido' })
  codPadre?: number | null;

  @IsOptional()
  @IsInt({ message: 'El código de icono debe ser un número entero' })
  @Min(1, { message: 'El código de icono debe ser positivo' })
  @Max(2_147_483_647, { message: 'El código de icono supera el límite permitido' })
  codIcono?: number | null;

  @IsOptional()
  @IsArray({ message: 'Las subcategorías deben ser una lista' })
  @ValidateNested({ each: true })
  @Type(() => SubcategoriaEntradaDto)
  subcategorias?: SubcategoriaEntradaDto[];
}
