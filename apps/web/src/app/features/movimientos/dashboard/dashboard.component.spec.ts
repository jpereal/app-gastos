import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Movimiento, UsuarioPerfil } from '@gastos/shared';

import { AuthService } from '../../../core/auth/auth.service';
import { CatalogosService } from '../../../core/catalogos.service';
import { MovimientosStore } from '../movimientos.store';
import { DashboardComponent } from './dashboard.component';

const PERFIL_PRUEBA: UsuarioPerfil = {
  email: 'marta@ejemplo.com',
  nombre: 'Marta',
  apellidos: 'López',
  codPais: 'ES',
  codMoneda: 'EUR',
  fechaRegistro: '2026-10-01T10:00:00.000Z',
};

describe('DashboardComponent (T070, T129, RF-030 a RF-035)', () => {
  let fixture: ComponentFixture<DashboardComponent>;
  let component: DashboardComponent;
  let router: Router;

  const mockUsuarioActual = signal<UsuarioPerfil | null>(PERFIL_PRUEBA);
  const mockCerrarSesion = vi.fn().mockReturnValue(of(undefined));

  const mockAcumuladoMes = signal<string>('412.80');
  const mockAcumuladoAnio = signal<string>('5231.45');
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

  beforeEach(async () => {
    mockUsuarioActual.set(PERFIL_PRUEBA);
    mockAcumuladoMes.set('412.80');
    mockAcumuladoAnio.set('5231.45');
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
          provide: MovimientosStore,
          useValue: {
            acumuladoMes: mockAcumuladoMes,
            acumuladoAnio: mockAcumuladoAnio,
            codMoneda: mockCodMoneda,
            cargandoResumen: mockCargandoResumen,
            errorResumen: mockErrorResumen,
            movimientos: mockMovimientos,
            cargando: mockCargando,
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
          provide: CatalogosService,
          useValue: {
            monedas: signal([
              { codMoneda: 'EUR', simbolo: '€', nombre: 'Euro', decimales: 2 },
              { codMoneda: 'USD', simbolo: '$', nombre: 'Dólar', decimales: 2 },
            ]),
          },
        },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('inicializa llamando a cargarResumen y cargarPrimerBloque en MovimientosStore (RF-030)', () => {
    expect(mockCargarResumen).toHaveBeenCalled();
    expect(mockCargarPrimerBloque).toHaveBeenCalled();
  });

  it('muestra acumulado de mes y de año en la moneda de la persona usuaria (RF-030, RF-031)', () => {
    const el = fixture.nativeElement as HTMLElement;
    const mesEl = el.querySelector('[data-testid="indicador-mes"]');
    const anioEl = el.querySelector('[data-testid="indicador-anio"]');

    expect(mesEl?.textContent?.trim()).toContain('412,80');
    expect(mesEl?.textContent?.trim()).toContain('€');
    expect(anioEl?.textContent?.trim()).toContain('5.231,45');
    expect(anioEl?.textContent?.trim()).toContain('€');
  });

  it('muestra cero y no un hueco cuando el usuario no tiene movimientos acumulados (RF-032)', () => {
    mockAcumuladoMes.set('0.00');
    mockAcumuladoAnio.set('0.00');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const mesEl = el.querySelector('[data-testid="indicador-mes"]');
    const anioEl = el.querySelector('[data-testid="indicador-anio"]');

    expect(mesEl?.textContent?.trim()).toBe('0,00\u00A0€');
    expect(anioEl?.textContent?.trim()).toBe('0,00\u00A0€');
  });

  it('muestra el saludo personalizado con la inicial en el avatar de perfil', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Hola, Marta');

    const avatarBtn = el.querySelector('button[aria-label="Menú de perfil"]');
    expect(avatarBtn?.textContent?.trim()).toBe('M');
  });

  it('despliega el menú de perfil y permite cerrar sesión navegando a la landing / (RF-026, RF-035, C4)', () => {
    const navigateSpy = vi.spyOn(router, 'navigate');
    const avatarBtn = fixture.nativeElement.querySelector(
      'button[aria-label="Menú de perfil"]',
    ) as HTMLButtonElement;

    avatarBtn.click();
    fixture.detectChanges();

    expect(component.menuPerfilAbierto()).toBe(true);

    const logoutBtn = Array.from(
      fixture.nativeElement.querySelectorAll(
        'button',
      ) as NodeListOf<HTMLButtonElement>,
    ).find((b) => b.textContent?.includes('Cerrar sesión'));

    expect(logoutBtn).toBeDefined();
    logoutBtn?.click();

    expect(mockCerrarSesion).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/']);
  });

  it('despliega el menú de perfil y navega a /perfil al pulsar Mi perfil (RF-034, RF-035, T100)', () => {
    const navigateSpy = vi.spyOn(router, 'navigate');
    const avatarBtn = fixture.nativeElement.querySelector(
      'button[aria-label="Menú de perfil"]',
    ) as HTMLButtonElement;

    avatarBtn.click();
    fixture.detectChanges();

    expect(component.menuPerfilAbierto()).toBe(true);

    const perfilBtn = Array.from(
      fixture.nativeElement.querySelectorAll(
        'button',
      ) as NodeListOf<HTMLButtonElement>,
    ).find((b) => b.textContent?.trim() === 'Mi perfil');

    expect(perfilBtn).toBeDefined();
    expect(perfilBtn?.disabled).toBe(false);

    perfilBtn?.click();
    fixture.detectChanges();

    expect(component.menuPerfilAbierto()).toBe(false);
    expect(navigateSpy).toHaveBeenCalledWith(['/perfil']);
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

  it('incluye el botón flotante de alta de movimiento apuntando a /movimientos/nuevo (RF-034, DESIGN.md §8)', () => {
    const fabLink = fixture.nativeElement.querySelector(
      'a[aria-label="Añadir gasto"]',
    ) as HTMLAnchorElement;
    expect(fabLink).toBeDefined();
    expect(fabLink.getAttribute('href') ?? fabLink.getAttribute('routerLink')).toBe(
      '/movimientos/nuevo',
    );
  });
});
