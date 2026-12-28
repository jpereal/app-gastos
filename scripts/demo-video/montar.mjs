#!/usr/bin/env node
/**
 * Montaje de los cuatro clips de «Descubre Punto Claro» (T436, RF-264 a RF-266,
 * CE-030, D-84 y D-85).
 *
 * Sin dependencias externas. Lanza `ffmpeg` y `ffprobe` con `spawn` y una lista
 * de argumentos, sin shell (`shell: false`).
 *
 * Uso desde la raíz del repositorio:
 *   node scripts/demo-video/montar.mjs
 *   node scripts/demo-video/montar.mjs --numero=2 --inicio=0.2 --fin=0.2
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const TRAMOS = ['apunta', 'encuentra', 'analiza', 'automatiza'];
const DURACION_MIN_S = 8;
const DURACION_MAX_S = 12;
const PESO_MAX_BYTES = Math.floor(1.5 * 1024 * 1024); // 1,5 MB (CE-030)

function leerArgumentos(argv) {
  const opciones = {
    numero: 1,
    entradaDir: 'scripts/demo-video/salida',
    salidaDir: 'apps/web/public/videos',
    inicio: 0.2,
    fin: 0.2,
  };

  for (const arg of argv) {
    if (!arg.startsWith('--')) continue;
    const [clave, valor] = arg.slice(2).split('=');
    if (clave === 'numero' && valor) {
      const n = Number.parseInt(valor, 10);
      if (!Number.isInteger(n) || n < 1) {
        throw new Error(`Número de grabación no válido: ${valor}`);
      }
      opciones.numero = n;
    } else if (clave === 'entrada' && valor) {
      opciones.entradaDir = valor;
    } else if (clave === 'salida' && valor) {
      opciones.salidaDir = valor;
    } else if (clave === 'inicio' && valor !== undefined) {
      const n = Number.parseFloat(valor);
      if (!Number.isFinite(n) || n < 0) {
        throw new Error(`Recorte inicial no válido: ${valor}`);
      }
      opciones.inicio = n;
    } else if (clave === 'fin' && valor !== undefined) {
      const n = Number.parseFloat(valor);
      if (!Number.isFinite(n) || n < 0) {
        throw new Error(`Recorte final no válido: ${valor}`);
      }
      opciones.fin = n;
    }
  }

  return opciones;
}

function ejecutar(comando, args) {
  return new Promise((resolve, reject) => {
    const proceso = spawn(comando, args, {
      shell: false,
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    let stdout = '';
    let stderr = '';

    proceso.stdout.on('data', chunk => {
      stdout += chunk.toString();
    });
    proceso.stderr.on('data', chunk => {
      stderr += chunk.toString();
    });
    proceso.on('error', err => {
      reject(new Error(`No se pudo lanzar "${comando}": ${err.message}`));
    });
    proceso.on('close', codigo => {
      if (codigo !== 0) {
        reject(
          new Error(
            `"${comando}" terminó con código ${codigo}.\n${stderr.trim() || stdout.trim()}`,
          ),
        );
        return;
      }
      resolve({ stdout, stderr });
    });
  });
}

async function inspeccionarFichero(ruta) {
  const { stdout } = await ejecutar('ffprobe', [
    '-v',
    'error',
    '-print_format',
    'json',
    '-show_format',
    '-show_streams',
    ruta,
  ]);
  return JSON.parse(stdout);
}

async function montarTramo(tramo, opts, dirEntrada, dirSalida) {
  const rutaEntrada = path.join(dirEntrada, `${tramo}.webm`);
  if (!fs.existsSync(rutaEntrada)) {
    throw new Error(`No existe la grabación del tramo "${tramo}": ${rutaEntrada}`);
  }

  const nombreBase = `descubre-${tramo}-${opts.numero}`;
  const rutaMp4 = path.join(dirSalida, `${nombreBase}.mp4`);
  const rutaJpg = path.join(dirSalida, `${nombreBase}.jpg`);

  // 1. Leer duración original de la grabación para calcular el recorte
  const infoEntrada = await inspeccionarFichero(rutaEntrada);
  const duracionOriginal = Number.parseFloat(infoEntrada.format?.duration ?? '0');
  if (!Number.isFinite(duracionOriginal) || duracionOriginal <= 0) {
    throw new Error(`No se pudo determinar la duración de ${rutaEntrada}`);
  }

  const duracionRecortada = duracionOriginal - opts.inicio - opts.fin;
  if (duracionRecortada <= 1) {
    throw new Error(
      `La duración de "${tramo}" tras recortar (${duracionRecortada.toFixed(2)} s) es demasiado corta.`,
    );
  }

  // 2. Montar el MP4: recorte, sin sonido (-an), H.264 High, yuv420p, +faststart, sin ampliar
  await ejecutar('ffmpeg', [
    '-y',
    '-v',
    'error',
    '-ss',
    opts.inicio.toFixed(3),
    '-t',
    duracionRecortada.toFixed(3),
    '-i',
    rutaEntrada,
    '-an',
    '-map',
    '0:v:0',
    '-c:v',
    'libx264',
    '-profile:v',
    'high',
    '-pix_fmt',
    'yuv420p',
    '-crf',
    '22',
    '-preset',
    'slow',
    '-movflags',
    '+faststart',
    rutaMp4,
  ]);

  // 3. Extraer el primer fotograma como imagen fija (poster)
  await ejecutar('ffmpeg', [
    '-y',
    '-v',
    'error',
    '-ss',
    '0',
    '-i',
    rutaMp4,
    '-frames:v',
    '1',
    '-q:v',
    '2',
    rutaJpg,
  ]);

  // 4. Comprobar CE-030 (8–12 s, <= 1,5 MB, sin pista de sonido) e informar
  const infoSalida = await inspeccionarFichero(rutaMp4);
  const duracionFinal = Number.parseFloat(infoSalida.format?.duration ?? '0');
  const pesoBytes = fs.statSync(rutaMp4).size;
  const pesoMb = pesoBytes / (1024 * 1024);
  const pesoJpgKb = fs.statSync(rutaJpg).size / 1024;
  const streamVideo = (infoSalida.streams ?? []).find(s => s.codec_type === 'video');
  const streamAudio = (infoSalida.streams ?? []).find(s => s.codec_type === 'audio');

  console.log(`\n── ${nombreBase} ──`);
  console.log(`MP4 generado:  ${path.relative(process.cwd(), rutaMp4)}`);
  console.log(`JPG generado:  ${path.relative(process.cwd(), rutaJpg)} (${pesoJpgKb.toFixed(1)} KB)`);
  console.log(
    `Duración:      ${duracionFinal.toFixed(2)} s (CE-030: ${DURACION_MIN_S}–${DURACION_MAX_S} s)`,
  );
  console.log(`Peso:          ${pesoMb.toFixed(2)} MB (${pesoBytes} bytes; CE-030: <= 1,50 MB)`);
  if (streamVideo) {
    console.log(
      `Vídeo:         ${streamVideo.codec_name} (${streamVideo.profile ?? '-'}), ${streamVideo.pix_fmt}, ${streamVideo.width}x${streamVideo.height}, ${streamVideo.r_frame_rate} fps`,
    );
  }
  console.log(`Sonido:        ${streamAudio ? 'CON PISTA DE SONIDO (no permitido)' : 'sin pista de sonido'}`);

  const errores = [];
  if (
    !Number.isFinite(duracionFinal) ||
    duracionFinal < DURACION_MIN_S ||
    duracionFinal > DURACION_MAX_S
  ) {
    errores.push(
      `[${nombreBase}] Duración fuera de CE-030: ${duracionFinal.toFixed(2)} s (debe estar entre ${DURACION_MIN_S} y ${DURACION_MAX_S} s).`,
    );
  }
  if (pesoBytes > PESO_MAX_BYTES) {
    errores.push(
      `[${nombreBase}] Peso fuera de CE-030: ${pesoMb.toFixed(2)} MB (máximo 1,50 MB).`,
    );
  }
  if (streamAudio) {
    errores.push(`[${nombreBase}] El MP4 contiene una pista de sonido (debe ir sin sonido).`);
  }

  return errores;
}

async function principal() {
  const opts = leerArgumentos(process.argv.slice(2));
  const dirEntrada = path.resolve(opts.entradaDir);
  const dirSalida = path.resolve(opts.salidaDir);

  fs.mkdirSync(dirSalida, { recursive: true });

  const erroresTotales = [];
  for (const tramo of TRAMOS) {
    const errores = await montarTramo(tramo, opts, dirEntrada, dirSalida);
    erroresTotales.push(...errores);
  }

  if (erroresTotales.length > 0) {
    console.error('');
    for (const err of erroresTotales) {
      console.error(`ERROR: ${err}`);
    }
    process.exitCode = 1;
  }
}

principal().catch(err => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exitCode = 1;
});
