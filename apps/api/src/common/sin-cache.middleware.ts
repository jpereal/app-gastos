import type { NextFunction, Request, Response } from 'express';

/**
 * Impide que el navegador o un intermediario guarden respuestas con datos personales
 * (plan.md §4.4, EM-025). Los catálogos la sobrescriben con su política pública.
 */
export function sinCacheMiddleware(_req: Request, res: Response, next: NextFunction): void {
  res.setHeader('Cache-Control', 'private, no-store');
  next();
}
