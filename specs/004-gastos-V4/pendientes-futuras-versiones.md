# Pendientes para versiones futuras

**Origen:** revisión de `specs/001-gastos-V1/` al preparar la V2.
**Fecha:** 2026-10-27
**Actualizado:** 2026-10-31 (EM-006, EM-019, EM-024 y BU-001 salen de la V2 y
pasan aquí, apartado 5; se elimina `specs/002-gastos-V2/deuda-heredada-V1.md`);
2026-11-01 (separar lo genérico de lo específico en el flujo de agentes,
apartado 2); 2026-11-02 (observación humana de CE-001, apartado 2); 2026-11-03
(hecha la separación del flujo de agentes y versionado su utillaje, y estructura
ARIA de la lista agrupada por día, apartado 2); 2026-11-04 (prueba intermitente
de reconstrucción del esquema, apartado 2); 2026-11-05 (corregida la errata de
`plan.md` §5, apartado 4; alcance de la V3; el fichero pasa de
`specs/003-gastos-V3/` a `specs/004-gastos-V4/`)

> **Ubicación.** Hasta el 2026-11-05 este inventario estuvo en
> `specs/003-gastos-V3/`, y los documentos de la V1 y la V2 lo citan con esa
> ruta. Vive en la carpeta de la versión siguiente a la que se construye.

> **Alcance de la V3 (2026-11-05).** Entran en la V3, y salen de este inventario
> cuando se cierren, siete puntos: la URL de la API fijada en el frontend, la
> poda de utillaje en la imagen de la API, la observación humana de CE-001, la
> estructura ARIA de la lista agrupada por día y la prueba intermitente de
> reconstrucción del esquema (apartado 2), más EM-006 y EM-019 (apartado 5). Se
> consideraron y **se aplazan de nuevo** la instalación como aplicación
> (apartado 1) y las sondas de salud (apartado 2). Detalle en
> `specs/003-gastos-V3/decisiones-previas.md`.

Inventario de lo que la V1 dejó fuera de alcance, aplazado o pendiente de
revisar y que **no entra en el alcance acordado para la V2**. Se guarda aquí
para que nada se pierda (Principio IX), no para implementarlo: cada punto
tendrá que pasar por especificación cuando se aborde.

Alcance de la V2, que por tanto **no** figura en este documento:

- Paginación por desplazamiento en la lista de la pantalla principal.
- Ingresos con sus categorías.
- Categorías personalizadas por la persona usuaria.
- Duplicar un gasto o un ingreso.
- Rediseño de la pantalla principal para contemplar los ingresos.
- Identificador opaco en la URL del detalle (BU-004), resuelto en la V2 por
  DP-45 y RF-136.

> **Cambio de alcance (2026-10-27).** Los gastos e ingresos recurrentes salen de
> la V2 y entran las categorías personalizadas. Ver la fila de recurrentes en el
> apartado 1.

---

## 1. Funcionalidades aplazadas

Procedentes de `spec.md` §9 de la V1, salvo las que han pasado a la V2, más
las que salen del alcance de la V2.

