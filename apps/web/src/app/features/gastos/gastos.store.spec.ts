import { vi } from 'vitest';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import type {
  Gasto,
  GastoActualizacion,
  GastoEntrada,
  ListaGastos,
  Resumen,
} from '@gastos/shared';

import { API_BASE_URL, AuthService } from '../../core/auth/auth.service';
import {
  aCentimosBigInt,
  centimosACadena,
  GastosStore,
  sumarCadenasImporte,
} from './gastos.store';

const GASTO_PRUEBA_1: Gasto = {
  idGasto: 1,
  valueGasto: '12.50',
  codMoneda: 'EUR',
  fechaGasto: '2026-10-10',
  dscGasto: 'Café y tostada',
  codCategoria: 101,
  categoria: {
    codN1: 1,
    dscN1: 'Alimentación',
    codN2: 101,
    dscN2: 'Cafetería',
    codN3: null,
    dscN3: null,
  },
  createdAt: '2026-10-10T08:00:00.000Z',
  updatedAt: '2026-10-10T08:00:00.000Z',
};

const GASTO_PRUEBA_2: Gasto = {
  idGasto: 2,
  valueGasto: '45.00',
  codMoneda: 'EUR',
  fechaGasto: '2026-10-09',
  dscGasto: 'Supermercado semanal',
  codCategoria: 1,
  categoria: {
    codN1: 1,
    dscN1: 'Alimentación',
    codN2: null,
    dscN2: null,
    codN3: null,
    dscN3: null,
  },
  createdAt: '2026-10-09T18:00:00.000Z',
  updatedAt: '2026-10-09T18:00:00.000Z',
};

