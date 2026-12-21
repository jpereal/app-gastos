import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ExecutionContext, HttpStatus } from '@nestjs/common';
import type { Request, Response } from 'express';
import { defer, lastValueFrom } from 'rxjs';

import {
  ThrottleService,
  ThrottleGuard,
  ThrottleInterceptor,
  LIMITE_INTENTOS_FALLIDOS,
  obtenerIpCliente,
} from '../src/auth/throttle';
import { ErrorAplicacionException } from '../src/common/error.filter';
import { AuthController } from '../src/auth/auth.controller';
import { AuthService } from '../src/auth/auth.service';
import type { LoginDto } from '../src/auth/dto/login.dto';
import type { ConfiguracionEntorno } from '../src/config/env';

describe('T044 · Limitación de intentos (RF-023, RN-002)', () => {
  let throttleService: ThrottleService;
  let throttleGuard: ThrottleGuard;
  let throttleInterceptor: ThrottleInterceptor;

  const configMock: ConfiguracionEntorno = {
    DATABASE_URL: 'postgresql://test:test@localhost:5432/test',
    DATABASE_URL_UNPOOLED: 'postgresql://test:test@localhost:5432/test',
    JWT_SECRET: 'clave-secreta-de-prueba-muy-larga-y-segura-32-chars',
    JWT_ACCESS_TTL: '15m',
    JWT_REFRESH_TTL: '7d',
    CORS_ORIGIN: 'http://localhost:4200',
    NODE_ENV: 'test',
    accessTtlMs: 900_000,
    refreshTtlMs: 604_800_000,
    PROCESO_PROGRAMADO_ACTIVO: false,
    CORREO_TRANSPORTE: 'simulado',
    CORREO_REMITENTE: 'no-responder@puntoclaro.es',
    URL_PUBLICA: 'http://localhost:4200',
  };

  const mockIp = '192.168.1.100';

  const crearContextoHttp = (ip = mockIp): ExecutionContext => {
    const req = {
      ip,
      headers: {},
      socket: { remoteAddress: ip },
    } as unknown as Request;

    return {
      switchToHttp: () => ({
        getRequest: () => req,
        getResponse: () => ({}) as Response,
      }),
    } as unknown as ExecutionContext;
  };

  beforeEach(() => {
    vi.stubEnv('JWT_ACCESS_TTL', '15m');
    vi.stubEnv('JWT_REFRESH_TTL', '7d');
    throttleService = new ThrottleService();
    throttleGuard = new ThrottleGuard(throttleService);
    throttleInterceptor = new ThrottleInterceptor(throttleService);
  });

  afterEach(() => {
    throttleService?.onModuleDestroy();
    vi.unstubAllEnvs();
  });

  it('permite hasta 5 intentos fallidos y bloquea el sexto con 429', () => {
    const ctx = crearContextoHttp();

    // Primeros 5 intentos: no está bloqueado
    for (let i = 0; i < LIMITE_INTENTOS_FALLIDOS; i++) {
      expect(throttleGuard.canActivate(ctx)).toBe(true);
      throttleService.registrarFallo(mockIp);
    }

    // El sexto intento: el guard lanza 429 DEMASIADOS_INTENTOS
    expect(() => throttleGuard.canActivate(ctx)).toThrow(ErrorAplicacionException);

    try {
      throttleGuard.canActivate(ctx);
    } catch (err: unknown) {
      expect(err).toBeInstanceOf(ErrorAplicacionException);
      const ex = err as ErrorAplicacionException;
      expect(ex.getStatus()).toBe(HttpStatus.TOO_MANY_REQUESTS);
      expect(ex.codigo).toBe('DEMASIADOS_INTENTOS');
      const res = ex.getResponse() as { codigo: string; mensaje: string };
      expect(res.mensaje).toBe('Demasiados intentos. Inténtalo de nuevo en unos minutos');
    }
  });

  it('el sexto intento en un minuto devuelve 429 sin consultar la base de datos', async () => {
    const authServiceMock = {
      autenticar: vi.fn(),
      registrar: vi.fn(),
    } as unknown as AuthService;

    const controller = new AuthController(authServiceMock, configMock);
    const dto: LoginDto = {
      email: 'usuario@ejemplo.com',
      password: 'PasswordIncorrecta1!',
    };
    const resMock = {
      cookie: vi.fn(),
    } as unknown as Response;

    // Simular que el servicio lanza CREDENCIALES_INVALIDAS (tras consultar DB/hash)
    (authServiceMock.autenticar as ReturnType<typeof vi.fn>).mockRejectedValue(
      new ErrorAplicacionException(
        'CREDENCIALES_INVALIDAS',
        'El correo o la contraseña no son correctos',
        HttpStatus.UNAUTHORIZED,
      ),
    );

    const ejecutarPeticion = async () => {
      const ctx = crearContextoHttp();
      // 1. Guard evalúa antes de tocar la base de datos
      throttleGuard.canActivate(ctx);

      // 2. Interceptor envuelve la ejecución del handler
      await lastValueFrom(
        throttleInterceptor.intercept(ctx, {
          handle: () => defer(() => controller.autenticar(dto, resMock)),
        }),
      );
    };

    // Ejecutar 5 intentos fallidos
    for (let i = 0; i < 5; i++) {
      try {
        await ejecutarPeticion();
      } catch {
        // Error 401 capturado esperado
      }
    }

    // Comprobar que authService (y por ende la base de datos) fue consultado exactamente 5 veces
    expect(authServiceMock.autenticar).toHaveBeenCalledTimes(5);

    // Intento 6: el Guard debe interceptar y fallar ANTES de consultar el servicio/DB
    const ctx6 = crearContextoHttp();
    expect(() => throttleGuard.canActivate(ctx6)).toThrow(ErrorAplicacionException);

    // Verificamos que authService NO fue llamado una sexta vez
    expect(authServiceMock.autenticar).toHaveBeenCalledTimes(5);
  });

  it('los intentos fallidos expiran tras transcurrir un minuto', () => {
    const ahora = 1000000;

    // 5 fallos en el momento 'ahora'
    for (let i = 0; i < 5; i++) {
      throttleService.registrarFallo(mockIp, ahora);
    }

    expect(throttleService.estaBloqueado(mockIp, ahora)).toBe(true);

    // 61 segundos después: la ventana de tiempo ha pasado
    const despuesDeUnMinuto = ahora + 61 * 1000;
    expect(throttleService.estaBloqueado(mockIp, despuesDeUnMinuto)).toBe(false);
  });

  it('manipular la cabecera X-Forwarded-For no elude la IP resuelta por Express', () => {
    const reqConCabecera = {
      ip: mockIp,
      headers: { 'x-forwarded-for': '203.0.113.195, 10.0.0.1' },
      socket: { remoteAddress: mockIp },
    } as unknown as Request;

    const ipResuelta = obtenerIpCliente(reqConCabecera);
    expect(ipResuelta).toBe(mockIp);
  });

  it('purgarExpirados elimina entradas inactivas sin esperar a su reconsulta', () => {
    const ahora = 1000000;
    throttleService.registrarFallo('10.0.0.1', ahora);
    throttleService.registrarFallo('10.0.0.2', ahora);
    expect(throttleService.tamano).toBe(2);

    // 30 segundos después: no expiran todavía
    throttleService.purgarExpirados(ahora + 30000);
    expect(throttleService.tamano).toBe(2);

    // 65 segundos después: expiran y se purgan
    throttleService.purgarExpirados(ahora + 65000);
    expect(throttleService.tamano).toBe(0);
  });

  it('respeta el techo de tamaño de entradas máximas en memoria', () => {
    const servicePequeno = new ThrottleService();
    servicePequeno.establecerCapacidadMaxima(2);
    const ahora = 1000000;

    servicePequeno.registrarFallo('10.0.0.1', ahora);
    servicePequeno.registrarFallo('10.0.0.2', ahora);
    expect(servicePequeno.tamano).toBe(2);

    // Registrar una tercera IP expulsa la más antigua si ambas están en ventana
    servicePequeno.registrarFallo('10.0.0.3', ahora);
    expect(servicePequeno.tamano).toBe(2);
    expect(servicePequeno.estaBloqueado('10.0.0.1', ahora)).toBe(false);
    expect(servicePequeno.estaBloqueado('10.0.0.3', ahora)).toBe(false);

    servicePequeno.onModuleDestroy();
  });

  it('un login correcto no reinicia el contador de fallos: el sexto fallo en un minuto recibe 429 (EM-029)', async () => {
    const authServiceMock = {
      autenticar: vi.fn(),
    } as unknown as AuthService;

    const controller = new AuthController(authServiceMock, configMock);
    const dto: LoginDto = {
      email: 'usuario@ejemplo.com',
      password: 'Password123!',
    };
    const resMock = {
      cookie: vi.fn(),
    } as unknown as Response;

    const simularFallo = async () => {
      vi.mocked(authServiceMock.autenticar).mockRejectedValueOnce(
        new ErrorAplicacionException(
          'CREDENCIALES_INVALIDAS',
          'El correo o la contraseña no son correctos',
          HttpStatus.UNAUTHORIZED,
        ),
      );
      const ctx = crearContextoHttp();
      throttleGuard.canActivate(ctx);
      try {
        await lastValueFrom(
          throttleInterceptor.intercept(ctx, {
            handle: () => defer(() => controller.autenticar(dto, resMock)),
          }),
        );
      } catch {
        // 401 esperado
      }
    };

    const simularExito = async () => {
      vi.mocked(authServiceMock.autenticar).mockResolvedValueOnce({
        perfil: {
          email: 'usuario@ejemplo.com',
          nombre: 'Usuario',
          apellidos: 'Prueba',
          codPais: 'ES',
          codMoneda: 'EUR',
          fechaRegistro: new Date().toISOString(),
        },
        accessToken: 'tok',
        refreshToken: 'ref',
      });
      const ctx = crearContextoHttp();
      throttleGuard.canActivate(ctx);
      await lastValueFrom(
        throttleInterceptor.intercept(ctx, {
          handle: () => defer(() => controller.autenticar(dto, resMock)),
        }),
      );
    };

    // 1. 4 fallos
    for (let i = 0; i < 4; i++) {
      await simularFallo();
    }

    // 2. 1 login correcto
    await simularExito();

    // 3. 1 fallo más (5.º fallo en total en el minuto)
    await simularFallo();

    // 4. El siguiente intento (6.º) recibe 429 DEMASIADOS_INTENTOS desde el Guard
    const ctxBloqueado = crearContextoHttp();
    expect(() => throttleGuard.canActivate(ctxBloqueado)).toThrow(ErrorAplicacionException);
    try {
      throttleGuard.canActivate(ctxBloqueado);
    } catch (err) {
      const ex = err as ErrorAplicacionException;
      expect(ex.getStatus()).toBe(HttpStatus.TOO_MANY_REQUESTS);
      expect(ex.codigo).toBe('DEMASIADOS_INTENTOS');
    }
  });
});
