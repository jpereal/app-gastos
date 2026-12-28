import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';

import type { Movimiento, UsuarioPerfil } from '@gastos/shared';

import { App } from './app.component';
import { routes } from './app.routes';
import { sesionGuard } from './core/auth/sesion.guard';
import { sinSesionGuard } from './core/auth/sin-sesion.guard';
import { AuthService } from './core/auth/auth.service';
import { ConfirmService } from './core/ui/confirm.service';
import { NotificacionService } from './core/ui/notificacion.service';
import { VistaService } from './core/ui/vista.service';
import { DashboardComponent } from './features/movimientos/dashboard/dashboard.component';

const PERFIL_PRUEBA: UsuarioPerfil = {
  email: 'ana@ejemplo.es',
  nombre: 'Ana',
  apellidos: 'García',
  codPais: 'ESP',
  codMoneda: 'EUR',
  fechaRegistro: '2026-03-01',
};

const MOVIMIENTO_GASTO_PRUEBA: Movimiento = {
  codPublico: '11111111-1111-1111-1111-111111111111',
  tipoMovimiento: 'gasto',
  valueMovimiento: '45.50',
  codMoneda: 'EUR',
  dscMovimiento: 'Compra supermercado',
  fechaMovimiento: '2026-03-10',
  codCategoria: 101,
  generadoPorRecurrente: false,
  categoria: {
    codN1: 1,
    dscN1: 'Hogar',
    codN2: 101,
    dscN2: 'Alimentación',
    codN3: null,
    dscN3: null,
    codIcono: 1,
    activa: true,
  },
  createdAt: '2026-03-10T10:00:00.000Z',
  updatedAt: '2026-03-10T10:00:00.000Z',
};

const MOVIMIENTO_INGRESO_PRUEBA: Movimiento = {
  codPublico: '22222222-2222-2222-2222-222222222222',
  tipoMovimiento: 'ingreso',
  valueMovimiento: '1200.00',
  codMoneda: 'EUR',
  dscMovimiento: 'Nómina marzo',
  fechaMovimiento: '2026-03-01',
  codCategoria: 201,
  generadoPorRecurrente: false,
  categoria: {
    codN1: 2,
    dscN1: 'Ingresos del trabajo',
    codN2: 201,
    dscN2: 'Nómina',
    codN3: null,
    dscN3: null,
    codIcono: 2,
    activa: true,
  },
  createdAt: '2026-03-01T10:00:00.000Z',
  updatedAt: '2026-03-01T10:00:00.000Z',
};