| Funcionalidad | Versión prevista en V1 | Motivo del aplazamiento | Lo que ya está preparado o decidido | Fuente |
|---|---|---|---|---|
| Recuperación de contraseña por correo | V2 | Exige un proveedor de correo; la V1 no es pública | Proveedor de correo sin elegir. Supabase se descartó aunque la resolvía (D-01) | `spec.md` §9, `research.md` D-01 y decisiones aplazadas, diagrama de flujo V1 |
| Baja lógica de la cuenta con periodo de conservación | V2 | Simplificación de la V1 a baja definitiva | La columna `f_usuario.fecha_baja` existe y está inactiva (RN-011). Quedan tres decisiones de producto: plazo de conservación, proceso programado que borre al vencer, y qué ocurre si la persona vuelve a entrar o a registrarse con el mismo correo | `spec.md` RN-011, `research.md` D-15, `data-model.md` §5.1 |
| Modificación del correo electrónico | V2 | Requiere verificar la nueva dirección | Depende de tener proveedor de correo, igual que la recuperación de contraseña | `spec.md` §9, RN-006 |
| Instalación como aplicación en el dispositivo | V2 | No aporta a la lógica funcional. Considerada para la V3 y aplazada de nuevo el 2026-11-05 | Basta un manifiesto web con iconos y las etiquetas `<meta>` de iOS, sin service worker ni dependencias nuevas. Quedan por decidir el icono de la aplicación y si se ofrece un botón propio «Instalar». El service worker iría con el funcionamiento sin conexión | `spec.md` §9, `plan.md` §13 |
| Varias monedas por persona y conversión de divisa | V2+ | Requiere servicio externo de tipos de cambio y definir cómo se suman los acumulados | Cada gasto guarda `cod_moneda` como fotografía histórica: no hay que tocar el esquema (D-08, RN-008). Los catálogos usan ISO 4217, que es lo que hablan los servicios externos (D-16). Servicio de tipos de cambio sin elegir | `spec.md` §9, RN-007, RN-008, `research.md` D-08 y D-16 |
| Gastos e ingresos recurrentes | Previsto inicialmente en la V2; aplazado el 2026-10-27 | La V2 cambia la base de datos y el tratamiento de los importes con los ingresos; conviene abordarlo cuando ese modelo esté asentado. Exige además un proceso programado, que la V1 no tiene | Revisar **cuando la aplicación se vaya a publicar en internet**. Decisiones pendientes: cuándo se generan las ocurrencias, qué pasa al editar o borrar la plantilla, si se generan con carácter retroactivo y quién ejecuta el proceso programado en el despliegue | Decisión de alcance de la V2 |
| Pulsación larga como atajo en la lista | V2/V3 | Comodidad; el menú de acciones ya lo cubre | — | `spec.md` §9, diagrama de flujo V1 |
| Funcionamiento sin conexión y sincronización | V3+ | Requiere resolución de conflictos y colas de sincronización | — | `spec.md` §9 |
| Presupuestos | Por definir | Fuera del núcleo funcional | — | `spec.md` §9 |
| Adjuntos | Por definir | Fuera del núcleo funcional | — | `spec.md` §9 |
| Exportación | Por definir | Fuera del núcleo funcional | — | `spec.md` §9 |
| Informes gráficos | Por definir | Fuera del núcleo funcional | — | `spec.md` §9 |
| Roles, cuentas compartidas y administración | — (no previsto) | No forma parte del producto | Se registra solo para que conste como excluido | `spec.md` §9, S-01 |

---

## 2. Deuda técnica

Procedente de `plan.md` §13 y de `research.md`.

