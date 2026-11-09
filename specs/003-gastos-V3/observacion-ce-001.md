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
| **Fecha y hora** | 2026-11-09, 11:40 |
| **Identificador del participante** | Prueba 1 |
| **¿Conocía la aplicación previamente?** | No |
| **Dispositivo (marca y modelo)** | Emulación de iPhone 16 en las DevTools de Chrome, en el PC (no es un teléfono físico) |
| **Sistema operativo y versión** | No aplica: emulación en el navegador del PC |
| **Navegador móvil y versión** | Chrome 156.0.8078 (escritorio, en modo de emulación móvil) |
| **Resolución / Viewport aproximado** | 393 × 852 |
| **Tiempo total (cronómetro)** | 1 min 22 s (Total: 82 segundos) |
| **¿Completó el recorrido?** | Sí |
| **¿Pidió o necesitó ayuda externa?** | No |
| **¿Tiempo total inferior a 120 s?** | Sí |

**Entorno:** composición completa en local (`docker-compose.completo.yml`), en
`http://localhost:8080`, con las imágenes reconstruidas sobre el código de la
sesión 5 (`ae7c10a`) el 2026-11-09. Datos registrados por la responsable del
proyecto.

**Limitación de la emulación:** el teclado virtual, los toques con el dedo y el
rendimiento no son los de un teléfono real. La observación acredita que una
persona que no conoce la aplicación entiende el recorrido y lo completa en
tiempo; no acredita la parte física del uso en móvil.

### Fricciones y dificultades observadas

Describir detalladamente cualquier titubeo, error de pulsación, confusión de textos o pasos donde la persona se detuvo:

La responsable no anotó fricciones en ninguna de las cuatro fases del
recorrido:

1. **Fase de registro (landing y formulario de alta de cuenta):** sin
   fricciones anotadas.
2. **Acceso a la pantalla principal y localización del alta de movimiento:**
   sin fricciones anotadas.
3. **Formulario de movimiento (importe, fecha, descripción, categoría):** sin
   fricciones anotadas.
4. **Confirmación y visualización en la lista:** sin fricciones anotadas.

**Fuera del recorrido de CE-001**, al probar la edición, la responsable detectó
que, tras cambiar un gasto a ingreso sin guardar, al volver a gasto no se
recupera la categoría. Se resuelve modificando RF-098 (DP-71) y se corrige en la
sesión de menores (M-15).

### Veredicto de CE-001

- [x] **Cumplido:** El participante completó el registro y su primer movimiento en menos de 120 segundos sin ayuda externa.
- [ ] **No cumplido:** Se superaron los 120 segundos o se requirió ayuda externa.

**Reserva:** la observación se hizo en emulación móvil, no en un teléfono
físico (ver «Limitación de la emulación» en la ficha). Antes de la primera
versión publicada conviene repetirla en un teléfono real.

**Acciones derivadas o decisión (si no se cumple):**
No aplica: se cumple.
