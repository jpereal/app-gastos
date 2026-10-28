import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ServiceUnavailableException } from '@nestjs/common';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';
import type { PrismaService } from '../prisma/prisma.service';

describe('HealthController (T106, plan.md §11, EM-039)', () => {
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

  it('estado() (vida) devuelve { estado: "ok" } sin llamar a la base de datos', () => {
    const res = controller.estado();

    expect(res).toEqual({
      estado: 'ok',
    });
    expect(prismaMock.$queryRaw).not.toHaveBeenCalled();
  });

  it('disponibilidad() devuelve { estado: "ok", bbdd: "ok" } cuando la base de datos responde', async () => {
    prismaMock.$queryRaw.mockResolvedValue([{ '?column?': 1 }]);

    const res = await controller.disponibilidad();

    expect(res).toEqual({
      estado: 'ok',
      bbdd: 'ok',
    });
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
  });

  it('disponibilidad() lanza ServiceUnavailableException cuando la base de datos no responde', async () => {
    prismaMock.$queryRaw.mockRejectedValue(new Error('Fallo de conexión'));

    await expect(controller.disponibilidad()).rejects.toThrow(
      ServiceUnavailableException,
    );
    expect(prismaMock.$queryRaw).toHaveBeenCalled();
  });
});
