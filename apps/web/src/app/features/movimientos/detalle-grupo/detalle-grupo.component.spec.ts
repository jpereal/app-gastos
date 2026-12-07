import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import type { DesglosePorCategoria } from '@gastos/shared';
import { BehaviorSubject } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { API_BASE_URL } from '../../../core/auth/auth.service';
import { DescargasService } from '../../../core/descargas.service';
import { NotificacionService } from '../../../core/ui/notificacion.service';
import { obtenerPeriodoPorDefecto } from '../../../shared/ventanas-analisis';
import { VentanaPieService } from '../../../shared/ventana/ventana-pie.service';
import { AnalisisStore } from '../analisis.store';
import { DetalleGrupoComponent } from './detalle-grupo.component';

const DESGLOSE_EJEMPLO: DesglosePorCategoria = {
  codMoneda: 'EUR',
  tipoMovimiento: 'gasto',
  total: '350.00',
  grupos: [
    {
      codCategoria: 1,
      dscCategoria: 'Alimentación',
      nivel: 1,
      propia: false,
      importe: '250.00',
      porcentaje: '71.43',
      directo: { importe: '50.00', porcentaje: '14.29' },
      hijos: [
        {
          codCategoria: 11,
          dscCategoria: 'Supermercado',
          nivel: 2,
          propia: false,
          importe: '200.00',
          porcentaje: '57.14',
          directo: { importe: '80.00', porcentaje: '22.86' },
          hijos: [
            {
              codCategoria: 111,
              dscCategoria: 'Frutería',
              nivel: 3,
              propia: false,
              importe: '120.00',
              porcentaje: '34.29',
              directo: null,
              hijos: [],
            },
          ],
        },
      ],
    },
    {
      codCategoria: 2,
      dscCategoria: 'Transporte',
      nivel: 1,
      propia: false,
      importe: '100.00',
      porcentaje: '28.57',
      directo: null,
      hijos: [],
    },
  ],
};

