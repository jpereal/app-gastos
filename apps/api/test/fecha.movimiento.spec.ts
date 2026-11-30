import 'reflect-metadata';
import { describe, it, expect } from 'vitest';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';

import { CrearMovimientoDto } from '../src/movimientos/dto/crear-movimiento.dto';
import { ActualizarMovimientoDto } from '../src/movimientos/dto/actualizar-movimiento.dto';

describe('Validación de fechaMovimiento en DTOs de movimientos (EM-010)', () => {
  const baseAlta = {
    tipoMovimiento: 'gasto' as const,
    dscMovimiento: 'Movimiento de prueba',
    valueMovimiento: '25.50',
    codCategoria: 1,
  };

  describe('CrearMovimientoDto (alta)', () => {
    it.each(['2026-02-30', '2026-13-01', '2026-00-10', '2025-02-29'])(
      'rechaza fecha de calendario imposible "%s" con el mensaje esperado',
      async (fechaInvalida) => {
        const dto = plainToInstance(CrearMovimientoDto, {
          ...baseAlta,
          fechaMovimiento: fechaInvalida,
        });

        const errores = await validate(dto);
        const errorFecha = errores.find((e) => e.property === 'fechaMovimiento');
        expect(errorFecha).toBeDefined();
        expect(errorFecha?.constraints?.isFechaValida).toBe(
          'La fecha del movimiento debe ser una fecha válida con formato AAAA-MM-DD',
        );
      },
    );

    it('acepta fecha bisiesta válida "2024-02-29"', async () => {
      const dto = plainToInstance(CrearMovimientoDto, {
        ...baseAlta,
        fechaMovimiento: '2024-02-29',
      });

      const errores = await validate(dto);
      const errorFecha = errores.find((e) => e.property === 'fechaMovimiento');
      expect(errorFecha).toBeUndefined();
    });
  });

  describe('ActualizarMovimientoDto (edición)', () => {
    it.each(['2026-02-30', '2026-13-01', '2026-00-10', '2025-02-29'])(
      'rechaza fecha de calendario imposible "%s" con el mensaje esperado',
      async (fechaInvalida) => {
        const dto = plainToInstance(ActualizarMovimientoDto, {
          fechaMovimiento: fechaInvalida,
        });

        const errores = await validate(dto);
        const errorFecha = errores.find((e) => e.property === 'fechaMovimiento');
        expect(errorFecha).toBeDefined();
        expect(errorFecha?.constraints?.isFechaValida).toBe(
          'La fecha del movimiento debe ser una fecha válida con formato AAAA-MM-DD',
        );
      },
    );

    it('acepta fecha bisiesta válida "2024-02-29"', async () => {
      const dto = plainToInstance(ActualizarMovimientoDto, {
        fechaMovimiento: '2024-02-29',
      });

      const errores = await validate(dto);
      const errorFecha = errores.find((e) => e.property === 'fechaMovimiento');
      expect(errorFecha).toBeUndefined();
    });

    it('acepta DTO sin fechaMovimiento (opcional)', async () => {
      const dto = plainToInstance(ActualizarMovimientoDto, {
        dscMovimiento: 'Solo descripción',
      });

      const errores = await validate(dto);
      const errorFecha = errores.find((e) => e.property === 'fechaMovimiento');
      expect(errorFecha).toBeUndefined();
    });
  });
});
