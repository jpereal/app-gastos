import { CookieOptions, Response } from 'express';

export const NOMBRE_COOKIE_ACCESS = 'access_token';
export const NOMBRE_COOKIE_REFRESH = 'refresh_token';

/**
 * Convierte expresiones de tiempo tipo '15m', '7d', '24h', '60s' o segundos numéricos
 * a milisegundos para la propiedad maxAge de las cookies.
 */
export function parsearDuracionMs(duracion: string): number {
  if (/^\d+d$/.test(duracion)) {
    return parseInt(duracion, 10) * 24 * 60 * 60 * 1000;
  }
  if (/^\d+h$/.test(duracion)) {
    return parseInt(duracion, 10) * 60 * 60 * 1000;
  }
  if (/^\d+m$/.test(duracion)) {
    return parseInt(duracion, 10) * 60 * 1000;
  }
  if (/^\d+s$/.test(duracion)) {
    return parseInt(duracion, 10) * 1000;
  }
  const segundos = Number(duracion);
  return isNaN(segundos) ? 0 : segundos * 1000;
}

/**
 * Retorna las opciones base de cookies según el entorno (Principio I, D-10).
 * HttpOnly: true (inaccesible a JavaScript).
 * Secure: true en producción (HTTPS).
 * SameSite: 'lax' (protección CSRF manteniendo navegación natural).
 */
export function obtenerOpcionesBaseCookie(): CookieOptions {
  const esProduccion = process.env.NODE_ENV === 'production';

  return {
    httpOnly: true,
    secure: esProduccion,
    sameSite: 'lax',
    path: '/',
  };
}

export function obtenerOpcionesCookieAccess(): CookieOptions {
  const ttl = process.env.JWT_ACCESS_TTL || '15m';
  return {
    ...obtenerOpcionesBaseCookie(),
    maxAge: parsearDuracionMs(ttl),
  };
}

export function obtenerOpcionesCookieRefresh(): CookieOptions {
  const ttl = process.env.JWT_REFRESH_TTL || '7d';
  return {
    ...obtenerOpcionesBaseCookie(),
    maxAge: parsearDuracionMs(ttl),
  };
}

export function obtenerOpcionesCookieBorrado(): CookieOptions {
  return {
    ...obtenerOpcionesBaseCookie(),
    maxAge: 0,
  };
}

/**
 * Aplica las cookies de sesión (access_token y refresh_token) en la cabecera de la respuesta.
 */
export function establecerCookiesSesion(
  res: Response,
  accessToken: string,
  refreshToken: string,
): void {
  res.cookie(NOMBRE_COOKIE_ACCESS, accessToken, obtenerOpcionesCookieAccess());
  res.cookie(NOMBRE_COOKIE_REFRESH, refreshToken, obtenerOpcionesCookieRefresh());
}

/**
 * Elimina las cookies de sesión del navegador fijando Max-Age=0 (SetCookieBorrado en OpenAPI).
 */
export function borrarCookiesSesion(res: Response): void {
  res.cookie(NOMBRE_COOKIE_ACCESS, '', obtenerOpcionesCookieBorrado());
  res.cookie(NOMBRE_COOKIE_REFRESH, '', obtenerOpcionesCookieBorrado());
}