| Deuda | Situación | Cuándo revisarla según la V1 | Fuente |
|---|---|---|---|
| Angular 21 fuera de soporte activo | Solo parches de seguridad desde junio de 2026, hasta junio de 2027. La migración a la 22 es `ng update`, sin cambio de arquitectura, y trae Signal Forms y Angular ARIA estables. `AGENTS.md` prohíbe hoy la actualización. La revisión prevista «antes de abrir la V2» se hizo el 2026-10-31: se mantiene la 21 durante la V2, que no se publica (DP-33) | **Antes de publicar la aplicación o al acercarse junio de 2027**, lo que ocurra antes | `specs/002-gastos-V2/research.md` D-11 (Revisión V2), `specs/002-gastos-V2/decisiones-previas.md` DP-33, `specs/002-gastos-V2/plan.md` §13 |
| URL de la API fijada en el frontend | `API_BASE_URL` devuelve `'http://localhost:3000/api'`; la compilación estática servida por nginx no la recibe por entorno (H-12) | Antes de desplegar fuera del entorno local / V2 | `plan.md` §13 |
| Sonda de salud | Se corrige en la V1 (EM-039, bloque 3): `/api/health` pasa a ser sonda de vida y `/api/health/ready` de disponibilidad, con `503` si la base falla. Queda pendiente configurarlas en el orquestador (vida para reinicios, disponibilidad para tráfico). Considerada para la V3 y aplazada de nuevo el 2026-11-05: sin despliegue no hay orquestador que las consulte. La disponibilidad solo hace `SELECT 1` y no detecta una base sin migrar (EM-024) | Junto con la estrategia de despliegue en Kubernetes y EM-024 | `plan.md` §13, `soluciones-EM-bloque-3.md` |
| Poda de utillaje en la imagen de la API | El `Dockerfile` elimina a mano `prisma`, `typescript` y `@prisma/engines` tras `pnpm deploy --prod` (N-01) | Mantener la poda o migrar a empaquetado aislado en V2 | `plan.md` §13 |
| Reset de la rama de desarrollo de Neon | La V2 cambia el esquema y rehace el catálogo con migraciones escritas para una base sin movimientos (DP-48 de la V2). En local se limpia con un `prisma migrate reset`; la rama de desarrollo de Neon sigue con el esquema de la V1 y necesitará el mismo reset, con confirmación expresa, antes de aplicarle las migraciones de la V2. Borra también los usuarios de prueba | Antes de desplegar la V2 o posterior sobre Neon. Previsto para la V3, no entra porque la V3 no se despliega (DP-53 de la V3) | `specs/002-gastos-V2/decisiones-previas.md` DP-48 |
| Principio de conservación de datos en las migraciones | La constitución exige migraciones versionadas (Principio VII), pero no que conserven los datos existentes. La V2 lo descarta a propósito: sus migraciones 13 y 16 fallan si hay movimientos y la base local se limpia con un reset (D-27), porque no hay usuarios reales. Revisada la constitución el 2026-10-31 (1.1.0), se decide no enmendarla todavía y plantear entonces un principio nuevo, del tipo «una migración nunca destruye ni reasigna datos de usuario sin una decisión expresa», que sería una versión MENOR | **Antes de la primera versión publicada**, junto con el reset de Neon y EM-024 | `specs/constitution.md` 1.1.0, `specs/002-gastos-V2/research.md` D-27 |
| Separar lo genérico de lo específico en el flujo de agentes | El flujo constructor-revisor (`flujo-desarrollo/README.md`) lleva escritas dentro del script `revisar.mjs` y de las skills de `.agents/skills/` y `.claude/skills/` las fases, los rangos de tareas, los puntos de control y las rutas de la V2. Para reutilizarlo en otra versión o en otro proyecto hay que cambiarlos en varios sitios a la vez. Decidido el 2026-11-01: la V2 se desarrolla entera con el flujo tal como está y, si funciona, se extrae lo específico a un fichero de configuración que lean el script y las skills, para que lo genérico se reutilice sin tocarlo. Se hace después de probarlo, cuando se sepa qué cambia de verdad entre usos. Junto con esto, decidir si el utillaje del flujo pasa a versionarse en git, que hoy está ignorado. **Hecho el 2026-11-03:** el utillaje se versiona (`2bb7d78`), salvo los informes del revisor, que se quedan en local (el registro de menores sí se versiona), y se separa en tres capas, genérica, del proyecto y de la versión, con `flujo-desarrollo/flujo.config.json` y `flujo-desarrollo/versiones/V2/` (README del flujo 0.8.0). Para la V3 basta con crear `versiones/V3/` y cambiar la versión activa | **Hecho** antes de empezar la V3 | `flujo-desarrollo/README.md` §1, §12 y §14 |
| Copiar los iconos de una biblioteca libre en lugar de dibujarlos | Los iconos de la V1 tienen el estilo de las bibliotecas libres de iconos de contorno (licencias MIT o ISC). En la V2 hay que dibujar 7 iconos de gasto, 8 de ingreso y 12 genéricos (`DESIGN.md` §10). Copiar el SVG de una de esas bibliotecas a la constante del frontend ahorraría ese trabajo sin añadir ninguna dependencia; solo exige conservar el aviso de licencia en el repositorio y adaptar el trazo a 1,75 px | En una próxima versión, al revisar o ampliar la iconografía | Propuesta del 2026-10-31, durante la V2 |
| Observación humana de CE-001 | CE-001 pide que una persona sin cuenta previa registre su primer movimiento en menos de 2 minutos desde la presentación, sin ayuda externa. En la V2 solo se midió con un recorrido automatizado (1,0 s, T188), que no acredita la parte humana. Decidido el 2026-11-02 aceptarlo con reserva, porque la V2 no se publica (S-06) y no hay personas usuarias reales | **Antes de la primera versión publicada**: observar al menos a una persona que no conozca la aplicación y registrar tiempo y condiciones | `specs/002-gastos-V2/tasks.md` T188 |
| Estructura ARIA de la lista agrupada por día | La lista de movimientos conserva de la V1 un contenedor `role="feed"` cuyos hijos directos eran los `<article>` de cada movimiento. T151 mete entre ellos un `<section>` por día, con su cabecera, así que el feed ya no tiene los artículos como hijos directos, que es lo que pide ese patrón ARIA. Además, su `aria-busy` está fijo en `"false"` aunque la lista cargue bloques de forma continua. Un lector de pantalla puede navegar mal entre movimientos y no avisa de la carga (S-07, RF-069). Lo detectó el 2026-11-03 la revisión de la fase 10 hecha para probar el flujo de agentes, con la V2 ya cerrada; no entra en su registro de menores. La solución sin alcance nuevo es quitar el `role="feed"`, que ninguna tarea pide, y dejar las secciones con su `<h3>`; la otra es mantenerlo con una estructura que el patrón admita y ligar `aria-busy` a la carga | **En la V3**, al tocar la lista de movimientos o en su revisión de accesibilidad | `apps/web/src/app/features/movimientos/lista/lista.component.ts:236-247`, `specs/002-gastos-V2/tasks.md` T151 |
| Prueba intermitente de reconstrucción del esquema | El `beforeAll` de `apps/api/test/esquema.spec.ts` crea una base vacía, aplica las 21 migraciones con `npx prisma migrate deploy` y siembra con `npx ts-node`. Con la suite de la API entera corriendo en paralelo, a veces agota su límite de 90 s: el 2026-11-04 tardó 97,6 s, el comando acabó con código 1 y sus 31 pruebas de normas de la base se omitieron; en la segunda pasada, sin cambios, pasaron las 556. Es lo mismo que se vio en el bloque 1 de la sesión 12 de la V2, entonces atribuido a la carga de la máquina. Importa porque la autocomprobación tiene que dar siempre el mismo resultado, y más si el script la usa como corte antes de revisar (mejora 2 del README del flujo, §15). Lo detectó la revisión de control T154 lanzada para probar la medición del flujo, con la V2 ya cerrada. Solución propuesta: que esa preparación no compita con las demás suites de integración, por ejemplo ejecutándola sin concurrencia; si solo se sube el límite, medir antes cuánto tarda con la suite entera | **Al empezar la V3**, antes de aplicar la mejora 2 del flujo | `apps/api/test/esquema.spec.ts:30-60`, `specs/002-gastos-V2/tasks.md` T122, `flujo-desarrollo/README.md` §15 |
| Servicio `db` duplicado en la composición completa | `docker-compose.completo.yml` (V3, T201) no reutiliza el servicio `db` de `docker-compose.yml`: copia su definición, con el mismo `container_name` y el mismo volumen `postgres_data`. Los datos son los mismos, pero un cambio en la base de `docker-compose.yml` (imagen, variables, volumen) hay que repetirlo a mano en la otra. Además, como la copia no publica el puerto, las dos composiciones no pueden estar levantadas a la vez y hay que alternarlas (README). Solución propuesta: que la composición completa herede el servicio con `extends` (o `include`) en lugar de copiarlo. Lo detectó la persona responsable el 2026-11-08, al repasar la sesión 2 de la V3 | **En la V4**, o antes si cambia la definición de la base en `docker-compose.yml` | `docker-compose.completo.yml`, `specs/003-gastos-V3/research.md` D-30, `specs/003-gastos-V3/tasks.md` T201 |
| Estrategia de despliegue en Kubernetes | Las decisiones ya lo contemplan: sesión sin estado, configuración por entorno, nada en disco | Cuando haya necesidad real de desplegar | `plan.md` §11, `research.md` decisiones aplazadas |
| Limpieza periódica de `refresh_token` | Los tokens caducados, usados o revocados no se borran nunca y la tabla crece despacio, sin efecto en el rendimiento con el volumen de la V1. Decidido el 2026-10-27 tratarlo como deuda técnica, no como funcionalidad: `data-model.md` §5.4 pasa a describirla en futuro y queda anotada en el anexo A.5 de `plan.md`. Implementarla exige un proceso programado (`@nestjs/schedule` u otro mecanismo, dependencia nueva) que se coordine entre réplicas | Antes de abrir el sistema al público, o junto con el primer proceso programado del proyecto (por ejemplo, el de los recurrentes) | `errores_&_mejorasV1.md` EM-022, `soluciones-EM-bloque-5.md` |

