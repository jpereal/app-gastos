# Ajustes tras la V4

Cambios de interfaz que salen de las pruebas de la persona responsable sobre la
V4 ya construida (después de la sesión 8). Cada ajuste cambia primero
`DESIGN.md` (versión 3.1.0 en adelante) y después el código, con sus pruebas,
en un commit que lleva su identificador (`AJ-NN: …`).

No pasan por el ciclo del revisor uno a uno: se comprueban con la
autocomprobación y en navegador real a 360, 1024 y 1280 px.

| Id | Fecha | Pantalla | Ajuste | `DESIGN.md` | Estado |
|---|---|---|---|---|---|
| AJ-01 | 2026-11-20 | Portada | Más aire: en escritorio hasta 1440 px y 80 px entre columnas; en móvil el contenido empieza bajo la cabecera, sin centrarse en vertical; más espacio entre titular, texto, botones y candado, y más relleno en la tarjeta `melocoton` | §9.5 | Hecho |
| AJ-02 | 2026-11-20 | Portada | Movimientos de ejemplo en la ilustración, como en la maqueta: tres en escritorio y dos en móvil, con el aspecto de la lista. Las rutas son del catálogo: «Café con Lucía» va en «Alimentación · Bares y copas», porque «Ocio y cultura · Bares y cafeterías» de la maqueta no existe | §9.5 | Hecho |
| AJ-03 | 2026-11-20 | Cabecera de todas las pantallas | Logotipo más grande: símbolo a 32 px en las dos vistas (antes 26 y 30) y «Punto Claro» en `headline-md` (antes `headline-sm`). 32 px es el máximo del símbolo pequeño según la guía del logotipo | §2.2, §4.1, §8.1 | Hecho |
| AJ-04 | 2026-11-20 | Portada | Más separación entre los textos (móvil / escritorio): titular → texto 28 / 36 px, texto → botones 40 / 48 px y botones → candado 24 / 32 px. La ilustración no cambia de tamaño | §9.5 | Hecho |
| AJ-05 | 2026-11-20 | Inicio de sesión y alta de cuenta | Franja `lienzo` en la cabecera, como en la maqueta; en escritorio se distingue sobre el `melocoton-suave` | §9.6 | Hecho |
| AJ-06 | 2026-11-20 | Inicio de sesión y alta de cuenta | Logotipo a la izquierda (antes a la derecha y solo en escritorio) y enlace a la portada. La flecha de volver queda solo en móvil; en escritorio se vuelve con el logotipo | §9.6 | Hecho |
| AJ-07 | 2026-11-20 | Inicio de sesión y alta de cuenta | Sin el nombre de la pantalla en la cabecera de móvil («Iniciar sesión», «Crear cuenta»), que repetía el título del formulario | §9.6 | Hecho |
| AJ-08 | 2026-11-20 | Inicio de sesión | En móvil el formulario deja de centrarse en vertical y empieza 96 px por debajo de la cabecera: el título queda a 104 px de ella (antes unos 158 a 360 × 800, y más en pantallas altas). En escritorio sigue centrado | §9.6 | Hecho |
| AJ-09 | 2026-11-22 | Añadir y editar movimiento, buscador de la lista | El foco de los campos compuestos (importe, descripción y buscador) se ve en el contenedor, como en el inicio de sesión: borde de 2 px y contorno de 2 px en `tinta`. Antes el contorno rodeaba la caja de texto interior como un recuadro sin esquinas | §8.12, §10.2 | Hecho |
| AJ-10 | 2026-11-22 | Filtros de la lista | Con el tipo de la lista en «Todos», la hoja de filtros pide antes «Gasto» o «Ingreso» en un selector bajo las fechas, y el grupo queda bloqueado hasta elegirlo. La elección solo acota los grupos: no cambia los chips ni es necesaria para filtrar por fechas. Con «Gastos» o «Ingresos» no cambia nada. Modifica RF-063 (`spec.md` 4.1.0, DP-93) | §8.19, §11 | Hecho |
| AJ-11 | 2026-11-22 | Todos los desplegables | El panel de opciones toma el ancho del campo, como ya pedía §8.13. Antes se ajustaba a su contenido porque leía una variable de Spartan que no existe (`--brn-select-trigger-width` en vez de `--brn-select-width`). Corrige T238 | §8.13 (sin cambios) | Hecho |
| AJ-12 | 2026-11-23 | Filtros de la lista | Con el tipo de la lista en «Todos», el tipo elegido en la hoja se aplica al pulsar «Filtrar»: la lista se filtra por él y su chip («Gastos» o «Ingresos») queda activo, haya grupo o no. Antes solo acotaba los grupos y, sin grupo, «Filtrar» no cambiaba nada. Modifica AJ-10 y RF-063 (`spec.md` 4.1.1, DP-93) | §8.19 | Hecho |
| AJ-13 | 2026-11-23 | Pantalla principal en escritorio | Las dos columnas (lista y análisis) tienen un alto máximo de 640 px. Antes ocupaban todo el alto bajo los indicadores y en pantallas grandes se alargaban hasta abajo (956 px a 2560 × 1440). Por debajo de ese alto todo sigue igual; en móvil no cambia | §8.6, §9.1 | Hecho |
| AJ-14 | 2026-11-24 | Pantalla principal en escritorio | La lista y el análisis tienen un alto mínimo de 400 px. En pantallas bajas (escala de Windows al 125 %, portátiles de 768 px) les quedaban unos 240 px; ahora, si no caben, la página se desplaza lo justo. Donde caben, todo sigue fijo como antes, y la cabecera y los indicadores no cambian. Modifica RF-191 (`spec.md` 4.1.2, DP-94) | §5.1, §9.1, §13 | Hecho |
| AJ-15 | 2026-11-24 | Pantalla principal y portada en escritorio | Fondo gris verdoso claro, como el de las maquetas (`fondo-escritorio`, `#EEF2F2`), para que no quede todo blanco y las tarjetas se despeguen. Solo el fondo y solo en escritorio; en móvil, y en el inicio de sesión y el alta, sigue `lienzo` | §3.1, §9.1, §9.5 | Hecho |
| AJ-16 | 2026-11-26 | Inicio de sesión y alta de cuenta en escritorio | Mismo marco que la portada: fondo `fondo-escritorio` en vez de `melocoton-suave` y sin la franja blanca de la cabecera; el logotipo queda a la misma altura y en la misma posición que en la portada. Solo cambia el contenido (la caja del formulario, que no se toca). En móvil no cambia | §3.1, §9.6 | Hecho |
