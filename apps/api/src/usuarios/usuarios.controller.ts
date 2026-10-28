import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Res,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import type { Response } from 'express';
import type { UsuarioPerfil } from '@gastos/shared';

import { UsuariosService } from './usuarios.service';
import { ActualizarPerfilDto } from './dto/actualizar-perfil.dto';
import { CambioPasswordDto } from './dto/cambio-password.dto';
import { ConfirmacionPasswordDto } from './dto/confirmacion-password.dto';
import { SesionGuard } from '../auth/sesion.guard';
import { Sujeto } from '../auth/sujeto.decorator';
import { borrarCookiesSesion } from '../auth/cookies';
import { ThrottlePerfilGuard, ThrottlePerfilInterceptor } from '../auth/throttle';

/**
 * Controlador del dominio de usuarios (openapi.yaml, RF-100 a RF-125).
 * Regla vinculante: No existe GET /usuarios/{id}. Solo /usuarios/me.
 */
@Controller('usuarios')
@UseGuards(SesionGuard)
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  @Get('me')
  async obtenerPerfil(@Sujeto() idUser: string): Promise<UsuarioPerfil> {
    return this.usuariosService.obtenerPerfil(idUser);
  }

  @Patch('me')
  async actualizarPerfil(
    @Sujeto() idUser: string,
    @Body() dto: ActualizarPerfilDto,
  ): Promise<UsuarioPerfil> {
    return this.usuariosService.actualizarPerfil(idUser, dto);
  }

  @Patch('me/password')
  @UseGuards(ThrottlePerfilGuard)
  @UseInterceptors(ThrottlePerfilInterceptor)
  @HttpCode(HttpStatus.NO_CONTENT)
  async cambiarPassword(
    @Sujeto() idUser: string,
    @Body() dto: CambioPasswordDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    await this.usuariosService.cambiarPassword(idUser, dto);
    borrarCookiesSesion(res);
  }

  @Delete('me')
  @UseGuards(ThrottlePerfilGuard)
  @UseInterceptors(ThrottlePerfilInterceptor)
  @HttpCode(HttpStatus.NO_CONTENT)
  async eliminarCuenta(
    @Sujeto() idUser: string,
    @Body() dto: ConfirmacionPasswordDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    await this.usuariosService.eliminarCuenta(idUser, dto);
    borrarCookiesSesion(res);
  }
}



