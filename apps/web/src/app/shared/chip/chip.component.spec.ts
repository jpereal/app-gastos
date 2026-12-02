import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';

import { ChipComponent } from './chip.component';

@Component({
  standalone: true,
  imports: [ChipComponent],
  template: `
    <div role="radiogroup" aria-label="Temporalidad">
      @for (op of opciones; track op) {
        <app-chip
          rol="radio"
          [seleccionado]="elegido() === op"
          (pulsado)="elegido.set(op)"
        >
          {{ op }}
        </app-chip>
      }
    </div>
  `,
})
class RadioGroupHostComponent {
  readonly opciones = ['Trimestral', 'Mensual', 'Diario'];
  readonly elegido = signal('Mensual');
}

describe('ChipComponent (T236, DESIGN.md §8.11)', () => {
  let fixture: ComponentFixture<ChipComponent>;
  let component: ChipComponent;
  let element: HTMLElement;

  async function crearChip(inputs: Partial<{
    seleccionado: boolean;
    tipo: 'gasto' | 'ingreso' | null;
    deshabilitado: boolean;
    ariaLabel: string | null;
  }> = {}) {
    await TestBed.configureTestingModule({
      imports: [ChipComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ChipComponent);
    component = fixture.componentInstance;
    for (const [clave, valor] of Object.entries(inputs)) {
      fixture.componentRef.setInput(clave, valor);
    }
    fixture.detectChanges();
    await fixture.whenStable();
    element = fixture.nativeElement;
  }

  it('renderiza como píldora no seleccionada con fondo tarjeta, borde 1px borde y texto tinta', async () => {
    await crearChip({ seleccionado: false });
    const button = element.querySelector('button')!;
    expect(button.className).toContain('rounded-full');
    expect(button.className).toContain('bg-tarjeta');
    expect(button.className).toContain('border-borde');
    expect(button.className).toContain('text-tinta');
    expect(button.className).toContain('min-h-9');
    expect(button.getAttribute('aria-pressed')).toBe('false');
  });

  it('amplía el área pulsable a 44 px con pseudoelemento after (H-05, DESIGN.md §8.11)', async () => {
    await crearChip({ seleccionado: false });
    const button = element.querySelector('button')!;
    expect(button.classList.contains('min-h-9')).toBe(true);
    expect(button.classList.contains('relative')).toBe(true);
    expect(button.classList.contains('after:-inset-1.5')).toBe(true);
  });

  it('renderiza como píldora seleccionada con fondo tinta, texto sobre-tinta y aria-pressed="true"', async () => {
    await crearChip({ seleccionado: true });
    const button = element.querySelector('button')!;
    expect(button.className).toContain('bg-tinta');
    expect(button.className).toContain('text-sobre-tinta');
    expect(button.getAttribute('aria-pressed')).toBe('true');
  });

  it('renderiza flecha de tipo ingreso (arrow-down-left) con color ingreso o sobre-tinta', async () => {
    await crearChip({ tipo: 'ingreso', seleccionado: false });
    let svg = element.querySelector('svg')!;
    expect(svg).not.toBeNull();
    expect(svg.getAttribute('class')).toContain('text-ingreso');

    fixture.componentRef.setInput('seleccionado', true);
    fixture.detectChanges();
    await fixture.whenStable();
    svg = element.querySelector('svg')!;
    expect(svg.getAttribute('class')).toContain('text-sobre-tinta');
  });

  it('renderiza flecha de tipo gasto (arrow-up-right) con color gasto o sobre-tinta', async () => {
    await crearChip({ tipo: 'gasto', seleccionado: false });
    let svg = element.querySelector('svg')!;
    expect(svg).not.toBeNull();
    expect(svg.getAttribute('class')).toContain('text-gasto');

    fixture.componentRef.setInput('seleccionado', true);
    fixture.detectChanges();
    await fixture.whenStable();
    svg = element.querySelector('svg')!;
    expect(svg.getAttribute('class')).toContain('text-sobre-tinta');
  });

  it('aplica estado deshabilitado con atributo disabled y cursor no permitido', async () => {
    await crearChip({ deshabilitado: true });
    const button = element.querySelector('button')!;
    expect(button.disabled).toBe(true);
    expect(button.className).toContain('disabled:cursor-not-allowed');
  });

  it('emite evento pulsado con el nuevo estado al hacer clic', async () => {
    await crearChip({ seleccionado: false });
    const spy = vi.fn();
    component.pulsado.subscribe(spy);

    const button = element.querySelector('button')!;
    button.click();
    expect(spy).toHaveBeenCalledWith(true);
  });

  it('en rol="radio" mantiene un solo punto de tabulación y navega con flechas dentro de radiogroup (M-24)', async () => {
    await TestBed.configureTestingModule({
      imports: [RadioGroupHostComponent],
    }).compileComponents();

    const hostFixture = TestBed.createComponent(RadioGroupHostComponent);
    hostFixture.detectChanges();
    await hostFixture.whenStable();

    const hostEl = hostFixture.nativeElement as HTMLElement;
    const radios = Array.from(hostEl.querySelectorAll<HTMLButtonElement>('[role="radio"]'));
    expect(radios).toHaveLength(3);

    // Solo el seleccionado ('Mensual', índice 1) tiene tabindex="0"
    expect(radios[0].getAttribute('tabindex')).toBe('-1');
    expect(radios[1].getAttribute('tabindex')).toBe('0');
    expect(radios[2].getAttribute('tabindex')).toBe('-1');

    // ArrowRight pasa a 'Diario' (índice 2)
    radios[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', cancelable: true }));
    hostFixture.detectChanges();
    expect(hostFixture.componentInstance.elegido()).toBe('Diario');
    expect(radios[1].getAttribute('tabindex')).toBe('-1');
    expect(radios[2].getAttribute('tabindex')).toBe('0');

    // ArrowRight en el último vuelve al primero ('Trimestral', índice 0)
    radios[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', cancelable: true }));
    hostFixture.detectChanges();
    expect(hostFixture.componentInstance.elegido()).toBe('Trimestral');
    expect(radios[0].getAttribute('tabindex')).toBe('0');

    // ArrowLeft en el primero vuelve al último ('Diario', índice 2)
    radios[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', cancelable: true }));
    hostFixture.detectChanges();
    expect(hostFixture.componentInstance.elegido()).toBe('Diario');
    expect(radios[2].getAttribute('tabindex')).toBe('0');
  });
});
