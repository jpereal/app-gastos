import { describe, it, expect, vi, beforeEach } from 'vitest';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';
import type { PrismaService } from '../prisma/prisma.service';

describe('HealthController (T106, plan.md §11)', () => {
  let controller: HealthController;
  let service: HealthService;
  let prismaMock: {
    $queryRaw: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    prismaMock = {
      $queryRaw: vi.fn(),
    };
    service = new HealthService(prismaMock as unknown as PrismaService);
    controller = new HealthController(service);
  });

  it('GET /health devuelve estado ok y bbdd ok cuando la base de datos responde', async () => {
    prismaMock.$queryRaw.mockResolvedValue([{ '?column?': 1 }]);

    const res = await controller.estado();

    expect(res).toEqual({
      estado: 'ok',
      bbdd: 'ok',
    });
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
  });

  it('GET /health devuelve estado ok y bbdd error cuando la base de datos no responde', async () => {
    prismaMock.$queryRaw.mockRejectedValue(new Error('Fallo de conexión'));

    const res = await controller.estado();

    expect(res).toEqual({
      estado: 'ok',
      bbdd: 'error',
    });
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
  });
});
