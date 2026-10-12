import type { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';

import { API_BASE_URL } from './auth.service';

/**
 * Interceptor que añade `withCredentials: true` a toda petición dirigida a la API
 * para que el navegador adjunte las cookies HttpOnly de sesión (T055, D-10).
 */
export const credencialesInterceptor: HttpInterceptorFn = (req, next) => {
  const apiBaseUrl = inject(API_BASE_URL);
  const esPeticionApi = req.url.startsWith(apiBaseUrl) || req.url.startsWith('/api');

  if (!esPeticionApi || req.withCredentials) {
    return next(req);
  }

  return next(req.clone({ withCredentials: true }));
};