> La migración y siembra en entornos desplegados (EM-024) figuraba en esta tabla.
> Su descripción completa está ahora en el apartado 5.

---

## 3. Decisiones de catálogo y de producto aplazadas

> «No binario» en el catálogo de sexo y la ruta `GET /sexos` (EM-017) figuraban
> en esta tabla. Quedaron sin objeto el 2026-10-31: la V2 elimina el sexo de la
> aplicación (DP-51 de `specs/002-gastos-V2/decisiones-previas.md`).

| Cuestión | Situación | Fuente |
|---|---|---|
| Vista de categorías materializada | Solo si el catálogo creciera mucho; no aplica con un catálogo fijo. Con las categorías personalizadas de la V2 el catálogo deja de ser fijo: la decisión se revisa al especificar la V2 | `research.md` D-07 |
| Proveedor de autenticación externo | Revisar si aparecen requisitos de autenticación federada o si el consumo se acerca a los límites de la capa gratuita de Neon | `research.md` D-01 |

---

## 4. Pendiente de la V1 que no es alcance de ninguna versión

No son funcionalidades nuevas sino correcciones de la V1. Viven en su propio
documento y se resuelven allí; se citan aquí solo porque algunas exigen una
decisión de especificación.

- **Hallazgos EM-001 a EM-046** en `specs/001-gastos-V1/bugs_v1/errores_&_mejorasV1.md`,
  con sus soluciones en `soluciones-EM-bloque-N.md` de la misma carpeta.
  Las correcciones se cerraron el 2026-10-29: **43 corregidos y 3 aplazados a
  la V2**; ninguno queda abierto.
