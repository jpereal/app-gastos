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

  // Recurrente previo requerido por DESIGN.md §8.32 («Plataforma de series» se crea en el tramo Automatiza)
  const RECURRENTE_ALQUILER = {
    tipoMovimiento: 'gasto',
    dscRecurrente: 'Alquiler',
    valueRecurrente: '950.00',
    codCategoria: 10101, // Hogar > Vivienda > Alquiler
    periodicidad: 'mensual',
  };

  // page.screencast.start captura a escala 1x del viewport (390 × 844); pedir
  // 2x añade relleno gris en los bordes, así que se graba a tamaño real 390 × 844 (D-85).
  const TAMANO_GRABACION = { width: 390, height: 844 };

  async function grabarTramo(nombre, pasos, duracionAccionMs = 500) {
    const ruta = `${DIRECTORIO_SALIDA}/${nombre}.webm`;
    await page.screencast.start({
      path: ruta,
      size: TAMANO_GRABACION,
      fps: 30,
    });
    // Punto de pulsación de 28 px en --color-velo, sin cursor de ratón (DESIGN.md §8.32)
    await page.screencast.showActions({
      cursor: 'none',
      duration: duracionAccionMs,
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

  const NOMBRES_MESES = [
    'enero',
    'febrero',
    'marzo',
    'abril',
    'mayo',
    'junio',
    'julio',
    'agosto',
    'septiembre',
    'octubre',
    'noviembre',
    'diciembre',
  ];

  function mesDesplazado(anio, mes0, deltaMeses) {
    const total = anio * 12 + mes0 + deltaMeses;
    return {
      anio: Math.floor(total / 12),
      mes0: ((total % 12) + 12) % 12,
    };
  }

  function ultimoDiaDelMes(anio, mes0) {
    return new Date(anio, mes0 + 1, 0).getDate();
  }

  async function elegirFechaCalendario(idCampo, anioObjetivo, mesObjetivo0, dia) {
    await page.locator(`#${idCampo}`).click();
    const cabecera = page.locator('[brnCalendarHeader]');
    await cabecera.waitFor({ state: 'visible' });

    const textoCabecera = ((await cabecera.textContent()) || '').trim().toLowerCase();
    const coincidencia = textoCabecera.match(/([a-záéíóú]+)\s+de\s+(\d{4})/i);
    if (!coincidencia) {
      throw new Error(`No se pudo leer el mes visible del calendario: "${textoCabecera}".`);
    }
    const mesVisible0 = NOMBRES_MESES.indexOf(coincidencia[1].toLowerCase());
    const anioVisible = Number(coincidencia[2]);
    if (mesVisible0 < 0 || Number.isNaN(anioVisible)) {
      throw new Error(`Mes o año no reconocido en la cabecera del calendario: "${textoCabecera}".`);
    }

    const diferenciaMeses =
      anioObjetivo * 12 + mesObjetivo0 - (anioVisible * 12 + mesVisible0);
    const botonDireccion =
      diferenciaMeses < 0
        ? page.locator('button[brnCalendarPreviousButton]')
        : page.locator('button[brnCalendarNextButton]');

    for (let i = 0; i < Math.abs(diferenciaMeses); i++) {
      await botonDireccion.click();
    }

    const nombreMes = NOMBRES_MESES[mesObjetivo0];
    await cabecera
      .filter({ hasText: new RegExp(`${nombreMes}\\s+de\\s+${anioObjetivo}`, 'i') })
      .waitFor({ state: 'visible' });
    await page
      .locator('button[brnCalendarCellButton]:not([data-outside])', {
        hasText: new RegExp(`^\\s*${dia}\\s*$`),
      })
      .click();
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

  // Fecha local YYYY-MM-DD del día 1 del mes siguiente a la grabación para «Alquiler» (D-06, D-85, DESIGN.md §8.32)
  const ahora = new Date();
  const anioSiguiente = ahora.getMonth() === 11 ? ahora.getFullYear() + 1 : ahora.getFullYear();
  const mesSiguiente = ahora.getMonth() === 11 ? 1 : ahora.getMonth() + 2;
  const fechaInicioAlquiler = `${anioSiguiente}-${String(mesSiguiente).padStart(2, '0')}-01`;

  // Preparación idempotente con la API de la propia aplicación (D-85):
  // 1) Crea el recurrente «Alquiler» de §8.32 (inicio día 1 del mes siguiente) si no existe todavía.
  // 2) Elimina el recurrente «Plataforma de series» de ejecuciones previas (se crea en «Automatiza»).
  // 3) Elimina los gastos «Fruta y verdura» (18,75 €) y «Plataforma de series» (12,99 €)
  //    de ejecuciones previas para que dos ejecuciones seguidas den el mismo recorrido.
  const prep = await page.evaluate(
    async ({ recurrenteAlquiler, fechaInicio }) => {
      const resRec = await fetch('/api/recurrentes', { credentials: 'include' });
      if (!resRec.ok) {
        throw new Error(`No se pudieron listar los recurrentes (${resRec.status}).`);
      }
      const existentes = await resRec.json();

      let alquilerCreado = false;
      let recurrentesEliminados = 0;
      const tieneAlquiler = existentes.some(
        r => (r.dscRecurrente || '').trim().toLowerCase() === 'alquiler',
      );
      if (!tieneAlquiler) {
        const resCrear = await fetch('/api/recurrentes', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...recurrenteAlquiler, fechaInicio }),
        });
        if (!resCrear.ok) {
          throw new Error(`Error al crear recurrente "Alquiler" (${resCrear.status}).`);
        }
        alquilerCreado = true;
      }

      for (const rec of existentes) {
        if ((rec.dscRecurrente || '').trim().toLowerCase() === 'plataforma de series') {
          const resDelRec = await fetch(`/api/recurrentes/${rec.codPublico}`, {
            method: 'DELETE',
            credentials: 'include',
          });
          if (resDelRec.ok) {
            recurrentesEliminados++;
          }
        }
      }

      async function eliminarMovimientosPrevios(busqueda, descripcion, importe) {
        const resMovs = await fetch(
          `/api/movimientos?busqueda=${encodeURIComponent(busqueda)}&limite=20`,
          { credentials: 'include' },
        );
        let eliminados = 0;
        if (resMovs.ok) {
          const respuesta = await resMovs.json();
          const items = Array.isArray(respuesta.datos) ? respuesta.datos : [];
          for (const mov of items) {
            if (
              mov.dscMovimiento === descripcion &&
              mov.valueMovimiento === importe &&
              mov.tipoMovimiento === 'gasto'
            ) {
              const resDel = await fetch(`/api/movimientos/${mov.codPublico}`, {
                method: 'DELETE',
                credentials: 'include',
              });
              if (resDel.ok) {
                eliminados++;
              }
            }
          }
        }
        return eliminados;
      }

      const movsEliminados =
        (await eliminarMovimientosPrevios('Fruta y verdura', 'Fruta y verdura', '18.75')) +
        (await eliminarMovimientosPrevios('Plataforma de series', 'Plataforma de series', '12.99'));

      return { alquilerCreado, recurrentesEliminados, movsEliminados };
    },
    { recurrenteAlquiler: RECURRENTE_ALQUILER, fechaInicio: fechaInicioAlquiler },
  );

  if (prep.movsEliminados > 0 || prep.recurrentesEliminados > 0) {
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

  // ── Tramo 2 · Encuentra (10–12 s) ────────────────────────────────────────
  // Desplaza hasta dejar la lista y chips arriba -> Ingresos -> Gastos -> busca «Supermercado» -> Filtros (3 meses completos anteriores) -> Aplicar
  const inicioFiltro = mesDesplazado(ahora.getFullYear(), ahora.getMonth(), -3);
  const finFiltro = mesDesplazado(ahora.getFullYear(), ahora.getMonth(), -1);
  const ultimoDiaFin = ultimoDiaDelMes(finFiltro.anio, finFiltro.mes0);

  await prepararPantallaPrincipal();
  tramos.push(
    await grabarTramo(
      'encuentra',
      async () => {
        await page.waitForTimeout(250);
        const destinoListaY = await page.evaluate(() => {
          const h2 = Array.from(document.querySelectorAll('h2')).find(el =>
            /Últimos movimientos/i.test(el.textContent || ''),
          );
          if (!h2) return 240;
          return Math.max(0, Math.round(h2.getBoundingClientRect().top + window.scrollY - 16));
        });
        await desplazarSuave(destinoListaY, 10, 35);
        await page.waitForTimeout(250);

        await page.getByTestId('chip-tipo-ingresos').locator('button').click();
        await page.waitForTimeout(950);

        await page.getByTestId('chip-tipo-gastos').locator('button').click();
        await page.waitForTimeout(750);

        await page.getByRole('button', { name: 'Buscar movimientos' }).click();
        const campoBuscador = page.getByTestId('input-buscador');
        await campoBuscador.waitFor({ state: 'visible' });
        await campoBuscador.focus();
        await campoBuscador.pressSequentially(PALABRA_BUSQUEDA, { delay: RETARDO_TECLA_MS });
        await page.waitForTimeout(900);

        await page.getByTestId('btn-filtrar-gastos').click();
        await page.getByTestId('panel-filtros-sheet').waitFor({ state: 'visible' });

        await elegirFechaCalendario('filtro-desde', inicioFiltro.anio, inicioFiltro.mes0, 1);
        await elegirFechaCalendario('filtro-hasta', finFiltro.anio, finFiltro.mes0, ultimoDiaFin);

        await page.getByTestId('btn-aplicar-filtros').click();
        await page.getByTestId('panel-filtros-sheet').waitFor({ state: 'hidden' });
        await page.waitForTimeout(1450);
      },
      340,
    ),
  );

  // ── Tramo 3 · Analiza (10–12 s) ──────────────────────────────────────────
  // Pestaña Análisis (balance) -> Análisis por grupo -> Ver detalle -> desplegar grupo mayor -> cerrar
  await prepararPantallaPrincipal();
  tramos.push(
    await grabarTramo('analiza', async () => {
      await page.waitForTimeout(350);
      await page.getByRole('tab', { name: 'Análisis' }).click();
      const selectorGrafico = page.getByTestId('selector-tipo-grafico');
      await selectorGrafico.waitFor({ state: 'visible' });
      const destinoAnalisisY = await page.evaluate(() => {
        const el = document.querySelector('[data-testid="selector-tipo-grafico"]');
        if (!el) return 240;
        return Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY - 16));
      });
      await desplazarSuave(destinoAnalisisY, 8, 35);
      await page.waitForTimeout(1300);

      await selectorGrafico.getByRole('combobox').click();
      await page.getByRole('option', { name: 'Análisis por grupo', exact: true }).click();
      await page.getByTestId('contenedor-grafico-grupos').waitFor({ state: 'visible' });
      await page.waitForTimeout(2650);

      const btnDetalle = page.getByTestId('btn-ver-detalle-movil');
      await btnDetalle.scrollIntoViewIfNeeded();
      await btnDetalle.click();
      await page.getByTestId('lista-desglose-grupos').waitFor({ state: 'visible' });
      await page.waitForTimeout(500);

      const primerGrupo = page.getByTestId('lista-desglose-grupos').locator('button').first();
      await primerGrupo.click();
      await page.waitForTimeout(2050);

      await page.getByRole('button', { name: 'Cerrar', exact: true }).click();
      await page.waitForTimeout(750);
    }),
  );

  // ── Tramo 4 · Automatiza (10–12 s) ───────────────────────────────────────
  // Alta de «Plataforma de series» (12,99 €) con «Repetir» (Mensual) -> guardar -> Mis recurrentes -> cerrar
  await prepararPantallaPrincipal();
  tramos.push(
    await grabarTramo(
      'automatiza',
      async () => {
        await page.waitForTimeout(200);
        await page.getByRole('button', { name: 'Añadir movimiento' }).click();
        await page.getByRole('menuitem', { name: /Gasto/i }).click();
        await page.getByTestId('input-importe').waitFor({ state: 'visible' });

        const campoImporte = page.getByTestId('input-importe');
        await campoImporte.focus();
        await campoImporte.pressSequentially('12,99', { delay: RETARDO_TECLA_MS });

        const campoDescripcion = page.locator('#campo-descripcion');
        await campoDescripcion.focus();
        await campoDescripcion.pressSequentially('Plataforma de series', { delay: RETARDO_TECLA_MS });

        await page.getByTestId('select-categoria-n1').getByRole('combobox').click();
        await page.getByRole('option', { name: 'Ocio y cultura', exact: true }).click();
        await page.getByTestId('select-categoria-n2').getByRole('combobox').click();
        await page.getByRole('option', { name: 'Suscripciones digitales', exact: true }).click();
        await page.getByTestId('select-categoria-n3').getByRole('combobox').click();
        await page.getByRole('option', { name: 'Streaming de vídeo', exact: true }).click();

        const interruptorRepetir = page.getByTestId('interruptor-repetir').getByRole('switch');
        await interruptorRepetir.scrollIntoViewIfNeeded();
        await interruptorRepetir.click();
        await page.getByTestId('chip-repetir-mensual').waitFor({ state: 'visible' });
        await page.waitForTimeout(700);

        await page.getByRole('button', { name: /Guardar/i }).click();
        await page.getByText('Plataforma de series').first().waitFor({ state: 'visible' });
        const cerrarAviso = page.getByRole('button', { name: 'Cerrar mensaje' });
        if (await cerrarAviso.isVisible()) {
          await cerrarAviso.click();
        }

        await page.getByRole('button', { name: 'Menú de la cuenta' }).click();
        await page.getByRole('menuitem', { name: 'Mis recurrentes' }).click();

        const dialogoRecurrentes = page.getByRole('dialog');
        await dialogoRecurrentes.getByText('Alquiler', { exact: true }).waitFor({ state: 'visible' });
        await dialogoRecurrentes
          .getByText('Plataforma de series', { exact: true })
          .waitFor({ state: 'visible' });
        await page.waitForTimeout(1350);

        await dialogoRecurrentes.getByRole('button', { name: 'Cerrar', exact: true }).click();
        await page.getByRole('heading', { name: /Últimos movimientos/i }).waitFor({ state: 'visible' });
        await page.waitForTimeout(250);
      },
      340,
    ),
  );

  return {
    tamanoGrabacion: TAMANO_GRABACION,
    dpr,
    preparacion: prep,
    tramos,
  };
}
