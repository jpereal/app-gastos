import { IsInt, IsOptional, Max, Min, ValidateIf } from 'class-validator';
import type { CategoriaPropiaEliminacion } from '@gastos/shared';

/**
 * DTO para la eliminación o desactivación de una categoría propia (RF-165 a RF-169, openapi.yaml).
 */
export class EliminarCategoriaPropiaDto implements CategoriaPropiaEliminacion {
  @IsOptional()
  @ValidateIf((_, val) => val !== null)
  @IsInt({ message: 'El código de la categoría de destino debe ser un número entero o null' })
  @Min(1, { message: 'El código de la categoría de destino debe ser positivo' })
  @Max(2_147_483_647, { message: 'El código de la categoría de destino supera el límite permitido' })
  recategorizarEn?: number | null;
}
