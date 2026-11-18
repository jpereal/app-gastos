#!/usr/bin/env node

/**
 * scripts/comprobar-tokens.mjs
 *
 * Comprueba los usos de tokens heredados (Nordic Warmth, V2/V3) en apps/web/src.
 * T228 / T261 (D-39).
 *
 * Uso:
 *   node scripts/comprobar-tokens.mjs             # Lista usos y muestra el total
 *   node scripts/comprobar-tokens.mjs --estricto   # Falla con código 1 si hay algún uso
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPOSITORIO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIRECTORIO_SRC = path.join(REPOSITORIO, 'apps', 'web', 'src');

const ES_ESTRICTO = process.argv.includes('--estricto') || process.argv.includes('--strict');

const COLORES_HEREDADOS = [
  'surface',
  'surface-dim',
  'surface-bright',
  'surface-container-lowest',
  'surface-container-low',
  'surface-container',
  'surface-container-high',
  'surface-container-highest',
  'on-surface',
  'on-surface-variant',
  'inverse-surface',
  'inverse-on-surface',
  'outline',
  'outline-variant',
  'surface-tint',
  'primary',
  'on-primary',
  'primary-container',
  'on-primary-container',
  'inverse-primary',
  'secondary',
  'on-secondary',
  'secondary-container',
  'on-secondary-container',
  'tertiary',
  'on-tertiary',
  'tertiary-container',
  'on-tertiary-container',
  'error',
  'on-error',
  'error-container',
  'on-error-container',
  'primary-fixed',
  'primary-fixed-dim',
  'on-primary-fixed',
  'on-primary-fixed-variant',
  'secondary-fixed',
  'secondary-fixed-dim',
  'on-secondary-fixed',
  'on-secondary-fixed-variant',
  'tertiary-fixed',
  'tertiary-fixed-dim',
  'on-tertiary-fixed',
  'on-tertiary-fixed-variant',
  'surface-variant',
  'background',
  'on-background',
];

const FAMILIAS_HEREDADAS = [
  'display-lg',
  'headline-lg',
  'headline-md',
  'headline-sm',
  'body-lg',
  'body-md',
  'body-sm',
  'numeric-hero',
  'numeric-lg',
  'numeric-md',
  'label-md',
  'label-sm',
  'caption',
];

const PREFIJOS_UTILIDAD = '(?:bg|text|border|outline|ring(?:-offset)?|divide|placeholder|fill|stroke|from|to|via|caret|accent|decoration)';
const PREFIJOS_VARIANTE = '(?:[a-z0-9-]+:)*';

const PATRONES = [
  new RegExp(`\\b${PREFIJOS_VARIANTE}${PREFIJOS_UTILIDAD}-(?:${COLORES_HEREDADOS.join('|')})(?:\\/\\d+)?\\b`, 'g'),
  new RegExp(`\\b${PREFIJOS_VARIANTE}font-(?:${FAMILIAS_HEREDADAS.join('|')})\\b`, 'g'),
  new RegExp(`\\b${PREFIJOS_VARIANTE}text-headline-lg\\b`, 'g'),
  new RegExp(`\\b${PREFIJOS_VARIANTE}(?:p[xytbrl]?|m[xytbrl]?|gap(?:-[xy])?|space-[xy]|inset(?:-[xy]|-[tblr])?)-(?:margin|gutter)\\b`, 'g'),
  new RegExp(`\\b${PREFIJOS_VARIANTE}shadow-(?:card|modal)\\b`, 'g'),
  new RegExp(`\\b${PREFIJOS_VARIANTE}opacity-45\\b`, 'g'),
];

function buscarFicheros(dir) {
  let resultado = [];
  for (const entrada of fs.readdirSync(dir, { withFileTypes: true })) {
    const rutaCompleta = path.join(dir, entrada.name);
    if (entrada.isDirectory()) {
      resultado = resultado.concat(buscarFicheros(rutaCompleta));
    } else if (/\.(html|ts|css)$/.test(entrada.name)) {
      resultado.push(rutaCompleta);
    }
  }
  return resultado;
}

const ficheros = buscarFicheros(DIRECTORIO_SRC);
let totalUsos = 0;
const hallazgosPorFichero = new Map();

for (const fichero of ficheros) {
  const contenido = fs.readFileSync(fichero, 'utf8');
  const lineas = contenido.split(/\r?\n/);
  const hallazgos = [];

  for (let numLinea = 0; numLinea < lineas.length; numLinea++) {
    const linea = lineas[numLinea];
    for (const patron of PATRONES) {
      patron.lastIndex = 0;
      let coincidencia;
      while ((coincidencia = patron.exec(linea)) !== null) {
        hallazgos.push({
          linea: numLinea + 1,
          token: coincidencia[0],
        });
      }
    }
  }

  if (hallazgos.length > 0) {
    const rutaRelativa = path.relative(REPOSITORIO, fichero).replace(/\\/g, '/');
    hallazgosPorFichero.set(rutaRelativa, hallazgos);
    totalUsos += hallazgos.length;
  }
}

console.log('=== Comprobación de tokens heredados ===');
console.log(`Directorio analizado: apps/web/src`);
console.log(`Ficheros examinados: ${ficheros.length}`);
console.log(`Ficheros con tokens heredados: ${hallazgosPorFichero.size}\n`);

for (const [ruta, hallazgos] of hallazgosPorFichero.entries()) {
  console.log(`${ruta} (${hallazgos.length} usos):`);
  const agrupados = new Map();
  for (const h of hallazgos) {
    agrupados.set(h.token, (agrupados.get(h.token) || 0) + 1);
  }
  for (const [token, cuenta] of agrupados.entries()) {
    console.log(`  - ${token}: ${cuenta}`);
  }
}

console.log(`\nTotal de usos heredados: ${totalUsos}`);

if (ES_ESTRICTO) {
  if (totalUsos > 0) {
    console.error(`\n[ERROR ESTRICTO] Se encontraron ${totalUsos} usos de tokens heredados.`);
    process.exit(1);
  } else {
    console.log('\n[OK] No se encontraron tokens heredados en apps/web/src.');
    process.exit(0);
  }
} else {
  process.exit(0);
}
