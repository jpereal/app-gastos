import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { RefreshToken } from '@prisma/client';
import { RefreshService } from '../src/auth/refresh.service';
import type { RefreshRepository } from '../src/auth/refresh.repository';
import type { PrismaService } from '../src/prisma/prisma.service';
import { ErrorAplicacionException } from '../src/common/error.filter';
import type { ConfiguracionEntorno } from '../src/config/env';

const CONFIG_PRUEBA: ConfiguracionEntorno = {
  DATABASE_URL: 'postgresql://test:test@localhost:5432/test',
  DATABASE_URL_UNPOOLED: 'postgresql://test:test@localhost:5432/test',
  JWT_SECRET: 'secreto-de-prueba-muy-seguro-1234567890',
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

describe('RefreshService (T037, RF-024, D-10 - revisión F2)', () => {
  let mockPrisma: PrismaService;
  let mockRepo: RefreshRepository;
  let service: RefreshService;

  beforeEach(() => {
    mockPrisma = {
      $transaction: vi.fn().mockImplementation(async (cb: (tx: unknown) => Promise<unknown>) => cb({})),
    } as unknown as PrismaService;

    mockRepo = {
      guardar: vi.fn(),
      buscarPorToken: vi.fn(),
      buscarPorHash: vi.fn(),
      marcarUsado: vi.fn(),
      revocar: vi.fn(),
      revocarFamilia: vi.fn(),
      revocarTodosDeUsuario: vi.fn(),
    } as unknown as RefreshRepository;

    service = new RefreshService(mockPrisma, mockRepo, CONFIG_PRUEBA);
  });

  it('emitirTokenInicial guarda un nuevo token con una familia asignada', async () => {
    vi.mocked(mockRepo.guardar).mockResolvedValue({} as RefreshToken);

    const resultado = await service.emitirTokenInicial('user-1');

    expect(resultado.token).toBeDefined();
    expect(resultado.idFamilia).toBeDefined();
    expect(mockRepo.guardar).toHaveBeenCalledWith(
      expect.objectContaining({
        idUser: 'user-1',
        idFamilia: resultado.idFamilia,
        token: resultado.token,
      }),
    );
  });

  it('rotar anula el entrante y emite otro de la misma familia de forma ATÓMICA en una transacción (H-08)', async () => {
    const tokenEntrante = 'token-valido-123';
    const idFamilia = 'familia-uuid-xyz';
    const idUser = 'usuario-uuid-abc';

    const registro: RefreshToken = {
      id: 'reg-1',
      idUser,
      idFamilia,
      tokenHash: 'hash-1',
      expiraEn: new Date(Date.now() + 1000000),
      usadoEn: null,
      revocadoEn: null,
      createdAt: new Date(),
    };

    vi.mocked(mockRepo.buscarPorToken).mockResolvedValue(registro);
    vi.mocked(mockRepo.marcarUsado).mockResolvedValue(true);
    vi.mocked(mockRepo.guardar).mockResolvedValue({} as RefreshToken);

    const resultado = await service.rotar(tokenEntrante);

    // Debe ejecutar dentro de una transacción atómica
    expect(mockPrisma.$transaction).toHaveBeenCalled();
    expect(mockRepo.marcarUsado).toHaveBeenCalledWith('reg-1', expect.anything());
    expect(resultado.idFamilia).toBe(idFamilia);
    expect(resultado.idUser).toBe(idUser);
    expect(resultado.tokenNuevo).not.toBe(tokenEntrante);

    expect(mockRepo.guardar).toHaveBeenCalledWith(
      expect.objectContaining({
        idUser,
        idFamilia,
        token: resultado.tokenNuevo,
      }),
      expect.anything(),
    );
  });

  it('si marcarUsado devuelve false, se revoca la familia y se lanza SESION_EXPIRADA (EM-027)', async () => {
    const tokenEntrante = 'token-carrera';
    const idFamilia = 'familia-carrera';
    const idUser = 'user-carrera';

    const registro: RefreshToken = {
      id: 'reg-carrera',
      idUser,
      idFamilia,
      tokenHash: 'hash-carrera',
      expiraEn: new Date(Date.now() + 1000000),
      usadoEn: null,
      revocadoEn: null,
      createdAt: new Date(),
    };

    vi.mocked(mockRepo.buscarPorToken).mockResolvedValue(registro);
    vi.mocked(mockRepo.marcarUsado).mockResolvedValue(false);

    await expect(service.rotar(tokenEntrante)).rejects.toThrow(
      ErrorAplicacionException,
    );

    expect(mockRepo.revocarFamilia).toHaveBeenCalledWith(idFamilia);
  });

  it('presentar un token ya usado dispara detección de reuso y REVOCA LA FAMILIA ENTERA devolviendo mensaje indistinguible', async () => {
    const tokenReusado = 'token-ya-usado';
    const idFamilia = 'familia-atacada';

    const registroReusado: RefreshToken = {
      id: 'reg-2',
      idUser: 'user-victima',
      idFamilia,
      tokenHash: 'hash-2',
      expiraEn: new Date(Date.now() + 1000000),
      usadoEn: new Date(Date.now() - 5000), // Ya había sido usado previamente
      revocadoEn: null,
      createdAt: new Date(),
    };

    vi.mocked(mockRepo.buscarPorToken).mockResolvedValue(registroReusado);
    vi.mocked(mockRepo.revocarFamilia).mockResolvedValue({ count: 5 });

    try {
      await service.rotar(tokenReusado);
      expect.unreachable('Debería haber lanzado ErrorAplicacionException');
    } catch (err: unknown) {
      expect(err).toBeInstanceOf(ErrorAplicacionException);
      const ex = err as ErrorAplicacionException;
      expect(ex.getStatus()).toBe(401);
      expect(ex.codigo).toBe('SESION_EXPIRADA');
      const res = ex.getResponse() as { codigo: string; mensaje: string };
      expect(res.mensaje).toBe('La sesión ha caducado');
    }

    expect(mockRepo.revocarFamilia).toHaveBeenCalledWith(idFamilia);
    expect(mockRepo.guardar).not.toHaveBeenCalled();
  });

  it('un token caducado se rechaza y se marca como revocado con mensaje indistinguible', async () => {
    const tokenCaducado = 'token-caducado';
    const registroCaducado: RefreshToken = {
      id: 'reg-3',
      idUser: 'user-1',
      idFamilia: 'fam-1',
      tokenHash: 'hash-3',
      expiraEn: new Date(Date.now() - 1000), // Fecha en el pasado
      usadoEn: null,
      revocadoEn: null,
      createdAt: new Date(),
    };

    vi.mocked(mockRepo.buscarPorToken).mockResolvedValue(registroCaducado);
    vi.mocked(mockRepo.revocar).mockResolvedValue({} as RefreshToken);

    try {
      await service.rotar(tokenCaducado);
      expect.unreachable('Debería haber lanzado ErrorAplicacionException');
    } catch (err: unknown) {
      expect(err).toBeInstanceOf(ErrorAplicacionException);
      const ex = err as ErrorAplicacionException;
      expect(ex.getStatus()).toBe(401);
      expect(ex.codigo).toBe('SESION_EXPIRADA');
      const res = ex.getResponse() as { codigo: string; mensaje: string };
      expect(res.mensaje).toBe('La sesión ha caducado');
    }
    expect(mockRepo.revocar).toHaveBeenCalledWith('reg-3');
  });

  it('un token inexistente o revocado devuelve error indistinguible', async () => {
    vi.mocked(mockRepo.buscarPorToken).mockResolvedValue(null);

    try {
      await service.rotar('no-existe');
      expect.unreachable('Debería fallar');
    } catch (err: unknown) {
      expect(err).toBeInstanceOf(ErrorAplicacionException);
      const ex = err as ErrorAplicacionException;
      expect(ex.getStatus()).toBe(401);
      expect(ex.codigo).toBe('SESION_EXPIRADA');
      const res = ex.getResponse() as { codigo: string; mensaje: string };
      expect(res.mensaje).toBe('La sesión ha caducado');
    }
  });

  it('revoca un token de refresco individual por logout (H-11, RF-026)', async () => {
    const token = 'token-logout';
    vi.mocked(mockRepo.buscarPorToken).mockResolvedValue({
      id: 'id-token',
      revocadoEn: null,
    } as unknown as RefreshToken);

    await service.revocar(token);

    expect(mockRepo.revocar).toHaveBeenCalledWith('id-token');
  });

  it('revoca todas las sesiones activas de un usuario (H-11, RF-027)', async () => {
    await service.revocarTodosDeUsuario('user-1');

    expect(mockRepo.revocarTodosDeUsuario).toHaveBeenCalledWith('user-1');
  });
});
