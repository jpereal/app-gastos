import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, beforeEach, afterEach } from 'vitest';

import type { Categoria, CategoriaPropia, UsuarioPerfil } from '@gastos/shared';

import { API_BASE_URL, AuthService } from './auth/auth.service';
import { CatalogosService } from './catalogos.service';
import { CategoriasService } from './categorias.service';

const CATEGORIAS_SISTEMA_MOCK: Categoria[] = [
  {
    codCategoria: 10000,
    codPadre: null,
    tipoMovimiento: 'gasto',
    nivel: 1,
    dscCategoria: 'Hogar',
    orden: 1,
    codIcono: 1,
  },
  {
    codCategoria: 10100,
    codPadre: 10000,
    tipoMovimiento: 'gasto',
    nivel: 2,
    dscCategoria: 'Vivienda',
    orden: 1,
    codIcono: null,
  },
  {
    codCategoria: 500000,
    codPadre: null,
    tipoMovimiento: 'ingreso',
    nivel: 1,
    dscCategoria: 'Trabajo',
    orden: 1,
    codIcono: 21,
  },
];

const CATEGORIAS_PROPIAS_MOCK: CategoriaPropia[] = [
  {
    codCategoria: 10000001,
    codPadre: 10100,
    tipoMovimiento: 'gasto',
    nivel: 3,
    dscCategoria: 'Alquiler extra',
    orden: 1000,
    codIcono: null,
    activo: true,
    tieneMovimientosEnRama: true,
    tieneRecurrentesEnRama: false,
  },
  {
    codCategoria: 10000002,
    codPadre: null,
    tipoMovimiento: 'gasto',
    nivel: 1,
    dscCategoria: 'Hobbies desactivada con movimientos',
    orden: 1000,
    codIcono: 41,
    activo: false,
    tieneMovimientosEnRama: true,
    tieneRecurrentesEnRama: false,
  },
  {
    codCategoria: 10000003,
    codPadre: null,
    tipoMovimiento: 'gasto',
    nivel: 1,
    dscCategoria: 'Gastos desactivada sin movimientos',
    orden: 1000,
    codIcono: 42,
    activo: false,
    tieneMovimientosEnRama: false,
    tieneRecurrentesEnRama: false,
  },
  {
    codCategoria: 10000004,
    codPadre: null,
    tipoMovimiento: 'ingreso',
    nivel: 1,
    dscCategoria: 'Consultoría propia',
    orden: 1000,
    codIcono: 22,
    activo: true,
    tieneMovimientosEnRama: false,
    tieneRecurrentesEnRama: false,
  },
];

