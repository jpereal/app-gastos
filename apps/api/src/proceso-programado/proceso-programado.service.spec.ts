import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Logger } from '@nestjs/common';
import { ProcesoProgramadoService } from './proceso-programado.service';
import type { PrismaService } from '../prisma/prisma.service';
import type { RecurrentesService } from '../recurrentes/recurrentes.service';
import type { RefreshService } from '../auth/refresh.service';
import type { AuthService } from '../auth/auth.service';
import type { EnlacesService } from '../auth/enlaces.service';
import type { ConfiguracionEntorno } from '../config/env';

describe('ProcesoProgramadoService (T285, D-45, D-47, D-48, RF-200, RF-215)', () => {
  let service: ProcesoProgramadoService;
  let prismaMock: { $queryRaw: ReturnType<typeof vi.fn> };
  let recurrentesServiceMock: { generarPendientes: ReturnType<typeof vi.fn> };
  let refreshServiceMock: { limpiarSesionesMuertas: ReturnType<typeof vi.fn> };
  let authServiceMock: { eliminarCuentasSinVerificar: ReturnType<typeof vi.fn> };
  let enlacesServiceMock: { limpiarCaducados: ReturnType<typeof vi.fn> };
  let configMock: ConfiguracionEntorno;

  beforeEach(() => {
    vi.clearAllMocks();

    prismaMock = {
      $queryRaw: vi.fn().mockResolvedValue([{ hoy: '2026-11-30' }]),
    };

    recurrentesServiceMock = {
      generarPendientes: vi.fn().mockResolvedValue({
        recurrentesProcesados: 5,
        movimientosGenerados: 3,
        recurrentesTerminados: 1,
      }),
    };

    refreshServiceMock = {
      limpiarSesionesMuertas: vi.fn().mockResolvedValue({
        familias: 2,
        tokens: 4,
      }),
    };

    authServiceMock = {
      eliminarCuentasSinVerificar: vi.fn().mockResolvedValue(1),
    };

    enlacesServiceMock = {
      limpiarCaducados: vi.fn().mockResolvedValue(3),
    };

    configMock = {
      DATABASE_URL: 'postgresql://...',
      DATABASE_URL_UNPOOLED: 'postgresql://...',
      JWT_SECRET: 'test-secret',
      JWT_ACCESS_TTL: '15m',
      JWT_REFRESH_TTL: '7d',
      CORS_ORIGIN: '*',
      NODE_ENV: 'test',
      PROCESO_PROGRAMADO_ACTIVO: true,
      CORREO_TRANSPORTE: 'simulado',
      CORREO_REMITENTE: 'no-responder@puntoclaro.es',
      URL_PUBLICA: 'http://localhost:4200',
      accessTtlMs: 900000,
      refreshTtlMs: 604800000,
    };

    service = new ProcesoProgramadoService(
      prismaMock as unknown as PrismaService,
      recurrentesServiceMock as unknown as RecurrentesService,
      refreshServiceMock as unknown as RefreshService,
      authServiceMock as unknown as AuthService,
      enlacesServiceMock as unknown as EnlacesService,
      configMock,
    );
  });

  describe('obtenerHoy', () => {
    it('obtiene la fecha hoy de la base de datos en hora de España (D-47, RN-028)', async () => {
      const hoy = await service.obtenerHoy();
      expect(hoy).toBe('2026-11-30');
      expect(prismaMock.$queryRaw).toHaveBeenCalled();
    });
  });

  describe('ejecutarProceso', () => {
    it('llama en orden a la generación de recurrentes y a la limpieza de sesiones con sus recuentos', async () => {
      const logSpy = vi.spyOn(Logger.prototype, 'log').mockImplementation(() => {});

      const resultado = await service.ejecutarProceso('2026-11-30');

      expect(recurrentesServiceMock.generarPendientes).toHaveBeenCalledWith('2026-11-30');
      expect(refreshServiceMock.limpiarSesionesMuertas).toHaveBeenCalledWith(30);
      expect(authServiceMock.eliminarCuentasSinVerificar).toHaveBeenCalledWith(7);
      expect(enlacesServiceMock.limpiarCaducados).toHaveBeenCalledWith(1);

      expect(resultado.hoy).toBe('2026-11-30');
      expect(resultado.recurrentes).toEqual({
        recurrentesProcesados: 5,
        movimientosGenerados: 3,
        recurrentesTerminados: 1,
      });
      expect(resultado.limpieza).toEqual({
        familias: 2,
        tokens: 4,
      });
      expect(resultado.errorRecurrentes).toBeUndefined();
      expect(resultado.errorLimpieza).toBeUndefined();

      // Comprobar logs: inicio, fin, recuentos
      const logs = logSpy.mock.calls.map((c) => c[0]);
      expect(logs.some((l) => typeof l === 'string' && l.includes('Iniciando proceso programado'))).toBe(true);
      expect(logs.some((l) => typeof l === 'string' && l.includes('Generación de recurrentes finalizada: 3 movimientos generados, 1 recurrentes terminados'))).toBe(true);
      expect(logs.some((l) => typeof l === 'string' && l.includes('Limpieza de sesiones finalizada: 2 familias y 4 tokens eliminados'))).toBe(true);
      expect(logs.some((l) => typeof l === 'string' && l.includes('Fin del proceso programado. Recuentos: 3 movimientos generados, 1 recurrentes terminados, 2 familias de sesiones eliminadas, 1 cuentas sin verificar eliminadas, 3 enlaces caducados eliminados.'))).toBe(true);

      // Principio IV / Principio I: ningún dato de usuario en logs
      for (const linea of logs) {
        if (typeof linea === 'string') {
          expect(linea).not.toContain('@');
          expect(linea).not.toContain('idUser');
        }
      }
    });

    it('un fallo en recurrentes no impide la limpieza ni tumba la ejecución (D-45)', async () => {
      recurrentesServiceMock.generarPendientes.mockRejectedValueOnce(
        new Error('Fallo simulado en recurrentes'),
      );
      const errorSpy = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => {});

      const resultado = await service.ejecutarProceso('2026-11-30');

      expect(resultado.errorRecurrentes).toBe('Fallo simulado en recurrentes');
      expect(resultado.recurrentes).toBeUndefined();
      // La limpieza de sesiones se ejecutó normalmente
      expect(refreshServiceMock.limpiarSesionesMuertas).toHaveBeenCalledWith(30);
      expect(resultado.limpieza).toEqual({
        familias: 2,
        tokens: 4,
      });

      expect(errorSpy).toHaveBeenCalled();
    });

    it('un fallo en limpieza de sesiones no tumba la ejecución (D-45)', async () => {
      refreshServiceMock.limpiarSesionesMuertas.mockRejectedValueOnce(
        new Error('Fallo simulado en limpieza'),
      );
      const errorSpy = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => {});

      const resultado = await service.ejecutarProceso('2026-11-30');

      expect(resultado.recurrentes).toBeDefined();
      expect(resultado.errorLimpieza).toBe('Fallo simulado en limpieza');
      expect(resultado.limpieza).toBeUndefined();

      expect(errorSpy).toHaveBeenCalled();
    });
  });

  describe('onApplicationBootstrap (al arrancar)', () => {
    it('no ejecuta nada si PROCESO_PROGRAMADO_ACTIVO=false (D-48)', async () => {
      configMock.PROCESO_PROGRAMADO_ACTIVO = false;
      const spyEjecutar = vi.spyOn(service, 'ejecutarProceso');

      await service.onApplicationBootstrap();

      expect(spyEjecutar).not.toHaveBeenCalled();
      expect(recurrentesServiceMock.generarPendientes).not.toHaveBeenCalled();
      expect(refreshServiceMock.limpiarSesionesMuertas).not.toHaveBeenCalled();
    });

    it('ejecuta el proceso si PROCESO_PROGRAMADO_ACTIVO=true (D-45)', async () => {
      configMock.PROCESO_PROGRAMADO_ACTIVO = true;
      const spyEjecutar = vi.spyOn(service, 'ejecutarProceso');

      await service.onApplicationBootstrap();

      expect(spyEjecutar).toHaveBeenCalled();
      expect(recurrentesServiceMock.generarPendientes).toHaveBeenCalled();
      expect(refreshServiceMock.limpiarSesionesMuertas).toHaveBeenCalled();
    });

    it('un error inesperado al arrancar no tumba la aplicación', async () => {
      configMock.PROCESO_PROGRAMADO_ACTIVO = true;
      vi.spyOn(service, 'ejecutarProceso').mockRejectedValueOnce(new Error('Fallo de conexión crítico'));
      const errorSpy = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => {});

      // No debe lanzar excepción
      await expect(service.onApplicationBootstrap()).resolves.toBeUndefined();
      expect(errorSpy).toHaveBeenCalled();
    });
  });

  describe('ejecutarCron (tarea diaria)', () => {
    it('no ejecuta nada si PROCESO_PROGRAMADO_ACTIVO=false', async () => {
      configMock.PROCESO_PROGRAMADO_ACTIVO = false;
      const spyEjecutar = vi.spyOn(service, 'ejecutarProceso');

      await service.ejecutarCron();

      expect(spyEjecutar).not.toHaveBeenCalled();
    });

    it('ejecuta el proceso si PROCESO_PROGRAMADO_ACTIVO=true', async () => {
      configMock.PROCESO_PROGRAMADO_ACTIVO = true;
      const spyEjecutar = vi.spyOn(service, 'ejecutarProceso');

      await service.ejecutarCron();

      expect(spyEjecutar).toHaveBeenCalled();
    });
  });
});
