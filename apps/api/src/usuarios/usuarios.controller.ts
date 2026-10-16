import { Controller, Get, UseGuards } from '@nestjs/common';
import type { UsuarioPerfil } from '@gastos/shared';

import { UsuariosService } from './usuarios.service';
import { SesionGuard } from '../auth/sesion.guard';
import { Sujeto } from '../auth/sujeto.decorator';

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
}
