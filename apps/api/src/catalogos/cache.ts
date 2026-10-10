import { createHash } from 'crypto';
import type { Request, Response } from 'express';
import { HttpStatus } from '@nestjs/common';

/**
 * Aplica la política de caché para catálogos estáticos (plan.md §4.4, openapi.yaml).
 * Configura Cache-Control y ETag; si la cabecera If-None-Match coincide, emite HTTP 304.
 */
export function aplicarCacheCatalogo(
  req: Request,
  res: Response,
  datos: unknown,
): boolean {
  const contenido = JSON.stringify(datos);
  const etag = `"${createHash('sha256').update(contenido).digest('hex')}"`;
  const cacheControl =
    process.env.NODE_ENV === 'production'
      ? 'public, max-age=3600, stale-while-revalidate=86400'
      : 'public, max-age=0, stale-while-revalidate=86400';

  res.setHeader('Cache-Control', cacheControl);
  res.setHeader('ETag', etag);

  const ifNoneMatch = req.headers['if-none-match'];
  if (
    ifNoneMatch &&
    (ifNoneMatch === etag || ifNoneMatch === etag.replace(/^"|"$/g, ''))
  ) {
    res.status(HttpStatus.NOT_MODIFIED).end();
    return true;
  }

  return false;
}
