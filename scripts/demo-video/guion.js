/**
 * Guion de grabación de los cuatro clips de «Descubre Punto Claro»
 * (T435, RF-263, RF-266, D-85, DESIGN.md §8.32).
 *
 * Se ejecuta desde la raíz del repositorio con:
 *   New-Item -ItemType Directory -Force -Path scripts/demo-video/salida | Out-Null
 *   playwright-cli open http://localhost:4200 --browser=chrome --device="iPhone 13"
 *   playwright-cli run-code --filename=scripts/demo-video/guion.js
 *   playwright-cli close
 *
 * Requisitos previos:
 *   - Base local, API (http://localhost:3000) y web (http://localhost:4200) en marcha.
 *   - Sesión de la cuenta de demostración de la asalariada (en euros) guardada
 *     en .playwright-cli/estado-demo.json (T429).
 *
 * Token de DESIGN.md / apps/web/src/styles.css citado para el punto de pulsación
 * (los overlays de screencast no pasan por Tailwind):
 *   - --color-velo: rgba(14, 63, 74, 0.42)
 */

// Excepción justificada: `playwright-cli run-code --filename` evalúa el fichero como una expresión de función.
// eslint-disable-next-line @typescript-eslint/no-unused-expressions
async page => {
  const URL_BASE = 'http://localhost:4200';
  const FICHERO_ESTADO = '.playwright-cli/estado-demo.json';
  const DIRECTORIO_SALIDA = 'scripts/demo-video/salida';

  // Palabra fijada para el tramo «Encuentra» (aparece en varios movimientos semanales de la cuenta de demostración)
  const PALABRA_BUSQUEDA = 'Supermercado';

  // Ritmo de escritura letra a letra (DESIGN.md §8.32: ~80 ms por letra)
  const RETARDO_TECLA_MS = 80;

  // --color-velo de DESIGN.md (apps/web/src/styles.css)
  const COLOR_VELO = 'rgba(14, 63, 74, 0.42)';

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

  // page.screencast.start captura a escala 1x del viewport (390 × 844); pedir
  // 2x añade relleno gris en los bordes, así que se graba a tamaño real 390 × 844 (D-85).
  const TAMANO_GRABACION = { width: 390, height: 844 };

  async function grabarTramo(nombre, pasos) {
    const ruta = `${DIRECTORIO_SALIDA}/${nombre}.webm`;
    await page.screencast.start({
      path: ruta,
      size: TAMANO_GRABACION,
      fps: 30,
    });
    // Punto de pulsación de 28 px en --color-velo, 500 ms, sin cursor de ratón (DESIGN.md §8.32)
    await page.screencast.showActions({
      cursor: 'none',
      duration: 500,
      style: {
        point: `width: 28px; height: 28px; border-radius: 9999px; background: ${COLOR_VELO};`,
        title: 'display: none;',
      },
    });

    const inicioMs = Date.now();
    try {
      await pasos();
    } finally {
      await page.screencast.hideActions().catch(() => {});
      await page.screencast.stop();
    }

    return {
      tramo: nombre,
      fichero: ruta,
      duracionSegundos: Number(((Date.now() - inicioMs) / 1000).toFixed(2)),
    };
  }

  async function prepararPantallaPrincipal() {
    await page.goto(`${URL_BASE}/movimientos`, { waitUntil: 'networkidle' });
    await page.getByRole('heading', { name: /Últimos movimientos/i }).waitFor({ state: 'visible' });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(250);
  }

  // ── 0. Preparación previa (antes de empezar a grabar) ────────────────────

  await page.context().setStorageState(FICHERO_ESTADO);
  await page.setViewportSize(TAMANO_GRABACION);
  await page.goto(`${URL_BASE}/movimientos`, { waitUntil: 'networkidle' });

  const rutaActual = await page.evaluate(() => window.location.pathname);
  if (rutaActual !== '/movimientos') {
    throw new Error(
      `La sesión de grabación en ${FICHERO_ESTADO} ha caducado (redirigido a ${rutaActual}). Guárdala de nuevo siguiendo scripts/demo-video/README.md.`,
    );
  }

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
    await prepararPantallaPrincipal();
  } else {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(250);
  }

  const dpr = await page.evaluate(() => window.devicePixelRatio);
  const tramos = [];

  // ── Tramo 1 · Apunta (10–12 s) ───────────────────────────────────────────
  // Alta de un gasto «Fruta y verdura» (18,75 €, Alimentación > Supermercado)
  tramos.push(
    await grabarTramo('apunta', async () => {
      await page.waitForTimeout(600);
      await page.getByRole('button', { name: 'Añadir movimiento' }).click();
      await page.getByRole('menuitem', { name: /Gasto/i }).click();
      await page.getByTestId('input-importe').waitFor({ state: 'visible' });

      const campoImporte = page.getByTestId('input-importe');
      await campoImporte.click();
      await campoImporte.pressSequentially('18,75', { delay: RETARDO_TECLA_MS });

      const campoDescripcion = page.locator('#campo-descripcion');
      await campoDescripcion.click();
      await campoDescripcion.pressSequentially('Fruta y verdura', { delay: RETARDO_TECLA_MS });

      await page.getByTestId('select-categoria-n1').getByRole('combobox').click();
      await page.getByRole('option', { name: 'Alimentación', exact: true }).click();
      await page.getByTestId('select-categoria-n2').getByRole('combobox').click();
      await page.getByRole('option', { name: 'Supermercado', exact: true }).click();

      await page.getByRole('button', { name: /Guardar/i }).click();
      await page.getByText('Fruta y verdura').first().waitFor({ state: 'visible' });
      await page.waitForTimeout(1950);
    }),
  );

  // ── Tramo 2 · Encuentra (8–10 s) ─────────────────────────────────────────
  // Búsqueda por PALABRA_BUSQUEDA, limpieza y filtro rápido «↗ Gastos» -> «Todos»
  await prepararPantallaPrincipal();
  tramos.push(
    await grabarTramo('encuentra', async () => {
      await page.waitForTimeout(600);
      await page.getByRole('button', { name: 'Buscar movimientos' }).click();
      const campoBuscador = page.getByTestId('input-buscador');
      await campoBuscador.waitFor({ state: 'visible' });
      await campoBuscador.pressSequentially(PALABRA_BUSQUEDA, { delay: RETARDO_TECLA_MS });
      await page.waitForTimeout(1400);

      await page.getByTestId('btn-cerrar-buscador').click();
      await page.waitForTimeout(550);

      await page.getByTestId('chip-tipo-gastos').locator('button').click();
      await page.waitForTimeout(1400);

      await page.getByTestId('chip-tipo-todos').locator('button').click();
      await page.waitForTimeout(1150);
    }),
  );

  // ── Tramo 3 · Analiza (10–12 s) ──────────────────────────────────────────
  // Pestaña Análisis -> Análisis por grupo -> Ver detalle -> desplegar grupo mayor -> cerrar
  await prepararPantallaPrincipal();
  tramos.push(
    await grabarTramo('analiza', async () => {
      await page.waitForTimeout(600);
      await page.getByRole('tab', { name: 'Análisis' }).click();
      await page.getByTestId('selector-tipo-grafico').waitFor({ state: 'visible' });
      await page.waitForTimeout(450);

      await page.getByTestId('selector-tipo-grafico').getByRole('combobox').click();
      await page.getByRole('option', { name: 'Análisis por grupo', exact: true }).click();
      await page.getByTestId('contenedor-grafico-grupos').waitFor({ state: 'visible' });
      await page.waitForTimeout(2200);

      const btnDetalle = page.getByTestId('btn-ver-detalle-movil');
      await btnDetalle.scrollIntoViewIfNeeded();
      await btnDetalle.click();
      await page.getByTestId('lista-desglose-grupos').waitFor({ state: 'visible' });
      await page.waitForTimeout(700);

      const primerGrupo = page.getByTestId('lista-desglose-grupos').locator('button').first();
      await primerGrupo.click();
      await page.waitForTimeout(2200);

      await page.getByRole('button', { name: 'Cerrar' }).click();
      await page.waitForTimeout(1000);
    }),
  );

  // ── Tramo 4 · Automatiza (8–10 s) ────────────────────────────────────────
  // Menú -> Mis recurrentes -> Nuevo recurrente -> periodicidad Mensual -> cerrar sin guardar
  await prepararPantallaPrincipal();
  tramos.push(
    await grabarTramo('automatiza', async () => {
      await page.waitForTimeout(600);
      await page.getByRole('button', { name: 'Menú de la cuenta' }).click();
      await page.getByRole('menuitem', { name: 'Mis recurrentes' }).click();

      const dialogoRecurrentes = page.getByRole('dialog');
      await dialogoRecurrentes.getByText('Alquiler', { exact: true }).waitFor({ state: 'visible' });
      await dialogoRecurrentes
        .getByText('Plataforma de series', { exact: true })
        .waitFor({ state: 'visible' });
      await page.waitForTimeout(2100);

      await page.getByTestId('btn-nuevo-recurrente').click();
      const chipMensual = page.getByTestId('chip-periodicidad-mensual');
      await chipMensual.waitFor({ state: 'visible' });
      await chipMensual.scrollIntoViewIfNeeded();
      await page.waitForTimeout(2300);

      await page.getByRole('button', { name: 'Cerrar' }).click();
      await page.getByRole('heading', { name: /Últimos movimientos/i }).waitFor({ state: 'visible' });
      await page.waitForTimeout(1400);
    }),
  );

  return {
    tamanoGrabacion: TAMANO_GRABACION,
    dpr,
    preparacion: prep,
    tramos,
  };
}
