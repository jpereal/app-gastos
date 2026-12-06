# Fases de la V6 · Añadidos de la revisión

Lo lee la skill `revisar-fase` además de su lista común. Los rangos de tareas
de cada fase están en `version.fases` de `flujo-desarrollo/flujo.config.json`.

**En todas las fases de la V6:**

- No hay dependencias fuera de `write-excel-file` 4.1.4, con versión exacta.
- **No hay migraciones nuevas ni cambios en `schema.prisma`**: siguen siendo 23.
- El contrato y los tipos de `packages/shared` coinciden con el
  `contracts/openapi.yaml` **de la V6**, que es completo. El `data-model.md`
  vigente es el de la V5. Los documentos históricos no se tocan.
- `spec.md`, `research.md` y `plan.md` de la V6 son de cambios: antes de
  reportar algo como «sin requisito», búscalo también en los `spec.md` de la
  V5, la V4, la V3 y la V2.
- Busca `Number(`, `parseFloat` y aritmética sobre importes: fuera de
  `apps/web/src/app/shared/grafico/`, de `celdaImporte` y de `celdaPorcentaje`
  es un hallazgo.
- Busca `toISOString()` y `new Date(` aplicados a fechas de negocio, también en
  el módulo de exportación.
- Busca cadenas de conexión de Neon (`neon.tech`) en el rango. Cualquiera es un
  hallazgo bloqueante.

**En las fases 36 y 37**, además, pasa la auditoría de web-design-guidelines
sobre lo que ha tocado la fase, en la aplicación real, con las reglas vigentes
de
`https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md`
y descartando las de `DESIGN.md` §10.5. Comprueba a 360, 1024 y 1280 px y anota
cómo has hecho las capturas (con playwright-cli, como dice el apartado
«Navegador y capturas» del entorno del proyecto).

## Fase 34

Comprueba que hay 23 migraciones y ninguna nueva, y que `prisma migrate diff`
no propone nada. Comprueba la versión exacta de `write-excel-file`. En T313,
que `celdaImporte` es la única conversión, que las fechas no usan `Date`, que
los casos esperados están escritos a mano y que `leer-xlsx.ts` no usa ninguna
biblioteca. Comprueba que `formatearImporte` es una sola y no admite `number`.

## Fase 35

Comprueba que todo el SQL nuevo es parametrizado. En el desglose, `GROUPING
SETS` sobre los niveles de la vista, las categorías filtradas por la persona y
ningún cálculo en el servicio. Comprueba que la exportación de la lista
reutiliza los fragmentos de la lista, que hay una prueba con los mismos
movimientos en el mismo orden y que las pruebas de la lista no han cambiado.
Comprueba que CE-016 y CE-017 leen datos reales, sin `number`, y que
`aislamiento.spec.ts` cubre las cuatro rutas.

## Fase 36

Comprueba en `ventanas-analisis.ts` que no hay `toISOString()` ni UTC y que los
bordes de RN-031 están probados. Comprueba en la aplicación que los gráficos
solo cambian al aplicar, que cerrar descarta y que el periodo no se guarda fuera
de la dirección del tablón. Comprueba con teclado los chips de los formularios.

## Fase 37

Comprueba que `analisis/detalle` está dentro de la ruta de diseño y que, abierta
directamente o recargada, muestra la pantalla principal con el tablón y el
gráfico con el mismo tipo y periodo. Comprueba que el tablón no calcula nada ni
lleva colores de grupo, que la descarga pasa por `HttpClient` y que la ventana
de exportar no toca el filtro de fechas.

## Fase 38

Comprueba que la etapa final de la API no ha cambiado y que el migrador no usa
`migrate reset`. Si puedes, repite CE-018 con una base local nueva y anota cómo.
**No tienes acceso a Neon:** de T330 y T331 comprueba solo que la constancia
existe, cita la confirmación de la responsable para cada base y no contiene
cadenas de conexión, y que el `.env` no aparece en el rango.

## Fase 39

Comprueba que T333 se midió en navegador real con una descarga real de cada
fichero, que la composición completa se probó con imágenes reconstruidas, que
`plan.md` §8 se apoya en evidencias reales contra la constitución 1.4.0 con los
diez principios, y que el inventario pasó a la carpeta de la V7 con `git mv` en
un commit propio.
