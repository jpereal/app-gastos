/**
 * Paquete compartido (@gastos/shared)
 * Contrato de tipos y constantes comunes entre API y Web.
 * Sin dependencias de runtime (Principio V).
 */

export const VERSION_COMPARTIDA = '0.0.1';

export interface PingRespuesta {
  mensaje: string;
  timestamp: number;
}
