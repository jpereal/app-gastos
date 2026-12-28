# Grabación y montaje del vídeo de demostración

Procedimiento repetible para grabar y montar el vídeo de demostración de la
portada (`RF-266`, `D-82`, `D-84`, `D-85` y `DESIGN.md` §8.32).

## Requisitos previos

- `playwright-cli` y `ffmpeg` instalados en el equipo (no son dependencias del
  proyecto).
- Pista de música instrumental sin voz en `scripts/demo-video/musica.local.mp3`
  (ignorada por Git; origen y licencia documentados en `MUSICA.md`).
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

## 2. Grabar el vídeo con el guion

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
  a grabar: crea con la API los dos recurrentes de `DESIGN.md` §8.32
  («Alquiler», 950,00 €, y «Plataforma de series», 12,99 €) solo si no existen,
  y elimina el gasto «Fruta y verdura» (18,75 €) de una ejecución anterior para
  que dos ejecuciones seguidas produzcan el mismo recorrido.
- Graba las seis escenas de `DESIGN.md` §8.32 en
  `scripts/demo-video/salida/grabacion.webm` (carpeta ignorada por Git), con la
  palabra de búsqueda fijada en `Supermercado`, punto de pulsación de 28 px en
  `velo` sin cursor, rótulos de `DESIGN.md` §11.7 y tarjeta de cierre.
- **Tamaño real de la grabación:** **390 × 844 px** a 30 fps (`vp9`). Aunque el
  dispositivo emulado tiene `devicePixelRatio = 3`, `page.screencast.start` de
  `playwright-cli` 0.1.24 captura a escala 1× del viewport (pedir 2× añade
  bordes grises), por lo que se graba a 390 × 844 px sin ampliar (`D-85`).

