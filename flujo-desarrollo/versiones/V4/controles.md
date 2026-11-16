# Puntos de control de la V4

Lo lee la skill `revisar-control`: un apartado por tarea, con lo específico que
hay que verificar además de lo común. La lista de puntos de control está en
`version.controles` de `flujo-desarrollo/flujo.config.json`.

## T226 · Tailwind 4

Cambia la herramienta de estilos de todo el frontend (D-39, paso 1). Verifica
que el diff solo toca `package.json`, el lockfile, `.postcssrc.json` y la
cabecera de `styles.css`, y **ninguna clase ni plantilla**; que `tailwindcss` y
`@tailwindcss/postcss` están en 4.3.5 exactas y `tailwindcss` 3 retirado; que
`ng build` compila y el CSS generado contiene las utilidades del proyecto; que
el número de pruebas de la web es el anotado antes de empezar y pasan todas; y
que hay constancia visual de que nada ha cambiado.

## T239 · Selector y campo de fecha

Cierra los dos controles que justificaron la migración (D-40, RF-199). Revisa
T238 y T239. Verifica que se construyen sobre `@spartan-ng/brain` **sin** su
capa de estilos ni su CLI; que los dos son `ControlValueAccessor` y el selector
admite `null` y números; que `CampoFecha` recibe y emite `'YYYY-MM-DD'` **sin**
`toISOString()` ni `new Date('YYYY-MM-DD')`, con pruebas en límites de mes y de
año; que el calendario está en castellano, empieza en lunes y deshabilita los
días posteriores al máximo; que el teclado de `DESIGN.md` §8.13 funciona y los
atributos ARIA están; y que los estilos usan los tokens nuevos.

## T243 · Guardián de descarte

Toca todas las salidas de las ventanas, incluido el botón Atrás (D-41, D-42,
RF-196, RN-024). Revisa T242 y T243. Verifica que las direcciones son las del
árbol de `plan.md` §2.3 y cada una abre la pantalla principal con su ventana;
que la pantalla principal no se destruye; que `canceledNavigationResolution` es
`'computed'` y tras «Seguir editando» con Atrás la dirección es la de la
ventana; que el guardián deja pasar la navegación tras guardar y la de la
autenticación; que RN-024 se cumple (la fecha por defecto y un campo devuelto a
su valor no cuentan); y que un movimiento ajeno o inexistente responde como en
la V3.

## T249 · Vista de escritorio de la pantalla principal

La pieza nueva más grande (RF-134, RF-190, RF-191). Verifica, **en navegador
real a 360, 1024 y 1280 px**: en móvil, las pestañas accesibles, «Movimientos»
al entrar y el alta solo con «Movimientos»; en escritorio, que la página no se
desplaza y la lista sí, dentro de su tarjeta, con búsqueda, filtros y alta
siempre visibles, en dos columnas 1,15 : 1; que al cruzar 1024 px se cumple
`DESIGN.md` §13.3; que la colocación va con `lg:` y la conducta con
`esEscritorio`; y que hay pruebas con `esEscritorio` fijado en los dos valores.
Anota cómo has hecho las capturas.
