import type { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface';

/**
 * Configuración de CORS con credenciales (D-10, H-05).
 * Requiere origen exacto y prohíbe explícitamente el comodín (*) para permitir el intercambio de cookies HttpOnly.
 */
export function configurarCors(corsOrigin: string): CorsOptions {
  if (!corsOrigin || corsOrigin.includes('*')) {
    throw new Error('CORS_ORIGIN no puede contener comodín (*) cuando se utilizan credenciales (D-10)');
  }

  return {
    origin: corsOrigin,
    credentials: true,
  };
}
