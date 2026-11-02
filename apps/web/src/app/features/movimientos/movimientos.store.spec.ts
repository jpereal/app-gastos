import { vi } from 'vitest';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import type {
  ListaMovimientos,
  Movimiento,
  MovimientoActualizacion,
  MovimientoEntrada,
  Resumen,
} from '@gastos/shared';

import { API_BASE_URL, AuthService } from '../../core/auth/auth.service';
import {
  aCentimosBigInt,
  centimosACadena,
  MovimientosStore,
  sumarCadenasImporte,
} from './movimientos.store';

const MOVIMIENTO_PRUEBA_1: Movimiento = {
  codPublico: '11111111-1111-4111-8111-111111111111',
  tipoMovimiento: 'gasto',
  valueMovimiento: '12.50',
  codMoneda: 'EUR',
  fechaMovimiento: '2026-10-10',
  dscMovimiento: 'Café y tostada',
  codCategoria: 101,
  categoria: {
    codN1: 1,
    dscN1: 'Alimentación',
    codN2: 101,
    dscN2: 'Cafetería',
    codN3: null,
    dscN3: null,
    codIcono: 1,
    activa: true,
  },
  createdAt: '2026-10-10T08:00:00.000Z',
  updatedAt: '2026-10-10T08:00:00.000Z',
};

const MOVIMIENTO_PRUEBA_2: Movimiento = {
  codPublico: '22222222-2222-4222-8222-222222222222',
  tipoMovimiento: 'gasto',
  valueMovimiento: '45.00',
  codMoneda: 'EUR',
  fechaMovimiento: '2026-10-09',
  dscMovimiento: 'Supermercado semanal',
  codCategoria: 1,
  categoria: {
    codN1: 1,
    dscN1: 'Alimentación',
    codN2: null,
    dscN2: null,
    codN3: null,
    dscN3: null,
    codIcono: 1,
    activa: true,
  },
  createdAt: '2026-10-09T18:00:00.000Z',
  updatedAt: '2026-10-09T18:00:00.000Z',
};

