import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideEchartsCore } from 'ngx-echarts';
import { of } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type {
  BalancePorPeriodo,
  GrupoReparto,
  Movimiento,
  RepartoPorGrupo,
  UsuarioPerfil,
} from '@gastos/shared';

import { AuthService } from '../../../core/auth/auth.service';
import { CatalogosService } from '../../../core/catalogos.service';
import { VistaService } from '../../../core/ui/vista.service';
import { obtenerAnio, obtenerNombreMes } from '../../../shared/fechas';
import { MovimientosStore } from '../movimientos.store';
import { AnalisisStore } from '../analisis.store';
import { DashboardComponent } from './dashboard.component';

const PERFIL_PRUEBA: UsuarioPerfil = {
  email: 'marta@ejemplo.com',
  nombre: 'Marta',
  apellidos: 'López',
  codPais: 'ES',
  codMoneda: 'EUR',
  fechaRegistro: '2026-10-01T10:00:00.000Z',
};

const RANKING_MOCK: readonly GrupoReparto[] = [
  { codCategoria: 10000, dscCategoria: 'Hogar', propia: false, orden: 1, importe: '3500.00', porcentaje: '45.00' },
  { codCategoria: 20000, dscCategoria: 'Alimentación', propia: false, orden: 2, importe: '1800.00', porcentaje: '23.14' },
  { codCategoria: 60000, dscCategoria: 'Transporte', propia: false, orden: 6, importe: '950.00', porcentaje: '12.21' },
  { codCategoria: 30000, dscCategoria: 'Ocio y cultura', propia: false, orden: 3, importe: '600.00', porcentaje: '7.71' },
  { codCategoria: 80000, dscCategoria: 'Salud', propia: false, orden: 8, importe: '400.00', porcentaje: '5.14' },
];

