import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { CategoriaPropia, CategoriaPropiaEntrada } from '@gastos/shared';

import { CategoriasService } from './categorias.service';
import type { CategoriasRepository } from './categorias.repository';

describe('T155 y T157 · CategoriasService', () => {
  let service: CategoriasService;
  let repositoryMock: {
    listarPropias: ReturnType<typeof vi.fn>;
    ejecutarConBloqueo: ReturnType<typeof vi.fn>;
  };
  let txRepoMock: {
    buscarMadre: ReturnType<typeof vi.fn>;
    listarNombresHermanas: ReturnType<typeof vi.fn>;
    normalizarNombres: ReturnType<typeof vi.fn>;
    existeIcono: ReturnType<typeof vi.fn>;
    contarPorTipo: ReturnType<typeof vi.fn>;
    crearCategoria: ReturnType<typeof vi.fn>;
    buscarPropia: ReturnType<typeof vi.fn>;
    actualizarCategoria: ReturnType<typeof vi.fn>;
    obtenerRama: ReturnType<typeof vi.fn>;
    contarMovimientosEnRama: ReturnType<typeof vi.fn>;
    recategorizarMovimientos: ReturnType<typeof vi.fn>;
    desactivarRama: ReturnType<typeof vi.fn>;
    eliminarRama: ReturnType<typeof vi.fn>;
    contarRecurrentesVivosEnRama: ReturnType<typeof vi.fn>;
    recategorizarRecurrentesTerminadosYEliminados: ReturnType<typeof vi.fn>;
    recategorizarTodosLosRecurrentes: ReturnType<typeof vi.fn>;
    pausarRecurrentesDeRama: ReturnType<typeof vi.fn>;
  };

  const idUser = '11111111-1111-4111-8111-111111111111';

  beforeEach(() => {
    txRepoMock = {
      buscarMadre: vi.fn(),
      listarNombresHermanas: vi.fn().mockResolvedValue([]),
      normalizarNombres: vi.fn().mockImplementation(async (nombres: string[]) =>
        nombres.map((nombre) => nombre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()),
      ),
      existeIcono: vi.fn().mockResolvedValue(true),
      contarPorTipo: vi.fn().mockResolvedValue(0),
      crearCategoria: vi.fn(),
      buscarPropia: vi.fn(),
      actualizarCategoria: vi.fn(),
      obtenerRama: vi.fn(),
      contarMovimientosEnRama: vi.fn().mockResolvedValue(0),
      recategorizarMovimientos: vi.fn().mockResolvedValue(0),
      desactivarRama: vi.fn(),
      eliminarRama: vi.fn(),
      contarRecurrentesVivosEnRama: vi.fn().mockResolvedValue(0),
      recategorizarRecurrentesTerminadosYEliminados: vi.fn().mockResolvedValue(undefined),
      recategorizarTodosLosRecurrentes: vi.fn().mockResolvedValue(0),
      pausarRecurrentesDeRama: vi.fn().mockResolvedValue(0),
    };

    repositoryMock = {
      listarPropias: vi.fn(),
      ejecutarConBloqueo: vi.fn().mockImplementation(async (_idUser, cb) => cb(txRepoMock)),
    };

    service = new CategoriasService(repositoryMock as unknown as CategoriasRepository);
  });

  it('listarPropias delega en el repositorio con el idUser recibido', async () => {
    const listaMock: CategoriaPropia[] = [
      {
        codCategoria: 10000001,
        codPadre: null,
        tipoMovimiento: 'gasto',
        nivel: 1,
        dscCategoria: 'Mascotas',
        orden: 1,
        codIcono: 1,
        activo: true,
        tieneMovimientosEnRama: false,
        tieneRecurrentesEnRama: false,
      },
    ];

    repositoryMock.listarPropias.mockResolvedValue(listaMock);

    const resultado = await service.listarPropias(idUser);

    expect(resultado).toEqual(listaMock);
    expect(repositoryMock.listarPropias).toHaveBeenCalledWith(idUser);
  });

  describe('T157 · crear rama', () => {
    it('crea una rama insertando de la raíz a las hojas dentro de una transacción con bloqueo', async () => {
      let nextCod = 10000001;
      txRepoMock.crearCategoria.mockImplementation(async (datos) => ({
        codCategoria: nextCod++,
        codPadre: datos.codPadre,
        tipoMovimiento: datos.tipoMovimiento,
        nivel: datos.nivel,
        dscCategoria: datos.dscCategoria,
        orden: datos.orden,
        codIcono: datos.codIcono,
        activo: true,
      }));

      const entrada: CategoriaPropiaEntrada = {
        tipoMovimiento: 'gasto',
        dscCategoria: 'Vehículos',
        codIcono: 42,
        subcategorias: [
          {
            dscCategoria: 'Moto',
            subcategorias: [{ dscCategoria: 'Casco' }],
          },
        ],
      };

      const resultado = await service.crear(idUser, entrada);

      expect(repositoryMock.ejecutarConBloqueo).toHaveBeenCalledWith(idUser, expect.any(Function));
      expect(txRepoMock.crearCategoria).toHaveBeenCalledTimes(3);

      expect(resultado).toHaveLength(3);
      // Raíz
      expect(resultado[0].dscCategoria).toBe('Vehículos');
      expect(resultado[0].nivel).toBe(1);
      expect(resultado[0].codIcono).toBe(42);
      expect(resultado[0].codPadre).toBeNull();

      // Hija nivel 2
      expect(resultado[1].dscCategoria).toBe('Moto');
      expect(resultado[1].nivel).toBe(2);
      expect(resultado[1].codIcono).toBeNull();
      expect(resultado[1].codPadre).toBe(resultado[0].codCategoria);

      // Nieta nivel 3
      expect(resultado[2].dscCategoria).toBe('Casco');
      expect(resultado[2].nivel).toBe(3);
      expect(resultado[2].codIcono).toBeNull();
      expect(resultado[2].codPadre).toBe(resultado[1].codCategoria);
    });

    it('si la validación de un nodo falla no se inserta ningún nodo', async () => {
      txRepoMock.listarNombresHermanas.mockResolvedValue(['Vehículos']);

      const entrada: CategoriaPropiaEntrada = {
        tipoMovimiento: 'gasto',
        dscCategoria: 'Vehículos',
        codIcono: 42,
      };

      await expect(service.crear(idUser, entrada)).rejects.toMatchObject({
        response: {
          codigo: 'NOMBRE_REPETIDO',
          mensaje: 'Ya existe una categoría «Vehículos» en ese mismo lugar',
        },
      });

      expect(txRepoMock.crearCategoria).not.toHaveBeenCalled();
    });

    it('rechaza un icono que no existe antes de insertar la rama', async () => {
      txRepoMock.existeIcono.mockResolvedValue(false);

      await expect(
        service.crear(idUser, {
          tipoMovimiento: 'gasto',
          dscCategoria: 'Mascotas',
          codIcono: 999,
        }),
      ).rejects.toMatchObject({
        response: { codigo: 'VALIDACION', mensaje: 'El código de icono no es válido' },
      });
      expect(txRepoMock.crearCategoria).not.toHaveBeenCalled();
    });
  });

  describe('T158 · actualizar (renombrar)', () => {
    it('renombra una categoría propia validando la regla de hermanas y devolviendo la rama', async () => {
      const codCategoria = 10000001;
      txRepoMock.buscarPropia.mockResolvedValue({
        codCategoria,
        idUser,
        tipoMovimiento: 'gasto',
        dscCategoria: 'Nombre viejo',
        codPadre: null,
        nivel: 1,
        orden: 1,
        codIcono: 1,
        activo: true,
      });

      const ramaMock: CategoriaPropia[] = [
        {
          codCategoria,
          codPadre: null,
          tipoMovimiento: 'gasto',
          nivel: 1,
          dscCategoria: 'Nombre nuevo',
          orden: 1,
          codIcono: 1,
          activo: true,
          tieneMovimientosEnRama: false,
          tieneRecurrentesEnRama: false,
        },
      ];
      txRepoMock.obtenerRama.mockResolvedValue(ramaMock);

      const resultado = await service.actualizar(idUser, codCategoria, {
        dscCategoria: 'Nombre nuevo',
      });

      expect(txRepoMock.actualizarCategoria).toHaveBeenCalledWith(codCategoria, {
        dscCategoria: 'Nombre nuevo',
        codPadre: null,
        nivel: 1,
        codIcono: 1,
      });
      expect(resultado).toEqual(ramaMock);
    });

    it('falla con 404 si la categoría no existe o es ajena/del sistema', async () => {
      txRepoMock.buscarPropia.mockResolvedValue(null);

      await expect(
        service.actualizar(idUser, 101, { dscCategoria: 'Hack' }),
      ).rejects.toMatchObject({
        response: {
          codigo: 'NO_ENCONTRADO',
        },
      });
    });

    it('falla con 400 si se envía un cuerpo sin ningún campo a modificar', async () => {
      await expect(
        service.actualizar(idUser, 10000001, {}),
      ).rejects.toMatchObject({
        response: {
          codigo: 'VALIDACION',
        },
      });
    });

    it('rechaza cambiar el icono sin mover la categoría a nivel 1 (H-02)', async () => {
      txRepoMock.buscarPropia.mockResolvedValue({
        codCategoria: 10000001,
        idUser,
        tipoMovimiento: 'gasto',
        dscCategoria: 'Nivel 1 Existente',
        codPadre: null,
        nivel: 1,
        orden: 1000,
        codIcono: 1,
        activo: true,
      });
      txRepoMock.obtenerRama.mockResolvedValue([]);

      await expect(
        service.actualizar(idUser, 10000001, { codIcono: 5 }),
      ).rejects.toMatchObject({
        response: {
          codigo: 'CATEGORIA_NO_VALIDA',
        },
      });

      await expect(
        service.actualizar(idUser, 10000001, { codPadre: null, codIcono: 5 }),
      ).rejects.toMatchObject({
        response: {
          codigo: 'CATEGORIA_NO_VALIDA',
        },
      });
    });
  });

  describe('T159 · actualizar (mover)', () => {
    it('mueve una categoría a nivel 1 exigiendo codIcono y ajustando el nivel de descendientes', async () => {
      const codPadreOriginal = 10000001;
      const codCategoria = 10000002;
      const codHija = 10000003;

      txRepoMock.buscarPropia.mockResolvedValue({
        codCategoria,
        idUser,
        tipoMovimiento: 'gasto',
        dscCategoria: 'Mover A Nivel 1',
        codPadre: codPadreOriginal,
        nivel: 2,
        orden: 1,
        codIcono: null,
        activo: true,
      });

      const ramaMock: CategoriaPropia[] = [
        {
          codCategoria,
          codPadre: codPadreOriginal,
          tipoMovimiento: 'gasto',
          nivel: 2,
          dscCategoria: 'Mover A Nivel 1',
          orden: 1,
          codIcono: null,
          activo: true,
          tieneMovimientosEnRama: false,
          tieneRecurrentesEnRama: false,
        },
        {
          codCategoria: codHija,
          codPadre: codCategoria,
          tipoMovimiento: 'gasto',
          nivel: 3,
          dscCategoria: 'Hija Nivel 3',
          orden: 1,
          codIcono: null,
          activo: true,
          tieneMovimientosEnRama: false,
          tieneRecurrentesEnRama: false,
        },
      ];
      txRepoMock.obtenerRama.mockResolvedValue(ramaMock);

      await service.actualizar(idUser, codCategoria, {
        codPadre: null,
        codIcono: 10,
      });

      // Raíz pasa a nivel 1 con su icono
      expect(txRepoMock.actualizarCategoria).toHaveBeenCalledWith(codCategoria, {
        dscCategoria: 'Mover A Nivel 1',
        codPadre: null,
        nivel: 1,
        codIcono: 10,
      });

      // Hija pasa de nivel 3 a nivel 2 (delta = -1)
      expect(txRepoMock.actualizarCategoria).toHaveBeenCalledWith(codHija, {
        nivel: 2,
      });
    });

    it('rechaza al subir a nivel 1 un icono que no existe', async () => {
      const codCategoria = 10000002;
      txRepoMock.buscarPropia.mockResolvedValue({
        codCategoria,
        idUser,
        tipoMovimiento: 'gasto',
        dscCategoria: 'Mover A Nivel 1',
        codPadre: 10000001,
        nivel: 2,
        orden: 1000,
        codIcono: null,
        activo: true,
      });
      txRepoMock.obtenerRama.mockResolvedValue([
        {
          codCategoria,
          codPadre: 10000001,
          tipoMovimiento: 'gasto',
          nivel: 2,
          dscCategoria: 'Mover A Nivel 1',
          orden: 1000,
          codIcono: null,
          activo: true,
          tieneMovimientosEnRama: false,
        },
      ]);
      txRepoMock.existeIcono.mockResolvedValue(false);

      await expect(
        service.actualizar(idUser, codCategoria, { codPadre: null, codIcono: 999 }),
      ).rejects.toMatchObject({
        response: { codigo: 'VALIDACION', mensaje: 'El código de icono no es válido' },
      });
      expect(txRepoMock.actualizarCategoria).not.toHaveBeenCalled();
    });

    it('rechaza mover a nivel 1 sin codIcono', async () => {
      txRepoMock.buscarPropia.mockResolvedValue({
        codCategoria: 10000002,
        idUser,
        tipoMovimiento: 'gasto',
        dscCategoria: 'Subcat',
        codPadre: 10000001,
        nivel: 2,
        orden: 1,
        codIcono: null,
        activo: true,
      });

      txRepoMock.obtenerRama.mockResolvedValue([
        {
          codCategoria: 10000002,
          codPadre: 10000001,
          tipoMovimiento: 'gasto',
          nivel: 2,
          dscCategoria: 'Subcat',
          orden: 1,
          codIcono: null,
          activo: true,
          tieneMovimientosEnRama: false,
        },
      ]);

      await expect(
        service.actualizar(idUser, 10000002, { codPadre: null }),
      ).rejects.toMatchObject({
        response: {
          codigo: 'CATEGORIA_NO_VALIDA',
          mensaje: 'El icono es obligatorio para categorías de nivel 1',
        },
      });
    });

    it('rechaza nueva madre que pertenezca a la propia rama', async () => {
      const codCategoria = 10000001;
      const codHija = 10000002;

      txRepoMock.buscarPropia.mockResolvedValue({
        codCategoria,
        idUser,
        tipoMovimiento: 'gasto',
        dscCategoria: 'Raiz',
        codPadre: null,
        nivel: 1,
        orden: 1,
        codIcono: 1,
        activo: true,
      });

      txRepoMock.obtenerRama.mockResolvedValue([
        {
          codCategoria,
          codPadre: null,
          tipoMovimiento: 'gasto',
          nivel: 1,
          dscCategoria: 'Raiz',
          orden: 1,
          codIcono: 1,
          activo: true,
          tieneMovimientosEnRama: false,
        },
        {
          codCategoria: codHija,
          codPadre: codCategoria,
          tipoMovimiento: 'gasto',
          nivel: 2,
          dscCategoria: 'Hija',
          orden: 1,
          codIcono: null,
          activo: true,
          tieneMovimientosEnRama: false,
        },
      ]);

      await expect(
        service.actualizar(idUser, codCategoria, { codPadre: codHija }),
      ).rejects.toMatchObject({
        response: {
          codigo: 'CATEGORIA_NO_VALIDA',
          mensaje: 'La nueva madre no puede pertenecer a la propia rama',
        },
      });
    });

    it('rechaza superar el nivel 3 al mover una rama con descendientes', async () => {
      const codCategoria = 10000001;
      const codHija = 10000002;

      txRepoMock.buscarPropia.mockResolvedValue({
        codCategoria,
        idUser,
        tipoMovimiento: 'gasto',
        dscCategoria: 'Raiz',
        codPadre: null,
        nivel: 1,
        orden: 1,
        codIcono: 1,
        activo: true,
      });

      // Rama de 2 niveles (raíz nivel 1 + hija nivel 2 => altura = 1)
      txRepoMock.obtenerRama.mockResolvedValue([
        {
          codCategoria,
          codPadre: null,
          tipoMovimiento: 'gasto',
          nivel: 1,
          dscCategoria: 'Raiz',
          orden: 1,
          codIcono: 1,
          activo: true,
          tieneMovimientosEnRama: false,
        },
        {
          codCategoria: codHija,
          codPadre: codCategoria,
          tipoMovimiento: 'gasto',
          nivel: 2,
          dscCategoria: 'Hija',
          orden: 1,
          codIcono: null,
          activo: true,
          tieneMovimientosEnRama: false,
        },
      ]);

      // Madre destino en nivel 2: nuevoNivelRaiz = 3 -> 3 + 1 = 4 > 3 -> Rechazado
      txRepoMock.buscarMadre.mockResolvedValue({
        codCategoria: 200,
        nivel: 2,
        tipoMovimiento: 'gasto',
        activo: true,
      });

      await expect(
        service.actualizar(idUser, codCategoria, { codPadre: 200 }),
      ).rejects.toMatchObject({
        response: {
          codigo: 'CATEGORIA_NO_VALIDA',
          mensaje: 'La rama no puede superar el nivel 3',
        },
      });
    });
  });

  describe('T160 · actualizar (reactivar)', () => {
    it('reactiva toda la rama con activo: true cuando la madre está activa', async () => {
      const codPadre = 10000;
      const codCategoria = 10000001;
      const codHija = 10000002;

      txRepoMock.buscarPropia.mockResolvedValue({
        codCategoria,
        idUser,
        tipoMovimiento: 'gasto',
        dscCategoria: 'Raiz Inactiva',
        codPadre,
        nivel: 2,
        orden: 1,
        codIcono: null,
        activo: false,
      });

      const ramaMock: CategoriaPropia[] = [
        {
          codCategoria,
          codPadre,
          tipoMovimiento: 'gasto',
          nivel: 2,
          dscCategoria: 'Raiz Inactiva',
          orden: 1,
          codIcono: null,
          activo: false,
          tieneMovimientosEnRama: true,
          tieneRecurrentesEnRama: false,
        },
        {
          codCategoria: codHija,
          codPadre: codCategoria,
          tipoMovimiento: 'gasto',
          nivel: 3,
          dscCategoria: 'Hija Inactiva',
          orden: 1,
          codIcono: null,
          activo: false,
          tieneMovimientosEnRama: true,
          tieneRecurrentesEnRama: false,
        },
      ];
      txRepoMock.obtenerRama.mockResolvedValue(ramaMock);

      txRepoMock.buscarMadre.mockResolvedValue({
        codCategoria: codPadre,
        tipoMovimiento: 'gasto',
        nivel: 1,
        activo: true,
      });

      await service.actualizar(idUser, codCategoria, { activo: true });

      // Se actualizan raíz y descendientes con activo: true
      expect(txRepoMock.actualizarCategoria).toHaveBeenCalledWith(codCategoria, expect.objectContaining({
        activo: true,
      }));
      expect(txRepoMock.actualizarCategoria).toHaveBeenCalledWith(codHija, expect.objectContaining({
        activo: true,
      }));
    });

    it('con la madre desactivada responde 409 CATEGORIA_DESACTIVADA', async () => {
      const codPadre = 10000010;
      const codCategoria = 10000011;

      txRepoMock.buscarPropia.mockResolvedValue({
        codCategoria,
        idUser,
        tipoMovimiento: 'gasto',
        dscCategoria: 'Hija Con Madre Desactivada',
        codPadre,
        nivel: 2,
        orden: 1,
        codIcono: null,
        activo: false,
      });

      txRepoMock.obtenerRama.mockResolvedValue([
        {
          codCategoria,
          codPadre,
          tipoMovimiento: 'gasto',
          nivel: 2,
          dscCategoria: 'Hija Con Madre Desactivada',
          orden: 1,
          codIcono: null,
          activo: false,
          tieneMovimientosEnRama: true,
        },
      ]);

      txRepoMock.buscarMadre.mockResolvedValue({
        codCategoria: codPadre,
        tipoMovimiento: 'gasto',
        nivel: 1,
        activo: false, // Madre desactivada
      });

      await expect(
        service.actualizar(idUser, codCategoria, { activo: true }),
      ).rejects.toMatchObject({
        response: {
          codigo: 'CATEGORIA_DESACTIVADA',
          mensaje: 'La categoría madre está desactivada',
        },
      });
    });

    it('si un nombre de la rama choca con una hermana activa responde 409 NOMBRE_REPETIDO', async () => {
      const codCategoria = 10000001;
      const codHija = 10000002;

      txRepoMock.buscarPropia.mockResolvedValue({
        codCategoria,
        idUser,
        tipoMovimiento: 'gasto',
        dscCategoria: 'Raiz Inactiva',
        codPadre: null,
        nivel: 1,
        orden: 1,
        codIcono: 1,
        activo: false,
      });

      txRepoMock.obtenerRama.mockResolvedValue([
        {
          codCategoria,
          codPadre: null,
          tipoMovimiento: 'gasto',
          nivel: 1,
          dscCategoria: 'Raiz Inactiva',
          orden: 1,
          codIcono: 1,
          activo: false,
          tieneMovimientosEnRama: true,
        },
        {
          codCategoria: codHija,
          codPadre: codCategoria,
          tipoMovimiento: 'gasto',
          nivel: 2,
          dscCategoria: 'Hija Conflicto',
          orden: 1,
          codIcono: null,
          activo: false,
          tieneMovimientosEnRama: true,
        },
      ]);

      // Hija choca con otra hermana activa
      txRepoMock.listarNombresHermanas.mockImplementation(async (codPadre) => {
        if (codPadre === codCategoria) {
          return ['Hija Conflicto'];
        }
        return [];
      });

      await expect(
        service.actualizar(idUser, codCategoria, { activo: true }),
      ).rejects.toMatchObject({
        response: {
          codigo: 'NOMBRE_REPETIDO',
          mensaje: expect.stringContaining('Hija Conflicto'),
        },
      });
    });

    it('combinada con dscCategoria reactiva y renombra en la misma petición', async () => {
      const codCategoria = 10000001;

      txRepoMock.buscarPropia.mockResolvedValue({
        codCategoria,
        idUser,
        tipoMovimiento: 'gasto',
        dscCategoria: 'Nombre Chocaba',
        codPadre: null,
        nivel: 1,
        orden: 1,
        codIcono: 1,
        activo: false,
      });

      txRepoMock.obtenerRama.mockResolvedValue([
        {
          codCategoria,
          codPadre: null,
          tipoMovimiento: 'gasto',
          nivel: 1,
          dscCategoria: 'Nombre Chocaba',
          orden: 1,
          codIcono: 1,
          activo: false,
          tieneMovimientosEnRama: true,
        },
      ]);

      txRepoMock.listarNombresHermanas.mockResolvedValue([]);

      await service.actualizar(idUser, codCategoria, {
        activo: true,
        dscCategoria: 'Nombre Resuelto',
      });

      expect(txRepoMock.actualizarCategoria).toHaveBeenCalledWith(codCategoria, expect.objectContaining({
        activo: true,
        dscCategoria: 'Nombre Resuelto',
      }));
    });
  });

  describe('T161 · eliminar rama', () => {
    const codCategoria = 10000001;
    const codHija = 10000002;

    const ramaMock: CategoriaPropia[] = [
      {
        codCategoria,
        codPadre: null,
        tipoMovimiento: 'gasto',
        nivel: 1,
        dscCategoria: 'Raiz Borrar',
        orden: 1,
        codIcono: 1,
        activo: true,
        tieneMovimientosEnRama: false,
        tieneRecurrentesEnRama: false,
      },
      {
        codCategoria: codHija,
        codPadre: codCategoria,
        tipoMovimiento: 'gasto',
        nivel: 2,
        dscCategoria: 'Hija Borrar',
        orden: 1,
        codIcono: null,
        activo: true,
        tieneMovimientosEnRama: false,
        tieneRecurrentesEnRama: false,
      },
    ];

    beforeEach(() => {
      txRepoMock.buscarPropia.mockResolvedValue({
        codCategoria,
        idUser,
        tipoMovimiento: 'gasto',
        dscCategoria: 'Raiz Borrar',
        codPadre: null,
        nivel: 1,
        orden: 1,
        codIcono: 1,
        activo: true,
      });

      txRepoMock.obtenerRama.mockResolvedValue(ramaMock);
    });

    it('sin movimientos borra la rama de nietas a raíz e ignora destino', async () => {
      txRepoMock.contarMovimientosEnRama.mockResolvedValue(0);
      txRepoMock.contarRecurrentesVivosEnRama.mockResolvedValue(0);

      const resultado = await service.eliminar(idUser, codCategoria, { recategorizarEn: 10000 });

      expect(resultado).toEqual({
        resultado: 'borrada',
        movimientosRecategorizados: 0,
        recurrentesRecategorizados: 0,
        recurrentesPausados: 0,
      });
      // Comprobar orden de borrado: hija (nivel 2) antes que raíz (nivel 1)
      expect(txRepoMock.eliminarRama).toHaveBeenCalledWith([codHija, codCategoria]);
      expect(txRepoMock.recategorizarMovimientos).not.toHaveBeenCalled();
      expect(txRepoMock.recategorizarRecurrentesTerminadosYEliminados).toHaveBeenCalledWith([codCategoria, codHija]);
    });

    it('con movimientos y destino válido recategoriza y borra la rama', async () => {
      txRepoMock.contarMovimientosEnRama.mockResolvedValue(7);
      txRepoMock.recategorizarMovimientos.mockResolvedValue(7);
      txRepoMock.contarRecurrentesVivosEnRama.mockResolvedValue(2);
      txRepoMock.recategorizarTodosLosRecurrentes.mockResolvedValue(2);

      txRepoMock.buscarMadre.mockResolvedValue({
        codCategoria: 10000,
        tipoMovimiento: 'gasto',
        nivel: 1,
        activo: true,
      });

      const resultado = await service.eliminar(idUser, codCategoria, { recategorizarEn: 10000 });

      expect(resultado).toEqual({
        resultado: 'borrada',
        movimientosRecategorizados: 7,
        recurrentesRecategorizados: 2,
        recurrentesPausados: 0,
      });
      expect(txRepoMock.recategorizarMovimientos).toHaveBeenCalledWith([codCategoria, codHija], 10000);
      expect(txRepoMock.recategorizarTodosLosRecurrentes).toHaveBeenCalledWith([codCategoria, codHija], 10000);
      expect(txRepoMock.eliminarRama).toHaveBeenCalledWith([codHija, codCategoria]);
    });

    it('con movimientos y sin destino desactiva la rama', async () => {
      txRepoMock.contarMovimientosEnRama.mockResolvedValue(4);
      txRepoMock.contarRecurrentesVivosEnRama.mockResolvedValue(3);
      txRepoMock.pausarRecurrentesDeRama.mockResolvedValue(3);

      const resultado = await service.eliminar(idUser, codCategoria, {});

      expect(resultado).toEqual({
        resultado: 'desactivada',
        movimientosRecategorizados: 0,
        recurrentesRecategorizados: 0,
        recurrentesPausados: 3,
      });
      expect(txRepoMock.desactivarRama).toHaveBeenCalledWith([codCategoria, codHija]);
      expect(txRepoMock.pausarRecurrentesDeRama).toHaveBeenCalledWith([codCategoria, codHija]);
      expect(txRepoMock.eliminarRama).not.toHaveBeenCalled();
    });

    it('sin movimientos pero con recurrentes vivos y sin destino desactiva la rama y pausa recurrentes (RF-168)', async () => {
      txRepoMock.contarMovimientosEnRama.mockResolvedValue(0);
      txRepoMock.contarRecurrentesVivosEnRama.mockResolvedValue(2);
      txRepoMock.pausarRecurrentesDeRama.mockResolvedValue(2);

      const resultado = await service.eliminar(idUser, codCategoria, {});

      expect(resultado).toEqual({
        resultado: 'desactivada',
        movimientosRecategorizados: 0,
        recurrentesRecategorizados: 0,
        recurrentesPausados: 2,
      });
      expect(txRepoMock.desactivarRama).toHaveBeenCalledWith([codCategoria, codHija]);
      expect(txRepoMock.pausarRecurrentesDeRama).toHaveBeenCalledWith([codCategoria, codHija]);
      expect(txRepoMock.eliminarRama).not.toHaveBeenCalled();
    });

    it('sin movimientos pero con recurrentes vivos y destino válido recategoriza y borra la rama (RF-167)', async () => {
      txRepoMock.contarMovimientosEnRama.mockResolvedValue(0);
      txRepoMock.contarRecurrentesVivosEnRama.mockResolvedValue(2);
      txRepoMock.recategorizarMovimientos.mockResolvedValue(0);
      txRepoMock.recategorizarTodosLosRecurrentes.mockResolvedValue(2);

      txRepoMock.buscarMadre.mockResolvedValue({
        codCategoria: 10000,
        tipoMovimiento: 'gasto',
        nivel: 1,
        activo: true,
      });

      const resultado = await service.eliminar(idUser, codCategoria, { recategorizarEn: 10000 });

      expect(resultado).toEqual({
        resultado: 'borrada',
        movimientosRecategorizados: 0,
        recurrentesRecategorizados: 2,
        recurrentesPausados: 0,
      });
      expect(txRepoMock.recategorizarTodosLosRecurrentes).toHaveBeenCalledWith([codCategoria, codHija], 10000);
      expect(txRepoMock.eliminarRama).toHaveBeenCalledWith([codHija, codCategoria]);
    });

    it('rechaza destino perteneciente a la propia rama', async () => {
      txRepoMock.contarMovimientosEnRama.mockResolvedValue(2);

      await expect(
        service.eliminar(idUser, codCategoria, { recategorizarEn: codHija }),
      ).rejects.toMatchObject({
        response: {
          codigo: 'CATEGORIA_NO_VALIDA',
          mensaje: expect.stringContaining('propia rama'),
        },
      });
    });

    it('rechaza destino desactivado con 409 CATEGORIA_DESACTIVADA', async () => {
      txRepoMock.contarMovimientosEnRama.mockResolvedValue(2);

      txRepoMock.buscarMadre.mockResolvedValue({
        codCategoria: 20000,
        tipoMovimiento: 'gasto',
        nivel: 1,
        activo: false,
      });

      await expect(
        service.eliminar(idUser, codCategoria, { recategorizarEn: 20000 }),
      ).rejects.toMatchObject({
        response: {
          codigo: 'CATEGORIA_DESACTIVADA',
        },
      });
    });

    it('rechaza destino ajeno o de otro tipo con 400 CATEGORIA_NO_VALIDA', async () => {
      txRepoMock.contarMovimientosEnRama.mockResolvedValue(2);
      txRepoMock.buscarMadre.mockResolvedValue(null);

      await expect(
        service.eliminar(idUser, codCategoria, { recategorizarEn: 99999 }),
      ).rejects.toMatchObject({
        response: {
          codigo: 'CATEGORIA_NO_VALIDA',
        },
      });
    });
  });
});