describe('Rutas de acceso (T051)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    TestBed.inject(AuthService).limpiarSesion();
  });

  it('declara rutas perezosas con loadComponent para landing, login y registro', () => {
    const rutasPrincipales = routes.filter((r) => r.path !== '**' && !r.redirectTo);
    expect(rutasPrincipales.length).toBeGreaterThanOrEqual(3);
    for (const ruta of rutasPrincipales) {
      expect(typeof ruta.loadComponent).toBe('function');
    }
  });

  it('navega a la landing por defecto y muestra nombre y propósito (RF-001, RF-002)', async () => {
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(App);
    await router.navigateByUrl('/');
    await fixture.whenStable();

    const html = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(html).toContain('Punto Claro');
    expect(html).toContain('Sabes en qué se te va el dinero');
    expect(html).toContain('Crear cuenta');
    expect(html).toContain('Iniciar sesión');
  });

  it('navega entre landing, login y registro (RF-003)', async () => {
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(App);

    await router.navigateByUrl('/login');
    await fixture.whenStable();
    expect(router.url).toBe('/login');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Hola de nuevo');

    await router.navigateByUrl('/registro');
    await fixture.whenStable();
    expect(router.url).toBe('/registro');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Crea tu cuenta');

    await router.navigateByUrl('/instalar-aplicacion');
    await fixture.whenStable();
    expect(router.url).toBe('/login');

    await router.navigateByUrl('/');
    await fixture.whenStable();
    expect(router.url).toBe('/');
  });

  it('navega a /instalar como ventana hija de la portada y vuelve a / al cerrar o ir atrás (T345, RF-234, RF-235)', async () => {
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(App);

    await router.navigateByUrl('/instalar');
    await fixture.whenStable();
    expect(router.url).toBe('/instalar');

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('app-landing')).not.toBeNull();
    expect(el.querySelector('app-pasos-instalacion')).not.toBeNull();
    expect(el.textContent).toContain('Instalar Punto Claro');

    const btnEntendido = el.querySelector('[data-testid="boton-entendido"] button') as HTMLButtonElement;
    btnEntendido.click();
    await fixture.whenStable();

    expect(router.url).toBe('/');
    expect(el.querySelector('app-landing')).not.toBeNull();
    expect(el.querySelector('app-pasos-instalacion')).toBeNull();
  });

  it('navega a /descubre sin sesión y ya no existe /demo (T434, RF-263)', async () => {
    const playSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockImplementation(() => Promise.resolve());
    const pauseSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'pause')
      .mockImplementation(() => undefined);

    try {
      const router = TestBed.inject(Router);
      const fixture = TestBed.createComponent(App);

      await router.navigateByUrl('/descubre');
      await fixture.whenStable();
      expect(router.url).toBe('/descubre');

      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('app-descubre')).not.toBeNull();
      expect(el.textContent).toContain('Descubre Punto Claro');

      await router.navigateByUrl('/demo');
      await fixture.whenStable();
      expect(router.url).toBe('/');
    } finally {
      playSpy.mockRestore();
      pauseSpy.mockRestore();
    }
  });

  it('redirige una dirección inexistente a la portada (T345)', async () => {
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(App);

    await router.navigateByUrl('/ruta-inexistente');
    await fixture.whenStable();

    expect(router.url).toBe('/');
    expect((fixture.nativeElement as HTMLElement).querySelector('app-landing')).not.toBeNull();
  });

  it('declara la ruta movimientos/:codPublico como hija protegida por sesionGuard (C2, T080, T242, RF-136, RF-194)', () => {
    const rutaDiseno = routes.find(
      (r) => r.path === '' && Array.isArray(r.children) && r.canActivate?.includes(sesionGuard),
    );
    expect(rutaDiseno).toBeDefined();
    expect(rutaDiseno?.canActivate?.length).toBeGreaterThan(0);

    const rutaDetalle = rutaDiseno?.children?.find((r) => r.path === 'movimientos/:codPublico');
    expect(rutaDetalle).toBeDefined();
    expect(typeof rutaDetalle?.loadComponent).toBe('function');
  });

  it('declara la ruta movimientos/:codPublico/editar como hija protegida por sesionGuard (T204, T242, RF-180, RF-194)', () => {
    const rutaDiseno = routes.find(
      (r) => r.path === '' && Array.isArray(r.children) && r.canActivate?.includes(sesionGuard),
    );
    const rutaEdicion = rutaDiseno?.children?.find((r) => r.path === 'movimientos/:codPublico/editar');
    expect(rutaEdicion).toBeDefined();
    expect(typeof rutaEdicion?.loadComponent).toBe('function');
  });

  it('declara la ruta categorias con carga perezosa como hija protegida por sesionGuard (T166, T242, RF-035, RF-197)', () => {
    const rutaDiseno = routes.find(
      (r) => r.path === '' && Array.isArray(r.children) && r.canActivate?.includes(sesionGuard),
    );
    const rutaCategorias = rutaDiseno?.children?.find((r) => r.path === 'categorias');
    expect(rutaCategorias).toBeDefined();
    expect(typeof rutaCategorias?.loadComponent).toBe('function');
  });

  it('declara las cuatro rutas nuevas de la V8 con sus guardianes exactos (T406, RF-242, RF-262)', () => {
    const revisa = routes.find((r) => r.path === 'revisa-tu-correo');
    const recuperarPeticion = routes.find((r) => r.path === 'recuperar-contrasena');
    const verificar = routes.find((r) => r.path === 'verificar');
    const recuperar = routes.find((r) => r.path === 'recuperar');

    expect(revisa?.canActivate).toContain(sinSesionGuard);
    expect(recuperarPeticion?.canActivate).toContain(sinSesionGuard);
    expect(verificar).toBeDefined();
    expect(verificar?.canActivate).toBeUndefined();
    expect(recuperar).toBeDefined();
    expect(recuperar?.canActivate).toBeUndefined();
  });

  it('sin sesión, las rutas de verificación y recuperación navegan a sus pantallas (T406)', async () => {
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(App);

    await router.navigateByUrl('/recuperar-contrasena');
    await fixture.whenStable();
    expect(router.url).toBe('/recuperar-contrasena');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Recupera tu contraseña');

    await router.navigateByUrl('/verificar');
    await fixture.whenStable();
    expect(router.url).toBe('/verificar');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Este enlace ya no vale');

    await router.navigateByUrl('/recuperar');
    await fixture.whenStable();
    expect(router.url).toBe('/recuperar');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Este enlace ya no vale');

    await router.navigateByUrl('/revisa-tu-correo', { state: { email: 'ana@ejemplo.es' } });
    await fixture.whenStable();
    expect(router.url).toBe('/revisa-tu-correo');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Revisa tu correo');
  });
});

