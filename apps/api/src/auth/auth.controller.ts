import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
  Req,
  Res,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import type { Request, Response } from 'express';

import type { AltaPendiente, UsuarioPerfil } from '@gastos/shared';

import { AuthService } from './auth.service';
import { RegistroDto } from './dto/registro.dto';
import { LoginDto } from './dto/login.dto';
import { EnlaceDto } from './dto/enlace.dto';
import { RecuperacionDto } from './dto/recuperacion.dto';
import { NuevaPasswordDto } from './dto/nueva-password.dto';
import {
  establecerCookiesSesion,
  borrarCookiesSesion,
  NOMBRE_COOKIE_REFRESH,
  type DuracionesCookies,
} from './cookies';
import {
  obtenerIpCliente,
  ThrottleEnviosGuard,
  ThrottleGuard,
  ThrottleInterceptor,
} from './throttle';
import { SesionGuard } from './sesion.guard';
import { Sujeto } from './sujeto.decorator';
import { ErrorAplicacionException } from '../common/error.filter';
import { CONFIGURACION_ENTORNO } from '../config/config.module';
import type { ConfiguracionEntorno } from '../config/env';

/**
 * Controlador de autenticación y ciclo de sesión (H-07, openapi.yaml).
 */
@Controller('auth')
export class AuthController {
  private readonly duracionesCookies: DuracionesCookies;

  constructor(
    private readonly authService: AuthService,
    @Inject(CONFIGURACION_ENTORNO)
    config: ConfiguracionEntorno,
  ) {
    this.duracionesCookies = {
      accessTtlMs: config.accessTtlMs,
      refreshTtlMs: config.refreshTtlMs,
    };
  }

  @Post('register')
  @UseGuards(ThrottleEnviosGuard)
  @HttpCode(HttpStatus.CREATED)
  async registrar(@Body() dto: RegistroDto): Promise<AltaPendiente> {
    return this.authService.registrar(dto);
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

  @Post('verificacion')
  @HttpCode(HttpStatus.OK)
  async verificarCorreo(
    @Body() dto: EnlaceDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<UsuarioPerfil> {
    const refreshTokenPrevio = (req.cookies as Record<string, string> | undefined)?.[
      NOMBRE_COOKIE_REFRESH
    ];
    const resultado = await this.authService.verificarCorreo(dto.enlace, refreshTokenPrevio);
    establecerCookiesSesion(res, resultado.accessToken, resultado.refreshToken, this.duracionesCookies);
    return resultado.perfil;
  }

  @Post('verificacion/reenvio')
  @UseGuards(ThrottleGuard, ThrottleEnviosGuard)
  @UseInterceptors(ThrottleInterceptor)
  @HttpCode(HttpStatus.ACCEPTED)
  async reenviarVerificacion(@Body() dto: LoginDto): Promise<void> {
    await this.authService.reenviarVerificacion(dto);
  }

  @Post('recuperacion')
  @HttpCode(HttpStatus.ACCEPTED)
  pedirRecuperacion(
    @Body() dto: RecuperacionDto,
    @Req() req: Request,
  ): void {
    this.authService.pedirRecuperacion(dto.email, obtenerIpCliente(req));
  }

  @Post('recuperacion/comprobacion')
  @HttpCode(HttpStatus.NO_CONTENT)
  async comprobarRecuperacion(
    @Body() dto: EnlaceDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    const refreshTokenPrevio = (req.cookies as Record<string, string> | undefined)?.[
      NOMBRE_COOKIE_REFRESH
    ];
    await this.authService.comprobarRecuperacion(dto.enlace, refreshTokenPrevio);
    borrarCookiesSesion(res);
  }

  @Post('recuperacion/password')
  @HttpCode(HttpStatus.NO_CONTENT)
  async guardarPasswordRecuperada(
    @Body() dto: NuevaPasswordDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    await this.authService.guardarPasswordRecuperada(dto.enlace, dto.password);
    borrarCookiesSesion(res);
  }
}
