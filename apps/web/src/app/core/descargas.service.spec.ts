import { HttpParams, provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { API_BASE_URL } from './auth/auth.service';
import { DescargasService } from './descargas.service';

describe('DescargasService (T324)', () => {
  let service: DescargasService;
  let httpMock: HttpTestingController;
  let baseUrl: string;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(DescargasService);
    httpMock = TestBed.inject(HttpTestingController);
    baseUrl = TestBed.inject(API_BASE_URL);
  });

  afterEach(() => {
    httpMock.verify();
    vi.restoreAllMocks();
  });

  it('con 200 descarga el fichero con el nombre de Content-Disposition y libera la URL de objeto', async () => {
    const createObjectURLSpy = vi
      .spyOn(URL, 'createObjectURL')
      .mockReturnValue('blob:http://localhost/export-123');
    const revokeObjectURLSpy = vi
      .spyOn(URL, 'revokeObjectURL')
      .mockImplementation(() => {});

    let enlaceCreado: HTMLAnchorElement | null = null;
    const crearOriginal = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((tagName: string) => {
      const el = crearOriginal(tagName);
      if (tagName.toLowerCase() === 'a') {
        enlaceCreado = el as HTMLAnchorElement;
        vi.spyOn(enlaceCreado, 'click').mockImplementation(() => {});
      }
      return el;
    });

    const params = new HttpParams().set('desde', '2026-01-01');
    const promesa = service.descargar('/movimientos/exportacion', params);

    const req = httpMock.expectOne(
      `${baseUrl}/movimientos/exportacion?desde=2026-01-01`,
    );
    expect(req.request.method).toBe('GET');
    expect(req.request.responseType).toBe('blob');

    const blob = new Blob(['contenido-xlsx'], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    req.flush(blob, {
      status: 200,
      statusText: 'OK',
      headers: {
        'Content-Disposition':
          'attachment; filename="movimientos_2026-01-01_2026-01-31.xlsx"',
      },
    });

    const resultado = await promesa;

    expect(resultado).toEqual({ estado: 'descargado' });
    expect(createObjectURLSpy).toHaveBeenCalledWith(blob);
    expect(enlaceCreado).not.toBeNull();
    expect(enlaceCreado!.download).toBe(
      'movimientos_2026-01-01_2026-01-31.xlsx',
    );
    expect(enlaceCreado!.href).toBe('blob:http://localhost/export-123');
    expect(enlaceCreado!.click).toHaveBeenCalledTimes(1);
    expect(revokeObjectURLSpy).toHaveBeenCalledWith(
      'blob:http://localhost/export-123',
    );
  });

  it('con 204 devuelve sin_datos sin crear ni descargar ninguna URL', async () => {
    const createObjectURLSpy = vi.spyOn(URL, 'createObjectURL');

    const promesa = service.descargar('/movimientos/exportacion');

    const req = httpMock.expectOne(`${baseUrl}/movimientos/exportacion`);
    req.flush(null, { status: 204, statusText: 'No Content' });

    const resultado = await promesa;

    expect(resultado).toEqual({ estado: 'sin_datos' });
    expect(createObjectURLSpy).not.toHaveBeenCalled();
  });

  it('con error devuelve el estado error sin descargar', async () => {
    const createObjectURLSpy = vi.spyOn(URL, 'createObjectURL');

    const promesa = service.descargar('/analisis/desglose/exportacion');

    const req = httpMock.expectOne(`${baseUrl}/analisis/desglose/exportacion`);
    req.flush(new Blob(['error']), {
      status: 500,
      statusText: 'Internal Server Error',
    });

    const resultado = await promesa;

    expect(resultado.estado).toBe('error');
    expect(createObjectURLSpy).not.toHaveBeenCalled();
  });
});