describe('Ruta de diseño con ventanas (T242, RF-193, RF-194, RF-197, RF-198, D-41)', () => {
  let router: Router;
  let authService: AuthService;
  let httpMock: HttpTestingController;

  function responderPeticionesPendientes(): void {
    const peticiones = httpMock.match(() => true);
    for (const req of peticiones) {
      if (req.request.url.includes('/resumen')) {
        req.flush({ codMoneda: 'EUR', periodos: [] });
      } else if (req.request.url.includes('/paises')) {
        req.flush([]);
      } else if (req.request.url.includes('/monedas')) {
        req.flush([]);
      } else if (req.request.url.includes('/categorias')) {
        req.flush([]);
      } else if (req.request.url.includes('/usuarios/me') || req.request.url.includes('/perfil')) {
        req.flush(PERFIL_PRUEBA);
      } else if (req.request.url.includes('11111111')) {
        req.flush(MOVIMIENTO_GASTO_PRUEBA);
      } else if (req.request.url.includes('22222222')) {
        req.flush(MOVIMIENTO_INGRESO_PRUEBA);
      } else if (req.request.url.includes('/recurrentes')) {
        req.flush([]);
      } else if (req.request.url.includes('/movimientos')) {
        req.flush({ datos: [], siguienteCursor: null });
      } else {
        req.flush({});
      }
    }
  }

  const mockEsEscritorio = signal<boolean>(false);

  beforeEach(async () => {
    mockEsEscritorio.set(false);
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter(routes),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: VistaService,
          useValue: {
            esEscritorio: mockEsEscritorio,
          },
        },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    authService = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
    authService.establecerUsuario(PERFIL_PRUEBA);
  });

  afterEach(() => {
    responderPeticionesPendientes();
    httpMock.verify();
  });

  it('cumple el árbol de rutas de plan.md §2.3 con todas las ventanas hijas', () => {
    const rutaDiseno = routes.find(
      (r) => r.path === '' && Array.isArray(r.children) && r.canActivate?.includes(sesionGuard),
    );
    expect(rutaDiseno).toBeDefined();
    expect(rutaDiseno?.canActivate?.length).toBeGreaterThan(0);
    expect(typeof rutaDiseno?.loadComponent).toBe('function');

    const pathsHijos = (rutaDiseno?.children ?? []).map((c) => c.path);
    expect(pathsHijos).toContain('movimientos');
    expect(pathsHijos).toContain('movimientos/nuevo');
    expect(pathsHijos).toContain('movimientos/:codPublico/editar');
    expect(pathsHijos).toContain('movimientos/:codPublico');
    expect(pathsHijos).toContain('perfil');
    expect(pathsHijos).toContain('categorias');
    expect(pathsHijos).toContain('categorias/nueva');
    expect(pathsHijos).toContain('recurrentes');
    expect(pathsHijos).toContain('recurrentes/nuevo');
    expect(pathsHijos).toContain('recurrentes/:codPublico/editar');

    const rutaRecurrentesNuevo = rutaDiseno?.children?.find(
      (c) => c.path === 'recurrentes/nuevo',
    );
    const rutaRecurrentesEditar = rutaDiseno?.children?.find(
      (c) => c.path === 'recurrentes/:codPublico/editar',
    );
    expect(rutaRecurrentesNuevo?.canDeactivate?.length).toBeGreaterThan(0);
    expect(rutaRecurrentesEditar?.canDeactivate?.length).toBeGreaterThan(0);
  });

  it('la pantalla principal no se destruye al abrir o cerrar una ventana (RF-193, RF-194)', async () => {
    const fixture = TestBed.createComponent(App);
    await router.navigateByUrl('/movimientos');
    await fixture.whenStable();
    responderPeticionesPendientes();

    expect(router.url).toBe('/movimientos');
    expect(fixture.nativeElement.querySelector('app-ventana')).toBeNull();

    const elementoDashboardAntes = fixture.nativeElement.querySelector('app-dashboard');
    expect(elementoDashboardAntes).toBeTruthy();
    const instanciaDashboardAntes = fixture.debugElement.query(
      By.directive(DashboardComponent),
    ).componentInstance;

    // Abre la ventana de alta
    await router.navigateByUrl('/movimientos/nuevo');
    await fixture.whenStable();
    responderPeticionesPendientes();

    expect(router.url).toBe('/movimientos/nuevo');
    expect(fixture.nativeElement.querySelector('app-dashboard')).toBe(elementoDashboardAntes);
    expect(
      fixture.debugElement.query(By.directive(DashboardComponent)).componentInstance,
    ).toBe(instanciaDashboardAntes);
    expect(fixture.nativeElement.querySelector('app-ventana')).toBeTruthy();

    // Cierra la ventana volviendo a /movimientos
    await router.navigateByUrl('/movimientos');
    await fixture.whenStable();
    responderPeticionesPendientes();

    expect(router.url).toBe('/movimientos');
    expect(fixture.nativeElement.querySelector('app-dashboard')).toBe(elementoDashboardAntes);
    expect(
      fixture.debugElement.query(By.directive(DashboardComponent)).componentInstance,
    ).toBe(instanciaDashboardAntes);
    expect(fixture.nativeElement.querySelector('app-ventana')).toBeNull();
  });

  it('abrir directamente una dirección muestra la pantalla principal con la ventana encima (RF-194, RF-197)', async () => {
    const fixture = TestBed.createComponent(App);
    await router.navigateByUrl('/perfil');
    await fixture.whenStable();
    responderPeticionesPendientes();
    await fixture.whenStable();

    expect(router.url).toBe('/perfil');
    // La pantalla principal sigue detrás
    expect(fixture.nativeElement.querySelector('app-dashboard')).toBeTruthy();
    // La ventana modal está encima
    const ventana = fixture.nativeElement.querySelector('app-ventana');
    expect(ventana).toBeTruthy();
    expect(ventana.textContent).toContain('Mi perfil');
  });

  it('el control de cerrar de la ventana navega a /movimientos (RF-194)', async () => {
    const fixture = TestBed.createComponent(App);
    await router.navigateByUrl('/categorias');
    await fixture.whenStable();
    responderPeticionesPendientes();
    await fixture.whenStable();

    expect(router.url).toBe('/categorias');
    const ventana = fixture.nativeElement.querySelector('app-ventana');
    expect(ventana).toBeTruthy();

    const btnCerrar = ventana.querySelector('button[aria-label="Cerrar"]') as HTMLButtonElement;
    expect(btnCerrar).toBeTruthy();

    btnCerrar.click();
    await fixture.whenStable();
    responderPeticionesPendientes();
    await fixture.whenStable();

    expect(router.url).toBe('/movimientos');
    expect(fixture.nativeElement.querySelector('app-ventana')).toBeNull();
  });

  it('en categorias/nueva el control de volver navega a /categorias (RF-198)', async () => {
    const fixture = TestBed.createComponent(App);
    await router.navigateByUrl('/categorias/nueva');
    await fixture.whenStable();
    responderPeticionesPendientes();
    await fixture.whenStable();

    expect(router.url).toBe('/categorias/nueva');
    const ventana = fixture.nativeElement.querySelector('app-ventana');
    expect(ventana).toBeTruthy();

    const btnVolver = ventana.querySelector(
      'button[aria-label="Volver a Mis categorías"]',
    ) as HTMLButtonElement;
    expect(btnVolver).toBeTruthy();

    btnVolver.click();
    await fixture.whenStable();
    responderPeticionesPendientes();
    await fixture.whenStable();

    expect(router.url).toBe('/categorias');
  });

  it('la ventana de movimiento muestra el título exacto según DESIGN.md §9.2 en su cabecera (H-04, H-08)', async () => {
    const fixture = TestBed.createComponent(App);

    const tituloCabecera = (): string | undefined => {
      const ventana = fixture.nativeElement.querySelector('app-ventana');
      return ventana?.querySelector('header h2')?.textContent?.trim();
    };

    // 1. Alta de gasto (DESIGN.md §9.2: «Nuevo gasto»)
    await router.navigateByUrl('/movimientos/nuevo');
    await fixture.whenStable();
    responderPeticionesPendientes();
    await fixture.whenStable();
    expect(tituloCabecera()).toBe('Nuevo gasto');

    // Cierra hacia /movimientos
    await router.navigateByUrl('/movimientos');
    await fixture.whenStable();
    responderPeticionesPendientes();
    await fixture.whenStable();

    // 2. Alta de ingreso (DESIGN.md §9.2: «Nuevo ingreso»)
    await router.navigateByUrl('/movimientos/nuevo?tipo=ingreso');
    await fixture.whenStable();
    responderPeticionesPendientes();
    await fixture.whenStable();
    expect(tituloCabecera()).toBe('Nuevo ingreso');

    // 3. Detalle de gasto (DESIGN.md §9.2: «Detalle de gasto»)
    await router.navigateByUrl('/movimientos/11111111-1111-1111-1111-111111111111');
    await fixture.whenStable();
    responderPeticionesPendientes();
    await new Promise((r) => setTimeout(r, 50));
    await fixture.whenStable();
    expect(tituloCabecera()).toBe('Detalle de gasto');

    // 4. Edición de gasto (DESIGN.md §9.2: «Editar gasto»)
    await router.navigateByUrl('/movimientos/11111111-1111-1111-1111-111111111111/editar');
    await fixture.whenStable();
    responderPeticionesPendientes();
    await new Promise((r) => setTimeout(r, 50));
    await fixture.whenStable();
    expect(tituloCabecera()).toBe('Editar gasto');

    // 5. Detalle de ingreso (DESIGN.md §9.2: «Detalle de ingreso»)
    await router.navigateByUrl('/movimientos/22222222-2222-2222-2222-222222222222');
    await fixture.whenStable();
    responderPeticionesPendientes();
    await new Promise((r) => setTimeout(r, 50));
    await fixture.whenStable();
    expect(tituloCabecera()).toBe('Detalle de ingreso');

    // 6. Edición de ingreso (DESIGN.md §9.2: «Editar ingreso»)
    await router.navigateByUrl('/movimientos/22222222-2222-2222-2222-222222222222/editar');
    await fixture.whenStable();
    responderPeticionesPendientes();
    await new Promise((r) => setTimeout(r, 50));
    await fixture.whenStable();
    expect(tituloCabecera()).toBe('Editar ingreso');
  });

  it('al intentar salir con cambios sin guardar y elegir «Seguir editando», la ventana y el formulario siguen vivos con sus datos (H-07, RF-193, RF-196, CE-012)', async () => {
    const fixture = TestBed.createComponent(App);
    const confirmService = TestBed.inject(ConfirmService);

    await router.navigateByUrl('/movimientos/nuevo');
    await fixture.whenStable();
    responderPeticionesPendientes();
    await fixture.whenStable();

    const ventana = fixture.nativeElement.querySelector('app-ventana');
    expect(ventana).toBeTruthy();

    const dashboardEl = fixture.debugElement.query(By.directive(DashboardComponent));
    const dashboardInstancia = dashboardEl.componentInstance as DashboardComponent;
    const compActivo = dashboardInstancia.componenteActivo() as {
      tieneCambiosSinGuardar?: () => boolean;
      form?: { patchValue: (v: unknown) => void; getRawValue: () => { dscMovimiento: string } };
    };
    expect(compActivo).toBeTruthy();

    // Simula cambios sin guardar en el componente activo
    compActivo.tieneCambiosSinGuardar = () => true;
    compActivo.form?.patchValue({ dscMovimiento: 'Cena con amigos' });

    // El usuario tiene el diálogo de confirmación pendiente (H-10)
    let resolverConfirmacion!: (valor: boolean) => void;
    const promesaConfirmar = new Promise<boolean>((resolve) => {
      resolverConfirmacion = resolve;
    });
    const spyConfirmar = vi.spyOn(confirmService, 'confirmar').mockReturnValue(promesaConfirmar);

    // Intenta salir hacia /movimientos mediante el botón de cerrar
    const btnCerrar = ventana.querySelector('button[aria-label="Cerrar"]') as HTMLButtonElement;
    expect(btnCerrar).toBeTruthy();
    btnCerrar.click();

    // En zoneless, ejecuta un ciclo de detección de cambios mientras la confirmación sigue abierta
    fixture.detectChanges();

    // Mientras se pregunta, la ventana y el componente siguen vivos (H-07, H-10)
    expect(fixture.nativeElement.querySelector('app-ventana')).toBeTruthy();
    expect(dashboardInstancia.componenteActivo()).toBe(compActivo);

    // Ahora el usuario elige «Seguir editando» (resuelve false)
    resolverConfirmacion(false);
    await fixture.whenStable();
    responderPeticionesPendientes();
    await fixture.whenStable();

    // Se preguntó la confirmación
    expect(spyConfirmar).toHaveBeenCalledWith({
      titulo: '¿Descartar los cambios?',
      mensaje: 'Lo que has escrito no se guardará.',
      textoConfirmar: 'Descartar',
      textoCancelar: 'Seguir editando',
      tipo: 'normal',
    });

    // La URL y la ventana siguen intactas
    expect(router.url).toBe('/movimientos/nuevo');
    const ventanaDespues = fixture.nativeElement.querySelector('app-ventana');
    expect(ventanaDespues).toBeTruthy();

    // La instancia del componente es exactamente la misma y no fue recreada
    const compDespues = dashboardInstancia.componenteActivo();
    expect(compDespues).toBe(compActivo);
    expect(compActivo.form?.getRawValue().dscMovimiento).toBe('Cena con amigos');
  });

  it('en escritorio, al abrir el alta de gasto el foco inicial entra en el primer campo editable (H-05, DESIGN.md §8.9)', async () => {
    mockEsEscritorio.set(true);
    const fixture = TestBed.createComponent(App);
    await router.navigateByUrl('/movimientos');
    await fixture.whenStable();
    responderPeticionesPendientes();
    await fixture.whenStable();

    await router.navigateByUrl('/movimientos/nuevo');
    await fixture.whenStable();
    responderPeticionesPendientes();
    await fixture.whenStable();

    const campoImporte = fixture.nativeElement.querySelector('#campo-importe');
    expect(campoImporte).toBeTruthy();
    expect(document.activeElement).toBe(campoImporte);
  });

  it('abrir /recurrentes y /recurrentes/nuevo directamente muestra la pantalla principal con la ventana (T298, RF-217, D-41)', async () => {
    const fixture = TestBed.createComponent(App);
    await router.navigateByUrl('/recurrentes');
    await fixture.whenStable();
    responderPeticionesPendientes();
    await fixture.whenStable();

    expect(router.url).toBe('/recurrentes');
    expect(fixture.nativeElement.querySelector('app-dashboard')).toBeTruthy();
    const ventanaLista = fixture.nativeElement.querySelector('app-ventana');
    expect(ventanaLista).toBeTruthy();
    expect(ventanaLista.textContent).toContain('Mis recurrentes');

    await router.navigateByUrl('/recurrentes/nuevo');
    await fixture.whenStable();
    responderPeticionesPendientes();
    await fixture.whenStable();

    expect(router.url).toBe('/recurrentes/nuevo');
    const ventanaAlta = fixture.nativeElement.querySelector('app-ventana');
    expect(ventanaAlta).toBeTruthy();
    expect(ventanaAlta.textContent).toContain('Nuevo recurrente');
  });

  it('un codPublico ajeno o inexistente en /recurrentes/:codPublico/editar redirige a /recurrentes con aviso (T298)', async () => {
    const notificacion = TestBed.inject(NotificacionService);
    const spyError = vi.spyOn(notificacion, 'mostrarError');

    const fixture = TestBed.createComponent(App);
    await router.navigateByUrl('/recurrentes/00000000-0000-0000-0000-000000000000/editar');
    await fixture.whenStable();
    responderPeticionesPendientes();
    await fixture.whenStable();
    responderPeticionesPendientes();
    await fixture.whenStable();

    expect(router.url).toBe('/recurrentes');
    expect(spyError).toHaveBeenCalledWith(
      'El recurrente solicitado no existe o no tienes acceso a él.',
    );
  });

  it('el menú del avatar incluye «Mis recurrentes» entre «Mis categorías» y «Cerrar sesión» (T298, RF-035, DESIGN.md §8.1)', async () => {
    const fixture = TestBed.createComponent(App);
    await router.navigateByUrl('/movimientos');
    await fixture.whenStable();
    responderPeticionesPendientes();
    await fixture.whenStable();

    const dashboardEl = fixture.debugElement.query(By.directive(DashboardComponent));
    const dashboard = dashboardEl.componentInstance as DashboardComponent;
    const ids = dashboard.opcionesMenuCuenta().map((o) => o.id);
    expect(ids).toEqual(['perfil', 'categorias', 'recurrentes', 'cerrar-sesion']);
    expect(dashboard.opcionesMenuCuenta()[2].etiqueta).toBe('Mis recurrentes');
  });

  it('con sesión iniciada, /instalar-aplicacion abre una sola ventana estrecha y de alto natural sin marca de «Gasto» y vuelve a /movimientos al cerrar (T374, RF-246)', async () => {
    const fixture = TestBed.createComponent(App);
    await router.navigateByUrl('/instalar-aplicacion');
    await fixture.whenStable();
    responderPeticionesPendientes();
    await fixture.whenStable();

    expect(router.url).toBe('/instalar-aplicacion');
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('app-dashboard')).not.toBeNull();
    expect(el.querySelector('app-instalar-aplicacion')).not.toBeNull();

    const dialogos = el.querySelectorAll('[role="dialog"]');
    expect(dialogos).toHaveLength(1);
    const dialogo = dialogos[0] as HTMLElement;
    expect(dialogo.className).toContain('lg:max-w-120');
    expect(dialogo.className).toContain('max-h-dvh');
    expect(el.textContent).toContain('Instalar Punto Claro');
    expect(el.querySelector('[data-testid="marca-tipo-ventana"]')).toBeNull();

    const btnEntendido = el.querySelector('[data-testid="boton-entendido"] button') as HTMLButtonElement;
    expect(btnEntendido).not.toBeNull();
    btnEntendido.click();
    await fixture.whenStable();
    expect(router.url).toBe('/movimientos');
  });

  it('con sesión iniciada, /movimientos, /perfil y /analisis/detalle llegan donde deben (T345)', async () => {
    const fixture = TestBed.createComponent(App);

    await router.navigateByUrl('/movimientos');
    await fixture.whenStable();
    responderPeticionesPendientes();
    await fixture.whenStable();
    expect(router.url).toBe('/movimientos');
    expect(fixture.nativeElement.querySelector('app-dashboard')).not.toBeNull();

    await router.navigateByUrl('/perfil');
    await fixture.whenStable();
    responderPeticionesPendientes();
    await fixture.whenStable();
    expect(router.url).toBe('/perfil');
    expect(fixture.nativeElement.querySelector('app-perfil')).not.toBeNull();

    await router.navigateByUrl('/analisis/detalle');
    await fixture.whenStable();
    responderPeticionesPendientes();
    await fixture.whenStable();
    expect(router.url).toBe('/analisis/detalle');
    expect(fixture.nativeElement.querySelector('app-detalle-grupo')).not.toBeNull();
  });

  it('con sesión iniciada, /revisa-tu-correo y /recuperar-contrasena redirigen a /movimientos (RF-242), mientras /verificar y /recuperar se abren (RF-262, T406)', async () => {
    const fixture = TestBed.createComponent(App);

    await router.navigateByUrl('/revisa-tu-correo');
    await fixture.whenStable();
    responderPeticionesPendientes();
    await fixture.whenStable();
    expect(router.url).toBe('/movimientos');

    await router.navigateByUrl('/recuperar-contrasena');
    await fixture.whenStable();
    responderPeticionesPendientes();
    await fixture.whenStable();
    expect(router.url).toBe('/movimientos');

    await router.navigateByUrl('/verificar');
    await fixture.whenStable();
    expect(router.url).toBe('/verificar');
    expect(fixture.nativeElement.querySelector('app-verificacion')).not.toBeNull();

    await router.navigateByUrl('/recuperar');
    await fixture.whenStable();
    expect(router.url).toBe('/recuperar');
    expect(fixture.nativeElement.querySelector('app-nueva-password')).not.toBeNull();
  });

  it('con sesión iniciada (o credencial caducada y renovable), /descubre redirige a /movimientos (T434, RF-242)', async () => {
    const fixture = TestBed.createComponent(App);

    await router.navigateByUrl('/descubre');
    await fixture.whenStable();
    responderPeticionesPendientes();
    await fixture.whenStable();
    expect(router.url).toBe('/movimientos');

    // Simula credencial caducada pero renovable: sesionInicializada = false, cargarSesionInicial() renueva
    authService.limpiarSesion();
    vi.spyOn(authService, 'sesionInicializada').mockReturnValueOnce(false);
    vi.spyOn(authService, 'cargarSesionInicial').mockImplementation(async () => {
      authService.establecerUsuario(PERFIL_PRUEBA);
      return PERFIL_PRUEBA;
    });

    await router.navigateByUrl('/descubre');
    await fixture.whenStable();
    responderPeticionesPendientes();
    await fixture.whenStable();
    expect(router.url).toBe('/movimientos');
  });
});
