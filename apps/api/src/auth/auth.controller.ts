import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Res,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import type { Response } from 'express';

import type { UsuarioPerfil } from '@gastos/shared';

import { AuthService } from './auth.service';
import { RegistroDto } from './dto/registro.dto';
import { LoginDto } from './dto/login.dto';
import { establecerCookiesSesion } from './cookies';
import { ThrottleGuard, ThrottleInterceptor } from './throttle';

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

  @Post('login')
  @UseGuards(ThrottleGuard)
  @UseInterceptors(ThrottleInterceptor)
  @HttpCode(HttpStatus.OK)
  async autenticar(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<UsuarioPerfil> {
    const resultado = await this.authService.autenticar(dto);
    establecerCookiesSesion(res, resultado.accessToken, resultado.refreshToken);
    return resultado.perfil;
  }
}
