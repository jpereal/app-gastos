// Lanza al revisor (Claude Code sin interfaz) sobre la versión activa y guarda
// su informe. Todo lo que depende del proyecto o de la versión está en
// flujo-desarrollo/flujo.config.json; este script no lo lleva escrito.
//
// Uso, desde la raíz del repositorio:
//   node flujo-desarrollo/revisar.mjs fase <número>
//   node flujo-desarrollo/revisar.mjs control <T<NNN>>
//   node flujo-desarrollo/revisar.mjs verificacion <F<número>|T<NNN>|menores>
//   node flujo-desarrollo/revisar.mjs registrar <ruta de un informe>
// Con --ensayo, al final, muestra lo que lanzaría sin lanzar al revisor.
//
// El revisor no escribe ningún fichero: su respuesta final es el informe, y es
// este script quien lo guarda en la carpeta de informes de la versión.
//
// Tras guardar cada informe, el script añade sus hallazgos de gravedad Menor al
// registro de menores de la misma carpeta, sin duplicar los que ya estén.
// «registrar» hace solo ese paso sobre un informe ya guardado.
//
// Cada revisión deja además una línea en consumo.jsonl, en la misma carpeta:
// modelo, duración, tokens, coste equivalente, tamaño revisado y hallazgos.
//
// Salida por consola, en la última línea:
//   VEREDICTO=<APROBADO|CORREGIR|ERROR> BLOQUEANTES=n ANTES=n MENORES=n INFORME=<ruta>
// Código de salida: 0 aprobado, 2 hay que corregir, 1 error.

import { spawn, spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';

const REPOSITORIO = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const FICHERO_CONFIG = join(REPOSITORIO, 'flujo-desarrollo', 'flujo.config.json');

function fallar(mensaje) {
  console.error(mensaje);
  console.log('VEREDICTO=ERROR BLOQUEANTES=? ANTES=? MENORES=? INFORME=-');
  process.exit(1);
}

function expandirInicio(ruta) {
  return ruta.startsWith('~/') ? join(homedir(), ruta.slice(2)) : ruta;
}

let CONFIG;
try {
  CONFIG = JSON.parse(readFileSync(FICHERO_CONFIG, 'utf8'));
} catch (error) {
  fallar(`No se puede leer la configuración del flujo (${FICHERO_CONFIG}): ${error.message}`);
}
const { proyecto: PROYECTO, version: VERSION, revisor: REVISOR } = CONFIG;

const INFORMES = join(REPOSITORIO, VERSION.informes);
const REGISTRO_MENORES = join(INFORMES, VERSION.registroMenores);
const CLAUDE = expandirInicio(REVISOR.claude);

// Modelo y esfuerzo del revisor, fijados en la configuración para no depender
// del valor por defecto de la cuenta.
const MODELO = REVISOR.modelo;
const ESFUERZO = REVISOR.esfuerzo;

const FASES = Object.keys(VERSION.fases);
const CONTROLES = VERSION.controles;

// Solo lectura: leer código y consultar git son comunes a cualquier proyecto;
// la autocomprobación y los comandos propios del revisor salen de la
// configuración, para que el constructor y el revisor usen los mismos.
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
  ...[...PROYECTO.autocomprobacion, ...PROYECTO.comandosRevisor].map((c) => `Bash(${c}:*)`),
];
// PowerShell se prohíbe aunque no esté permitida: si el revisor la ve, la usa y
// todo lo que lanza por ella se deniega (medición de la V3: 6 de 19 denegaciones,
// entre ellas el lint y los typecheck de la fase 19). Así solo le queda Bash.
const HERRAMIENTAS_PROHIBIDAS = ['Edit', 'Write', 'NotebookEdit', 'PowerShell'];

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

