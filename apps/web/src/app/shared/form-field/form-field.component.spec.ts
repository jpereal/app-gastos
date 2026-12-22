import { Component, computed, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { describe, expect, it } from 'vitest';

import { EntradaImporteComponent } from './entrada-importe.component';
import {
  enfocarPrimerError,
  FocoPrimerErrorDirective,
  FormFieldComponent,
  obtenerClasesControlFormulario,
} from './form-field.component';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, FormFieldComponent, FocoPrimerErrorDirective],
  template: `
    <form [formGroup]="formulario" (ngSubmit)="enviar()">
      <app-form-field
        etiqueta="Correo electrónico"
        idCampo="campo-email"
        [mensajeError]="errorEmail()"
      >
        <input
          id="campo-email"
          type="email"
          formControlName="email"
          [class]="clasesEmail()"
        />
      </app-form-field>

      <app-form-field
        etiqueta="Nombre"
        idCampo="campo-nombre"
        [mensajeError]="errorNombre()"
        [ayuda]="ayudaNombre()"
      >
        <input
          id="campo-nombre"
          type="text"
          formControlName="nombre"
          [class]="clasesNombre()"
        />
      </app-form-field>

      <button type="submit" id="btn-submit">Enviar</button>
    </form>
  `,
})
class FormularioPruebaComponent {
  readonly formulario = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    nombre: new FormControl('', [Validators.required]),
  });

  readonly errorEmail = signal<string | null>(null);
  readonly errorNombre = signal<string | null>(null);
  readonly ayudaNombre = signal<string | null>(null);

  readonly clasesEmail = computed(() =>
    obtenerClasesControlFormulario(!!this.errorEmail()),
  );

  readonly clasesNombre = computed(() =>
    obtenerClasesControlFormulario(!!this.errorNombre()),
  );

  enviar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      if (this.formulario.controls.email.invalid) {
        this.errorEmail.set('El correo es obligatorio');
      }
      if (this.formulario.controls.nombre.invalid) {
        this.errorNombre.set('El nombre es obligatorio');
      }
    }
  }
}

