import { describe, it, expect, vi } from 'vitest';
import { RefreshRepository } from '../src/auth/refresh.repository';
import { PrismaService } from '../src/prisma/prisma.service';
import { HashService } from '../src/auth/hash.service';

describe('RefreshRepository (T036, RF-024, D-10)', () => {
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
    const mockCreated = {
      id: 'uuid-1',
      idUser: 'user-1',
      idFamilia: 'fam-1',
      tokenHash: hashEsperado,
      expiraEn,
      usadoEn: null,
      revocadoEn: null,
      createdAt: new Date(),
    };

    vi.mocked(mockPrisma.refreshToken.create).mockResolvedValue(mockCreated);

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
    });

    const encontrado = await repo.buscarPorToken(tokenPlano);

    expect(mockPrisma.refreshToken.findUnique).toHaveBeenCalledWith({
      where: { tokenHash: hashEsperado },
    });
    expect(encontrado).toBeDefined();
    expect(encontrado?.tokenHash).toBe(hashEsperado);
  });

  it('marca el token como usado con fecha actual', async () => {
    const mockPrisma = crearMockPrisma();
    const repo = new RefreshRepository(mockPrisma, hashService);

    vi.mocked(mockPrisma.refreshToken.update).mockImplementation(async (args) => {
      const data = args.data as { usadoEn?: Date };
      return {
        id: 'uuid-1',
        idUser: 'user-1',
        idFamilia: 'fam-1',
        tokenHash: 'hash-1',
        expiraEn: new Date(),
        usadoEn: data.usadoEn ?? null,
        revocadoEn: null,
        createdAt: new Date(),
      };
    });

    const resultado = await repo.marcarUsado('uuid-1');

    expect(mockPrisma.refreshToken.update).toHaveBeenCalledWith({
      where: { id: 'uuid-1' },
      data: { usadoEn: expect.any(Date) },
    });
    expect(resultado.usadoEn).toBeInstanceOf(Date);
  });

  it('marca el token como revocado con fecha actual', async () => {
    const mockPrisma = crearMockPrisma();
    const repo = new RefreshRepository(mockPrisma, hashService);

    vi.mocked(mockPrisma.refreshToken.update).mockImplementation(async (args) => {
      const data = args.data as { revocadoEn?: Date };
      return {
        id: 'uuid-1',
        idUser: 'user-1',
        idFamilia: 'fam-1',
        tokenHash: 'hash-1',
        expiraEn: new Date(),
        usadoEn: null,
        revocadoEn: data.revocadoEn ?? null,
        createdAt: new Date(),
      };
    });

    const resultado = await repo.revocar('uuid-1');

    expect(mockPrisma.refreshToken.update).toHaveBeenCalledWith({
      where: { id: 'uuid-1' },
      data: { revocadoEn: expect.any(Date) },
    });
    expect(resultado.revocadoEn).toBeInstanceOf(Date);
  });

  it('revoca la familia entera al detectar reuso', async () => {
    const mockPrisma = crearMockPrisma();
    const repo = new RefreshRepository(mockPrisma, hashService);

    vi.mocked(mockPrisma.refreshToken.updateMany).mockResolvedValue({ count: 3 });

    const resultado = await repo.revocarFamilia('fam-1');

    expect(mockPrisma.refreshToken.updateMany).toHaveBeenCalledWith({
      where: { idFamilia: 'fam-1', revocadoEn: null },
      data: { revocadoEn: expect.any(Date) },
    });
    expect(resultado.count).toBe(3);
  });
});
