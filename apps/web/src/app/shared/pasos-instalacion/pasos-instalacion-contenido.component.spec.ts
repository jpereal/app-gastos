import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import type { ModoInstalacion } from '../../core/instalacion/detectar-instalacion';
import { InstalacionService } from '../../core/instalacion/instalacion.service';
import { PasosInstalacionContenidoComponent } from './pasos-instalacion-contenido.component';

const TODOS_LOS_TESTIDS = [
  'pasos-apple',
  'pasos-apple-otro',
  'pasos-android',
  'pasos-samsung',
  'pasos-android-otro',
] as const;

describe('PasosInstalacionContenidoComponent (T373, RF-235, D-66, D-72, DESIGN.md §8.29, §11.5)', () => {
  let mockModo: ReturnType<typeof signal<ModoInstalacion>>;

  beforeEach(async () => {
    mockModo = signal<ModoInstalacion>('pasos-android');

    await TestBed.configureTestingModule({
      imports: [PasosInstalacionContenidoComponent],
      providers: [{ provide: InstalacionService, useValue: { modo: mockModo } }],
    }).compileComponents();
  });

  function crear(modo: ModoInstalacion): HTMLElement {
    mockModo.set(modo);
    const fixture = TestBed.createComponent(PasosInstalacionContenidoComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  function comprobarSoloVarianteVisible(el: HTMLElement, visible: string): void {
    for (const id of TODOS_LOS_TESTIDS) {
      if (id === visible) {
        expect(el.querySelector(`[data-testid="${id}"]`)).not.toBeNull();
      } else {
        expect(el.querySelector(`[data-testid="${id}"]`)).toBeNull();
      }
    }
  }

  it('variante Safari (pasos-apple): muestra su entrada y los tres pasos exactos de §11.5 con sus iconos', () => {
    const el = crear('pasos-apple');
    comprobarSoloVarianteVisible(el, 'pasos-apple');

    expect(el.textContent).toContain(
      'Añádela a tu pantalla de inicio para abrirla como una aplicación más.',
    );

    const pasos = Array.from(el.querySelectorAll('[data-testid="pasos-apple"] li'));
    expect(pasos).toHaveLength(3);
    expect(pasos[0].textContent).toContain('Pulsa');
    expect(pasos[0].textContent).toContain('Compartir. Si no lo ves, está en el menú');
    expect(pasos[1].textContent).toContain('Elige');
    expect(pasos[1].textContent).toContain('«Añadir a pantalla de inicio».');
    expect(pasos[2].textContent).toContain('Pulsa «Añadir».');

    const cajasIcono = Array.from(
      el.querySelectorAll('[data-testid="pasos-apple"] span.size-5\\.5'),
    );
    expect(cajasIcono).toHaveLength(3);
    for (const caja of cajasIcono) {
      expect(caja.getAttribute('aria-hidden')).toBe('true');
      expect(caja.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('variante otro navegador de Apple (pasos-apple-otro): muestra su entrada y los tres pasos exactos de §11.5', () => {
    const el = crear('pasos-apple-otro');
    comprobarSoloVarianteVisible(el, 'pasos-apple-otro');

    expect(el.textContent).toContain(
      'Añádela a tu pantalla de inicio para abrirla como una aplicación más.',
    );

    const pasos = Array.from(el.querySelectorAll('[data-testid="pasos-apple-otro"] li'));
    expect(pasos).toHaveLength(3);
    expect(pasos[0].textContent).toContain('Pulsa');
    expect(pasos[0].textContent).toContain('Compartir en tu navegador.');
    expect(pasos[1].textContent).toContain('Elige');
    expect(pasos[1].textContent).toContain('«Añadir a pantalla de inicio».');
    expect(pasos[2].textContent).toContain('Pulsa «Añadir».');

    const cajasIcono = Array.from(
      el.querySelectorAll('[data-testid="pasos-apple-otro"] span.size-5\\.5'),
    );
    expect(cajasIcono).toHaveLength(2);
  });

  it('variante Samsung Internet (pasos-samsung): muestra su entrada propia y dos pasos exactos de §11.5', () => {
    const el = crear('pasos-samsung');
    comprobarSoloVarianteVisible(el, 'pasos-samsung');

    expect(el.textContent).toContain(
      'Samsung Internet no permite instalar esta aplicación. Hazlo desde Chrome:',
    );

    const pasos = Array.from(el.querySelectorAll('[data-testid="pasos-samsung"] li'));
    expect(pasos).toHaveLength(2);
    expect(pasos[0].textContent).toContain('Abre puntoclaro.es en Chrome.');
    expect(pasos[1].textContent).toContain('Pulsa «Instalar la aplicación».');
  });

  it('variante otro navegador de Android (pasos-android-otro): muestra su entrada y los tres pasos exactos de §11.5', () => {
    const el = crear('pasos-android-otro');
    comprobarSoloVarianteVisible(el, 'pasos-android-otro');

    expect(el.textContent).toContain(
      'Añádela a tu pantalla de inicio para abrirla como una aplicación más.',
    );

    const pasos = Array.from(el.querySelectorAll('[data-testid="pasos-android-otro"] li'));
    expect(pasos).toHaveLength(3);
    expect(pasos[0].textContent).toContain('Abre el menú de tu navegador.');
    expect(pasos[1].textContent).toContain(
      'Busca «Instalar aplicación» o «Añadir a pantalla de inicio».',
    );
    expect(pasos[2].textContent).toContain('Confirma para añadirla.');
  });

  it.each(['pasos-android', 'oculto', 'lanzar'] as const)(
    'variante Chrome (modo %s): muestra su entrada y los tres pasos exactos de §11.5',
    (modo) => {
      const el = crear(modo);
      comprobarSoloVarianteVisible(el, 'pasos-android');

      expect(el.textContent).toContain(
        'Añádela a tu pantalla de inicio para abrirla como una aplicación más.',
      );

      const pasos = Array.from(el.querySelectorAll('[data-testid="pasos-android"] li'));
      expect(pasos).toHaveLength(3);
      expect(pasos[0].textContent).toContain('Abre el menú');
      expect(pasos[0].textContent).toContain('del navegador.');
      expect(pasos[1].textContent).toContain(
        'Elige «Instalar aplicación» o «Añadir a pantalla de inicio».',
      );
      expect(pasos[2].textContent).toContain('Pulsa «Instalar».');

      const cajasIcono = Array.from(
        el.querySelectorAll('[data-testid="pasos-android"] span.size-5\\.5'),
      );
      expect(cajasIcono).toHaveLength(1);
    },
  );
});
