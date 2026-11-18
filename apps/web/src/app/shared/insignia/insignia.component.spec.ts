import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { InsigniaComponent } from './insignia.component';

describe('InsigniaComponent (T236, DESIGN.md §8.17)', () => {
  let fixture: ComponentFixture<InsigniaComponent>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InsigniaComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(InsigniaComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    element = fixture.nativeElement;
  });

  it('muestra la insignia con texto «Desactivada» por defecto', () => {
    const span = element.querySelector('span')!;
    expect(span).not.toBeNull();
    expect(span.textContent!.trim()).toBe('Desactivada');
  });

  it('aplica píldora con fondo divisor y texto caption en texto-2', () => {
    const span = element.querySelector('span')!;
    expect(span.className).toContain('rounded-full');
    expect(span.className).toContain('bg-divisor');
    expect(span.className).toContain('text-texto-2');
    expect(span.className).toContain('text-caption');
  });

  it('permite personalizar el texto si se requiere', async () => {
    fixture.componentRef.setInput('texto', 'Personalizada');
    fixture.detectChanges();
    await fixture.whenStable();

    const span = element.querySelector('span')!;
    expect(span.textContent!.trim()).toBe('Personalizada');
  });
});
