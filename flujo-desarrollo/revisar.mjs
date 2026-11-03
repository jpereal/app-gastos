// Lanza al revisor (Claude Code sin interfaz) sobre la V2 y guarda su informe.
//
// Uso, desde la raíz del repositorio:
//   node flujo-desarrollo/revisar.mjs fase <8-14>
//   node flujo-desarrollo/revisar.mjs control <T115|T126|T146|T154|T161|T163|T182>
//   node flujo-desarrollo/revisar.mjs verificacion <F8-F14|T115...|menores>
//   node flujo-desarrollo/revisar.mjs registrar <ruta de un informe>
//
// El revisor no escribe ningún fichero: su respuesta final es el informe, y es
// este script quien lo guarda en specs/002-gastos-V2/revisiones-v2/.
//
// Tras guardar cada informe, el script añade sus hallazgos de gravedad Menor al
// registro menores-V2.md de la misma carpeta, sin duplicar los que ya estén.
// «registrar» hace solo ese paso sobre un informe ya guardado.
//
// Salida por consola, en la última línea:
//   VEREDICTO=<APROBADO|CORREGIR|ERROR> BLOQUEANTES=n ANTES=n MENORES=n INFORME=<ruta>
// Código de salida: 0 aprobado, 2 hay que corregir, 1 error.

import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';

const REPOSITORIO = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const INFORMES = join(REPOSITORIO, 'specs', '002-gastos-V2', 'revisiones-v2');
const REGISTRO_MENORES = join(INFORMES, 'menores-V2.md');
const CLAUDE = join(homedir(), '.local', 'bin', 'claude.exe');

// Modelo y esfuerzo del revisor, fijados para no depender del valor por defecto
// de la cuenta. Decidido el 2026-11-01: Opus 5.5 con esfuerzo medio en todas
// las revisiones; tras las primeras fases se valorará pasar a Sonnet en las
// verificaciones.
const MODELO = 'claude-opus-5-5';
const ESFUERZO = 'medium';

const FASES = ['8', '9', '10', '11', '12', '13', '14'];
const CONTROLES = ['T115', 'T126', 'T146', 'T154', 'T161', 'T163', 'T182'];

// Solo lectura: leer código, consultar git, ejecutar lint, pruebas y psql.
const HERRAMIENTAS_PERMITIDAS = [
  'Read',
  'Grep',
  'Glob',
  'Bash(git log:*)',
  'Bash(git show:*)',
  'Bash(git diff:*)',
  'Bash(git status:*)',
  'Bash(git ls-files:*)',
  'Bash(git ls-tree:*)',
  'Bash(git blame:*)',
  'Bash(git branch:*)',
  'Bash(git rev-parse:*)',
  'Bash(git check-ignore:*)',
  'Bash(ls:*)',
  'Bash(head:*)',
  'Bash(tail:*)',
  'Bash(wc:*)',
  'Bash(sort:*)',
  'Bash(uniq:*)',
  'Bash(grep:*)',
  'Bash(pnpm lint:*)',
  'Bash(pnpm --filter api test:*)',
  'Bash(pnpm --filter web test:*)',
  'Bash(pnpm --filter api typecheck:*)',
  'Bash(pnpm --filter web typecheck:*)',
  'Bash(psql:*)',
  'Bash(docker compose ps:*)',
  'Bash(pnpm --filter api exec prisma validate:*)',
  'Bash(pnpm --filter api exec prisma migrate status:*)',
  'Bash(pnpm --filter api exec prisma migrate diff:*)',
];
const HERRAMIENTAS_PROHIBIDAS = ['Edit', 'Write', 'NotebookEdit'];

function fallar(mensaje) {
  console.error(mensaje);
  console.log('VEREDICTO=ERROR BLOQUEANTES=? ANTES=? MENORES=? INFORME=-');
  process.exit(1);
}

function ultimoInforme(objetivo) {
  const candidatos = readdirSync(INFORMES)
    .filter((f) => f.endsWith('.md') && f.includes(`-${objetivo}`) && !f.includes('.invalido'))
    .map((f) => join(INFORMES, f));
  return candidatos.sort((a, b) => a.localeCompare(b)).pop();
}

function siguienteRonda(objetivo) {
  let ronda = 1;
  while (existsSync(join(INFORMES, `verificacion-${objetivo}-r${ronda}.md`))) ronda++;
  return ronda;
}