describe('GastosStore (T069)', () => {
  let store: GastosStore;
  let httpMock: HttpTestingController;
  let authService: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_BASE_URL, useValue: 'http://localhost:3000/api' },
        AuthService,
        GastosStore,
      ],
    });

    store = TestBed.inject(GastosStore);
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

    it('convierte céntimos a cadenas con dos decimales', () => {
      expect(centimosACadena(1250n)).toBe('12.50');
      expect(centimosACadena(5n)).toBe('0.05');
      expect(centimosACadena(0n)).toBe('0.00');
    });

    it('suma cadenas de importe acumulando con exactitud decimal', () => {
      expect(sumarCadenasImporte('0.10', '0.20')).toBe('0.30');
      expect(sumarCadenasImporte('12.50', '45.00')).toBe('57.50');
    });
  });

  describe('Estado inicial', () => {
    it('inicia con listas vacías y contadores a cero', () => {
      expect(store.gastos()).toEqual([]);
      expect(store.total()).toBe(0);
      expect(store.desplazamiento()).toBe(0);
      expect(store.limite()).toBe(20);
      expect(store.acumuladoAnio()).toBe('0.00');
      expect(store.acumuladoMes()).toBe('0.00');
      expect(store.tieneMas()).toBe(false);
      expect(store.tieneFiltrosActivos()).toBe(false);
      expect(store.estaVacio()).toBe(true);
    });
  });

  describe('Carga de lista y paginación (RF-050 a RF-053)', () => {
    it('cargarPrimerBloque() carga los gastos iniciales y actualiza desplazamiento a 0', async () => {
      const respuestaMock: ListaGastos = {
        total: 25,
        desplazamiento: 0,
        limite: 20,
        datos: [GASTO_PRUEBA_1],
      };

      const promesa = store.cargarPrimerBloque();

      const req = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/gastos' &&
          r.params.get('desplazamiento') === '0' &&
          r.params.get('limite') === '20',
      );
      expect(req.request.method).toBe('GET');
      req.flush(respuestaMock);

      await promesa;

      expect(store.gastos()).toEqual([GASTO_PRUEBA_1]);
      expect(store.total()).toBe(25);
      expect(store.desplazamiento()).toBe(0);
      expect(store.tieneMas()).toBe(true);
      expect(store.estaVacio()).toBe(false);
    });

    it('cargarSiguienteBloque() concatena elementos y avanza el desplazamiento', async () => {
      const respuestaPrimerBloque: ListaGastos = {
        total: 2,
        desplazamiento: 0,
        limite: 1,
        datos: [GASTO_PRUEBA_1],
      };

      const p1 = store.cargarPrimerBloque();
      const r1 = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/gastos');
      r1.flush(respuestaPrimerBloque);
      await p1;

      const respuestaSegundoBloque: ListaGastos = {
        total: 2,
        desplazamiento: 20,
        limite: 20,
        datos: [GASTO_PRUEBA_2],
      };

      const p2 = store.cargarSiguienteBloque();
      const r2 = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/gastos' &&
          r.params.get('desplazamiento') === '20',
      );
      expect(r2.request.method).toBe('GET');
      r2.flush(respuestaSegundoBloque);
      await p2;

      expect(store.gastos()).toEqual([GASTO_PRUEBA_1, GASTO_PRUEBA_2]);
      expect(store.desplazamiento()).toBe(20);
      expect(store.tieneMas()).toBe(false);
    });

    it('cargarPrimerBloque() expone error y no marca estaVacio si falla la petición HTTP (C1)', async () => {
      const promesa = store.cargarPrimerBloque();

      const req = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/gastos');
      req.flush({}, { status: 500, statusText: 'Internal Server Error' });

      await promesa;

      expect(store.error()).toBe('No se han podido cargar los gastos.');
      expect(store.cargando()).toBe(false);
      expect(store.estaVacio()).toBe(false);
    });

    it('reintentarPrimerBloque() vuelve a invocar cargarPrimerBloque (C1)', async () => {
      const p1 = store.cargarPrimerBloque();
      const r1 = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/gastos');
      r1.flush({}, { status: 500, statusText: 'Internal Server Error' });
      await p1;
      expect(store.error()).toBe('No se han podido cargar los gastos.');

      const p2 = store.reintentarPrimerBloque();
      const r2 = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/gastos');
      r2.flush({ total: 0, desplazamiento: 0, limite: 20, datos: [] });
      await p2;

      expect(store.error()).toBeNull();
      expect(store.estaVacio()).toBe(true);
    });
  });

  describe('Carga de indicadores (RF-030 a RF-033)', () => {
    it('cargarResumen() suma exactamente los periodos y selecciona el mes en curso', async () => {
      const hoy = new Date();
      const anio = hoy.getFullYear();
      const mes = String(hoy.getMonth() + 1).padStart(2, '0');
      const mesActualKey = `${anio}-${mes}`;

      const mockResumen: Resumen = {
        codMoneda: 'EUR',
        periodos: [
          { periodo: `${hoy.getFullYear()}-01`, total: '150.25' },
          { periodo: mesActualKey, total: '85.50' },
        ],
      };

      const promesa = store.cargarResumen();
      const req = httpMock.expectOne((r) =>
        r.url.startsWith('http://localhost:3000/api/gastos/resumen'),
      );
      expect(req.request.params.get('agrupar')).toBe('mes');
      req.flush(mockResumen);

      await promesa;

      // 150.25 + 85.50 = 235.75
      expect(store.acumuladoAnio()).toBe('235.75');
      expect(store.acumuladoMes()).toBe('85.50');
      expect(store.codMoneda()).toBe('EUR');
    });

    it('cargarResumen() fija acumulados en 0.00 si la respuesta viene sin periodos (RF-032)', async () => {
      const mockResumen: Resumen = {
        codMoneda: 'EUR',
        periodos: [],
      };

      const promesa = store.cargarResumen();
      const req = httpMock.expectOne((r) =>
        r.url.startsWith('http://localhost:3000/api/gastos/resumen'),
      );
      req.flush(mockResumen);

      await promesa;

      expect(store.acumuladoAnio()).toBe('0.00');
      expect(store.acumuladoMes()).toBe('0.00');
      expect(store.errorResumen()).toBeNull();
    });

    it('cargarResumen() calcula el rango anual y mensual con el reloj local del dispositivo (EM-033)', async () => {
      vi.useFakeTimers();
      try {
        vi.setSystemTime(new Date(2026, 2, 31, 23, 30));

        const promesa = store.cargarResumen();
        const req = httpMock.expectOne((r) =>
          r.url.startsWith('http://localhost:3000/api/gastos/resumen'),
        );
        expect(req.request.params.get('desde')).toBe('2026-01-01');
        expect(req.request.params.get('hasta')).toBe('2026-03-31');
        expect(req.request.params.get('agrupar')).toBe('mes');

        req.flush({
          codMoneda: 'EUR',
          periodos: [
            { periodo: '2026-01', total: '10.00' },
            { periodo: '2026-02', total: '20.00' },
            { periodo: '2026-03', total: '30.00' },
          ],
        });
        await promesa;

        expect(store.acumuladoMes()).toBe('30.00');
        expect(store.acumuladoAnio()).toBe('60.00');
      } finally {
        vi.useRealTimers();
      }
    });

    it('cargarResumen() expone errorResumen ante un fallo HTTP sin falsear con 0.00 (H-01)', async () => {
      // Valor previo para verificar que no se sobreescribe con un 0.00 ficticio
      const promesa = store.cargarResumen();
      const req = httpMock.expectOne((r) =>
        r.url.startsWith('http://localhost:3000/api/gastos/resumen'),
      );
      req.flush(
        { codigo: 'ERROR_INTERNO', mensaje: 'Fallo' },
        { status: 500, statusText: 'Internal Server Error' },
      );

      await promesa;

      expect(store.errorResumen()).toBe('No se han podido cargar los indicadores.');
      expect(store.cargandoResumen()).toBe(false);
    });

    it('reintentarResumen() permite reintentar la carga y limpia el error previo (H-01)', async () => {
      // 1. Simular fallo previo
      const p1 = store.cargarResumen();
      const r1 = httpMock.expectOne((r) =>
        r.url.startsWith('http://localhost:3000/api/gastos/resumen'),
      );
      r1.flush({}, { status: 500, statusText: 'Error' });
      await p1;
      expect(store.errorResumen()).toBe('No se han podido cargar los indicadores.');

      // 2. Reintentar con éxito
      const p2 = store.reintentarResumen();
      const r2 = httpMock.expectOne((r) =>
        r.url.startsWith('http://localhost:3000/api/gastos/resumen'),
      );
      r2.flush({
        codMoneda: 'EUR',
        periodos: [{ periodo: '2026-10', total: '50.00' }],
      });
      await p2;

      expect(store.errorResumen()).toBeNull();
      expect(store.acumuladoMes()).toBe('50.00');
    });
  });

  describe('Escritura y recalculo de indicadores (RF-033)', () => {
    it('crearGasto() ejecuta POST /gastos y recalcula automáticamente resumen y lista', async () => {
      const entrada: GastoEntrada = {
        valueGasto: '12.50',
        fechaGasto: '2026-10-10',
        dscGasto: 'Café',
        codCategoria: 101,
      };

      const promesa = store.crearGasto(entrada);

      // Petición POST
      const postReq = httpMock.expectOne('http://localhost:3000/api/gastos');
      expect(postReq.request.method).toBe('POST');
      expect(postReq.request.body).toEqual(entrada);
      postReq.flush(GASTO_PRUEBA_1);
      await Promise.resolve();

      // Tras la escritura, se ejecutan en paralelo la recarga de resumen y el primer bloque
      const resumenReq = httpMock.expectOne((r) =>
        r.url.startsWith('http://localhost:3000/api/gastos/resumen'),
      );
      const listaReq = httpMock.expectOne((r) =>
        r.url.startsWith('http://localhost:3000/api/gastos') &&
        r.params.get('desplazamiento') === '0',
      );

      resumenReq.flush({
        codMoneda: 'EUR',
        periodos: [{ periodo: '2026-10', total: '12.50' }],
      });
      listaReq.flush({
        total: 1,
        desplazamiento: 0,
        limite: 20,
        datos: [GASTO_PRUEBA_1],
      });

      const creado = await promesa;
      expect(creado).toEqual(GASTO_PRUEBA_1);
      expect(store.gastos()).toHaveLength(1);
    });

    it('crearGasto() descarta filtros y búsqueda activos al recargar la lista (RF-066, H-07)', async () => {
      // 1. Establecer filtros previamente
      const p1 = store.establecerFiltros({ busqueda: 'antiguo' });
      const r1 = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/gastos');
      r1.flush({ total: 0, desplazamiento: 0, limite: 20, datos: [] });
      await p1;
      expect(store.tieneFiltrosActivos()).toBe(true);

      // 2. Crear gasto
      const entrada: GastoEntrada = {
        valueGasto: '20.00',
        fechaGasto: '2026-10-15',
        dscGasto: 'Nuevo gasto',
        codCategoria: 1,
      };

      const p2 = store.crearGasto(entrada);
      const postReq = httpMock.expectOne('http://localhost:3000/api/gastos');
      postReq.flush({ ...GASTO_PRUEBA_1, valueGasto: '20.00' });
      await Promise.resolve();

      const resumenReq = httpMock.expectOne((r) =>
        r.url.startsWith('http://localhost:3000/api/gastos/resumen'),
      );
      // La petición de lista que se lanza NO debe llevar filtros (RF-066)
      const listaReq = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/gastos' &&
          !r.params.has('busqueda') &&
          r.params.get('desplazamiento') === '0',
      );

      resumenReq.flush({
        codMoneda: 'EUR',
        periodos: [{ periodo: '2026-10', total: '20.00' }],
      });
      listaReq.flush({
        total: 1,
        desplazamiento: 0,
        limite: 20,
        datos: [GASTO_PRUEBA_1],
      });

      await p2;

      // Se verifica que los filtros quedaron limpios
      expect(store.busqueda()).toBe('');
      expect(store.tieneFiltrosActivos()).toBe(false);
    });

    it('actualizarGasto() actualiza el gasto, limpia filtros y recarga indicadores y lista (RF-033, RF-066, RF-091)', async () => {
      // 1. Establecer filtros previos
      const p1 = store.establecerFiltros({ busqueda: 'mercado' });
      const r1 = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/gastos');
      r1.flush({ total: 0, desplazamiento: 0, limite: 20, datos: [] });
      await p1;
      expect(store.tieneFiltrosActivos()).toBe(true);

      // 2. Actualizar gasto
      const cambios: GastoActualizacion = {
        valueGasto: '50.00',
        dscGasto: 'Modificado',
      };

      const p2 = store.actualizarGasto(1, cambios);
      const patchReq = httpMock.expectOne('http://localhost:3000/api/gastos/1');
      expect(patchReq.request.method).toBe('PATCH');
      patchReq.flush({ ...GASTO_PRUEBA_1, valueGasto: '50.00', dscGasto: 'Modificado' });
      await Promise.resolve();

      const resumenReq = httpMock.expectOne((r) =>
        r.url.startsWith('http://localhost:3000/api/gastos/resumen'),
      );
      const listaReq = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/gastos' &&
          !r.params.has('busqueda') &&
          r.params.get('desplazamiento') === '0',
      );

      resumenReq.flush({
        codMoneda: 'EUR',
        periodos: [{ periodo: '2026-10', total: '50.00' }],
      });
      listaReq.flush({
        total: 1,
        desplazamiento: 0,
        limite: 20,
        datos: [{ ...GASTO_PRUEBA_1, valueGasto: '50.00' }],
      });

      const res = await p2;
      expect(res.valueGasto).toBe('50.00');
      expect(store.busqueda()).toBe('');
      expect(store.tieneFiltrosActivos()).toBe(false);
      expect(store.acumuladoMes()).toBe('50.00');
    });

    it('eliminarGasto() elimina el gasto, limpia filtros y recarga indicadores y lista (RF-066, RF-094 a RF-096)', async () => {
      // 1. Establecer filtros previos
      const p1 = store.establecerFiltros({ busqueda: 'mercado' });
      const r1 = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/gastos');
      r1.flush({ total: 0, desplazamiento: 0, limite: 20, datos: [] });
      await p1;
      expect(store.tieneFiltrosActivos()).toBe(true);

      // 2. Eliminar gasto
      const p2 = store.eliminarGasto(1);
      const deleteReq = httpMock.expectOne('http://localhost:3000/api/gastos/1');
      expect(deleteReq.request.method).toBe('DELETE');
      deleteReq.flush(null);
      await Promise.resolve();

      const resumenReq = httpMock.expectOne((r) =>
        r.url.startsWith('http://localhost:3000/api/gastos/resumen'),
      );
      const listaReq = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/gastos' &&
          !r.params.has('busqueda') &&
          r.params.get('desplazamiento') === '0',
      );

      resumenReq.flush({
        codMoneda: 'EUR',
        periodos: [],
      });
      listaReq.flush({
        total: 0,
        desplazamiento: 0,
        limite: 20,
        datos: [],
      });

      await p2;
      expect(store.busqueda()).toBe('');
      expect(store.tieneFiltrosActivos()).toBe(false);
      expect(store.acumuladoMes()).toBe('0.00');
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
          r.url === 'http://localhost:3000/api/gastos' &&
          r.params.get('busqueda') === 'café' &&
          r.params.get('categoria_n1') === '1' &&
          r.params.get('desplazamiento') === '0',
      );
      req.flush({ total: 0, desplazamiento: 0, limite: 20, datos: [] });

      await promesa;

      expect(store.busqueda()).toBe('café');
      expect(store.categoriaN1()).toBe(1);
      expect(store.tieneFiltrosActivos()).toBe(true);
    });

    it('limpiarFiltros() restablece todos los filtros a sus valores vacíos', async () => {
      const p1 = store.establecerFiltros({ busqueda: 'super' });
      const r1 = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/gastos');
      r1.flush({ total: 0, desplazamiento: 0, limite: 20, datos: [] });
      await p1;
      expect(store.tieneFiltrosActivos()).toBe(true);

      const p2 = store.limpiarFiltros();
      const r2 = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/gastos' &&
          !r.params.has('busqueda') &&
          r.params.get('desplazamiento') === '0',
      );
      r2.flush({ total: 0, desplazamiento: 0, limite: 20, datos: [] });
      await p2;

      expect(store.busqueda()).toBe('');
      expect(store.tieneFiltrosActivos()).toBe(false);
    });
  });

  describe('Cargar más y reinicio de paginación (T090, RF-053, RF-057, RF-058)', () => {
    it('cargarSiguienteBloque() añade 20 conservando los filtros y la búsqueda activos (RF-053, RF-058)', async () => {
      // 1. Establecer filtros y cargar primer bloque de 20
      const p1 = store.establecerFiltros({
        busqueda: 'restaurante',
        categoria_n1: 1,
        desde: '2026-01-01',
        hasta: '2026-10-15',
      });

      const r1 = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/gastos' &&
          r.params.get('desplazamiento') === '0' &&
          r.params.get('limite') === '20' &&
          r.params.get('busqueda') === 'restaurante' &&
          r.params.get('categoria_n1') === '1' &&
          r.params.get('desde') === '2026-01-01' &&
          r.params.get('hasta') === '2026-10-15',
      );

      const bloque1 = Array.from({ length: 20 }, (_, i) => ({
        ...GASTO_PRUEBA_1,
        idGasto: i + 1,
      }));
      r1.flush({ total: 45, desplazamiento: 0, limite: 20, datos: bloque1 });
      await p1;

      expect(store.gastos()).toHaveLength(20);
      expect(store.desplazamiento()).toBe(0);
      expect(store.tieneMas()).toBe(true);

      // 2. Cargar siguiente bloque ("Ver más")
      const p2 = store.cargarSiguienteBloque();

      const r2 = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/gastos' &&
          r.params.get('desplazamiento') === '20' &&
          r.params.get('limite') === '20' &&
          r.params.get('busqueda') === 'restaurante' &&
          r.params.get('categoria_n1') === '1' &&
          r.params.get('desde') === '2026-01-01' &&
          r.params.get('hasta') === '2026-10-15',
      );

      const bloque2 = Array.from({ length: 20 }, (_, i) => ({
        ...GASTO_PRUEBA_2,
        idGasto: i + 21,
      }));
      r2.flush({ total: 45, desplazamiento: 20, limite: 20, datos: bloque2 });
      await p2;

      // Se han añadido 20 conservando los 20 anteriores (total 40)
      expect(store.gastos()).toHaveLength(40);
      expect(store.desplazamiento()).toBe(20);
      expect(store.tieneMas()).toBe(true);
    });

    it('cambiar un filtro o la búsqueda reinicia al primer bloque con desplazamiento 0 (RF-057)', async () => {
      // 1. Simular lista con 40 elementos y desplazamiento 20
      const p1 = store.cargarPrimerBloque();
      const r1 = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/gastos');
      r1.flush({
        total: 45,
        desplazamiento: 0,
        limite: 20,
        datos: Array.from({ length: 20 }, (_, i) => ({ ...GASTO_PRUEBA_1, idGasto: i + 1 })),
      });
      await p1;

      const p2 = store.cargarSiguienteBloque();
      const r2 = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/gastos');
      r2.flush({
        total: 45,
        desplazamiento: 20,
        limite: 20,
        datos: Array.from({ length: 20 }, (_, i) => ({ ...GASTO_PRUEBA_2, idGasto: i + 21 })),
      });
      await p2;
      expect(store.gastos()).toHaveLength(40);
      expect(store.desplazamiento()).toBe(20);

      // 2. Modificar la búsqueda: debe reiniciar a desplazamiento 0 y reemplazar los elementos
      const p3 = store.establecerFiltros({ busqueda: 'gasolina' });
      const r3 = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/gastos' &&
          r.params.get('desplazamiento') === '0' &&
          r.params.get('busqueda') === 'gasolina',
      );
      r3.flush({
        total: 1,
        desplazamiento: 0,
        limite: 20,
        datos: [{ ...GASTO_PRUEBA_1, idGasto: 99, dscGasto: 'Gasolina' }],
      });
      await p3;

      expect(store.gastos()).toHaveLength(1);
      expect(store.desplazamiento()).toBe(0);
      expect(store.tieneMas()).toBe(false);

      // 3. Modificar un filtro de categoría: también reinicia a desplazamiento 0
      const p4 = store.establecerFiltros({ categoria_n1: 3 });
      const r4 = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/gastos' &&
          r.params.get('desplazamiento') === '0' &&
          r.params.get('categoria_n1') === '3',
      );
      r4.flush({
        total: 1,
        desplazamiento: 0,
        limite: 20,
        datos: [{ ...GASTO_PRUEBA_2, idGasto: 100 }],
      });
      await p4;

      expect(store.gastos()).toHaveLength(1);
      expect(store.desplazamiento()).toBe(0);
    });
  });
  describe('Gestión de respuestas obsoletas y concurrencia (EM-031)', () => {
    it('filtros que se adelantan: descarta la respuesta antigua y conserva solo la última consulta', async () => {
      const p1 = store.establecerFiltros({ busqueda: 'a' });
      const p2 = store.establecerFiltros({ busqueda: 'b' });

      const reqA = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/gastos' &&
          r.params.get('busqueda') === 'a',
      );
      const reqB = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/gastos' &&
          r.params.get('busqueda') === 'b',
      );

      // Responder primero b y después a
      reqB.flush({
        total: 1,
        desplazamiento: 0,
        limite: 20,
        datos: [{ ...GASTO_PRUEBA_2, idGasto: 200, dscGasto: 'b' }],
      });
      await p2;

      reqA.flush({
        total: 1,
        desplazamiento: 0,
        limite: 20,
        datos: [{ ...GASTO_PRUEBA_1, idGasto: 100, dscGasto: 'a' }],
      });
      await p1;

      expect(store.gastos()).toHaveLength(1);
      expect(store.gastos()[0].idGasto).toBe(200);
      expect(store.cargando()).toBe(false);
    });

    it('ver más que llega tarde: no anexa el bloque desactualizado si los filtros cambiaron', async () => {
      // 1. Cargar primer bloque con más datos disponibles
      const pInicial = store.cargarPrimerBloque();
      const reqInicial = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/gastos' &&
          r.params.get('desplazamiento') === '0',
      );
      reqInicial.flush({
        total: 40,
        desplazamiento: 0,
        limite: 20,
        datos: Array.from({ length: 20 }, (_, i) => ({ ...GASTO_PRUEBA_1, idGasto: i + 1 })),
      });
      await pInicial;

      // 2. Pedir siguiente bloque sin responder
      const pSiguiente = store.cargarSiguienteBloque();
      const reqSiguiente = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/gastos' &&
          r.params.get('desplazamiento') === '20',
      );

      // 3. Cambiar filtros y responder su primer bloque
      const pFiltros = store.establecerFiltros({ busqueda: 'nuevo' });
      const reqFiltros = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/gastos' &&
          r.params.get('busqueda') === 'nuevo',
      );
      reqFiltros.flush({
        total: 1,
        desplazamiento: 0,
        limite: 20,
        datos: [{ ...GASTO_PRUEBA_2, idGasto: 999, dscGasto: 'nuevo' }],
      });
      await pFiltros;

      expect(store.gastos()).toHaveLength(1);
      expect(store.desplazamiento()).toBe(0);

      // 4. Responder después la petición de siguiente bloque de la consulta anterior
      reqSiguiente.flush({
        total: 40,
        desplazamiento: 20,
        limite: 20,
        datos: Array.from({ length: 20 }, (_, i) => ({ ...GASTO_PRUEBA_1, idGasto: i + 21 })),
      });
      await pSiguiente;

      expect(store.gastos()).toHaveLength(1);
      expect(store.gastos()[0].idGasto).toBe(999);
      expect(store.desplazamiento()).toBe(0);
      expect(store.cargando()).toBe(false);
    });

    it('resumen fuera de orden: descarta la respuesta del resumen anterior si llega más tarde', async () => {
      const pResumen1 = store.cargarResumen();
      const pResumen2 = store.cargarResumen();

      const peticiones = httpMock.match((r) => r.url === 'http://localhost:3000/api/gastos/resumen');
      expect(peticiones).toHaveLength(2);

      const hoy = new Date();
      const mesActualKey = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}`;

      // Se responde antes la segunda llamada
      peticiones[1].flush({
        codMoneda: 'USD',
        periodos: [{ periodo: mesActualKey, total: '50.00' }],
      });
      await pResumen2;

      // Luego se responde la primera llamada (obsoleta)
      peticiones[0].flush({
        codMoneda: 'GBP',
        periodos: [{ periodo: mesActualKey, total: '100.00' }],
      });
      await pResumen1;

      expect(store.codMoneda()).toBe('USD');
      expect(store.acumuladoMes()).toBe('50.00');
      expect(store.acumuladoAnio()).toBe('50.00');
      expect(store.cargandoResumen()).toBe(false);
    });
  });

  describe('Limpieza de estado al cerrar sesión (EM-032)', () => {
    const USUARIO_PRUEBA = {
      email: 'usuario@prueba.com',
      nombre: 'Usuario',
      apellidos: 'Prueba',
      codSexo: null,
      codPais: 'ESP',
      codMoneda: 'EUR',
      fechaRegistro: '2026-10-01T00:00:00.000Z',
    };

    it('datos de la sesión anterior: limpia lista, resumen, búsqueda y filtros al cerrar sesión', async () => {
      authService.establecerUsuario(USUARIO_PRUEBA);
      TestBed.tick();

      const pLista = store.cargarPrimerBloque();
      const reqLista = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/gastos');
      reqLista.flush({
        total: 10,
        desplazamiento: 0,
        limite: 20,
        datos: [GASTO_PRUEBA_1],
      });
      await pLista;

      const pResumen = store.cargarResumen();
      const reqResumen = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/gastos/resumen');
      const hoy = new Date();
      const mesKey = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}`;
      reqResumen.flush({
        codMoneda: 'USD',
        periodos: [{ periodo: mesKey, total: '75.00' }],
      });
      await pResumen;

      const pFiltros = store.establecerFiltros({
        busqueda: 'restaurante',
        categoria_n1: 1,
        categoria_n2: 101,
        desde: '2026-01-01',
        hasta: '2026-10-10',
      });
      const reqFiltros = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/gastos');
      reqFiltros.flush({
        total: 1,
        desplazamiento: 0,
        limite: 20,
        datos: [GASTO_PRUEBA_1],
      });
      await pFiltros;

      expect(store.gastos()).toHaveLength(1);
      expect(store.total()).toBe(1);
      expect(store.codMoneda()).toBe('USD');
      expect(store.acumuladoMes()).toBe('75.00');
      expect(store.busqueda()).toBe('restaurante');
      expect(store.categoriaN1()).toBe(1);
      expect(store.categoriaN2()).toBe(101);

      authService.limpiarSesion();
      TestBed.tick();

      expect(store.gastos()).toEqual([]);
      expect(store.total()).toBe(0);
      expect(store.desplazamiento()).toBe(0);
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
      const reqLista = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/gastos');

      authService.limpiarSesion();
      TestBed.tick();

      reqLista.flush({
        total: 10,
        desplazamiento: 0,
        limite: 20,
        datos: [GASTO_PRUEBA_1],
      });
      await pLista;

      expect(store.gastos()).toEqual([]);
      expect(store.total()).toBe(0);
      expect(store.cargando()).toBe(false);
    });

    it('el siguiente usuario empieza limpio: cargarPrimerBloque tras el reinicio envía petición sin búsqueda ni filtros', async () => {
      authService.establecerUsuario(USUARIO_PRUEBA);
      TestBed.tick();

      const pFiltros = store.establecerFiltros({ busqueda: 'viaje', categoria_n1: 2 });
      const reqA = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/gastos');
      reqA.flush({ total: 0, desplazamiento: 0, limite: 20, datos: [] });
      await pFiltros;

      authService.limpiarSesion();
      TestBed.tick();

      authService.establecerUsuario({ ...USUARIO_PRUEBA, email: 'usuario2@prueba.com' });
      TestBed.tick();

      const pNuevo = store.cargarPrimerBloque();
      const reqB = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/gastos');

      expect(reqB.request.params.has('busqueda')).toBe(false);
      expect(reqB.request.params.has('categoria_n1')).toBe(false);
      expect(reqB.request.params.has('categoria_n2')).toBe(false);
      expect(reqB.request.params.has('categoria_n3')).toBe(false);
      expect(reqB.request.params.has('desde')).toBe(false);
      expect(reqB.request.params.has('hasta')).toBe(false);
      expect(reqB.request.params.get('desplazamiento')).toBe('0');
      expect(reqB.request.params.get('limite')).toBe('20');

      reqB.flush({ total: 0, desplazamiento: 0, limite: 20, datos: [] });
      await pNuevo;
    });
    it('eliminarGasto() con sesión cerrada en vuelo: no recarga lista ni indicadores y mantiene el store limpio (R-1)', async () => {
      authService.establecerUsuario(USUARIO_PRUEBA);
      TestBed.tick();

      const pEliminar = store.eliminarGasto(1);
      const reqDelete = httpMock.expectOne('http://localhost:3000/api/gastos/1');
      expect(reqDelete.request.method).toBe('DELETE');

      authService.limpiarSesion();
      TestBed.tick();

      reqDelete.flush(null, { status: 204, statusText: 'No Content' });
      await pEliminar;

      httpMock.expectNone('http://localhost:3000/api/gastos');
      httpMock.expectNone((r) => r.url.startsWith('http://localhost:3000/api/gastos/resumen'));

      expect(store.gastos()).toEqual([]);
      expect(store.total()).toBe(0);
      expect(store.error()).toBeNull();
      expect(store.errorResumen()).toBeNull();
      expect(store.cargando()).toBe(false);
    });

    it('crearGasto() con sesión cerrada en vuelo: no recarga lista ni indicadores y mantiene el store limpio (R-1)', async () => {
      authService.establecerUsuario(USUARIO_PRUEBA);
      TestBed.tick();

      const entrada = {
        dscGasto: 'Gasto prueba',
        valueGasto: '12.50',
        fechaGasto: '2026-10-28',
        codCategoria: 10,
      };

      const pCrear = store.crearGasto(entrada);
      const reqPost = httpMock.expectOne('http://localhost:3000/api/gastos');
      expect(reqPost.request.method).toBe('POST');

      authService.limpiarSesion();
      TestBed.tick();

      reqPost.flush({ ...GASTO_PRUEBA_1, ...entrada });
      await pCrear;

      httpMock.expectNone('http://localhost:3000/api/gastos');
      httpMock.expectNone((r) => r.url.startsWith('http://localhost:3000/api/gastos/resumen'));

      expect(store.gastos()).toEqual([]);
      expect(store.total()).toBe(0);
      expect(store.error()).toBeNull();
      expect(store.errorResumen()).toBeNull();
      expect(store.cargando()).toBe(false);
    });

    it('fin de escritura no apaga cargando() si hay una consulta vigente en vuelo (R-1)', async () => {
      authService.establecerUsuario(USUARIO_PRUEBA);
      TestBed.tick();

      const pEliminar = store.eliminarGasto(1);
      const reqDelete = httpMock.expectOne('http://localhost:3000/api/gastos/1');
      reqDelete.flush(null, { status: 204, statusText: 'No Content' });
      await Promise.resolve();

      const reqRecargaLista = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/gastos');
      const reqRecargaResumen = httpMock.expectOne((r) => r.url.startsWith('http://localhost:3000/api/gastos/resumen'));

      const pFiltros = store.establecerFiltros({ busqueda: 'taxi' });
      const reqFiltros = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/gastos' && r.params.get('busqueda') === 'taxi');

      reqRecargaLista.flush({ total: 0, desplazamiento: 0, limite: 20, datos: [] });
      reqRecargaResumen.flush({ codMoneda: 'EUR', periodos: [] });
      await pEliminar;

      expect(store.cargando()).toBe(true);

      reqFiltros.flush({ total: 1, desplazamiento: 0, limite: 20, datos: [GASTO_PRUEBA_1] });
      await pFiltros;

      expect(store.cargando()).toBe(false);
      expect(store.gastos()).toEqual([GASTO_PRUEBA_1]);
    });
    it('eliminarGasto() con cambio de filtro en vuelo: recalcula indicadores y limpia filtros (R-7)', async () => {
      authService.establecerUsuario(USUARIO_PRUEBA);
      TestBed.tick();

      const pEliminar = store.eliminarGasto(1);
      const reqDelete = httpMock.expectOne('http://localhost:3000/api/gastos/1');
      expect(reqDelete.request.method).toBe('DELETE');

      // Mientras el DELETE está en vuelo, se lanza una consulta de filtros
      const pFiltros = store.establecerFiltros({ busqueda: 'x' });
      const reqFiltro = httpMock.expectOne(
        (r) => r.url === 'http://localhost:3000/api/gastos' && r.params.get('busqueda') === 'x',
      );

      // Responde el DELETE con 204
      reqDelete.flush(null, { status: 204, statusText: 'No Content' });
      await Promise.resolve();

      // Se debe enviar la recarga de resumen y la de lista SIN busqueda (RF-033, RF-066, R-7)
      const reqRecargaResumen = httpMock.expectOne((r) =>
        r.url.startsWith('http://localhost:3000/api/gastos/resumen'),
      );
      const reqRecargaLista = httpMock.expectOne(
        (r) => r.url === 'http://localhost:3000/api/gastos' && !r.params.has('busqueda'),
      );

      // Respondemos la petición de filtros que quedó obsoleta
      reqFiltro.flush({ total: 0, desplazamiento: 0, limite: 20, datos: [] });
      await pFiltros;

      // Respondemos las peticiones vigentes de la recarga
      reqRecargaResumen.flush({
        codMoneda: 'EUR',
        periodos: [{ periodo: '2026-10', total: '0.00' }],
      });
      reqRecargaLista.flush({
        total: 0,
        desplazamiento: 0,
        limite: 20,
        datos: [],
      });

      await pEliminar;

      expect(store.busqueda()).toBe('');
      expect(store.tieneFiltrosActivos()).toBe(false);
      expect(store.cargando()).toBe(false);
    });
  });
});