describe('CategoriasService (T164, RF-170, RF-172, RF-175)', () => {
  let service: CategoriasService;
  let httpMock: HttpTestingController;

  const usuarioActualSignal = signal<UsuarioPerfil | null>({
    email: 'test@example.com',
    nombre: 'Ana',
    apellidos: 'García',
    codPais: 'ES',
    codMoneda: 'EUR',
    fechaRegistro: '2026-01-01T00:00:00Z',
  });

  const authServiceMock = {
    usuarioActual: usuarioActualSignal.asReadonly(),
    estaAutenticado: () => usuarioActualSignal() !== null,
  };

  const categoriasSistemaSignal = signal<readonly Categoria[]>(CATEGORIAS_SISTEMA_MOCK);
  const catalogosServiceMock = {
    categorias: categoriasSistemaSignal.asReadonly(),
    cargados: signal(true).asReadonly(),
    cargarCatalogos: () => Promise.resolve(),
  };

  beforeEach(() => {
    usuarioActualSignal.set({
      email: 'test@example.com',
      nombre: 'Ana',
      apellidos: 'García',
      codPais: 'ES',
      codMoneda: 'EUR',
      fechaRegistro: '2026-01-01T00:00:00Z',
    });

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        CategoriasService,
        { provide: API_BASE_URL, useValue: 'http://localhost:3000/api' },
        { provide: AuthService, useValue: authServiceMock },
        { provide: CatalogosService, useValue: catalogosServiceMock },
      ],
    });

    service = TestBed.inject(CategoriasService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    TestBed.resetTestingModule();
  });

  it('debe crearse correctamente', () => {
    expect(service).toBeDefined();
  });

  it('une las del sistema y las propias y expone signals por tipo', async () => {
    // Al inicio las propias están vacías
    expect(service.categoriasSistema().length).toBe(3);
    expect(service.categoriasPropias().length).toBe(0);

    // Cargar propias
    const promesa = service.cargarPropias();
    const req = httpMock.expectOne('http://localhost:3000/api/categorias/propias');
    expect(req.request.method).toBe('GET');
    req.flush(CATEGORIAS_PROPIAS_MOCK);
    await promesa;

    expect(service.categoriasPropias().length).toBe(4);
    expect(service.todas().length).toBe(7);

    // Signals para alta y edición: SOLO ACTIVAS (RF-071, RF-170, RF-175)
    // Gastos activas: Hogar (10000), Vivienda (10100), Alquiler extra (10000001)
    // Se excluyen 10000002 y 10000003 porque activo === false
    const gastosActivas = service.categoriasAltaEdicionGastos();
    expect(gastosActivas.map((c) => c.codCategoria)).toEqual([10000, 10100, 10000001]);

    // Ingresos activas: Trabajo (500000), Consultoría propia (10000004)
    const ingresosActivas = service.categoriasAltaEdicionIngresos();
    expect(ingresosActivas.map((c) => c.codCategoria)).toEqual([500000, 10000004]);

    // Signals para filtros: ACTIVAS + DESACTIVADAS CON MOVIMIENTOS (RF-172, RF-175)
    // Gastos filtros: Hogar, Vivienda, Alquiler extra, y 10000002 (desactivada con movimientos).
    // 10000003 se excluye porque activo === false y tieneMovimientosEnRama === false.
    const categoriasFiltros = service.categoriasFiltros();
    expect(categoriasFiltros.map((c) => c.codCategoria)).toEqual([
      10000, 10100, 500000, 10000001, 10000002, 10000004,
    ]);
  });

  it('se vacía al cerrar sesión (limpiar)', async () => {
    const promesa = service.cargarPropias();
    const req = httpMock.expectOne('http://localhost:3000/api/categorias/propias');
    req.flush(CATEGORIAS_PROPIAS_MOCK);
    await promesa;

    expect(service.categoriasPropias().length).toBe(4);

    service.limpiar();
    expect(service.categoriasPropias().length).toBe(0);
    // Solo quedan las del sistema en las unificadas
    expect(service.todas().length).toBe(3);
  });

  it('descarta respuestas de cargarPropias iniciadas antes de limpiar (M-36, T164)', async () => {
    const promesaVieja = service.cargarPropias();
    const reqVieja = httpMock.expectOne('http://localhost:3000/api/categorias/propias');

    service.limpiar();

    reqVieja.flush(CATEGORIAS_PROPIAS_MOCK);
    await promesaVieja;

    expect(service.categoriasPropias().length).toBe(0);

    const promesaNueva = service.cargarPropias();
    const reqNueva = httpMock.expectOne('http://localhost:3000/api/categorias/propias');
    expect(reqNueva.request.method).toBe('GET');
    reqNueva.flush(CATEGORIAS_PROPIAS_MOCK);
    await promesaNueva;

    expect(service.categoriasPropias().length).toBe(4);
  });

  it('restablece el indicador al limpiar durante una carga en vuelo (M-50, T164)', async () => {
    const promesa = service.cargarPropias();
    const req = httpMock.expectOne('http://localhost:3000/api/categorias/propias');
    expect(service.cargandoPropias()).toBe(true);

    service.limpiar();
    expect(service.cargandoPropias()).toBe(false);

    req.flush(CATEGORIAS_PROPIAS_MOCK);
    await promesa;

    expect(service.cargandoPropias()).toBe(false);
    expect(service.categoriasPropias()).toEqual([]);
  });

  it('recarga las propias tras crear una categoría', async () => {
    const nueva = [CATEGORIAS_PROPIAS_MOCK[0]];
    const promesaCrear = service.crear({
      tipoMovimiento: 'gasto',
      dscCategoria: 'Nueva',
      codIcono: 1,
    });

    const reqPost = httpMock.expectOne('http://localhost:3000/api/categorias/propias');
    expect(reqPost.request.method).toBe('POST');
    reqPost.flush(nueva);
    await Promise.resolve();

    const reqGet = httpMock.expectOne('http://localhost:3000/api/categorias/propias');
    expect(reqGet.request.method).toBe('GET');
    reqGet.flush(nueva);

    await promesaCrear;
    expect(service.categoriasPropias().length).toBe(1);
  });

  it('recarga las propias tras renombrar, mover, reactivar y eliminar', async () => {
    // Renombrar
    const promesaRenombrar = service.renombrar(10000001, 'Nuevo nombre');
    const reqPatch1 = httpMock.expectOne('http://localhost:3000/api/categorias/propias/10000001');
    expect(reqPatch1.request.method).toBe('PATCH');
    reqPatch1.flush([{ ...CATEGORIAS_PROPIAS_MOCK[0], dscCategoria: 'Nuevo nombre' }]);
    await Promise.resolve();
    const reqGet1 = httpMock.expectOne('http://localhost:3000/api/categorias/propias');
    reqGet1.flush(CATEGORIAS_PROPIAS_MOCK);
    const resultadoRenombrar = await promesaRenombrar;
    expect(Array.isArray(resultadoRenombrar)).toBe(true);

    // Mover
    const promesaMover = service.mover(10000001, 10000, 1);
    const reqPatch2 = httpMock.expectOne('http://localhost:3000/api/categorias/propias/10000001');
    expect(reqPatch2.request.method).toBe('PATCH');
    reqPatch2.flush([{ ...CATEGORIAS_PROPIAS_MOCK[0], codPadre: 10000 }]);
    await Promise.resolve();
    const reqGet2 = httpMock.expectOne('http://localhost:3000/api/categorias/propias');
    reqGet2.flush(CATEGORIAS_PROPIAS_MOCK);
    const resultadoMover = await promesaMover;
    expect(Array.isArray(resultadoMover)).toBe(true);

    // Reactivar
    const promesaReactivar = service.reactivar(10000002);
    const reqPatch3 = httpMock.expectOne('http://localhost:3000/api/categorias/propias/10000002');
    expect(reqPatch3.request.method).toBe('PATCH');
    reqPatch3.flush([{ ...CATEGORIAS_PROPIAS_MOCK[1], activo: true }]);
    await Promise.resolve();
    const reqGet3 = httpMock.expectOne('http://localhost:3000/api/categorias/propias');
    reqGet3.flush(CATEGORIAS_PROPIAS_MOCK);
    const resultadoReactivar = await promesaReactivar;
    expect(Array.isArray(resultadoReactivar)).toBe(true);

    // Eliminar
    const promesaEliminar = service.eliminar(10000001);
    const reqDelete = httpMock.expectOne('http://localhost:3000/api/categorias/propias/10000001');
    expect(reqDelete.request.method).toBe('DELETE');
    reqDelete.flush({ resultado: 'borrada', movimientosRecategorizados: 0 });
    await Promise.resolve();
    const reqGet4 = httpMock.expectOne('http://localhost:3000/api/categorias/propias');
    reqGet4.flush([]);
    await promesaEliminar;

    expect(service.categoriasPropias().length).toBe(0);
  });

  it('obtenerRutaCategoria genera la miga de pan jerárquica', async () => {
    const promesa = service.cargarPropias();
    httpMock.expectOne('http://localhost:3000/api/categorias/propias').flush(CATEGORIAS_PROPIAS_MOCK);
    await promesa;

    // 10000001 cuelga de 10100 (Vivienda), que cuelga de 10000 (Hogar)
    const ruta = service.obtenerRutaCategoria(10000001);
    expect(ruta).toBe('Hogar › Vivienda › Alquiler extra');
  });
});
