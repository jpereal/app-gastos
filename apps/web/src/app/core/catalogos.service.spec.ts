import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import type { Categoria, Moneda, Pais } from '@gastos/shared';

import { App } from '../app.component';
import { routes } from '../app.routes';
import { API_BASE_URL, AuthService } from './auth/auth.service';
import { CatalogosService } from './catalogos.service';

const PAISES_PRUEBA: Pais[] = [
  { codPais: 'ESP', dscPais: 'España' },
  { codPais: 'MEX', dscPais: 'México' },
];

const MONEDAS_PRUEBA: Moneda[] = [
  { codMoneda: 'EUR', dscMoneda: 'Euro', simbolo: '€' },
  { codMoneda: 'MXN', dscMoneda: 'Peso mexicano', simbolo: '$' },
];

const CATEGORIAS_PRUEBA: Categoria[] = [
  { codCategoria: 1, codPadre: null, tipoMovimiento: 'gasto', nivel: 1, dscCategoria: 'Alimentación', orden: 1, codIcono: 1 },
  { codCategoria: 101, codPadre: 1, tipoMovimiento: 'gasto', nivel: 2, dscCategoria: 'Supermercado', orden: 1, codIcono: null },
];

describe('CatalogosService (T058)', () => {
  let service: CatalogosService;
  let httpMock: HttpTestingController;
  let baseUrl: string;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    service = TestBed.inject(CatalogosService);
    httpMock = TestBed.inject(HttpTestingController);
    baseUrl = TestBed.inject(API_BASE_URL);
    TestBed.inject(AuthService).limpiarSesion();
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('carga los tres catálogos una sola vez al arrancar y expone sus signals (RF-017, RF-072)', async () => {
    const promesaCarga = service.cargarCatalogos();

    const reqPaises = httpMock.expectOne(`${baseUrl}/paises`);
    const reqMonedas = httpMock.expectOne(`${baseUrl}/monedas`);
    const reqCategorias = httpMock.expectOne(`${baseUrl}/categorias`);

    reqPaises.flush(PAISES_PRUEBA);
    reqMonedas.flush(MONEDAS_PRUEBA);
    reqCategorias.flush(CATEGORIAS_PRUEBA);

    await promesaCarga;

    expect(service.cargados()).toBe(true);
    expect(service.paises()).toEqual(PAISES_PRUEBA);
    expect(service.monedas()).toEqual(MONEDAS_PRUEBA);
    expect(service.categorias()).toEqual(CATEGORIAS_PRUEBA);
  });

  it('no genera peticiones nuevas al volver a invocar cargarCatalogos ni al navegar entre pantallas', async () => {
    const promesa1 = service.cargarCatalogos();
    const promesa2 = service.cargarCatalogos();

    const reqPaises = httpMock.expectOne(`${baseUrl}/paises`);
    const reqMonedas = httpMock.expectOne(`${baseUrl}/monedas`);
    const reqCategorias = httpMock.expectOne(`${baseUrl}/categorias`);

    reqPaises.flush(PAISES_PRUEBA);
    reqMonedas.flush(MONEDAS_PRUEBA);
    reqCategorias.flush(CATEGORIAS_PRUEBA);

    await Promise.all([promesa1, promesa2]);

    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(App);

    await router.navigateByUrl('/registro');
    await fixture.whenStable();
    await service.cargarCatalogos();

    await router.navigateByUrl('/login');
    await fixture.whenStable();
    await service.cargarCatalogos();

    await router.navigateByUrl('/');
    await fixture.whenStable();
    await service.cargarCatalogos();

    httpMock.expectNone(`${baseUrl}/paises`);
    httpMock.expectNone(`${baseUrl}/monedas`);
    httpMock.expectNone(`${baseUrl}/categorias`);
  });

  it('expone el fallo en errorCarga y estado=error cuando la petición falla, y permite reintentar (Hallazgo 2)', async () => {
    const promesaFallo = service.cargarCatalogos();

    const reqPaises1 = httpMock.expectOne(`${baseUrl}/paises`);
    httpMock.expectOne(`${baseUrl}/monedas`);
    httpMock.expectOne(`${baseUrl}/categorias`);

    reqPaises1.error(new ProgressEvent('Network error'));

    await promesaFallo;

    expect(service.cargados()).toBe(false);
    expect(service.estado()).toBe('error');
    expect(service.errorCarga()).toContain('No se han podido cargar los catálogos');

    // Reintento efectivo
    const promesaReintento = service.cargarCatalogos();

    const reqPaises2 = httpMock.expectOne(`${baseUrl}/paises`);
    const reqMonedas2 = httpMock.expectOne(`${baseUrl}/monedas`);
    const reqCategorias2 = httpMock.expectOne(`${baseUrl}/categorias`);

    reqPaises2.flush(PAISES_PRUEBA);
    reqMonedas2.flush(MONEDAS_PRUEBA);
    reqCategorias2.flush(CATEGORIAS_PRUEBA);

    await promesaReintento;

    expect(service.cargados()).toBe(true);
    expect(service.estado()).toBe('cargado');
    expect(service.errorCarga()).toBeNull();
    expect(service.paises()).toEqual(PAISES_PRUEBA);
  });
});
