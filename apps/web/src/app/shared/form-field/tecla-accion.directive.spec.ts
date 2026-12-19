import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { VistaService } from '../../core/ui/vista.service';
import { ConductaTeclaAccion, TeclaAccionDirective } from './tecla-accion.directive';

@Component({
  standalone: true,
  imports: [TeclaAccionDirective],
  template: `
    <form (submit)="alEnviar($event)">
      <input id="campo-1" type="text" [appTeclaAccion]="conducta1()" />
      <input id="campo-deshabilitado" type="text" disabled appTeclaAccion="siguiente" />
      <input id="campo-2" type="text" [appTeclaAccion]="conducta2()" />
      <input id="campo-cerrar" type="text" appTeclaAccion="cerrar" />
      <input id="campo-buscar" type="search" appTeclaAccion="buscar" />
      <button type="submit">Enviar</button>
    </form>
  `,
})
class FormularioTeclaPruebaComponent {
  readonly conducta1 = signal<ConductaTeclaAccion>('siguiente');
  readonly conducta2 = signal<ConductaTeclaAccion>('enviar');
  readonly envios = signal(0);

  alEnviar(evento: Event): void {
    evento.preventDefault();
    this.envios.update((n) => n + 1);
  }
}

describe('TeclaAccionDirective (T370, RF-243, D-68)', () => {
  let fixture: ComponentFixture<FormularioTeclaPruebaComponent>;
  let element: HTMLElement;
  const esEscritorio = signal(false);

  beforeEach(async () => {
    esEscritorio.set(false);
    await TestBed.configureTestingModule({
      imports: [FormularioTeclaPruebaComponent],
      providers: [{ provide: VistaService, useValue: { esEscritorio } }],
    }).compileComponents();

    fixture = TestBed.createComponent(FormularioTeclaPruebaComponent);
    fixture.detectChanges();
    element = fixture.nativeElement;
    document.body.appendChild(element);
  });

  afterEach(() => {
    element.remove();
  });

  it('asigna enterkeyhint en vista móvil según cada conducta y lo omite en escritorio', () => {
    const campo1 = element.querySelector<HTMLInputElement>('#campo-1')!;
    const campo2 = element.querySelector<HTMLInputElement>('#campo-2')!;
    const campoCerrar = element.querySelector<HTMLInputElement>('#campo-cerrar')!;
    const campoBuscar = element.querySelector<HTMLInputElement>('#campo-buscar')!;

    expect(campo1.getAttribute('enterkeyhint')).toBe('next');
    expect(campo2.getAttribute('enterkeyhint')).toBe('go');
    expect(campoCerrar.getAttribute('enterkeyhint')).toBe('done');
    expect(campoBuscar.getAttribute('enterkeyhint')).toBe('search');

    esEscritorio.set(true);
    fixture.detectChanges();

    expect(campo1.getAttribute('enterkeyhint')).toBeNull();
    expect(campo2.getAttribute('enterkeyhint')).toBeNull();
    expect(campoCerrar.getAttribute('enterkeyhint')).toBeNull();
    expect(campoBuscar.getAttribute('enterkeyhint')).toBeNull();
  });

  it('siguiente enfoca el siguiente campo de texto habilitado sin enviar el formulario', () => {
    const campo1 = element.querySelector<HTMLInputElement>('#campo-1')!;
    const campo2 = element.querySelector<HTMLInputElement>('#campo-2')!;
    campo1.focus();

    const evento = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    campo1.dispatchEvent(evento);

    expect(evento.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(campo2);
    expect(fixture.componentInstance.envios()).toBe(0);
  });

  it('cerrar y buscar quitan el foco y evitan el envío en móvil', () => {
    const campoCerrar = element.querySelector<HTMLInputElement>('#campo-cerrar')!;
    const blurCerrar = vi.spyOn(campoCerrar, 'blur');
    campoCerrar.focus();

    const evCerrar = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    campoCerrar.dispatchEvent(evCerrar);

    expect(evCerrar.defaultPrevented).toBe(true);
    expect(blurCerrar).toHaveBeenCalledTimes(1);
    expect(fixture.componentInstance.envios()).toBe(0);

    const campoBuscar = element.querySelector<HTMLInputElement>('#campo-buscar')!;
    const blurBuscar = vi.spyOn(campoBuscar, 'blur');
    campoBuscar.focus();

    const evBuscar = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    campoBuscar.dispatchEvent(evBuscar);

    expect(evBuscar.defaultPrevented).toBe(true);
    expect(blurBuscar).toHaveBeenCalledTimes(1);
    expect(fixture.componentInstance.envios()).toBe(0);
  });

  it('enviar deja actuar al navegador sin cancelar Intro en móvil', () => {
    const campo2 = element.querySelector<HTMLInputElement>('#campo-2')!;
    campo2.focus();

    const evento = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    campo2.dispatchEvent(evento);

    expect(evento.defaultPrevented).toBe(false);
  });

  it('no actúa durante la composición de texto (isComposing)', () => {
    const campo1 = element.querySelector<HTMLInputElement>('#campo-1')!;
    campo1.focus();

    const evento = new KeyboardEvent('keydown', {
      key: 'Enter',
      isComposing: true,
      bubbles: true,
      cancelable: true,
    });
    campo1.dispatchEvent(evento);

    expect(evento.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(campo1);
  });

  it('no intercepta Intro en vista de escritorio', () => {
    esEscritorio.set(true);
    fixture.detectChanges();

    const campoCerrar = element.querySelector<HTMLInputElement>('#campo-cerrar')!;
    const blurSpy = vi.spyOn(campoCerrar, 'blur');
    campoCerrar.focus();

    const evento = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    campoCerrar.dispatchEvent(evento);

    expect(evento.defaultPrevented).toBe(false);
    expect(blurSpy).not.toHaveBeenCalled();
  });
});
