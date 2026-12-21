import { describe, it, expect, vi, beforeEach } from 'vitest';
import { HttpStatus } from '@nestjs/common';
import type { Request, Response } from 'express';

import type { Pais, Moneda, Icono } from '@gastos/shared';

import { PaisesController } from '../src/catalogos/paises.controller';
import { MonedasController } from '../src/catalogos/monedas.controller';
import { IconosController } from '../src/catalogos/iconos.controller';
import { CatalogosService } from '../src/catalogos/catalogos.service';
import type { ConfiguracionEntorno } from '../src/config/env';

describe('T049 · Rutas de países y monedas (RF-017) y T153 · Ruta de iconos (RF-155, RF-161, RN-018)', () => {
  let catalogosServiceMock: {
    listarPaises: ReturnType<typeof vi.fn>;
    listarMonedas: ReturnType<typeof vi.fn>;
    listarIconos: ReturnType<typeof vi.fn>;
  };
  let paisesController: PaisesController;
  let monedasController: MonedasController;
  let iconosController: IconosController;

  const paisesMock: Pais[] = [
    { codPais: 'ES', dscPais: 'España' },
    { codPais: 'FR', dscPais: 'Francia' },
  ];

  const monedasMock: Moneda[] = [
    { codMoneda: 'EUR', dscMoneda: 'Euro', simbolo: '€' },
    { codMoneda: 'USD', dscMoneda: 'Dólar estadounidense', simbolo: '$' },
  ];

  const iconosMock: Icono[] = [
    { codIcono: 1, dscIcono: 'Vivienda', orden: 1 },
    { codIcono: 2, dscIcono: 'Supermercado y alimentación', orden: 2 },
  ];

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

  beforeEach(() => {
    catalogosServiceMock = {
      listarPaises: vi.fn(),
      listarMonedas: vi.fn(),
      listarIconos: vi.fn(),
    };

    paisesController = new PaisesController(
      catalogosServiceMock as unknown as CatalogosService,
      configMock,
    );
    monedasController = new MonedasController(
      catalogosServiceMock as unknown as CatalogosService,
      configMock,
    );
    iconosController = new IconosController(
      catalogosServiceMock as unknown as CatalogosService,
      configMock,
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
      const statusMock = vi.fn().mockReturnThis();
      const reqMock2 = {
        headers: { 'if-none-match': etag },
      } as unknown as Request;
      const resMock2 = {
        setHeader: vi.fn(),
        status: statusMock,
      } as unknown as Response;

      const resultado = await paisesController.listar(reqMock2, resMock2);

      expect(statusMock).toHaveBeenCalledWith(HttpStatus.NOT_MODIFIED);
      expect(resultado).toBeUndefined();
    });

    it('con CATALOGOS_MAX_AGE > 0 emite stale-while-revalidate', async () => {
      const controllerConMaxAge = new PaisesController(
        catalogosServiceMock as unknown as CatalogosService,
        { ...configMock, CATALOGOS_MAX_AGE: '3600' },
      );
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

      await controllerConMaxAge.listar(reqMock, resMock);

      expect(headersSet['cache-control']).toBe(
        'public, max-age=3600, stale-while-revalidate=86400',
      );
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
      const statusMock = vi.fn().mockReturnThis();
      const reqMock2 = {
        headers: { 'if-none-match': etag },
      } as unknown as Request;
      const resMock2 = {
        setHeader: vi.fn(),
        status: statusMock,
      } as unknown as Response;

      const resultado = await monedasController.listar(reqMock2, resMock2);

      expect(statusMock).toHaveBeenCalledWith(HttpStatus.NOT_MODIFIED);
      expect(resultado).toBeUndefined();
    });
  });

  describe('T153 · GET /iconos', () => {
    it('responde sin sesión, con Cache-Control y ETag', async () => {
      catalogosServiceMock.listarIconos.mockResolvedValue(iconosMock);

      const headersSet: Record<string, string> = {};
      const reqMock = { headers: {} } as Request;
      const resMock = {
        setHeader: vi.fn((clave: string, valor: string) => {
          headersSet[clave.toLowerCase()] = valor;
        }),
        status: vi.fn().mockReturnThis(),
        end: vi.fn(),
      } as unknown as Response;

      const resultado = await iconosController.listar(reqMock, resMock);

      expect(resultado).toEqual(iconosMock);
      expect(headersSet['cache-control']).toBe('public, max-age=0');
      expect(headersSet['etag']).toBeDefined();
      expect(headersSet['etag'].startsWith('"')).toBe(true);
    });

    it('repetir con If-None-Match devuelve 304 Not Modified', async () => {
      catalogosServiceMock.listarIconos.mockResolvedValue(iconosMock);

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

      await iconosController.listar(reqMock1, resMock1);
      const etag = headersSet['etag'];

      // Segunda llamada con If-None-Match
      const statusMock = vi.fn().mockReturnThis();
      const reqMock2 = {
        headers: { 'if-none-match': etag },
      } as unknown as Request;
      const resMock2 = {
        setHeader: vi.fn(),
        status: statusMock,
      } as unknown as Response;

      const resultado = await iconosController.listar(reqMock2, resMock2);

      expect(statusMock).toHaveBeenCalledWith(HttpStatus.NOT_MODIFIED);
      expect(resultado).toBeUndefined();
    });

    it('con CATALOGOS_MAX_AGE > 0 emite stale-while-revalidate', async () => {
      const controllerConMaxAge = new IconosController(
        catalogosServiceMock as unknown as CatalogosService,
        { ...configMock, CATALOGOS_MAX_AGE: '3600' },
      );
      catalogosServiceMock.listarIconos.mockResolvedValue(iconosMock);

      const headersSet: Record<string, string> = {};
      const reqMock = { headers: {} } as Request;
      const resMock = {
        setHeader: vi.fn((clave: string, valor: string) => {
          headersSet[clave.toLowerCase()] = valor;
        }),
        status: vi.fn().mockReturnThis(),
        end: vi.fn(),
      } as unknown as Response;

      await controllerConMaxAge.listar(reqMock, resMock);

      expect(headersSet['cache-control']).toBe(
        'public, max-age=3600, stale-while-revalidate=86400',
      );
    });
  });
});
