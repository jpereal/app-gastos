# Observación de Usabilidad — Criterio CE-001

**Feature:** `003-gastos-v3`  
**Referencia:** CE-001, DP-58, T222, T223  
**Fecha de preparación:** 2026-11-09  

---

## 1. Propósito y criterio de éxito

El criterio de éxito **CE-001** (`spec.md` §6) establece:

> «Una persona sin cuenta previa consigue registrar su primer movimiento en menos de 2 minutos desde la página de presentación, sin ayuda externa. Se acredita observando, en móvil, al menos a una persona que no conozca la aplicación, y anotando el tiempo, el dispositivo y las dificultades.»

Este documento define el **guion de observación** (T222) y la **plantilla de registro** para la prueba presencial en móvil que llevará a cabo la responsable del proyecto con usuarios reales (T223).

---

## 2. Guion de observación

### 2.1 Preparación previa
1. **Dispositivo:** Teléfono móvil físico de la persona observada o dispositivo de prueba preparado.
2. **Entorno:** Navegador móvil con caché limpia o pestaña de incógnito, abierto en la página de presentación (`/` o `/landing`).
3. **Red:** Conectividad operativa con la aplicación desplegada/servida en red local o entorno accesible.
4. **Cronómetro:** Reloj o cronómetro externo listo para iniciar y parar según los hitos definidos.
5. **Observador:** La responsable del proyecto observa en silencio, manteniendo una distancia prudencial que permita ver la pantalla sin invadir el espacio de la persona.

### 2.2 Qué se le dice a la persona
- *«Estamos probando una aplicación web de control de gastos personales. Tu objetivo es crear una cuenta y registrar un primer gasto o ingreso cualquiera.»*
- *«Utiliza el teléfono móvil como lo harías normalmente. Si te surge cualquier duda o atasco, intenta resolverlo como te dicte tu intuición; yo estaré tomando notas del proceso para evaluar el diseño de la aplicación, no tus habilidades.»*
- *«Avísame cuando consideres que has terminado de registrar tu movimiento.»*

### 2.3 Qué NO se le dice a la persona
- **No guiar la navegación:** No señalar dónde pulsar para registrarse («Crear cuenta») ni dónde está el acceso para añadir un movimiento (botón flotante `+`).
- **No explicar el formulario:** No indicar qué campos son obligatorios ni qué formato debe tener la contraseña o el importe.
- **No resolver dudas operativas:** Si la persona pregunta *«¿dónde pulso ahora?»* o *«¿qué categoría elijo?»*, responder de forma neutra y no directiva: *«lo que a ti te parezca más intuitivo»*.
- **No presionar con el tiempo:** No mencionar el límite de 2 minutos ni mostrar el cronómetro para evitar ansiedad o prisas artificiales.

### 2.4 Control del tiempo (cronómetro)
- **Inicio:** En el instante exacto en que la persona mira la página de presentación y se le indica que puede comenzar.
- **Fin:** En el momento en que se pulsa «Guardar» y el nuevo movimiento aparece visible en la lista de la pantalla principal (`/movimientos`).
- **Interrupción:** Si la persona desiste explícitamente o solicita ayuda indispensable tras quedarse bloqueada, se detiene el cronómetro y se anota como no superado.

---

## 3. Plantilla de registro de observación

La responsable del proyecto cumplimenta esta sección durante o inmediatamente después de cada sesión de observación (T223).

### Ficha de la sesión

| Campo | Registro |
|---|---|
| **Fecha y hora** | |
| **Identificador del participante** | |
| **¿Conocía la aplicación previamente?** | Sí / No (debe ser No) |
| **Dispositivo (marca y modelo)** | |
| **Sistema operativo y versión** | |
| **Navegador móvil y versión** | |
| **Resolución / Viewport aproximado** | |
| **Tiempo total (cronómetro)** | __ min __ s (Total: ___ segundos) |
| **¿Completó el recorrido?** | Sí / No |
| **¿Pidió o necesitó ayuda externa?** | Sí / No |
| **¿Tiempo total inferior a 120 s?** | Sí / No |

### Fricciones y dificultades observadas

Describir detalladamente cualquier titubeo, error de pulsación, confusión de textos o pasos donde la persona se detuvo:

1. **Fase de registro (landing y formulario de alta de cuenta):**
   - *[Anotar observaciones: visibilidad del botón de registro, teclado virtual, validación de contraseña...]*

2. **Acceso a la pantalla principal y localización del alta de movimiento:**
   - *[Anotar observaciones: descubrimiento del botón flotante +, comprensión del menú de alta...]*

3. **Formulario de movimiento (importe, fecha, descripción, categoría):**
   - *[Anotar observaciones: introducción de decimales, teclado numérico, selectores de categoría...]*

4. **Confirmación y visualización en la lista:**
   - *[Anotar observaciones: guardado, retorno a la lista, localización del movimiento creado...]*

### Veredicto de CE-001

- [ ] **Cumplido:** El participante completó el registro y su primer movimiento en menos de 120 segundos sin ayuda externa.
- [ ] **No cumplido:** Se superaron los 120 segundos o se requirió ayuda externa.

**Acciones derivadas o decisión (si no se cumple):**
*[Si no se cumple, anotar el motivo exacto y la propuesta de ajuste o decisión técnica.]*
