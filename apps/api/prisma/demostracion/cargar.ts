import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import { HashService } from '../../src/auth/hash.service';
import { generarMovimientosDemostracion } from './generador';
import { PERFILES_DEMOSTRACION, type PerfilDemostracion } from './perfiles';

export class ErrorCargaDemostracion extends Error {
  constructor(mensaje: string) {
    super(mensaje);
    this.name = 'ErrorCargaDemostracion';
  }
}

export interface CuentaDemostracionEntrada {
  email: string;
  nombre: string;
  apellidos: string | null;
  codPais: string;
  codMoneda: string;
  perfil: PerfilDemostracion;
  password: string;
}

export interface ResumenCuentaCargada {
  perfil: PerfilDemostracion;
  movimientos: number;
  categoriasPropias: number;
}

function buscarRaizMonorepo(desde: string): string {
  let dir = desde;
  while (dir !== path.dirname(dir)) {
    if (fs.existsSync(path.join(dir, 'pnpm-workspace.yaml'))) {
      return dir;
    }
    dir = path.dirname(dir);
  }
  return path.resolve(desde, '../../');
}

export function resolverRutaFichero(rutaConfigurada: string): string {
  if (path.isAbsolute(rutaConfigurada)) {
    return rutaConfigurada;
  }
  const enCwd = path.resolve(process.cwd(), rutaConfigurada);
  if (fs.existsSync(enCwd)) {
    return enCwd;
  }
  const raiz = buscarRaizMonorepo(__dirname);
  return path.resolve(raiz, rutaConfigurada);
}

function validarCuentas(datos: unknown): CuentaDemostracionEntrada[] {
  if (!Array.isArray(datos) || datos.length !== 4) {
    throw new ErrorCargaDemostracion('El fichero de demostración debe contener exactamente 4 cuentas.');
  }

  const perfilesVistos = new Set<string>();
  const emailsVistos = new Set<string>();
  const cuentas: CuentaDemostracionEntrada[] = [];

  for (const item of datos) {
    if (!item || typeof item !== 'object') {
      throw new ErrorCargaDemostracion('Cada cuenta de demostración debe ser un objeto válido.');
    }
    const c = item as Record<string, unknown>;
    const email = typeof c['email'] === 'string' ? c['email'].trim().toLowerCase() : '';
    const nombre = typeof c['nombre'] === 'string' ? c['nombre'].trim() : '';
    const apellidos =
      typeof c['apellidos'] === 'string' && c['apellidos'].trim().length > 0
        ? c['apellidos'].trim()
        : null;
    const codPais = typeof c['codPais'] === 'string' ? c['codPais'].trim().toUpperCase() : '';
    const codMoneda = typeof c['codMoneda'] === 'string' ? c['codMoneda'].trim().toUpperCase() : '';
    const perfil = c['perfil'] as PerfilDemostracion;
    const password = typeof c['password'] === 'string' ? c['password'] : '';

    if (!email.endsWith('@example.com') || email.length <= '@example.com'.length) {
      throw new ErrorCargaDemostracion('Todas las cuentas de demostración deben usar un correo de example.com.');
    }
    if (emailsVistos.has(email)) {
      throw new ErrorCargaDemostracion('Los correos de las cuentas de demostración no pueden repetirse.');
    }
    emailsVistos.add(email);

    if (!nombre || !codPais || !codMoneda) {
      throw new ErrorCargaDemostracion('Faltan campos obligatorios (nombre, codPais o codMoneda) en una cuenta.');
    }
    if (!Object.prototype.hasOwnProperty.call(PERFILES_DEMOSTRACION, perfil)) {
      throw new ErrorCargaDemostracion('Perfil de demostración no reconocido.');
    }
    if (perfilesVistos.has(perfil)) {
      throw new ErrorCargaDemostracion('Los perfiles de las cuatro cuentas de demostración deben ser distintos.');
    }
    perfilesVistos.add(perfil);

    if (password.length < 8) {
      throw new ErrorCargaDemostracion('La contraseña de cada cuenta de demostración debe tener al menos 8 caracteres.');
    }

    cuentas.push({
      email,
      nombre,
      apellidos,
      codPais,
      codMoneda,
      perfil,
      password,
    });
  }

  return cuentas;
}

