import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';

import { BotonComponent } from './boton/boton.component';
import {
  FormFieldComponent,
  obtenerClasesControlFormulario,
} from './form-field/form-field.component';
import { MensajeComponent } from './mensaje/mensaje.component';

describe('Componentes base de interfaz (T052)', () => {
  beforeEach(() => {
    TestBed.resetTestingModule();
  });
  describe('BotonComponent', () => {
    it('renderiza un botón primario a ancho completo con altura mínima de 44px', async () => {
      await TestBed.configureTestingModule({
        imports: [BotonComponent],
      }).compileComponents();

      const fixture = TestBed.createComponent(BotonComponent);
      await fixture.whenStable();

      const button = (fixture.nativeElement as HTMLElement).querySelector('button');
      expect(button).not.toBeNull();
      expect(button?.className).toContain('bg-tinta');
      expect(button?.className).toContain('text-sobre-tinta');
      expect(button?.className).toContain('w-full');
      expect(button?.className).toContain('min-h-11');
      expect(button?.className).toContain('rounded-full');
      expect(button?.className).toContain('active:scale-98');
    });

    it('aplica variante destructiva y estado deshabilitado correctamente', async () => {
      await TestBed.configureTestingModule({
        imports: [BotonComponent],
      }).compileComponents();

      const fixture = TestBed.createComponent(BotonComponent);
      fixture.componentRef.setInput('variante', 'destructivo');
      fixture.componentRef.setInput('estaDeshabilitado', true);
      await fixture.whenStable();

      const button = (fixture.nativeElement as HTMLElement).querySelector('button');
      expect(button?.className).toContain('bg-destructivo');
      expect(button?.disabled).toBe(true);
    });
  });

  describe('FormFieldComponent', () => {
    it('muestra etiqueta, indicador opcional y mensaje de error cuando corresponde', async () => {
      await TestBed.configureTestingModule({
        imports: [FormFieldComponent],
      }).compileComponents();

      const fixture = TestBed.createComponent(FormFieldComponent);
      fixture.componentRef.setInput('etiqueta', 'Apellidos');
      fixture.componentRef.setInput('idCampo', 'campo-apellidos');
      fixture.componentRef.setInput('esOpcional', true);
      fixture.componentRef.setInput('mensajeError', 'Supera la longitud máxima');
      await fixture.whenStable();

      const el = fixture.nativeElement as HTMLElement;
      expect(el.querySelector('label')?.textContent).toContain('Apellidos');
      expect(el.textContent).toContain('opcional');
      expect(el.querySelector('[role="alert"]')?.textContent).toContain(
        'Supera la longitud máxima',
      );
    });

    it('genera clases de control con borde según estado (DESIGN.md §8.12)', () => {
      expect(obtenerClasesControlFormulario(false)).toContain('border-borde');
      expect(obtenerClasesControlFormulario(false)).toContain('focus:border-tinta');
      expect(obtenerClasesControlFormulario(true)).toContain('border-destructivo');
    });
  });

  describe('MensajeComponent', () => {
    it('renderiza notificación según DESIGN.md §8.20 con fondo tinta y aria-live polite', async () => {
      await TestBed.configureTestingModule({
        imports: [MensajeComponent],
      }).compileComponents();

      const fixture = TestBed.createComponent(MensajeComponent);
      fixture.componentRef.setInput('tipo', 'error');
      fixture.componentRef.setInput('texto', 'El correo o la contraseña no son correctos');
      await fixture.whenStable();

      const el = fixture.nativeElement as HTMLElement;
      const alerta = el.querySelector('[role="alert"]');
      expect(alerta).not.toBeNull();
      expect(alerta?.getAttribute('aria-live')).toBe('polite');
      expect(alerta?.className).toContain('bg-tinta');
      expect(alerta?.className).toContain('text-sobre-tinta');
      expect(alerta?.className).toContain('rounded-md');
      expect(alerta?.className).toContain('shadow-menu');
      expect(alerta?.textContent).toContain('El correo o la contraseña no son correctos');
    });

    it('renderiza notificación de éxito con role status y fondo tinta', async () => {
      await TestBed.configureTestingModule({
        imports: [MensajeComponent],
      }).compileComponents();

      const fixture = TestBed.createComponent(MensajeComponent);
      fixture.componentRef.setInput('tipo', 'exito');
      fixture.componentRef.setInput('texto', 'Gasto guardado correctamente');
      await fixture.whenStable();

      const el = fixture.nativeElement as HTMLElement;
      const status = el.querySelector('[role="status"]');
      expect(status).not.toBeNull();
      expect(status?.getAttribute('aria-live')).toBe('polite');
      expect(status?.className).toContain('bg-tinta');
      expect(status?.className).toContain('text-sobre-tinta');
      expect(status?.textContent).toContain('Gasto guardado correctamente');
    });
  });
});
