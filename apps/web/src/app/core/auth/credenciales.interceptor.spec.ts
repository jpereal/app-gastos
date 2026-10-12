import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { API_BASE_URL } from './auth.service';
import { credencialesInterceptor } from './credenciales.interceptor';

describe('credencialesInterceptor (T055)', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([credencialesInterceptor])),
        provideHttpClientTesting(),
        { provide: API_BASE_URL, useValue: 'http://localhost:3000/api' },
      ],
    });

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('adjunta withCredentials: true a toda petición dirigida a la URL base de la API', () => {
    http.get('http://localhost:3000/api/auth/me').subscribe();

    const req = httpMock.expectOne('http://localhost:3000/api/auth/me');
    expect(req.request.withCredentials).toBe(true);
    req.flush({});
  });

  it('adjunta withCredentials: true a peticiones relativas hacia /api', () => {
    http.get('/api/gastos').subscribe();

    const req = httpMock.expectOne('/api/gastos');
    expect(req.request.withCredentials).toBe(true);
    req.flush({});
  });
});
