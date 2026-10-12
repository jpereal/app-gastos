import { describe, it, expect, vi, beforeEach } from 'vitest';
import { HttpStatus } from '@nestjs/common';
import type { Request, Response } from 'express';

import type { Pais, Moneda } from '@gastos/shared';

import { PaisesController } from '../src/catalogos/paises.controller';
import { MonedasController } from '../src/catalogos/monedas.controller';
import { CatalogosService } from '../src/catalogos/catalogos.service';

describe('T049 · Rutas de países y monedas (RF-017)', () => {
  let catalogosServiceMock: {
    listarPaises: ReturnType<typeof vi.fn>;
    listarMonedas: ReturnType<typeof vi.fn>;
  };
  let paisesController: PaisesController;
  let monedasController: MonedasController;

  const paisesMock: Pais[] = [
    { codPais: 'ES', dscPais: 'España' },
    { codPais: 'FR', dscPais: 'Francia' },
  ];

  const monedasMock: Moneda[] = [
    { codMoneda: 'EUR', dscMoneda: 'Euro', simbolo: '€' },
    { codMoneda: 'USD', dscMoneda: 'Dólar estadounidense', simbolo: '$' },
  ];

  beforeEach(() => {
    catalogosServiceMock = {
      listarPaises: vi.fn(),
      listarMonedas: vi.fn(),
    };

    paisesController = new PaisesController(
      catalogosServiceMock as unknown as CatalogosService,
    );
    monedasController = new MonedasController(
      catalogosServiceMock as unknown as CatalogosService,
    );
  });

  describe('GET /paises', () => {
    it('responde sin sesión, con Cache-Control y ETag', async () => {
      catalogosServiceMock.listarPaises.mockResolvedValue(paisesMock);

      const headersSet: Record<string, string> = {};
      const reqMock = { headers: {} } as Request;
      const resMock = {
        setHeader: vi.fn((clave: string, valor: string) => {
          headersSet[clave.toLowerCase()] = valor;
        }),
        status: vi.fn().mockReturnThis(),
        end: vi.fn(),
      } as unknown as Response;

      const resultado = await paisesController.listar(reqMock, resMock);

      expect(resultado).toEqual(paisesMock);
      expect(headersSet['cache-control']).toBe('public, max-age=0');
      expect(headersSet['etag']).toBeDefined();
      expect(headersSet['etag'].startsWith('"')).toBe(true);
    });

    it('repetir con If-None-Match devuelve 304 Not Modified', async () => {
      catalogosServiceMock.listarPaises.mockResolvedValue(paisesMock);

      // Primera llamada para obtener el ETag
      const headersSet: Record<string, string> = {};
      const reqMock1 = { headers: {} } as Request;
      const resMock1 = {
        setHeader: vi.fn((clave: string, valor: string) => {
          headersSet[clave.toLowerCase()] = valor;
        }),
        status: vi.fn().mockReturnThis(),
        end: vi.fn(),
      } as unknown as Response;

      await paisesController.listar(reqMock1, resMock1);
      const etag = headersSet['etag'];

      // Segunda llamada con If-None-Match
      const endMock = vi.fn();
      const statusMock = vi.fn().mockReturnValue({ end: endMock });
      const reqMock2 = {
        headers: { 'if-none-match': etag },
      } as unknown as Request;
      const resMock2 = {
        setHeader: vi.fn(),
        status: statusMock,
        end: endMock,
      } as unknown as Response;

      const resultado = await paisesController.listar(reqMock2, resMock2);

      expect(statusMock).toHaveBeenCalledWith(HttpStatus.NOT_MODIFIED);
      expect(endMock).toHaveBeenCalled();
      expect(resultado).toBeUndefined();
    });

    it('con CATALOGOS_MAX_AGE > 0 emite stale-while-revalidate', async () => {
      vi.stubEnv('CATALOGOS_MAX_AGE', '3600');
      catalogosServiceMock.listarPaises.mockResolvedValue(paisesMock);

      const headersSet: Record<string, string> = {};
      const reqMock = { headers: {} } as Request;
      const resMock = {
        setHeader: vi.fn((clave: string, valor: string) => {
          headersSet[clave.toLowerCase()] = valor;
        }),
        status: vi.fn().mockReturnThis(),
        end: vi.fn(),
      } as unknown as Response;

      await paisesController.listar(reqMock, resMock);

      expect(headersSet['cache-control']).toBe(
        'public, max-age=3600, stale-while-revalidate=86400',
      );
      vi.unstubAllEnvs();
    });
  });

  describe('GET /monedas', () => {
    it('responde sin sesión, con Cache-Control y ETag', async () => {
      catalogosServiceMock.listarMonedas.mockResolvedValue(monedasMock);

      const headersSet: Record<string, string> = {};
      const reqMock = { headers: {} } as Request;
      const resMock = {
        setHeader: vi.fn((clave: string, valor: string) => {
          headersSet[clave.toLowerCase()] = valor;
        }),
        status: vi.fn().mockReturnThis(),
        end: vi.fn(),
      } as unknown as Response;

      const resultado = await monedasController.listar(reqMock, resMock);

      expect(resultado).toEqual(monedasMock);
      expect(headersSet['cache-control']).toBeDefined();
      expect(headersSet['etag']).toBeDefined();
    });

    it('repetir con If-None-Match devuelve 304 Not Modified', async () => {
      catalogosServiceMock.listarMonedas.mockResolvedValue(monedasMock);

      // Primera llamada
      const headersSet: Record<string, string> = {};
      const reqMock1 = { headers: {} } as Request;
      const resMock1 = {
        setHeader: vi.fn((clave: string, valor: string) => {
          headersSet[clave.toLowerCase()] = valor;
        }),
        status: vi.fn().mockReturnThis(),
        end: vi.fn(),
      } as unknown as Response;

      await monedasController.listar(reqMock1, resMock1);
      const etag = headersSet['etag'];

      // Segunda llamada con If-None-Match
      const endMock = vi.fn();
      const statusMock = vi.fn().mockReturnValue({ end: endMock });
      const reqMock2 = {
        headers: { 'if-none-match': etag },
      } as unknown as Request;
      const resMock2 = {
        setHeader: vi.fn(),
        status: statusMock,
        end: endMock,
      } as unknown as Response;

      const resultado = await monedasController.listar(reqMock2, resMock2);

      expect(statusMock).toHaveBeenCalledWith(HttpStatus.NOT_MODIFIED);
      expect(endMock).toHaveBeenCalled();
      expect(resultado).toBeUndefined();
    });
  });
});
