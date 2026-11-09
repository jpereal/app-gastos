# Guía de la persona responsable · V3

Lo que el apartado 10 de `flujo-desarrollo/README.md` deja a cada versión.

## Orden de las sesiones

`/construir-sesion <N>`, una sesión cada vez y con contexto limpio, en este
orden. El detalle de cada una está en `sesiones.md`.

| Sesión | Tareas | Fase | Puntos de control | Cierra fase |
|---|---|---|---|---|
| 1 | T192–T197 | 15 | T196 | Sí |
| 2 | T198–T203 | 16 | T201 | Sí |
| 3 | T204–T209 | 17 | T204 | Sí |
| 4 | T210–T214 | 18 | T212 | No |
| 5 | T215–T218 | 18 | — | Sí |
| 6 | T219–T225 | 19 | — | Sí, con parada en T223 |
| 7 | Registro de menores | — | — | Cierra la V3 |

## Medición del consumo del revisor

La V3 es la versión en la que se mide el revisor (README §15). **Empieza en la
etapa 0, línea base**: sin ninguna mejora aplicada, solo la medición en
`consumo.jsonl`, durante la fase 15 y sus controles. Al empezar cada fase
siguiente, decide si se pasa de etapa y anótalo aquí.

| Fase | Etapa | Fecha | Nota |
|---|---|---|---|
| 15 | 0 · Línea base | — | — |
| 16 | 0 · Línea base | — | Sin cambio de etapa |
| 17 | 0 · Línea base | — | Sin cambio de etapa |
| 18 | 0 · Línea base | — | Sin cambio de etapa |
| 19 | 0 · Línea base | 2026-11-09 | La V3 entera queda como línea base: README del flujo §15.5 |

**La mejora 2** (autocomprobación como corte en el script) depende de que la
suite de la API sea estable: no se aplica antes de cerrar T193.

## Al terminar cada sesión, comprueba tú

Además de lo común del README (10.3):

- **Sesión 1:**
  - que `pnpm --filter api test` pasa varias veces seguidas;
  - que `process.env` solo aparece en `apps/api/src/config/` y `main.ts`;
  - que inicias sesión, cierras sesión y la sesión se refresca como antes.
- **Sesión 2:**
  - que con `pnpm --filter web start` todo funciona en `localhost:4200`, sin
    errores de CORS en la consola;
  - que `docker compose -f docker-compose.completo.yml up --build` deja la
    aplicación funcionando en `localhost:8080`;
  - que tu `.env` no ha cambiado.
- **Sesión 3:**
  - que «Editar» desde el menú abre la edición y que al guardar y al cancelar
    vuelves a la lista;
  - que desde el detalle, «Cancelar» te deja en el detalle;
  - que al recargar en plena edición sigues editando;
  - que el botón de volver arriba aparece y te sube sin recargar la lista;
  - que solo hay una × en el buscador.
- **Sesión 4:**
  - que formulario y filtros dicen Grupo, Categoría y Subcategoría;
  - que en «Nueva categoría» puedes crear un grupo, una categoría y una
    subcategoría;
  - que «Mover» usa también los dos selectores.
- **Sesión 5:**
  - que «Mis categorías» se abre plegado y se despliega con las flechas;
  - que todas las filas tienen icono y las de nivel 2 y 3 su ruta;
  - que al crear dentro de una rama plegada, al volver la ves.
- **Sesión 6:**
  - que has hecho tú la observación de T223 y la plantilla recoge lo que
    viste;
  - que el inventario de pendientes ya no lista lo cerrado.

## Lo que no delegues, propio de la V3

- **La observación de CE-001 (T223).** Es tuya: ningún agente puede hacerla.
- **Que no hay migraciones ni cambios en el contrato** al cerrar cada fase.
- **Que tu `.env` no cambia** en ningún momento de la V3.
- **Los criterios de terminación de las cuatro tareas de control.**
- **Las pantallas a 360 px y 1280 px**, sobre todo lo nuevo.
- **La composición completa en `localhost:8080`**, al menos una vez.
