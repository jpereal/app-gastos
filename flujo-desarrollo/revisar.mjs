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
// Con --solo-autocomprobacion, pasa la autocomprobación y sale sin lanzarlo.
//
// Antes de lanzar al revisor, el script pasa él mismo la autocomprobación
// (version.autocomprobacion si la versión la define; si no,
// proyecto.autocomprobacion) y deja el resultado en
// autocomprobacion-<informe>.txt, en la carpeta de informes; el revisor lo lee
// en lugar de relanzar los comandos. Si algún comando falla, no lanza al
// revisor: no tiene sentido gastar una revisión en algo que ya se sabe roto.
//
// Si la versión define version.aplicacion (la URL de la aplicación en modo
// desarrollo y la sesión de revisión guardada), antes de todo comprueba que la
// aplicación responde y que la sesión existe. Si no, tampoco lanza al revisor:
// sin ellas no puede comprobar nada en el navegador.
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
// Si la autocomprobación falla, en su lugar:
//   VEREDICTO=AUTOCOMPROBACION BLOQUEANTES=? ANTES=? MENORES=? INFORME=<ruta del .txt>
// Si la aplicación no responde o falta la sesión de revisión:
//   VEREDICTO=APLICACION BLOQUEANTES=? ANTES=? MENORES=? INFORME=-
// Si la cuenta ha llegado a su límite de uso:
//   VEREDICTO=LIMITE BLOQUEANTES=? ANTES=? MENORES=? INFORME=-
// Código de salida: 0 aprobado, 2 hay que corregir, 3 autocomprobación
// fallida o aplicación sin arrancar (el revisor no se ha lanzado), 4 límite de
// uso alcanzado, 1 error.

import { spawn, spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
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

const FASES = Object.keys(VERSION.fases);
const CONTROLES = VERSION.controles;

// La versión puede sustituir la autocomprobación del proyecto. En la V4, que
// no toca el backend, las pruebas de la API se cambian por la comprobación de
// que la API y los tipos compartidos no han cambiado.
const COMANDOS_AUTOCOMPROBACION = VERSION.autocomprobacion ?? PROYECTO.autocomprobacion;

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
  ...[...COMANDOS_AUTOCOMPROBACION, ...PROYECTO.comandosRevisor].map((c) => `Bash(${c}:*)`),
  // Dominios que el revisor puede leer con WebFetch (en la V4, las reglas de
  // web-design-guidelines; en la fase 21 se le denegó la descarga).
  ...(PROYECTO.dominiosRevisor ?? []).map((d) => `WebFetch(domain:${d})`),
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
const SOLO_AUTOCOMPROBACION = process.argv.includes('--solo-autocomprobacion');
// --forzar-reserva: hace la revisión con el revisor de reserva, sin lanzar a
// Claude. Sirve para probar la reserva sin esperar a llegar al límite.
const FORZAR_RESERVA = process.argv.includes('--forzar-reserva');
const [tipo, argumento] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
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

// Fase a la que pertenece lo revisado: la propia fase, la de la tarea de un
// control o de su verificación, o la última si es la verificación de menores.
function faseDeLoRevisado() {
  if (tipo === 'fase') return argumento;
  if (tipo === 'verificacion' && OBJETIVOS_FASE.includes(argumento)) return argumento.slice(1);
  if (tipo === 'verificacion' && argumento === 'menores') return FASES.at(-1);
  const tarea = Number(String(argumento).slice(1));
  return FASES.find((f) => {
    const [desde, hasta] = VERSION.fases[f].split('-').map((t) => Number(t.slice(1)));
    return tarea >= desde && tarea <= hasta;
  });
}

// Modelo y esfuerzo del revisor, fijados en la configuración para no depender
// del valor por defecto de la cuenta. revisor.porTipo puede cambiarlos para un
// tipo de revisión (fase, control o verificacion) a partir de una fase
// (desdeFase): es la mejora 1 del apartado 15 del README, que se prueba sola.
function modeloYEsfuerzo() {
  const ajuste = REVISOR.porTipo?.[tipo];
  const fase = Number(faseDeLoRevisado());
  if (ajuste && (!ajuste.desdeFase || fase >= Number(ajuste.desdeFase))) {
    return { modelo: ajuste.modelo ?? REVISOR.modelo, esfuerzo: ajuste.esfuerzo ?? REVISOR.esfuerzo };
  }
  return { modelo: REVISOR.modelo, esfuerzo: REVISOR.esfuerzo };
}
const { modelo: MODELO, esfuerzo: ESFUERZO } = modeloYEsfuerzo();

const destino = join(INFORMES, fichero);
const CONSUMO = join(INFORMES, 'consumo.jsonl');
const AUTOCOMPROBACION = join(INFORMES, `autocomprobacion-${fichero.replace(/\.md$/, '')}.txt`);

// Rango de commits que se revisa, para el git log del fichero de
// autocomprobación: el de la fase, o la propia tarea en un punto de control.
function rangoRevisado() {
  if (tipo === 'fase') return VERSION.fases[argumento];
  if (tipo === 'control') return `${argumento}-${argumento}`;
  if (tipo === 'verificacion' && OBJETIVOS_FASE.includes(argumento)) return VERSION.fases[argumento.slice(1)];
  if (tipo === 'verificacion' && CONTROLES.includes(argumento)) return `${argumento}-${argumento}`;
  return null;
}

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
    duracionAutocomprobacionS: typeof segundos === 'number' ? segundos : null,
  };
  appendFileSync(CONSUMO, `${JSON.stringify(linea)}\n`, 'utf8');
  console.error(
    `Consumo: ${linea.duracionMin ?? '?'} min, ${linea.turnos ?? '?'} turnos, ` +
      `${tokens.entrada + tokens.cacheLeida + tokens.cacheEscrita} tokens de entrada, ${tokens.salida} de salida, ` +
      `${linea.costeUsd ?? '?'} USD equivalentes (${CONSUMO})`,
  );
}