- Las decisiones de especificación que requerían quedaron tomadas el 2026-10-27:
  - **EM-022**: la limpieza de `refresh_token` se registra como deuda técnica
    (ver §2).
  - **EM-033**: «hoy» es la fecha del dispositivo de la persona; la API solo
    rechaza fechas futuras en UTC+14 (`spec.md` 1.6.0).
  - **EM-017**: los DTO usan la constante compartida y una prueba vigila la
    tabla. La ruta `/sexos` se aplazó, y quedó sin objeto el 2026-10-31 al
    eliminarse el sexo de la aplicación en la V2 (DP-51).
- **Aplazados** por la responsable: EM-006 (configuración inyectable), EM-019
  (`vitest.config.ts` sin uso) y EM-024 (procedimiento de migración y siembra en
  despliegue). Se descartaron para la V1 el 2026-10-27, se aplazaron a la V2 el
  2026-10-29 y salieron de la V2 el 2026-10-31. Su descripción y lo que hará
  falta para cerrarlos están en el apartado 5.
- **Errata en `plan.md` §5:** la nota sobre la paginación remitía al «apartado
  12», pero la deuda está en el §13. **Hecho el 2026-11-05:** corregida la
  referencia en `specs/001-gastos-V1/plan.md`.

---

## 5. Deuda heredada de la V1

Hallazgos de la revisión de la V1 que no se corrigieron. Se descartaron para la
V1, se aplazaron a la V2 el 2026-10-29 y **salieron de la V2 el 2026-10-31** por
decisión de la responsable del proyecto. Ninguno bloquea la evolución de la
herramienta.

Procedían de `specs/002-gastos-V2/deuda-heredada-V1.md`, eliminado el
2026-10-31: este apartado es ahora su referencia única. El quinto punto de aquel
documento, **BU-004** (identificador numérico en la URL del detalle), sí entra
en la V2: lo resuelven DP-45 y RF-136, con el cursor de paginación de DP-25.

| ID | Tipo | Sev. | Hallazgo | Por qué no bloquea | Cuándo abordarlo |
|---|---|---|---|---|---|
| EM-006 | Diseño | Baja | La configuración validada no se reutiliza | No produce ningún fallo: la validación ocurre antes de crear los servicios | Cuando la configuración por entorno se complique, o al tocar la sesión por otro motivo |
| EM-019 | Hueco | Baja | `apps/web/vitest.config.ts` sin uso | No tiene efecto: solo confunde a quien lo lea | En la primera tarea que toque las pruebas de la web |
| EM-024 | Doc | Media | No hay procedimiento para migrar y sembrar un entorno desplegado | La aplicación solo se ejecuta en local, donde el README cubre migración y siembra | **Antes del primer despliegue fuera del entorno local** |
| BU-001 | Estilo | Media | Los desplegables y calendarios son nativos y no siguen `DESIGN.md` | Es cosmético: los controles funcionan | Cuanto antes: cada pantalla nueva con selectores o fechas encarece el cambio |

