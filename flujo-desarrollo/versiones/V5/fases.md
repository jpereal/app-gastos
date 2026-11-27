# Fases de la V5 · Añadidos de la revisión

Lo lee la skill `revisar-fase` además de su lista común. Los rangos de tareas
de cada fase están en `version.fases` de `flujo-desarrollo/flujo.config.json`.

**En todas las fases de la V5:**

- No hay dependencias fuera de `plan.md` §1, y las que hay tienen versión
  exacta.
- El esquema, el contrato y los tipos de `packages/shared` coinciden con el
  `data-model.md` y el `contracts/openapi.yaml` **de la V5**, que son completos.
  Los de la V2 son histórico y no se tocan.
- `spec.md`, `research.md` y `plan.md` de la V5 son de cambios: antes de
  reportar algo como «sin requisito», búscalo también en los `spec.md` de la
  V4, la V3 y la V2.
- Busca `Number(`, `parseFloat` y aritmética sobre importes: fuera de
  `apps/web/src/app/shared/grafico/` es un hallazgo. Dentro, el valor
  convertido solo puede alimentar la serie de ECharts (D-44).
- Busca `toISOString()` y `new Date(` aplicados a fechas de negocio.

**En las fases 30 a 32**, además, pasa la auditoría de web-design-guidelines
sobre lo que ha tocado la fase, en la aplicación real, con las reglas vigentes
de
`https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md`
y descartando las de `DESIGN.md` §10.5. Comprueba a 360, 1024 y 1280 px y anota
cómo has hecho las capturas (con playwright-cli, como dice el apartado
«Navegador y capturas» del entorno del proyecto).

## Fase 27

Ejecuta las consultas de la V5 del apartado «Cómo verificar la base de datos»
de `REVIEW.md`. Comprueba que hay 23 migraciones, que las de la V5 solo añaden
y se aplicaron sin reset, y que `prisma migrate diff` no propone nada (los
índices parciales siguen ahí). Comprueba en T274 que la función de fechas no
usa `Date` ni zona horaria y que los casos esperados están escritos a mano.

## Fase 28

Comprueba que el límite de 50 se cuenta con la fila de la persona bloqueada y
que la prueba de dos altas es simultánea de verdad. Comprueba en T279 que la
generación no busca huecos, usa `SKIP LOCKED` y `ON CONFLICT DO NOTHING`, toma
«hoy» de la base y tiene las pruebas de concurrencia y de dos personas.
Comprueba los cuatro casos de categorías con recurrentes de `data-model.md` §8
y que los terminados y eliminados no se borran. Revisa `aislamiento.spec.ts` y
`cascada.spec.ts`.

## Fase 29

Comprueba que todo el SQL de `/analisis` es parametrizado y que la unidad de
`date_trunc` sale de una lista cerrada. Comprueba que el balance devuelve todos
los periodos, que el reparto agrupa por `cod_categoria_n1` y filtra las
categorías por la persona, y que «Resto» y porcentajes se calculan en SQL.
Comprueba que CE-013 compara sin `number`, que la limpieza no toca familias
vivas y que el proceso no se ejecuta en las pruebas e2e.

## Fase 30

Comprueba que no hay ningún `import` de `echarts` entero, que ECharts queda
fuera del paquete inicial (los tamaños de T286) y que `Grafico` lee los colores
de las variables CSS sin escribir ninguno en TypeScript. Comprueba
`Interruptor`, `TablaOculta`, `ventanas-analisis` y `colores-grupo` contra su
criterio.

## Fase 31

Comprueba los valores iniciales y que cambiar de gráfico conserva la
temporalidad y el tipo. Comprueba que los colores de grupo solo aparecen en el
circular, que la constante estática del ranking de la V4 ha desaparecido, y que
el minigráfico y el ranking no aparecen por debajo de 1024 px. Comprueba en
navegador real el teclado en los gráficos.

## Fase 32

Compara las rutas con `plan.md` §2.4 y comprueba que cada una abierta
directamente muestra la pantalla principal con la ventana. Comprueba el
guardián en cada vía de salida del alta y la edición de un recurrente y del
alta con «Repetir» (CE-012), y que los textos coinciden con `DESIGN.md` §11.1 y
§11.3.

## Fase 33

Comprueba que T305 se midió en navegador real, que T307 la decidió la persona
responsable y está anotada en `DESIGN.md` §3.3 y DP-111, que la composición
completa se probó con imágenes reconstruidas y el proceso activo, que
`plan.md` §8 se apoya en evidencias reales contra la constitución 1.3.0, y que
el inventario retira los seis puntos de la V5 y el ranking estático.
