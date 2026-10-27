import { describe, it, expect, vi } from 'vitest';
import type { RefreshToken } from '@prisma/client';
import { RefreshRepository } from '../src/auth/refresh.repository';
import type { PrismaService } from '../src/prisma/prisma.service';
import { HashService } from '../src/auth/hash.service';

describe('RefreshRepository (T036, RF-024, D-10 - revisión F2)', () => {
  const hashService = new HashService();

  function crearMockPrisma() {
    return {
      refreshToken: {
        create: vi.fn(),
        findUnique: vi.fn(),
        update: vi.fn(),
        updateMany: vi.fn(),
      },
    } as unknown as PrismaService;
  }

  it('guarda el token HASHEADO y nunca en texto plano', async () => {
    const mockPrisma = crearMockPrisma();
    const repo = new RefreshRepository(mockPrisma, hashService);

    const tokenPlano = 'refresh-token-secreto-1234';
    const hashEsperado = hashService.hashearToken(tokenPlano);

    const expiraEn = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const mockCreated: RefreshToken = {
      id: 'uuid-1',
      idUser: 'user-1',
      idFamilia: 'fam-1',
      tokenHash: hashEsperado,
      expiraEn,
      usadoEn: null,
      revocadoEn: null,
      createdAt: new Date(),
    };

    vi.mocked(mockPrisma.refreshToken.create).mockResolvedValue(mockCreated as never);

    const resultado = await repo.guardar({
      idUser: 'user-1',
      idFamilia: 'fam-1',
      token: tokenPlano,
      expiraEn,
    });

    expect(mockPrisma.refreshToken.create).toHaveBeenCalledWith({
      data: {
        idUser: 'user-1',
        idFamilia: 'fam-1',
        tokenHash: hashEsperado,
        expiraEn,
      },
    });
    expect(resultado.tokenHash).toBe(hashEsperado);
    expect(resultado.tokenHash).not.toBe(tokenPlano);
  });

  it('localiza por token calculando su hash exacto', async () => {
    const mockPrisma = crearMockPrisma();
    const repo = new RefreshRepository(mockPrisma, hashService);

    const tokenPlano = 'refresh-token-secreto-1234';
    const hashEsperado = hashService.hashearToken(tokenPlano);

    vi.mocked(mockPrisma.refreshToken.findUnique).mockResolvedValue({
      id: 'uuid-1',
      idUser: 'user-1',
      idFamilia: 'fam-1',
      tokenHash: hashEsperado,
      expiraEn: new Date(),
      usadoEn: null,
      revocadoEn: null,
      createdAt: new Date(),
    } as never);

    const encontrado = await repo.buscarPorToken(tokenPlano);

    expect(mockPrisma.refreshToken.findUnique).toHaveBeenCalledWith({
      where: { tokenHash: hashEsperado },
    });
    expect(encontrado).toBeDefined();
    expect(encontrado?.tokenHash).toBe(hashEsperado);
  });

  it('marca el token como usado de forma condicional y devuelve true si count === 1 (EM-027)', async () => {
    const mockPrisma = crearMockPrisma();
    const repo = new RefreshRepository(mockPrisma, hashService);

    vi.mocked(mockPrisma.refreshToken.updateMany).mockResolvedValue({ count: 1 });

    const resultado = await repo.marcarUsado('uuid-1');

    expect(mockPrisma.refreshToken.updateMany).toHaveBeenCalledWith({
      where: { id: 'uuid-1', usadoEn: null, revocadoEn: null },
      data: { usadoEn: expect.any(Date) },
    });
    expect(resultado).toBe(true);
  });

  it('devuelve false si el token ya estaba usado o revocado (count === 0, EM-027)', async () => {
    const mockPrisma = crearMockPrisma();
    const repo = new RefreshRepository(mockPrisma, hashService);

    vi.mocked(mockPrisma.refreshToken.updateMany).mockResolvedValue({ count: 0 });

    const resultado = await repo.marcarUsado('uuid-1');

    expect(mockPrisma.refreshToken.updateMany).toHaveBeenCalledWith({
      where: { id: 'uuid-1', usadoEn: null, revocadoEn: null },
      data: { usadoEn: expect.any(Date) },
    });
    expect(resultado).toBe(false);
  });

  it('marca el token como revocado con fecha actual', async () => {
    const mockPrisma = crearMockPrisma();
    const repo = new RefreshRepository(mockPrisma, hashService);

    const fechaRevocado = new Date();
    vi.mocked(mockPrisma.refreshToken.update).mockResolvedValue({
      id: 'uuid-1',
      idUser: 'user-1',
      idFamilia: 'fam-1',
      tokenHash: 'hash-1',
      expiraEn: new Date(),
      usadoEn: null,
      revocadoEn: fechaRevocado,
      createdAt: new Date(),
    } as never);

    const resultado = await repo.revocar('uuid-1');

    expect(mockPrisma.refreshToken.update).toHaveBeenCalledWith({
      where: { id: 'uuid-1' },
      data: { revocadoEn: expect.any(Date) },
    });
    expect(resultado.revocadoEn).toBe(fechaRevocado);
  });

  it('revoca la familia entera al detectar reuso', async () => {
    const mockPrisma = crearMockPrisma();
    const repo = new RefreshRepository(mockPrisma, hashService);

    vi.mocked(mockPrisma.refreshToken.updateMany).mockResolvedValue({ count: 3 } as never);

    const resultado = await repo.revocarFamilia('fam-1');

    expect(mockPrisma.refreshToken.updateMany).toHaveBeenCalledWith({
      where: { idFamilia: 'fam-1', revocadoEn: null },
      data: { revocadoEn: expect.any(Date) },
    });
    expect(resultado.count).toBe(3);
  });

  it('revoca todas las sesiones de un usuario (H-11, RF-027)', async () => {
    const mockPrisma = crearMockPrisma();
    const repo = new RefreshRepository(mockPrisma, hashService);

    vi.mocked(mockPrisma.refreshToken.updateMany).mockResolvedValue({ count: 2 } as never);

    const resultado = await repo.revocarTodosDeUsuario('user-1');

    expect(mockPrisma.refreshToken.updateMany).toHaveBeenCalledWith({
      where: { idUser: 'user-1', revocadoEn: null },
      data: { revocadoEn: expect.any(Date) },
    });
    expect(resultado.count).toBe(2);
  });
});
