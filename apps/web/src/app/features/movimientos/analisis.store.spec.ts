import { vi } from 'vitest';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import type {
  BalancePorPeriodo,
  Movimiento,
  MovimientoEntrada,
  RepartoPorGrupo,
} from '@gastos/shared';

import { API_BASE_URL, AuthService } from '../../core/auth/auth.service';
import { MovimientosStore } from './movimientos.store';
import { AnalisisStore } from './analisis.store';

const BALANCE_MOCK_1: BalancePorPeriodo = {
  codMoneda: 'EUR',
  agrupar: 'mes',
  periodos: [
    {
      periodo: '2026-10',
      inicio: '2026-10-01',
      ingresos: '1200.00',
      gastos: '850.50',
    },
    {
      periodo: '2026-11',
      inicio: '2026-11-01',
      ingresos: '1300.00',
      gastos: '920.00',
    },
  ],
};

const BALANCE_TRIMESTRAL_MOCK: BalancePorPeriodo = {
  codMoneda: 'EUR',
  agrupar: 'trimestre',
  periodos: [
    {
      periodo: '2026-T3',
      inicio: '2026-07-01',
      ingresos: '3600.00',
      gastos: '2500.00',
    },
  ],
};

const REPARTO_MOCK_1: RepartoPorGrupo = {
  codMoneda: 'EUR',
  tipoMovimiento: 'gasto',
  total: '920.00',
  grupos: [
    {
      codCategoria: 1,
      dscCategoria: 'Alimentación',
      propia: false,
      orden: 1,
      importe: '400.00',
      porcentaje: '43.48',
    },
    {
      codCategoria: 2,
      dscCategoria: 'Hogar',
      propia: false,
      orden: 2,
      importe: '300.00',
      porcentaje: '32.61',
    },
  ],
  resto: null,
};

const REPARTO_INGRESOS_MOCK: RepartoPorGrupo = {
  codMoneda: 'EUR',
  tipoMovimiento: 'ingreso',
  total: '1300.00',
  grupos: [
    {
      codCategoria: 10,
      dscCategoria: 'Nómina',
      propia: false,
      orden: 1,
      importe: '1300.00',
      porcentaje: '100.00',
    },
  ],
  resto: null,
};

const RANKING_MOCK: RepartoPorGrupo = {
  codMoneda: 'EUR',
  tipoMovimiento: 'gasto',
  total: '9500.00',
  grupos: [
    {
      codCategoria: 1,
      dscCategoria: 'Alimentación',
      propia: false,
      orden: 1,
      importe: '4000.00',
      porcentaje: '42.11',
    },
    {
      codCategoria: 2,
      dscCategoria: 'Hogar',
      propia: false,
      orden: 2,
      importe: '3000.00',
      porcentaje: '31.58',
    },
    {
      codCategoria: 3,
      dscCategoria: 'Transporte',
      propia: false,
      orden: 3,
      importe: '1500.00',
      porcentaje: '15.79',
    },
    {
      codCategoria: 4,
      dscCategoria: 'Ocio',
      propia: false,
      orden: 4,
      importe: '600.00',
      porcentaje: '6.32',
    },
    {
      codCategoria: 5,
      dscCategoria: 'Salud',
      propia: false,
      orden: 5,
      importe: '400.00',
      porcentaje: '4.21',
    },
  ],
  resto: null,
};

const MOVIMIENTO_PRUEBA: Movimiento = {
  codPublico: '11111111-1111-4111-8111-111111111111',
  tipoMovimiento: 'gasto',
  valueMovimiento: '15.00',
  codMoneda: 'EUR',
  fechaMovimiento: '2026-11-20',
  dscMovimiento: 'Almuerzo',
  codCategoria: 1,
  generadoPorRecurrente: false,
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
  createdAt: '2026-11-20T12:00:00.000Z',
  updatedAt: '2026-11-20T12:00:00.000Z',
};

