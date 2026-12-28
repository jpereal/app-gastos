/**
 * Guion de grabación del vídeo de demostración de Punto Claro (T430, RF-263,
 * RF-265, RF-266, D-85, DESIGN.md §8.32 y §11.7).
 *
 * Se ejecuta desde la raíz del repositorio con:
 *   playwright-cli open http://localhost:4200 --browser=chrome --device="iPhone 13"
 *   playwright-cli run-code --filename=scripts/demo-video/guion.js
 *   playwright-cli close
 *
 * Requisitos previos:
 *   - Base local, API (http://localhost:3000) y web (http://localhost:4200) en marcha.
 *   - Sesión de la cuenta de demostración de la asalariada (en euros) guardada
 *     en .playwright-cli/estado-demo.json (T429).
 *
 * Valores de tokens de DESIGN.md / apps/web/src/styles.css citados para los
 * rótulos y la tarjeta de cierre (los overlays de screencast no pasan por Tailwind):
 *   - --color-lienzo:       #FCFDFD
 *   - --color-tinta:        #0E3F4A
 *   - --color-sobre-tinta:  #FCFDFD
 *   - --color-texto-2:      #4D5E63
 *   - --color-melocoton:    #F7DFD0
 *   - --color-velo:         rgba(14, 63, 74, 0.42)
 *   - --font-sans:          'Plus Jakarta Sans', system-ui, -apple-system, 'Segoe UI', sans-serif
 *   - --text-headline-sm:   17px / 22px / 600 / -0.005em
 *   - --text-display-md:    26px / 32px / 700 / -0.02em
 *   - --text-body-lg:       16px / 24px / 400 / 0em
 *   - --radius-full:        9999px
 */

