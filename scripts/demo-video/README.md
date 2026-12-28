# Grabación y montaje de los clips de «Descubre Punto Claro»

Procedimiento repetible para grabar y montar los cuatro clips sin sonido de la
vista `/descubre` (`RF-266`, `D-82`, `D-84`, `D-85` y `DESIGN.md` §8.32).

## Requisitos previos

- `playwright-cli` y `ffmpeg` instalados en el equipo (no son dependencias del
  proyecto).
- Fichero `demostracion.local.json` en la raíz del repositorio con las
  contraseñas de las cuatro cuentas de demostración (ignorado por Git).

## 1. Preparar el entorno local y guardar la sesión de grabación

Todas las órdenes se ejecutan desde la **raíz del repositorio**, en PowerShell.

### 1.1 Arrancar la base de datos local

```powershell
docker compose up -d
```

### 1.2 Cargar de nuevo las cuentas de demostración

Se vuelven a cargar el mismo día de la grabación para que el mes en curso tenga
movimientos hasta hoy:

```powershell
$env:DEMOSTRACION_FICHERO = "./demostracion.local.json"
pnpm --filter api demostracion
```

### 1.3 Arrancar la API y la web en modo desarrollo

En una terminal aparte, arranca la API:

```powershell
pnpm --filter api start:dev
```

En otra terminal aparte, arranca la web:

```powershell
pnpm --filter web start
```

Espera a que la API responda en `http://localhost:3000/api/health` y la web en
`http://localhost:4200`.

### 1.4 Abrir el navegador, iniciar sesión y guardar el estado

Abre el navegador de `playwright-cli` en la pantalla de inicio de sesión con la
vista móvil de **390 × 844 px**:

```powershell
playwright-cli open http://localhost:4200/login --browser=chrome --headed
playwright-cli resize 390 844
```

En la ventana de Chrome que se abre, inicia sesión con la **cuenta de
demostración de la asalariada** (en euros). Cuando cargue la pantalla principal de
movimientos, guarda el estado de la sesión y cierra el navegador:

```powershell
playwright-cli state-save .playwright-cli/estado-demo.json
playwright-cli close
```

Comprueba que el fichero de sesión queda ignorado por Git:

```powershell
git check-ignore -v .playwright-cli/estado-demo.json
```

## 2. Grabar los cuatro tramos con el guion

Con la base de datos local, la API (`http://localhost:3000`), la web
(`http://localhost:4200`) y `.playwright-cli/estado-demo.json` listos, ejecuta
el guion versionado `scripts/demo-video/guion.js` desde la raíz del repositorio:

```powershell
New-Item -ItemType Directory -Force -Path scripts/demo-video/salida | Out-Null
playwright-cli open http://localhost:4200 --browser=chrome --device="iPhone 13"
playwright-cli run-code --filename=scripts/demo-video/guion.js
playwright-cli close
```

Qué hace el guion:

- Carga `.playwright-cli/estado-demo.json` y prepara la cuenta antes de empezar
  a grabar: crea con la API el recurrente «Alquiler» (950,00 €) de `DESIGN.md`
  §8.32 solo si no existe, y elimina el recurrente «Plataforma de series» y los
  gastos «Fruta y verdura» (18,75 €) y «Plataforma de series» (12,99 €) de una
  ejecución anterior para que dos ejecuciones seguidas produzcan el mismo
  recorrido.
- Graba cuatro ficheros independientes en `scripts/demo-video/salida/` (carpeta
  ignorada por Git), uno por pestaña: `apunta.webm`, `encuentra.webm`,
  `analiza.webm` y `automatiza.webm`, con la palabra de búsqueda fijada en
  `Supermercado`, escritura letra a letra a 80 ms y punto de pulsación de 28 px
  en `velo` sin cursor, **sin rótulos ni tarjeta de cierre**.
- **Tamaño real de cada grabación:** **390 × 844 px** a 30 fps (`vp9`). Aunque
  el dispositivo emulado tiene `devicePixelRatio = 3`, `page.screencast.start`
  de `playwright-cli` 0.1.24 captura a escala 1× del viewport (pedir 2× añade
  bordes grises), por lo que se graba a 390 × 844 px sin ampliar (`D-85`).

## 3. Montar los cuatro clips finales

Con `apunta.webm`, `encuentra.webm`, `analiza.webm` y `automatiza.webm` en
`scripts/demo-video/salida/`, lanza el montaje desde la raíz del repositorio:

```powershell
node scripts/demo-video/montar.mjs
```

El script:

- Recorta el principio (`--inicio=0.2`) y el final (`--fin=0.2`) de cada tramo.
- Quita cualquier pista de sonido (`-an`) y genera los cuatro MP4 en
  `apps/web/public/videos/` (`descubre-apunta-<n>.mp4`,
  `descubre-encuentra-<n>.mp4`, `descubre-analiza-<n>.mp4` y
  `descubre-automatiza-<n>.mp4`), en H.264 High, `yuv420p`, `+faststart`, sin
  ampliar la resolución, junto con sus cuatro imágenes fijas JPG (primer
  fotograma).
- Muestra la duración y el peso de cada uno y termina con error si alguno no
  cumple **CE-030** (entre 8 y 12 s, como mucho 1,5 MB y sin pista de sonido).

Si acabas de crear la carpeta `apps/web/public/videos/`, **reinicia
`pnpm --filter web start`**: `ng serve` no sirve carpetas nuevas de `public/`
hasta reiniciarse (`plan.md` §9.2).

Cuando se grabe una versión nueva en el futuro (`D-84`, `S-12`), pasa
`--numero=<n>` con el siguiente número, borra los ficheros anteriores en
`apps/web/public/videos/` y actualiza la constante `PESTANAS_DESCUBRE` en
`apps/web/src/app/features/descubre/descubre.component.ts`.