describe('AnalisisStore (T293, RF-033, RF-189)', () => {
  let store: AnalisisStore;
  let movimientosStore: MovimientosStore;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_BASE_URL, useValue: 'http://localhost:3000/api' },
        AuthService,
        MovimientosStore,
        AnalisisStore,
      ],
    });

    store = TestBed.inject(AnalisisStore);
    movimientosStore = TestBed.inject(MovimientosStore);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    try {
      httpMock.verify();
    } finally {
      TestBed.resetTestingModule();
    }
  });

  describe('Estado inicial y selectores (RF-189, RF-202)', () => {
    it('inicia con temporalidad mensual y tipo gasto', () => {
      expect(store.temporalidad()).toBe('mensual');
      expect(store.tipo()).toBe('gasto');
      expect(store.balance()).toBeNull();
      expect(store.reparto()).toBeNull();
      expect(store.ranking()).toBeNull();
      expect(store.gruposRanking()).toEqual([]);
      expect(store.cargando()).toBe(false);
      expect(store.error()).toBeNull();
    });
  });

  describe('Carga de datos con ventanas de T290 (RF-201, RF-202, RF-192)', () => {
    it('cargarBalance() realiza GET a /analisis/balance con la ventana mensual', async () => {
      const promesa = store.cargarBalance('mensual', undefined, '2026-11-24');
      expect(store.cargandoBalance()).toBe(true);

      const req = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/analisis/balance');
      expect(req.request.method).toBe('GET');
      expect(req.request.params.get('desde')).toBe('2025-12-01');
      expect(req.request.params.get('hasta')).toBe('2026-11-24');
      expect(req.request.params.get('agrupar')).toBe('mes');
      expect(req.request.params.has('acumulado')).toBe(false);

      req.flush(BALANCE_MOCK_1);
      await promesa;

      expect(store.cargandoBalance()).toBe(false);
      expect(store.balance()).toEqual(BALANCE_MOCK_1);
      expect(store.errorBalance()).toBeNull();
    });

    it('cargarReparto() realiza GET a /analisis/grupos con principales=6', async () => {
      const promesa = store.cargarReparto('mensual', 'gasto', undefined, '2026-11-24');
      expect(store.cargandoReparto()).toBe(true);

      const req = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/analisis/grupos');
      expect(req.request.method).toBe('GET');
      expect(req.request.params.get('tipo')).toBe('gasto');
      expect(req.request.params.get('desde')).toBe('2025-12-01');
      expect(req.request.params.get('hasta')).toBe('2026-11-24');
      expect(req.request.params.get('principales')).toBe('6');

      req.flush(REPARTO_MOCK_1);
      await promesa;

      expect(store.cargandoReparto()).toBe(false);
      expect(store.reparto()).toEqual(REPARTO_MOCK_1);
      expect(store.errorReparto()).toBeNull();
    });

    it('cargarTodo() y recargar() solo realizan una petición a /analisis/balance, sin parámetro acumulado (AJ-19)', async () => {
      const promesaInicial = store.cargarTodo('2026-11-24');
      const reqsBalanceInicial = httpMock.match(
        (r) => r.url === 'http://localhost:3000/api/analisis/balance',
      );
      expect(reqsBalanceInicial).toHaveLength(1);
      expect(reqsBalanceInicial[0].request.params.has('acumulado')).toBe(false);
      reqsBalanceInicial[0].flush(BALANCE_MOCK_1);

      const reqsGruposInicial = httpMock.match(
        (r) => r.url === 'http://localhost:3000/api/analisis/grupos',
      );
      expect(reqsGruposInicial).toHaveLength(2);
      reqsGruposInicial.forEach((r) => r.flush(REPARTO_MOCK_1));
      const reqAntiguaInicial = httpMock.expectOne(
        'http://localhost:3000/api/movimientos/fecha-mas-antigua',
      );
      reqAntiguaInicial.flush({ fecha: '2025-01-10' });
      await promesaInicial;

      const promesaRecarga = store.recargar('2026-11-24');
      const reqsBalanceRecarga = httpMock.match(
        (r) => r.url === 'http://localhost:3000/api/analisis/balance',
      );
      expect(reqsBalanceRecarga).toHaveLength(1);
      expect(reqsBalanceRecarga[0].request.params.has('acumulado')).toBe(false);
      reqsBalanceRecarga[0].flush(BALANCE_MOCK_1);

      const reqsGruposRecarga = httpMock.match(
        (r) => r.url === 'http://localhost:3000/api/analisis/grupos',
      );
      expect(reqsGruposRecarga).toHaveLength(2);
      reqsGruposRecarga.forEach((r) => r.flush(REPARTO_MOCK_1));
      const reqAntiguaRecarga = httpMock.expectOne(
        'http://localhost:3000/api/movimientos/fecha-mas-antigua',
      );
      reqAntiguaRecarga.flush({ fecha: '2025-01-10' });
      await promesaRecarga;
    });

    it('cargarRanking() realiza GET a /analisis/grupos con tipo gasto y principales=5 desde el 1 de enero', async () => {
      const promesa = store.cargarRanking('2026-11-24');
      expect(store.cargandoRanking()).toBe(true);

      const req = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/analisis/grupos');
      expect(req.request.method).toBe('GET');
      expect(req.request.params.get('tipo')).toBe('gasto');
      expect(req.request.params.get('desde')).toBe('2026-01-01');
      expect(req.request.params.get('hasta')).toBe('2026-11-24');
      expect(req.request.params.get('principales')).toBe('5');

      req.flush(RANKING_MOCK);
      await promesa;

      expect(store.cargandoRanking()).toBe(false);
      expect(store.ranking()).toEqual(RANKING_MOCK);
      expect(store.gruposRanking().length).toBe(5);
      expect(store.gruposRanking()[0].dscCategoria).toBe('Alimentación');
    });

    it('gestiona errores en las consultas individuales', async () => {
      const p1 = store.cargarBalance('mensual', undefined, '2026-11-24');
      const req1 = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/analisis/balance');
      req1.error(new ProgressEvent('Network error'));
      await p1;

      expect(store.cargandoBalance()).toBe(false);
      expect(store.errorBalance()).toBe('No se ha podido cargar el balance de movimientos.');
      expect(store.error()).toBe('No se ha podido cargar el balance de movimientos.');
    });

    it('rechaza fechas inválidas sin inventar el año 2026 en el ranking (M-22, M-25)', async () => {
      await expect(store.cargarRanking('')).rejects.toThrow();
      await expect(store.cargarRanking('2026-02-30')).rejects.toThrow();
      httpMock.expectNone(() => true);
    });
  });

  describe('Control de concurrencia y descarte de respuestas obsoletas (EM-031)', () => {
    it('descarta la respuesta de una consulta de balance si llega después de otra más reciente', async () => {
      // 1. Iniciar consulta lenta A (mensual)
      const promesaA = store.cargarBalance('mensual', undefined, '2026-11-24');
      const reqA = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/analisis/balance' &&
          r.params.get('agrupar') === 'mes',
      );

      // 2. Iniciar consulta rápida B (trimestral)
      const promesaB = store.cargarBalance('trimestral', undefined, '2026-11-24');
      const reqB = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/analisis/balance' &&
          r.params.get('agrupar') === 'trimestre',
      );

      // B responde primero
      reqB.flush(BALANCE_TRIMESTRAL_MOCK);
      await promesaB;

      expect(store.balance()).toEqual(BALANCE_TRIMESTRAL_MOCK);

      // A responde después (generación vieja) -> debe ser descartada
      reqA.flush(BALANCE_MOCK_1);
      await promesaA;

      expect(store.balance()).toEqual(BALANCE_TRIMESTRAL_MOCK);
    });

    it('descarta la respuesta de una consulta de reparto si llega después de otra más reciente', async () => {
      // 1. Iniciar consulta lenta A (gasto)
      const promesaA = store.cargarReparto('mensual', 'gasto', undefined, '2026-11-24');
      const reqA = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/analisis/grupos' &&
          r.params.get('tipo') === 'gasto',
      );

      // 2. Iniciar consulta rápida B (ingreso)
      const promesaB = store.cargarReparto('mensual', 'ingreso', undefined, '2026-11-24');
      const reqB = httpMock.expectOne(
        (r) =>
          r.url === 'http://localhost:3000/api/analisis/grupos' &&
          r.params.get('tipo') === 'ingreso',
      );

      // B responde primero
      reqB.flush(REPARTO_INGRESOS_MOCK);
      await promesaB;

      expect(store.reparto()).toEqual(REPARTO_INGRESOS_MOCK);

      // A responde después -> se descarta
      reqA.flush(REPARTO_MOCK_1);
      await promesaA;

      expect(store.reparto()).toEqual(REPARTO_INGRESOS_MOCK);
    });
  });

  describe('Recarga ante avisos de MovimientosStore (RF-033)', () => {
    beforeEach(() => {
      vi.spyOn(movimientosStore, 'cargarResumen').mockResolvedValue(undefined);
      vi.spyOn(movimientosStore, 'cargarPrimerBloque').mockResolvedValue(undefined);
    });

    it('se recarga cuando MovimientosStore notifica una modificación', () => {
      const spyRecargar = vi.spyOn(store, 'recargar').mockResolvedValue(undefined);

      movimientosStore.notificarModificacion();

      expect(spyRecargar).toHaveBeenCalledTimes(1);
    });

    it('se recarga al crear un movimiento en MovimientosStore', async () => {
      const spyRecargar = vi.spyOn(store, 'recargar').mockResolvedValue(undefined);

      const entrada: MovimientoEntrada = {
        tipoMovimiento: 'gasto',
        valueMovimiento: '20.00',
        fechaMovimiento: '2026-11-20',
        dscMovimiento: 'Libro',
        codCategoria: 1,
      };

      const promesa = movimientosStore.crearMovimiento(entrada);

      const reqPost = httpMock.expectOne('http://localhost:3000/api/movimientos');
      reqPost.flush(MOVIMIENTO_PRUEBA);

      await promesa;

      expect(spyRecargar).toHaveBeenCalledTimes(1);
    });

    it('se recarga al actualizar un movimiento en MovimientosStore', async () => {
      const spyRecargar = vi.spyOn(store, 'recargar').mockResolvedValue(undefined);

      const promesa = movimientosStore.actualizarMovimiento(MOVIMIENTO_PRUEBA.codPublico, {
        dscMovimiento: 'Nuevo nombre',
      });

      const reqPatch = httpMock.expectOne(`http://localhost:3000/api/movimientos/${MOVIMIENTO_PRUEBA.codPublico}`);
      reqPatch.flush({ ...MOVIMIENTO_PRUEBA, dscMovimiento: 'Nuevo nombre' });

      await promesa;

      expect(spyRecargar).toHaveBeenCalledTimes(1);
    });

    it('se recarga al eliminar un movimiento en MovimientosStore', async () => {
      const spyRecargar = vi.spyOn(store, 'recargar').mockResolvedValue(undefined);

      const promesa = movimientosStore.eliminarMovimiento(MOVIMIENTO_PRUEBA.codPublico);

      const reqDelete = httpMock.expectOne(`http://localhost:3000/api/movimientos/${MOVIMIENTO_PRUEBA.codPublico}`);
      reqDelete.flush(null);

      await promesa;

      expect(spyRecargar).toHaveBeenCalledTimes(1);
    });

    it('se recarga al duplicar un movimiento en MovimientosStore', async () => {
      const spyRecargar = vi.spyOn(store, 'recargar').mockResolvedValue(undefined);

      const promesa = movimientosStore.duplicarMovimiento(MOVIMIENTO_PRUEBA.codPublico, '2026-11-21');

      const reqDup = httpMock.expectOne(`http://localhost:3000/api/movimientos/${MOVIMIENTO_PRUEBA.codPublico}/duplicado`);
      reqDup.flush({ ...MOVIMIENTO_PRUEBA, codPublico: '33333333-3333-4333-8333-333333333333' });

      await promesa;

      expect(spyRecargar).toHaveBeenCalledTimes(1);
    });
  });

  describe('Cambio de selectores (RF-189, RF-202)', () => {
    it('setTemporalidad() actualiza la señal y recarga balance y reparto', async () => {
      const promesa = store.setTemporalidad('diaria', '2026-11-24');
      expect(store.temporalidad()).toBe('diaria');

      const reqBalance = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/analisis/balance');
      expect(reqBalance.request.params.get('agrupar')).toBe('dia');
      reqBalance.flush(BALANCE_MOCK_1);

      const reqReparto = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/analisis/grupos');
      expect(reqReparto.request.params.get('tipo')).toBe('gasto');
      reqReparto.flush(REPARTO_MOCK_1);

      await promesa;
    });

    it('setTipo() actualiza la señal y recarga el reparto', async () => {
      const promesa = store.setTipo('ingreso', '2026-11-24');
      expect(store.tipo()).toBe('ingreso');

      const reqReparto = httpMock.expectOne((r) => r.url === 'http://localhost:3000/api/analisis/grupos');
      expect(reqReparto.request.params.get('tipo')).toBe('ingreso');
      reqReparto.flush(REPARTO_INGRESOS_MOCK);

      await promesa;
    });

    it('setPeriodo() guarda temporalidad y periodo y recarga balance y reparto con ese periodo (T321)', async () => {
      const promesa = store.setPeriodo('mensual', '2026-01', '2026-06', '2026-12-06');
      expect(store.temporalidad()).toBe('mensual');
      expect(store.periodo()).toEqual({ desde: '2026-01', hasta: '2026-06' });

      const reqBalance = httpMock.expectOne(
        (r) => r.url === 'http://localhost:3000/api/analisis/balance',
      );
      expect(reqBalance.request.params.get('desde')).toBe('2026-01-01');
      expect(reqBalance.request.params.get('hasta')).toBe('2026-06-30');
      reqBalance.flush(BALANCE_MOCK_1);

      const reqReparto = httpMock.expectOne(
        (r) => r.url === 'http://localhost:3000/api/analisis/grupos',
      );
      expect(reqReparto.request.params.get('desde')).toBe('2026-01-01');
      expect(reqReparto.request.params.get('hasta')).toBe('2026-06-30');
      reqReparto.flush(REPARTO_MOCK_1);

      await promesa;
    });

    it('aplicarEstadoTablon() aplica tipo, temporalidad y periodo del tablón y los conserva en cargarTodo con tablón (T321)', async () => {
      const pTablon = store.aplicarEstadoTablon(
        {
          tipo: 'ingreso',
          temporalidad: 'trimestral',
          desde: '2025-T3',
          hasta: '2026-T2',
        },
        '2026-12-06',
      );
      expect(store.tipo()).toBe('ingreso');
      expect(store.temporalidad()).toBe('trimestral');
      expect(store.periodo()).toEqual({ desde: '2025-T3', hasta: '2026-T2' });

      httpMock
        .expectOne((r) => r.url === 'http://localhost:3000/api/analisis/balance')
        .flush(BALANCE_TRIMESTRAL_MOCK);
      httpMock
        .expectOne((r) => r.url === 'http://localhost:3000/api/analisis/grupos')
        .flush(REPARTO_INGRESOS_MOCK);
      await pTablon;

      // Al entrar en pantalla principal con tablón abierto, conserva estado
      const pConTablon = store.cargarTodo('2026-12-06', true);
      expect(store.tipo()).toBe('ingreso');
      expect(store.temporalidad()).toBe('trimestral');
      expect(store.periodo()).toEqual({ desde: '2025-T3', hasta: '2026-T2' });
      httpMock
        .expectOne((r) => r.url === 'http://localhost:3000/api/analisis/balance')
        .flush(BALANCE_TRIMESTRAL_MOCK);
      httpMock
        .match((r) => r.url === 'http://localhost:3000/api/analisis/grupos')
        .forEach((r) => r.flush(REPARTO_INGRESOS_MOCK));
      httpMock
        .expectOne('http://localhost:3000/api/movimientos/fecha-mas-antigua')
        .flush({ fecha: '2025-07-01' });
      await pConTablon;

      // Al entrar sin tablón, vuelve a mensual y su periodo por defecto
      const pSinTablon = store.cargarTodo('2026-12-06', false);
      expect(store.tipo()).toBe('gasto');
      expect(store.temporalidad()).toBe('mensual');
      expect(store.periodo()).toEqual({ desde: '2026-01', hasta: '2026-12' });
      httpMock
        .expectOne((r) => r.url === 'http://localhost:3000/api/analisis/balance')
        .flush(BALANCE_MOCK_1);
      httpMock
        .match((r) => r.url === 'http://localhost:3000/api/analisis/grupos')
        .forEach((r) => r.flush(REPARTO_MOCK_1));
      httpMock
        .expectOne('http://localhost:3000/api/movimientos/fecha-mas-antigua')
        .flush({ fecha: '2025-07-01' });
      await pSinTablon;
    });

    it('cargarFechaMasAntigua() actualiza la señal y descarta respuestas viejas (EM-031)', async () => {
      const p1 = store.cargarFechaMasAntigua();
      const r1 = httpMock.expectOne(
        'http://localhost:3000/api/movimientos/fecha-mas-antigua',
      );
      const p2 = store.cargarFechaMasAntigua();
      const r2 = httpMock.expectOne(
        'http://localhost:3000/api/movimientos/fecha-mas-antigua',
      );

      r2.flush({ fecha: '2025-05-01' });
      await p2;
      expect(store.fechaMasAntigua()).toBe('2025-05-01');

      r1.flush({ fecha: '2020-01-01' });
      await p1;
      expect(store.fechaMasAntigua()).toBe('2025-05-01');
    });
  });

  describe('Reinicio de estado (EM-032)', () => {
    it('reiniciar() restablece todas las señales al valor por defecto', () => {
      store.reiniciar();

      expect(store.balance()).toBeNull();
      expect(store.reparto()).toBeNull();
      expect(store.ranking()).toBeNull();
      expect(store.temporalidad()).toBe('mensual');
      expect(store.tipo()).toBe('gasto');
      expect(store.cargando()).toBe(false);
      expect(store.error()).toBeNull();
    });
  });
});
