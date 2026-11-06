import { createHash } from 'crypto';
import type { Request, Response } from 'express';
import { HttpStatus } from '@nestjs/common';
import type { ConfiguracionEntorno } from '../config/env';

/**
 * Aplica la política de caché para catálogos estáticos (plan.md §4.4, openapi.yaml).
 * Configura Cache-Control y ETag; si la cabecera If-None-Match coincide, emite HTTP 304.
 */
export function aplicarCacheCatalogo(
  req: Request,
  res: Response,
  datos: unknown,
  config: Pick<ConfiguracionEntorno, 'CATALOGOS_MAX_AGE' | 'NODE_ENV'>,
): boolean {
  const contenido = JSON.stringify(datos);
  const etag = `"${createHash('sha256').update(contenido).digest('hex')}"`;
  const maxAgeEnv = config.CATALOGOS_MAX_AGE;
  let maxAge: number;
  if (maxAgeEnv !== undefined && maxAgeEnv.trim() !== '') {
    const parsed = parseInt(maxAgeEnv, 10);
    maxAge = isNaN(parsed) ? (config.NODE_ENV === 'production' ? 3600 : 0) : parsed;
  } else {
    maxAge = config.NODE_ENV === 'production' ? 3600 : 0;
  }

  const cacheControl =
    maxAge === 0
      ? 'public, max-age=0'
      : `public, max-age=${maxAge}, stale-while-revalidate=86400`;

  res.setHeader('Cache-Control', cacheControl);
  res.setHeader('ETag', etag);

  const ifNoneMatch = req.headers['if-none-match'];
  if (
    ifNoneMatch &&
    (ifNoneMatch === etag || ifNoneMatch === etag.replace(/^"|"$/g, ''))
  ) {
    res.status(HttpStatus.NOT_MODIFIED);
    return true;
  }

  return false;
}
