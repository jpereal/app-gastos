import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';

import type { Categoria, Recurrente, UsuarioPerfil } from '@gastos/shared';

import { AuthService } from '../../../core/auth/auth.service';
import { CatalogosService } from '../../../core/catalogos.service';
import { CategoriasService } from '../../../core/categorias.service';
import { NotificacionService } from '../../../core/ui/notificacion.service';
import { RecurrentesStore } from '../recurrentes.store';
import { RecurrenteFormularioComponent } from './recurrente-formulario.component';

const PERFIL_PRUEBA: UsuarioPerfil = {
  email: 'ana@ejemplo.es',
  nombre: 'Ana',
  apellidos: 'García',
  codPais: 'ESP',
  codMoneda: 'EUR',
  fechaRegistro: '2026-03-01',
};

const CATEGORIAS_PRUEBA: readonly Categoria[] = [
  {
    codCategoria: 1,
    dscCategoria: 'Hogar',
    nivel: 1,
    codPadre: null,
    tipoMovimiento: 'gasto',
    codIcono: 1,
    orden: 1,
  },
  {
    codCategoria: 21,
    dscCategoria: 'Trabajo',
    nivel: 1,
    codPadre: null,
    tipoMovimiento: 'ingreso',
    codIcono: 21,
    orden: 1,
  },
];