describe('Campos de formulario (T235, DESIGN.md §8.12)', () => {
  describe('obtenerClasesControlFormulario', () => {
    it('genera clases según DESIGN.md §8.12 con borde 1px borde, foco de 2px en tinta y campo-foco sin contorno (T398)', () => {
      const clasesNormal = obtenerClasesControlFormulario(false);
      expect(clasesNormal).toContain('campo-foco');
      expect(clasesNormal).toContain('border-borde');
      expect(clasesNormal).toContain('focus:border-2');
      expect(clasesNormal).toContain('focus:border-tinta');
      expect(clasesNormal).toContain('bg-tarjeta');
      expect(clasesNormal).toContain('text-tinta');
      expect(clasesNormal).toContain('rounded-md');
      expect(clasesNormal).toContain('px-3');
    });

    it('genera clases con borde destructivo cuando tiene error', () => {
      const clasesError = obtenerClasesControlFormulario(true);
      expect(clasesError).toContain('campo-foco');
      expect(clasesError).toContain('border-destructivo');
      expect(clasesError).toContain('focus:border-destructivo');
    });

    it('genera clases para modo consulta sin borde y fondo lienzo', () => {
      const clasesConsulta = obtenerClasesControlFormulario(false, { modoConsulta: true });
      expect(clasesConsulta).toContain('bg-lienzo');
      expect(clasesConsulta).toContain('border-transparent');
    });

    it('soporta altura de 48px en autenticación', () => {
      const clasesAuth = obtenerClasesControlFormulario(false, { autenticacion: true });
      expect(clasesAuth).toContain('h-12');
    });

    it('usa body-lg en móvil y body-md desde lg: para evitar ampliación en iOS (T369, RF-244)', () => {
      const clasesNormal = obtenerClasesControlFormulario(false);
      const clasesConsulta = obtenerClasesControlFormulario(false, { modoConsulta: true });
      expect(clasesNormal).toContain('text-body-lg lg:text-body-md');
      expect(clasesConsulta).toContain('text-body-lg lg:text-body-md');
    });
  });

  describe('FormFieldComponent con enlace aria-describedby', () => {
    let fixture: ComponentFixture<FormularioPruebaComponent>;
    let element: HTMLElement;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [FormularioPruebaComponent],
      }).compileComponents();

      fixture = TestBed.createComponent(FormularioPruebaComponent);
      fixture.detectChanges();
      await fixture.whenStable();
      element = fixture.nativeElement;
    });

    it('asocia la etiqueta con el campo mediante el atributo for', () => {
      const label = element.querySelector('label[for="campo-email"]');
      expect(label).not.toBeNull();
      expect(label?.textContent).toContain('Correo electrónico');
    });

    it('enlaza el mensaje de error con aria-describedby y fija aria-invalid="true"', async () => {
      const input = element.querySelector<HTMLInputElement>('#campo-email')!;
      expect(input.getAttribute('aria-describedby')).toBeNull();
      expect(input.getAttribute('aria-invalid')).toBeNull();

      fixture.componentInstance.errorEmail.set('El correo es obligatorio');
      fixture.detectChanges();
      await fixture.whenStable();

      const errorP = element.querySelector('#campo-email-error');
      expect(errorP).not.toBeNull();
      expect(errorP?.getAttribute('role')).toBe('alert');
      expect(errorP?.textContent).toContain('El correo es obligatorio');

      expect(input.getAttribute('aria-describedby')).toBe('campo-email-error');
      expect(input.getAttribute('aria-invalid')).toBe('true');
    });

    it('enlaza el texto de ayuda con aria-describedby cuando no hay error', async () => {
      const input = element.querySelector<HTMLInputElement>('#campo-nombre')!;
      fixture.componentInstance.ayudaNombre.set('Introduce tu nombre completo');
      fixture.detectChanges();
      await fixture.whenStable();

      const ayudaP = element.querySelector('#campo-nombre-ayuda');
      expect(ayudaP).not.toBeNull();
      expect(input.getAttribute('aria-describedby')).toBe('campo-nombre-ayuda');
      expect(input.getAttribute('aria-invalid')).toBeNull();
    });
  });

  describe('Foco al primer campo con error al enviar', () => {
    it('lleva el foco al primer campo con error', async () => {
      await TestBed.configureTestingModule({
        imports: [FormularioPruebaComponent],
      }).compileComponents();

      const fixture = TestBed.createComponent(FormularioPruebaComponent);
      fixture.detectChanges();
      await fixture.whenStable();
      const el = fixture.nativeElement as HTMLElement;

      const btnSubmit = el.querySelector<HTMLButtonElement>('#btn-submit')!;
      btnSubmit.click();
      fixture.detectChanges();
      await fixture.whenStable();

      const inputEmail = el.querySelector<HTMLInputElement>('#campo-email')!;
      expect(inputEmail.getAttribute('aria-invalid')).toBe('true');

      const enfocado = enfocarPrimerError(el);
      expect(enfocado).toBe(inputEmail);
    });
  });

  describe('EntradaImporteComponent (DESIGN.md §8.12)', () => {
    let fixture: ComponentFixture<EntradaImporteComponent>;
    let component: EntradaImporteComponent;
    let element: HTMLElement;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [EntradaImporteComponent],
      }).compileComponents();

      fixture = TestBed.createComponent(EntradaImporteComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      await fixture.whenStable();
      element = fixture.nativeElement;
    });

    it('presenta bloque con fondo melocoton-suave, radio rounded-lg y relleno 16x18px', () => {
      const bloque = element.querySelector('div')!;
      expect(bloque.className).toContain('bg-melocoton-suave');
      expect(bloque.className).toContain('rounded-lg');
      expect(bloque.className).toContain('py-4');
      expect(bloque.className).toContain('px-4.5');
      expect(bloque.className).toContain('transition-colors');
      expect(bloque.className).not.toContain('transition-all');
    });

    it('muestra etiqueta «Importe del gasto» por defecto y «Importe del ingreso» cuando el tipo es ingreso', async () => {
      const label = element.querySelector('label')!;
      expect(label.textContent).toContain('Importe del gasto');
      expect(label.className).toContain('text-label-sm');
      expect(label.className).toContain('text-texto-2');

      fixture.componentRef.setInput('tipo', 'ingreso');
      fixture.detectChanges();
      await fixture.whenStable();
      expect(label.textContent).toContain('Importe del ingreso');
    });

    it('muestra cifra en numeric-hero con teclado decimal y símbolo de la moneda en 20px', () => {
      const input = element.querySelector('input')!;
      expect(input.getAttribute('inputmode')).toBe('decimal');
      expect(input.getAttribute('name')).toBe('importe');
      expect(input.getAttribute('autocomplete')).toBe('off');
      expect(input.className).toContain('text-numeric-hero');
      expect(input.className).toContain('text-tinta');

      const simbolo = element.querySelector('span')!;
      expect(simbolo.textContent).toContain('€');
      expect(simbolo.className).toContain('text-[20px]');
      expect(simbolo.className).toContain('text-texto-2');
    });

    it('soporta modo consulta con readOnly y fondo lienzo', async () => {
      fixture.componentRef.setInput('modoConsulta', true);
      fixture.detectChanges();
      await fixture.whenStable();

      const input = element.querySelector('input')!;
      expect(input.readOnly).toBe(true);

      const bloque = element.querySelector('div')!;
      expect(bloque.className).toContain('bg-lienzo');
    });

    it('muestra error con borde en destructivo y mensaje con alert', async () => {
      fixture.componentRef.setInput('mensajeError', 'El importe debe ser mayor que 0');
      fixture.detectChanges();
      await fixture.whenStable();

      const bloque = element.querySelector('div')!;
      expect(bloque.className).toContain('border-destructivo');

      const error = element.querySelector('[role="alert"]')!;
      expect(error).not.toBeNull();
      expect(error.textContent).toContain('El importe debe ser mayor que 0');
      expect(error.className).toContain('text-destructivo');
    });

    it('implementa ControlValueAccessor escribiendo y emitiendo el valor', () => {
      component.writeValue('125,50');
      fixture.detectChanges();
      const input = element.querySelector('input')!;
      expect(input.value).toBe('125,50');

      let valorEmitido = '';
      component.registerOnChange((v) => {
        valorEmitido = v;
      });

      input.value = '200,00';
      input.dispatchEvent(new Event('input'));
      expect(valorEmitido).toBe('200,00');
    });
  });
});
