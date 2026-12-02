import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import type { Recurrente, UsuarioPerfil } from '@gastos/shared';

import { AuthService } from '../../core/auth/auth.service';
import { RecurrentesStore } from './recurrentes.store';

const PERFIL_PRUEBA: UsuarioPerfil = {
  email: 'ana@ejemplo.es',
  nombre: 'Ana',
  apellidos: 'García',
  codPais: 'ESP',
  codMoneda: 'EUR',
  fechaRegistro: '2026-03-01',
};

const RECURRENTE_GASTO: Recurrente = {
  codPublico: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  tipoMovimiento: 'gasto',
  dscRecurrente: 'Alquiler',
  valueRecurrente: '850.00',
  codCategoria: 101,
  categoria: {
    codN1: 1,
    dscN1: 'Hogar',
    codN2: 101,
    dscN2: 'Alquiler',
    codN3: null,
    dscN3: null,
    codIcono: 1,
    activa: true,
  },
  periodicidad: 'mensual',
  fechaInicio: '2026-01-01',
  fechaFin: null,
  enPausa: false,
  motivoPausa: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

const RECURRENTE_INGRESO: Recurrente = {
  codPublico: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
  tipoMovimiento: 'ingreso',
  dscRecurrente: 'Nómina',
  valueRecurrente: '2100.00',
  codCategoria: 201,
  categoria: {
    codN1: 21,
    dscN1: 'Trabajo',
    codN2: 201,
    dscN2: 'Nómina',
    codN3: null,
    dscN3: null,
    codIcono: 21,
    activa: true,
  },
  periodicidad: 'mensual',
  fechaInicio: '2026-01-01',
  fechaFin: null,
  enPausa: false,
  motivoPausa: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

describe('RecurrentesStore (T298)', () => {
  let store: RecurrentesStore;
  let httpMock: HttpTestingController;
  let authService: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    store = TestBed.inject(RecurrentesStore);
    httpMock = TestBed.inject(HttpTestingController);
    authService = TestBed.inject(AuthService);
    authService.establecerUsuario(PERFIL_PRUEBA);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('carga los recurrentes y separa gastos e ingresos en señales derivadas', async () => {
    const promesa = store.cargar();
    expect(store.cargando()).toBe(true);

    const req = httpMock.expectOne((r) => r.url.endsWith('/recurrentes'));
    expect(req.request.method).toBe('GET');
    req.flush([RECURRENTE_GASTO, RECURRENTE_INGRESO]);

    const resultado = await promesa;
    expect(resultado).toHaveLength(2);
    expect(store.cargando()).toBe(false);
    expect(store.cargado()).toBe(true);
    expect(store.recurrentesGastos()).toEqual([RECURRENTE_GASTO]);
    expect(store.recurrentesIngresos()).toEqual([RECURRENTE_INGRESO]);
  });

  it('busca por codPublico cargando primero si no estaba cargado', async () => {
    const promesa = store.buscarPorCodPublico(RECURRENTE_GASTO.codPublico);

    const req = httpMock.expectOne((r) => r.url.endsWith('/recurrentes'));
    req.flush([RECURRENTE_GASTO]);

    const encontrado = await promesa;
    expect(encontrado).toEqual(RECURRENTE_GASTO);

    const noEncontrado = await store.buscarPorCodPublico('no-existe');
    expect(noEncontrado).toBeUndefined();
  });

  it('elimina un recurrente y lo quita de la lista local', async () => {
    const promesaCarga = store.cargar();
    httpMock
      .expectOne((r) => r.url.endsWith('/recurrentes'))
      .flush([RECURRENTE_GASTO, RECURRENTE_INGRESO]);
    await promesaCarga;

    const promesaEliminar = store.eliminar(RECURRENTE_GASTO.codPublico);
    const reqDel = httpMock.expectOne((r) =>
      r.url.endsWith(`/recurrentes/${RECURRENTE_GASTO.codPublico}`),
    );
    expect(reqDel.request.method).toBe('DELETE');
    reqDel.flush(null);
    await promesaEliminar;

    expect(store.recurrentes()).toEqual([RECURRENTE_INGRESO]);
  });

  it('vacía el almacén al cerrar sesión (Principio I)', async () => {
    const promesaCarga = store.cargar();
    httpMock
      .expectOne((r) => r.url.endsWith('/recurrentes'))
      .flush([RECURRENTE_GASTO]);
    await promesaCarga;
    expect(store.recurrentes()).toHaveLength(1);

    authService.limpiarSesion();
    TestBed.flushEffects();

    expect(store.recurrentes()).toEqual([]);
    expect(store.cargado()).toBe(false);
  });

  it('si falla la recarga tras crear, no propaga el error y actualiza la lista local (M-29)', async () => {
    const promesa = store.crear({
      tipoMovimiento: 'gasto',
      dscRecurrente: 'Alquiler',
      valueRecurrente: '850.00',
      codCategoria: 101,
      periodicidad: 'mensual',
      fechaInicio: '2026-01-01',
      fechaFin: null,
    });

    const reqPost = httpMock.expectOne((r) => r.method === 'POST' && r.url.endsWith('/recurrentes'));
    reqPost.flush(RECURRENTE_GASTO);

    await Promise.resolve();
    const reqGet = httpMock.expectOne((r) => r.method === 'GET' && r.url.endsWith('/recurrentes'));
    reqGet.error(new ProgressEvent('Network error'));

    const creado = await promesa;
    expect(creado).toEqual(RECURRENTE_GASTO);
    expect(store.error()).toBeNull();
    expect(store.recurrentes()).toEqual([RECURRENTE_GASTO]);
  });

  it('si falla la recarga tras actualizar, no propaga el error y actualiza la lista local (M-29)', async () => {
    const promesaCarga = store.cargar();
    httpMock
      .expectOne((r) => r.method === 'GET' && r.url.endsWith('/recurrentes'))
      .flush([RECURRENTE_GASTO]);
    await promesaCarga;

    const actualizadoMock: Recurrente = { ...RECURRENTE_GASTO, dscRecurrente: 'Alquiler piso' };
    const promesa = store.actualizar(RECURRENTE_GASTO.codPublico, {
      dscRecurrente: 'Alquiler piso',
    });

    const reqPatch = httpMock.expectOne(
      (r) =>
        r.method === 'PATCH' &&
        r.url.endsWith(`/recurrentes/${RECURRENTE_GASTO.codPublico}`),
    );
    reqPatch.flush(actualizadoMock);

    await Promise.resolve();
    const reqGet = httpMock.expectOne((r) => r.method === 'GET' && r.url.endsWith('/recurrentes'));
    reqGet.error(new ProgressEvent('Network error'));

    const actualizado = await promesa;
    expect(actualizado).toEqual(actualizadoMock);
    expect(store.error()).toBeNull();
    expect(store.recurrentes()).toEqual([actualizadoMock]);
  });
});
