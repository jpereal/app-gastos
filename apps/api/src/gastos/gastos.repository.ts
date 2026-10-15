import { HttpStatus, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import type { Gasto } from '@gastos/shared';

import { PrismaService } from '../prisma/prisma.service';
import { ErrorAplicacionException } from '../common/error.filter';

export interface DatosCrearGasto {
  dscGasto: string;
  valueGasto: string;
  codMoneda: string;
  fechaGasto: string;
  codCategoria: number;
}

interface FilaGastoDb {
  id_gasto: bigint | number;
  id_user: string;
  dsc_gasto: string;
  value_gasto: Prisma.Decimal | number | string;
  cod_moneda: string;
  fecha_gasto: string | Date;
  cod_categoria: number;
  created_at: Date;
  updated_at: Date;
  cod_categoria_n1: number;
  dsc_categoria_n1: string;
  cod_categoria_n2: number | null;
  dsc_categoria_n2: string | null;
  cod_categoria_n3: number | null;
  dsc_categoria_n3: string | null;
}

/**
 * Repositorio del dominio de gastos (CONVENTIONS.md §3, Principio I).
 * Única capa con acceso a la tabla f_gasto y vista v_categoria_plana.
 * Toda consulta filtra obligatoriamente por el sujeto del token (idUser).
 */
@Injectable()
export class GastosRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Inserta un gasto asegurando el id_user obtenido de la sesión (RF-070, RF-074, RN-012, Principio I).
   */
  async crear(idUser: string, datos: DatosCrearGasto): Promise<Gasto> {
    const valorDecimal = new Prisma.Decimal(datos.valueGasto);
    if (valorDecimal.isZero() || valorDecimal.isNegative()) {
      throw new ErrorAplicacionException(
        'VALIDACION',
        'El importe debe ser estrictamente mayor que cero',
        HttpStatus.BAD_REQUEST,
      );
    }

    // RN-012: Redondeo a dos decimales al alza en caso intermedio (ROUND_HALF_UP)
    const importeRedondeado = valorDecimal.toFixed(2, Prisma.Decimal.ROUND_HALF_UP);
    const fechaDate = new Date(`${datos.fechaGasto}T00:00:00.000Z`);

    const gastoCreado = await this.prisma.gasto.create({
      data: {
        idUser,
        dscGasto: datos.dscGasto,
        valueGasto: new Prisma.Decimal(importeRedondeado),
        codMoneda: datos.codMoneda,
        codCategoria: datos.codCategoria,
        fechaGasto: fechaDate,
      },
    });

    const gastoCompleto = await this.buscarPorId(idUser, Number(gastoCreado.idGasto));
    if (!gastoCompleto) {
      throw new Error('No se pudo recuperar el gasto recién creado');
    }

    return gastoCompleto;
  }

  /**
   * Recupera un gasto por identificador asegurando que pertenezca al usuario (Principio I, RF-097).
   * Si el gasto no existe o pertenece a otro usuario, devuelve null.
   */
  async buscarPorId(idUser: string, idGasto: number): Promise<Gasto | null> {
    const filas = await this.prisma.$queryRaw<FilaGastoDb[]>`
      SELECT
        g.id_gasto,
        g.id_user,
        g.dsc_gasto,
        g.value_gasto,
        g.cod_moneda,
        to_char(g.fecha_gasto, 'YYYY-MM-DD') AS fecha_gasto,
        g.cod_categoria,
        g.created_at,
        g.updated_at,
        v.cod_categoria_n1,
        v.dsc_categoria_n1,
        v.cod_categoria_n2,
        v.dsc_categoria_n2,
        v.cod_categoria_n3,
        v.dsc_categoria_n3
      FROM f_gasto g
      JOIN v_categoria_plana v ON v.cod_categoria = g.cod_categoria
      WHERE g.id_gasto = ${BigInt(idGasto)} AND g.id_user = ${idUser}::uuid
    `;

    if (!filas || filas.length === 0) {
      return null;
    }

    return this.mapearFilaAGasto(filas[0]);
  }

  private mapearFilaAGasto(fila: FilaGastoDb): Gasto {
    const valueGasto =
      typeof fila.value_gasto === 'object' && fila.value_gasto !== null && 'toFixed' in fila.value_gasto
        ? (fila.value_gasto as Prisma.Decimal).toFixed(2)
        : String(fila.value_gasto);

    const fechaGasto =
      fila.fecha_gasto instanceof Date
        ? fila.fecha_gasto.toISOString().slice(0, 10)
        : String(fila.fecha_gasto);

    return {
      idGasto: Number(fila.id_gasto),
      dscGasto: fila.dsc_gasto,
      valueGasto,
      codMoneda: fila.cod_moneda,
      fechaGasto,
      codCategoria: fila.cod_categoria,
      categoria: {
        codN1: fila.cod_categoria_n1,
        dscN1: fila.dsc_categoria_n1,
        codN2: fila.cod_categoria_n2,
        dscN2: fila.dsc_categoria_n2,
        codN3: fila.cod_categoria_n3,
        dscN3: fila.dsc_categoria_n3,
      },
      createdAt: fila.created_at instanceof Date ? fila.created_at.toISOString() : String(fila.created_at),
      updatedAt: fila.updated_at instanceof Date ? fila.updated_at.toISOString() : String(fila.updated_at),
    };
  }
}