describe('MovimientosStore (T069, T129)', () => {
  let store: MovimientosStore;
  let httpMock: HttpTestingController;
  let authService: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_BASE_URL, useValue: 'http://localhost:3000/api' },
        AuthService,
        MovimientosStore,
      ],
    });

    store = TestBed.inject(MovimientosStore);
    httpMock = TestBed.inject(HttpTestingController);
    authService = TestBed.inject(AuthService);
  });

  afterEach(() => {
    httpMock.verify();
    TestBed.resetTestingModule();
  });

  describe('Aritmética exacta de importes (Principio III)', () => {
    it('convierte cadenas con distintos formatos a céntimos exactos sin Number/parseFloat', () => {
      expect(aCentimosBigInt('12.50')).toBe(1250n);
      expect(aCentimosBigInt('12,50')).toBe(1250n);
      expect(aCentimosBigInt('100')).toBe(10000n);
      expect(aCentimosBigInt('0.05')).toBe(5n);
    });

    it('rechaza explícitamente importes negativos según RN-009 y DESIGN.md §1 (H-12)', () => {
      expect(() => aCentimosBigInt('-25.30')).toThrow();
      expect(() => centimosACadena(-1250n)).toThrow();
    });

    it('suma dos cadenas monetarias sin pérdida de precisión decimal', () => {
      expect(sumarCadenasImporte('0.10', '0.20')).toBe('0.30');
      expect(sumarCadenasImporte('1234567.89', '9876543.21')).toBe('11111111.10');
      expect(sumarCadenasImporte('0.00', '15.50')).toBe('15.50');
    });
  });

  describe('Carga inicial y paginación de lista (RF-050 a RF-053)', () => {
    it('cargarPrimerBloque() realiza una petición GET a /movimientos con límite 20 sin cursor', async () => {
      const respuestaMock: ListaMovimientos = {
        datos: [MOVIMIENTO_PRUEBA_1, MOVIMIENTO_PRUEBA_2],
        siguienteCursor: null,
      };

      const promesa = store.cargarPrimerBloque();
      expect(store.cargando()).toBe(true);

      const req = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/movimientos');
      expect(req.request.method).toBe('GET');
      expect(req.request.params.has('cursor')).toBe(false);
      expect(req.request.params.get('limite')).toBe('20');
      req.flush(respuestaMock);

      await promesa;

      expect(store.cargando()).toBe(false);
      expect(store.movimientos()).toEqual(respuestaMock.datos);
      expect(store.siguienteCursor()).toBeNull();
      expect(store.tieneMas()).toBe(false);
      expect(store.estaVacio()).toBe(false);
    });

    it('cargarSiguienteBloque() concatena los nuevos movimientos y avanza con el cursor (RF-053, D-20)', async () => {
      // 1. Cargar primer bloque
      const p1 = store.cargarPrimerBloque();
      const r1 = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/movimientos');
      r1.flush({
        siguienteCursor: 'cursor-bloque-1',
        datos: [MOVIMIENTO_PRUEBA_1],
      });
      await p1;

      expect(store.tieneMas()).toBe(true);
      expect(store.siguienteCursor()).toBe('cursor-bloque-1');

      // 2. Cargar siguiente bloque
      const p2 = store.cargarSiguienteBloque();
      const r2 = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/movimientos');
      expect(r2.request.params.get('cursor')).toBe('cursor-bloque-1');
      expect(r2.request.params.get('limite')).toBe('20');
      r2.flush({
        siguienteCursor: null,
        datos: [MOVIMIENTO_PRUEBA_2],
      });
      await p2;

      expect(store.movimientos()).toEqual([MOVIMIENTO_PRUEBA_1, MOVIMIENTO_PRUEBA_2]);
      expect(store.siguienteCursor()).toBeNull();
      expect(store.tieneMas()).toBe(false);
    });

    it('cargarSiguienteBloque() no ejecuta ninguna petición si no hay más elementos (tieneMas es false)', async () => {
      const p1 = store.cargarPrimerBloque();
      const r1 = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/movimientos');
      r1.flush({
        siguienteCursor: null,
        datos: [MOVIMIENTO_PRUEBA_1],
      });
      await p1;

      expect(store.tieneMas()).toBe(false);

      await store.cargarSiguienteBloque();
      httpMock.expectNone((r) => r.url === 'http://localhost:3000/api/movimientos');
    });

    it('cargarSiguienteBloque() ante fallo HTTP expone errorSiguienteBloque sin alterar error principal ni descartar movimientos previos (H-03, RF-053)', async () => {
      // 1. Cargar primer bloque
      const p1 = store.cargarPrimerBloque();
      const r1 = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/movimientos');
      r1.flush({
        siguienteCursor: 'cursor-bloque-1',
        datos: [MOVIMIENTO_PRUEBA_1],
      });
      await p1;

      expect(store.movimientos()).toEqual([MOVIMIENTO_PRUEBA_1]);
      expect(store.error()).toBeNull();
      expect(store.errorSiguienteBloque()).toBeNull();

      // 2. Cargar siguiente bloque con fallo
      const p2 = store.cargarSiguienteBloque();
      const r2 = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/movimientos');
      r2.flush({}, { status: 500, statusText: 'Internal Server Error' });
      await p2;

      // Los movimientos previos siguen íntegros
      expect(store.movimientos()).toEqual([MOVIMIENTO_PRUEBA_1]);
      // El error principal sigue null (la lista no se oculta)
      expect(store.error()).toBeNull();
      // El error específico del bloque siguiente está presente
      expect(store.errorSiguienteBloque()).toBe('No se ha podido cargar el siguiente bloque.');
      expect(store.cargando()).toBe(false);

      // 3. reintentarSiguienteBloque reintenta con el mismo cursor y limpia el error
      const p3 = store.reintentarSiguienteBloque();
      const r3 = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/movimientos');
      expect(r3.request.params.get('cursor')).toBe('cursor-bloque-1');
      r3.flush({
        siguienteCursor: null,
        datos: [MOVIMIENTO_PRUEBA_2],
      });
      await p3;

      expect(store.movimientos()).toEqual([MOVIMIENTO_PRUEBA_1, MOVIMIENTO_PRUEBA_2]);
      expect(store.errorSiguienteBloque()).toBeNull();
    });

    it('cargarPrimerBloque() expone error observable ante fallo HTTP sin romper la aplicación (C1)', async () => {
      const promesa = store.cargarPrimerBloque();
      const req = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/movimientos');
      req.flush(
        { codigo: 'ERROR_INTERNO', mensaje: 'Fallo' },
        { status: 500, statusText: 'Internal Server Error' },
      );

      await promesa;

      expect(store.error()).toBe('No se han podido cargar los movimientos.');
      expect(store.cargando()).toBe(false);
      expect(store.estaVacio()).toBe(false);
    });

    it('reintentarPrimerBloque() vuelve a invocar cargarPrimerBloque (C1)', async () => {
      const p1 = store.cargarPrimerBloque();
      const r1 = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/movimientos');
      r1.flush({}, { status: 500, statusText: 'Internal Server Error' });
      await p1;
      expect(store.error()).toBe('No se han podido cargar los movimientos.');

      const p2 = store.reintentarPrimerBloque();
      const r2 = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/movimientos');
      r2.flush({ siguienteCursor: null, datos: [] });
      await p2;

      expect(store.error()).toBeNull();
      expect(store.estaVacio()).toBe(true);
    });

    it('sin movimientos en el mes no se considera estado vacío si existen movimientos anteriores (T144, RF-044)', async () => {
      const p1 = store.cargarPrimerBloque();
      const r1 = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/movimientos');
      r1.flush({
        siguienteCursor: null,
        datos: [
          {
            codPublico: '11111111-1111-4111-8111-111111111111',
            tipoMovimiento: 'gasto',
            dscMovimiento: 'Gasto de mes anterior',
            valueMovimiento: '50.00',
            codMoneda: 'EUR',
            fechaMovimiento: '2025-01-01',
            codCategoria: 10000,
            categoria: {
              codCategoria: 10000,
              dscCategoria: 'Hogar',
              codIcono: 1,
              tipoMovimiento: 'gasto',
              activa: true,
            },
            createdAt: '2025-01-01T10:00:00Z',
            updatedAt: '2025-01-01T10:00:00Z',
          },
        ],
      });
      await p1;

      const pResumen = store.cargarResumen();
      responderResumen({ ingresos: '0.00', gastos: '0.00', balance: '0.00' });
      await pResumen;

      expect(store.estaVacio()).toBe(false);
      expect(store.ingresosMes()).toBe('0.00');
      expect(store.gastosMes()).toBe('0.00');
      expect(store.balanceMes()).toBe('0.00');
      expect(store.movimientos().length).toBe(1);
    });
  });

  function responderResumen(
    mes: { ingresos?: string; gastos?: string; balance?: string } = {},
    anio: { ingresos?: string; gastos?: string; balance?: string } = {},
    codMoneda: string = 'EUR',
  ): void {
    const reqs = httpMock.match((r) =>
      r.url.startsWith('http://localhost:3000/api/movimientos/resumen'),
    );
    let respondidoMes = false;
    for (const req of reqs) {
      const desde = req.request.params.get('desde') ?? '';
      const hasta = req.request.params.get('hasta') ?? '';
      const esMes =
        !respondidoMes &&
        desde.length === 10 &&
        desde.slice(5, 7) === hasta.slice(5, 7) &&
        desde.endsWith('-01');
      if (esMes) {
        respondidoMes = true;
      }
      const datos = esMes ? mes : anio;
      req.flush({
        codMoneda,
        periodos: [
          {
            periodo: 'total',
            ingresos: datos.ingresos ?? '0.00',
            gastos: datos.gastos ?? '0.00',
            balance: datos.balance ?? '0.00',
          },
        ],
      });
    }
  }

  describe('Carga de indicadores (T138, RF-030 a RF-033, RF-036, RN-003, D-24)', () => {
    it('cargarResumen() pide mes y año con agrupar=total y almacena ingresos, gastos y balance (RF-030, RF-036, D-24)', async () => {
      vi.useFakeTimers();
      try {
        vi.setSystemTime(new Date(2026, 9, 15, 12, 0)); // 15 de octubre de 2026

        const promesa = store.cargarResumen();
        const reqMes = httpMock.expectOne((r) =>
          r.url.startsWith('http://localhost:3000/api/movimientos/resumen') &&
          r.params.get('desde') === '2026-10-01' &&
          r.params.get('hasta') === '2026-10-15' &&
          r.params.get('agrupar') === 'total',
        );
        const reqAnio = httpMock.expectOne((r) =>
          r.url.startsWith('http://localhost:3000/api/movimientos/resumen') &&
          r.params.get('desde') === '2026-01-01' &&
          r.params.get('hasta') === '2026-10-15' &&
          r.params.get('agrupar') === 'total',
        );

        reqMes.flush({
          codMoneda: 'EUR',
          periodos: [
            { periodo: 'total', ingresos: '1200.00', gastos: '450.00', balance: '750.00' },
          ],
        });
        reqAnio.flush({
          codMoneda: 'EUR',
          periodos: [
            { periodo: 'total', ingresos: '15000.00', gastos: '9000.00', balance: '6000.00' },
          ],
        });

        await promesa;

        expect(store.resumenMes()).toEqual({
          ingresos: '1200.00',
          gastos: '450.00',
          balance: '750.00',
        });
        expect(store.resumenAnio()).toEqual({
          ingresos: '15000.00',
          gastos: '9000.00',
          balance: '6000.00',
        });
        expect(store.ingresosMes()).toBe('1200.00');
        expect(store.gastosMes()).toBe('450.00');
        expect(store.balanceMes()).toBe('750.00');
        expect(store.ingresosAnio()).toBe('15000.00');
        expect(store.gastosAnio()).toBe('9000.00');
        expect(store.balanceAnio()).toBe('6000.00');
        expect(store.codMoneda()).toBe('EUR');
      } finally {
        vi.useRealTimers();
      }
    });

    it('cargarResumen() fija acumulados en 0.00 si la respuesta viene sin periodos (RF-032)', async () => {
      const mockResumen: Resumen = {
        codMoneda: 'EUR',
        periodos: [],
      };

      const promesa = store.cargarResumen();
      const reqs = httpMock.match((r) =>
        r.url.startsWith('http://localhost:3000/api/movimientos/resumen'),
      );
      expect(reqs).toHaveLength(2);
      reqs[0].flush(mockResumen);
      reqs[1].flush(mockResumen);

      await promesa;

      expect(store.resumenMes()).toEqual({
        ingresos: '0.00',
        gastos: '0.00',
        balance: '0.00',
      });
      expect(store.resumenAnio()).toEqual({
        ingresos: '0.00',
        gastos: '0.00',
        balance: '0.00',
      });
      expect(store.errorResumen()).toBeNull();
    });

    it('cargarResumen() calcula el rango anual y mensual con el reloj local del dispositivo (RN-003, EM-033)', async () => {
      vi.useFakeTimers();
      try {
        vi.setSystemTime(new Date(2026, 2, 31, 23, 30)); // 31 de marzo de 2026

        const promesa = store.cargarResumen();
        const reqMes = httpMock.expectOne((r) =>
          r.url.startsWith('http://localhost:3000/api/movimientos/resumen') &&
          r.params.get('desde') === '2026-03-01' &&
          r.params.get('hasta') === '2026-03-31' &&
          r.params.get('agrupar') === 'total',
        );
        const reqAnio = httpMock.expectOne((r) =>
          r.url.startsWith('http://localhost:3000/api/movimientos/resumen') &&
          r.params.get('desde') === '2026-01-01' &&
          r.params.get('hasta') === '2026-03-31' &&
          r.params.get('agrupar') === 'total',
        );

        reqMes.flush({
          codMoneda: 'EUR',
          periodos: [
            { periodo: 'total', ingresos: '100.00', gastos: '30.00', balance: '70.00' },
          ],
        });
        reqAnio.flush({
          codMoneda: 'EUR',
          periodos: [
            { periodo: 'total', ingresos: '500.00', gastos: '60.00', balance: '440.00' },
          ],
        });
        await promesa;

        expect(store.gastosMes()).toBe('30.00');
        expect(store.gastosAnio()).toBe('60.00');
        expect(store.balanceMes()).toBe('70.00');
        expect(store.balanceAnio()).toBe('440.00');
      } finally {
        vi.useRealTimers();
      }
    });

    it('cargarResumen() expone errorResumen ante un fallo HTTP sin falsear con 0.00 (H-01)', async () => {
      const promesa = store.cargarResumen();
      const reqs = httpMock.match((r) =>
        r.url.startsWith('http://localhost:3000/api/movimientos/resumen'),
      );
      expect(reqs).toHaveLength(2);
      reqs[0].flush(
        { codigo: 'ERROR_INTERNO', mensaje: 'Fallo' },
        { status: 500, statusText: 'Internal Server Error' },
      );
      reqs[1].flush(
        { codigo: 'ERROR_INTERNO', mensaje: 'Fallo' },
        { status: 500, statusText: 'Internal Server Error' },
      );

      await promesa;

      expect(store.errorResumen()).toBe('No se han podido cargar los indicadores.');
      expect(store.cargandoResumen()).toBe(false);
    });

    it('reintentarResumen() permite reintentar la carga y limpia el error previo (H-01)', async () => {
      const p1 = store.cargarResumen();
      const reqs1 = httpMock.match((r) =>
        r.url.startsWith('http://localhost:3000/api/movimientos/resumen'),
      );
      expect(reqs1).toHaveLength(2);
      reqs1[0].flush({}, { status: 500, statusText: 'Error' });
      reqs1[1].flush({}, { status: 500, statusText: 'Error' });
      await p1;
      expect(store.errorResumen()).toBe('No se han podido cargar los indicadores.');

      const p2 = store.reintentarResumen();
      const reqs2 = httpMock.match((r) =>
        r.url.startsWith('http://localhost:3000/api/movimientos/resumen'),
      );
      expect(reqs2).toHaveLength(2);
      reqs2[0].flush({
        codMoneda: 'EUR',
        periodos: [{ periodo: 'total', ingresos: '100.00', gastos: '50.00', balance: '50.00' }],
      });
      reqs2[1].flush({
        codMoneda: 'EUR',
        periodos: [{ periodo: 'total', ingresos: '300.00', gastos: '150.00', balance: '150.00' }],
      });
      await p2;

      expect(store.errorResumen()).toBeNull();
      expect(store.balanceMes()).toBe('50.00');
    });
  });

  describe('Escritura y recalculo de indicadores (RF-033)', () => {
    it('crearMovimiento() ejecuta POST /movimientos y recalcula automáticamente resumen y lista', async () => {
      const entrada: MovimientoEntrada = {
        tipoMovimiento: 'gasto',
        valueMovimiento: '12.50',
        fechaMovimiento: '2026-10-10',
        dscMovimiento: 'Café',
        codCategoria: 101,
      };

      const promesa = store.crearMovimiento(entrada);

      const postReq = httpMock.expectOne('http://localhost:3000/api/movimientos');
      expect(postReq.request.method).toBe('POST');
      expect(postReq.request.body).toEqual(entrada);
      postReq.flush(MOVIMIENTO_PRUEBA_1);
      await Promise.resolve();

      responderResumen({ gastos: '12.50' }, { gastos: '12.50' });
      const listaReq = httpMock.expectOne((r) =>
        r.url.startsWith('http://localhost:3000/api/movimientos') &&
        !r.params.has('cursor'),
      );
      listaReq.flush({
        siguienteCursor: null,
        datos: [MOVIMIENTO_PRUEBA_1],
      });

      const creado = await promesa;
      expect(creado).toEqual(MOVIMIENTO_PRUEBA_1);
      expect(store.movimientos()).toHaveLength(1);
    });

    it('crearMovimiento() descarta filtros y búsqueda activos al recargar la lista (RF-066, H-07)', async () => {
      const p1 = store.establecerFiltros({ busqueda: 'antiguo' });
      const r1 = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/movimientos');
      r1.flush({ siguienteCursor: null, datos: [] });
      await p1;
      expect(store.tieneFiltrosActivos()).toBe(true);

      const entrada: MovimientoEntrada = {
        tipoMovimiento: 'gasto',
        valueMovimiento: '20.00',
        fechaMovimiento: '2026-10-15',
        dscMovimiento: 'Nuevo gasto',
        codCategoria: 1,
      };

      const p2 = store.crearMovimiento(entrada);
      const postReq = httpMock.expectOne('http://localhost:3000/api/movimientos');
      postReq.flush({ ...MOVIMIENTO_PRUEBA_1, valueMovimiento: '20.00' });
      await Promise.resolve();

      responderResumen({ gastos: '20.00' }, { gastos: '20.00' });
      const listaReq = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/movimientos' &&
          !r.params.has('busqueda') &&
          !r.params.has('cursor'),
      );
      listaReq.flush({
        siguienteCursor: null,
        datos: [MOVIMIENTO_PRUEBA_1],
      });

      await p2;

      expect(store.busqueda()).toBe('');
      expect(store.tieneFiltrosActivos()).toBe(false);
    });

    it('actualizarMovimiento() actualiza el movimiento, limpia filtros y recarga indicadores y lista (RF-033, RF-066, RF-091, RF-136)', async () => {
      const p1 = store.establecerFiltros({ busqueda: 'mercado' });
      const r1 = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/movimientos');
      r1.flush({ siguienteCursor: null, datos: [] });
      await p1;
      expect(store.tieneFiltrosActivos()).toBe(true);

      const cambios: MovimientoActualizacion = {
        valueMovimiento: '50.00',
        dscMovimiento: 'Modificado',
      };

      const p2 = store.actualizarMovimiento('11111111-1111-4111-8111-111111111111', cambios);
      const patchReq = httpMock.expectOne('http://localhost:3000/api/movimientos/11111111-1111-4111-8111-111111111111');
      expect(patchReq.request.method).toBe('PATCH');
      patchReq.flush({ ...MOVIMIENTO_PRUEBA_1, valueMovimiento: '50.00', dscMovimiento: 'Modificado' });
      await Promise.resolve();

      responderResumen({ gastos: '50.00' }, { gastos: '50.00' });
      const listaReq = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/movimientos' &&
          !r.params.has('busqueda') &&
          !r.params.has('cursor'),
      );
      listaReq.flush({
        siguienteCursor: null,
        datos: [{ ...MOVIMIENTO_PRUEBA_1, valueMovimiento: '50.00' }],
      });

      const res = await p2;
      expect(res.valueMovimiento).toBe('50.00');
      expect(store.busqueda()).toBe('');
      expect(store.tieneFiltrosActivos()).toBe(false);
      expect(store.gastosMes()).toBe('50.00');
    });

    it('eliminarMovimiento() elimina el movimiento, limpia filtros y recarga indicadores y lista (RF-066, RF-094 a RF-096, RF-136)', async () => {
      const p1 = store.establecerFiltros({ busqueda: 'mercado' });
      const r1 = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/movimientos');
      r1.flush({ siguienteCursor: null, datos: [] });
      await p1;
      expect(store.tieneFiltrosActivos()).toBe(true);

      const p2 = store.eliminarMovimiento('11111111-1111-4111-8111-111111111111');
      const deleteReq = httpMock.expectOne('http://localhost:3000/api/movimientos/11111111-1111-4111-8111-111111111111');
      expect(deleteReq.request.method).toBe('DELETE');
      deleteReq.flush(null);
      await Promise.resolve();

      responderResumen();
      const listaReq = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/movimientos' &&
          !r.params.has('busqueda') &&
          !r.params.has('cursor'),
      );
      listaReq.flush({
        siguienteCursor: null,
        datos: [],
      });

      await p2;
      expect(store.busqueda()).toBe('');
      expect(store.tieneFiltrosActivos()).toBe(false);
      expect(store.gastosMes()).toBe('0.00');
    });
  });

  describe('Filtros (RF-055 a RF-059)', () => {
    it('establecerFiltros() actualiza filtros y recarga el primer bloque', async () => {
      const promesa = store.establecerFiltros({
        busqueda: 'café',
        categoria_n1: 1,
      });

      const req = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/movimientos' &&
          r.params.get('busqueda') === 'café' &&
          r.params.get('categoria_n1') === '1' &&
          !r.params.has('cursor'),
      );
      req.flush({ siguienteCursor: null, datos: [] });

      await promesa;

      expect(store.busqueda()).toBe('café');
      expect(store.categoriaN1()).toBe(1);
      expect(store.tieneFiltrosActivos()).toBe(true);
    });

    it('limpiarFiltros() restablece todos los filtros a sus valores vacíos', async () => {
      const p1 = store.establecerFiltros({ busqueda: 'super', tipo: 'gasto' });
      const r1 = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/movimientos' &&
          r.params.get('tipo') === 'gasto',
      );
      r1.flush({ siguienteCursor: null, datos: [] });
      await p1;
      expect(store.tieneFiltrosActivos()).toBe(true);
      expect(store.tipo()).toBe('gasto');

      const p2 = store.limpiarFiltros();
      const r2 = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/movimientos' &&
          !r.params.has('busqueda') &&
          !r.params.has('tipo') &&
          !r.params.has('cursor'),
      );
      r2.flush({ siguienteCursor: null, datos: [] });
      await p2;

      expect(store.busqueda()).toBe('');
      expect(store.tipo()).toBeNull();
      expect(store.tieneFiltrosActivos()).toBe(false);
    });

    it('establecerTipo() fija el filtro de tipo y reinicia la lista (T138, RF-045, RF-055)', async () => {
      const p1 = store.establecerTipo('gasto');
      const r1 = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/movimientos' &&
          r.params.get('tipo') === 'gasto' &&
          !r.params.has('cursor'),
      );
      r1.flush({ siguienteCursor: null, datos: [] });
      await p1;

      expect(store.tipo()).toBe('gasto');
      expect(store.tieneFiltrosActivos()).toBe(true);

      const p2 = store.establecerTipo('ingreso');
      const r2 = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/movimientos' &&
          r.params.get('tipo') === 'ingreso',
      );
      r2.flush({ siguienteCursor: null, datos: [] });
      await p2;

      expect(store.tipo()).toBe('ingreso');
      expect(store.tieneFiltrosActivos()).toBe(true);

      const p3 = store.establecerTipo(null);
      const r3 = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/movimientos' &&
          !r.params.has('tipo'),
      );
      r3.flush({ siguienteCursor: null, datos: [] });
      await p3;

      expect(store.tipo()).toBeNull();
      expect(store.tieneFiltrosActivos()).toBe(false);
    });
  });

  describe('Cargar más y reinicio de paginación (T090, RF-053, RF-057, RF-058)', () => {
    it('cargarSiguienteBloque() añade 20 conservando los filtros y la búsqueda activos (RF-053, RF-058)', async () => {
      const p1 = store.establecerFiltros({
        busqueda: 'restaurante',
        categoria_n1: 1,
        desde: '2026-01-01',
        hasta: '2026-10-15',
      });

      const r1 = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/movimientos' &&
          !r.params.has('cursor') &&
          r.params.get('limite') === '20' &&
          r.params.get('busqueda') === 'restaurante' &&
          r.params.get('categoria_n1') === '1' &&
          r.params.get('desde') === '2026-01-01' &&
          r.params.get('hasta') === '2026-10-15',
      );

      const bloque1 = Array.from({ length: 20 }, (_, i) => ({
        ...MOVIMIENTO_PRUEBA_1,
        codPublico: `00000000-0000-4000-8000-${String(i + 1).padStart(12, '0')}`,
      }));
      r1.flush({ siguienteCursor: 'cursor-bloque-2', datos: bloque1 });
      await p1;

      expect(store.movimientos()).toHaveLength(20);
      expect(store.siguienteCursor()).toBe('cursor-bloque-2');
      expect(store.tieneMas()).toBe(true);

      const p2 = store.cargarSiguienteBloque();

      const r2 = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/movimientos' &&
          r.params.get('cursor') === 'cursor-bloque-2' &&
          r.params.get('limite') === '20' &&
          r.params.get('busqueda') === 'restaurante' &&
          r.params.get('categoria_n1') === '1' &&
          r.params.get('desde') === '2026-01-01' &&
          r.params.get('hasta') === '2026-10-15',
      );

      const bloque2 = Array.from({ length: 20 }, (_, i) => ({
        ...MOVIMIENTO_PRUEBA_2,
        codPublico: `00000000-0000-4000-8000-${String(i + 21).padStart(12, '0')}`,
      }));
      r2.flush({ siguienteCursor: null, datos: bloque2 });
      await p2;

      expect(store.movimientos()).toHaveLength(40);
      expect(store.siguienteCursor()).toBeNull();
      expect(store.tieneMas()).toBe(false);
    });

    it('cambiar un filtro o la búsqueda reinicia al primer bloque y descarta cursor previo (RF-057)', async () => {
      const p1 = store.cargarPrimerBloque();
      const r1 = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/movimientos');
      r1.flush({
        siguienteCursor: 'cursor-bloque-2',
        datos: Array.from({ length: 20 }, (_, i) => ({
          ...MOVIMIENTO_PRUEBA_1,
          codPublico: `00000000-0000-4000-8000-${String(i + 1).padStart(12, '0')}`,
        })),
      });
      await p1;

      const p2 = store.cargarSiguienteBloque();
      const r2 = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/movimientos');
      r2.flush({
        siguienteCursor: 'cursor-bloque-3',
        datos: Array.from({ length: 20 }, (_, i) => ({
          ...MOVIMIENTO_PRUEBA_2,
          codPublico: `00000000-0000-4000-8000-${String(i + 21).padStart(12, '0')}`,
        })),
      });
      await p2;
      expect(store.movimientos()).toHaveLength(40);
      expect(store.siguienteCursor()).toBe('cursor-bloque-3');

      const p3 = store.establecerFiltros({ busqueda: 'gasolina' });
      const r3 = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/movimientos' &&
          !r.params.has('cursor') &&
          r.params.get('busqueda') === 'gasolina',
      );
      r3.flush({
        siguienteCursor: null,
        datos: [{ ...MOVIMIENTO_PRUEBA_1, codPublico: '00000000-0000-4000-8000-000000000099', dscMovimiento: 'Gasolina' }],
      });
      await p3;

      expect(store.movimientos()).toHaveLength(1);
      expect(store.siguienteCursor()).toBeNull();
      expect(store.tieneMas()).toBe(false);

      const p4 = store.establecerFiltros({ categoria_n1: 3 });
      const r4 = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/movimientos' &&
          !r.params.has('cursor') &&
          r.params.get('categoria_n1') === '3',
      );
      r4.flush({
        siguienteCursor: null,
        datos: [{ ...MOVIMIENTO_PRUEBA_2, codPublico: '00000000-0000-4000-8000-000000000100' }],
      });
      await p4;

      expect(store.movimientos()).toHaveLength(1);
      expect(store.siguienteCursor()).toBeNull();
    });
  });

  describe('Gestión de respuestas obsoletas y concurrencia (EM-031)', () => {
    it('filtros que se adelantan: descarta la respuesta antigua y conserva solo la última consulta', async () => {
      const p1 = store.establecerFiltros({ busqueda: 'a' });
      const p2 = store.establecerFiltros({ busqueda: 'b' });

      const reqA = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/movimientos' &&
          r.params.get('busqueda') === 'a',
      );
      const reqB = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/movimientos' &&
          r.params.get('busqueda') === 'b',
      );

      reqB.flush({
        siguienteCursor: null,
        datos: [{ ...MOVIMIENTO_PRUEBA_2, codPublico: '00000000-0000-4000-8000-000000000200', dscMovimiento: 'b' }],
      });
      await p2;

      reqA.flush({
        siguienteCursor: null,
        datos: [{ ...MOVIMIENTO_PRUEBA_1, codPublico: '00000000-0000-4000-8000-000000000100', dscMovimiento: 'a' }],
      });
      await p1;

      expect(store.movimientos()).toHaveLength(1);
      expect(store.movimientos()[0].codPublico).toBe('00000000-0000-4000-8000-000000000200');
      expect(store.cargando()).toBe(false);
    });

    it('ver más que llega tarde: no anexa el bloque desactualizado si los filtros cambiaron', async () => {
      const pInicial = store.cargarPrimerBloque();
      const reqInicial = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/movimientos' &&
          !r.params.has('cursor'),
      );
      reqInicial.flush({
        siguienteCursor: 'cursor-2',
        datos: Array.from({ length: 20 }, (_, i) => ({
          ...MOVIMIENTO_PRUEBA_1,
          codPublico: `00000000-0000-4000-8000-${String(i + 1).padStart(12, '0')}`,
        })),
      });
      await pInicial;

      const pSiguiente = store.cargarSiguienteBloque();
      const reqSiguiente = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/movimientos' &&
          r.params.get('cursor') === 'cursor-2',
      );

      const pFiltros = store.establecerFiltros({ busqueda: 'nuevo' });
      const reqFiltros = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/movimientos' &&
          r.params.get('busqueda') === 'nuevo',
      );
      reqFiltros.flush({
        siguienteCursor: null,
        datos: [{ ...MOVIMIENTO_PRUEBA_2, codPublico: '00000000-0000-4000-8000-000000000999', dscMovimiento: 'nuevo' }],
      });
      await pFiltros;

      expect(store.movimientos()).toHaveLength(1);
      expect(store.siguienteCursor()).toBeNull();

      reqSiguiente.flush({
        siguienteCursor: 'cursor-3',
        datos: Array.from({ length: 20 }, (_, i) => ({
          ...MOVIMIENTO_PRUEBA_1,
          codPublico: `00000000-0000-4000-8000-${String(i + 21).padStart(12, '0')}`,
        })),
      });
      await pSiguiente;

      expect(store.movimientos()).toHaveLength(1);
      expect(store.movimientos()[0].codPublico).toBe('00000000-0000-4000-8000-000000000999');
      expect(store.siguienteCursor()).toBeNull();
      expect(store.cargando()).toBe(false);
    });

    it('resumen fuera de orden: descarta la respuesta del resumen anterior si llega más tarde', async () => {
      const pResumen1 = store.cargarResumen();
      const pResumen2 = store.cargarResumen();

      const peticiones = httpMock.match((r) =>
        r.url.startsWith('http://localhost:3000/api/movimientos/resumen'),
      );
      expect(peticiones).toHaveLength(4);

      // Respondemos primero a la segunda llamada (generación 2)
      peticiones[2].flush({
        codMoneda: 'USD',
        periodos: [{ periodo: 'total', ingresos: '100.00', gastos: '50.00', balance: '50.00' }],
      });
      peticiones[3].flush({
        codMoneda: 'USD',
        periodos: [{ periodo: 'total', ingresos: '100.00', gastos: '50.00', balance: '50.00' }],
      });
      await pResumen2;

      // Respondemos después a la primera llamada (generación 1, obsoleta)
      peticiones[0].flush({
        codMoneda: 'GBP',
        periodos: [{ periodo: 'total', ingresos: '200.00', gastos: '100.00', balance: '100.00' }],
      });
      peticiones[1].flush({
        codMoneda: 'GBP',
        periodos: [{ periodo: 'total', ingresos: '200.00', gastos: '100.00', balance: '100.00' }],
      });
      await pResumen1;

      expect(store.codMoneda()).toBe('USD');
      expect(store.balanceMes()).toBe('50.00');
      expect(store.gastosMes()).toBe('50.00');
      expect(store.cargandoResumen()).toBe(false);
    });
  });

  describe('Limpieza de estado al cerrar sesión (EM-032)', () => {
    const USUARIO_PRUEBA = {
      email: 'usuario@prueba.com',
      nombre: 'Usuario',
      apellidos: 'Prueba',
      codPais: 'ESP',
      codMoneda: 'EUR',
      fechaRegistro: '2026-10-01T00:00:00.000Z',
    };

    it('datos de la sesión anterior: limpia lista, resumen, búsqueda y filtros al cerrar sesión', async () => {
      authService.establecerUsuario(USUARIO_PRUEBA);
      TestBed.tick();

      const pLista = store.cargarPrimerBloque();
      const reqLista = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/movimientos');
      reqLista.flush({
        siguienteCursor: null,
        datos: [MOVIMIENTO_PRUEBA_1],
      });
      await pLista;

      const pResumen = store.cargarResumen();
      responderResumen({ gastos: '75.00', balance: '75.00' }, { gastos: '75.00' }, 'USD');
      await pResumen;

      const pFiltros = store.establecerFiltros({
        busqueda: 'restaurante',
        categoria_n1: 1,
        categoria_n2: 101,
        desde: '2026-01-01',
        hasta: '2026-10-10',
      });
      const reqFiltros = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/movimientos');
      reqFiltros.flush({
        siguienteCursor: null,
        datos: [MOVIMIENTO_PRUEBA_1],
      });
      await pFiltros;

      expect(store.movimientos()).toHaveLength(1);
      expect(store.codMoneda()).toBe('USD');
      expect(store.acumuladoMes()).toBe('75.00');
      expect(store.busqueda()).toBe('restaurante');
      expect(store.categoriaN1()).toBe(1);
      expect(store.categoriaN2()).toBe(101);

      authService.limpiarSesion();
      TestBed.tick();

      expect(store.movimientos()).toEqual([]);
      expect(store.siguienteCursor()).toBeNull();
      expect(store.cargando()).toBe(false);
      expect(store.error()).toBeNull();

      expect(store.acumuladoAnio()).toBe('0.00');
      expect(store.acumuladoMes()).toBe('0.00');
      expect(store.codMoneda()).toBe('EUR');
      expect(store.cargandoResumen()).toBe(false);
      expect(store.errorResumen()).toBeNull();

      expect(store.busqueda()).toBe('');
      expect(store.categoriaN1()).toBeNull();
      expect(store.categoriaN2()).toBeNull();
      expect(store.categoriaN3()).toBeNull();
      expect(store.desde()).toBeNull();
      expect(store.hasta()).toBeNull();
    });

    it('respuesta tardía de la sesión anterior: una petición en curso antes de cerrar sesión no altera el store', async () => {
      authService.establecerUsuario(USUARIO_PRUEBA);
      TestBed.tick();

      const pLista = store.cargarPrimerBloque();
      const reqLista = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/movimientos');

      authService.limpiarSesion();
      TestBed.tick();

      reqLista.flush({
        siguienteCursor: null,
        datos: [MOVIMIENTO_PRUEBA_1],
      });
      await pLista;

      expect(store.movimientos()).toEqual([]);
      expect(store.siguienteCursor()).toBeNull();
      expect(store.cargando()).toBe(false);
    });

    it('el siguiente usuario empieza limpio: cargarPrimerBloque tras el reinicio envía petición sin búsqueda ni filtros', async () => {
      authService.establecerUsuario(USUARIO_PRUEBA);
      TestBed.tick();

      const pFiltros = store.establecerFiltros({ busqueda: 'viaje', categoria_n1: 2 });
      const reqA = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/movimientos');
      reqA.flush({ siguienteCursor: null, datos: [] });
      await pFiltros;

      authService.limpiarSesion();
      TestBed.tick();

      authService.establecerUsuario({ ...USUARIO_PRUEBA, email: 'usuario2@prueba.com' });
      TestBed.tick();

      const pNuevo = store.cargarPrimerBloque();
      const reqB = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/movimientos');

      expect(reqB.request.params.has('busqueda')).toBe(false);
      expect(reqB.request.params.has('categoria_n1')).toBe(false);
      expect(reqB.request.params.has('categoria_n2')).toBe(false);
      expect(reqB.request.params.has('categoria_n3')).toBe(false);
      expect(reqB.request.params.has('desde')).toBe(false);
      expect(reqB.request.params.has('hasta')).toBe(false);
      expect(reqB.request.params.has('cursor')).toBe(false);
      expect(reqB.request.params.get('limite')).toBe('20');

      reqB.flush({ siguienteCursor: null, datos: [] });
      await pNuevo;
    });

    it('eliminarMovimiento() con sesión cerrada en vuelo: no recarga lista ni indicadores y mantiene el store limpio (R-1)', async () => {
      authService.establecerUsuario(USUARIO_PRUEBA);
      TestBed.tick();

      const pEliminar = store.eliminarMovimiento('11111111-1111-4111-8111-111111111111');
      const reqDelete = httpMock.expectOne('http://localhost:3000/api/movimientos/11111111-1111-4111-8111-111111111111');
      expect(reqDelete.request.method).toBe('DELETE');

      authService.limpiarSesion();
      TestBed.tick();

      reqDelete.flush(null, { status: 204, statusText: 'No Content' });
      await pEliminar;

      httpMock.expectNone('http://localhost:3000/api/movimientos');
      httpMock.expectNone((r) => r.url.startsWith('http://localhost:3000/api/movimientos/resumen'));

      expect(store.movimientos()).toEqual([]);
      expect(store.siguienteCursor()).toBeNull();
      expect(store.error()).toBeNull();
      expect(store.errorResumen()).toBeNull();
      expect(store.cargando()).toBe(false);
    });

    it('crearMovimiento() con sesión cerrada en vuelo: no recarga lista ni indicadores y mantiene el store limpio (R-1)', async () => {
      authService.establecerUsuario(USUARIO_PRUEBA);
      TestBed.tick();

      const entrada: MovimientoEntrada = {
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Gasto prueba',
        valueMovimiento: '12.50',
        fechaMovimiento: '2026-10-28',
        codCategoria: 10,
      };

      const pCrear = store.crearMovimiento(entrada);
      const reqPost = httpMock.expectOne('http://localhost:3000/api/movimientos');
      expect(reqPost.request.method).toBe('POST');

      authService.limpiarSesion();
      TestBed.tick();

      reqPost.flush({ ...MOVIMIENTO_PRUEBA_1, ...entrada });
      await pCrear;

      httpMock.expectNone('http://localhost:3000/api/movimientos');
      httpMock.expectNone((r) => r.url.startsWith('http://localhost:3000/api/movimientos/resumen'));

      expect(store.movimientos()).toEqual([]);
      expect(store.siguienteCursor()).toBeNull();
      expect(store.error()).toBeNull();
      expect(store.errorResumen()).toBeNull();
      expect(store.cargando()).toBe(false);
    });

    it('fin de escritura no apaga cargando() si hay una consulta vigente en vuelo (R-1)', async () => {
      authService.establecerUsuario(USUARIO_PRUEBA);
      TestBed.tick();

      const pEliminar = store.eliminarMovimiento('11111111-1111-4111-8111-111111111111');
      const reqDelete = httpMock.expectOne('http://localhost:3000/api/movimientos/11111111-1111-4111-8111-111111111111');
      reqDelete.flush(null, { status: 204, statusText: 'No Content' });
      await Promise.resolve();

      const reqRecargaLista = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/movimientos');
      responderResumen();

      const pFiltros = store.establecerFiltros({ busqueda: 'taxi' });
      const reqFiltros = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/movimientos' && r.params.get('busqueda') === 'taxi');

      reqRecargaLista.flush({ siguienteCursor: null, datos: [] });
      await pEliminar;

      expect(store.cargando()).toBe(true);

      reqFiltros.flush({ siguienteCursor: null, datos: [MOVIMIENTO_PRUEBA_1] });
      await pFiltros;

      expect(store.cargando()).toBe(false);
      expect(store.movimientos()).toEqual([MOVIMIENTO_PRUEBA_1]);
    });

    it('eliminarMovimiento() con cambio de filtro en vuelo: recalcula indicadores y limpia filtros (R-7)', async () => {
      authService.establecerUsuario(USUARIO_PRUEBA);
      TestBed.tick();

      const pEliminar = store.eliminarMovimiento('11111111-1111-4111-8111-111111111111');
      const reqDelete = httpMock.expectOne('http://localhost:3000/api/movimientos/11111111-1111-4111-8111-111111111111');
      expect(reqDelete.request.method).toBe('DELETE');

      const pFiltros = store.establecerFiltros({ busqueda: 'x' });
      const reqFiltro = httpMock.expectOne(
        (r) => r.url === 'http://localhost:3000/api/movimientos' && r.params.get('busqueda') === 'x',
      );

      reqDelete.flush(null, { status: 204, statusText: 'No Content' });
      await Promise.resolve();

      responderResumen();
      const reqRecargaLista = httpMock.expectOne(
        (r) => r.url === 'http://localhost:3000/api/movimientos' && !r.params.has('busqueda'),
      );

      reqFiltro.flush({ siguienteCursor: null, datos: [] });
      await pFiltros;

      reqRecargaLista.flush({
        siguienteCursor: null,
        datos: [],
      });

      await pEliminar;

      expect(store.busqueda()).toBe('');
      expect(store.tieneFiltrosActivos()).toBe(false);
      expect(store.cargando()).toBe(false);
    });

    it('duplicarMovimiento() registra copia inmediata, vuelve al primer bloque CONSERVANDO filtros y recalcula indicadores (T180, RF-140, RF-142)', async () => {
      authService.establecerUsuario(USUARIO_PRUEBA);
      TestBed.tick();

      // Aplicar filtro previo
      const pFiltros = store.establecerFiltros({ busqueda: 'café', tipo: 'gasto' });
      const reqFiltros = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/movimientos');
      reqFiltros.flush({ siguienteCursor: null, datos: [MOVIMIENTO_PRUEBA_1] });
      await pFiltros;

      expect(store.busqueda()).toBe('café');
      expect(store.tipo()).toBe('gasto');

      const copia: Movimiento = {
        ...MOVIMIENTO_PRUEBA_1,
        codPublico: '33333333-3333-4333-8333-333333333333',
        fechaMovimiento: '2026-11-02',
      };

      const pDuplicar = store.duplicarMovimiento('11111111-1111-4111-8111-111111111111', '2026-11-02');
      const reqPost = httpMock.expectOne('http://localhost:3000/api/movimientos/11111111-1111-4111-8111-111111111111/duplicado');
      expect(reqPost.request.method).toBe('POST');
      expect(reqPost.request.body).toEqual({ fechaMovimiento: '2026-11-02' });

      reqPost.flush(copia, { status: 201, statusText: 'Created' });
      await Promise.resolve();

      // Recalcula resumen (2 peticiones) y recarga primer bloque CONSERVANDO filtros (RF-142)
      responderResumen();
      const reqRecarga = httpMock.expectOne((r) =>
        r.url === 'http://localhost:3000/api/movimientos' &&
        r.params.get('busqueda') === 'café' &&
        r.params.get('tipo') === 'gasto'
      );
      reqRecarga.flush({ siguienteCursor: null, datos: [copia, MOVIMIENTO_PRUEBA_1] });

      const resDuplicado = await pDuplicar;
      expect(resDuplicado.codPublico).toBe('33333333-3333-4333-8333-333333333333');
      expect(store.movimientos()).toEqual([copia, MOVIMIENTO_PRUEBA_1]);
      // Los filtros se conservan íntegros (RF-142)
      expect(store.busqueda()).toBe('café');
      expect(store.tipo()).toBe('gasto');
      expect(store.cargando()).toBe(false);
    });
  });
});
