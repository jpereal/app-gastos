# Puntos de control de la V5

Lo lee la skill `revisar-control`: un apartado por tarea, con lo específico que
hay que verificar además de lo común. La lista de puntos de control está en
`version.controles` de `flujo-desarrollo/flujo.config.json`.

## T274 · Las fechas que tocan

Todas las fechas de los recurrentes salen de esta función (RN-028, D-47).
Verifica que trabaja sobre cadenas `YYYY-MM-DD` con año, mes y día como
enteros, **sin `Date`, `toISOString()` ni zona horaria**; que la mensual toca el
día de la fecha de inicio y, si el mes no lo tiene, su último día; que la
semanal toca cada 7 días desde el inicio; que nunca devuelve fechas antes del
inicio ni después del fin; que las pruebas cubren un año mensual y otro
semanal, los días 29 a 31, febrero bisiesto y no bisiesto y la fecha de fin a
mitad de periodo; y que **los casos esperados están escritos a mano**, no
calculados con la misma lógica.

## T279 · Generación diaria

Toca datos de todas las personas sin sesión (RF-215, RF-216, RN-029, CE-014,
D-47, Principio I 1.3.0). Revisa T276 a T279. Verifica que la generación
**avanza desde `generado_hasta` y no busca huecos**, con una prueba de que un
movimiento borrado a mano no vuelve; que cada recurrente va en su transacción
con `FOR UPDATE SKIP LOCKED` y la inserción usa `ON CONFLICT DO NOTHING` sobre
`uq_movimiento_generado`; que «hoy» sale de la base en hora de España; que
termina los vencidos, también en pausa; que la prueba de dos ejecuciones
**simultáneas** existe y no duplica; que la de dos personas comprueba
`id_user`, moneda y categoría del propio recurrente; y que el importe pasa como
`Decimal`.

## T282 · Reparto por grupo

Lo que más fácil empuja a sumar en el cliente (RF-192, RF-202, RN-027, D-46).
Revisa T281 y T282. Verifica que el SQL es parametrizado, agrupa por
`cod_categoria_n1` de `v_categoria_plana` y filtra las categorías por la persona
del token; que cuentan los grupos propios y los desactivados; que el orden es
por importe, orden del catálogo y nombre, con pruebas de empate; que «Resto» y
porcentajes se calculan en la misma consulta con `NUMERIC`; que sin movimientos
la respuesta es `grupos` vacío, `resto` `null` y total `0.00`; y que la forma
coincide con el contrato de la V5.

## T287 · Componente de gráficos

Fija cómo se viste ECharts en toda la V5 (D-44). Revisa T286 y T287. Verifica
que `echarts` 6.1.0 y `ngx-echarts` 21.0.0 están exactas y no hay ningún
`import` de `echarts` entero; que solo se registran las piezas de D-44, con
render SVG y sin animación; que los colores se leen de las variables CSS y
ninguno está escrito en TypeScript; que **la conversión de cadena a número
solo alimenta la serie** y la etiqueta flotante, la leyenda y la tabla usan la
cadena de la API; que el contenedor tiene `aria-hidden` y se recorre con las
flechas; que ECharts queda fuera del paquete inicial, con los tamaños anotados
en T286; y que funciona sin zona, con señales. Anota cómo has hecho las
comprobaciones en navegador.