// Del .env solo se toma la conexión directa a la base local. Se pasa también
// descompuesta en las variables PG* que lee psql, porque Claude Code deniega
// sin preguntar cualquier comando que expanda una variable: con ellas basta
// «psql -c "…"».
//
// SWC_NATIVE_BINDING_CACHE: SWC rechaza su caché por defecto por los permisos
// de AppData\Local en esta máquina, y sin ella no arrancan las pruebas de la API.
function entornoRevisor() {
  const entorno = { ...process.env };
  entorno.SWC_NATIVE_BINDING_CACHE ??= join(homedir(), '.swc-cache');
  mkdirSync(entorno.SWC_NATIVE_BINDING_CACHE, { recursive: true });
  const ficheroEnv = join(REPOSITORIO, '.env');
  if (existsSync(ficheroEnv)) {
    for (const linea of readFileSync(ficheroEnv, 'utf8').split(/\r?\n/)) {
      const coincidencia = linea.match(/^\s*DATABASE_URL_UNPOOLED\s*=\s*"?([^"]*)"?\s*$/);
      if (coincidencia) entorno.DATABASE_URL_UNPOOLED = coincidencia[1];
    }
  }
  if (entorno.DATABASE_URL_UNPOOLED) {
    const url = new URL(entorno.DATABASE_URL_UNPOOLED);
    entorno.PGHOST = url.hostname;
    entorno.PGPORT = url.port || '5432';
    entorno.PGUSER = decodeURIComponent(url.username);
    entorno.PGPASSWORD = decodeURIComponent(url.password);
    entorno.PGDATABASE = url.pathname.replace(/^\//, '');
    const ssl = url.searchParams.get('sslmode');
    if (ssl) entorno.PGSSLMODE = ssl;
  }
  return entorno;
}

// El informe empieza en la primera línea «---». Si el revisor ha escrito algo
// antes, se descarta.
function recortarInforme(texto) {
  const inicio = texto.search(/^---\r?$/m);
  return inicio === -1 ? texto : texto.slice(inicio);
}

function leerCabecera(texto) {
  const bloque = texto.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!bloque) return null;
  const campos = {};
  for (const linea of bloque[1].split(/\r?\n/)) {
    const [clave, ...resto] = linea.split(':');
    if (clave && resto.length) campos[clave.trim()] = resto.join(':').trim();
  }
  const numeros = ['bloqueantes', 'antes_siguiente_fase', 'menores'];
  if (!['APROBADO', 'CORREGIR'].includes(campos.veredicto)) return null;
  if (!numeros.every((n) => /^\d+$/.test(campos[n] ?? ''))) return null;
  return campos;
}

const CABECERA_REGISTRO = `# Registro de hallazgos menores · V2

Lo rellena \`flujo-desarrollo/revisar.mjs\` con los hallazgos de gravedad Menor
de cada informe. Se corrigen todos en la sesión 12, al final de la V2. El
constructor solo cambia la columna Estado: «Corregido · <commit>» o
«No aplica · <motivo>».

| Id | Clave | Fecha | Tarea | Dónde | Hallazgo | Informe | Estado |
|---|---|---|---|---|---|---|---|
`;

function celda(texto) {
  return (texto ?? '—').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim() || '—';
}

