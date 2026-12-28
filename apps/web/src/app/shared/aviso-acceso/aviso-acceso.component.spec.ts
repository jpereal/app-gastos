import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { AvisoAccesoComponent, TipoIconoAvisoAcceso } from './aviso-acceso.component';

@Component({
  standalone: true,
  imports: [AvisoAccesoComponent],
  template: `
    <input id="campo-previo" type="text" />
    @if (visible()) {
      <app-aviso-acceso
        [icono]="icono()"
        [titulo]="titulo()"
        [texto]="texto()"
        [textoAccion]="textoAccion()"
        [enviando]="enviando()"
        [accionDeshabilitada]="accionDeshabilitada()"
        (accion)="pulsado = pulsado + 1"
      />
    }
  `,
})
class HostAvisoAccesoComponent {
  readonly visible = signal(true);
  readonly icono = signal<TipoIconoAvisoAcceso>('correo');
  readonly titulo = signal('Falta verificar tu correo');
  readonly texto = signal('Abre el enlace que te enviamos a ana@example.com para entrar.');
  readonly textoAccion = signal<string | null>('Reenviar el enlace');
  readonly enviando = signal(false);
  readonly accionDeshabilitada = signal(false);
  pulsado = 0;
}

describe('AvisoAccesoComponent (T399, DESIGN.md §8.31)', () => {
  let fixture: ComponentFixture<HostAvisoAccesoComponent>;
  let host: HostAvisoAccesoComponent;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostAvisoAccesoComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(HostAvisoAccesoComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
    el = fixture.nativeElement;
    document.body.appendChild(el);
  });

  afterEach(() => {
    el.remove();
  });

  it('variante 1: cuenta sin verificar con icono correo, título, texto y botón secundario «Reenviar el enlace» de 44 px', () => {
    const aviso = el.querySelector('[role="status"]')!;
    expect(aviso).not.toBeNull();
    expect(aviso.getAttribute('aria-live')).toBe('polite');
    expect(aviso.className).toContain('bg-melocoton-suave');
    expect(aviso.className).toContain('rounded-lg');

    const celdaIcono = aviso.querySelector('[aria-hidden="true"]')!;
    expect(celdaIcono.className).toContain('bg-melocoton');
    expect(celdaIcono.className).toContain('size-9.5');
    expect(celdaIcono.querySelector('app-icono')).not.toBeNull();

    expect(aviso.textContent).toContain('Falta verificar tu correo');
    expect(aviso.textContent).toContain('Abre el enlace que te enviamos a ana@example.com para entrar.');

    const boton = el.querySelector<HTMLButtonElement>('[data-testid="btn-accion-aviso-acceso"]')!;
    expect(boton).not.toBeNull();
    expect(boton.className).toContain('h-11');
    expect(boton.className).toContain('border-tinta');
    expect(boton.textContent?.trim()).toBe('Reenviar el enlace');
    expect(boton.disabled).toBe(false);

    boton.click();
    expect(host.pulsado).toBe(1);
  });

  it('bloquea el botón y muestra «Enviando…» mientras envía', async () => {
    host.enviando.set(true);
    fixture.detectChanges();
    await fixture.whenStable();

    const boton = el.querySelector<HTMLButtonElement>('[data-testid="btn-accion-aviso-acceso"]')!;
    expect(boton.disabled).toBe(true);
    expect(boton.textContent?.trim()).toBe('Enviando…');

    boton.click();
    expect(host.pulsado).toBe(0);
  });

  it('variante 2: enlace reenviado sin botón de acción', async () => {
    host.icono.set('correo');
    host.titulo.set('Te hemos enviado otro enlace');
    host.texto.set('Revisa ana@example.com. Vale durante 24 horas.');
    host.textoAccion.set(null);
    fixture.detectChanges();
    await fixture.whenStable();

    const aviso = el.querySelector('[role="status"]')!;
    expect(aviso.textContent).toContain('Te hemos enviado otro enlace');
    expect(aviso.textContent).toContain('Revisa ana@example.com. Vale durante 24 horas.');
    expect(el.querySelector('[data-testid="btn-accion-aviso-acceso"]')).toBeNull();
  });

  it('variante 3: límite de reenvíos superado con botón deshabilitado', async () => {
    host.icono.set('correo');
    host.titulo.set('Falta verificar tu correo');
    host.texto.set('Espera un minuto antes de pedir otro enlace.');
    host.textoAccion.set('Reenviar el enlace');
    host.accionDeshabilitada.set(true);
    fixture.detectChanges();
    await fixture.whenStable();

    const boton = el.querySelector<HTMLButtonElement>('[data-testid="btn-accion-aviso-acceso"]')!;
    expect(boton.disabled).toBe(true);
    expect(boton.textContent?.trim()).toBe('Reenviar el enlace');
  });

  it('variante 4: contraseña cambiada con icono hecho y sin botón', async () => {
    host.icono.set('hecho');
    host.titulo.set('Contraseña cambiada');
    host.texto.set('Ya puedes entrar con la nueva.');
    host.textoAccion.set(null);
    fixture.detectChanges();
    await fixture.whenStable();

    const aviso = el.querySelector('[role="status"]')!;
    expect(aviso.textContent).toContain('Contraseña cambiada');
    expect(aviso.textContent).toContain('Ya puedes entrar con la nueva.');
    expect(el.querySelector('[data-testid="btn-accion-aviso-acceso"]')).toBeNull();
  });

  it('no mueve el foco al aparecer', async () => {
    host.visible.set(false);
    fixture.detectChanges();
    await fixture.whenStable();

    const campo = el.querySelector<HTMLInputElement>('#campo-previo')!;
    campo.focus();
    expect(document.activeElement).toBe(campo);

    host.visible.set(true);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(document.activeElement).toBe(campo);
  });
});