const REC_PAUSADO_CAT: Recurrente = {
  codPublico: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
  tipoMovimiento: 'gasto',
  dscRecurrente: 'Gimnasio',
  valueRecurrente: '45.00',
  codCategoria: 999,
  categoria: {
    codN1: 1,
    dscN1: 'Hogar',
    codN2: 999,
    dscN2: 'Antigua',
    codN3: null,
    dscN3: null,
    codIcono: 1,
    activa: false,
  },
  periodicidad: 'mensual',
  fechaInicio: '2026-01-31',
  fechaFin: null,
  enPausa: true,
  motivoPausa: 'categoria_desactivada',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

describe('RecurrenteFormularioComponent (T300)', () => {
  let httpMock: HttpTestingController;
  let router: Router;
  let notificacionService: NotificacionService;

  function configurarModulo(
    params: Record<string, string> = {},
    queryParams: Record<string, string> = {},
  ): void {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [RecurrenteFormularioComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap(params),
              queryParamMap: convertToParamMap(queryParams),
            },
          },
        },
      ],
    });
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    notificacionService = TestBed.inject(NotificacionService);
    TestBed.inject(AuthService).establecerUsuario(PERFIL_PRUEBA);

    const catalogos = TestBed.inject(CatalogosService);
    vi.spyOn(catalogos, 'monedas').mockReturnValue([
      { codMoneda: 'EUR', dscMoneda: 'Euro', simbolo: '€' },
    ]);
    vi.spyOn(catalogos, 'cargarCatalogos').mockResolvedValue(undefined);
    const cats = TestBed.inject(CategoriasService);
    vi.spyOn(cats, 'categoriasAltaEdicionGastos').mockReturnValue(
      CATEGORIAS_PRUEBA.filter((c) => c.tipoMovimiento === 'gasto').map(
        (c) => ({
          ...c,
          activo: true,
          esPropia: false,
          tieneMovimientosEnRama: false,
        }),
      ),
    );
  }

  afterEach(() => {
    httpMock.match(() => true).forEach((r) => r.flush([]));
    httpMock.verify();
  });

  it('en alta propone mensual y hoy, cambia la ayuda con la fecha y periodicidad, y detecta cambios sin guardar', async () => {
    configurarModulo();
    const fixture = TestBed.createComponent(RecurrenteFormularioComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    expect(comp.esEdicion()).toBe(false);
    expect(comp.titulo()).toBe('Nuevo recurrente');
    expect(comp.periodicidadActual()).toBe('mensual');
    expect(comp.tieneCambiosSinGuardar()).toBe(false);

    comp.form.patchValue({ fechaInicio: '2026-01-31' });
    fixture.detectChanges();
    expect(comp.tieneCambiosSinGuardar()).toBe(true);
    expect(
      (fixture.nativeElement as HTMLElement).textContent,
    ).toContain(
      'Se repetirá cada mes, el día 31 o el último del mes si no lo tiene.',
    );

    comp.seleccionarPeriodicidad('semanal');
    fixture.detectChanges();
    expect(
      (fixture.nativeElement as HTMLElement).textContent,
    ).toContain('Se repetirá cada semana, los sábados.');
  });

  it('muestra error si fechaFin es anterior a fechaInicio y permite quitarla', async () => {
    configurarModulo();
    const fixture = TestBed.createComponent(RecurrenteFormularioComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const comp = fixture.componentInstance;
    comp.form.patchValue({
      fechaInicio: '2026-05-10',
      fechaFin: '2026-05-01',
    });
    fixture.detectChanges();

    expect(comp.fechaFinAnteriorAInicio()).toBe(true);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'La fecha de fin no puede ser anterior a la de inicio.',
    );

    comp.quitarFechaFin();
    fixture.detectChanges();
    expect(comp.fechaFinActual()).toBeNull();
    expect(comp.fechaFinAnteriorAInicio()).toBe(false);
  });

  it('muestra el error LIMITE_RECURRENTES sin perder lo escrito (RN-030)', async () => {
    configurarModulo();
    const fixture = TestBed.createComponent(RecurrenteFormularioComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const comp = fixture.componentInstance;
    comp.form.setValue({
      tipoMovimiento: 'gasto',
      importe: '25,00',
      dscRecurrente: 'Suscripción',
      codCategoria: 1,
      periodicidad: 'mensual',
      fechaInicio: '2026-04-01',
      fechaFin: null,
    });

    const promesa = comp.guardar();
    const req = httpMock.expectOne(
      (r) => r.method === 'POST' && r.url.endsWith('/recurrentes'),
    );
    req.flush(
      {
        codigo: 'LIMITE_RECURRENTES',
        mensaje: 'Has alcanzado el máximo de 50 recurrentes activos o en pausa.',
      },
      { status: 409, statusText: 'Conflict' },
    );
    await promesa;
    fixture.detectChanges();

    expect(comp.errorGeneral()).toBe(
      'Has alcanzado el máximo de 50 recurrentes activos o en pausa.',
    );
    expect(comp.form.controls.dscRecurrente.value).toBe('Suscripción');
    expect(comp.guardadoExitoso()).toBe(false);
  });

  it('al reanudar con categoría desactivada muestra el aviso, deja el grupo vacío y envía enPausa: false en un solo PATCH (RF-213)', async () => {
    configurarModulo(
      { codPublico: REC_PAUSADO_CAT.codPublico },
      { reanudar: '1' },
    );
    const spyExito = vi.spyOn(notificacionService, 'mostrarExito');
    const spyNav = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    const fixture = TestBed.createComponent(RecurrenteFormularioComponent);
    fixture.detectChanges();

    httpMock
      .expectOne((r) => r.method === 'GET' && r.url.endsWith('/recurrentes'))
      .flush([REC_PAUSADO_CAT]);
    await Promise.resolve();
    await Promise.resolve();
    await fixture.whenStable();
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    expect(comp.esEdicion()).toBe(true);
    expect(comp.titulo()).toBe('Editar recurrente');
    expect(comp.marcaTipo()).toEqual({ tipo: 'gasto', texto: 'Gasto' });
    expect(comp.modoReanudar()).toBe(true);
    expect(comp.form.controls.codCategoria.value).toBeNull();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'Su categoría está desactivada. Elige otra para reanudarlo.',
    );

    comp.form.patchValue({ codCategoria: 1 });
    const promesaGuardar = comp.guardar();

    const reqPatch = httpMock.expectOne(
      (r) =>
        r.method === 'PATCH' &&
        r.url.endsWith(`/recurrentes/${REC_PAUSADO_CAT.codPublico}`),
    );
    expect(reqPatch.request.body).toEqual({
      dscRecurrente: 'Gimnasio',
      valueRecurrente: '45.00',
      codCategoria: 1,
      periodicidad: 'mensual',
      fechaInicio: '2026-01-31',
      fechaFin: null,
      enPausa: false,
    });
    reqPatch.flush({ ...REC_PAUSADO_CAT, codCategoria: 1, enPausa: false });
    await Promise.resolve();
    httpMock
      .expectOne((r) => r.method === 'GET' && r.url.endsWith('/recurrentes'))
      .flush([{ ...REC_PAUSADO_CAT, codCategoria: 1, enPausa: false }]);

    await promesaGuardar;
    expect(spyExito).toHaveBeenCalledWith('Recurrente reanudado');
    expect(spyNav).toHaveBeenCalledWith(['/recurrentes']);
    expect(TestBed.inject(RecurrentesStore).recurrentes()).toHaveLength(1);
  });

  it('admite una descripción de hasta 120 caracteres según el contrato (H-01, RF-209)', async () => {
    configurarModulo();
    const fixture = TestBed.createComponent(RecurrenteFormularioComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const comp = fixture.componentInstance;
    const descripcion120 = 'A'.repeat(120);
    comp.form.patchValue({
      dscRecurrente: descripcion120,
    });
    expect(comp.form.controls.dscRecurrente.valid).toBe(true);

    comp.form.patchValue({
      dscRecurrente: 'A'.repeat(121),
    });
    expect(comp.form.controls.dscRecurrente.valid).toBe(false);
    expect(comp.form.controls.dscRecurrente.hasError('maxlength')).toBe(true);
  });

  it('muestra «La descripción no puede estar vacía.» como en el formulario de movimiento (M-30)', async () => {
    configurarModulo();
    const fixture = TestBed.createComponent(RecurrenteFormularioComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const comp = fixture.componentInstance;
    comp.form.controls.dscRecurrente.markAsTouched();
    comp.form.controls.dscRecurrente.setValue('');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const errorDesc = el.querySelector('[data-testid="error-descripcion-recurrente"]');
    expect(errorDesc?.textContent?.trim()).toBe('La descripción no puede estar vacía.');
  });

  it('usa app-chip con una parada de tabulador y navegación por flechas en tipo y periodicidad (T323, RF-231)', async () => {
    configurarModulo();
    const fixture = TestBed.createComponent(RecurrenteFormularioComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const comp = fixture.componentInstance;
    const el = fixture.nativeElement as HTMLElement;

    // Grupo Tipo
    const btnGasto = el.querySelector(
      '[data-testid="chip-tipo-gasto-recurrente"] button',
    ) as HTMLButtonElement;
    const btnIngreso = el.querySelector(
      '[data-testid="chip-tipo-ingreso-recurrente"] button',
    ) as HTMLButtonElement;
    expect(btnGasto.getAttribute('role')).toBe('radio');
    expect(btnGasto.getAttribute('tabindex')).toBe('0');
    expect(btnIngreso.getAttribute('tabindex')).toBe('-1');

    btnGasto.focus();
    btnGasto.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    fixture.detectChanges();
    expect(comp.tipoActual()).toBe('ingreso');
    expect(btnGasto.getAttribute('tabindex')).toBe('-1');
    expect(btnIngreso.getAttribute('tabindex')).toBe('0');

    // Grupo Periodicidad
    const btnMensual = el.querySelector(
      '[data-testid="chip-periodicidad-mensual"] button',
    ) as HTMLButtonElement;
    const btnSemanal = el.querySelector(
      '[data-testid="chip-periodicidad-semanal"] button',
    ) as HTMLButtonElement;
    expect(btnMensual.getAttribute('role')).toBe('radio');
    expect(btnMensual.getAttribute('tabindex')).toBe('0');
    expect(btnSemanal.getAttribute('tabindex')).toBe('-1');

    btnMensual.focus();
    btnMensual.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    fixture.detectChanges();
    expect(comp.periodicidadActual()).toBe('semanal');
    expect(btnMensual.getAttribute('tabindex')).toBe('-1');
    expect(btnSemanal.getAttribute('tabindex')).toBe('0');
  });

  it('asigna enterkeyhint done en importe en alta (sigue Tipo) y done en descripción (T370, RF-243)', async () => {
    configurarModulo();
    const fixture = TestBed.createComponent(RecurrenteFormularioComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="input-importe-recurrente"]')?.getAttribute('enterkeyhint')).toBe('done');
    expect(el.querySelector('[data-testid="input-descripcion-recurrente"]')?.getAttribute('enterkeyhint')).toBe('done');
  });

  it('el campo de descripción usa campo-foco con borde de 2 px sin anillo (revisión F50, H-01)', async () => {
    configurarModulo();
    const fixture = TestBed.createComponent(RecurrenteFormularioComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const input = fixture.nativeElement.querySelector(
      '[data-testid="input-descripcion-recurrente"]',
    ) as HTMLInputElement;
    expect(input.classList.contains('campo-foco')).toBe(true);
    expect(input.classList.contains('focus:border-2')).toBe(true);
    expect(input.className).not.toContain('focus:ring-2');
  });
});