export async function cargarDemostracion(
  prisma: PrismaClient,
  rutaFichero: string,
  hashService: HashService = new HashService(),
): Promise<{ hoy: string; cuentas: ResumenCuentaCargada[] }> {
  const rutaResuelta = resolverRutaFichero(rutaFichero);
  let datosJson: unknown;
  try {
    const contenido = fs.readFileSync(rutaResuelta, 'utf8');
    datosJson = JSON.parse(contenido);
  } catch {
    throw new ErrorCargaDemostracion(
      'El fichero de demostración no se pudo leer o no es un JSON válido.',
    );
  }
  const cuentas = validarCuentas(datosJson);
  const emails = cuentas.map((c) => c.email);

  // Hashear contraseñas antes de abrir la transacción para minimizar bloqueos.
  const hashes = await Promise.all(
    cuentas.map((c) => hashService.hashearPassword(c.password)),
  );

  return prisma.$transaction(async (tx) => {
    const existentes = await tx.$queryRaw<
      Array<{ id_user: string; es_demostracion: boolean }>
    >`
      SELECT id_user, es_demostracion
      FROM f_usuario
      WHERE lower(email) = ANY(${emails}::text[])
    `;

    const hayCuentaNormal = existentes.some((u) => !u.es_demostracion);
    if (hayCuentaNormal) {
      throw new ErrorCargaDemostracion(
        'Carga cancelada: uno de los correos pertenece a una cuenta que no es de demostración.',
      );
    }

    const idsDemo = existentes.map((u) => u.id_user);
    if (idsDemo.length > 0) {
      await tx.usuario.deleteMany({
        where: {
          idUser: { in: idsDemo },
          esDemostracion: true,
        },
      });
    }

    const [{ hoy }] = await tx.$queryRaw<[{ hoy: string }]>`
      SELECT to_char((now() AT TIME ZONE 'Europe/Madrid')::date, 'YYYY-MM-DD') AS hoy
    `;

    const resumen: ResumenCuentaCargada[] = [];

    for (let i = 0; i < cuentas.length; i++) {
      const cuenta = cuentas[i];
      const passHash = hashes[i];
      const def = PERFILES_DEMOSTRACION[cuenta.perfil];

      const [{ id_user: idUser }] = await tx.$queryRaw<[{ id_user: string }]>`
        INSERT INTO f_usuario (
          email,
          pass_hash,
          nombre,
          apellidos,
          cod_pais,
          cod_moneda,
          correo_verificado_en,
          es_demostracion
        )
        VALUES (
          ${cuenta.email},
          ${passHash},
          ${cuenta.nombre},
          ${cuenta.apellidos},
          ${cuenta.codPais},
          ${cuenta.codMoneda},
          now(),
          true
        )
        RETURNING id_user::text AS id_user
      `;

      const mapaPropias = new Map<string, number>();
      for (const catPropia of def.categoriasPropias) {
        const creada = await tx.categoria.create({
          data: {
            codPadre: catPropia.codPadre,
            tipoMovimiento: catPropia.tipoMovimiento,
            idUser,
            nivel: catPropia.nivel,
            dscCategoria: catPropia.dscCategoria,
            orden: catPropia.orden,
            activo: true,
            codIcono: catPropia.codIcono,
          },
          select: { codCategoria: true },
        });
        mapaPropias.set(catPropia.clave, creada.codCategoria);
      }

      const movimientos = generarMovimientosDemostracion(cuenta.perfil, hoy);
      if (movimientos.length > 0) {
        const tipos = movimientos.map((m) => m.tipoMovimiento);
        const descripciones = movimientos.map((m) => m.dscMovimiento);
        const importes = movimientos.map((m) => m.importe);
        const codsCategoria = movimientos.map((m) =>
          m.categoria.tipo === 'sistema'
            ? m.categoria.codCategoria
            : (mapaPropias.get(m.categoria.clave) as number),
        );
        const fechas = movimientos.map((m) => m.fechaMovimiento);

        await tx.$executeRaw`
          INSERT INTO f_movimiento (
            id_user,
            tipo_movimiento,
            dsc_movimiento,
            value_movimiento,
            cod_moneda,
            cod_categoria,
            fecha_movimiento
          )
          SELECT
            ${idUser}::uuid,
            t.tipo,
            t.dsc,
            t.importe::numeric(12,2),
            ${cuenta.codMoneda}::char(3),
            t.cod_cat,
            t.fecha::date
          FROM unnest(
            ${tipos}::text[],
            ${descripciones}::text[],
            ${importes}::text[],
            ${codsCategoria}::int4[],
            ${fechas}::text[]
          ) AS t(tipo, dsc, importe, cod_cat, fecha)
        `;
      }

      resumen.push({
        perfil: cuenta.perfil,
        movimientos: movimientos.length,
        categoriasPropias: def.categoriasPropias.length,
      });
    }

    return { hoy, cuentas: resumen };
  });
}

export function formatearResumenCarga(resultado: {
  hoy: string;
  cuentas: ResumenCuentaCargada[];
}): string {
  const detalle = resultado.cuentas
    .map((c) => `${c.perfil}: ${c.movimientos} movimientos, ${c.categoriasPropias} categorías propias`)
    .join('; ');
  return `Demostración cargada hasta ${resultado.hoy} (${detalle}).`;
}

export function formatearErrorCarga(err: unknown): string {
  return err instanceof ErrorCargaDemostracion
    ? err.message
    : 'Error inesperado al cargar la demostración.';
}

async function main(): Promise<void> {
  dotenv.config({ path: path.resolve(buscarRaizMonorepo(__dirname), '.env') });

  const rutaFichero = process.env['DEMOSTRACION_FICHERO']?.trim();
  if (!rutaFichero) {
    throw new ErrorCargaDemostracion('Falta la variable de entorno DEMOSTRACION_FICHERO.');
  }

  const prisma = new PrismaClient();
  try {
    const resultado = await cargarDemostracion(prisma, rutaFichero);
    console.log(formatearResumenCarga(resultado));
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main().catch((err: unknown) => {
    console.error(formatearErrorCarga(err));
    process.exit(1);
  });
}
