import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';

import { BotonComponent } from './boton.component';

describe('BotonComponent (T234, RF-135, DESIGN.md §8.8)', () => {
  let fixture: ComponentFixture<BotonComponent>;
  let component: BotonComponent;
  let element: HTMLElement;

  async function crearBoton(inputs: Partial<{
    variante: 'primario' | 'secundario' | 'texto' | 'destructivo-contorno' | 'destructivo-relleno' | 'destructivo';
    tipo: 'button' | 'submit' | 'reset';
    estaDeshabilitado: boolean;
    enCurso: boolean;
    textoEnCurso: string | null;
    icono: string | null;
    anchoCompleto: boolean;
    clase: string;
  }> = {}) {
    await TestBed.configureTestingModule({
      imports: [BotonComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BotonComponent);
    component = fixture.componentInstance;
    for (const [clave, valor] of Object.entries(inputs)) {
      fixture.componentRef.setInput(clave, valor);
    }
    await fixture.whenStable();
    element = fixture.nativeElement;
  }

  it('renderiza la variante primaria con fondo tinta, texto sobre-tinta y píldora', async () => {
    await crearBoton({ variante: 'primario' });
    const button = element.querySelector('button')!;
    expect(button).not.toBeNull();
    expect(button.className).toContain('bg-tinta');
    expect(button.className).toContain('text-sobre-tinta');
    expect(button.className).toContain('rounded-full');
    expect(button.className).toContain('min-h-11');
    expect(button.className).toContain('px-5.5');
    expect(button.className).toContain('text-label-md');
    expect(button.className).toContain('hover:brightness-90');
    expect(button.className).not.toContain('hover:bg-tinta/90');
  });

  it('renderiza la variante secundaria con fondo tarjeta, texto tinta y borde 1px tinta', async () => {
    await crearBoton({ variante: 'secundario' });
    const button = element.querySelector('button')!;
    expect(button.className).toContain('bg-tarjeta');
    expect(button.className).toContain('text-tinta');
    expect(button.className).toContain('border-tinta');
    expect(button.className).toContain('hover:bg-melocoton-suave');
  });

  it('renderiza la variante texto con fondo transparente, texto tinta y sin borde', async () => {
    await crearBoton({ variante: 'texto' });
    const button = element.querySelector('button')!;
    expect(button.className).toContain('bg-transparent');
    expect(button.className).toContain('text-tinta');
    expect(button.className).toContain('hover:bg-melocoton-suave');
  });

  it('renderiza la variante destructivo de contorno con fondo tarjeta, texto y borde destructivo', async () => {
    await crearBoton({ variante: 'destructivo-contorno' });
    const button = element.querySelector('button')!;
    expect(button.className).toContain('bg-tarjeta');
    expect(button.className).toContain('text-destructivo');
    expect(button.className).toContain('border-destructivo');
    expect(button.className).toContain('hover:bg-destructivo-suave');
  });

  it('renderiza la variante destructivo relleno con fondo destructivo y texto sobre-tinta', async () => {
    await crearBoton({ variante: 'destructivo-relleno' });
    const button = element.querySelector('button')!;
    expect(button.className).toContain('bg-destructivo');
    expect(button.className).toContain('text-sobre-tinta');
    expect(button.className).toContain('hover:brightness-90');
    expect(button.className).not.toContain('hover:bg-destructivo/90');
  });

  it('mantiene compatibilidad con el alias destructivo como destructivo relleno', async () => {
    await crearBoton({ variante: 'destructivo' });
    const button = element.querySelector('button')!;
    expect(button.className).toContain('bg-destructivo');
    expect(button.className).toContain('text-sobre-tinta');
    expect(button.className).toContain('hover:brightness-90');
    expect(button.className).not.toContain('hover:bg-destructivo/90');
  });

  it('aplica las clases de interacción: escala al pulsar y foco visible accesible', async () => {
    await crearBoton();
    const button = element.querySelector('button')!;
    expect(button.className).toContain('active:scale-98');
    expect(button.className).toContain('transition-colors');
    expect(button.className).not.toContain('transition-all');
    expect(button.className).toContain('focus-visible:outline-2');
    expect(button.className).toContain('focus-visible:outline-tinta');
  });

  it('aplica estado deshabilitado con atributo disabled y cursor no permitido', async () => {
    await crearBoton({ estaDeshabilitado: true });
    const button = element.querySelector('button')!;
    expect(button.disabled).toBe(true);
    expect(button.className).toContain('disabled:cursor-not-allowed');
  });

  it('gestiona estado en curso: bloquea el botón, fija aria-busy y muestra textoEnCurso', async () => {
    await crearBoton({ enCurso: true, textoEnCurso: 'Guardando…' });
    const button = element.querySelector('button')!;
    expect(button.disabled).toBe(true);
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(button.textContent).toContain('Guardando…');
  });

  it('renderiza icono opcional de 17px a la izquierda cuando se indica', async () => {
    await crearBoton({ icono: 'plus' });
    const icono = element.querySelector('app-icono');
    expect(icono).not.toBeNull();
    const svg = icono?.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(svg?.getAttribute('class')).toContain('w-[17px]');
    expect(svg?.getAttribute('class')).toContain('h-[17px]');
  });

  it('emite evento pulsado solo cuando no está deshabilitado ni en curso', async () => {
    await crearBoton();
    const spy = vi.fn();
    component.pulsado.subscribe(spy);

    const button = element.querySelector('button')!;
    button.click();
    expect(spy).toHaveBeenCalledTimes(1);

    // Con estaDeshabilitado no emite
    fixture.componentRef.setInput('estaDeshabilitado', true);
    await fixture.whenStable();
    button.click();
    expect(spy).toHaveBeenCalledTimes(1);

    // Con enCurso no emite
    fixture.componentRef.setInput('estaDeshabilitado', false);
    fixture.componentRef.setInput('enCurso', true);
    await fixture.whenStable();
    button.click();
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