describe('DashboardComponent (T070, T129, T139, RF-030 a RF-036, RF-039)', () => {
  let fixture: ComponentFixture<DashboardComponent>;
  let component: DashboardComponent;
  let router: Router;

  const mockUsuarioActual = signal<UsuarioPerfil | null>(PERFIL_PRUEBA);
  const mockCerrarSesion = vi.fn().mockReturnValue(of(undefined));
  const mockEsEscritorio = signal<boolean>(false);

  const mockIngresosMes = signal<string>('1200.00');
  const mockGastosMes = signal<string>('412.80');
  const mockBalanceMes = signal<string>('787.20');
  const mockIngresosAnio = signal<string>('15000.00');
  const mockGastosAnio = signal<string>('5231.45');
  const mockBalanceAnio = signal<string>('9768.55');

  const mockCodMoneda = signal<string>('EUR');
  const mockCargandoResumen = signal<boolean>(false);
  const mockErrorResumen = signal<string | null>(null);
  const mockMovimientos = signal<readonly Movimiento[]>([]);
  const mockCargando = signal<boolean>(false);
  const mockTieneMas = signal<boolean>(false);
  const mockEstaVacio = signal<boolean>(false);
  const mockTieneFiltrosActivos = signal<boolean>(false);
  const mockBusqueda = signal<string>('');
  const mockTotal = signal<number>(0);
  const mockDesde = signal<string | null>(null);
  const mockHasta = signal<string | null>(null);
  const mockCategoriaN1 = signal<number | null>(null);
  const mockCategoriaN2 = signal<number | null>(null);
  const mockCategoriaN3 = signal<number | null>(null);
  const mockCargarResumen = vi.fn().mockResolvedValue(undefined);
  const mockCargarPrimerBloque = vi.fn().mockResolvedValue(undefined);
  const mockReintentarResumen = vi.fn().mockResolvedValue(undefined);
  const mockLimpiarFiltros = vi.fn().mockResolvedValue(undefined);
  const mockEstablecerFiltros = vi.fn().mockResolvedValue(undefined);
  const mockEstablecerBusqueda = vi.fn().mockResolvedValue(undefined);

  const mockBalance = signal<BalancePorPeriodo | null>(null);
  const mockReparto = signal<RepartoPorGrupo | null>(null);
  const mockMinigrafico = signal<BalancePorPeriodo | null>(null);
  const mockRanking = signal<RepartoPorGrupo | null>(null);
  const mockGruposRanking = signal<readonly GrupoReparto[]>([]);
  const mockCargandoBalance = signal<boolean>(false);
  const mockErrorBalance = signal<string | null>(null);
  const mockCargandoReparto = signal<boolean>(false);
  const mockErrorReparto = signal<string | null>(null);
  const mockCargandoMinigrafico = signal<boolean>(false);
  const mockErrorMinigrafico = signal<string | null>(null);
  const mockCargandoRanking = signal<boolean>(false);
  const mockErrorRanking = signal<string | null>(null);
  const mockTemporalidad = signal<'trimestral' | 'mensual' | 'diaria'>('mensual');
  const mockTipoAnalisis = signal<'gasto' | 'ingreso'>('gasto');
  const mockCargarTodo = vi.fn().mockResolvedValue(undefined);
  const mockCargarBalance = vi.fn().mockResolvedValue(undefined);
  const mockCargarReparto = vi.fn().mockResolvedValue(undefined);
  const mockCargarRanking = vi.fn().mockResolvedValue(undefined);
  const mockSetTemporalidad = vi.fn().mockResolvedValue(undefined);
  const mockSetTipo = vi.fn().mockResolvedValue(undefined);

  beforeEach(async () => {
    mockEsEscritorio.set(false);
    mockUsuarioActual.set(PERFIL_PRUEBA);
    mockIngresosMes.set('1200.00');
    mockGastosMes.set('412.80');
    mockBalanceMes.set('787.20');
    mockIngresosAnio.set('15000.00');
    mockGastosAnio.set('5231.45');
    mockBalanceAnio.set('9768.55');
    mockCodMoneda.set('EUR');
    mockCargandoResumen.set(false);
    mockErrorResumen.set(null);
    mockMovimientos.set([]);
    mockCargando.set(false);
    mockTieneMas.set(false);
    mockEstaVacio.set(false);
    mockTieneFiltrosActivos.set(false);
    mockBusqueda.set('');
    mockTotal.set(0);
    mockDesde.set(null);
    mockHasta.set(null);
    mockCategoriaN1.set(null);
    mockCategoriaN2.set(null);
    mockCategoriaN3.set(null);
    mockGruposRanking.set(RANKING_MOCK);
    mockCargandoBalance.set(false);
    mockErrorBalance.set(null);
    mockCargandoReparto.set(false);
    mockErrorReparto.set(null);
    mockCargandoMinigrafico.set(false);
    mockErrorMinigrafico.set(null);
    mockCargandoRanking.set(false);
    mockErrorRanking.set(null);
    vi.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            usuarioActual: mockUsuarioActual,
            cerrarSesion: mockCerrarSesion,
          },
        },
        {
          provide: VistaService,
          useValue: {
            esEscritorio: mockEsEscritorio,
          },
        },
        {
          provide: MovimientosStore,
          useValue: {
            ingresosMes: mockIngresosMes,
            gastosMes: mockGastosMes,
            balanceMes: mockBalanceMes,
            ingresosAnio: mockIngresosAnio,
            gastosAnio: mockGastosAnio,
            balanceAnio: mockBalanceAnio,
            codMoneda: mockCodMoneda,
            cargandoResumen: mockCargandoResumen,
            errorResumen: mockErrorResumen,
            movimientos: mockMovimientos,
            cargando: mockCargando,
            listaCargada: signal<boolean>(true),
            tieneMas: mockTieneMas,
            estaVacio: mockEstaVacio,
            tieneFiltrosActivos: mockTieneFiltrosActivos,
            busqueda: mockBusqueda,
            total: mockTotal,
            desde: mockDesde,
            hasta: mockHasta,
            categoriaN1: mockCategoriaN1,
            categoriaN2: mockCategoriaN2,
            categoriaN3: mockCategoriaN3,
            tipo: signal(null),
            error: signal<string | null>(null),
            cargarResumen: mockCargarResumen,
            cargarPrimerBloque: mockCargarPrimerBloque,
            reintentarPrimerBloque: vi.fn().mockResolvedValue(undefined),
            reintentarResumen: mockReintentarResumen,
            limpiarFiltros: mockLimpiarFiltros,
            establecerFiltros: mockEstablecerFiltros,
            establecerBusqueda: mockEstablecerBusqueda,
          },
        },
        {
          provide: AnalisisStore,
          useValue: {
            balance: mockBalance,
            reparto: mockReparto,
            minigrafico: mockMinigrafico,
            ranking: mockRanking,
            gruposRanking: mockGruposRanking,
            cargandoBalance: mockCargandoBalance,
            errorBalance: mockErrorBalance,
            cargandoReparto: mockCargandoReparto,
            errorReparto: mockErrorReparto,
            cargandoMinigrafico: mockCargandoMinigrafico,
            errorMinigrafico: mockErrorMinigrafico,
            cargandoRanking: mockCargandoRanking,
            errorRanking: mockErrorRanking,
            temporalidad: mockTemporalidad,
            tipo: mockTipoAnalisis,
            cargarTodo: mockCargarTodo,
            cargarBalance: mockCargarBalance,
            cargarReparto: mockCargarReparto,
            cargarRanking: mockCargarRanking,
            setTemporalidad: mockSetTemporalidad,
            setTipo: mockSetTipo,
          },
        },
        {
          provide: CatalogosService,
          useValue: {
            monedas: signal([
              { codMoneda: 'EUR', simbolo: '€', nombre: 'Euro', decimales: 2 },
              { codMoneda: 'USD', simbolo: '$', nombre: 'Dólar', decimales: 2 },
            ]),
          },
        },
        provideEchartsCore({
          echarts: () =>
            import('echarts/core').then(async (echarts) => {
              const [
                { BarChart, LineChart, PieChart },
                { GridComponent, TooltipComponent },
                { SVGRenderer },
              ] = await Promise.all([
                import('echarts/charts'),
                import('echarts/components'),
                import('echarts/renderers'),
              ]);
              echarts.use([
                BarChart,
                PieChart,
                LineChart,
                GridComponent,
                TooltipComponent,
                SVGRenderer,
              ]);
              return echarts;
            }),
        }),
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    const overlays = document.querySelectorAll('.cdk-overlay-container');
    overlays.forEach((o) => (o.innerHTML = ''));
  });

  it('inicializa llamando a cargarResumen y cargarPrimerBloque en MovimientosStore (RF-030)', () => {
    expect(mockCargarResumen).toHaveBeenCalled();
    expect(mockCargarPrimerBloque).toHaveBeenCalled();
  });

  it('muestra el módulo de indicadores según DESIGN.md §8.2 con el año arriba y minigráfico en escritorio (T247, T296, RF-036, RF-206)', () => {
    mockEsEscritorio.set(true);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const modulo = el.querySelector('section[aria-label="Indicadores de movimientos"]');
    expect(modulo).not.toBeNull();

    // Minigráfico del año (solo en escritorio, RF-206, DESIGN.md §8.22)
    const minigrafico = el.querySelector('[data-testid="minigrafico-anio"]');
    expect(minigrafico).not.toBeNull();
    expect(minigrafico?.getAttribute('aria-hidden')).toBe('true');
    expect(minigrafico?.className).toContain('hidden');
    expect(minigrafico?.className).toContain('lg:flex');
    expect(minigrafico?.className).toContain('h-18');
    expect(minigrafico?.className).toContain('min-w-40');
    expect(minigrafico?.className).toContain('max-w-65');

    // Importes en tinta
    const balanceAnio = el.querySelector('[data-testid="indicador-balance-anio"]');
    const balanceMes = el.querySelector('[data-testid="indicador-balance-mes"]');
    expect(balanceAnio?.classList.contains('text-tinta')).toBe(true);
    expect(balanceMes?.classList.contains('text-tinta')).toBe(true);

    // Flechas con su color respectivo
    const iconoIngreso = modulo?.querySelector('app-icono[nombre="ingreso"] svg');
    const iconoGasto = modulo?.querySelector('app-icono[nombre="gasto"] svg');
    expect(iconoIngreso?.classList.contains('text-ingreso')).toBe(true);
    expect(iconoGasto?.classList.contains('text-gasto')).toBe(true);
  });

  it('muestra la lista Grupos con más gasto solo en escritorio según DESIGN.md §8.3 (T248, RF-192, RN-025)', () => {
    const el = fixture.nativeElement as HTMLElement;
    const rankingEl = el.querySelector('[data-testid="ranking-grupos-gasto"]');
    expect(rankingEl).not.toBeNull();
    // Oculto por debajo de 1024px (hidden) y visible en escritorio (lg:flex)
    expect(rankingEl?.classList.contains('hidden')).toBe(true);
    expect(rankingEl?.classList.contains('lg:flex')).toBe(true);

    const items = rankingEl?.querySelectorAll('li');
    expect(items?.length).toBe(5);

    // Jerarquía de encabezados sin saltos (H-10, DESIGN.md §10.1)
    expect(rankingEl?.querySelector('h2')?.textContent?.trim()).toBe('Grupos con más gasto');
    expect(rankingEl?.querySelector('h3')).toBeNull();

    const nombresEsperados = ['Hogar', 'Alimentación', 'Transporte', 'Ocio y cultura', 'Salud'];
    items?.forEach((item, index) => {
      expect(item.textContent).toContain(String(index + 1));
      expect(item.textContent).toContain(nombresEsperados[index]);
      // Sin importes (€) ni iconos
      expect(item.textContent).not.toContain('€');
      expect(item.querySelector('svg')).toBeNull();
    });

    // Primera posición con fondo melocoton, siguientes con melocoton-suave
    const primeraInsignia = items?.[0].querySelector('span');
    expect(primeraInsignia?.classList.contains('bg-melocoton')).toBe(true);
    const segundaInsignia = items?.[1].querySelector('span');
    expect(segundaInsignia?.classList.contains('bg-melocoton-suave')).toBe(true);
  });

  it('muestra etiqueta de periodo del mes y año actual (DESIGN.md §12.5)', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain(obtenerNombreMes());
    expect(el.textContent).toContain(obtenerAnio());
  });

  it('muestra ingresos y gastos del mes sin signo y balance con signo en la moneda de la persona (RF-030, RF-031, RF-039, DESIGN.md §12.5)', () => {
    const el = fixture.nativeElement as HTMLElement;
    const ingresosMesEl = el.querySelector('[data-testid="indicador-ingresos-mes"]');
    const gastosMesEl = el.querySelector('[data-testid="indicador-gastos-mes"]');
    const balanceMesEl = el.querySelector('[data-testid="indicador-balance-mes"]');

    expect(ingresosMesEl?.textContent?.trim()).toContain('1.200,00');
    expect(ingresosMesEl?.textContent?.trim()).toContain('€');
    expect(ingresosMesEl?.textContent?.trim()).not.toContain('+');

    expect(gastosMesEl?.textContent?.trim()).toContain('412,80');
    expect(gastosMesEl?.textContent?.trim()).toContain('€');
    expect(gastosMesEl?.textContent?.trim()).not.toContain('-');

    // Balance protagonista con signo +
    expect(balanceMesEl?.textContent?.trim()).toContain('+787,20');
    expect(balanceMesEl?.textContent?.trim()).toContain('€');
  });

  it('muestra la fila del año con ingresos, gastos y balance con signo (RF-036, RF-039, DESIGN.md §12.5)', () => {
    const el = fixture.nativeElement as HTMLElement;
    const ingresosAnioEl = el.querySelector('[data-testid="indicador-ingresos-anio"]');
    const gastosAnioEl = el.querySelector('[data-testid="indicador-gastos-anio"]');
    const balanceAnioEl = el.querySelector('[data-testid="indicador-balance-anio"]');

    expect(ingresosAnioEl?.textContent?.trim()).toContain('15.000,00');
    expect(gastosAnioEl?.textContent?.trim()).toContain('5.231,45');
    expect(balanceAnioEl?.textContent?.trim()).toContain('+9.768,55');
  });

  it('muestra balance negativo con signo U+2212 en mes y año (RF-038, RF-039)', () => {
    mockBalanceMes.set('-150.50');
    mockBalanceAnio.set('-320.00');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const balanceMesEl = el.querySelector('[data-testid="indicador-balance-mes"]');
    const balanceAnioEl = el.querySelector('[data-testid="indicador-balance-anio"]');

    expect(balanceMesEl?.textContent?.trim()).toBe('\u2212150,50\u00A0€');
    expect(balanceAnioEl?.textContent?.trim()).toBe('\u2212320,00\u00A0€');
  });

  it('muestra cero y no un hueco cuando el usuario no tiene movimientos acumulados (RF-032, RF-039)', () => {
    mockIngresosMes.set('0.00');
    mockGastosMes.set('0.00');
    mockBalanceMes.set('0.00');
    mockIngresosAnio.set('0.00');
    mockGastosAnio.set('0.00');
    mockBalanceAnio.set('0.00');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const ingresosMesEl = el.querySelector('[data-testid="indicador-ingresos-mes"]');
    const gastosMesEl = el.querySelector('[data-testid="indicador-gastos-mes"]');
    const balanceMesEl = el.querySelector('[data-testid="indicador-balance-mes"]');
    const balanceAnioEl = el.querySelector('[data-testid="indicador-balance-anio"]');

    expect(ingresosMesEl?.textContent?.trim()).toBe('0,00\u00A0€');
    expect(gastosMesEl?.textContent?.trim()).toBe('0,00\u00A0€');
    // Balance cero va sin signo (RF-039)
    expect(balanceMesEl?.textContent?.trim()).toBe('0,00\u00A0€');
    expect(balanceAnioEl?.textContent?.trim()).toBe('0,00\u00A0€');
  });

  it('muestra la cabecera de DESIGN.md §8.1 con logotipo Punto Claro, saludo y avatar (RF-188, RF-035, T246)', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Punto Claro');
    expect(el.textContent).toContain('Hola, Marta');

    const avatarBtn = el.querySelector('button[aria-label="Menú de la cuenta"]');
    expect(avatarBtn).not.toBeNull();
    expect(avatarBtn?.textContent?.trim()).toBe('M');
    expect(avatarBtn?.classList.contains('bg-melocoton')).toBe(true);
    expect(avatarBtn?.classList.contains('text-tinta')).toBe(true);
  });

  it('despliega el menú de la cuenta y permite cerrar sesión navegando a la landing / (RF-026, RF-035, C4)', () => {
    const navigateSpy = vi.spyOn(router, 'navigate');
    const avatarBtn = fixture.nativeElement.querySelector(
      'button[aria-label="Menú de la cuenta"]',
    ) as HTMLButtonElement;

    avatarBtn.click();
    fixture.detectChanges();

    expect(component.menuPerfilAbierto()).toBe(true);

    const logoutBtn = Array.from(
      document.querySelectorAll(
        'button[role="menuitem"]',
      ) as NodeListOf<HTMLButtonElement>,
    ).find((b) => b.textContent?.includes('Cerrar sesión'));

    expect(logoutBtn).toBeDefined();
    logoutBtn?.click();

    expect(mockCerrarSesion).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/']);
  });

  it('despliega el menú de la cuenta y navega a /perfil al pulsar Mi perfil (RF-034, RF-035, T100)', () => {
    const navigateSpy = vi.spyOn(router, 'navigate');
    const avatarBtn = fixture.nativeElement.querySelector(
      'button[aria-label="Menú de la cuenta"]',
    ) as HTMLButtonElement;

    avatarBtn.click();
    fixture.detectChanges();

    expect(component.menuPerfilAbierto()).toBe(true);

    const perfilBtn = Array.from(
      document.querySelectorAll(
        'button[role="menuitem"]',
      ) as NodeListOf<HTMLButtonElement>,
    ).find((b) => b.textContent?.includes('Mi perfil'));

    expect(perfilBtn).toBeDefined();
    expect(perfilBtn?.disabled).toBe(false);

    perfilBtn?.click();
    fixture.detectChanges();

    expect(component.menuPerfilAbierto()).toBe(false);
    expect(navigateSpy).toHaveBeenCalledWith(['/perfil']);
  });

  it('despliega el menú de la cuenta y navega a /categorias al pulsar Mis categorías (RF-035, T166)', () => {
    const navigateSpy = vi.spyOn(router, 'navigate');
    const avatarBtn = fixture.nativeElement.querySelector(
      'button[aria-label="Menú de la cuenta"]',
    ) as HTMLButtonElement;

    avatarBtn.click();
    fixture.detectChanges();

    expect(component.menuPerfilAbierto()).toBe(true);

    const misCategoriasBtn = Array.from(
      document.querySelectorAll(
        'button[role="menuitem"]',
      ) as NodeListOf<HTMLButtonElement>,
    ).find((b) => b.textContent?.includes('Mis categorías'));

    expect(misCategoriasBtn).toBeDefined();
    expect(misCategoriasBtn?.disabled).toBe(false);

    misCategoriasBtn?.click();
    fixture.detectChanges();

    expect(component.menuPerfilAbierto()).toBe(false);
    expect(navigateSpy).toHaveBeenCalledWith(['/categorias']);
  });

  it('muestra el mensaje de error y permite reintentar si falla la carga del resumen', () => {
    mockErrorResumen.set('No se han podido cargar los indicadores.');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('No se han podido cargar los indicadores.');

    const reintentarBtn = Array.from(
      el.querySelectorAll('button') as NodeListOf<HTMLButtonElement>,
    ).find((b) => b.textContent?.includes('Reintentar'));
    expect(reintentarBtn).toBeDefined();
    reintentarBtn?.click();

    expect(mockReintentarResumen).toHaveBeenCalled();
  });

  describe('T249 · Las dos vistas de la pantalla principal (RF-134, RF-190, RF-191, DESIGN.md §8.4, §9.1, §13.3)', () => {
    it('en vista móvil (<1024px) muestra el selector Movimientos · Análisis con Movimientos activo por defecto', () => {
      mockEsEscritorio.set(false);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const selector = el.querySelector('[data-testid="selector-pestanas-movil"]');
      expect(selector).not.toBeNull();
      expect(selector?.getAttribute('role')).toBe('tablist');

      const tabMov = el.querySelector('#tab-movimientos') as HTMLButtonElement;
      const tabAna = el.querySelector('#tab-analisis') as HTMLButtonElement;
      expect(tabMov).not.toBeNull();
      expect(tabAna).not.toBeNull();
      expect(tabMov.getAttribute('aria-selected')).toBe('true');
      expect(tabAna.getAttribute('aria-selected')).toBe('false');

      // Botón de alta presente
      expect(el.querySelector('[data-testid="btn-fab-alta"]')).not.toBeNull();

      // Paneles
      const panelMov = el.querySelector('[data-testid="panel-movimientos"]');
      const panelAna = el.querySelector('[data-testid="panel-analisis"]');
      expect(panelMov?.classList.contains('hidden')).toBe(false);
      expect(panelAna?.classList.contains('hidden')).toBe(true);
      expect(panelMov?.getAttribute('role')).toBe('tabpanel');
      expect(panelMov?.getAttribute('aria-labelledby')).toBe('tab-movimientos');
      expect(panelMov?.getAttribute('aria-label')).toBeNull();
      expect(panelAna?.getAttribute('role')).toBe('tabpanel');
      expect(panelAna?.getAttribute('aria-labelledby')).toBe('tab-analisis');
      expect(panelAna?.getAttribute('aria-label')).toBeNull();
    });

    it('en vista móvil al seleccionar Análisis se oculta la lista y el botón de alta y se muestra análisis', () => {
      mockEsEscritorio.set(false);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const tabAna = el.querySelector('#tab-analisis') as HTMLButtonElement;
      tabAna.click();
      fixture.detectChanges();

      expect(component.pestanaMovil()).toBe('analisis');
      expect(tabAna.getAttribute('aria-selected')).toBe('true');

      // Botón de alta NO debe ofrecerse (RF-190)
      expect(el.querySelector('[data-testid="btn-fab-alta"]')).toBeNull();

      // Paneles
      const panelMov = el.querySelector('[data-testid="panel-movimientos"]');
      const panelAna = el.querySelector('[data-testid="panel-analisis"]');
      expect(panelMov?.classList.contains('hidden')).toBe(true);
      expect(panelAna?.classList.contains('hidden')).toBe(false);
    });

    it('en vista móvil permite navegar entre pestañas con flechas de teclado (DESIGN.md §8.4)', () => {
      mockEsEscritorio.set(false);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const selector = el.querySelector('[data-testid="selector-pestanas-movil"]') as HTMLElement;

      selector.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      fixture.detectChanges();
      expect(component.pestanaMovil()).toBe('analisis');

      selector.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
      fixture.detectChanges();
      expect(component.pestanaMovil()).toBe('movimientos');
    });

    it('en vista de escritorio (>=1024px) no hay selector y muestra ambas columnas a la vez (RF-191)', () => {
      mockEsEscritorio.set(true);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      // Sin selector en escritorio
      expect(el.querySelector('[data-testid="selector-pestanas-movil"]')).toBeNull();

      // Ambos paneles visibles a la vez y con semántica de región en escritorio sin tabpanel huérfano (H-02)
      const panelMov = el.querySelector('[data-testid="panel-movimientos"]');
      const panelAna = el.querySelector('[data-testid="panel-analisis"]');
      expect(panelMov?.classList.contains('hidden')).toBe(false);
      expect(panelAna?.classList.contains('hidden')).toBe(false);
      expect(panelMov?.getAttribute('role')).toBe('region');
      expect(panelMov?.getAttribute('aria-labelledby')).toBeNull();
      expect(panelMov?.getAttribute('aria-label')).toBe('Lista de movimientos');
      expect(panelAna?.getAttribute('role')).toBe('region');
      expect(panelAna?.getAttribute('aria-labelledby')).toBeNull();
      expect(panelAna?.getAttribute('aria-label')).toBe('Análisis de movimientos');

      // Botón de alta presente
      expect(el.querySelector('[data-testid="btn-fab-alta"]')).not.toBeNull();
    });

    it('AJ-13, AJ-14 · en escritorio las dos columnas miden de 400 a 640 px y la pantalla solo se desplaza si no caben (DESIGN.md §9.1)', () => {
      mockEsEscritorio.set(true);
      fixture.detectChanges();

      const columnas = (fixture.nativeElement as HTMLElement).querySelector('[data-testid="columnas-principales"]');
      expect(columnas).not.toBeNull();
      const clases = columnas!.className.split(/\s+/);
      expect(clases).toContain('lg:max-h-160');
      // AJ-14: alto mínimo de 400 px; si no cabe, se desplaza la pantalla principal
      expect(clases).toContain('lg:min-h-100');
      const pantalla = (fixture.nativeElement as HTMLElement).querySelector('[data-testid="pantalla-principal"]');
      expect(pantalla?.className).toContain('lg:h-screen');
      expect(pantalla?.className).toContain('lg:overflow-y-auto');
      expect(pantalla?.className).not.toContain('lg:overflow-hidden');
      // AJ-15: fondo de escritorio, lienzo en móvil
      expect(pantalla?.className).toContain('bg-lienzo');
      expect(pantalla?.className).toContain('lg:bg-fondo-escritorio');
      // Solo en escritorio: ningún tope sin prefijo para la vista móvil
      expect(clases.some((c) => c.startsWith('max-h-'))).toBe(false);
    });

    it('en vista de escritorio tiene a la vista a la vez los indicadores del año y del mes, los movimientos y el análisis (HU-2 Escenario 8, RF-030, RF-036, RF-189, RF-191)', () => {
      mockEsEscritorio.set(true);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      // Indicadores de año y mes visibles
      expect(el.querySelector('[data-testid="indicador-balance-anio"]')).not.toBeNull();
      expect(el.querySelector('[data-testid="indicador-balance-mes"]')).not.toBeNull();

      // Paneles de movimientos y análisis visibles simultáneamente sin selector
      expect(el.querySelector('[data-testid="selector-pestanas-movil"]')).toBeNull();
      const panelMov = el.querySelector('[data-testid="panel-movimientos"]');
      const panelAna = el.querySelector('[data-testid="panel-analisis"]');
      expect(panelMov?.classList.contains('hidden')).toBe(false);
      expect(panelAna?.classList.contains('hidden')).toBe(false);
    });

    it('en vista móvil muestra los indicadores del año encima de los del mes y selector para elegir entre movimientos o análisis (HU-2 Escenario 9, RF-036, RF-190)', () => {
      mockEsEscritorio.set(false);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      // Indicadores año encima de mes
      const indAnio = el.querySelector('[data-testid="indicador-balance-anio"]');
      const indMes = el.querySelector('[data-testid="indicador-balance-mes"]');
      expect(indAnio).not.toBeNull();
      expect(indMes).not.toBeNull();
      expect(indAnio!.compareDocumentPosition(indMes!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

      // Selector de pestañas para elegir entre movimientos o análisis
      const selector = el.querySelector('[data-testid="selector-pestanas-movil"]');
      expect(selector).not.toBeNull();
      expect(component.pestanaMovil()).toBe('movimientos');
    });

    it('al cruzar de escritorio a móvil tras tener Análisis seleccionado, vuelve a Movimientos (DESIGN.md §13.3)', () => {
      mockEsEscritorio.set(false);
      fixture.detectChanges();

      // En móvil el usuario elige análisis
      component.seleccionarPestana('analisis');
      fixture.detectChanges();
      expect(component.pestanaMovil()).toBe('analisis');

      // Pasa a escritorio (>=1024px)
      mockEsEscritorio.set(true);
      fixture.detectChanges();

      // Vuelve a móvil (<1024px)
      mockEsEscritorio.set(false);
      fixture.detectChanges();

      // Debe resetearse a 'movimientos' según DESIGN.md §13.3
      expect(component.pestanaMovil()).toBe('movimientos');
    });
  });

  describe('T294 · Análisis de movimientos (RF-189, DESIGN.md §8.6)', () => {
    it('muestra la sección Análisis de movimientos con app-analisis-movimientos y sin los huecos de la V4', () => {
      mockEsEscritorio.set(true);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const panelAnalisis = el.querySelector('[data-testid="panel-analisis"]');
      expect(panelAnalisis).not.toBeNull();

      const titulo = panelAnalisis?.querySelector('h2');
      expect(titulo?.textContent?.trim()).toBe('Análisis de movimientos');

      // Sin los huecos temporales de la V4 (T294)
      const hueco1 = panelAnalisis?.querySelector('[data-testid="hueco-grafico-1"]');
      const hueco2 = panelAnalisis?.querySelector('[data-testid="hueco-grafico-2"]');
      expect(hueco1).toBeNull();
      expect(hueco2).toBeNull();

      // Sección de análisis con selector y chips
      const seccion = panelAnalisis?.querySelector('[data-testid="seccion-analisis"]');
      expect(seccion).not.toBeNull();
      expect(seccion?.querySelector('[data-testid="selector-tipo-grafico"]')).not.toBeNull();
      expect(seccion?.querySelector('[data-testid="grupo-temporalidad"]')).not.toBeNull();

      mockEsEscritorio.set(false);
    });
  });

  describe('T142 · Botón de alta con dos opciones (DESIGN.md §12.7, RF-034, RF-037, CE-002)', () => {
    it('el FAB inicialmente cerrado muestra icono + y no muestra el menú desplegado', () => {
      const el = fixture.nativeElement as HTMLElement;
      const fabBtn = el.querySelector('[data-testid="btn-fab-alta"]') as HTMLButtonElement;

      expect(fabBtn).toBeTruthy();
      expect(fabBtn.getAttribute('aria-expanded')).toBe('false');
      expect(fabBtn.getAttribute('aria-label')).toBe('Añadir movimiento');
      expect(el.querySelector('[data-testid="menu-opciones-alta"]')).toBeNull();
    });

    it('pulsar el FAB abre el menú con dos <button> reales de al menos 44px e icono × (RF-037, DESIGN.md §12.7)', () => {
      const el = fixture.nativeElement as HTMLElement;
      const fabBtn = el.querySelector('[data-testid="btn-fab-alta"]') as HTMLButtonElement;

      fabBtn.click();
      fixture.detectChanges();

      expect(component.menuAltaAbierto()).toBe(true);
      expect(fabBtn.getAttribute('aria-expanded')).toBe('true');
      expect(fabBtn.getAttribute('aria-label')).toBe('Cerrar opciones de alta');

      const menu = el.querySelector('[data-testid="menu-opciones-alta"]');
      expect(menu).toBeTruthy();

      const btnIngreso = el.querySelector('[data-testid="btn-alta-ingreso"]') as HTMLButtonElement;
      const btnGasto = el.querySelector('[data-testid="btn-alta-gasto"]') as HTMLButtonElement;

      expect(btnIngreso).toBeTruthy();
      expect(btnIngreso.tagName).toBe('BUTTON');
      expect(btnIngreso.classList.contains('min-h-11')).toBe(true);
      expect(btnIngreso.textContent?.trim()).toContain('Ingreso');
      expect(btnIngreso.querySelector('app-icono, svg')?.classList.contains('text-ingreso')).toBe(true);

      expect(btnGasto).toBeTruthy();
      expect(btnGasto.tagName).toBe('BUTTON');
      expect(btnGasto.classList.contains('min-h-11')).toBe(true);
      expect(btnGasto.textContent?.trim()).toContain('Gasto');
      expect(btnGasto.querySelector('app-icono, svg')?.classList.contains('text-gasto')).toBe(true);

      // Ingreso va arriba y Gasto abajo
      const botones = Array.from(menu?.querySelectorAll('button') ?? []);
      expect(botones[0]).toBe(btnIngreso);
      expect(botones[1]).toBe(btnGasto);

      // Borde, sombra y transición según DESIGN.md §6, §10.3 (H-09)
      expect(btnIngreso.className).toContain('border-borde');
      expect(btnIngreso.className).toContain('shadow-flotante-suave');
      expect(btnIngreso.className).toContain('transition-transform');
      expect(btnIngreso.className).not.toContain('transition-all');
      expect(btnGasto.className).toContain('border-borde');
      expect(btnGasto.className).toContain('shadow-flotante-suave');
      expect(btnGasto.className).toContain('transition-transform');
      expect(btnGasto.className).not.toContain('transition-all');
    });

    it('pulsar nuevamente el FAB cierra el menú (DESIGN.md §12.7)', () => {
      const el = fixture.nativeElement as HTMLElement;
      const fabBtn = el.querySelector('[data-testid="btn-fab-alta"]') as HTMLButtonElement;

      fabBtn.click();
      fixture.detectChanges();
      expect(component.menuAltaAbierto()).toBe(true);

      fabBtn.click();
      fixture.detectChanges();
      expect(component.menuAltaAbierto()).toBe(false);
      expect(el.querySelector('[data-testid="menu-opciones-alta"]')).toBeNull();
    });

    it('tocar fuera del menú sobre el backdrop cierra el menú (DESIGN.md §12.7)', () => {
      const el = fixture.nativeElement as HTMLElement;
      const fabBtn = el.querySelector('[data-testid="btn-fab-alta"]') as HTMLButtonElement;

      fabBtn.click();
      fixture.detectChanges();
      expect(component.menuAltaAbierto()).toBe(true);

      const backdrop = el.querySelector('[data-testid="backdrop-menu-alta"]') as HTMLElement;
      expect(backdrop).toBeTruthy();
      backdrop.click();
      fixture.detectChanges();

      expect(component.menuAltaAbierto()).toBe(false);
    });

    it('pulsar la tecla Escape cierra el menú de alta (DESIGN.md §12.7)', () => {
      const el = fixture.nativeElement as HTMLElement;
      const fabBtn = el.querySelector('[data-testid="btn-fab-alta"]') as HTMLButtonElement;

      fabBtn.click();
      fixture.detectChanges();
      expect(component.menuAltaAbierto()).toBe(true);

      component.onEscape();
      fixture.detectChanges();

      expect(component.menuAltaAbierto()).toBe(false);
    });

    it('pulsar Ingreso navega a /movimientos/nuevo con tipo ingreso (RF-037, DESIGN.md §12.7)', () => {
      const navigateSpy = vi.spyOn(router, 'navigate');
      const el = fixture.nativeElement as HTMLElement;
      const fabBtn = el.querySelector('[data-testid="btn-fab-alta"]') as HTMLButtonElement;

      fabBtn.click();
      fixture.detectChanges();

      const btnIngreso = el.querySelector('[data-testid="btn-alta-ingreso"]') as HTMLButtonElement;
      btnIngreso.click();
      fixture.detectChanges();

      expect(component.menuAltaAbierto()).toBe(false);
      expect(navigateSpy).toHaveBeenCalledWith(['/movimientos/nuevo'], {
        queryParams: { tipo: 'ingreso' },
      });
    });

    it('pulsar Gasto navega a /movimientos/nuevo con tipo gasto (RF-037, DESIGN.md §12.7)', () => {
      const navigateSpy = vi.spyOn(router, 'navigate');
      const el = fixture.nativeElement as HTMLElement;
      const fabBtn = el.querySelector('[data-testid="btn-fab-alta"]') as HTMLButtonElement;

      fabBtn.click();
      fixture.detectChanges();

      const btnGasto = el.querySelector('[data-testid="btn-alta-gasto"]') as HTMLButtonElement;
      btnGasto.click();
      fixture.detectChanges();

      expect(component.menuAltaAbierto()).toBe(false);
      expect(navigateSpy).toHaveBeenCalledWith(['/movimientos/nuevo'], {
        queryParams: { tipo: 'gasto' },
      });
    });
  });

  describe('T207 · Botón de volver arriba (RF-177, RF-178, DESIGN.md §13.3)', () => {
    it('está oculto por defecto cuando la cabecera está visible (RF-177)', () => {
      const el = fixture.nativeElement as HTMLElement;
      const btnVolverArriba = el.querySelector('[data-testid="btn-volver-arriba"]');
      expect(btnVolverArriba).toBeNull();
      expect(component.mostrarBotonVolverArriba()).toBe(false);
    });

    it('aparece con aria-label «Volver arriba» y fundido de 150ms cuando la cabecera sale de pantalla (RF-177, DESIGN.md §13.3, H-03)', () => {
      component.alCambiarVisibilidadCabecera(false);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const btnVolverArriba = el.querySelector(
        '[data-testid="btn-volver-arriba"]',
      ) as HTMLButtonElement;
      expect(btnVolverArriba).toBeTruthy();
      expect(btnVolverArriba.getAttribute('aria-label')).toBe('Volver arriba');
      expect(btnVolverArriba.classList.contains('shadow-flotante-suave')).toBe(true);
      expect(btnVolverArriba.classList.contains('border-borde')).toBe(true);
      expect(btnVolverArriba.classList.contains('animate-fundido-150')).toBe(true);
      expect(btnVolverArriba.classList.contains('motion-reduce:animate-none')).toBe(true);
      expect(component.mostrarBotonVolverArriba()).toBe(true);

      // Desaparece al volver a ver la cabecera
      component.alCambiarVisibilidadCabecera(true);
      fixture.detectChanges();

      expect(el.querySelector('[data-testid="btn-volver-arriba"]')).toBeNull();
      expect(component.mostrarBotonVolverArriba()).toBe(false);
    });

    it('se oculta mientras el menú de alta está abierto (DESIGN.md §13.3)', () => {
      component.alCambiarVisibilidadCabecera(false);
      fixture.detectChanges();

      expect(component.mostrarBotonVolverArriba()).toBe(true);

      component.alternarMenuAlta();
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      expect(component.menuAltaAbierto()).toBe(true);
      expect(component.mostrarBotonVolverArriba()).toBe(false);
      expect(el.querySelector('[data-testid="btn-volver-arriba"]')).toBeNull();

      component.cerrarMenuAlta();
      fixture.detectChanges();

      expect(component.mostrarBotonVolverArriba()).toBe(true);
      expect(el.querySelector('[data-testid="btn-volver-arriba"]')).toBeTruthy();
    });

    it('pulsar el botón hace scroll a top 0 con smooth y NO invoca métodos del store ni recarga la lista (RF-178)', () => {
      const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
      component.alCambiarVisibilidadCabecera(false);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const btnVolverArriba = el.querySelector(
        '[data-testid="btn-volver-arriba"]',
      ) as HTMLButtonElement;
      btnVolverArriba.click();
      fixture.detectChanges();

      expect(scrollToSpy).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
      const fabBtn = el.querySelector('[data-testid="btn-fab-alta"]') as HTMLButtonElement;
      expect(document.activeElement).toBe(fabBtn);
      expect(mockCargarPrimerBloque).toHaveBeenCalledTimes(1); // solo en ngOnInit
      expect(mockCargarResumen).toHaveBeenCalledTimes(1); // solo en ngOnInit
      expect(mockReintentarResumen).not.toHaveBeenCalled();
      scrollToSpy.mockRestore();
    });

    it('respeta prefers-reduced-motion desplazando de forma instantánea con behavior auto (DESIGN.md §13.3)', () => {
      const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
      const originalMatchMedia = window.matchMedia;
      window.matchMedia = vi.fn().mockImplementation(
        (query: string) =>
          ({
            matches: query === '(prefers-reduced-motion: reduce)',
            media: query,
            onchange: null,
            addListener: vi.fn(),
            removeListener: vi.fn(),
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
            dispatchEvent: vi.fn(),
          }) as unknown as MediaQueryList,
      );

      component.alCambiarVisibilidadCabecera(false);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const btnVolverArriba = el.querySelector(
        '[data-testid="btn-volver-arriba"]',
      ) as HTMLButtonElement;
      btnVolverArriba.click();
      fixture.detectChanges();

      expect(scrollToSpy).toHaveBeenCalledWith({ top: 0, behavior: 'auto' });
      scrollToSpy.mockRestore();
      window.matchMedia = originalMatchMedia;
    });

    it('en vista de escritorio, pulsar el botón desplaza el contenedor interno de la lista al principio sin llamar a window.scrollTo (T252, RF-178, RF-191)', () => {
      mockEsEscritorio.set(true);
      fixture.detectChanges();

      const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
      const listaComp = component.listaComponent();
      expect(listaComp).toBeTruthy();
      const desplazarSpy = vi.spyOn(listaComp!, 'desplazarAlPrincipio').mockImplementation(() => {});

      component.alCambiarVisibilidadCabecera(false);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const btnVolverArriba = el.querySelector(
        '[data-testid="btn-volver-arriba"]',
      ) as HTMLButtonElement;
      expect(btnVolverArriba).toBeTruthy();
      btnVolverArriba.click();
      fixture.detectChanges();

      expect(desplazarSpy).toHaveBeenCalled();
      expect(scrollToSpy).not.toHaveBeenCalled();
      expect(mockCargarPrimerBloque).toHaveBeenCalledTimes(1); // solo en ngOnInit
      expect(mockCargarResumen).toHaveBeenCalledTimes(1); // solo en ngOnInit

      scrollToSpy.mockRestore();
      mockEsEscritorio.set(false);
    });

    it('en vista de escritorio los botones flotantes van ubicados dentro de la tarjeta de la lista (T252, DESIGN.md §8.7)', () => {
      mockEsEscritorio.set(true);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      const panelMov = el.querySelector('[data-testid="panel-movimientos"]');
      expect(panelMov).toBeTruthy();

      const fabBtn = panelMov?.querySelector('[data-testid="btn-fab-alta"]');
      expect(fabBtn).toBeTruthy();

      const aside = fabBtn?.closest('aside');
      expect(aside).toBeTruthy();
      expect(aside?.classList.contains('lg:absolute')).toBe(true);
      expect(aside?.classList.contains('lg:right-4.5')).toBe(true);
      expect(aside?.classList.contains('lg:bottom-4.5')).toBe(true);

      mockEsEscritorio.set(false);
    });
  });

  describe('Minigráfico del año acumulado (T296, RF-206, RF-134, DESIGN.md §8.22)', () => {
    it('devuelve null si no hay datos de minigráfico en el store', () => {
      mockMinigrafico.set(null);
      fixture.detectChanges();
      expect(component.opcionesMinigrafico()).toBeNull();
    });

    it('configura dos líneas acumuladas de 2 px con colores de ingreso y gasto y punto final de 5 px (DESIGN.md §8.22)', () => {
      mockMinigrafico.set({
        codMoneda: 'EUR',
        agrupar: 'mes',
        acumulado: true,
        periodos: [
          { periodo: '2026-01', inicio: '2026-01-01', ingresos: '1200.00', gastos: '900.00' },
          { periodo: '2026-02', inicio: '2026-02-01', ingresos: '2500.00', gastos: '1800.00' },
          { periodo: '2026-03', inicio: '2026-03-01', ingresos: '3900.00', gastos: '2800.00' },
        ],
      });
      fixture.detectChanges();

      const ops = component.opcionesMinigrafico();
      expect(ops).not.toBeNull();
      expect(ops?.['animation']).toBe(false);

      // Sin ejes, sin leyenda, sin tooltip
      expect((ops?.['xAxis'] as Record<string, unknown>)?.['show']).toBe(false);
      expect((ops?.['yAxis'] as Record<string, unknown>)?.['show']).toBe(false);
      expect((ops?.['yAxis'] as Record<string, unknown>)?.['min']).toBe(0);
      expect((ops?.['tooltip'] as Record<string, unknown>)?.['show']).toBe(false);

      const series = (ops?.['series'] as Array<Record<string, unknown>>) ?? [];
      expect(series.length).toBe(2);

      // Línea de ingresos
      const serieIngresos = series[0];
      expect(serieIngresos['name']).toBe('Ingresos acumulados');
      expect(serieIngresos['type']).toBe('line');
      expect(serieIngresos['silent']).toBe(true);
      const lineStyleIngresos = serieIngresos['lineStyle'] as Record<string, unknown>;
      expect(lineStyleIngresos['width']).toBe(2);
      expect(lineStyleIngresos['color']).toBe('var(--color-ingreso)');
      expect(lineStyleIngresos['cap']).toBe('round');
      expect(lineStyleIngresos['join']).toBe('round');

      // Línea de gastos
      const serieGastos = series[1];
      expect(serieGastos['name']).toBe('Gastos acumulados');
      expect(serieGastos['type']).toBe('line');
      expect(serieGastos['silent']).toBe(true);
      const lineStyleGastos = serieGastos['lineStyle'] as Record<string, unknown>;
      expect(lineStyleGastos['width']).toBe(2);
      expect(lineStyleGastos['color']).toBe('var(--color-gasto)');

      // Punto final de 5 px con anillo de 2 px en tarjeta
      const dataIngresos = serieIngresos['data'] as Array<Record<string, unknown>>;
      expect(dataIngresos.length).toBe(3);
      // Puntos intermedios sin símbolo
      expect(dataIngresos[0]['symbolSize']).toBe(0);
      expect(dataIngresos[1]['symbolSize']).toBe(0);
      // Último punto con símbolo de 5 px y borde tarjeta
      expect(dataIngresos[2]['symbolSize']).toBe(5);
      expect(dataIngresos[2]['symbol']).toBe('circle');
      const itemStyleFinal = dataIngresos[2]['itemStyle'] as Record<string, unknown>;
      expect(itemStyleFinal['borderColor']).toBe('var(--color-tarjeta)');
      expect(itemStyleFinal['borderWidth']).toBe(2);
    });

    it('en enero tiene un solo punto por línea con símbolo visible de 5 px (DESIGN.md §8.22)', () => {
      mockMinigrafico.set({
        codMoneda: 'EUR',
        agrupar: 'mes',
        acumulado: true,
        periodos: [
          { periodo: '2026-01', inicio: '2026-01-01', ingresos: '1200.00', gastos: '900.00' },
        ],
      });
      fixture.detectChanges();

      const ops = component.opcionesMinigrafico();
      const series = (ops?.['series'] as Array<Record<string, unknown>>) ?? [];
      const dataIngresos = series[0]['data'] as Array<Record<string, unknown>>;
      expect(dataIngresos.length).toBe(1);
      expect(dataIngresos[0]['symbolSize']).toBe(5);
      expect(dataIngresos[0]['symbol']).toBe('circle');
    });

    it('es decorativo: no se monta en móvil y se condiciona a esEscritorio con aria-hidden="true" (RF-206, D-44, H-03)', async () => {
      const el = fixture.nativeElement as HTMLElement;

      // En móvil (esEscritorio=false), no se crea el contenedor ni app-grafico
      mockEsEscritorio.set(false);
      fixture.detectChanges();
      await fixture.whenStable();
      expect(el.querySelector('[data-testid="minigrafico-anio"]')).toBeNull();
      expect(el.querySelector('app-grafico')).toBeNull();

      // En escritorio (esEscritorio=true), se monta en DOM con aria-hidden="true"
      mockEsEscritorio.set(true);
      fixture.detectChanges();
      await fixture.whenStable();
      const minigrafico = el.querySelector('[data-testid="minigrafico-anio"]');
      expect(minigrafico).not.toBeNull();
      expect(minigrafico?.getAttribute('aria-hidden')).toBe('true');
      expect(minigrafico?.classList.contains('hidden')).toBe(true);
      expect(minigrafico?.classList.contains('lg:flex')).toBe(true);
    });
  });

  describe('«Grupos con más gasto» real (T297, RF-192, RN-025, DESIGN.md §8.3, §11.3)', () => {
    it('consume los grupos reales de AnalisisStore y los numera del 1 al 5', () => {
      const grupos = component.gruposMasGasto();
      expect(grupos.length).toBe(5);
      expect(grupos[0]).toEqual({ posicion: 1, nombre: 'Hogar', codCategoria: 10000 });
      expect(grupos[1]).toEqual({ posicion: 2, nombre: 'Alimentación', codCategoria: 20000 });
      expect(grupos[4]).toEqual({ posicion: 5, nombre: 'Salud', codCategoria: 80000 });

      const el = fixture.nativeElement as HTMLElement;
      const items = el.querySelectorAll('[data-testid="lista-ranking-grupos"] li');
      expect(items.length).toBe(5);

      // Primera insignia melocotón, siguientes melocotón-suave
      expect(items[0].querySelector('span')?.classList.contains('bg-melocoton')).toBe(true);
      expect(items[1].querySelector('span')?.classList.contains('bg-melocoton-suave')).toBe(true);
      expect(items[4].querySelector('span')?.classList.contains('bg-melocoton-suave')).toBe(true);

      // Sin importes ni iconos
      items.forEach((item) => {
        expect(item.textContent).not.toContain('€');
        expect(item.querySelector('svg')).toBeNull();
      });
    });

    it('con menos de 5 grupos muestra solo los que haya sin filas vacías (DESIGN.md §8.3)', () => {
      mockGruposRanking.set(RANKING_MOCK.slice(0, 3));
      fixture.detectChanges();

      expect(component.gruposMasGasto().length).toBe(3);

      const el = fixture.nativeElement as HTMLElement;
      const items = el.querySelectorAll('[data-testid="lista-ranking-grupos"] li');
      expect(items.length).toBe(3);
      expect(items[0].textContent).toContain('Hogar');
      expect(items[1].textContent).toContain('Alimentación');
      expect(items[2].textContent).toContain('Transporte');
    });

    it('sin gastos en el año muestra el texto exacto «Aún no hay gastos este año.» (DESIGN.md §11.3)', () => {
      mockGruposRanking.set([]);
      fixture.detectChanges();

      expect(component.gruposMasGasto().length).toBe(0);

      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('[data-testid="lista-ranking-grupos"]')).toBeNull();

      const textoSinGastos = el.querySelector('[data-testid="ranking-sin-gastos"]');
      expect(textoSinGastos).not.toBeNull();
      expect(textoSinGastos?.textContent?.trim()).toBe('Aún no hay gastos este año.');

      // El título permanece visible
      expect(el.querySelector('[data-testid="ranking-grupos-gasto"] h2')?.textContent?.trim()).toBe(
        'Grupos con más gasto',
      );
    });

    it('solo se muestra en escritorio (hidden lg:flex, RF-192)', () => {
      const el = fixture.nativeElement as HTMLElement;
      const rankingEl = el.querySelector('[data-testid="ranking-grupos-gasto"]');
      expect(rankingEl).not.toBeNull();
      expect(rankingEl?.classList.contains('hidden')).toBe(true);
      expect(rankingEl?.classList.contains('lg:flex')).toBe(true);
    });

    it('distingue carga y error en el ranking sin mostrar el texto de vacío (M-23)', () => {
      mockGruposRanking.set([]);
      mockCargandoRanking.set(true);
      fixture.detectChanges();

      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('[data-testid="marcador-ranking-grupos"]')).not.toBeNull();
      expect(el.querySelector('[data-testid="ranking-sin-gastos"]')).toBeNull();

      mockCargandoRanking.set(false);
      mockErrorRanking.set('No se han podido cargar los grupos con más gasto.');
      fixture.detectChanges();

      const errorEl = el.querySelector('[data-testid="error-ranking-grupos"]');
      expect(errorEl).not.toBeNull();
      expect(errorEl?.textContent).toContain('No se han podido cargar los grupos con más gasto.');
      expect(el.querySelector('[data-testid="ranking-sin-gastos"]')).toBeNull();
      (errorEl?.querySelector('button') as HTMLButtonElement).click();
      expect(mockCargarRanking).toHaveBeenCalledTimes(1);
    });
  });
});