describe('DetalleGrupoComponent (T325)', () => {
  let fixture: ComponentFixture<DetalleGrupoComponent>;
  let component: DetalleGrupoComponent;
  let httpMock: HttpTestingController;
  let baseUrl: string;
  let queryParams$: BehaviorSubject<Record<string, string>>;
  let analisisStore: AnalisisStore;

  beforeEach(async () => {
    queryParams$ = new BehaviorSubject<Record<string, string>>({
      tipo: 'gasto',
      temporalidad: 'mensual',
      desde: '2026-01',
      hasta: '2026-06',
    });

    await TestBed.configureTestingModule({
      imports: [DetalleGrupoComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { queryParams: queryParams$.asObservable() },
        },
      ],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    baseUrl = TestBed.inject(API_BASE_URL);
    analisisStore = TestBed.inject(AnalisisStore);
    fixture = TestBed.createComponent(DetalleGrupoComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    httpMock.verify();
  });

  function responderCargaInicial(fechaAntigua = '2024-01-01'): void {
    const reqFecha = httpMock.expectOne(
      `${baseUrl}/movimientos/fecha-mas-antigua`,
    );
    reqFecha.flush({ fecha: fechaAntigua });
  }

  it('abre con todo plegado y despliega grupos, categorías, subcategorías y «Sin categoría» / «Sin subcategoría»', async () => {
    fixture.detectChanges();
    await Promise.resolve();
    responderCargaInicial();
    await Promise.resolve();
    await Promise.resolve();

    const reqBalance = httpMock.expectOne((r) =>
      r.url.endsWith('/analisis/balance'),
    );
    const reqGrupos = httpMock.expectOne((r) =>
      r.url.endsWith('/analisis/grupos'),
    );
    const reqDesglose = httpMock.expectOne((r) =>
      r.url.endsWith('/analisis/desglose'),
    );
    expect(reqDesglose.request.params.get('tipo')).toBe('gasto');
    expect(reqDesglose.request.params.get('desde')).toBe('2026-01-01');
    expect(reqDesglose.request.params.get('hasta')).toBe('2026-06-30');

    reqBalance.flush({ codMoneda: 'EUR', agrupar: 'mes', periodos: [] });
    reqGrupos.flush({
      codMoneda: 'EUR',
      tipoMovimiento: 'gasto',
      total: '350.00',
      grupos: [],
      resto: null,
    });
    reqDesglose.flush(DESGLOSE_EJEMPLO);

    await fixture.whenStable();
    fixture.detectChanges();

    // Cabecera y total
    const cabecera = fixture.nativeElement.querySelector(
      '[data-testid="cabecera-detalle-grupo"]',
    ) as HTMLElement;
    expect(cabecera.textContent).toContain('Gastos');
    expect(cabecera.textContent).toContain('ene – jun 2026');

    const total = fixture.nativeElement.querySelector(
      '[data-testid="total-detalle-grupo"]',
    ) as HTMLElement;
    expect(total.textContent).toContain('350,00');

    // Abre con todo plegado: Alimentación (botón con aria-expanded=false) y Transporte (sin hijos, no es botón)
    const btnAlim = fixture.nativeElement.querySelector(
      '[data-testid="fila-desglose-1"]',
    ) as HTMLButtonElement;
    expect(btnAlim.tagName).toBe('BUTTON');
    expect(btnAlim.getAttribute('aria-expanded')).toBe('false');

    const filaTransp = fixture.nativeElement.querySelector(
      '[data-testid="fila-desglose-2"]',
    ) as HTMLElement;
    expect(filaTransp.tagName).toBe('DIV');

    expect(
      fixture.nativeElement.querySelector('[data-testid="fila-desglose-11"]'),
    ).toBeNull();

    // Desplegar Alimentación
    btnAlim.click();
    fixture.detectChanges();

    expect(btnAlim.getAttribute('aria-expanded')).toBe('true');
    const btnSuper = fixture.nativeElement.querySelector(
      '[data-testid="fila-desglose-11"]',
    ) as HTMLButtonElement;
    expect(btnSuper).not.toBeNull();
    expect(btnSuper.getAttribute('aria-expanded')).toBe('false');

    const sinCategoria = fixture.nativeElement.querySelector(
      '[data-testid="fila-directo-1"]',
    ) as HTMLElement;
    expect(sinCategoria.textContent).toContain('Sin categoría');
    expect(sinCategoria.textContent).toContain('50,00');

    // Desplegar Supermercado
    btnSuper.click();
    fixture.detectChanges();

    const filaFruteria = fixture.nativeElement.querySelector(
      '[data-testid="fila-desglose-111"]',
    ) as HTMLElement;
    expect(filaFruteria.textContent).toContain('Frutería');
    expect(filaFruteria.textContent).toContain('120,00');

    const sinSub = fixture.nativeElement.querySelector(
      '[data-testid="fila-directo-11"]',
    ) as HTMLElement;
    expect(sinSub.textContent).toContain('Sin subcategoría');
    expect(sinSub.textContent).toContain('80,00');

    // El almacén de análisis ha quedado en «Análisis por grupo» con el mismo tipo y periodo
    expect(analisisStore.graficoActivo()).toBe('grupos');
    expect(analisisStore.tipo()).toBe('gasto');
    expect(analisisStore.temporalidad()).toBe('mensual');
    expect(analisisStore.periodo()).toEqual({
      desde: '2026-01',
      hasta: '2026-06',
    });
  });

  it('con parámetros no válidos usa gastos y el periodo mensual por defecto sin aviso', async () => {
    queryParams$.next({
      tipo: 'invalido',
      temporalidad: 'anual',
      desde: '1999-01',
      hasta: '2099-12',
    });

    fixture.detectChanges();
    await Promise.resolve();
    responderCargaInicial();
    await Promise.resolve();
    await Promise.resolve();

    const esperado = obtenerPeriodoPorDefecto('mensual');
    httpMock
      .expectOne((r) => r.url.endsWith('/analisis/balance'))
      .flush({ codMoneda: 'EUR', agrupar: 'mes', periodos: [] });
    httpMock
      .expectOne((r) => r.url.endsWith('/analisis/grupos'))
      .flush({
        codMoneda: 'EUR',
        tipoMovimiento: 'gasto',
        total: '0.00',
        grupos: [],
        resto: null,
      });
    const reqDesglose = httpMock.expectOne((r) =>
      r.url.endsWith('/analisis/desglose'),
    );
    expect(reqDesglose.request.params.get('tipo')).toBe('gasto');
    reqDesglose.flush({
      codMoneda: 'EUR',
      tipoMovimiento: 'gasto',
      total: '0.00',
      grupos: [],
    });

    await fixture.whenStable();
    fixture.detectChanges();

    expect(component.estadoTablon()).toEqual({
      tipo: 'gasto',
      temporalidad: 'mensual',
      desde: esperado.desde,
      hasta: esperado.hasta,
    });
    expect(
      fixture.nativeElement.querySelector('[data-testid="error-detalle-grupo"]'),
    ).toBeNull();
  });

  it('muestra error y permite reintentar cuando falla /analisis/desglose', async () => {
    fixture.detectChanges();
    await Promise.resolve();
    responderCargaInicial();
    await Promise.resolve();
    await Promise.resolve();

    httpMock
      .expectOne((r) => r.url.endsWith('/analisis/balance'))
      .flush({ codMoneda: 'EUR', agrupar: 'mes', periodos: [] });
    httpMock
      .expectOne((r) => r.url.endsWith('/analisis/grupos'))
      .flush({
        codMoneda: 'EUR',
        tipoMovimiento: 'gasto',
        total: '0.00',
        grupos: [],
        resto: null,
      });
    httpMock
      .expectOne((r) => r.url.endsWith('/analisis/desglose'))
      .flush({}, { status: 500, statusText: 'Error' });

    await fixture.whenStable();
    fixture.detectChanges();

    const errorEl = fixture.nativeElement.querySelector(
      '[data-testid="error-detalle-grupo"]',
    ) as HTMLElement;
    expect(errorEl).not.toBeNull();
    expect(errorEl.textContent).toContain('No se ha podido cargar el detalle.');

    const btnReintentar = errorEl.querySelector('button') as HTMLButtonElement;
    btnReintentar.click();
    fixture.detectChanges();

    httpMock
      .expectOne((r) => r.url.endsWith('/analisis/desglose'))
      .flush(DESGLOSE_EJEMPLO);

    await fixture.whenStable();
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector(
        '[data-testid="lista-desglose-grupos"]',
      ),
    ).not.toBeNull();
  });

  describe('Exportar desde el tablón (T326, RF-229, RF-232)', () => {
    async function prepararTablonCargado(): Promise<void> {
      fixture.detectChanges();
      await Promise.resolve();
      responderCargaInicial();
      await Promise.resolve();
      await Promise.resolve();

      httpMock
        .expectOne((r) => r.url.endsWith('/analisis/balance'))
        .flush({ codMoneda: 'EUR', agrupar: 'mes', periodos: [] });
      httpMock
        .expectOne((r) => r.url.endsWith('/analisis/grupos'))
        .flush({
          codMoneda: 'EUR',
          tipoMovimiento: 'gasto',
          total: '350.00',
          grupos: [],
          resto: null,
        });
      httpMock
        .expectOne((r) => r.url.endsWith('/analisis/desglose'))
        .flush(DESGLOSE_EJEMPLO);

      await fixture.whenStable();
      fixture.detectChanges();
    }

    it('registra la plantilla de pie y descarga con el tipo y periodo del tablón manteniendo exportando mientras dura', async () => {
      await prepararTablonCargado();

      const pieService = TestBed.inject(VentanaPieService);
      expect(pieService.plantillaPie()).not.toBeNull();

      const descargasService = TestBed.inject(DescargasService);
      let resolverDescarga!: (v: { estado: 'descargado' }) => void;
      const descargarSpy = vi
        .spyOn(descargasService, 'descargar')
        .mockImplementation(
          () =>
            new Promise((resolve) => {
              resolverDescarga = resolve;
            }),
        );

      const promesaExportar = component.exportar();
      expect(component.exportando()).toBe(true);

      // No permite lanzar una segunda exportación mientras está en curso
      await component.exportar();
      expect(descargarSpy).toHaveBeenCalledTimes(1);
      const [ruta, params] = descargarSpy.mock.calls[0]!;
      expect(ruta).toBe('/analisis/desglose/exportacion');
      expect(params?.get('tipo')).toBe('gasto');
      expect(params?.get('desde')).toBe('2026-01-01');
      expect(params?.get('hasta')).toBe('2026-06-30');

      resolverDescarga({ estado: 'descargado' });
      await promesaExportar;
      expect(component.exportando()).toBe(false);
    });

    it('muestra la notificación de §11.4 cuando la API devuelve 204', async () => {
      await prepararTablonCargado();

      const descargasService = TestBed.inject(DescargasService);
      const notificacionService = TestBed.inject(NotificacionService);
      vi.spyOn(descargasService, 'descargar').mockResolvedValue({
        estado: 'sin_datos',
      });
      const errorSpy = vi.spyOn(notificacionService, 'mostrarError');

      await component.exportar();

      expect(errorSpy).toHaveBeenCalledWith(
        'No hay movimientos que exportar en este periodo.',
      );
      expect(component.exportando()).toBe(false);
    });

    it('muestra la notificación de error de §11.4 cuando falla la descarga', async () => {
      await prepararTablonCargado();

      const descargasService = TestBed.inject(DescargasService);
      const notificacionService = TestBed.inject(NotificacionService);
      vi.spyOn(descargasService, 'descargar').mockResolvedValue({
        estado: 'error',
        error: new Error('fallo'),
      });
      const errorSpy = vi.spyOn(notificacionService, 'mostrarError');

      await component.exportar();

      expect(errorSpy).toHaveBeenCalledWith(
        'No se ha podido exportar. Inténtalo de nuevo.',
      );
      expect(component.exportando()).toBe(false);
    });

    it('incluye Total: solo para lectores de pantalla sin aria-label en span genérico', async () => {
      await prepararTablonCargado();

      const totalEl = fixture.nativeElement.querySelector(
        '[data-testid="total-detalle-grupo"]',
      ) as HTMLElement;
      expect(totalEl).not.toBeNull();
      expect(totalEl.getAttribute('aria-label')).toBeNull();
      const srOnly = totalEl.querySelector('.sr-only');
      expect(srOnly?.textContent).toBe('Total: ');
      expect(totalEl.textContent?.trim()).toContain('Total:');
    });
  });
});