### EM-006 · La configuración validada no se reutiliza

- **Dónde:** `apps/api/src/config/env.ts` (`validarEntorno`), `apps/api/src/main.ts`
  y cuatro ficheros que siguen leyendo `process.env` por su cuenta:
  `auth/cookies.ts` (duraciones de los tokens), `auth/token.service.ts`
  (`JWT_SECRET` y `JWT_ACCESS_TTL`, con una comprobación repetida del secreto),
  `auth/refresh.service.ts` (`JWT_REFRESH_TTL`) y `catalogos/cache.ts`
  (`CATALOGOS_MAX_AGE` y `NODE_ENV`).
- **Rastro en la V1:** `plan.md`, anexo A.6; Anexo A de `tasks.md`.
- **Por qué se aplaza:** no hay requisito que lo pida (sería refactorizar), no
  falla porque la API valida el entorno antes de crear ningún servicio, y toca
  la parte más delicada del sistema, la sesión y las cookies.
- **Riesgo:** al añadir o cambiar una variable hay que acordarse de tocar varios
  ficheros; un olvido podría hacer que un servicio interprete el valor de otra
  forma, como ya ocurrió con EM-030.
- **Qué hará falta:** una tarea propia de deuda técnica; registrar la
  configuración validada como proveedor inyectable de Nest; que los cuatro
  ficheros la reciban; y quitar las comprobaciones duplicadas.
- **Criterio ✓ propuesto:** ningún fichero de `apps/api/src` fuera de `config/` y
  `main.ts` lee `process.env`, y las pruebas de sesión y de `env.spec.ts` siguen
  pasando sin bajar en número.

### EM-019 · `apps/web/vitest.config.ts` sin uso

- **Dónde:** `apps/web/vitest.config.ts`, creado en `508c4b5` (T012), y el
  objetivo `test` de `apps/web/angular.json`.
- **Situación:** `ng test` usa el builder `@angular/build:unit-test`, que solo
  carga un `vitest.config.ts` externo si se indica con `runnerConfig`.
  `angular.json` no lo hace, así que el fichero no tiene efecto (confirmado en la
  revisión de la V1).
- **Por qué se aplaza:** las pruebas de la web funcionan (228 en 27 ficheros al
  cierre de la V1); el único coste es la confusión.
- **Riesgo:** alguien cambia ese fichero, no ve ningún efecto y pierde tiempo.
- **Qué hará falta:** borrarlo (opción por defecto) o enlazarlo con
  `runnerConfig` si hace falta una configuración que el builder no ofrezca. Si se
  enlaza, revisar que no cambie el entorno de las pruebas.
- **Criterio ✓ propuesto:** ningún fichero de configuración de pruebas de la web
  queda sin efecto, y `pnpm --filter web test` ejecuta el mismo número de
  pruebas antes y después.

### EM-024 · No hay procedimiento para migrar y sembrar un entorno desplegado

- **Dónde:** `apps/api/Dockerfile`, `README.md` (`prisma migrate deploy` sin más
  detalle) y `plan.md` §11, que no lo trata. Relacionado con EM-015 y con la
  estrategia de despliegue en Kubernetes (apartado 2).
- **Situación:** tras `pnpm deploy --prod`, el `Dockerfile` borra a propósito la
  CLI de Prisma y `@prisma/engines` (T107, N-01), y la imagen no incluye
  `ts-node`; su `CMD` es solo `node dist/main`. Desde el contenedor no se puede
  migrar ni sembrar, y no está escrito quién lo hace, desde dónde ni con qué
  cadena de conexión.
- **Consecuencia si se despliega sin resolverlo:** la API arranca, pero falla en
  la primera consulta a una tabla que no existe, y `/api/health/ready` no lo
  detecta porque solo ejecuta `SELECT 1`.
