import { of } from 'rxjs';
import { Component, signal, type Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

import { LandingComponent } from './features/landing/landing.component';
import { PasosInstalacionComponent } from './features/landing/pasos-instalacion/pasos-instalacion.component';
import { LoginComponent } from './features/auth/login.component';
import { RegistroComponent } from './features/auth/registro.component';
import { RevisaCorreoComponent } from './features/auth/revisa-correo/revisa-correo.component';
import { VerificacionComponent } from './features/auth/verificacion/verificacion.component';
import { RecuperacionComponent } from './features/auth/recuperacion/recuperacion.component';
import { NuevaPasswordComponent } from './features/auth/nueva-password/nueva-password.component';
import { DashboardComponent } from './features/movimientos/dashboard/dashboard.component';
import { ListaComponent } from './features/movimientos/lista/lista.component';
import { VacioComponent } from './features/movimientos/lista/vacio.component';
import { BuscadorComponent } from './features/movimientos/lista/buscador.component';
import { FiltrosComponent } from './features/movimientos/filtros/filtros.component';
import { FormularioComponent } from './features/movimientos/formulario/formulario.component';
import { CategoriasComponent } from './features/categorias/categorias.component';
import { CategoriaFormularioComponent } from './features/categorias/formulario/categoria-formulario.component';
import { PerfilComponent } from './features/perfil/perfil.component';
import { ConfirmDialogComponent } from './shared/confirm-dialog/confirm-dialog.component';
import { CambioPasswordModalComponent } from './features/perfil/password/cambio-password-modal.component';
import { BajaCuentaModalComponent } from './features/perfil/baja/baja-cuenta-modal.component';
import { CategoriaMadreSelectorComponent } from './features/categorias/categoria-madre-selector/categoria-madre-selector.component';
import { CategoriaMoverModalComponent } from './features/categorias/modales/categoria-mover-modal.component';
import { VentanaComponent } from './shared/ventana';

@Component({
  standalone: true,
  imports: [FormularioComponent, VentanaComponent],
  template: '<app-ventana titulo="Movimiento"><app-movimiento-formulario /></app-ventana>',
})
class HostFormularioResponsiveComponent {}

import { API_BASE_URL, AuthService } from './core/auth/auth.service';
import { CategoriasService } from './core/categorias.service';
import { MovimientosStore } from './features/movimientos/movimientos.store';
import { CatalogosService } from './core/catalogos.service';
import { PerfilService } from './features/perfil/perfil.service';
import { ConfirmService } from './core/ui/confirm.service';
import { NotificacionService } from './core/ui/notificacion.service';
import { VistaService } from './core/ui/vista.service';
import { InstalacionService } from './core/instalacion/instalacion.service';
import type { ModoInstalacion } from './core/instalacion/detectar-instalacion';
import type { Categoria, CategoriaPropia, Movimiento, TipoMovimiento, UsuarioPerfil } from '@gastos/shared';

describe('T105 · Revisión responsive completa a 360px y 1280px (RF-134, RF-135, CE-005, Principio VI)', () => {
  const usuarioMock: UsuarioPerfil = {
    email: 'responsive@ejemplo.com',
    nombre: 'Ana',
    apellidos: 'García',
    codPais: 'ES',
    codMoneda: 'EUR',
    fechaRegistro: '2026-10-10T12:00:00.000Z',
  };

  const movimientosMock: Movimiento[] = [
    {
      codPublico: '11111111-1111-4111-8111-111111111111',
      dscMovimiento: 'Supermercado semanal completo con texto muy largo para probar truncado responsive',
      valueMovimiento: '142.80',
      codMoneda: 'EUR',
      fechaMovimiento: '2026-10-15',
      tipoMovimiento: 'gasto',
      codCategoria: 20101,
      generadoPorRecurrente: false,
      categoria: {
        codN1: 20000,
        dscN1: 'Alimentación',
        codN2: 20100,
        dscN2: 'Supermercado',
        codN3: 20101,
        dscN3: 'Fruta y verdura',
        codIcono: 1,
        activa: true,
      },
      createdAt: '2026-10-15T12:00:00.000Z',
      updatedAt: '2026-10-15T12:00:00.000Z',
    },
  ];

  const authServiceMock = {
    usuarioActual: signal<UsuarioPerfil | null>(usuarioMock),
    cerrarSesion: vi.fn(),
    iniciarSesion: vi.fn(),
    registrarse: vi.fn(),
  };

  const movimientosStoreMock = {
    movimientos: signal<readonly Movimiento[]>(movimientosMock),
    cargando: signal<boolean>(false),
    listaCargada: signal<boolean>(true),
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
    tipo: signal<TipoMovimiento | null>(null),
    ingresosMes: signal<string>('0.00'),
    gastosMes: signal<string>('142.80'),
    balanceMes: signal<string>('-142.80'),
    ingresosAnio: signal<string>('0.00'),
    gastosAnio: signal<string>('142.80'),
    balanceAnio: signal<string>('-142.80'),
    cargandoResumen: signal<boolean>(false),
    errorResumen: signal<string | null>(null),
    cargarResumen: vi.fn(),
    cargarPrimerBloque: vi.fn(),
    eliminarMovimiento: vi.fn(),
    limpiarFiltros: vi.fn(),
    aplicarFiltros: vi.fn(),
    buscar: vi.fn(),
    limpiarBusqueda: vi.fn(),
    cerrarBuscador: vi.fn(),
  };

  const catalogosServiceMock = {
    categorias: signal([]),
    paises: signal([
      { codPais: 'ES', dscPais: 'España' },
      { codPais: 'MX', dscPais: 'México' },
    ]),
    monedas: signal([{ codMoneda: 'EUR', dscMoneda: 'Euro', simbolo: '€' }]),
    cargando: signal<boolean>(false),
    cargados: signal<boolean>(true),
    errorCarga: signal<string | null>(null),
    cargarCatalogos: vi.fn(),
  };

  const categoriasServiceMock = {
    categoriasPropias: signal<readonly CategoriaPropia[]>([]),
    cargandoPropias: signal(false),
    errorPropias: signal<string | null>(null),
    categoriasFiltros: signal([]),
    categoriasAltaEdicionGastos: signal([]),
    categoriasAltaEdicionIngresos: signal([]),
    todas: signal<readonly (Categoria | CategoriaPropia)[]>([]),
    cargarSistema: vi.fn().mockResolvedValue(undefined),
    cargarPropias: vi.fn().mockResolvedValue([]),
    crear: vi.fn(),
    obtenerRutaCategoria: vi.fn().mockReturnValue(''),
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

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        provideRouter([]),
        { provide: API_BASE_URL, useValue: 'http://localhost:3000/api' },
        { provide: AuthService, useValue: authServiceMock },
        { provide: MovimientosStore, useValue: movimientosStoreMock },
        { provide: CatalogosService, useValue: catalogosServiceMock },
        { provide: CategoriasService, useValue: categoriasServiceMock },
        { provide: ConfirmService, useValue: confirmServiceMock },
        { provide: NotificacionService, useValue: notificacionServiceMock },
        { provide: PerfilService, useValue: perfilServiceMock },
      ],
    });
    await TestBed.compileComponents();
  });

  afterEach(() => {
    const overlays = document.querySelectorAll('.cdk-overlay-container');
    overlays.forEach((o) => (o.innerHTML = ''));
  });

  describe('1. Vista Landing (/)', () => {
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
        expect(boton.classList.contains('min-h-[44px]') || boton.classList.contains('min-h-11') || boton.classList.contains('h-12')).toBe(
          true,
        );
        expect(boton.getAttribute('type')).toBe('button');
      });
    });
  });

  describe('2. Vista Inicio de Sesión (/login)', () => {
    let fixture: ComponentFixture<LoginComponent>;

    beforeEach(async () => {
      fixture = TestBed.createComponent(LoginComponent);
      await fixture.whenStable();
    });

    it('RF-134, CE-005: el contenedor está acotado a max-w-md centrado para 360px y 1280px', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const contenedor = compiled.querySelector('header div.max-w-md');
      expect(contenedor).not.toBeNull();
      expect(contenedor?.classList.contains('mx-auto')).toBe(true);
    });

    it('RF-135: botón de volver tiene min-w-[44px] min-h-[44px] y el botón de acceso tiene altura táctil mínima >= 44px', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const btnVolver = compiled.querySelector('header button[aria-label="Volver"]');
      expect(btnVolver).not.toBeNull();
      expect(btnVolver?.classList.contains('min-w-[44px]') || btnVolver?.classList.contains('min-w-11')).toBe(true);
      expect(btnVolver?.classList.contains('min-h-[44px]') || btnVolver?.classList.contains('min-h-11')).toBe(true);

      const btnSubmit = compiled.querySelector('app-boton button[type="submit"]');
      expect(btnSubmit).not.toBeNull();
      expect(
        btnSubmit?.classList.contains('h-12') || btnSubmit?.classList.contains('min-h-11') || btnSubmit?.classList.contains('min-h-[44px]'),
      ).toBe(true);
    });

    it('RF-135, DESIGN.md §5: el enlace hacia registro tiene objetivo táctil mínimo garantizado >= 44×44px en ambos ejes', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const enlace = compiled.querySelector('a[routerLink="/registro"]');
      expect(enlace).not.toBeNull();
      expect(enlace?.classList.contains('min-h-[44px]') || enlace?.classList.contains('min-h-11')).toBe(true);
      expect(enlace?.classList.contains('min-w-[44px]') || enlace?.classList.contains('min-w-11')).toBe(true);
    });
  });

  describe('3. Vista Registro de Cuenta (/registro)', () => {
    let fixture: ComponentFixture<RegistroComponent>;

    beforeEach(async () => {
      fixture = TestBed.createComponent(RegistroComponent);
      await fixture.whenStable();
    });

    it('RF-134, CE-005: los 7 campos del formulario están organizados en max-w-md centrado sin anchos rígidos', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const cabecera = compiled.querySelector('header div.max-w-md');
      expect(cabecera).not.toBeNull();

      const main = compiled.querySelector('main div.max-w-md');
      expect(main).not.toBeNull();
      expect(main?.classList.contains('w-full')).toBe(true);
      expect(main?.classList.contains('mx-auto')).toBe(true);
    });

    it('RF-135: botón volver tiene min-w-[44px] min-h-[44px] y el botón de crear cuenta tiene >= 44px accesible con cursor y dedo', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const btnVolver = compiled.querySelector('header button[aria-label="Volver"]');
      expect(btnVolver?.classList.contains('min-w-[44px]') || btnVolver?.classList.contains('min-w-11')).toBe(true);
      expect(btnVolver?.classList.contains('min-h-[44px]') || btnVolver?.classList.contains('min-h-11')).toBe(true);

      const btnCrear = compiled.querySelector('app-boton button[type="submit"]');
      expect(btnCrear).not.toBeNull();
      expect(
        btnCrear?.classList.contains('h-12') || btnCrear?.classList.contains('min-h-11') || btnCrear?.classList.contains('min-h-[44px]'),
      ).toBe(true);
    });

    it('RF-135, DESIGN.md §5: el enlace hacia login tiene objetivo táctil mínimo garantizado >= 44×44px en ambos ejes', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const enlace = compiled.querySelector('a[routerLink="/login"]');
      expect(enlace).not.toBeNull();
      expect(enlace?.classList.contains('min-h-[44px]') || enlace?.classList.contains('min-h-11')).toBe(true);
      expect(enlace?.classList.contains('min-w-[44px]') || enlace?.classList.contains('min-w-11')).toBe(true);
    });
  });

  describe('4. Vista Dashboard y Panel Principal (/gastos)', () => {
    let fixture: ComponentFixture<DashboardComponent>;

    beforeEach(async () => {
      fixture = TestBed.createComponent(DashboardComponent);
      await fixture.whenStable();
    });

    it('RF-134, CE-005: la cabecera y el contenido están acotados según móvil y escritorio', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const main = compiled.querySelector('main');
      expect(main?.classList.contains('max-w-lg')).toBe(true);
      expect(main?.classList.contains('lg:max-w-[1440px]')).toBe(true);
      expect(main?.classList.contains('mx-auto')).toBe(true);
      expect(main?.classList.contains('px-4')).toBe(true);
    });

    it('RF-135, T246: el avatar interactivo y el botón flotante (FAB) cumplen las medidas de DESIGN.md', () => {
      const compiled = fixture.nativeElement as HTMLElement;

      const avatar = compiled.querySelector('button[aria-label="Menú de la cuenta"]');
      expect(avatar).not.toBeNull();
      expect(avatar?.classList.contains('w-11')).toBe(true);
      expect(avatar?.classList.contains('h-11')).toBe(true);

      const fab = compiled.querySelector('[data-testid="fab-alta"]') ?? compiled.querySelector('button[aria-label="Añadir movimiento"]');
      expect(fab).not.toBeNull();
      expect(fab?.classList.contains('w-14')).toBe(true);
      expect(fab?.classList.contains('h-14')).toBe(true);
    });

    it('RF-135: el menú de la cuenta ofrece opciones con altura mínima táctil de 44px', async () => {
      fixture.componentInstance.alternarMenuPerfil();
      fixture.detectChanges();
      await fixture.whenStable();

      const opciones = document.querySelectorAll('button[role="menuitem"]');
      expect(opciones.length).toBe(4);

      opciones.forEach((opcion) => {
        expect(opcion.classList.contains('min-h-11')).toBe(true);
      });
    });
  });

  describe('5. Vista Lista de Gastos (/gastos)', () => {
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

      const btnMenu = compiled.querySelector('button[aria-label^="Acciones de"]');
      expect(btnMenu?.classList.contains('w-11')).toBe(true);
      expect(btnMenu?.classList.contains('h-11')).toBe(true);
    });

    it('RF-135, Principio VI: la acción de eliminar es accesible con cursor y dedo sin requerir pulsación larga', async () => {
      fixture.componentInstance.menuAbiertoCodPublico.set('11111111-1111-4111-8111-111111111111');
      await fixture.whenStable();

      const btnEliminar = document.querySelector('button[data-testid^="btn-eliminar-accion-"]');
      expect(btnEliminar).not.toBeNull();
      expect(btnEliminar?.classList.contains('min-h-11')).toBe(true);
      expect(btnEliminar?.textContent).toContain('Eliminar');
    });

    it('RF-041: en estado vacío, búsqueda y filtros están presentes y deshabilitados (visibles pero inactivos)', async () => {
      movimientosStoreMock.estaVacio.set(true);
      await fixture.whenStable();

      const compiled = fixture.nativeElement as HTMLElement;
      const btnBuscar = compiled.querySelector<HTMLButtonElement>(
        'button[data-testid="btn-buscar-gastos"]',
      );
      const btnFiltrar = compiled.querySelector<HTMLButtonElement>(
        'button[data-testid="btn-filtrar-gastos"]',
      );

      expect(btnBuscar).not.toBeNull();
      expect(btnBuscar?.disabled).toBe(true);
      expect(btnFiltrar).not.toBeNull();
      expect(btnFiltrar?.disabled).toBe(true);

      // Restaurar estado
      movimientosStoreMock.estaVacio.set(false);
    });
  });

  describe('6. Componente de Estado Vacío (VacioComponent, RF-040, RF-042)', () => {
    let fixture: ComponentFixture<VacioComponent>;

    beforeEach(async () => {
      fixture = TestBed.createComponent(VacioComponent);
      await fixture.whenStable();
    });

    it('RF-040, RF-042: estado vacío muestra mensaje sin acciones paralelas (el alta se realiza mediante el FAB)', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      expect(compiled.querySelector('[data-testid="estado-vacio-bienvenida"]')).not.toBeNull();
      expect(compiled.querySelector('a')).toBeNull();
    });
  });

  describe('7. Componente Buscador (BuscadorComponent, RF-054)', () => {
    let fixture: ComponentFixture<BuscadorComponent>;

    beforeEach(async () => {
      fixture = TestBed.createComponent(BuscadorComponent);
      await fixture.whenStable();
    });

    it('RF-134, RF-135: contenedor en w-full, input con h-full y botón de cancelar con dimensiones mínimas 44×44px', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const input = compiled.querySelector('input[data-testid="input-buscador"]');
      expect(input).not.toBeNull();
      expect(input?.classList.contains('h-full')).toBe(true);

      const btnCancelar = compiled.querySelector('button[data-testid="btn-cerrar-buscador"]');
      expect(btnCancelar).not.toBeNull();
      expect(btnCancelar?.classList.contains('min-h-[44px]')).toBe(true);
      expect(btnCancelar?.classList.contains('min-w-[44px]')).toBe(true);
    });
  });

  describe('8. Panel de Filtros en Hoja Inferior (FiltrosComponent, RF-055, RF-063, T253)', () => {
    let fixture: ComponentFixture<FiltrosComponent>;

    beforeEach(async () => {
      fixture = TestBed.createComponent(FiltrosComponent);
      await fixture.whenStable();
    });

    it('RF-134, CE-005: la hoja inferior usa max-w-lg mx-auto w-full adaptándose a móvil y escritorio', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const sheet = compiled.querySelector('aside[data-testid="panel-filtros-sheet"]');
      expect(sheet).not.toBeNull();
      expect(sheet?.classList.contains('max-w-lg')).toBe(true);
      expect(sheet?.classList.contains('mx-auto')).toBe(true);
      expect(sheet?.classList.contains('w-full')).toBe(true);
    });

    it('BU-008, DESIGN.md §8.19: en móvil es una hoja inferior (rounded-t-hoja) y desde lg (1024px) un diálogo centrado (rounded-ventana) de 480px sin asa', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const sheet = compiled.querySelector('aside[data-testid="panel-filtros-sheet"]');

      // Móvil (sin prefijo): pegada abajo, radio de hoja superior
      expect(sheet?.classList.contains('bottom-0')).toBe(true);
      expect(sheet?.classList.contains('rounded-t-hoja')).toBe(true);

      // Desde lg: centrada en vertical y horizontal con radio de ventana y max-w-120 (480px)
      expect(sheet?.classList.contains('lg:bottom-auto')).toBe(true);
      expect(sheet?.classList.contains('lg:top-1/2')).toBe(true);
      expect(sheet?.classList.contains('lg:-translate-y-1/2')).toBe(true);
      expect(sheet?.classList.contains('lg:rounded-ventana')).toBe(true);
      expect(sheet?.classList.contains('lg:max-w-120')).toBe(true);

      // Sin asa de arrastre según DESIGN.md §8.9
      const asa = compiled.querySelector('[data-testid="asa-filtros"]');
      expect(asa).toBeNull();
    });

    it('RF-135, T253: botón de cerrar filtros tiene 44×44px, botón de aplicar filtros tiene min-h-12 y campos de fecha usan CampoFechaComponent', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const btnCerrar = compiled.querySelector('button[data-testid="btn-cerrar-filtros"]');
      expect(btnCerrar?.classList.contains('w-11')).toBe(true);
      expect(btnCerrar?.classList.contains('h-11')).toBe(true);

      const campoDesde = compiled.querySelector('app-campo-fecha[data-testid="input-filtro-desde"]');
      expect(campoDesde).not.toBeNull();

      const campoHasta = compiled.querySelector('app-campo-fecha[data-testid="input-filtro-hasta"]');
      expect(campoHasta).not.toBeNull();

      const btnAplicar = compiled.querySelector('button[data-testid="btn-aplicar-filtros"]');
      expect(btnAplicar?.classList.contains('min-h-12')).toBe(true);
    });
  });

  describe('9. Vista Formulario de Movimiento en ventana (T255, DESIGN.md §9.2)', () => {
    let fixture: ComponentFixture<HostFormularioResponsiveComponent>;

    beforeEach(async () => {
      fixture = TestBed.createComponent(HostFormularioResponsiveComponent);
      fixture.detectChanges();
      await fixture.whenStable();
    });

    it('RF-134, CE-005: el formulario usa cuadrícula responsive (1 col en móvil, 2 cols en escritorio) dentro de su ventana', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const rejilla = compiled.querySelector('.grid.grid-cols-1.lg\\:grid-cols-\\[260px_1fr\\]');
      expect(rejilla).toBeTruthy();
    });

    it('RF-135: los botones de acción y el campo de importe tienen dimensiones táctiles mínimas >= 44px', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const btnCancelar = compiled.querySelector('[data-testid="btn-cancelar"]');
      expect(btnCancelar?.classList.contains('min-h-[44px]') || btnCancelar?.classList.contains('min-h-11')).toBe(true);

      const inputImporte = compiled.querySelector('input[data-testid="input-importe"]');
      expect(
        inputImporte?.classList.contains('min-h-11') ||
          inputImporte?.classList.contains('min-h-[44px]') ||
          inputImporte?.classList.contains('h-11'),
      ).toBe(true);
    });
  });

  describe('10. Vista Perfil de Usuario en ventana (T258, DESIGN.md §9.4)', () => {
    let fixture: ComponentFixture<PerfilComponent>;

    beforeEach(async () => {
      fixture = TestBed.createComponent(PerfilComponent);
      await fixture.whenStable();
    });

    it('RF-134, CE-005: la vista de perfil usa dos columnas en escritorio y una en móvil', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const rejilla = compiled.querySelector('.grid.grid-cols-1.lg\\:grid-cols-\\[230px_1fr\\]');
      expect(rejilla).toBeTruthy();
    });

    it('RF-135: todos los controles interactivos son botones nativos accionables con cursor y dedo', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const botones = compiled.querySelectorAll('button');
      expect(botones.length).toBeGreaterThanOrEqual(3);

      const btnEditar = compiled.querySelector('button[data-testid="btn-editar-datos"]');
      expect(btnEditar?.classList.contains('h-11') || btnEditar?.classList.contains('min-h-[44px]')).toBe(true);
    });
  });

  describe('11. Diálogos Modales Superpuestos (RF-095, RF-110, RF-120)', () => {
    it('ConfirmDialogComponent: acotado a max-w-[350px] centrado con botones táctiles >= 44px', async () => {
      const fixtureConfirm = TestBed.createComponent(ConfirmDialogComponent);
      fixtureConfirm.componentRef.setInput('titulo', 'Confirmar eliminación');
      fixtureConfirm.componentRef.setInput('mensaje', '¿Estás seguro?');
      await fixtureConfirm.whenStable();

      const compiled = fixtureConfirm.nativeElement as HTMLElement;
      const dialog = compiled.querySelector('div[role="alertdialog"]');
      expect(
        dialog?.classList.contains('max-w-85') || dialog?.classList.contains('max-w-[350px]'),
      ).toBe(true);
      expect(dialog?.classList.contains('w-full')).toBe(true);

      const botones = compiled.querySelectorAll('app-boton button');
      expect(botones.length).toBe(2);
      botones.forEach((btn) => {
        expect(btn.classList.contains('min-h-[44px]') || btn.classList.contains('min-h-11') || btn.classList.contains('h-12')).toBe(true);
      });
    });

    it('CambioPasswordModalComponent: acotado a max-w-90 con controles táctiles >= 44px', async () => {
      const fixturePass = TestBed.createComponent(CambioPasswordModalComponent);
      await fixturePass.whenStable();

      const compiled = fixturePass.nativeElement as HTMLElement;
      const modal = compiled.querySelector('div[role="dialog"] > div');
      expect(modal?.classList.contains('max-w-90')).toBe(true);

      const btnCerrar = compiled.querySelector('button[data-testid="btn-cerrar-modal-password"]');
      expect(btnCerrar?.classList.contains('w-11')).toBe(true);
      expect(btnCerrar?.classList.contains('h-11')).toBe(true);

      const botones = compiled.querySelectorAll('app-boton button');
      expect(botones.length).toBe(2);
      botones.forEach((btn) => {
        expect(btn.classList.contains('min-h-[44px]') || btn.classList.contains('min-h-11') || btn.classList.contains('h-12')).toBe(true);
      });
    });

    it('BajaCuentaModalComponent: acotado a max-w-90 con advertencia de irreversibilidad y botones >= 44px', async () => {
      const fixtureBaja = TestBed.createComponent(BajaCuentaModalComponent);
      await fixtureBaja.whenStable();

      const compiled = fixtureBaja.nativeElement as HTMLElement;
      const modal = compiled.querySelector('div[role="alertdialog"] > div');
      expect(modal?.classList.contains('max-w-90')).toBe(true);

      const botones = compiled.querySelectorAll('app-boton button');
      expect(botones.length).toBe(2);
      botones.forEach((btn) => {
        expect(btn.classList.contains('min-h-[44px]') || btn.classList.contains('min-h-11') || btn.classList.contains('h-12')).toBe(true);
      });
    });
  });

  describe('12. Pantallas V2/V4: «Mis categorías» (/categorias) y Alta de categoría (/categorias/nueva)', () => {
    it('RF-134, CE-005: CategoriasComponent en ventana con dos columnas en escritorio y controles táctiles >= 44px', async () => {
      const fixtureCats = TestBed.createComponent(CategoriasComponent);
      fixtureCats.detectChanges();
      await fixtureCats.whenStable();

      const compiled = fixtureCats.nativeElement as HTMLElement;
      const rejilla = compiled.querySelector('.grid.grid-cols-1.lg\\:grid-cols-2');
      expect(rejilla).toBeTruthy();

      const btnAltaVacio = compiled.querySelector('button[data-testid="btn-crear-categoria-vacio"]');
      expect(btnAltaVacio).not.toBeNull();
      expect(btnAltaVacio?.classList.contains('min-h-[48px]') || btnAltaVacio?.classList.contains('min-h-11')).toBe(true);
    });

    it('RF-134, CE-005: CategoriaFormularioComponent en ventana con dos columnas en escritorio', async () => {
      const fixtureCatForm = TestBed.createComponent(CategoriaFormularioComponent);
      fixtureCatForm.detectChanges();
      await fixtureCatForm.whenStable();

      const compiled = fixtureCatForm.nativeElement as HTMLElement;
      const rejilla = compiled.querySelector('.grid.grid-cols-1.lg\\:grid-cols-2');
      expect(rejilla).toBeTruthy();
    });
  });

  describe('13. Novedades V3 (T220, CE-005, Principio VI)', () => {
    it('Menú de acciones de movimiento con Editar: opciones con altura mínima de 44px y botón disparador de 44x44px', async () => {
      const fixtureLista = TestBed.createComponent(ListaComponent);
      fixtureLista.detectChanges();
      await fixtureLista.whenStable();

      const compiled = fixtureLista.nativeElement;
      // Botón disparador ⋮
      const btnMenu = compiled.querySelector('button[aria-label^="Acciones de"]');
      expect(btnMenu).not.toBeNull();
      expect(btnMenu.classList.contains('w-11') && btnMenu.classList.contains('h-11')).toBe(true);

      // Abrir menú de acciones
      btnMenu.click();
      fixtureLista.detectChanges();

      const btnEditar = document.querySelector(`[data-testid="btn-editar-accion-${movimientosMock[0].codPublico}"]`);
      expect(btnEditar).not.toBeNull();
      expect(btnEditar?.classList.contains('min-h-11')).toBe(true);
      expect(btnEditar?.classList.contains('w-full')).toBe(true);
    });

    it('Botón de volver arriba: táctil de 44x44px, fijado en aside sin desbordamiento horizontal', async () => {
      const fixtureDash = TestBed.createComponent(DashboardComponent);
      fixtureDash.componentInstance.cabeceraListaVisible.set(false);
      fixtureDash.detectChanges();
      await fixtureDash.whenStable();

      const compiled = fixtureDash.nativeElement;
      const btnVolverArriba = compiled.querySelector('[data-testid="btn-volver-arriba"]');
      expect(btnVolverArriba).not.toBeNull();
      expect(btnVolverArriba.getAttribute('aria-label')).toBe('Volver arriba');
      expect(btnVolverArriba.classList.contains('w-11') && btnVolverArriba.classList.contains('h-11')).toBe(true);

      const aside = compiled.querySelector('aside');
      expect(aside.classList.contains('fixed')).toBe(true);
      expect(aside.classList.contains('right-5')).toBe(true);
    });

    it('Selector de categoría madre en dos pasos: ambos selectores en contenedores de 48px (>= 44px) y ancho completo', async () => {
      const fixtureMadre = TestBed.createComponent(CategoriaMadreSelectorComponent);
      fixtureMadre.componentRef.setInput('categorias', [
        {
          codCategoria: 20000,
          codPadre: null,
          tipoMovimiento: 'gasto',
          nivel: 1,
          dscCategoria: 'Alimentación',
          orden: 1,
          codIcono: 1,
        },
        {
          codCategoria: 20100,
          codPadre: 20000,
          tipoMovimiento: 'gasto',
          nivel: 2,
          dscCategoria: 'Supermercado',
          orden: 1,
          codIcono: null,
        },
      ]);
      fixtureMadre.detectChanges();
      await fixtureMadre.whenStable();

      const compiled = fixtureMadre.nativeElement;
      // Paso 1: Grupo padre
      const selectGrupo = (compiled.querySelector('[data-testid="select-padre-n1"]') ??
        compiled.querySelector('#selector-padre-n1') ??
        compiled.querySelector('#selector-grupo-padre')) as HTMLElement;
      const contenedorPaso1 = selectGrupo.parentElement!;
      expect(contenedorPaso1.classList.contains('h-12')).toBe(true);

      // Elegir grupo para que aparezca paso 2
      fixtureMadre.componentInstance.seleccionarN1(20000);
      fixtureMadre.detectChanges();

      const selectCat = (compiled.querySelector('[data-testid="select-padre-n2"]') ??
        compiled.querySelector('#selector-padre-n2') ??
        compiled.querySelector('#selector-categoria-padre')) as HTMLElement;
      const contenedorPaso2 = selectCat.parentElement!;
      expect(contenedorPaso2.classList.contains('h-12')).toBe(true);
    });

    it('Modal «Mover»: acotado a max-w-85 con selector en dos pasos y botones táctiles >= 44px', async () => {
      const fixtureMover = TestBed.createComponent(CategoriaMoverModalComponent);
      fixtureMover.componentRef.setInput('categoria', {
        codCategoria: 20100,
        codPadre: 20000,
        tipoMovimiento: 'gasto',
        nivel: 2,
        dscCategoria: 'Supermercado',
        orden: 1,
        codIcono: null,
        activo: true,
        esPropia: true,
        tieneMovimientosEnRama: false,
      });
      fixtureMover.detectChanges();
      await fixtureMover.whenStable();

      const compiled = fixtureMover.nativeElement;
      const modal = compiled.querySelector('div[role="dialog"] > div');
      expect(modal.classList.contains('max-w-85')).toBe(true);

      const selectorMadre = compiled.querySelector('[data-testid="selector-madre-mover"]');
      expect(selectorMadre).not.toBeNull();

      const btnCancelar = compiled.querySelector('[data-testid="btn-cancelar-mover"] button') as HTMLButtonElement | null;
      expect(btnCancelar?.classList.contains('min-h-[44px]') || btnCancelar?.classList.contains('min-h-11') || btnCancelar?.classList.contains('h-12')).toBe(true);
    });

    it('Árbol de «Mis categorías»: chevron y botón ⋮ de 44x44px en estado plegado y desplegado, sin sangrado', async () => {
      const catN1: CategoriaPropia = {
        codCategoria: 10000001,
        codPadre: null,
        tipoMovimiento: 'gasto',
        nivel: 1,
        dscCategoria: 'Tiendas',
        orden: 1,
        codIcono: 1,
        activo: true,
        tieneMovimientosEnRama: true,
        tieneRecurrentesEnRama: false,
      };
      const catN2: CategoriaPropia = {
        codCategoria: 10000002,
        codPadre: 10000001,
        tipoMovimiento: 'gasto',
        nivel: 2,
        dscCategoria: 'Perfumería',
        orden: 1,
        codIcono: null,
        activo: true,
        tieneMovimientosEnRama: false,
        tieneRecurrentesEnRama: false,
      };
      categoriasServiceMock.categoriasPropias.set([catN1, catN2]);
      categoriasServiceMock.todas.set([catN1, catN2]);

      try {
        const fixtureCats = TestBed.createComponent(CategoriasComponent);
        fixtureCats.detectChanges();
        await fixtureCats.whenStable();

        const compiled = fixtureCats.nativeElement as HTMLElement;
        const btnVolver = compiled.querySelector('[data-testid="btn-volver-categorias"]');
        if (btnVolver) {
          expect(btnVolver.classList.contains('w-11') && btnVolver.classList.contains('h-11')).toBe(true);
        }

        // Estado plegado: chevron y botón ⋮ de la fila N1 miden 44x44px (w-11 h-11)
        const btnChevron = compiled.querySelector('[data-testid="btn-chevron"]') as HTMLButtonElement;
        const btnMenu = compiled.querySelector('[data-testid="btn-menu-acciones"]') as HTMLButtonElement;
        expect(btnChevron).toBeTruthy();
        expect(btnChevron.classList.contains('w-11') && btnChevron.classList.contains('h-11')).toBe(true);
        expect(btnMenu).toBeTruthy();
        expect(btnMenu.classList.contains('w-11') && btnMenu.classList.contains('h-11')).toBe(true);

        // Desplegar N1
        btnChevron.click();
        fixtureCats.detectChanges();

        // Estado desplegado: fila N2 aparece sin sangrado (sin pl- o ml- de 46px) y con botón ⋮ de 44x44px
        const filaN2 = compiled.querySelector('[data-testid="fila-categoria-10000002"]') as HTMLElement;
        expect(filaN2).toBeTruthy();
        expect(filaN2.classList.contains('pl-[46px]')).toBe(false);
        expect(filaN2.classList.contains('ml-[46px]')).toBe(false);

        const botonesMenu = compiled.querySelectorAll('[data-testid="btn-menu-acciones"]');
        expect(botonesMenu.length).toBe(2);
        botonesMenu.forEach((btn) => {
          expect(btn.classList.contains('w-11') && btn.classList.contains('h-11')).toBe(true);
        });
      } finally {
        categoriasServiceMock.categoriasPropias.set([]);
        categoriasServiceMock.todas.set([]);
      }
    });
  });

  describe('8. Pantallas públicas V7 y ausencia de pie con sesión (T346, RF-237, DESIGN.md §8.28, §8.29, §9.5, §9.6)', () => {
    it('la pantalla principal (sesión iniciada) nunca muestra el pie público (T346, RF-237)', async () => {
      const fixtureDash = TestBed.createComponent(DashboardComponent);
      fixtureDash.detectChanges();
      await fixtureDash.whenStable();

      const el = fixtureDash.nativeElement as HTMLElement;
      expect(el.querySelector('app-pie-publico')).toBeNull();
      expect(el.querySelector('[data-testid="pie-publico"]')).toBeNull();
    });
  });
});

