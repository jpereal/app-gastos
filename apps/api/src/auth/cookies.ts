import type { CookieOptions, Response } from 'express';

export const NOMBRE_COOKIE_ACCESS = 'access_token';
export const NOMBRE_COOKIE_REFRESH = 'refresh_token';

/**
 * Retorna las opciones base de cookies según el contrato OpenAPI (D-10, H-04).
 * HttpOnly: true (inaccesible a JavaScript).
 * Secure: true incondicional (HTTPS obligatorio en el contrato).
 * SameSite: 'lax' (protección CSRF manteniendo navegación natural).
 */
export function obtenerOpcionesBaseCookie(): CookieOptions {
  return {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
  };
}

export function obtenerOpcionesCookieAccess(accessTtlMs: number): CookieOptions {
  return {
    ...obtenerOpcionesBaseCookie(),
    maxAge: accessTtlMs,
  };
}

export function obtenerOpcionesCookieRefresh(refreshTtlMs: number): CookieOptions {
  return {
    ...obtenerOpcionesBaseCookie(),
    maxAge: refreshTtlMs,
  };
}

export function obtenerOpcionesCookieBorrado(): CookieOptions {
  return {
    ...obtenerOpcionesBaseCookie(),
    maxAge: 0,
  };
}

export interface DuracionesCookies {
  accessTtlMs: number;
  refreshTtlMs: number;
}

/**
 * Aplica las cookies de sesión (access_token y refresh_token) en la cabecera de la respuesta.
 */
export function establecerCookiesSesion(
  res: Response,
  accessToken: string,
  refreshToken: string,
  duraciones: DuracionesCookies,
): void {
  res.cookie(NOMBRE_COOKIE_ACCESS, accessToken, obtenerOpcionesCookieAccess(duraciones.accessTtlMs));
  res.cookie(NOMBRE_COOKIE_REFRESH, refreshToken, obtenerOpcionesCookieRefresh(duraciones.refreshTtlMs));
}

/**
 * Elimina las cookies de sesión del navegador fijando Max-Age=0 (SetCookieBorrado en OpenAPI).
 */
export function borrarCookiesSesion(res: Response): void {
  res.cookie(NOMBRE_COOKIE_ACCESS, '', obtenerOpcionesCookieBorrado());
  res.cookie(NOMBRE_COOKIE_REFRESH, '', obtenerOpcionesCookieBorrado());
}
