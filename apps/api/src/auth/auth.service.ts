import { randomBytes } from 'crypto';
import { Injectable, HttpStatus } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import type { UsuarioPerfil } from '@gastos/shared';

import { AuthRepository } from './auth.repository';
import { HashService } from './hash.service';
import { TokenService } from './token.service';
import { RefreshService } from './refresh.service';
import { ErrorAplicacionException } from '../common/error.filter';
import type { RegistroDto } from './dto/registro.dto';
import type { LoginDto } from './dto/login.dto';

export interface RegistroResultado {
  perfil: UsuarioPerfil;
  accessToken: string;
  refreshToken: string;
}

export type LoginResultado = RegistroResultado;

/**
 * Servicio de autenticación y gestión de cuentas (RF-010 a RF-022).
 * Libre de dependencias HTTP (CONVENTIONS.md §3).
 */
@Injectable()
export class AuthService {
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly hashService: HashService,
    private readonly tokenService: TokenService,
    private readonly refreshService: RefreshService,
  ) {}

  private hashFicticio: Promise<string> | null = null;

  private obtenerHashFicticio(): Promise<string> {
    if (!this.hashFicticio) {
      this.hashFicticio = this.hashService
        .hashearPassword(randomBytes(16).toString('hex'))
        .catch((err: unknown) => {
          this.hashFicticio = null;
          throw err;
        });
    }
    return this.hashFicticio;
  }

  async registrar(dto: RegistroDto): Promise<RegistroResultado> {
    const emailNormalizado = dto.email.trim().toLowerCase();

    // RF-012, RF-015: Comprobar existencia previa sin distinguir mayúsculas de minúsculas
    const existente = await this.authRepository.buscarPorEmail(emailNormalizado);
    if (existente) {
      throw new ErrorAplicacionException(
        'EMAIL_YA_REGISTRADO',
        'Ya existe una cuenta con ese correo electrónico',
        HttpStatus.CONFLICT,
      );
    }

    const passHash = await this.hashService.hashearPassword(dto.password);

    try {
      const usuario = await this.authRepository.crear({
        email: emailNormalizado,
        passHash,
        nombre: dto.nombre,
        apellidos: dto.apellidos,
        codSexo: dto.codSexo,
        codPais: dto.codPais,
        codMoneda: dto.codMoneda,
      });

      // RF-016: Tras alta correcta, emite tokens de sesión para acceso directo
      const accessToken = this.tokenService.firmarAccessToken(usuario.idUser);
      const emisionRefresh = await this.refreshService.emitirTokenInicial(usuario.idUser);

      const perfil: UsuarioPerfil = {
        email: usuario.email,
        nombre: usuario.nombre,
        apellidos: usuario.apellidos,
        codSexo: usuario.codSexo,
        codPais: usuario.codPais,
        codMoneda: usuario.codMoneda,
        fechaRegistro: usuario.fechaRegistro.toISOString(),
      };

      return {
        perfil,
        accessToken,
        refreshToken: emisionRefresh.token,
      };
    } catch (error: unknown) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ErrorAplicacionException(
            'EMAIL_YA_REGISTRADO',
            'Ya existe una cuenta con ese correo electrónico',
            HttpStatus.CONFLICT,
          );
        }
        if (error.code === 'P2003') {
          const fieldName = String(
            (error.meta as Record<string, unknown> | undefined)?.['field_name'] ?? error.message ?? '',
          ).toLowerCase();

          let mensaje = 'El país, la moneda o el sexo indicados no son válidos';
          if (fieldName.includes('sexo')) {
            mensaje = 'El sexo indicado no es válido';
          } else if (fieldName.includes('pais')) {
            mensaje = 'El país indicado no es válido';
          } else if (fieldName.includes('moneda')) {
            mensaje = 'La moneda indicada no es válida';
          }

          throw new ErrorAplicacionException(
            'VALIDACION',
            mensaje,
            HttpStatus.BAD_REQUEST,
          );
        }
      }
      throw error;
    }
  }

  async autenticar(dto: LoginDto): Promise<LoginResultado> {
    const emailNormalizado = dto.email.trim().toLowerCase();

    const usuario = await this.authRepository.buscarPorEmail(emailNormalizado);

    // RF-021, EM-028: Se verifica siempre contra argon2 para evitar diferencias de tiempo
    const hash = usuario?.passHash ?? (await this.obtenerHashFicticio());
    const valida = await this.hashService.verificarPassword(hash, dto.password);

    if (!usuario || !valida) {
      throw new ErrorAplicacionException(
        'CREDENCIALES_INVALIDAS',
        'El correo o la contraseña no son correctos',
        HttpStatus.UNAUTHORIZED,
      );
    }

    // Emisión de nueva sesión y rotación
    const accessToken = this.tokenService.firmarAccessToken(usuario.idUser);
    const emisionRefresh = await this.refreshService.emitirTokenInicial(usuario.idUser);

    const perfil: UsuarioPerfil = {
      email: usuario.email,
      nombre: usuario.nombre,
      apellidos: usuario.apellidos,
      codSexo: usuario.codSexo,
      codPais: usuario.codPais,
      codMoneda: usuario.codMoneda,
      fechaRegistro: usuario.fechaRegistro.toISOString(),
    };

    return {
      perfil,
      accessToken,
      refreshToken: emisionRefresh.token,
    };
  }

  async refrescar(tokenEntrante: string): Promise<{ accessToken: string; refreshToken: string }> {
    const rotacion = await this.refreshService.rotar(tokenEntrante);
    const accessToken = this.tokenService.firmarAccessToken(rotacion.idUser);
    return {
      accessToken,
      refreshToken: rotacion.tokenNuevo,
    };
  }

  async cerrarSesion(refreshToken?: string): Promise<void> {
    if (refreshToken && refreshToken.trim() !== '') {
      await this.refreshService.revocar(refreshToken);
    }
  }

  async obtenerPerfil(idUser: string): Promise<UsuarioPerfil> {
    const usuario = await this.authRepository.buscarPorId(idUser);
    if (!usuario) {
      throw new ErrorAplicacionException(
        'NO_AUTENTICADO',
        'Debes iniciar sesión para continuar',
        HttpStatus.UNAUTHORIZED,
      );
    }

    return {
      email: usuario.email,
      nombre: usuario.nombre,
      apellidos: usuario.apellidos,
      codSexo: usuario.codSexo,
      codPais: usuario.codPais,
      codMoneda: usuario.codMoneda,
      fechaRegistro: usuario.fechaRegistro.toISOString(),
    };
  }
}



