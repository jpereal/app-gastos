import * as fs from 'node:fs';
import * as path from 'node:path';
import * as dotenv from 'dotenv';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { PrismaClient, Prisma } from '@prisma/client';

import { CategoriasRepository } from '../src/categorias/categorias.repository';
import type { PrismaService } from '../src/prisma/prisma.service';

function buscarRaizMonorepo(desde: string): string {
  let dir = desde;
  while (dir !== path.dirname(dir)) {
    if (fs.existsSync(path.join(dir, 'pnpm-workspace.yaml'))) {
      return dir;
    }
    dir = path.dirname(dir);
  }
  return path.resolve(desde, '../../../');
}

dotenv.config({ path: path.resolve(buscarRaizMonorepo(__dirname), '.env') });
process.env.PROCESO_PROGRAMADO_ACTIVO = 'false';
process.env.CORREO_TRANSPORTE = 'simulado';
process.env.URL_PUBLICA = process.env.URL_PUBLICA || 'http://localhost:4200';

describe('T154 · Bloqueo de concurrencia por persona en categorías (D-26, RN-017)', () => {
  let prisma: PrismaClient;
  let repository: CategoriasRepository;
  let idUserA: string;
  let idUserB: string;

  const timestamp = Date.now();

  beforeAll(async () => {
    prisma = new PrismaClient();
    repository = new CategoriasRepository(prisma as unknown as PrismaService);

    // Creamos dos usuarios de prueba en f_usuario
    const usuarioA = await prisma.usuario.create({
      data: {
        email: `bloqueo_a_${timestamp}@ejemplo.com`,
        passHash: 'hash_ficticio_para_pruebas',
        nombre: 'Usuario Bloqueo A',
        codPais: 'ES',
        codMoneda: 'EUR',
      },
    });
    idUserA = usuarioA.idUser;

    const usuarioB = await prisma.usuario.create({
      data: {
        email: `bloqueo_b_${timestamp}@ejemplo.com`,
        passHash: 'hash_ficticio_para_pruebas',
        nombre: 'Usuario Bloqueo B',
        codPais: 'ES',
        codMoneda: 'EUR',
      },
    });
    idUserB = usuarioB.idUser;
  });

  afterAll(async () => {
    if (idUserA) {
      await prisma.movimiento.deleteMany({ where: { idUser: idUserA } });
      await prisma.categoria.deleteMany({ where: { idUser: idUserA } });
      await prisma.usuario.deleteMany({ where: { idUser: idUserA } });
    }
    if (idUserB) {
      await prisma.movimiento.deleteMany({ where: { idUser: idUserB } });
      await prisma.categoria.deleteMany({ where: { idUser: idUserB } });
      await prisma.usuario.deleteMany({ where: { idUser: idUserB } });
    }
    await prisma.$disconnect();
  });

  it('dos operaciones de escritura de la misma persona se serializan por SELECT ... FOR NO KEY UPDATE (D-26)', async () => {
    const ordenEjecucion: string[] = [];

    // Tarea 1: adquiere bloqueo y duerme 200ms
    const promesa1 = repository.ejecutarConBloqueo(idUserA, async () => {
      ordenEjecucion.push('inicio_1');
      await new Promise((resolve) => setTimeout(resolve, 200));
      ordenEjecucion.push('fin_1');
      return 'res1';
    });

    // Pequeño retardo para asegurar que Tarea 1 entra primero a la transacción
    await new Promise((resolve) => setTimeout(resolve, 30));

    // Tarea 2: intenta adquirir el bloqueo sobre idUserA. Debe esperar a que termine Tarea 1.
    const promesa2 = repository.ejecutarConBloqueo(idUserA, async () => {
      ordenEjecucion.push('inicio_2');
      ordenEjecucion.push('fin_2');
      return 'res2';
    });

    await Promise.all([promesa1, promesa2]);

    // inicio_2 debe ocurrir estrictamente después de fin_1
    expect(ordenEjecucion).toEqual(['inicio_1', 'fin_1', 'inicio_2', 'fin_2']);
  });

  it('dos operaciones de personas distintas no se bloquean entre sí (D-26)', async () => {
    const ordenEjecucion: string[] = [];

    // Tarea A sobre idUserA: duerme 250ms
    const promesaA = repository.ejecutarConBloqueo(idUserA, async () => {
      ordenEjecucion.push('inicio_A');
      await new Promise((resolve) => setTimeout(resolve, 250));
      ordenEjecucion.push('fin_A');
      return 'resA';
    });

    // Pequeño retardo
    await new Promise((resolve) => setTimeout(resolve, 30));

    // Tarea B sobre idUserB: no debe esperar a A
    const promesaB = repository.ejecutarConBloqueo(idUserB, async () => {
      ordenEjecucion.push('inicio_B');
      ordenEjecucion.push('fin_B');
      return 'resB';
    });

    await Promise.all([promesaA, promesaB]);

    // B debe iniciar y terminar mientras A sigue ejecutándose
    expect(ordenEjecucion[0]).toBe('inicio_A');
    expect(ordenEjecucion[1]).toBe('inicio_B');
    expect(ordenEjecucion[2]).toBe('fin_B');
    expect(ordenEjecucion[3]).toBe('fin_A');
  });

  it('con la transacción de categorías abierta, un alta de movimiento de la misma persona no espera (D-26, H-03)', async () => {
    const ordenEjecucion: string[] = [];

    // Tarea 1: Transacción de categorías sobre idUserA con bloqueo FOR NO KEY UPDATE que duerme 250ms
    const promesaCategoria = repository.ejecutarConBloqueo(idUserA, async () => {
      ordenEjecucion.push('inicio_categoria');
      await new Promise((resolve) => setTimeout(resolve, 250));
      ordenEjecucion.push('fin_categoria');
      return 'categoria_ok';
    });

    // Pequeño retardo para asegurar que la transacción de categorías ya ha adquirido el bloqueo
    await new Promise((resolve) => setTimeout(resolve, 30));

    const catSistema = await prisma.categoria.findFirst({
      where: { idUser: null, tipoMovimiento: 'gasto' },
    });
    if (!catSistema) throw new Error('No se encontró ninguna categoría de sistema para gasto');

    // Tarea 2: Alta de movimiento de la misma persona (idUserA).
    // Con FOR NO KEY UPDATE sobre f_usuario, la clave foránea f_movimiento -> f_usuario adquiere KEY SHARE,
    // que es compatible con NO KEY UPDATE, por lo que el alta de movimiento no espera a fin_categoria.
    const promesaMovimiento = (async () => {
      ordenEjecucion.push('inicio_movimiento');
      const mov = await prisma.movimiento.create({
        data: {
          idUser: idUserA,
          tipoMovimiento: 'gasto',
          dscMovimiento: 'Gasto concurrente sin espera',
          valueMovimiento: new Prisma.Decimal('15.50'),
          codMoneda: 'EUR',
          codCategoria: catSistema.codCategoria,
          fechaMovimiento: new Date('2026-11-01'),
        },
      });
      ordenEjecucion.push('fin_movimiento');
      return mov;
    })();

    const [, movCreado] = await Promise.all([promesaCategoria, promesaMovimiento]);

    // Limpieza puntual del movimiento creado
    if (movCreado?.idMovimiento) {
      await prisma.movimiento.deleteMany({ where: { idMovimiento: movCreado.idMovimiento } });
    }

    // El alta de movimiento debe iniciar y terminar mientras la transacción de categorías sigue abierta
    expect(ordenEjecucion[0]).toBe('inicio_categoria');
    expect(ordenEjecucion[1]).toBe('inicio_movimiento');
    expect(ordenEjecucion[2]).toBe('fin_movimiento');
    expect(ordenEjecucion[3]).toBe('fin_categoria');
  });

  it('toda consulta filtra por el usuario y no devuelve datos de otra persona', async () => {
    // Creamos una categoría para idUserA
    const creada = await repository.ejecutarConBloqueo(idUserA, async (txRepo) => {
      return txRepo.crearCategoria({
        tipoMovimiento: 'gasto',
        dscCategoria: 'Privada User A',
        codPadre: null,
        nivel: 1,
        orden: 1,
        codIcono: 1,
      });
    });

    const catA = await repository.ejecutarConBloqueo(idUserA, async (txRepo) => {
      return txRepo.buscarPropia(creada.codCategoria);
    });
    expect(catA).toBeDefined();
    expect(catA?.codCategoria).toBe(creada.codCategoria);

    // Para user B, buscar esa categoría debe devolver null (Principio I)
    const catB = await repository.ejecutarConBloqueo(idUserB, async (txRepo) => {
      return txRepo.buscarPropia(creada.codCategoria);
    });
    expect(catB).toBeNull();

    const conteoB = await repository.ejecutarConBloqueo(idUserB, async (txRepo) => {
      return txRepo.contarPorTipo('gasto');
    });
    expect(conteoB).toBe(0);
  });
});
