import { Logger, Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ConfigModule } from '../src/config/config.module';
import type { ConfiguracionEntorno } from '../src/config/env';
import {
  NOMBRE_REMITENTE_CORREO,
  TransporteBrevo,
  URL_API_BREVO,
} from '../src/correo/brevo.transporte';
import { CorreoModule } from '../src/correo/correo.module';
import { CorreoService } from '../src/correo/correo.service';
import type { MensajeCorreo } from '../src/correo/correo.types';
import { TransporteSimulado } from '../src/correo/simulado.transporte';

function crearConfig(overrides: Partial<ConfiguracionEntorno> = {}): ConfiguracionEntorno {
  return {
    DATABASE_URL: 'postgresql://u:p@localhost:5432/db',
    DATABASE_URL_UNPOOLED: 'postgresql://u:p@localhost:5432/db',
    JWT_SECRET: 'clave-de-prueba',
    JWT_ACCESS_TTL: '15m',
    JWT_REFRESH_TTL: '7d',
    CORS_ORIGIN: 'http://localhost:4200',
    NODE_ENV: 'test',
    PROCESO_PROGRAMADO_ACTIVO: false,
    CORREO_TRANSPORTE: 'simulado',
    BREVO_API_KEY: 'xkeysib-clave-secreta-prueba',
    CORREO_REMITENTE: 'no-responder@puntoclaro.es',
    URL_PUBLICA: 'http://localhost:4200',
    accessTtlMs: 900_000,
    refreshTtlMs: 604_800_000,
    ...overrides,
  };
}

function crearMensajePrueba(): MensajeCorreo {
  return {
    tipo: 'verificacion',
    paraCorreo: 'ana.garcia@example.com',
    paraNombre: 'Ana',
    asunto: 'Confirma tu correo para entrar en Punto Claro',
    html: '<p>Hola Ana, abre este enlace secreto: https://puntoclaro.es/verificar#secreto-super-privado-123</p>',
    texto: 'Hola Ana\nhttps://puntoclaro.es/verificar#secreto-super-privado-123',
    url: 'https://puntoclaro.es/verificar#secreto-super-privado-123',
    idCorrelacion: 'corr-1234',
  };
}

