import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';

import type { UsuarioPerfil } from '@gastos/shared';

import { AuthService } from './auth.service';
import { RegistroDto } from './dto/registro.dto';
import { establecerCookiesSesion } from './cookies';

/**
 * Controlador de autenticación y ciclo de sesión (H-07, openapi.yaml).
 */
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async registrar(
    @Body() dto: RegistroDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<UsuarioPerfil> {
    const resultado = await this.authService.registrar(dto);
    establecerCookiesSesion(res, resultado.accessToken, resultado.refreshToken);
    return resultado.perfil;
  }
}
