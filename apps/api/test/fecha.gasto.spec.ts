import { describe, it, expect } from 'vitest';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';

import { CrearGastoDto } from '../src/gastos/dto/crear-gasto.dto';
import { ActualizarGastoDto } from '../src/gastos/dto/actualizar-gasto.dto';

describe('Validación de fechaGasto en DTOs de gastos (EM-010)', () => {
  const baseAlta = {
    dscGasto: 'Gasto de prueba',
    valueGasto: '25.50',
    codCategoria: 1,
  };

  describe('CrearGastoDto (alta)', () => {
    it.each(['2026-02-30', '2026-13-01', '2026-00-10', '2025-02-29'])(
      'rechaza fecha de calendario imposible "%s" con el mensaje esperado',
      async (fechaInvalida) => {
        const dto = plainToInstance(CrearGastoDto, {
          ...baseAlta,
          fechaGasto: fechaInvalida,
        });

        const errores = await validate(dto);
        const errorFecha = errores.find((e) => e.property === 'fechaGasto');
        expect(errorFecha).toBeDefined();
        expect(errorFecha?.constraints?.isFechaValida).toBe(
          'La fecha del gasto debe ser una fecha válida con formato AAAA-MM-DD',
        );
      },
    );

    it('acepta fecha bisiesta válida "2024-02-29"', async () => {
      const dto = plainToInstance(CrearGastoDto, {
        ...baseAlta,
        fechaGasto: '2024-02-29',
      });

      const errores = await validate(dto);
      const errorFecha = errores.find((e) => e.property === 'fechaGasto');
      expect(errorFecha).toBeUndefined();
    });
  });

  describe('ActualizarGastoDto (edición)', () => {
    it.each(['2026-02-30', '2026-13-01', '2026-00-10', '2025-02-29'])(
      'rechaza fecha de calendario imposible "%s" con el mensaje esperado',
      async (fechaInvalida) => {
        const dto = plainToInstance(ActualizarGastoDto, {
          fechaGasto: fechaInvalida,
        });

        const errores = await validate(dto);
        const errorFecha = errores.find((e) => e.property === 'fechaGasto');
        expect(errorFecha).toBeDefined();
        expect(errorFecha?.constraints?.isFechaValida).toBe(
          'La fecha del gasto debe ser una fecha válida con formato AAAA-MM-DD',
        );
      },
    );

    it('acepta fecha bisiesta válida "2024-02-29"', async () => {
      const dto = plainToInstance(ActualizarGastoDto, {
        fechaGasto: '2024-02-29',
      });

      const errores = await validate(dto);
      const errorFecha = errores.find((e) => e.property === 'fechaGasto');
      expect(errorFecha).toBeUndefined();
    });

    it('acepta DTO sin fechaGasto (opcional)', async () => {
      const dto = plainToInstance(ActualizarGastoDto, {
        dscGasto: 'Solo descripción',
      });

      const errores = await validate(dto);
      const errorFecha = errores.find((e) => e.property === 'fechaGasto');
      expect(errorFecha).toBeUndefined();
    });
  });
});
