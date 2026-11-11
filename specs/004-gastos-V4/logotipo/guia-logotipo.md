# Punto Claro: guía del logotipo

Versión 1, 2026-11-11. Diseñado durante la exploración de diseño de la V4 con la skill `logo-design`.
Aún no está en el DESIGN.md: cuando se escriba el de la V4, esta guía se incorpora allí y deja de ser la referencia.

## 1. El logotipo

- **Idea:** el punto cierra la C y completa el círculo. Las cuentas cuadran. Une las dos mitades del nombre: el punto y la C de Claro.
- **Construcción:** teja redondeada de 256 × 256 con radio 60. Dentro, una C con radio exterior 61,44 e interior 34,56, abierta ±50° hacia la derecha. El punto tiene radio 15,36, va en el eje horizontal y está centrado en el trazo de la C.
- **Versiones:**

| Fichero | Uso |
|---|---|
| `punto-claro-horizontal.svg` | Versión principal: teja y nombre en línea |
| `punto-claro-apilado.svg` | Espacios estrechos o cuadrados |
| `punto-claro-simbolo.svg` | Símbolo solo, a partir de 48 px |
| `punto-claro-simbolo-pequeno.svg` | Símbolo de 16 a 32 px: la C más gruesa y el punto más grande y más separado |
| `punto-claro-nombre.svg` | Nombre solo, cuando el símbolo ya está presente cerca |
| `punto-claro-*-negativo.svg` | Sobre fondos oscuros o petróleo: teja melocotón y nombre en lienzo |
| `un-color/` | A una tinta: negro, blanco o petróleo, con la C y el punto en hueco |
| `web/` | `favicon.ico`, `favicon.svg`, PNG de 16, 32 y 48, `apple-touch-icon.png`, iconos de 192 y 512, `maskable-512.png`, `site.webmanifest` y `head-snippet.html` |

El nombre es Plus Jakarta Sans Bold convertida a trazos. No depende de la fuente instalada. Licencia SIL Open Font License 1.1, que permite usarla en un logotipo.

## 2. Espacio de respeto

Alrededor del logotipo se deja libre **un cuarto del lado de la teja** por cada lado: 64 unidades en una teja de 256. Ese espacio crece y decrece con el logotipo.

## 3. Tamaño mínimo

| Versión | Pantalla |
|---|---|
| Horizontal | 120 px de ancho (teja de 28 px) |
| Apilado | 72 px de ancho |
| Símbolo | 48 px; por debajo, `punto-claro-simbolo-pequeno.svg` hasta 16 px |

## 4. Color

| Nombre | HEX | RGB | Papel |
|---|---|---|---|
| Petróleo | `#0E3F4A` | 14, 63, 74 | Teja y nombre |
| Melocotón | `#F7DFD0` | 247, 223, 208 | C y punto |
| Lienzo | `#FCFDFD` | 252, 253, 253 | Nombre sobre fondo oscuro |

- Melocotón sobre petróleo: contraste **9,0:1**. Lienzo sobre petróleo: **11,3:1**.
- Pares aprobados:
  - versión a color sobre lienzo o blanco;
  - versión en negativo sobre petróleo u otros oscuros;
  - una tinta en petróleo, negro o blanco.
- No hay CMYK ni Pantone: la aplicación solo vive en pantalla. Si algún día se imprime, se definen entonces.

## 5. Lo que no se hace

- No estirar, girar ni inclinar el logotipo.
- No cambiar los colores fuera de la paleta.
- No añadir sombras, contornos, degradados ni efectos.
- No separar ni cambiar el tamaño de las piezas de una composición.
- No escribir el nombre con texto vivo en lugar de usar `punto-claro-nombre.svg`.
- No cerrar la C ni acercar el punto: su separación es la corrección que se hizo para que respire.
- No usar el símbolo grande por debajo de 48 px, ni el pequeño por encima de 32 px.

## 6. Pendiente

- **Búsqueda de marcas.** No se ha hecho ninguna búsqueda profesional, ni en registros de marcas ni de imagen inversa. Hay que hacerla antes de publicar.
- **Integración en la aplicación.** Sustituir «Cuentas claras» y poner el favicon y los iconos en `apps/web`. Es trabajo de la V4: necesita su requisito y su tarea.
- **Láminas de presentación.** Las de `lamina/` usan nombres y direcciones de ejemplo: «Alex Morgan» y `puntoclaro.com`. No son datos reales ni un dominio comprobado.