async page => {
  const URL_BASE = 'http://localhost:4200';
  const FICHERO_ESTADO = '.playwright-cli/estado-demo.json';
  const FICHERO_GRABACION = 'scripts/demo-video/salida/grabacion.webm';

  // Palabra fijada para la escena 3 (aparece en varios movimientos semanales de la cuenta de demostración)
  const PALABRA_BUSQUEDA = 'Supermercado';

  // Ritmo de escritura letra a letra (DESIGN.md §8.32: ~80 ms por letra)
  const RETARDO_TECLA_MS = 80;

  // Valores de los tokens de DESIGN.md (apps/web/src/styles.css)
  const TOKENS = {
    lienzo: '#FCFDFD', // --color-lienzo
    tinta: '#0E3F4A', // --color-tinta
    sobreTinta: '#FCFDFD', // --color-sobre-tinta
    texto2: '#4D5E63', // --color-texto-2
    melocoton: '#F7DFD0', // --color-melocoton
    velo: 'rgba(14, 63, 74, 0.42)', // --color-velo
    fuente: "'Plus Jakarta Sans', system-ui, -apple-system, 'Segoe UI', sans-serif", // --font-sans
  };

  // Textos exactos de DESIGN.md §11.7
  const ROTULOS = {
    1: 'Todos tus movimientos, de un vistazo',
    2: 'Apunta un gasto en segundos',
    3: 'Encuentra cualquier movimiento',
    4: 'Mira en qué se te va el dinero',
    5: 'Lo que se repite, se apunta solo',
  };

  // Recurrentes requeridos por DESIGN.md §8.32 (categorías del catálogo del sistema)
  const RECURRENTES_DEMO = [
    {
      tipoMovimiento: 'gasto',
      dscRecurrente: 'Alquiler',
      valueRecurrente: '950.00',
      codCategoria: 10101, // Hogar > Vivienda > Alquiler
      periodicidad: 'mensual',
    },
    {
      tipoMovimiento: 'gasto',
      dscRecurrente: 'Plataforma de series',
      valueRecurrente: '12.99',
      codCategoria: 30201, // Ocio y cultura > Suscripciones digitales > Streaming de vídeo
      periodicidad: 'mensual',
    },
  ];

  // Logotipo de Punto Claro (§2.2, apps/web/src/app/shared/logo/logo.component.ts), a 72 px
  const SVG_LOGO_72 = `
    <div style="position:static;width:72px;height:72px;flex:0 0 auto;display:block;">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="72" height="72" aria-hidden="true" style="position:static;display:block;width:72px;height:72px;">
        <g>
          <path fill="${TOKENS.tinta}" fill-rule="evenodd" d="M60 0 H196 A60 60 0 0 1 256 60 V196 A60 60 0 0 1 196 256 H60 A60 60 0 0 1 0 196 V60 A60 60 0 0 1 60 0 Z M167.64 71.37 A70 70 0 1 0 167.64 184.63 L147.66 157.12 A36 36 0 1 1 147.66 98.88 Z M179.5 108 A20 20 0 1 0 179.51 108 Z" />
          <path fill="${TOKENS.melocoton}" d="M167.64 71.37 A70 70 0 1 0 167.64 184.63 L147.66 157.12 A36 36 0 1 1 147.66 98.88 Z M179.5 108 A20 20 0 1 0 179.51 108 Z" />
        </g>
      </svg>
    </div>
  `;

  function htmlRotulo(texto, topPx) {
    return `
      <style>
        @keyframes pc-rotulo-entrar {
          from { opacity: 0; transform: translate(-50%, -4px); }
          to   { opacity: 1; transform: translate(-50%, 0); }
        }
      </style>
      <div style="
        position: fixed;
        top: ${topPx}px;
        left: 50%;
        transform: translateX(-50%);
        max-width: 358px;
        width: max-content;
        padding: 10px 18px;
        border-radius: 9999px;
        background: ${TOKENS.tinta};
        color: ${TOKENS.sobreTinta};
        font-family: ${TOKENS.fuente};
        font-size: 17px;
        line-height: 22px;
        font-weight: 600;
        letter-spacing: -0.005em;
        text-align: center;
        box-sizing: border-box;
        box-shadow: 0 6px 16px rgba(14, 63, 74, 0.25);
        animation: pc-rotulo-entrar 200ms ease-out both;
      ">${texto}</div>
    `;
  }

  function htmlTarjetaCierre() {
    return `
      <style>
        @keyframes pc-cierre-entrar {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
      </style>
      <div style="
        position: fixed;
        inset: 0;
        background: ${TOKENS.lienzo};
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        font-family: ${TOKENS.fuente};
        animation: pc-cierre-entrar 300ms ease-out both;
      ">
        ${SVG_LOGO_72}
        <div style="
          position: static;
          margin-top: 16px;
          color: ${TOKENS.tinta};
          font-size: 26px;
          line-height: 32px;
          font-weight: 700;
          letter-spacing: -0.02em;
        ">Punto Claro</div>
        <div style="
          position: static;
          margin-top: 8px;
          color: ${TOKENS.texto2};
          font-size: 16px;
          line-height: 24px;
          font-weight: 400;
          letter-spacing: 0em;
        ">puntoclaro.es</div>
      </div>
    `;
  }

  async function mostrarRotulo(anterior, numero, topPx = 80) {
    if (anterior) {
      await anterior.dispose();
    }
    return page.screencast.showOverlay(htmlRotulo(ROTULOS[numero], topPx));
  }

  async function desplazarSuave(destinoY, pasos, intervaloMs) {
    const origenY = await page.evaluate(() => window.scrollY);
    for (let i = 1; i <= pasos; i++) {
      const progreso = i / pasos;
      const suavizado = 0.5 - Math.cos(Math.PI * progreso) / 2;
      const y = Math.round(origenY + (destinoY - origenY) * suavizado);
      await page.evaluate(pos => window.scrollTo(0, pos), y);
      await page.waitForTimeout(intervaloMs);
    }
  }

  // ── 0. Preparación previa (antes de empezar a grabar) ────────────────────

  await page.context().setStorageState(FICHERO_ESTADO);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${URL_BASE}/movimientos`, { waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: /Últimos movimientos/i }).waitFor({ state: 'visible' });

  // Fecha local YYYY-MM-DD para los recurrentes (D-06, sin toISOString)
  const ahora = new Date();
  const fechaHoy = [
    ahora.getFullYear(),
    String(ahora.getMonth() + 1).padStart(2, '0'),
    String(ahora.getDate()).padStart(2, '0'),
  ].join('-');

  // Preparación idempotente con la API de la propia aplicación (D-85):
  // 1) Crea los dos recurrentes de §8.32 si no existen todavía.
  // 2) Elimina el gasto «Fruta y verdura» (18,75 €) de ejecuciones previas para
  //    que dos ejecuciones seguidas produzcan exactamente el mismo recorrido.
  const prep = await page.evaluate(
    async ({ recurrentesDemo, fechaInicio }) => {
      const resRec = await fetch('/api/recurrentes', { credentials: 'include' });
      if (!resRec.ok) {
        throw new Error(`No se pudieron listar los recurrentes (${resRec.status}).`);
      }
      const existentes = await resRec.json();
      const nombresExistentes = new Set(
        existentes.map(r => (r.dscRecurrente || '').trim().toLowerCase()),
      );

      let creados = 0;
      for (const rec of recurrentesDemo) {
        if (!nombresExistentes.has(rec.dscRecurrente.toLowerCase())) {
          const resCrear = await fetch('/api/recurrentes', {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...rec, fechaInicio }),
          });
          if (!resCrear.ok) {
            throw new Error(`Error al crear recurrente "${rec.dscRecurrente}" (${resCrear.status}).`);
          }
          creados++;
        }
      }

      const resMovs = await fetch(
        '/api/movimientos?busqueda=Fruta+y+verdura&limite=20',
        { credentials: 'include' },
      );
      let eliminadosPrevios = 0;
      if (resMovs.ok) {
        const respuesta = await resMovs.json();
        const items = Array.isArray(respuesta.datos) ? respuesta.datos : [];
        for (const mov of items) {
          if (
            mov.dscMovimiento === 'Fruta y verdura' &&
            mov.valueMovimiento === '18.75' &&
            mov.tipoMovimiento === 'gasto'
          ) {
            const resDel = await fetch(`/api/movimientos/${mov.codPublico}`, {
              method: 'DELETE',
              credentials: 'include',
            });
            if (resDel.ok) {
              eliminadosPrevios++;
            }
          }
        }
      }

      return { creados, eliminadosPrevios };
    },
    { recurrentesDemo: RECURRENTES_DEMO, fechaInicio: fechaHoy },
  );

  if (prep.eliminadosPrevios > 0) {
    await page.reload({ waitUntil: 'networkidle' });
    await page.getByRole('heading', { name: /Últimos movimientos/i }).waitFor({ state: 'visible' });
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);

  // ── Inicio de grabación ──────────────────────────────────────────────────

  // page.screencast.start captura a escala 1x del viewport (390 × 844); pedir
  // 2x añade relleno gris en los bordes, así que se graba a tamaño real 390 × 844 (D-85).
  const dpr = await page.evaluate(() => window.devicePixelRatio);
  const tamanoGrabacion = { width: 390, height: 844 };

  await page.screencast.start({
    path: FICHERO_GRABACION,
    size: tamanoGrabacion,
    fps: 30,
  });

  // Punto de pulsación de 28 px en --color-velo, 500 ms, sin cursor de ratón (DESIGN.md §8.32)
  await page.screencast.showActions({
    cursor: 'none',
    duration: 500,
    style: {
      point: `width: 28px; height: 28px; border-radius: 9999px; background: ${TOKENS.velo};`,
      title: 'display: none;',
    },
  });

  const inicioMs = Date.now();
  let rotulo = null;

  try {
    // ── Escena 1 (0–4 s): Lista de movimientos con indicadores del mes ────
    rotulo = await mostrarRotulo(rotulo, 1, 80);
    await page.waitForTimeout(700);
    await desplazarSuave(240, 12, 60);
    await page.waitForTimeout(350);
    await desplazarSuave(0, 10, 55);
    await page.waitForTimeout(400);

    // ── Escena 2 (4–12 s): Alta de un gasto «Fruta y verdura», 18,75 € ────
    rotulo = await mostrarRotulo(rotulo, 2, 80);
    await page.getByRole('button', { name: 'Añadir movimiento' }).click();
    await page.getByRole('menuitem', { name: /Gasto/i }).click();
    await page.getByTestId('input-importe').waitFor({ state: 'visible' });

    // Con la ventana de alta abierta, el rótulo sube a 24 px del borde superior (§8.32)
    rotulo = await mostrarRotulo(rotulo, 2, 24);

    const campoImporte = page.getByTestId('input-importe');
    await campoImporte.click();
    await campoImporte.pressSequentially('18,75', { delay: RETARDO_TECLA_MS });

    const campoDescripcion = page.locator('#campo-descripcion');
    await campoDescripcion.click();
    await campoDescripcion.pressSequentially('Fruta y verdura', { delay: RETARDO_TECLA_MS });

    // Grupo «Alimentación» y categoría «Supermercado»
    await page.getByTestId('select-categoria-n1').getByRole('combobox').click();
    await page.getByRole('option', { name: 'Alimentación', exact: true }).click();
    await page.getByTestId('select-categoria-n2').getByRole('combobox').click();
    await page.getByRole('option', { name: 'Supermercado', exact: true }).click();

    await page.getByRole('button', { name: /Guardar/i }).click();
    await page.getByText('Fruta y verdura').first().waitFor({ state: 'visible' });

    // Al cerrarse la hoja, el rótulo vuelve a 80 px y se deja ver el resultado ≥ 1 s
    rotulo = await mostrarRotulo(rotulo, 2, 80);
    await page.waitForTimeout(1150);

    // ── Escena 3 (12–16 s): Búsqueda y limpieza ───────────────────────────
    rotulo = await mostrarRotulo(rotulo, 3, 80);
    await page.getByRole('button', { name: 'Buscar movimientos' }).click();
    const campoBuscador = page.getByTestId('input-buscador');
    await campoBuscador.waitFor({ state: 'visible' });
    await campoBuscador.pressSequentially(PALABRA_BUSQUEDA, { delay: RETARDO_TECLA_MS });
    await page.waitForTimeout(1150);

    await page.getByTestId('btn-cerrar-buscador').click();
    await page.waitForTimeout(350);

    // ── Escena 4 (16–24 s): Análisis por grupo y tablón de detalle ────────
    rotulo = await mostrarRotulo(rotulo, 4, 80);
    await page.getByRole('tab', { name: 'Análisis' }).click();
    await page.getByTestId('selector-tipo-grafico').waitFor({ state: 'visible' });

    await page.getByTestId('selector-tipo-grafico').getByRole('combobox').click();
    await page.getByRole('option', { name: 'Análisis por grupo', exact: true }).click();
    await page.getByTestId('contenedor-grafico-grupos').waitFor({ state: 'visible' });
    await page.waitForTimeout(1250);

    const btnDetalle = page.getByTestId('btn-ver-detalle-movil');
    await btnDetalle.scrollIntoViewIfNeeded();
    await btnDetalle.click();
    await page.getByTestId('lista-desglose-grupos').waitFor({ state: 'visible' });
    await page.waitForTimeout(450);

    // Despliega el grupo con más gasto (primera fila del desglose)
    const primerGrupo = page.getByTestId('lista-desglose-grupos').locator('button').first();
    await primerGrupo.click();
    await page.waitForTimeout(1250);

    // ── Escena 5 (24–27 s): Mis recurrentes ───────────────────────────────
    rotulo = await mostrarRotulo(rotulo, 5, 80);
    await page.getByRole('button', { name: 'Cerrar' }).click();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByRole('button', { name: 'Menú de la cuenta' }).click();
    await page.getByRole('menuitem', { name: 'Mis recurrentes' }).click();
    const dialogoRecurrentes = page.getByRole('dialog');
    await dialogoRecurrentes.getByText('Alquiler', { exact: true }).waitFor({ state: 'visible' });
    await dialogoRecurrentes
      .getByText('Plataforma de series', { exact: true })
      .waitFor({ state: 'visible' });
    await page.waitForTimeout(1500);

    // ── Escena 6 (27–30 s): Tarjeta de cierre ─────────────────────────────
    if (rotulo) {
      await rotulo.dispose();
      rotulo = null;
    }
    await page.screencast.hideActions();
    const cierre = await page.screencast.showOverlay(htmlTarjetaCierre());
    await page.waitForTimeout(2600);
    await cierre.dispose();
  } finally {
    if (rotulo) {
      await rotulo.dispose().catch(() => {});
    }
    await page.screencast.stop();
  }

  const duracionMs = Date.now() - inicioMs;
  return {
    fichero: FICHERO_GRABACION,
    duracionSegundos: Number((duracionMs / 1000).toFixed(2)),
    tamanoSolicitado: tamanoGrabacion,
    dpr,
    preparacion: prep,
  };
}
