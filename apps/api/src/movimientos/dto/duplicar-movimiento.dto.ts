import { IsNotEmpty, IsString } from 'class-validator';
import type { DuplicadoEntrada } from '@gastos/shared';
import { IsFechaValida } from '../../common/fecha-validator';

/**
 * DTO para la petición de duplicado de un movimiento (openapi.yaml, RF-141, T176).
 * Recibe la fecha del dispositivo del cliente y la valida como en el alta (RF-077).
 */
export class DuplicarMovimientoDto implements DuplicadoEntrada {
  @IsString({ message: 'La fecha debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'La fecha no puede estar vacía' })
  @IsFechaValida({ message: 'La fecha del movimiento debe ser una fecha válida con formato AAAA-MM-DD' })
  fechaMovimiento!: string;
}
