# Bugs y mejoras detectados en producción

Anotaciones recogidas durante la validación en producción (`https://puntoclaro.es`), sin datos personales.

---

## T357 · Observación CE-001 (2026-12-11)

1. **Teclado móvil sin salto ni botón de aceptar entre campos**
   - **Descripción:** Al rellenar un campo de formulario en el móvil, el teclado no ofrece la opción de aceptar/enter/siguiente para pasar al siguiente campo o quitar el foco.
   - **Observado en:**
     - iPhone 16 Pro (app instalada desde el menú de inicio)
     - Samsung A36 (navegador propio de Samsung)
     - iPhone 18 Pro (Safari)

2. **Zoom automático al enfocar formularios en iOS**
   - **Descripción:** Al poner el foco en cualquier campo de formulario, se aplica un zoom innecesario que no se quita al retirar el foco.
   - **Observado en:**
     - iPhone 16 Pro (app instalada desde el menú de inicio)
     - iPhone 18 Pro (Safari)

3. **Difuminado en la parte superior de la pantalla (app instalada en iOS)**
   - **Descripción:** Aparece un difuminado en la parte superior de la pantalla que emborrona la aplicación.
   - **Observado en:**
     - iPhone 16 Pro (app instalada desde el menú de inicio)
