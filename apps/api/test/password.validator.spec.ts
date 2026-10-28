import { describe, it, expect } from 'vitest';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';

import { RegistroDto } from '../src/auth/dto/registro.dto';
import { LoginDto } from '../src/auth/dto/login.dto';
import { ConfirmacionPasswordDto } from '../src/usuarios/dto/confirmacion-password.dto';
import { CambioPasswordDto } from '../src/usuarios/dto/cambio-password.dto';

describe('Validador de contraseñas y límites de longitud (EM-036, RN-001)', () => {
  describe('TieneLetra con caracteres Unicode en RegistroDto', () => {
    it.each(['ñ1234567!', 'á1234567!', 'ç1234567!'])(
      'acepta "%s" como contraseña válida',
      async (password) => {
        const dto = plainToInstance(RegistroDto, {
          email: 'usuario@ejemplo.com',
          password,
          nombre: 'Usuario',
          codPais: 'ES',
          codMoneda: 'EUR',
        });

        const errores = await validate(dto);
        const errorPassword = errores.find((e) => e.property === 'password');
        expect(errorPassword).toBeUndefined();
      },
    );

    it('rechaza "12345678!" por falta de letra', async () => {
      const dto = plainToInstance(RegistroDto, {
        email: 'usuario@ejemplo.com',
        password: '12345678!',
        nombre: 'Usuario',
        codPais: 'ES',
        codMoneda: 'EUR',
      });

      const errores = await validate(dto);
      const errorPassword = errores.find((e) => e.property === 'password');
      expect(errorPassword).toBeDefined();
      expect(errorPassword?.constraints?.tieneLetra).toBe(
        'La contraseña debe incluir al menos una letra',
      );
    });
  });

  describe('Límite de 64 caracteres en LoginDto, ConfirmacionPasswordDto y CambioPasswordDto', () => {
    const clave65 = 'A'.repeat(65);

    it('LoginDto rechaza una contraseña de 65 caracteres', async () => {
      const dto = plainToInstance(LoginDto, {
        email: 'usuario@ejemplo.com',
        password: clave65,
      });

      const errores = await validate(dto);
      const errorPassword = errores.find((e) => e.property === 'password');
      expect(errorPassword).toBeDefined();
      expect(errorPassword?.constraints?.maxLength).toBe(
        'La contraseña no puede superar los 64 caracteres',
      );
    });

    it('ConfirmacionPasswordDto rechaza una contraseña de 65 caracteres', async () => {
      const dto = plainToInstance(ConfirmacionPasswordDto, {
        password: clave65,
      });

      const errores = await validate(dto);
      const errorPassword = errores.find((e) => e.property === 'password');
      expect(errorPassword).toBeDefined();
      expect(errorPassword?.constraints?.maxLength).toBe(
        'La contraseña no puede superar los 64 caracteres',
      );
    });

    it('CambioPasswordDto rechaza passwordActual de 65 caracteres', async () => {
      const dto = plainToInstance(CambioPasswordDto, {
        passwordActual: clave65,
        passwordNueva: 'Nueva123!',
      });

      const errores = await validate(dto);
      const errorPasswordActual = errores.find((e) => e.property === 'passwordActual');
      expect(errorPasswordActual).toBeDefined();
      expect(errorPasswordActual?.constraints?.maxLength).toBe(
        'La contraseña no puede superar los 64 caracteres',
      );
    });
  });
});
