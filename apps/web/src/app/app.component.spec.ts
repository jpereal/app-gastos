import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { VERSION_COMPARTIDA } from '@gastos/shared';
import type { Importe } from '@gastos/shared';

import { App } from './app.component';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it('crea el componente raíz de la aplicación', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('debe tener acceso a la versión compartida', () => {
    expect(VERSION_COMPARTIDA).toBeDefined();
    expect(typeof VERSION_COMPARTIDA).toBe('string');
  });

  it('debe importar y utilizar el tipo Importe del contrato', () => {
    const valor: Importe = '99.99';
    expect(valor).toBe('99.99');
  });

  it('renderiza el contenedor principal con router-outlet', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('router-outlet')).not.toBeNull();
  });
});
