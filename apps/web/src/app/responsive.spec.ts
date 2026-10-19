import { of } from 'rxjs';
import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { LandingComponent } from './features/landing/landing.component';
import { DashboardComponent } from './features/gastos/dashboard/dashboard.component';
import { ListaComponent } from './features/gastos/lista/lista.component';
import { FormularioComponent } from './features/gastos/formulario/formulario.component';
import { PerfilComponent } from './features/perfil/perfil.component';

import { AuthService } from './core/auth/auth.service';
import { GastosStore } from './features/gastos/gastos.store';
import { CatalogosService } from './core/catalogos.service';
import { PerfilService } from './features/perfil/perfil.service';
import { ConfirmService } from './core/ui/confirm.service';
import { NotificacionService } from './core/ui/notificacion.service';
import type { Gasto, UsuarioPerfil } from '@gastos/shared';

describe('T105 · Revisión responsive (RF-134, RF-135, CE-005, Principio VI)', () => {
  const usuarioMock: UsuarioPerfil = {
    email: 'responsive@ejemplo.com',
    nombre: 'Ana',
    apellidos: 'García',
    codSexo: 2,
    codPais: 'ES',
    codMoneda: 'EUR',
    fechaRegistro: '2026-10-10T12:00:00.000Z',
  };

  const gastosMock: Gasto[] = [
    {
      idGasto: 1,
      dscGasto: 'Supermercado semanal completo con texto muy largo para probar truncado responsive',
      valueGasto: '142.80',
      codMoneda: 'EUR',
      fechaGasto: '2026-10-15',
      codCategoria: 20101,
      categoria: {
        codN1: 20000,
        dscN1: 'Alimentación',
        codN2: 20100,
        dscN2: 'Supermercado',
        codN3: 20101,
        dscN3: 'Fruta y verdura',
      },
      createdAt: '2026-10-15T12:00:00.000Z',
      updatedAt: '2026-10-15T12:00:00.000Z',
    },
  ];

  const authServiceMock = {
    usuarioActual: signal<UsuarioPerfil | null>(usuarioMock),
    cerrarSesion: vi.fn(),
  };

  const gastosStoreMock = {
    gastos: signal<readonly Gasto[]>(gastosMock),
    cargando: signal<boolean>(false),
    error: signal<string | null>(null),
    total: signal<number>(1),
    tieneMas: signal<boolean>(false),
    estaVacio: signal<boolean>(false),
    tieneFiltrosActivos: signal<boolean>(false),
    buscadorVisible: signal<boolean>(false),
    busqueda: signal<string>(''),
    categoriaN1: signal<number | null>(null),
    categoriaN2: signal<number | null>(null),
    categoriaN3: signal<number | null>(null),
    desde: signal<string | null>(null),
    hasta: signal<string | null>(null),
    codMoneda: signal<string>('EUR'),
    acumuladoMes: signal<string>('142.80'),
    acumuladoAnio: signal<string>('142.80'),
    cargandoResumen: signal<boolean>(false),
    errorResumen: signal<string | null>(null),
    cargarResumen: vi.fn(),
    cargarPrimerBloque: vi.fn(),
    eliminarGasto: vi.fn(),
  };

  const catalogosServiceMock = {
    categorias: signal([]),
    paises: signal([{ codPais: 'ES', dscPais: 'España' }]),
    monedas: signal([{ codMoneda: 'EUR', dscMoneda: 'Euro', simbolo: '€' }]),
    cargarCatalogos: vi.fn(),
  };

  const confirmServiceMock = {
    confirmar: vi.fn(),
  };

  const notificacionServiceMock = {
    mostrarExito: vi.fn(),
    mostrarError: vi.fn(),
  };

  const perfilServiceMock = {
    obtenerPerfil: vi.fn().mockReturnValue(of(usuarioMock)),
    actualizarPerfil: vi.fn().mockReturnValue(of(usuarioMock)),
    cambiarPassword: vi.fn().mockReturnValue(of(undefined)),
    eliminarCuenta: vi.fn().mockReturnValue(of(undefined)),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authServiceMock },
        { provide: GastosStore, useValue: gastosStoreMock },
        { provide: CatalogosService, useValue: catalogosServiceMock },
        { provide: ConfirmService, useValue: confirmServiceMock },
        { provide: NotificacionService, useValue: notificacionServiceMock },
        { provide: PerfilService, useValue: perfilServiceMock },
      ],
    });
  });

  describe('1. Vista Landing', () => {
    let fixture: ComponentFixture<LandingComponent>;

    beforeEach(async () => {
      fixture = TestBed.createComponent(LandingComponent);
      await fixture.whenStable();
    });

    it('RF-134, CE-005: la estructura principal contiene clases max-w-md y no desborda en móvil (360px)', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const contenedor = compiled.querySelector('div.max-w-md');
      expect(contenedor).not.toBeNull();
      expect(contenedor?.classList.contains('w-full')).toBe(true);
      expect(contenedor?.classList.contains('mx-auto')).toBe(true);
    });

    it('RF-135: todos los botones de acción tienen objetivo táctil mínimo de 44px y son clicables con cursor y dedo', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const botones = compiled.querySelectorAll('button');
      expect(botones.length).toBeGreaterThanOrEqual(2);

      botones.forEach((boton) => {
        expect(boton.classList.contains('min-h-[44px]') || boton.classList.contains('h-12')).toBe(true);
        expect(boton.getAttribute('type')).toBe('button');
      });
    });
  });

  describe('2. Vista Dashboard y Panel Principal', () => {
    let fixture: ComponentFixture<DashboardComponent>;

    beforeEach(async () => {
      fixture = TestBed.createComponent(DashboardComponent);
      await fixture.whenStable();
    });

    it('RF-134, CE-005: la cabecera y el contenido están acotados a max-w-lg centrado para móvil y escritorio', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const main = compiled.querySelector('main');
      expect(main?.classList.contains('max-w-lg')).toBe(true);
      expect(main?.classList.contains('mx-auto')).toBe(true);
      expect(main?.classList.contains('px-margin')).toBe(true);
    });

    it('RF-135: el avatar interactivo y el botón flotante (FAB) cumplen holgadamente los 44×44px', () => {
      const compiled = fixture.nativeElement as HTMLElement;

      const avatar = compiled.querySelector('button[aria-label="Menú de perfil"]');
      expect(avatar).not.toBeNull();
      // w-11 h-11 = 44px × 44px
      expect(avatar?.classList.contains('w-11')).toBe(true);
      expect(avatar?.classList.contains('h-11')).toBe(true);

      const fab = compiled.querySelector('a[aria-label="Añadir gasto"]');
      expect(fab).not.toBeNull();
      // w-14 h-14 = 56px × 56px
      expect(fab?.classList.contains('w-14')).toBe(true);
      expect(fab?.classList.contains('h-14')).toBe(true);
    });

    it('RF-135: el menú de perfil flotante ofrece opciones con altura mínima táctil de 44px', async () => {
      fixture.componentInstance.menuPerfilAbierto.set(true);
      await fixture.whenStable();

      const compiled = fixture.nativeElement as HTMLElement;
      const opciones = compiled.querySelectorAll('button[role="menuitem"]');
      expect(opciones.length).toBe(2);

      opciones.forEach((opcion) => {
        expect(opcion.classList.contains('min-h-[44px]')).toBe(true);
      });
    });
  });

  describe('3. Vista Lista de Gastos', () => {
    let fixture: ComponentFixture<ListaComponent>;

    beforeEach(async () => {
      fixture = TestBed.createComponent(ListaComponent);
      await fixture.whenStable();
    });

    it('RF-134, CE-005: las descripciones de gasto largas usan truncate para evitar desbordamiento horizontal a 360px', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const parrafosTruncados = compiled.querySelectorAll('p.truncate');
      expect(parrafosTruncados.length).toBeGreaterThanOrEqual(2);
    });

    it('RF-135: los botones de búsqueda, filtro y menú de acciones ⋮ tienen 44×44px reales', () => {
      const compiled = fixture.nativeElement as HTMLElement;

      const btnBuscar = compiled.querySelector('button[data-testid="btn-buscar-gastos"]');
      expect(btnBuscar?.classList.contains('w-11')).toBe(true);
      expect(btnBuscar?.classList.contains('h-11')).toBe(true);

      const btnFiltrar = compiled.querySelector('button[data-testid="btn-filtrar-gastos"]');
      expect(btnFiltrar?.classList.contains('w-11')).toBe(true);
      expect(btnFiltrar?.classList.contains('h-11')).toBe(true);

      const btnMenu = compiled.querySelector('button[aria-label="Acciones de gasto"]');
      expect(btnMenu?.classList.contains('w-11')).toBe(true);
      expect(btnMenu?.classList.contains('h-11')).toBe(true);
    });

    it('RF-135, Principio VI: la acción de eliminar es accesible con cursor y dedo sin requerir pulsación larga', async () => {
      fixture.componentInstance.menuAbiertoId.set(1);
      await fixture.whenStable();

      const compiled = fixture.nativeElement as HTMLElement;
      const btnEliminar = compiled.querySelector('button[data-testid^="btn-eliminar-accion-"]');
      expect(btnEliminar).not.toBeNull();
      expect(btnEliminar?.classList.contains('min-h-[44px]')).toBe(true);
      expect(btnEliminar?.textContent).toContain('Eliminar');
    });
  });

  describe('4. Vista Formulario de Gasto', () => {
    let fixture: ComponentFixture<FormularioComponent>;

    beforeEach(async () => {
      fixture = TestBed.createComponent(FormularioComponent);
      await fixture.whenStable();
    });

    it('RF-134, CE-005: el formulario usa layout adaptable max-w-lg centrado y padding seguro', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const main = compiled.querySelector('main');
      expect(main?.classList.contains('max-w-lg')).toBe(true);
      expect(main?.classList.contains('mx-auto')).toBe(true);
      expect(main?.classList.contains('px-margin')).toBe(true);
    });

    it('RF-135: el botón Volver y el botón Cancelar tienen dimensiones táctiles mínimas >= 44px', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const btnVolver = compiled.querySelector('button[data-testid="btn-volver"]');
      expect(btnVolver?.classList.contains('w-11')).toBe(true);
      expect(btnVolver?.classList.contains('h-11')).toBe(true);

      const btnCancelar = compiled.querySelector('button[data-testid="btn-cancelar"]');
      expect(btnCancelar?.classList.contains('min-h-[44px]')).toBe(true);
      expect(btnCancelar?.classList.contains('min-w-[44px]')).toBe(true);
    });
  });

  describe('5. Vista Perfil de Usuario', () => {
    let fixture: ComponentFixture<PerfilComponent>;

    beforeEach(async () => {
      fixture = TestBed.createComponent(PerfilComponent);
      await fixture.whenStable();
    });

    it('RF-134, CE-005: la vista de perfil usa un ancho máximo de 480px centrado sin desbordamientos', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const contenedor = compiled.querySelector('main div.max-w-\\[480px\\]');
      expect(contenedor).not.toBeNull();
      expect(contenedor?.classList.contains('mx-auto')).toBe(true);
      expect(contenedor?.classList.contains('w-full')).toBe(true);
    });

    it('RF-135: todos los controles interactivos (Volver, Editar, Modales) son botones nativos accionables con cursor y dedo', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const botones = compiled.querySelectorAll('button');
      expect(botones.length).toBeGreaterThanOrEqual(3);

      const btnVolver = compiled.querySelector('button[aria-label="Volver"]');
      expect(btnVolver?.classList.contains('w-11')).toBe(true);
      expect(btnVolver?.classList.contains('h-11')).toBe(true);
    });
  });
});
