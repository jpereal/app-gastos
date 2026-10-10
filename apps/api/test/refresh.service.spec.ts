import { describe, it, expect, vi, beforeEach } from 'vitest';
import { RefreshService } from '../src/auth/refresh.service';
import { RefreshRepository } from '../src/auth/refresh.repository';
import { ErrorAplicacionException } from '../src/common/error.filter';
import { RefreshToken } from '@prisma/client';

describe('RefreshService (T037, RF-024, D-10)', () => {
  let mockRepo: RefreshRepository;
  let service: RefreshService;

  beforeEach(() => {
    mockRepo = {
      guardar: vi.fn(),
      buscarPorToken: vi.fn(),
      buscarPorHash: vi.fn(),
      marcarUsado: vi.fn(),
      revocar: vi.fn(),
      revocarFamilia: vi.fn(),
      revocarTodosDeUsuario: vi.fn(),
    } as unknown as RefreshRepository;

    service = new RefreshService(mockRepo);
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

  it('rotar anula el entrante (marcar usado) y emite otro de la misma familia', async () => {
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
    vi.mocked(mockRepo.marcarUsado).mockResolvedValue({} as RefreshToken);
    vi.mocked(mockRepo.guardar).mockResolvedValue({} as RefreshToken);

    const resultado = await service.rotar(tokenEntrante);

    // Debe anular el entrante
    expect(mockRepo.marcarUsado).toHaveBeenCalledWith('reg-1');
    // Debe emitir otro de la MISMA familia y para el mismo usuario
    expect(resultado.idFamilia).toBe(idFamilia);
    expect(resultado.idUser).toBe(idUser);
    expect(resultado.tokenNuevo).not.toBe(tokenEntrante);

    expect(mockRepo.guardar).toHaveBeenCalledWith(
      expect.objectContaining({
        idUser,
        idFamilia,
        token: resultado.tokenNuevo,
      }),
    );
  });

  it('presentar un token ya usado dispara detección de reuso y REVOCA LA FAMILIA ENTERA', async () => {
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

    await expect(service.rotar(tokenReusado)).rejects.toThrow(ErrorAplicacionException);

    // Debe haber revocado toda la familia
    expect(mockRepo.revocarFamilia).toHaveBeenCalledWith(idFamilia);
    // Y no debe guardar ningún token nuevo
    expect(mockRepo.guardar).not.toHaveBeenCalled();
  });

  it('un token caducado se rechaza y se marca como revocado', async () => {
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

    await expect(service.rotar(tokenCaducado)).rejects.toThrow(ErrorAplicacionException);
    expect(mockRepo.revocar).toHaveBeenCalledWith('reg-3');
  });
});
