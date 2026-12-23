import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { HashService } from '../src/auth/hash.service';
import {
  cargarDemostracion,
  formatearErrorCarga,
  formatearResumenCarga,
  type CuentaDemostracionEntrada,
} from '../prisma/demostracion/cargar';
import {
  formatearCentimos,
  generarMovimientosDemostracion,
} from '../prisma/demostracion/generador';

function sumarImportesComoCadena(importes: string[]): string {
  let totalCentimos = 0;
  for (const imp of importes) {
    const [enterosStr, decimalesStr] = imp.split('.');
    totalCentimos +=
      parseInt(enterosStr, 10) * 100 + parseInt(decimalesStr, 10);
  }
  return formatearCentimos(totalCentimos);
}

dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

describe('Carga de cuentas de demostración (T408)', () => {
  const prisma = new PrismaClient();
  const hashService = new HashService();
  const sufijo = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  const ficheroTemporal = path.join(
    os.tmpdir(),
    `demostracion-test-${sufijo}.json`,
  );

  const cuentasPrueba: CuentaDemostracionEntrada[] = [
    {
      email: `demo-est-${sufijo}@example.com`,
      nombre: 'Demo',
      apellidos: 'Estudiante',
      codPais: 'ES',
      codMoneda: 'EUR',
      perfil: 'estudiante',
      password: `ClaveSecretaDemo1-${sufijo}`,
    },
    {
      email: `demo-asa-${sufijo}@example.com`,
      nombre: 'Demo',
      apellidos: 'Asalariada',
      codPais: 'US',
      codMoneda: 'USD',
      perfil: 'asalariada',
      password: `ClaveSecretaDemo2-${sufijo}`,
    },
    {
      email: `demo-fam-${sufijo}@example.com`,
      nombre: 'Demo',
      apellidos: 'Familia',
      codPais: 'ES',
      codMoneda: 'EUR',
      perfil: 'familia',
      password: `ClaveSecretaDemo3-${sufijo}`,
    },
    {
      email: `demo-aut-${sufijo}@example.com`,
      nombre: 'Demo',
      apellidos: 'Autónomo',
      codPais: 'ES',
      codMoneda: 'EUR',
      perfil: 'autonomo',
      password: `ClaveSecretaDemo4-${sufijo}`,
    },
  ];

  const emailNormal = `normal-ajena-${sufijo}@example.com`;
  let idUsuarioNormal = '';

  beforeAll(async () => {
    fs.writeFileSync(ficheroTemporal, JSON.stringify(cuentasPrueba), 'utf8');

    const passHash = await hashService.hashearPassword('ClaveNormal123!');
    const usuarioNormal = await prisma.usuario.create({
      data: {
        email: emailNormal,
        passHash,
        nombre: 'Ajena',
        apellidos: 'Prueba',
        codPais: 'ES',
        codMoneda: 'EUR',
        correoVerificadoEn: new Date(),
        esDemostracion: false,
      },
    });
    idUsuarioNormal = usuarioNormal.idUser;

    await prisma.movimiento.create({
      data: {
        idUser: idUsuarioNormal,
        tipoMovimiento: 'gasto',
        dscMovimiento: 'Movimiento intacto',
        valueMovimiento: '42.50',
        codMoneda: 'EUR',
        codCategoria: 20109,
        fechaMovimiento: new Date('2026-02-10T00:00:00.000Z'),
      },
    });
  });

  afterAll(async () => {
    const emails = [emailNormal, ...cuentasPrueba.map((c) => c.email)];
    await prisma.usuario.deleteMany({
      where: { email: { in: emails } },
    });
    if (fs.existsSync(ficheroTemporal)) {
      fs.unlinkSync(ficheroTemporal);
    }
    await prisma.$disconnect();
  });

  it('recrea las cuatro cuentas dos veces seguidas sin tocar otra cuenta, sin recurrentes y con totales exactos', async () => {
    const primera = await cargarDemostracion(prisma, ficheroTemporal, hashService);
    expect(primera.cuentas).toHaveLength(4);

      const usuariosPrimera = await prisma.usuario.findMany({
        where: { email: { in: cuentasPrueba.map((c) => c.email) } },
        select: { idUser: true, email: true, esDemostracion: true, correoVerificadoEn: true, passHash: true },
      });
      expect(usuariosPrimera).toHaveLength(4);
      for (const u of usuariosPrimera) {
        expect(u.esDemostracion).toBe(true);
        expect(u.correoVerificadoEn).not.toBeNull();
        const entrada = cuentasPrueba.find((c) => c.email === u.email)!;
        expect(await hashService.verificarPassword(u.passHash, entrada.password)).toBe(true);
      }

      // Segunda carga seguida: debe borrar y recrear las 4 cuentas con nuevos idUser
      const segunda = await cargarDemostracion(prisma, ficheroTemporal, hashService);
      expect(segunda.cuentas).toHaveLength(4);

      const usuariosSegunda = await prisma.usuario.findMany({
        where: { email: { in: cuentasPrueba.map((c) => c.email) } },
        select: { idUser: true, email: true },
      });
      expect(usuariosSegunda).toHaveLength(4);
      const idsPrimera = new Set(usuariosPrimera.map((u) => u.idUser));
      for (const u of usuariosSegunda) {
        expect(idsPrimera.has(u.idUser)).toBe(false);
      }

      // Sin recurrentes en ninguna cuenta de demostración
      const idsSegunda = usuariosSegunda.map((u) => u.idUser);
      const recurrentesDemo = await prisma.recurrente.count({
        where: { idUser: { in: idsSegunda } },
      });
      expect(recurrentesDemo).toBe(0);

      // Totales exactos al céntimo en SQL (sin coma flotante) y recuento de movimientos
      const totales = await prisma.$queryRaw<
        Array<{
          id_user: string;
          total_movimientos: number;
          total_gasto: string;
          total_ingreso: string;
        }>
      >`
        SELECT
          id_user::text AS id_user,
          COUNT(*)::int AS total_movimientos,
          COALESCE(SUM(CASE WHEN tipo_movimiento = 'gasto' THEN value_movimiento ELSE 0 END), 0)::text AS total_gasto,
          COALESCE(SUM(CASE WHEN tipo_movimiento = 'ingreso' THEN value_movimiento ELSE 0 END), 0)::text AS total_ingreso
        FROM f_movimiento
        WHERE id_user = ANY(${idsSegunda}::uuid[])
        GROUP BY id_user
      `;
      expect(totales).toHaveLength(4);
      const totalesPorUsuario = new Map(totales.map((t) => [t.id_user, t]));

      for (const u of usuariosSegunda) {
        const cuenta = cuentasPrueba.find((c) => c.email === u.email)!;
        const generados = generarMovimientosDemostracion(cuenta.perfil, segunda.hoy);
        const totalGastoEsperado = sumarImportesComoCadena(
          generados
            .filter((m) => m.tipoMovimiento === 'gasto')
            .map((m) => m.importe),
        );
        const totalIngresoEsperado = sumarImportesComoCadena(
          generados
            .filter((m) => m.tipoMovimiento === 'ingreso')
            .map((m) => m.importe),
        );

        const fila = totalesPorUsuario.get(u.idUser);
        expect(fila).toBeDefined();
        expect(fila!.total_movimientos).toBe(generados.length);
        expect(fila!.total_gasto).toBe(totalGastoEsperado);
        expect(fila!.total_ingreso).toBe(totalIngresoEsperado);
      }

      // La cuenta ajena sigue intacta
      const movsNormal = await prisma.movimiento.findMany({
        where: { idUser: idUsuarioNormal },
        select: { dscMovimiento: true, valueMovimiento: true },
      });
      expect(movsNormal).toHaveLength(1);
      expect(movsNormal[0].dscMovimiento).toBe('Movimiento intacto');
      expect(movsNormal[0].valueMovimiento.toFixed(2)).toBe('42.50');

      // Ninguna contraseña en la salida formateada del script
      const resumenTexto = formatearResumenCarga(segunda);
      expect(resumenTexto).toContain(`Demostración cargada hasta ${segunda.hoy}`);
      for (const c of cuentasPrueba) {
        expect(resumenTexto).not.toContain(c.password);
      }
  });

  it('se detiene sin cambiar nada ni mostrar el correo si un correo pertenece a una cuenta normal', async () => {
    const emailConflicto = cuentasPrueba[0].email;
    // Convertir temporalmente la primera cuenta en cuenta normal (esDemostracion = false)
    await prisma.usuario.updateMany({
      where: { email: emailConflicto },
      data: { esDemostracion: false },
    });

    const idsAntes = (
      await prisma.usuario.findMany({
        where: { email: { in: cuentasPrueba.map((c) => c.email) } },
        select: { idUser: true },
      })
    ).map((u) => u.idUser);

    let mensajeError = '';
    try {
      await cargarDemostracion(prisma, ficheroTemporal, hashService);
    } catch (err) {
      mensajeError = err instanceof Error ? err.message : String(err);
    }

    expect(mensajeError).toContain('no es de demostración');
    expect(mensajeError).not.toContain(emailConflicto);

    const idsDespues = (
      await prisma.usuario.findMany({
        where: { email: { in: cuentasPrueba.map((c) => c.email) } },
        select: { idUser: true },
      })
    ).map((u) => u.idUser);

    expect(idsDespues.sort()).toEqual(idsAntes.sort());
  });

  it('no filtra la contraseña si el fichero JSON está mal formado', async () => {
    const ficheroMalFormado = path.join(
      os.tmpdir(),
      `demostracion-mal-${sufijo}.json`,
    );
    const secretoMalFormado = `ClaveSecretaMalFormada-${sufijo}`;
    fs.writeFileSync(
      ficheroMalFormado,
      `[{"email": "a@example.com", "password": ${secretoMalFormado}}]`,
      'utf8',
    );

    try {
      let salidaError = '';
      try {
        await cargarDemostracion(prisma, ficheroMalFormado, hashService);
      } catch (err) {
        salidaError = formatearErrorCarga(err);
      }

      expect(salidaError).toContain('JSON válido');
      expect(salidaError).not.toContain(secretoMalFormado);

      const errorGenerico = formatearErrorCarga(
        new Error(`Fallo inesperado con ${secretoMalFormado}`),
      );
      expect(errorGenerico).toBe('Error inesperado al cargar la demostración.');
      expect(errorGenerico).not.toContain(secretoMalFormado);
    } finally {
      if (fs.existsSync(ficheroMalFormado)) {
        fs.unlinkSync(ficheroMalFormado);
      }
    }
  });
});
