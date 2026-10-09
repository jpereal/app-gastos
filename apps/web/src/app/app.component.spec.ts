import { TestBed } from '@angular/core/testing';
import { VERSION_COMPARTIDA } from '@gastos/shared';
import type { Importe } from '@gastos/shared';
import { App } from './app.component';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('should create the app', () => {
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

  it('should render title', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Hello, web');
  });
});