// Extrae los hallazgos menores del cuerpo de un informe con el formato de
// flujo-desarrollo/revisor/formato-informe.md.
function hallazgosMenores(texto) {
  const menores = [];
  const bloques = texto.split(/^(?=### H-\d+ · )/m).slice(1);
  for (const bloque of bloques) {
    const titulo = bloque.match(/^### (H-\d+) · ([^·\n]+?) · (.+)$/m);
    if (!titulo || !/^menor$/i.test(titulo[2].trim())) continue;
    const campo = (nombre) => bloque.match(new RegExp(`^- \\*\\*${nombre}:\\*\\*\\s*(.+)$`, 'm'))?.[1];
    menores.push({ hallazgo: titulo[1], titulo: titulo[3], tarea: campo('Tarea'), donde: campo('Dónde') });
  }
  return menores;
}

// Añade al registro los menores de un informe que no estén ya. La clave es
// objetivo y número de hallazgo: una verificación conserva la numeración del
// informe anterior, así que un menor repetido no se anota dos veces.
function registrarMenores(rutaInforme, objetivo, texto) {
  if (!existsSync(REGISTRO_MENORES)) writeFileSync(REGISTRO_MENORES, CABECERA_REGISTRO, 'utf8');
  const registro = readFileSync(REGISTRO_MENORES, 'utf8');
  const filas = registro.split(/\r?\n/).filter((l) => /^\| M-\d+ \|/.test(l));
  const claves = new Set(filas.map((l) => l.split('|')[2].trim()));
  let siguiente = filas.length + 1;
  const fecha = new Date().toISOString().slice(0, 10);
  const nuevas = [];
  for (const m of hallazgosMenores(texto)) {
    const clave = `${objetivo}·${m.hallazgo}`;
    if (claves.has(clave)) continue;
    claves.add(clave);
    const id = `M-${String(siguiente++).padStart(2, '0')}`;
    const informe = rutaInforme.split(/[\\/]/).pop();
    nuevas.push(`| ${id} | ${clave} | ${fecha} | ${celda(m.tarea)} | ${celda(m.donde)} | ${celda(m.titulo)} | ${informe} | Pendiente |`);
  }
  if (nuevas.length) {
    const base = registro.endsWith('\n') ? registro : `${registro}\n`;
    writeFileSync(REGISTRO_MENORES, `${base}${nuevas.join('\n')}\n`, 'utf8');
  }
  return nuevas.length;
}

const [tipo, argumento] = process.argv.slice(2);

if (tipo === 'registrar') {
  if (!argumento || !existsSync(argumento)) fallar(`No existe el informe: ${argumento}`);
  const texto = recortarInforme(readFileSync(argumento, 'utf8'));
  const cabecera = leerCabecera(texto);
  if (!cabecera) fallar(`El informe no tiene una cabecera válida: ${argumento}`);
  const anadidos = registrarMenores(argumento, cabecera.objetivo, texto);
  console.log(`MENORES_REGISTRADOS=${anadidos} REGISTRO=${REGISTRO_MENORES}`);
  process.exit(0);
}

let prompt;
let fichero;

if (tipo === 'fase') {
  if (!FASES.includes(argumento)) fallar(`Fase no válida: ${argumento}. Usa una de ${FASES.join(', ')}.`);
  prompt = `/revisar-fase ${argumento}`;
  fichero = `revision-F${argumento}.md`;
} else if (tipo === 'control') {
  if (!CONTROLES.includes(argumento)) fallar(`Punto de control no válido: ${argumento}. Usa uno de ${CONTROLES.join(', ')}.`);
  prompt = `/revisar-control ${argumento}`;
  fichero = `control-${argumento}.md`;
} else if (tipo === 'verificacion' && argumento === 'menores') {
  if (!existsSync(REGISTRO_MENORES)) fallar(`No existe el registro de menores: ${REGISTRO_MENORES}`);
  prompt = `/verificar-arreglos menores ${REGISTRO_MENORES}`;
  fichero = `verificacion-menores-r${siguienteRonda('menores')}.md`;
} else if (tipo === 'verificacion') {
  const valido = /^F(8|9|1[0-4])$/.test(argumento ?? '') || CONTROLES.includes(argumento);
  if (!valido) fallar(`Objetivo no válido: ${argumento}. Usa F8 a F14, un punto de control o «menores».`);
  if (!existsSync(INFORMES)) fallar(`No existe la carpeta de informes: ${INFORMES}`);
  const anterior = ultimoInforme(argumento);
  if (!anterior) fallar(`No hay ningún informe previo de ${argumento} en ${INFORMES}.`);
  prompt = `/verificar-arreglos ${argumento} ${anterior}`;
  fichero = `verificacion-${argumento}-r${siguienteRonda(argumento)}.md`;
} else {
  fallar('Uso: node flujo-desarrollo/revisar.mjs fase <8-14> | control <T115...> | verificacion <F8...|T115...|menores> | registrar <informe>');
}

if (!existsSync(CLAUDE)) fallar(`No se encuentra Claude Code en ${CLAUDE}`);
mkdirSync(INFORMES, { recursive: true });

const destino = join(INFORMES, fichero);
const argumentos = [
  '-p', prompt,
  '--output-format', 'text',
  '--model', MODELO,
  '--effort', ESFUERZO,
  '--permission-mode', 'dontAsk',
  '--permission-prompts', 'none',
  '--no-session-persistence',
  '--allowedTools', ...HERRAMIENTAS_PERMITIDAS,
  '--disallowedTools', ...HERRAMIENTAS_PROHIBIDAS,
];

console.error(`Revisor en marcha: ${prompt}`);
console.error(`El informe se guardará en ${destino}`);

const proceso = spawn(CLAUDE, argumentos, {
  cwd: REPOSITORIO,
  env: entornoRevisor(),
  stdio: ['ignore', 'pipe', 'pipe'],
});

let salida = '';
let errores = '';
proceso.stdout.on('data', (d) => { salida += d; });
proceso.stderr.on('data', (d) => { errores += d; });

proceso.on('close', (codigo) => {
  const texto = recortarInforme(salida.trim());
  const cabecera = leerCabecera(texto);

  if (codigo !== 0 || !cabecera) {
    const invalido = destino.replace(/\.md$/, '.invalido.md');
    writeFileSync(invalido, `${texto}\n\n<!-- stderr:\n${errores}\n-->\n`, 'utf8');
    fallar(`El revisor no ha devuelto un informe válido (código ${codigo}). Salida guardada en ${invalido}`);
  }

  writeFileSync(destino, `${texto}\n`, 'utf8');
  // La verificación de menores lista los pendientes del propio registro: no
  // son menores nuevos y no se vuelven a anotar.
  const registrados = argumento === 'menores' ? 0 : registrarMenores(destino, cabecera.objetivo, texto);
  const { bloqueantes, antes_siguiente_fase: antes, menores } = cabecera;
  // En la verificación de menores, un menor pendiente también impide aprobar.
  const aprobado = cabecera.veredicto === 'APROBADO' && (argumento !== 'menores' || menores === '0');
  const veredicto = aprobado ? 'APROBADO' : 'CORREGIR';
  console.error(`Menores nuevos en el registro: ${registrados}`);
  console.log(`VEREDICTO=${veredicto} BLOQUEANTES=${bloqueantes} ANTES=${antes} MENORES=${menores} INFORME=${destino}`);
  process.exit(aprobado ? 0 : 2);
});