// Del .env solo se toma la conexión a la base que indica la configuración. Se
// pasa también descompuesta en las variables PG* que lee psql, porque Claude
// Code deniega sin preguntar cualquier comando que expanda una variable: con
// ellas basta «psql -c "…"».
//
// Las variables de entorno del proyecto se añaden si no vienen ya definidas,
// y las que apuntan a una carpeta del usuario (~/) se crean. En este proyecto,
// SWC_NATIVE_BINDING_CACHE: SWC rechaza su caché por defecto por los permisos
// de AppData\Local, y sin ella no arrancan las pruebas de la API.
function entornoRevisor() {
  const entorno = { ...process.env };
  for (const [nombre, valor] of Object.entries(PROYECTO.variablesEntorno ?? {})) {
    if (entorno[nombre] !== undefined) continue;
    entorno[nombre] = expandirInicio(valor);
    if (valor.startsWith('~/')) mkdirSync(entorno[nombre], { recursive: true });
  }
  const conexion = PROYECTO.conexionBaseDatos;
  if (!conexion) return entorno;
  const ficheroEnv = join(REPOSITORIO, '.env');
  if (existsSync(ficheroEnv)) {
    const patron = new RegExp(`^\\s*${conexion}\\s*=\\s*"?([^"]*)"?\\s*$`);
    for (const linea of readFileSync(ficheroEnv, 'utf8').split(/\r?\n/)) {
      const coincidencia = linea.match(patron);
      if (coincidencia) entorno[conexion] = coincidencia[1];
    }
  }
  if (entorno[conexion]) {
    const url = new URL(entorno[conexion]);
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

const CABECERA_REGISTRO = `# Registro de hallazgos menores · ${VERSION.id}

Lo rellena \`flujo-desarrollo/revisar.mjs\` con los hallazgos de gravedad Menor
de cada informe. Se corrigen todos en la sesión ${VERSION.sesionMenores}, al final de la ${VERSION.id}. El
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

const ENSAYO = process.argv.includes('--ensayo');
const [tipo, argumento] = process.argv.slice(2).filter((a) => a !== '--ensayo');
const OBJETIVOS_FASE = FASES.map((f) => `F${f}`);

if (tipo === 'registrar') {
  if (!argumento || !existsSync(argumento)) fallar(`No existe el informe: ${argumento}`);
  const texto = recortarInforme(readFileSync(argumento, 'utf8'));
  const cabecera = leerCabecera(texto);
  if (!cabecera) fallar(`El informe no tiene una cabecera válida: ${argumento}`);
  // Igual que al guardar un informe: los de la verificación de menores no se
  // vuelven a anotar.
  const anadidos = cabecera.objetivo === 'menores' ? 0 : registrarMenores(argumento, cabecera.objetivo, texto);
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
  const valido = OBJETIVOS_FASE.includes(argumento) || CONTROLES.includes(argumento);
  if (!valido) fallar(`Objetivo no válido: ${argumento}. Usa una fase (${OBJETIVOS_FASE.join(', ')}), un punto de control o «menores».`);
  if (!existsSync(INFORMES)) fallar(`No existe la carpeta de informes: ${INFORMES}`);
  const anterior = ultimoInforme(argumento);
  if (!anterior) fallar(`No hay ningún informe previo de ${argumento} en ${INFORMES}.`);
  prompt = `/verificar-arreglos ${argumento} ${anterior}`;
  fichero = `verificacion-${argumento}-r${siguienteRonda(argumento)}.md`;
} else {
  fallar(`Uso: node flujo-desarrollo/revisar.mjs fase <${FASES.join('|')}> | control <${CONTROLES.join('|')}> | verificacion <F…|T…|menores> | registrar <informe> [--ensayo]`);
}

const destino = join(INFORMES, fichero);
const CONSUMO = join(INFORMES, 'consumo.jsonl');

// Tamaño de lo revisado, para comparar consumos entre revisiones de distinto
// tamaño. Sale del rango de la cabecera: «T145-T151» (los commits cuyo mensaje
// empieza por una tarea del rango) o «abc123…def456» (los commits entre dos).
function tamanoRevisado(rango) {
  const git = (...a) => {
    const r = spawnSync('git', a, { cwd: REPOSITORIO, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    return r.status === 0 ? r.stdout : '';
  };
  let commits = [];
  const tareas = rango?.match(/^T(\d+)\s*[-–]\s*T(\d+)$/);
  const hashes = rango?.match(/^([0-9a-f]{7,40})\s*(?:…|\.\.\.?)\s*([0-9a-f]{7,40})$/);
  if (tareas) {
    const [desde, hasta] = [Number(tareas[1]), Number(tareas[2])];
    commits = git('log', '--format=%H %s')
      .split('\n')
      .filter((l) => {
        const t = l.match(/^\S+ T(\d+)\b/);
        return t && Number(t[1]) >= desde && Number(t[1]) <= hasta;
      })
      .map((l) => l.split(' ')[0]);
  } else if (hashes) {
    commits = git('rev-list', `${hashes[1]}^..${hashes[2]}`).split('\n').filter(Boolean);
  }
  if (!commits.length) return null;
  const ficheros = new Set();
  let anadidas = 0;
  let quitadas = 0;
  for (const c of commits) {
    for (const linea of git('show', '--numstat', '--format=', c).split('\n')) {
      const [a, q, ruta] = linea.split('\t');
      if (!ruta) continue;
      ficheros.add(ruta);
      anadidas += Number(a) || 0;
      quitadas += Number(q) || 0;
    }
  }
  return { commits: commits.length, ficheros: ficheros.size, anadidas, quitadas };
}

// Una línea por revisión en consumo.jsonl, en la carpeta de informes: tipo,
// modelo, duración, tokens, coste equivalente, tamaño revisado y hallazgos.
// Se anota también cuando el revisor falla, porque ese gasto también cuenta.
function anotarConsumo(respuesta, cabecera) {
  const tokens = { entrada: 0, salida: 0, cacheLeida: 0, cacheEscrita: 0 };
  for (const uso of Object.values(respuesta?.modelUsage ?? {})) {
    tokens.entrada += uso.inputTokens ?? 0;
    tokens.salida += uso.outputTokens ?? 0;
    tokens.cacheLeida += uso.cacheReadInputTokens ?? 0;
    tokens.cacheEscrita += uso.cacheCreationInputTokens ?? 0;
  }
  const linea = {
    fecha: new Date().toISOString(),
    version: VERSION.id,
    tipo,
    objetivo: argumento,
    informe: fichero,
    modelo: MODELO,
    esfuerzo: ESFUERZO,
    duracionMin: respuesta?.duration_ms ? Math.round(respuesta.duration_ms / 6000) / 10 : null,
    turnos: respuesta?.num_turns ?? null,
    tokens,
    costeUsd: respuesta?.total_cost_usd ?? null,
    denegaciones: respuesta?.permission_denials?.length ?? null,
    // Qué se denegó, abreviado: es lo que dice si falta un permiso.
    denegados: (respuesta?.permission_denials ?? []).map((d) =>
      `${d.tool_name}: ${String(d.tool_input?.command ?? d.tool_input?.file_path ?? JSON.stringify(d.tool_input ?? '')).slice(0, 120)}`,
    ),
    veredicto: cabecera?.veredicto ?? 'ERROR',
    hallazgos: cabecera
      ? { bloqueantes: Number(cabecera.bloqueantes), antes: Number(cabecera.antes_siguiente_fase), menores: Number(cabecera.menores) }
      : null,
    rango: cabecera?.rango ?? null,
    tamano: tamanoRevisado(cabecera?.rango),
  };
  appendFileSync(CONSUMO, `${JSON.stringify(linea)}\n`, 'utf8');
  console.error(
    `Consumo: ${linea.duracionMin ?? '?'} min, ${linea.turnos ?? '?'} turnos, ` +
      `${tokens.entrada + tokens.cacheLeida + tokens.cacheEscrita} tokens de entrada, ${tokens.salida} de salida, ` +
      `${linea.costeUsd ?? '?'} USD equivalentes (${CONSUMO})`,
  );
}

const argumentos = [
  '-p', prompt,
  '--output-format', 'json',
  '--model', MODELO,
  '--effort', ESFUERZO,
  '--permission-mode', 'dontAsk',
  '--permission-prompts', 'none',
  '--no-session-persistence',
  '--allowedTools', ...HERRAMIENTAS_PERMITIDAS,
  '--disallowedTools', ...HERRAMIENTAS_PROHIBIDAS,
];

// El ensayo no lanza al revisor ni escribe nada: muestra la versión activa, el
// encargo, el destino y los argumentos, para comprobar un cambio de la
// configuración sin gastar una revisión.
if (ENSAYO) {
  const entorno = entornoRevisor();
  console.log(`VERSION=${VERSION.id}`);
  console.log(`PROMPT=${prompt}`);
  console.log(`DESTINO=${destino}`);
  console.log(`CLAUDE=${CLAUDE} EXISTE=${existsSync(CLAUDE)}`);
  console.log(`PGHOST=${entorno.PGHOST ?? '-'} PGDATABASE=${entorno.PGDATABASE ?? '-'}`);
  for (const nombre of Object.keys(PROYECTO.variablesEntorno ?? {})) console.log(`${nombre}=${entorno[nombre]}`);
  const rango = tipo === 'fase' ? VERSION.fases[argumento] : tipo === 'control' ? `${argumento}-${argumento}` : null;
  console.log(`CONSUMO=${CONSUMO}`);
  if (rango) console.log(`TAMANO=${rango} ${JSON.stringify(tamanoRevisado(rango))}`);
  console.log(`ARGUMENTOS=${JSON.stringify(argumentos.slice(2))}`);
  process.exit(0);
}

if (!existsSync(CLAUDE)) fallar(`No se encuentra Claude Code en ${CLAUDE}`);
mkdirSync(INFORMES, { recursive: true });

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
  // Con --output-format json, la salida es un único objeto: el informe va en
  // «result» y el consumo en el resto de campos.
  let respuesta = null;
  try {
    respuesta = JSON.parse(salida);
  } catch {
    respuesta = null;
  }
  const texto = recortarInforme(String(respuesta?.result ?? salida).trim());
  const cabecera = respuesta?.is_error ? null : leerCabecera(texto);
  anotarConsumo(respuesta, cabecera);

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
