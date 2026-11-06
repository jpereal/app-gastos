import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Optional,
  Post,
  Req,
  Res,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import type { Request, Response } from 'express';

import type { UsuarioPerfil } from '@gastos/shared';

import { AuthService } from './auth.service';
import { RegistroDto } from './dto/registro.dto';
import { LoginDto } from './dto/login.dto';
import {
  establecerCookiesSesion,
  borrarCookiesSesion,
  NOMBRE_COOKIE_REFRESH,
  type DuracionesCookies,
} from './cookies';
import { ThrottleGuard, ThrottleInterceptor } from './throttle';
import { SesionGuard } from './sesion.guard';
import { Sujeto } from './sujeto.decorator';
import { ErrorAplicacionException } from '../common/error.filter';
import { CONFIGURACION_ENTORNO } from '../config/config.module';
import { parsearDuracionMs } from '../config/env';
import type { ConfiguracionEntorno } from '../config/env';

/**
 * Controlador de autenticación y ciclo de sesión (H-07, openapi.yaml).
 */
@Controller('auth')
export class AuthController {
  private readonly duracionesCookies: DuracionesCookies;

  constructor(
    private readonly authService: AuthService,
    @Optional()
    @Inject(CONFIGURACION_ENTORNO)
    config?: ConfiguracionEntorno,
  ) {
    const accessTtl =
      config?.accessTtlMs ??
      (config?.JWT_ACCESS_TTL
        ? parsearDuracionMs(config.JWT_ACCESS_TTL, 'JWT_ACCESS_TTL')
        : 900_000);
    const refreshTtl =
      config?.refreshTtlMs ??
      (config?.JWT_REFRESH_TTL
        ? parsearDuracionMs(config.JWT_REFRESH_TTL, 'JWT_REFRESH_TTL')
        : 604_800_000);

    this.duracionesCookies = {
      accessTtlMs: accessTtl,
      refreshTtlMs: refreshTtl,
    };
  }

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async registrar(
    @Body() dto: RegistroDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<UsuarioPerfil> {
    const resultado = await this.authService.registrar(dto);
    establecerCookiesSesion(res, resultado.accessToken, resultado.refreshToken, this.duracionesCookies);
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
    establecerCookiesSesion(res, resultado.accessToken, resultado.refreshToken, this.duracionesCookies);
    return resultado.perfil;
  }

  @Post('refresh')
  @HttpCode(HttpStatus.NO_CONTENT)
  async refrescar(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    const refreshToken = (req.cookies as Record<string, string> | undefined)?.[
      NOMBRE_COOKIE_REFRESH
    ];
    if (
      !refreshToken ||
      typeof refreshToken !== 'string' ||
      refreshToken.trim() === ''
    ) {
      borrarCookiesSesion(res);
      throw new ErrorAplicacionException(
        'SESION_EXPIRADA',
        'La sesión ha caducado',
        HttpStatus.UNAUTHORIZED,
      );
    }

    try {
      const resultado = await this.authService.refrescar(refreshToken);
      establecerCookiesSesion(res, resultado.accessToken, resultado.refreshToken, this.duracionesCookies);
    } catch (err: unknown) {
      if (
        err instanceof ErrorAplicacionException &&
        err.codigo === 'SESION_EXPIRADA'
      ) {
        borrarCookiesSesion(res);
      }
      throw err;
    }
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  async cerrarSesion(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    borrarCookiesSesion(res);
    const refreshToken = (req.cookies as Record<string, string> | undefined)?.[
      NOMBRE_COOKIE_REFRESH
    ];
    if (refreshToken) {
      await this.authService.cerrarSesion(refreshToken);
    }
  }

  @Get('me')
  @UseGuards(SesionGuard)
  async sesionActual(@Sujeto() idUser: string): Promise<UsuarioPerfil> {
    return this.authService.obtenerPerfil(idUser);
  }
}
