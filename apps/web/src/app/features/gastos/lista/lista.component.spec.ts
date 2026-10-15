import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Gasto } from '@gastos/shared';

import { CatalogosService } from '../../../core/catalogos.service';
import { GastosStore } from '../gastos.store';
import { ListaComponent } from './lista.component';

const GASTOS_PRUEBA: Gasto[] = [
  {
    idGasto: 101,
    dscGasto: 'Compra semanal frutas',
    valueGasto: '68.40',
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
  {
    idGasto: 102,
    dscGasto: 'Billete autobús',
    valueGasto: '2.50',
    codMoneda: 'EUR',
    fechaGasto: '2026-10-14',
    codCategoria: 30000,
    categoria: {
      codN1: 30000,
      dscN1: 'Transporte',
      codN2: null,
      dscN2: null,
      codN3: null,
      dscN3: null,
    },
    createdAt: '2026-10-14T09:00:00.000Z',
    updatedAt: '2026-10-14T09:00:00.000Z',
  },
];

describe('ListaComponent (T071, RF-050, RF-051, RF-061)', () => {
  let fixture: ComponentFixture<ListaComponent>;
  let component: ListaComponent;
  let router: Router;

  const mockGastos = signal<readonly Gasto[]>(GASTOS_PRUEBA);
  const mockCargando = signal<boolean>(false);
  const mockTieneMas = signal<boolean>(false);
  const mockCargarSiguienteBloque = vi.fn().mockResolvedValue(undefined);

  beforeEach(async () => {
    mockGastos.set(GASTOS_PRUEBA);
    mockCargando.set(false);
    mockTieneMas.set(false);
    vi.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [ListaComponent],
      providers: [
        provideRouter([]),
        {
          provide: GastosStore,
          useValue: {
            gastos: mockGastos,
            cargando: mockCargando,
            tieneMas: mockTieneMas,
            cargarSiguienteBloque: mockCargarSiguienteBloque,
          },
        },
        {
          provide: CatalogosService,
          useValue: {
            monedas: signal([
              { codMoneda: 'EUR', simbolo: '€', nombre: 'Euro', decimales: 2 },
            ]),
          },
        },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(ListaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('muestra cada elemento con icono, descripción, categoría e importe (RF-051)', () => {
    const el = fixture.nativeElement as HTMLElement;
    const items = el.querySelectorAll('[data-testid^="gasto-item-"]');
    expect(items.length).toBe(2);

    const primerItem = items[0];
    expect(primerItem.textContent).toContain('Compra semanal frutas');
    expect(primerItem.textContent).toContain('Fruta y verdura');
    expect(primerItem.textContent).toContain('68,40');
    expect(primerItem.textContent).toContain('€');

    // Comprobar icono SVG renderizado dentro del contenedor
    const svgIcono = primerItem.querySelector('svg');
    expect(svgIcono).toBeDefined();

    const segundoItem = items[1];
    expect(segundoItem.textContent).toContain('Billete autobús');
    expect(segundoItem.textContent).toContain('Transporte');
    expect(segundoItem.textContent).toContain('2,50');
    expect(segundoItem.textContent).toContain('€');
  });

  it('navega al detalle del gasto al seleccionar un elemento (RF-061)', () => {
    const navigateSpy = vi.spyOn(router, 'navigate');
    const el = fixture.nativeElement as HTMLElement;
    const itemBtn = el.querySelector(
      '[data-testid="gasto-item-101"] button',
    ) as HTMLButtonElement;

    itemBtn.click();

    expect(navigateSpy).toHaveBeenCalledWith(['/gastos', 101]);
  });

  it('emite el evento de acción al pulsar el botón ⋮ sin activar la navegación de la fila', () => {
    const accionSpy = vi.fn();
    component.alAccion.subscribe(accionSpy);

    const navigateSpy = vi.spyOn(router, 'navigate');
    const el = fixture.nativeElement as HTMLElement;
    const btnAccion = el.querySelector(
      '[data-testid="btn-acciones-101"]',
    ) as HTMLButtonElement;

    btnAccion.click();

    expect(accionSpy).toHaveBeenCalledWith(GASTOS_PRUEBA[0]);
    expect(navigateSpy).not.toHaveBeenCalled();
  });

  it('muestra el botón "Cargar más" y llama a cargarSiguienteBloque si tieneMas es verdadero (RF-053)', () => {
    mockTieneMas.set(true);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const btnCargar = Array.from(
      el.querySelectorAll('button') as NodeListOf<HTMLButtonElement>,
    ).find((b) => b.textContent?.includes('Cargar más'));

    expect(btnCargar).toBeDefined();
    btnCargar?.click();

    expect(mockCargarSiguienteBloque).toHaveBeenCalled();
  });
});
