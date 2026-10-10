import { describe, it, expect, vi } from 'vitest';
import { ExecutionContext, HttpStatus } from '@nestjs/common';
import { SesionGuard, PeticionAutenticada } from '../src/auth/sesion.guard';
import { TokenService } from '../src/auth/token.service';
import { ErrorAplicacionException } from '../src/common/error.filter';

describe('SesionGuard (T038, Principio I, RF-004)', () => {
  function crearContexto(cookies?: Record<string, string>): {
    context: ExecutionContext;
    request: PeticionAutenticada;
  } {
    const request = {
      cookies: cookies ?? {},
    } as PeticionAutenticada;

    const context = {
      switchToHttp: () => ({
        getRequest: () => request,
      }),
    } as unknown as ExecutionContext;

    return { context, request };
  }

  it('sin cookie de sesión responde 401 (NO_AUTENTICADO)', () => {
    const mockTokenService = {
      verificarAccessToken: vi.fn(),
    } as unknown as TokenService;

    const guard = new SesionGuard(mockTokenService);
    const { context } = crearContexto({});

    expect(() => guard.canActivate(context)).toThrow(ErrorAplicacionException);
    try {
      guard.canActivate(context);
    } catch (error) {
      expect((error as ErrorAplicacionException).getStatus()).toBe(HttpStatus.UNAUTHORIZED);
      expect((error as ErrorAplicacionException).codigo).toBe('NO_AUTENTICADO');
    }
  });

  it('con token inválido o manipulado responde 401', () => {
    const mockTokenService = {
      verificarAccessToken: vi.fn().mockImplementation(() => {
        throw new Error('Firma inválida');
      }),
    } as unknown as TokenService;

    const guard = new SesionGuard(mockTokenService);
    const { context } = crearContexto({ access_token: 'token-falso-manipulado' });

    expect(() => guard.canActivate(context)).toThrow(ErrorAplicacionException);
    try {
      guard.canActivate(context);
    } catch (error) {
      expect((error as ErrorAplicacionException).getStatus()).toBe(HttpStatus.UNAUTHORIZED);
      expect((error as ErrorAplicacionException).codigo).toBe('NO_AUTENTICADO');
    }
  });

  it('con token válido permite el acceso y deja sub disponible en request.user.sub (Principio I)', () => {
    const subUsuario = 'usuario-uuid-1234';
    const mockTokenService = {
      verificarAccessToken: vi.fn().mockReturnValue({
        sub: subUsuario,
        iat: 1000,
        exp: 2000,
      }),
    } as unknown as TokenService;

    const guard = new SesionGuard(mockTokenService);
    const { context, request } = crearContexto({ access_token: 'token-valido-real' });

    const puedeActivar = guard.canActivate(context);

    expect(puedeActivar).toBe(true);
    expect(request.user).toBeDefined();
    expect(request.user?.sub).toBe(subUsuario);
  });
});