describe('T346 · Pantallas públicas V7 en móvil (360 px) y escritorio (1024 y 1280 px)', () => {
  let mockEsEscritorio: ReturnType<typeof signal<boolean>>;
  let mockModo: ReturnType<typeof signal<ModoInstalacion>>;

  beforeEach(async () => {
    mockEsEscritorio = signal(false);
    mockModo = signal<ModoInstalacion>('pasos-android');

    await TestBed.configureTestingModule({
      imports: [
        LandingComponent,
        PasosInstalacionComponent,
        LoginComponent,
        RegistroComponent,
        RevisaCorreoComponent,
        VerificacionComponent,
        RecuperacionComponent,
        NuevaPasswordComponent,
      ],
      providers: [
        provideRouter([]),
        { provide: VistaService, useValue: { esEscritorio: mockEsEscritorio } },
        {
          provide: InstalacionService,
          useValue: { modo: mockModo, instalar: vi.fn().mockResolvedValue(undefined) },
        },
        { provide: API_BASE_URL, useValue: 'http://localhost:3000/api' },
        {
          provide: AuthService,
          useValue: {
            usuarioActual: signal(null),
            iniciarSesion: vi.fn(),
            registrarse: vi.fn(),
            limpiarSesion: vi.fn(),
          },
        },
        {
          provide: CatalogosService,
          useValue: {
            paises: signal([{ codPais: 'ES', dscPais: 'España' }]),
            monedas: signal([{ codMoneda: 'EUR', dscMoneda: 'Euro', simbolo: '€' }]),
            cargados: signal(true),
            errorCarga: signal(null),
            cargarCatalogos: vi.fn(),
          },
        },
      ],
    }).compileComponents();
  });

  it('portada a 360 px (móvil) y a 1024/1280 px (escritorio): botón de instalar a 24 px, 40 px sobre ilustración y pie adaptado (§9.5, §8.28)', () => {
    const fixture = TestBed.createComponent(LandingComponent);

    // 360 px (móvil)
    mockEsEscritorio.set(false);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('main')?.className).toContain('pt-10');
    expect(el.querySelector('[data-testid="boton-instalar"] button')?.className).toContain('min-h-11');
    expect(el.querySelector('[data-testid="pie-publico-texto"]')?.textContent?.trim()).toBe(
      '© 2026 Jesús Pérez Algaba • Punto Claro',
    );

    // 1024 y 1280 px (escritorio)
    mockEsEscritorio.set(true);
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="portada-contenedor"]')?.className).toContain('lg:max-w-360');
    expect(el.querySelector('[data-testid="pie-publico-texto"]')?.textContent?.trim()).toBe(
      '© 2026 Jesús Pérez Algaba • Proyecto académico Punto Claro',
    );
  });

  it('pasos de instalación a 360 px (alto natural móvil) y 1024/1280 px (480 px escritorio) (§8.29)', () => {
    const fixture = TestBed.createComponent(PasosInstalacionComponent);
    fixture.detectChanges();

    const dialogo = (fixture.nativeElement as HTMLElement).querySelector('[role="dialog"]') as HTMLElement;
    expect(dialogo.className).toContain('max-h-dvh');
    expect(dialogo.className).toContain('lg:max-w-120');

    const btnEntendido = (fixture.nativeElement as HTMLElement).querySelector(
      '[data-testid="boton-entendido"] button',
    ) as HTMLElement;
    expect(btnEntendido.className).toContain('min-h-11');
  });

  it('inicio de sesión y alta a 360 px y 1024/1280 px: pie fuera de la caja de escritorio y adaptado (§9.6, §8.28)', () => {
    const componentes: readonly Type<unknown>[] = [LoginComponent, RegistroComponent];
    for (const comp of componentes) {
      const fixture = TestBed.createComponent(comp);

      mockEsEscritorio.set(false);
      fixture.detectChanges();
      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('[data-testid="pie-publico-texto"]')?.textContent?.trim()).toBe(
        '© 2026 Jesús Pérez Algaba • Punto Claro',
      );

      mockEsEscritorio.set(true);
      fixture.detectChanges();
      expect(el.querySelector('[data-testid="pie-publico-texto"]')?.textContent?.trim()).toBe(
        '© 2026 Jesús Pérez Algaba • Proyecto académico Punto Claro',
      );
      const pie = el.querySelector('app-pie-publico footer');
      expect(el.querySelector('.lg\\:bg-tarjeta')?.contains(pie ?? null)).toBe(false);
    }
  });

  it('T406 · inicio de sesión con avisos y las cuatro pantallas nuevas de V8 a 360, 1024 y 1280 px con su pie', () => {
    // Login con avisos de V8
    window.history.replaceState({ passwordCambiada: true }, '', '/login');
    const fixtureLogin = TestBed.createComponent(LoginComponent);
    fixtureLogin.componentInstance.estadoVerificacion.set({
      estado: 'sin-verificar',
      correo: 'ana@ejemplo.es',
    });

    for (const escritorio of [false, true]) {
      mockEsEscritorio.set(escritorio);
      fixtureLogin.detectChanges();
      const el = fixtureLogin.nativeElement as HTMLElement;
      expect(el.querySelector('[data-testid="aviso-password-cambiada"]')).not.toBeNull();
      expect(el.querySelector('[data-testid="aviso-sin-verificar"]')).not.toBeNull();
      expect(el.querySelector('app-pie-publico')).not.toBeNull();
    }

    // Pantallas nuevas de V8
    window.history.replaceState({ email: 'ana@ejemplo.es' }, '', '/revisa-tu-correo');
    const pantallas: readonly Type<unknown>[] = [
      RevisaCorreoComponent,
      VerificacionComponent,
      RecuperacionComponent,
      NuevaPasswordComponent,
    ];

    for (const comp of pantallas) {
      const fixture = TestBed.createComponent(comp);
      for (const escritorio of [false, true]) {
        mockEsEscritorio.set(escritorio);
        fixture.detectChanges();
        const el = fixture.nativeElement as HTMLElement;
        expect(el.querySelector('[data-testid="pantalla-acceso"]')).not.toBeNull();
        expect(el.querySelector('main > div')?.className).toContain('lg:max-w-[420px]');
        expect(el.querySelector('app-pie-publico')).not.toBeNull();
        const pie = el.querySelector('app-pie-publico footer');
        expect(el.querySelector('.lg\\:bg-tarjeta')?.contains(pie ?? null)).toBe(false);
      }
    }

    window.history.replaceState(null, '', '/');
  });
});
