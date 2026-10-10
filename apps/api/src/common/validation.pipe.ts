import { ValidationPipe, BadRequestException } from '@nestjs/common';
import type { ValidationError } from '@nestjs/common';

/**
 * Crea la instancia global de ValidationPipe configurada para el proyecto (RF-102, RF-103).
 * Convierte campos no permitidos (whitelistValidation) en mensajes en castellano.
 */
export function crearValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    exceptionFactory: (errors: ValidationError[]) => {
      const formatearError = (err: ValidationError): string[] => {
        const mensajes: string[] = [];
        if (err.constraints) {
          for (const [clave, valor] of Object.entries(err.constraints)) {
            if (clave === 'whitelistValidation') {
              mensajes.push(`El campo '${err.property}' no está permitido`);
            } else {
              mensajes.push(valor);
            }
          }
        }
        if (err.children && err.children.length > 0) {
          for (const hijo of err.children) {
            mensajes.push(...formatearError(hijo));
          }
        }
        return mensajes;
      };

      const mensajesFinales = errors.flatMap(formatearError);
      return new BadRequestException(mensajesFinales);
    },
  });
}
