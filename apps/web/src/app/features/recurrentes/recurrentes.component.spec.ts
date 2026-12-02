import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';

import type { Recurrente, UsuarioPerfil } from '@gastos/shared';

import { AuthService } from '../../core/auth/auth.service';
import { ConfirmService } from '../../core/ui/confirm.service';
import { NotificacionService } from '../../core/ui/notificacion.service';
import { RecurrentesComponent } from './recurrentes.component';

const PERFIL_PRUEBA: UsuarioPerfil = {
  email: 'ana@ejemplo.es',
  nombre: 'Ana',
  apellidos: 'García',
  codPais: 'ESP',
  codMoneda: 'EUR',
  fechaRegistro: '2026-03-01',
};

const REC_GASTO_ACTIVO: Recurrente = {
  codPublico: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  tipoMovimiento: 'gasto',
  dscRecurrente: 'Alquiler',
  valueRecurrente: '850.00',
  codCategoria: 101,
  categoria: {
    codN1: 1,
    dscN1: 'Hogar',
    codN2: 101,
    dscN2: 'Alquiler',
    codN3: null,
    dscN3: null,
    codIcono: 1,
    activa: true,
  },
  periodicidad: 'mensual',
  fechaInicio: '2026-01-05',
  fechaFin: null,
  enPausa: false,
  motivoPausa: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

const REC_INGRESO_PAUSADO_CAT: Recurrente = {
  codPublico: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
  tipoMovimiento: 'ingreso',
  dscRecurrente: 'Clases particulares',
  valueRecurrente: '240.00',
  codCategoria: 201,
  categoria: {
    codN1: 21,
    dscN1: 'Trabajo',
    codN2: 201,
    dscN2: 'Clases',
    codN3: null,
    dscN3: null,
    codIcono: 21,
    activa: false,
  },
  periodicidad: 'semanal',
  fechaInicio: '2026-12-02',
  fechaFin: null,
  enPausa: true,
  motivoPausa: 'categoria_desactivada',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

describe('RecurrentesComponent (T299)', () => {
  let httpMock: HttpTestingController;
  let router: Router;
  let confirmService: ConfirmService;
  let notificacionService: NotificacionService;

  beforeEach(async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [RecurrentesComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    confirmService = TestBed.inject(ConfirmService);
    notificacionService = TestBed.inject(NotificacionService);
    TestBed.inject(AuthService).establecerUsuario(PERFIL_PRUEBA);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('muestra el estado vacío de DESIGN.md §11.3 cuando no hay recurrentes', async () => {
    const fixture = TestBed.createComponent(RecurrentesComponent);
    fixture.detectChanges();

    httpMock.expectOne((r) => r.url.endsWith('/recurrentes')).flush([]);
    await fixture.whenStable();
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(
      el.querySelector('[data-testid="bloque-estado-vacio-recurrentes"]'),
    ).toBeTruthy();
    expect(el.textContent).toContain('Apunta una vez lo que se repite');
    expect(el.textContent).toContain(
      'Tus gastos e ingresos fijos, como el alquiler o la nómina, se registrarán solos cada mes o cada semana.',
    );
    expect(el.textContent).toContain('Nuevo recurrente');
  });

  it('muestra secciones Gastos e Ingresos, insignia «En pausa» y motivo de categoría desactivada', async () => {
    const fixture = TestBed.createComponent(RecurrentesComponent);
    fixture.detectChanges();

    httpMock
      .expectOne((r) => r.url.endsWith('/recurrentes'))
      .flush([REC_GASTO_ACTIVO, REC_INGRESO_PAUSADO_CAT]);
    await fixture.whenStable();
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(
      el.querySelector('[data-testid="seccion-recurrentes-gastos"]'),
    ).toBeTruthy();
    expect(
      el.querySelector('[data-testid="seccion-recurrentes-ingresos"]'),
    ).toBeTruthy();
    expect(el.textContent).toContain('Alquiler');
    expect(el.textContent).toContain('Cada mes, el día 5');
    expect(el.textContent).toContain('Clases particulares');
    expect(el.textContent).toContain('Cada semana, los miércoles');
    expect(el.textContent).toContain('En pausa');
    expect(el.textContent).toContain('Su categoría está desactivada');
  });

  it('pausa un recurrente activo y muestra la notificación «Recurrente en pausa»', async () => {
    const spyExito = vi.spyOn(notificacionService, 'mostrarExito');
    const fixture = TestBed.createComponent(RecurrentesComponent);
    fixture.detectChanges();

    httpMock
      .expectOne((r) => r.url.endsWith('/recurrentes'))
      .flush([REC_GASTO_ACTIVO]);
    await fixture.whenStable();

    const promesa = fixture.componentInstance.pausar(REC_GASTO_ACTIVO);
    const reqPatch = httpMock.expectOne(
      (r) =>
        r.method === 'PATCH' &&
        r.url.endsWith(`/recurrentes/${REC_GASTO_ACTIVO.codPublico}`),
    );
    expect(reqPatch.request.body).toEqual({ enPausa: true });
    reqPatch.flush({ ...REC_GASTO_ACTIVO, enPausa: true, motivoPausa: 'persona' });
    await Promise.resolve();
    httpMock
      .expectOne((r) => r.method === 'GET' && r.url.endsWith('/recurrentes'))
      .flush([{ ...REC_GASTO_ACTIVO, enPausa: true, motivoPausa: 'persona' }]);

    await promesa;
    expect(spyExito).toHaveBeenCalledWith('Recurrente en pausa');
  });

  it('reanuda un recurrente pausado con categoría activa y muestra «Recurrente reanudado»', async () => {
    const spyExito = vi.spyOn(notificacionService, 'mostrarExito');
    const pausadoPorPersona: Recurrente = {
      ...REC_GASTO_ACTIVO,
      enPausa: true,
      motivoPausa: 'persona',
    };
    const fixture = TestBed.createComponent(RecurrentesComponent);
    fixture.detectChanges();

    httpMock
      .expectOne((r) => r.url.endsWith('/recurrentes'))
      .flush([pausadoPorPersona]);
    await fixture.whenStable();

    const promesa = fixture.componentInstance.reanudar(pausadoPorPersona);
    const reqPatch = httpMock.expectOne(
      (r) =>
        r.method === 'PATCH' &&
        r.url.endsWith(`/recurrentes/${pausadoPorPersona.codPublico}`),
    );
    expect(reqPatch.request.body).toEqual({ enPausa: false });
    reqPatch.flush(REC_GASTO_ACTIVO);
    await Promise.resolve();
    httpMock
      .expectOne((r) => r.method === 'GET' && r.url.endsWith('/recurrentes'))
      .flush([REC_GASTO_ACTIVO]);

    await promesa;
    expect(spyExito).toHaveBeenCalledWith('Recurrente reanudado');
  });

  it('al reanudar con categoría desactivada abre la edición con el parámetro reanudar=1 (RF-213)', async () => {
    const spyNav = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(RecurrentesComponent);
    fixture.detectChanges();

    httpMock
      .expectOne((r) => r.url.endsWith('/recurrentes'))
      .flush([REC_INGRESO_PAUSADO_CAT]);
    await fixture.whenStable();

    await fixture.componentInstance.reanudar(REC_INGRESO_PAUSADO_CAT);
    expect(spyNav).toHaveBeenCalledWith(
      ['/recurrentes', REC_INGRESO_PAUSADO_CAT.codPublico, 'editar'],
      { queryParams: { reanudar: '1' } },
    );
  });

  it('elimina un recurrente tras confirmar el diálogo de DESIGN.md §11.3', async () => {
    const spyConfirm = vi
      .spyOn(confirmService, 'confirmar')
      .mockResolvedValue(true);
    const fixture = TestBed.createComponent(RecurrentesComponent);
    fixture.detectChanges();

    httpMock
      .expectOne((r) => r.url.endsWith('/recurrentes'))
      .flush([REC_GASTO_ACTIVO]);
    await fixture.whenStable();

    const promesa = fixture.componentInstance.eliminar(REC_GASTO_ACTIVO);
    await Promise.resolve();
    expect(spyConfirm).toHaveBeenCalledWith({
      titulo: '¿Eliminar este recurrente?',
      mensaje:
        'Dejará de registrarse. Los movimientos que ya registró no se borran.',
      textoConfirmar: 'Eliminar',
      textoCancelar: 'Cancelar',
      tipo: 'destructivo',
    });

    const reqDel = httpMock.expectOne(
      (r) =>
        r.method === 'DELETE' &&
        r.url.endsWith(`/recurrentes/${REC_GASTO_ACTIVO.codPublico}`),
    );
    reqDel.flush(null);
    await promesa;

    expect(fixture.componentInstance.store.recurrentes()).toEqual([]);
  });

  it('nombra la sección del estado vacío con su título oficial mediante aria-labelledby (M-30)', async () => {
    const fixture = TestBed.createComponent(RecurrentesComponent);
    fixture.detectChanges();
    httpMock
      .expectOne((r) => r.url.endsWith('/recurrentes'))
      .flush([]);
    await fixture.whenStable();
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const seccion = el.querySelector('[data-testid="bloque-estado-vacio-recurrentes"]');
    expect(seccion?.getAttribute('aria-label')).toBeNull();
    const labelledBy = seccion?.getAttribute('aria-labelledby');
    expect(labelledBy).toBe('titulo-estado-vacio-recurrentes');
    expect(el.querySelector(`#${labelledBy}`)?.textContent?.trim()).toBe(
      'Apunta una vez lo que se repite',
    );
  });
});
