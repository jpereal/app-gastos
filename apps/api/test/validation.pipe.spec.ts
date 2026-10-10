import { describe, it, expect } from 'vitest';
import { ValidationPipe, BadRequestException, ArgumentMetadata } from '@nestjs/common';
import { IsString, IsNotEmpty } from 'class-validator';

class PruebaDto {
  @IsString()
  @IsNotEmpty()
  nombre!: string;
}

describe('ValidationPipe global (T033, RF-102, RF-103)', () => {
  const pipe = new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  });

  const metadata: ArgumentMetadata = {
    type: 'body',
    metatype: PruebaDto,
    data: '',
  };

  it('un cuerpo válido pasa la validación sin errores', async () => {
    const cuerpoValido = { nombre: 'Gasto de prueba' };
    const resultado = await pipe.transform(cuerpoValido, metadata);
    expect(resultado).toBeInstanceOf(PruebaDto);
    expect(resultado.nombre).toBe('Gasto de prueba');
  });

  it('con forbidNonWhitelisted, un campo no declarado en el DTO produce 400 (BadRequestException)', async () => {
    const cuerpoConCampoNoDeclarado = {
      nombre: 'Gasto de prueba',
      campoNoPermitido: 'hack',
    };

    await expect(pipe.transform(cuerpoConCampoNoDeclarado, metadata)).rejects.toThrow(
      BadRequestException,
    );

    try {
      await pipe.transform(cuerpoConCampoNoDeclarado, metadata);
    } catch (error) {
      expect(error).toBeInstanceOf(BadRequestException);
      const res = (error as BadRequestException).getResponse() as Record<string, unknown>;
      expect(res.statusCode).toBe(400);
      const messages = Array.isArray(res.message) ? res.message.join(' ') : String(res.message);
      expect(messages).toContain('property campoNoPermitido should not exist');
    }
  });
});