// Quita los códigos de color de la salida de las herramientas.
function sinColor(texto) {
  return texto.replace(/\u001b\[[0-9;]*[A-Za-z]/g, '');
}

// Pasa la autocomprobación, uno a uno y desde la raíz, con el mismo entorno que
// tendrá el revisor. Escribe el resultado en AUTOCOMPROBACION y devuelve los
// comandos que han fallado. De cada comando guarda el código de salida, la
// duración y las últimas líneas, que es donde las herramientas dan su resumen.
function autocomprobar() {
  mkdirSync(INFORMES, { recursive: true });
  const entorno = entornoRevisor();
  const lineas = [
    `# Autocomprobación · ${VERSION.id} · ${tipo} ${argumento}`,
    `# ${new Date().toISOString()} · la ha pasado flujo-desarrollo/revisar.mjs`,
    `# Cada comando, con su código de salida y las últimas líneas de su salida.`,
    '',
  ];
  const fallidos = [];
  const inicio = Date.now();
  for (const comando of COMANDOS_AUTOCOMPROBACION) {
    console.error(`Autocomprobación: ${comando}`);
    const desde = Date.now();
    const r = spawnSync(comando, {
      cwd: REPOSITORIO,
      env: entorno,
      shell: true,
      encoding: 'utf8',
      maxBuffer: 256 * 1024 * 1024,
      timeout: 20 * 60 * 1000,
    });
    const codigo = r.status ?? (r.error ? 'error' : 'interrumpido');
    const segundos = Math.round((Date.now() - desde) / 1000);
    // La salida normal y la de errores, por separado: las pruebas dan su resumen
    // al final de la normal, y los fallos van a la de errores.
    const cola = (texto, n) => sinColor(texto ?? '').split(/\r?\n/).filter((l) => l.trim()).slice(-n);
    const normal = cola(r.stdout, 20);
    const errores = cola(`${r.stderr ?? ''}${r.error ? `\n${r.error.message}` : ''}`, codigo === 0 ? 5 : 30);
    if (codigo !== 0) fallidos.push({ comando, codigo });
    lineas.push(`## ${comando}`, `codigo: ${codigo} · ${segundos} s`, '');
    if (normal.length) lineas.push('### Salida (final)', ...normal, '');
    if (errores.length) lineas.push('### Errores (final)', ...errores, '');
  }
  const rango = rangoRevisado();
  if (rango) {
    const [desde, hasta] = rango.split('-').map((t) => Number(t.slice(1)));
    const log = spawnSync('git', ['log', '--format=%h %s'], { cwd: REPOSITORIO, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    const commits = (log.stdout ?? '').split('\n').filter((l) => {
      const t = l.match(/^\S+ T(\d+)\b/);
      return t && Number(t[1]) >= desde && Number(t[1]) <= hasta;
    });
    lineas.push(`## git log del rango ${rango}`, '', ...(commits.length ? commits : ['(ningún commit)']), '');
  }
  const total = Math.round((Date.now() - inicio) / 1000);
  lineas.splice(3, 1, `resultado: ${fallidos.length ? `FALLA (${fallidos.map((f) => f.comando).join(', ')})` : 'PASA'} · ${total} s`, '');
  writeFileSync(AUTOCOMPROBACION, `${lineas.join('\n')}\n`, 'utf8');
  return { fallidos, segundos: total };
}

// El revisor recibe la ruta del fichero de autocomprobación como último
// argumento del encargo, relativa al repositorio y con barras normales: la
// absoluta lleva espacios y, en una verificación, iría junto a otra ruta.
const AUTOCOMPROBACION_RELATIVA = AUTOCOMPROBACION.slice(REPOSITORIO.length + 1).replace(/\\/g, '/');
prompt = `${prompt} ${AUTOCOMPROBACION_RELATIVA}`;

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
  console.log(`MODELO=${MODELO} ESFUERZO=${ESFUERZO} FASE=${faseDeLoRevisado() ?? '-'}`);
  // Aquí todavía no está definida RESERVA: se lee de la configuración.
  const reserva = REVISOR.reserva;
  if (reserva) {
    const raiz = spawnSync('pnpm root -g', { shell: true, encoding: 'utf8' }).stdout?.trim();
    const ejecutable = raiz ? join(raiz, reserva.paquete, 'bin', process.platform === 'win32' ? 'opencode.exe' : 'opencode') : '-';
    console.log(`RESERVA=opencode ${reserva.modelo} EJECUTABLE=${ejecutable} EXISTE=${existsSync(ejecutable)}`);
  } else {
    console.log('RESERVA=-');
  }
  console.log(`PGHOST=${entorno.PGHOST ?? '-'} PGDATABASE=${entorno.PGDATABASE ?? '-'}`);
  for (const nombre of Object.keys(PROYECTO.variablesEntorno ?? {})) console.log(`${nombre}=${entorno[nombre]}`);
  const rango = tipo === 'fase' ? VERSION.fases[argumento] : tipo === 'control' ? `${argumento}-${argumento}` : null;
  console.log(`CONSUMO=${CONSUMO}`);
  console.log(`AUTOCOMPROBACION=${AUTOCOMPROBACION}`);
  console.log(`COMANDOS=${JSON.stringify(COMANDOS_AUTOCOMPROBACION)}`);
  if (VERSION.aplicacion) {
    const problemas = await comprobarAplicacion();
    console.log(`APLICACION=${problemas.length ? `NO LISTA: ${problemas.join('; ')}` : 'LISTA'}`);
  }
  if (rango) console.log(`TAMANO=${rango} ${JSON.stringify(tamanoRevisado(rango))}`);
  console.log(`ARGUMENTOS=${JSON.stringify(argumentos.slice(2))}`);
  process.exit(0);
}

if (!SOLO_AUTOCOMPROBACION && !existsSync(CLAUDE)) fallar(`No se encuentra Claude Code en ${CLAUDE}`);
mkdirSync(INFORMES, { recursive: true });

// Comprueba que la aplicación de desarrollo responde, que su API contesta a
// través del proxy y que existe la sesión de revisión guardada. Devuelve la
// lista de problemas, vacía si todo está en marcha.
async function comprobarAplicacion() {
  const { url, sesion } = VERSION.aplicacion;
  const problemas = [];
  const pedir = async (direccion) => {
    try {
      return (await fetch(direccion, { signal: AbortSignal.timeout(10000) })).status;
    } catch {
      return null;
    }
  };
  const web = await pedir(url);
  if (web === null) problemas.push(`la web no responde en ${url} (pnpm --filter web start)`);
  else {
    // Una ruta inexistente de la API da 404 si la API está en marcha; si no,
    // el proxy de desarrollo contesta con un error 5xx.
    const api = await pedir(`${url.replace(/\/$/, '')}/api/`);
    if (api === null || api >= 500) problemas.push(`la API no responde a través de ${url}/api (pnpm --filter api start:dev)`);
  }
  if (sesion && !existsSync(join(REPOSITORIO, sesion))) problemas.push(`no existe la sesión de revisión ${sesion}`);
  return problemas;
}

// Corte por la aplicación: sin ella en marcha el revisor no puede comprobar
// nada en el navegador (pasó en el control T243 de la V4). No se aplica con
// --solo-autocomprobacion, que no lanza al revisor.
if (VERSION.aplicacion && !SOLO_AUTOCOMPROBACION) {
  const problemas = await comprobarAplicacion();
  if (problemas.length) {
    appendFileSync(
      CONSUMO,
      `${JSON.stringify({ fecha: new Date().toISOString(), version: VERSION.id, tipo, objetivo: argumento, corte: true, aplicacion: problemas })}\n`,
      'utf8',
    );
    for (const p of problemas) console.error(`Aplicación: ${p}`);
    console.error('La aplicación de desarrollo no está lista: el revisor no se ha lanzado. Arráncala como dice «Navegador y capturas» del entorno del proyecto y vuelve a lanzar la misma orden.');
    console.log('VEREDICTO=APLICACION BLOQUEANTES=? ANTES=? MENORES=? INFORME=-');
    process.exit(3);
  }
}

// Corte: con la autocomprobación fallando no se lanza al revisor. El corte se
// anota en consumo.jsonl, para contar cuántas revisiones evita.
const { fallidos, segundos } = autocomprobar();
if (fallidos.length || SOLO_AUTOCOMPROBACION) {
  if (fallidos.length) {
    appendFileSync(
      CONSUMO,
      `${JSON.stringify({ fecha: new Date().toISOString(), version: VERSION.id, tipo, objetivo: argumento, corte: true, fallidos, duracionAutocomprobacionS: segundos })}\n`,
      'utf8',
    );
    for (const f of fallidos) console.error(`Falla: ${f.comando} (código ${f.codigo})`);
    console.error(`La autocomprobación no pasa: el revisor no se ha lanzado. Detalle en ${AUTOCOMPROBACION}`);
    console.log(`VEREDICTO=AUTOCOMPROBACION BLOQUEANTES=? ANTES=? MENORES=? INFORME=${AUTOCOMPROBACION}`);
    process.exit(3);
  }
  console.error(`La autocomprobación pasa (${segundos} s). Resultado en ${AUTOCOMPROBACION}`);
  console.log(`AUTOCOMPROBACION=PASA INFORME=${AUTOCOMPROBACION}`);
  process.exit(0);
}
console.error(`Autocomprobación superada en ${segundos} s. Resultado en ${AUTOCOMPROBACION}`);

// ── Revisor de reserva ──────────────────────────────────────────────────────
// Si la cuenta de Claude llega a su límite de uso, la misma revisión la hace
// opencode con el modelo de revisor.reserva, en lugar de dejar el flujo parado
// (pasó en la verificación F22 de la V4). opencode paga con la clave de API del
// proveedor, así que no gasta el uso del constructor (Antigravity).
//
// opencode 2.x no admite una configuración aparte por variable de entorno, así
// que el script escribe en .opencode/opencode.json (ignorado por git) un agente
// propio, «revisor-reserva», con los permisos sacados de esta configuración:
// todo denegado salvo leer, buscar, los comandos de lectura del revisor y la web
// de dominiosRevisor. Lo borra al terminar. El agente recibe el texto de la skill
// en el encargo, y no puede cargar ninguna. Como red de seguridad, el script
// compara además el estado de git antes y después: si ha cambiado algo, el
// informe no vale.
const RESERVA = REVISOR.reserva;
const SKILL_POR_TIPO = { fase: 'revisar-fase', control: 'revisar-control', verificacion: 'verificar-arreglos' };
const AGENTE_RESERVA = 'revisor-reserva';
const CONFIG_RESERVA = join(REPOSITORIO, '.opencode', 'opencode.json');

// El ejecutable de opencode instalado con pnpm (paquete revisor.reserva.paquete),
// por su ruta real: el envoltorio .cmd de pnpm no se puede lanzar sin shell.
function ejecutableReserva() {
  if (!RESERVA) return null;
  const raiz = spawnSync('pnpm root -g', { shell: true, encoding: 'utf8' }).stdout?.trim();
  return raiz ? join(raiz, RESERVA.paquete, 'bin', process.platform === 'win32' ? 'opencode.exe' : 'opencode') : null;
}

function configuracionReserva() {
  const comandos = HERRAMIENTAS_PERMITIDAS
    .map((h) => h.match(/^Bash\((.+):\*\)$/)?.[1])
    .filter(Boolean);
  const regla = (action, resource, effect) => ({ action, resource, effect });
  return {
    $schema: 'https://opencode.ai/config.json',
    agents: {
      [AGENTE_RESERVA]: {
        description: 'Revisor de reserva del flujo, de solo lectura. Lo crea y lo lanza flujo-desarrollo/revisar.mjs.',
        mode: 'primary',
        hidden: true,
        // Gana la última regla que coincide: primero se deniega todo y después
        // se abren excepciones. Las denegaciones del final cierran las
        // redirecciones a fichero y el .env, aunque vayan dentro de algo permitido.
        permissions: [
          regla('*', '*', 'deny'),
          regla('read', '*', 'allow'),
          regla('glob', '*', 'allow'),
          regla('grep', '*', 'allow'),
          regla('list', '*', 'allow'),
          ...comandos.map((c) => regla('shell', `${c} *`, 'allow')),
          ...(PROYECTO.dominiosRevisor ?? []).map((d) => regla('webfetch', `https://${d}/*`, 'allow')),
          regla('shell', '*>*', 'deny'),
          regla('shell', '*Set-Content*', 'deny'),
          regla('shell', '*Out-File*', 'deny'),
          regla('shell', '*tee *', 'deny'),
          regla('read', '*.env', 'deny'),
          regla('read', '*.env.*', 'deny'),
          regla('read', '*.env.example', 'allow'),
        ],
      },
    },
  };
}

// Estado de git que la reserva no puede cambiar: rama, commit, ficheros
// modificados o sin seguimiento y lista de stash.
function estadoGit() {
  const git = (...a) => spawnSync('git', a, { cwd: REPOSITORIO, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).stdout ?? '';
  return [git('rev-parse', 'HEAD'), git('branch', '--show-current'), git('status', '--porcelain', '--untracked-files=all'), git('stash', 'list')].join('\n');
}

function encargoReserva() {
  const [comando, ...resto] = prompt.split(' ');
  const nombre = SKILL_POR_TIPO[tipo];
  const argumentosSkill = resto.join(' ');
  const skill = readFileSync(join(REPOSITORIO, '.claude', 'skills', nombre, 'SKILL.md'), 'utf8')
    .replace(/^---[\s\S]*?\n---\r?\n/, '')
    .replaceAll('$ARGUMENTS', argumentosSkill);
  return [
    `Eres el revisor de reserva del flujo de este repositorio. El revisor principal (Claude Code) se ha quedado sin uso y tú haces su revisión, con sus mismas reglas.`,
    `Solo lectura: no escribes, creas, mueves ni borras ningún fichero, no haces commits ni cambias de rama, no instalas nada y no tocas la base de datos salvo para consultarla dentro de BEGIN … ROLLBACK. Si una herramienta o un comando se deniega, sigue sin él y anótalo en «Lo que no he podido comprobar».`,
    `Tus instrucciones son las de la skill «${nombre}» (la que el revisor principal habría lanzado con «${comando}»), copiadas abajo. Sus argumentos son: ${argumentosSkill}`,
    `Donde esas instrucciones citen otra skill de .claude/skills, léela con tus herramientas de lectura.`,
    `Tu respuesta final es SOLO el informe, empezando por la línea «---» de su cabecera, con el formato exacto de flujo-desarrollo/revisor/formato-informe.md. Nada antes ni después.`,
    '',
    '--- Instrucciones de la skill ---',
    '',
    skill,
  ].join('\n');
}

// La salida de «opencode run --format json» es un evento JSON por línea. El
// informe es el texto del último paso; el coste y los tokens, la suma de los
// «step_finish».
function leerSalidaReserva(salidaReserva) {
  const eventos = salidaReserva.split(/\r?\n/).filter(Boolean).map((l) => {
    try {
      return JSON.parse(l);
    } catch {
      return null;
    }
  }).filter(Boolean);
  const ultimoPaso = eventos.map((e) => e.type).lastIndexOf('step_start');
  const texto = eventos.slice(Math.max(ultimoPaso, 0)).filter((e) => e.type === 'text').map((e) => e.part?.text ?? '').join('');
  const uso = { entrada: 0, salida: 0, cacheLeida: 0, cacheEscrita: 0, coste: 0, pasos: 0 };
  for (const e of eventos.filter((x) => x.type === 'step_finish')) {
    const t = e.part?.tokens ?? {};
    uso.entrada += t.input ?? 0;
    uso.salida += (t.output ?? 0) + (t.reasoning ?? 0);
    uso.cacheLeida += t.cache?.read ?? 0;
    uso.cacheEscrita += t.cache?.write ?? 0;
    uso.coste += e.part?.cost ?? 0;
    uso.pasos += 1;
  }
  const error = eventos.find((e) => e.type === 'error')?.error;
  return { texto, uso, error };
}

function anotarConsumoReserva(uso, cabecera, segundosReserva) {
  const linea = {
    fecha: new Date().toISOString(),
    version: VERSION.id,
    tipo,
    objetivo: argumento,
    informe: fichero,
    revisor: 'reserva',
    modelo: RESERVA.modelo,
    duracionMin: Math.round(segundosReserva / 6) / 10,
    turnos: uso.pasos,
    tokens: { entrada: uso.entrada, salida: uso.salida, cacheLeida: uso.cacheLeida, cacheEscrita: uso.cacheEscrita },
    costeUsd: Math.round(uso.coste * 1e6) / 1e6,
    veredicto: cabecera?.veredicto ?? 'ERROR',
    hallazgos: cabecera
      ? { bloqueantes: Number(cabecera.bloqueantes), antes: Number(cabecera.antes_siguiente_fase), menores: Number(cabecera.menores) }
      : null,
    rango: cabecera?.rango ?? null,
    tamano: tamanoRevisado(cabecera?.rango),
    duracionAutocomprobacionS: typeof segundos === 'number' ? segundos : null,
  };
  appendFileSync(CONSUMO, `${JSON.stringify(linea)}\n`, 'utf8');
  console.error(`Consumo de la reserva: ${linea.duracionMin} min, ${uso.pasos} pasos, ${uso.entrada + uso.cacheLeida} tokens de entrada, ${uso.salida} de salida, ${linea.costeUsd} USD (${CONSUMO})`);
}

// Lanza la reserva y devuelve { texto, cabecera, errores } o null si no hay
// reserva configurada o no se encuentra opencode.
function lanzarReserva() {
  const ejecutable = ejecutableReserva();
  if (!RESERVA || !ejecutable || !existsSync(ejecutable)) {
    if (RESERVA) console.error(`No se encuentra el revisor de reserva (opencode) en ${ejecutable ?? 'la carpeta global de pnpm'}`);
    return Promise.resolve(null);
  }
  mkdirSync(dirname(CONFIG_RESERVA), { recursive: true });
  writeFileSync(CONFIG_RESERVA, `${JSON.stringify(configuracionReserva(), null, 2)}\n`, 'utf8');
  const args = ['run', '--agent', AGENTE_RESERVA, '--format', 'json', '-m', RESERVA.modelo, encargoReserva()];
  console.error(`Revisor de reserva en marcha: opencode con ${RESERVA.modelo}. El informe se guardará en ${destino}`);
  const antes = estadoGit();
  const inicioReserva = Date.now();
  return new Promise((resolver) => {
    const reserva = spawn(ejecutable, args, { cwd: REPOSITORIO, env: entornoRevisor(), stdio: ['ignore', 'pipe', 'pipe'] });
    const tope = setTimeout(() => reserva.kill(), (RESERVA.limiteMin ?? 40) * 60 * 1000);
    let salidaReserva = '';
    let erroresReserva = '';
    reserva.stdout.on('data', (d) => { salidaReserva += d; });
    reserva.stderr.on('data', (d) => { erroresReserva += d; });
    reserva.on('close', () => {
      clearTimeout(tope);
      const cambiado = estadoGit() !== antes;
      rmSync(CONFIG_RESERVA, { force: true });
      const { texto: bruto, uso, error } = leerSalidaReserva(salidaReserva);
      const texto = recortarInforme(bruto.trim());
      let cabecera = error ? null : leerCabecera(texto);
      if (cambiado) {
        console.error('El revisor de reserva ha cambiado el estado de git (commit, rama, ficheros o stash). Su informe no vale: revisa qué ha cambiado con git status antes de seguir.');
        cabecera = null;
      }
      if (error) console.error(`Error de opencode: ${JSON.stringify(error).slice(0, 300)}`);
      anotarConsumoReserva(uso, cabecera, Math.round((Date.now() - inicioReserva) / 1000));
      resolver({ texto, cabecera, errores: `${erroresReserva}\n${salidaReserva.slice(-4000)}` });
    });
  });
}

let salida = '';
let errores = '';

if (FORZAR_RESERVA) {
  // Sin Claude: se pasa directamente al tratamiento del límite.
  procesarResultado(0);
} else {
  console.error(`Revisor en marcha: ${prompt}`);
  console.error(`El informe se guardará en ${destino}`);
  const proceso = spawn(CLAUDE, argumentos, {
    cwd: REPOSITORIO,
    env: entornoRevisor(),
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  proceso.stdout.on('data', (d) => { salida += d; });
  proceso.stderr.on('data', (d) => { errores += d; });
  proceso.on('close', procesarResultado);
}

async function procesarResultado(codigo) {
  // Con --output-format json, la salida es un único objeto: el informe va en
  // «result» y el consumo en el resto de campos.
  let respuesta = null;
  try {
    respuesta = JSON.parse(salida);
  } catch {
    respuesta = null;
  }
  let texto = recortarInforme(String(respuesta?.result ?? salida).trim());
  let cabecera = respuesta?.is_error ? null : leerCabecera(texto);
  if (!FORZAR_RESERVA) anotarConsumo(respuesta, cabecera);

  // Límite de uso de la cuenta: no es un fallo del revisor ni del código, y
  // relanzar no sirve hasta la hora que da el propio mensaje (pasó en la
  // verificación F22 de la V4). Si hay revisor de reserva, la revisión la hace
  // él; si no, o si también falla, no se guarda informe.
  const limite = FORZAR_RESERVA || (!cabecera && /hit your .*limit|usage limit|limit reached|rate limit/i.test(`${texto}\n${errores}`));
  if (limite) {
    const reanuda = `${texto}\n${errores}`.match(/resets?\s+([^\n·]+)/i)?.[1]?.trim();
    if (FORZAR_RESERVA) console.error('Reserva forzada con --forzar-reserva: no se ha lanzado a Claude.');
    else console.error(`La cuenta ha llegado a su límite de uso${reanuda ? `; se reanuda: ${reanuda}` : ''}. Mensaje: ${texto.slice(0, 200)}`);
    const deReserva = await lanzarReserva();
    if (!deReserva?.cabecera) {
      if (deReserva) {
        const invalido = destino.replace(/\.md$/, '.reserva.invalido.md');
        writeFileSync(invalido, `${deReserva.texto}\n\n<!-- stderr:\n${deReserva.errores}\n-->\n`, 'utf8');
        console.error(`El revisor de reserva tampoco ha devuelto un informe válido. Salida guardada en ${invalido}`);
      }
      console.error('El revisor no ha terminado y no hay informe.');
      console.log('VEREDICTO=LIMITE BLOQUEANTES=? ANTES=? MENORES=? INFORME=-');
      process.exit(4);
    }
    // El informe de la reserva vale igual, y queda anotado en su cabecera.
    texto = deReserva.texto.replace(/^---\r?\n/, `---\nrevisor: reserva · opencode · ${RESERVA.modelo}\n`);
    cabecera = leerCabecera(texto);
    codigo = 0;
  }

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
}