describe('Módulo de correo (T386, RF-257, RF-258, D-73, D-74)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  describe('TransporteBrevo', () => {
    let loggerLogSpy: ReturnType<typeof vi.spyOn>;
    let loggerErrorSpy: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
      loggerLogSpy = vi.spyOn(Logger.prototype, 'log').mockImplementation(() => {});
      loggerErrorSpy = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
    });

    it('envía la petición exacta a Brevo y registra éxito 201 con messageId sin datos sensibles', async () => {
      const fetchMock = vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ messageId: '<msg-999@brevo>' }), {
          status: 201,
          headers: { 'content-type': 'application/json' },
        }),
      );
      vi.stubGlobal('fetch', fetchMock);

      const transporte = new TransporteBrevo(crearConfig({ CORREO_TRANSPORTE: 'brevo' }));
      const mensaje = crearMensajePrueba();

      await transporte.enviar(mensaje);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
      expect(url).toBe(URL_API_BREVO);
      expect(init.method).toBe('POST');
      expect(init.headers).toEqual({
        accept: 'application/json',
        'content-type': 'application/json',
        'api-key': 'xkeysib-clave-secreta-prueba',
      });
      expect(init.signal).toBeInstanceOf(AbortSignal);

      const body = JSON.parse(String(init.body));
      expect(body).toEqual({
        sender: {
          name: NOMBRE_REMITENTE_CORREO,
          email: 'no-responder@puntoclaro.es',
        },
        to: [
          {
            email: 'ana.garcia@example.com',
            name: 'Ana',
          },
        ],
        subject: mensaje.asunto,
        htmlContent: mensaje.html,
        textContent: mensaje.texto,
        tags: ['verificacion'],
      });

      expect(loggerLogSpy).toHaveBeenCalledTimes(1);
      const logTexto = String(loggerLogSpy.mock.calls[0][0]);
      expect(logTexto).toContain('corr-1234');
      expect(logTexto).toContain('verificacion');
      expect(logTexto).toContain('<msg-999@brevo>');
      expect(logTexto).not.toContain('secreto-super-privado-123');
      expect(logTexto).not.toContain('ana.garcia@example.com');
      expect(logTexto).not.toContain('xkeysib-clave-secreta-prueba');
    });

    it('ante un error HTTP de Brevo no reintenta, lanza error y registra tipo, resultado y correlación sin enlace ni datos sensibles', async () => {
      const fetchMock = vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ message: 'Invalid api-key' }), {
          status: 401,
          headers: { 'content-type': 'application/json' },
        }),
      );
      vi.stubGlobal('fetch', fetchMock);

      const transporte = new TransporteBrevo(crearConfig({ CORREO_TRANSPORTE: 'brevo' }));
      const mensaje = crearMensajePrueba();

      await expect(transporte.enviar(mensaje)).rejects.toThrow(/HTTP_401/);
      expect(fetchMock).toHaveBeenCalledTimes(1);

      expect(loggerErrorSpy).toHaveBeenCalledTimes(1);
      const errTexto = String(loggerErrorSpy.mock.calls[0][0]);
      expect(errTexto).toContain('corr-1234');
      expect(errTexto).toContain('verificacion');
      expect(errTexto).toContain('HTTP_401');
      expect(errTexto).not.toContain('secreto-super-privado-123');
      expect(errTexto).not.toContain('http://');
      expect(errTexto).not.toContain('https://puntoclaro.es');
      expect(errTexto).not.toContain('ana.garcia@example.com');
      expect(errTexto).not.toContain('xkeysib-clave-secreta-prueba');
      expect(errTexto).not.toContain('Hola Ana');
    });

    it('ante tiempo agotado (TimeoutError) no reintenta y registra el fallo sin el enlace ni datos sensibles', async () => {
      const timeoutError = new Error('The operation timed out');
      timeoutError.name = 'TimeoutError';
      const fetchMock = vi.fn().mockRejectedValue(timeoutError);
      vi.stubGlobal('fetch', fetchMock);

      const transporte = new TransporteBrevo(crearConfig({ CORREO_TRANSPORTE: 'brevo' }));
      const mensaje = crearMensajePrueba();

      await expect(transporte.enviar(mensaje)).rejects.toThrow(/tiempo_agotado/);
      expect(fetchMock).toHaveBeenCalledTimes(1);

      expect(loggerErrorSpy).toHaveBeenCalledTimes(1);
      const errTexto = String(loggerErrorSpy.mock.calls[0][0]);
      expect(errTexto).toContain('corr-1234');
      expect(errTexto).toContain('verificacion');
      expect(errTexto).toContain('tiempo_agotado');
      expect(errTexto).not.toContain('secreto-super-privado-123');
      expect(errTexto).not.toContain('ana.garcia@example.com');
      expect(errTexto).not.toContain('xkeysib-clave-secreta-prueba');
    });
  });

  describe('TransporteSimulado', () => {
    it('guarda los correos en memoria y permite consultarlos y limpiarlos', async () => {
      const loggerLogSpy = vi.spyOn(Logger.prototype, 'log').mockImplementation(() => {});
      const transporte = new TransporteSimulado(crearConfig({ NODE_ENV: 'test' }));
      const mensaje = crearMensajePrueba();

      await transporte.enviar(mensaje);

      const enviados = transporte.obtenerEnviados();
      expect(enviados).toHaveLength(1);
      expect(enviados[0].paraCorreo).toBe('ana.garcia@example.com');
      expect(enviados[0].url).toBe(mensaje.url);
      expect(transporte.ultimoPara('ANA.GARCIA@example.com')?.url).toBe(mensaje.url);
      expect(loggerLogSpy).not.toHaveBeenCalled();

      transporte.limpiar();
      expect(transporte.obtenerEnviados()).toHaveLength(0);
    });

    it('en desarrollo escribe una línea con el enlace en el registro', async () => {
      const loggerLogSpy = vi.spyOn(Logger.prototype, 'log').mockImplementation(() => {});
      const transporte = new TransporteSimulado(crearConfig({ NODE_ENV: 'development' }));
      const mensaje = crearMensajePrueba();

      await transporte.enviar(mensaje);

      expect(loggerLogSpy).toHaveBeenCalledTimes(1);
      expect(String(loggerLogSpy.mock.calls[0][0])).toContain(mensaje.url);
    });
  });

  describe('Selección de transporte en CorreoModule', () => {
    it('usa TransporteSimulado cuando CORREO_TRANSPORTE es "simulado"', async () => {
      @Module({
        imports: [ConfigModule.forRoot(crearConfig({ CORREO_TRANSPORTE: 'simulado' })), CorreoModule],
      })
      class ModuloPruebaSimulado {}

      const app = await NestFactory.createApplicationContext(ModuloPruebaSimulado, {
        logger: false,
      });

      const servicio = app.get(CorreoService);
      const simulado = app.get(TransporteSimulado);
      const mensaje = crearMensajePrueba();

      await servicio.enviar(mensaje);
      expect(simulado.obtenerEnviados()).toHaveLength(1);
      await app.close();
    });

    it('usa TransporteBrevo cuando CORREO_TRANSPORTE es "brevo"', async () => {
      const fetchMock = vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ messageId: '<msg-mod@brevo>' }), { status: 201 }),
      );
      vi.stubGlobal('fetch', fetchMock);
      vi.spyOn(Logger.prototype, 'log').mockImplementation(() => {});

      @Module({
        imports: [ConfigModule.forRoot(crearConfig({ CORREO_TRANSPORTE: 'brevo' })), CorreoModule],
      })
      class ModuloPruebaBrevo {}

      const app = await NestFactory.createApplicationContext(ModuloPruebaBrevo, {
        logger: false,
      });

      const servicio = app.get(CorreoService);
      const simulado = app.get(TransporteSimulado);
      const mensaje = crearMensajePrueba();

      await servicio.enviar(mensaje);
      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(simulado.obtenerEnviados()).toHaveLength(0);
      await app.close();
    });
  });
});