- **Por qué se aplaza:** la aplicación no se despliega fuera del entorno local.
- **Qué hará falta:**
  1. Decidir desde dónde se migra y se siembra: una máquina de desarrollo con la
     cadena directa del entorno, un paso de CI, o una imagen o etapa de
     migración separada con la CLI de Prisma y la siembra compilada.
  2. Documentar el procedimiento: `prisma migrate deploy` con
     `DATABASE_URL_UNPOOLED` (nunca la cadena `-pooler` ni `migrate reset`),
     `prisma db seed` (idempotente) y arrancar la imagen.
  3. Si se elige la imagen de migración, añadirla a la estrategia de despliegue
     (en Kubernetes, un `Job` o un `initContainer`).
- **Criterio ✓ propuesto:** siguiendo solo lo escrito, una base vacía de un
  entorno desplegado queda migrada y sembrada con los catálogos vigentes
  (categorías de gasto e ingreso, iconos, países y monedas), y la API
  responde sin errores a las rutas de catálogo.

### BU-001 · Desplegables y calendarios nativos sin el estilo de `DESIGN.md`

- **Origen:** usuarios de prueba (`bug_mejoras_detectadas_por_usuarios.md`).
- **Dónde:** los `<select>` de `categoria-selector.component.ts`,
  `filtros.component.html`, `registro.component.ts` y `perfil.component.html`, y
  los `<input type="date">` de `formulario.component.ts` y
  `filtros.component.html`.
- **Situación:** el campo cerrado respeta `DESIGN.md` §8, pero el panel que abre
  el navegador no: la lista sale gris con la opción activa en azul y el
  calendario tiene cabecera azul y enlaces «Borrar» / «Hoy» del sistema. El
  navegador dibuja esos paneles fuera de la página y CSS no los alcanza.
- **Qué se intentó:** un desplegable y un calendario propios
  (`shared/selector`, `shared/campo-fecha`). Funcionaban y el aspecto gustó, pero
  tocaban unos 20 ficheros y añadían dos componentes que mantener; se eliminaron
  antes de publicarse.
- **Por qué se aplaza:** es cosmético; los controles funcionan, son accesibles y
  en móvil el panel nativo es cómodo.
- **Riesgo:** la V2 añade pantallas con selectores y fechas (ingresos, «Mis
  categorías», el alta de una rama de categorías), que repetirán el aspecto
  nativo. Cuantas más haya, más caro será cambiarlo.
- **Opciones evaluadas** (comprobación de solo lectura, 2026-10-29):

  | Opción | Resultado |
  |---|---|
  | Spartan UI completa (`@spartan-ng/helm`) | Exige Tailwind v4; el proyecto usa 3.4. Migrar afecta a todo el frontend |
  | Solo `@spartan-ng/brain` (sin estilos) | Admite Angular `>=21 <23` y no exige Tailwind v4. Sin comprobar con código que el calendario esté en esa capa y que no obligue a `Date` nativo ni al inglés |
  | Angular CDK + `flatpickr` | Sin dependencia de Tailwind v4; madura y estable; más trabajo de estilos y dos piezas separadas |
  | PrimeNG | Completa, pero pesada y con estilo propio |
  | Angular Material | Descartada por D-13 |

- **Dudas abiertas sobre Spartan:** el calendario usa `Date` nativos y el
  proyecto cadenas `'YYYY-MM-DD'` (haría falta una capa de conversión); idioma
  español y semana empezando en lunes; valores `null` y numéricos en el selector;
  y su CLI arrastra Nx como dependencia de desarrollo.
- **Qué hará falta:**
  1. Decidir, con alcance acordado de antemano, entre las opciones anteriores.
     Recomendado: un *spike* de `@spartan-ng/brain` en una rama aparte y, si
     falla, CDK + `flatpickr`.
  2. Si se añade una dependencia, proponerla y esperar confirmación
     (`AGENTS.md`), y anotar la decisión en `research.md`.
  3. Si se sustituyen controles, ampliar `DESIGN.md` §8 antes de implementar y
     registrarlo en `spec.md` y `tasks.md` (Principio VIII).
  4. Tratar los dos controles como componentes de `shared/`, con
     `ControlValueAccessor` y fechas ISO.
- **Criterio ✓ propuesto:** todos los desplegables y calendarios siguen
  `DESIGN.md` §8 en móvil y escritorio; las fechas siguen viajando como
  `'YYYY-MM-DD'`; se pueden usar con teclado y lector de pantalla; y las pruebas
  de formularios y filtros siguen pasando.
