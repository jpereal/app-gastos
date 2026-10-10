import type { CookieOptions, Response } from 'express';

import { parsearDuracionMs } from '../config/env';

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

export function obtenerOpcionesCookieAccess(): CookieOptions {
  const ttl = process.env.JWT_ACCESS_TTL;
  if (!ttl || ttl.trim() === '') {
    throw new Error('JWT_ACCESS_TTL no está configurado (Principio II)');
  }

  return {
    ...obtenerOpcionesBaseCookie(),
    maxAge: parsearDuracionMs(ttl, 'JWT_ACCESS_TTL'),
  };
}

export function obtenerOpcionesCookieRefresh(): CookieOptions {
  const ttl = process.env.JWT_REFRESH_TTL;
  if (!ttl || ttl.trim() === '') {
    throw new Error('JWT_REFRESH_TTL no está configurado (Principio II)');
  }

  return {
    ...obtenerOpcionesBaseCookie(),
    maxAge: parsearDuracionMs(ttl, 'JWT_REFRESH_TTL'),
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
