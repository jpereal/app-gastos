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
`specs/003-gastos-V3/` a `specs/004-gastos-V4/`); 2026-11-09 (cierre de la V3, T225: salen del inventario con fecha y tarea los seis puntos cerrados por la V3: URL de la API fijada en el frontend, poda de la imagen, estructura ARIA de la lista, prueba del esquema, EM-006 y EM-019; la observación humana de CE-001 no sale y se actualiza tras la prueba en emulación de T223); 2026-11-11 (minigráficos y cinco grupos con más gasto del módulo de indicadores, aplazados a la V5 durante la exploración de diseño de la V4, apartado 1); 2026-11-11 (alcance de la V4 en `specs/004-gastos-V4/decisiones-previas.md`: entran los iconos de biblioteca libre y BU-001; la instalación como aplicación y el servicio `db` duplicado se consideran y se aplazan, apartados 1 y 2); 2026-11-16 (búsqueda de marcas del logotipo y del nombre, para la V5, apartado 2); 2026-11-18 (el fichero pasa de `specs/004-gastos-V4/` a `specs/005-gastos-V5/`); 2026-11-18 (alcance de la V5 en `specs/005-gastos-V5/decisiones-previas.md`: entran informes gráficos, minigráficos, ranking de grupos, recurrentes, limpieza de `refresh_token` y búsqueda de marcas; el despliegue pasa a la V6); 2026-11-18 (revisor de reserva para cuando el principal se queda sin uso, antes de la V5, apartado 2); 2026-11-19 (cierre de la V4, T269: salen del inventario con fecha y tarea BU-001 y «Copiar los iconos de una biblioteca libre»; se añade como deuda técnica el ranking estático RN-025, que impide publicar hasta la V5; la nota de alcance de la V4 queda actualizada); 2026-11-27 (sale el revisor de reserva, resuelto en el flujo 0.14.0, apartado 2); 2026-12-02 (cierre de la V5, T311: salen del inventario con fecha y tarea los seis puntos de la V5 —H-1 a H-6— y el ranking estático RN-025; el fichero pasa de `specs/005-gastos-V5/` a `specs/006-gastos-V6/`); 2026-12-03 (dos restos vistos al cerrar los menores de la V5: flechas en los grupos de opciones de los formularios y `number` en `resumen.repository.ts`, apartado 2); 2026-12-04 (alcance de la V6 en `specs/006-gastos-V6/decisiones-previas.md`: el despliegue pasa a la V7; entran la exportación, EM-024, las dos bases de Neon, la conservación de datos, el servicio `db`, las flechas y `number`; se añaden CORS, el dominio y el proceso programado en producción, apartado 2)

> **Ubicación.** Hasta el 2026-11-05 este inventario estuvo en
> `specs/003-gastos-V3/`, y los documentos de la V1 y la V2 lo citan con esa
> ruta; del 2026-11-05 al 2026-11-18, en `specs/004-gastos-V4/`, y los de la V3
> lo citan con esa ruta; del 2026-11-18 al 2026-12-02, en
> `specs/005-gastos-V5/`, y los de la V4 y la V5 lo citan con esa ruta. Vive en
> la carpeta de la versión siguiente a la que se construye.

> **Alcance de la V6 (2026-12-04).** **El despliegue pasa a la V7**, que solo se
> ocupará de publicar (DP-117). De este inventario entran en la V6: la
> exportación (apartado 1), EM-024 (apartado 5) y, del apartado 2, el reset de
> Neon, ampliado a la base de producción, el principio de conservación de datos,
> el servicio `db` duplicado, las flechas en los grupos de opciones y `number` en
> `resumen.repository.ts`. Saldrán al cerrar la V6. Para la V7 quedan la
> estrategia de despliegue y las sondas, la instalación como aplicación, la
> observación de CE-001, CORS, el dominio y el proceso programado en producción.
> Angular 22 se hará después de publicar (DP-119). **Donde una nota anterior
> dice que la V6 se publica, vale esta.** Detalle en
> `specs/006-gastos-V6/decisiones-previas.md`.

> **Cierre de la V5 (2026-12-02, T311).** Salen del inventario, con fecha y
> tarea, los seis puntos cerrados por la V5 (H-1 a H-6) y el ranking estático:
> - **H-1 · Informes gráficos («Análisis de movimientos»):** cerrada el 2026-12-02 (T281, T282, T283, T286–T295, D-44, D-46, RF-189, RF-201 a RF-205, RN-026, RN-027; paleta definitiva aprobada en T307).
> - **H-2 · Minigráficos del módulo de indicadores:** cerrada el 2026-12-02 (T281, T296, RF-206). **Retirado el 2026-12-03** (AJ-19, DP-115): no vuelve al inventario.
> - **H-3 · Cinco grupos con más gasto del año (lógica) y ranking estático (RN-025):** cerrada el 2026-12-02 (T282, T297, RF-192, RN-025, RN-027). Sustituido el ranking estático de la V4 por la agregación real en SQL.
> - **H-4 · Gastos e ingresos recurrentes:** cerrada el 2026-12-02 (T270–T280, T285, T289, T298–T303, D-45, D-47, D-48, RF-207 a RF-218, RN-028 a RN-030).
> - **H-5 · Limpieza periódica de `refresh_token` (EM-022):** cerrada el 2026-12-02 (T284, T285, RF-200, D-45, D-48).
> - **H-6 · Búsqueda de marcas del logotipo y del nombre:** cerrada el 2026-11-26 (`specs/005-gastos-V5/busqueda-marcas.md`, DP-100: el nombre «Punto Claro» y el logotipo se mantienen).
>
> La **V5 no se despliega**: el primer despliegue pasa a la **V6** (DP-96), que
> mantiene abiertos en este inventario EM-024, el reset de Neon, la estrategia
> de despliegue y las sondas, el principio de conservación de datos, la
> revisión de Angular 22, la instalación como aplicación, el servicio `db`
> duplicado y la observación de CE-001 en un teléfono físico.

> **Cierre de la V4 (2026-11-19, T269).** Salen del inventario, con fecha y
> tarea, los dos puntos cerrados por la V4:
> - **BU-001 (desplegables y calendarios nativos):** cerrada el 2026-11-19 (T238, T239, T253, T254, T255, T257, T258, T260, T265, D-40, RF-199). Sustituidos por `Selector` y `CampoFecha` basados en `@spartan-ng/brain` y `@angular/cdk`.
> - **Copiar los iconos de una biblioteca libre:** cerrada el 2026-11-19 (T230, D-37). Adoptada la biblioteca Phosphor Icons (peso regular) copiada a constante en `iconos.ts`.
>
> Se añade como **deuda técnica nueva** en el apartado 2:
> - **Ranking estático «Grupos con más gasto» (RN-025, T248):** implementado con lista fija temporal. **Impide publicar la aplicación hasta que la V5 lo sustituya por el cálculo real en SQL.**
>
> Se consideraron y **se aplazan de nuevo** la instalación como aplicación
> (apartado 1) y el servicio `db` duplicado (apartado 2).

> **Alcance de la V5 (2026-11-18).** Entran seis puntos: informes gráficos,
> minigráficos del módulo de indicadores y cinco grupos con más gasto
> (apartado 1), gastos e ingresos recurrentes (apartado 1), limpieza periódica
> de `refresh_token` y búsqueda de marcas (apartado 2). **La V5 no se
> despliega: la primera versión publicada pasa a ser la V6**, que llevará EM-024,
> el reset de Neon, la estrategia de despliegue y las sondas, la instalación
> como aplicación, el principio de conservación de datos, la revisión de
> Angular 22 y la observación de CE-001 en un teléfono físico. Detalle en
> `specs/005-gastos-V5/decisiones-previas.md` (DP-95, DP-96).

> **Cierre de la V3 (2026-11-09, T225).** Salen del inventario, con fecha y
> tarea, los seis puntos cerrados por la V3:
> - **URL de la API fijada en el frontend:** cerrada el 2026-11-08 (T198, D-29, DP-55).
> - **Poda de utillaje en la imagen de la API:** cerrada el 2026-11-09 (T221, D-31, DP-57).
> - **Estructura ARIA de la lista agrupada por día:** cerrada el 2026-11-08 (T209, D-34, DP-59).
> - **Prueba intermitente de reconstrucción del esquema:** cerrada el 2026-11-07 (T193, D-32, DP-60).
> - **EM-006 (configuración inyectable):** cerrada el 2026-11-07 (T195–T197, D-33, DP-61).
> - **EM-019 (`vitest.config.ts` sin uso):** cerrada el 2026-11-07 (T194, DP-62).
>
> La **observación de CE-001 no sale**: su fila se actualiza a «hecha en
> emulación móvil el 2026-11-09 (T223), cumplida en 82 s; pendiente repetirla en
> un teléfono físico antes de la primera versión publicada».
> Se consideraron y **se aplazan de nuevo** la instalación como aplicación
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
| Instalación como aplicación en el dispositivo | V2 | No aporta a la lógica funcional. Considerada para la V3 y aplazada de nuevo el 2026-11-05. Considerada para la V4 y aplazada el 2026-11-11: no se puede comprobar en un teléfono sin desplegar (DP-73 y H-3 de la V4). **Prevista para la V7** | Basta un manifiesto web con iconos y las etiquetas `<meta>` de iOS, sin service worker ni dependencias nuevas. **El icono ya está hecho** (V4, 2026-11-11): manifiesto, iconos y etiquetas en `specs/004-gastos-V4/logotipo/web/`. La V4 instala el favicon, el `apple-touch-icon` y el color del tema, pero no el manifiesto. Queda por decidir si se ofrece un botón propio «Instalar». El service worker iría con el funcionamiento sin conexión | `spec.md` §9, `plan.md` §13 |
| Varias monedas por persona y conversión de divisa | V2+ | Requiere servicio externo de tipos de cambio y definir cómo se suman los acumulados | Cada gasto guarda `cod_moneda` como fotografía histórica: no hay que tocar el esquema (D-08, RN-008). Los catálogos usan ISO 4217, que es lo que hablan los servicios externos (D-16). Servicio de tipos de cambio sin elegir | `spec.md` §9, RN-007, RN-008, `research.md` D-08 y D-16 |
| Pulsación larga como atajo en la lista | V2/V3 | Comodidad; el menú de acciones ya lo cubre | — | `spec.md` §9, diagrama de flujo V1 |
| Funcionamiento sin conexión y sincronización | V3+ | Requiere resolución de conflictos y colas de sincronización | — | `spec.md` §9 |
| Presupuestos | Por definir | Fuera del núcleo funcional | — | `spec.md` §9 |
| Adjuntos | Por definir | Fuera del núcleo funcional | — | `spec.md` §9 |
| Exportación | Por definir | Fuera del núcleo funcional. **Entra en la V6** (2026-12-04) | A Excel, desde la lista y desde el tablón de detalle (DP-122, DP-123 de la V6) | `spec.md` §9 |
| Roles, cuentas compartidas y administración | — (no previsto) | No forma parte del producto | Se registra solo para que conste como excluido | `spec.md` §9, S-01 |

---

## 2. Deuda técnica

Procedente de `plan.md` §13 y de `research.md`.

> **Revisor de reserva: sale del inventario el 2026-11-27**, antes de la V5
> (flujo 0.14.0). Si la cuenta de Claude llega a su límite, `revisar.mjs` hace
> la misma revisión con opencode y el modelo `google/gemini-4-argon` (desde el
> 2026-12-06, `google/gemini-4-neon` con esfuerzo medio, porque el anterior dejó
> de estar disponible), pagado con
> la clave de API de Google. Su informe vale igual y queda anotado como de la
> reserva, con su coste (`flujo-desarrollo/README.md` §7). Si se agota
> Antigravity, el constructor sigue con opencode y `google/gemini-3.8-flash`
> (`flujo-desarrollo/versiones/V5/guia.md`).

| Deuda | Situación | Cuándo revisarla según la V1 | Fuente |
|---|---|---|---|
| Angular 21 fuera de soporte activo | Solo parches de seguridad desde junio de 2026, hasta junio de 2027. La migración a la 22 es `ng update`, sin cambio de arquitectura, y trae Signal Forms y Angular ARIA estables. `AGENTS.md` prohíbe hoy la actualización. La revisión prevista «antes de abrir la V2» se hizo el 2026-10-31: se mantiene la 21 durante la V2, que no se publica (DP-33) | **Después de publicar (V7) y antes de junio de 2027** (DP-119 de la V6, 2026-12-04) | `specs/002-gastos-V2/research.md` D-11 (Revisión V2), `specs/002-gastos-V2/decisiones-previas.md` DP-33, `specs/002-gastos-V2/plan.md` §13 |
| Sonda de salud | Se corrige en la V1 (EM-039, bloque 3): `/api/health` pasa a ser sonda de vida y `/api/health/ready` de disponibilidad, con `503` si la base falla. Queda pendiente configurarlas en el orquestador (vida para reinicios, disponibilidad para tráfico). Considerada para la V3 y aplazada de nuevo el 2026-11-05: sin despliegue no hay orquestador que las consulte. La disponibilidad solo hace `SELECT 1` y no detecta una base sin migrar (EM-024) | **En la V7**, junto con la estrategia de despliegue | `plan.md` §13, `soluciones-EM-bloque-3.md` |
| Reset de la rama de desarrollo de Neon | La V2 cambia el esquema y rehace el catálogo con migraciones escritas para una base sin movimientos (DP-48 de la V2). En local se limpia con un `prisma migrate reset`; la rama de desarrollo de Neon sigue con el esquema de la V1 y necesitará el mismo reset, con confirmación expresa, antes de aplicarle las migraciones de la V2. Borra también los usuarios de prueba | **En la V6**, ampliado a la base de producción (DP-125 de la V6) | `specs/002-gastos-V2/decisiones-previas.md` DP-48 |
| Principio de conservación de datos en las migraciones | La constitución exige migraciones versionadas (Principio VII), pero no que conserven los datos existentes. La V2 lo descarta a propósito: sus migraciones 13 y 16 fallan si hay movimientos y la base local se limpia con un reset (D-27), porque no hay usuarios reales. Revisada la constitución el 2026-10-31 (1.1.0), se decide no enmendarla todavía y plantear entonces un principio nuevo, del tipo «una migración nunca destruye ni reasigna datos de usuario sin una decisión expresa», que sería una versión MENOR | **En la V6** (DP-127 de la V6) | `specs/constitution.md` 1.1.0, `specs/002-gastos-V2/research.md` D-27 |
| Separar lo genérico de lo específico en el flujo de agentes | El flujo constructor-revisor (`flujo-desarrollo/README.md`) lleva escritas dentro del script `revisar.mjs` y de las skills de `.agents/skills/` y `.claude/skills/` las fases, los rangos de tareas, los puntos de control y las rutas de la V2. Para reutilizarlo en otra versión o en otro proyecto hay que cambiarlos en varios sitios a la vez. Decidido el 2026-11-01: la V2 se desarrolla entera con el flujo tal como está y, si funciona, se extrae lo específico a un fichero de configuración que lean el script y las skills, para que lo genérico se reutilice sin tocarlo. Se hace después de probarlo, cuando se sepa qué cambia de verdad entre usos. Junto con esto, decidir si el utillaje del flujo pasa a versionarse en git, que hoy está ignorado. **Hecho el 2026-11-03:** el utillaje se versiona (`2bb7d78`), salvo los informes del revisor, que se quedan en local (el registro de menores sí se versiona), y se separa en tres capas, genérica, del proyecto y de la versión, con `flujo-desarrollo/flujo.config.json` y `flujo-desarrollo/versiones/V2/` (README del flujo 0.8.0). Para la V3 basta con crear `versiones/V3/` y cambiar la versión activa | **Hecho** antes de empezar la V3 | `flujo-desarrollo/README.md` §1, §12 y §14 |
| Observación humana de CE-001 | CE-001 pide que una persona sin cuenta previa registre su primer movimiento en menos de 2 minutos desde la presentación, sin ayuda externa. Hecha en emulación móvil el 2026-11-09 (T223), cumplida en 82 s; pendiente repetirla en un teléfono físico antes de la primera versión publicada | **En la V7**: repetir la observación en un teléfono físico | `specs/003-gastos-V3/observacion-ce-001.md`, `specs/003-gastos-V3/tasks.md` T223 |
| Servicio `db` duplicado en la composición completa | `docker-compose.completo.yml` (V3, T201) no reutiliza el servicio `db` de `docker-compose.yml`: copia su definición, con el mismo `container_name` y el mismo volumen `postgres_data`. Los datos son los mismos, pero un cambio en la base de `docker-compose.yml` (imagen, variables, volumen) hay que repetirlo a mano en la otra. Además, como la copia no publica el puerto, las dos composiciones no pueden estar levantadas a la vez y hay que alternarlas (README). Considerada para la V4 y aplazada de nuevo el 2026-11-11: sin cambios en la base en la V4, se pospone. Solución propuesta: que la composición completa herede el servicio con `extends` (o `include`) en lugar de copiarlo | **En la V6**, con un fichero base sin puerto en lugar de heredar de `docker-compose.yml` (DP-128 de la V6) | `docker-compose.completo.yml`, `specs/003-gastos-V3/research.md` D-30, `specs/003-gastos-V3/tasks.md` T201 |
| Flechas en los grupos de opciones de los formularios | Los chips de «Análisis» usan `app-chip`, con un solo punto de tabulación y recorrido con las flechas (M-24 de la V5). Los grupos con `role="radio"` del recurrente (tipo y periodicidad) y de «Repetir» en el alta de un movimiento (periodicidad) son botones propios y no lo tienen: se puede llegar a todos con Tab, pero no responden a las flechas que anuncia el lector de pantalla. Solución propuesta: usar `app-chip` también ahí | **En la V6** (DP-129 de la V6) | `specs/005-gastos-V5/revisiones-v5/menores-V5.md` M-24; `formulario.component.ts`, `recurrente-formulario.component.html` |
| `number` en los importes de `resumen.repository.ts` | Los tipos de las filas y `formatearImporte` admiten todavía `number`, aunque la base devuelve `Decimal`. No se ha visto ningún importe mal. En `analisis.repository.ts` ya se retiró (M-09 de la V5, `14f8209`). Solución propuesta: hacer lo mismo aquí y compartir una sola función | **En la V6** (DP-130 de la V6) | Principio III; `apps/api/src/movimientos/resumen.repository.ts` |
| Estrategia de despliegue en Kubernetes | Las decisiones ya lo contemplan: sesión sin estado, configuración por entorno, nada en disco | **En la V7** | `plan.md` §11, `research.md` decisiones aplazadas |
| CORS en la API | Con el proxy, la web y la API comparten origen y el navegador no lo aplica. Se mantiene configurado hasta decidir si se retira | **En la V7** | `specs/003-gastos-V3/research.md`, decisiones aplazadas |
| Dominio de la aplicación | Sin elegir: `puntoclaro.com` está ocupado | **En la V7** | `specs/005-gastos-V5/busqueda-marcas.md` |
| Proceso programado en producción | Corre dentro de la API. Falta decidir si en producción lo lanza el orquestador, y comprobarlo con varias réplicas reales: hasta ahora solo se ha probado con dos ejecuciones simultáneas en local | **En la V7** | `specs/005-gastos-V5/research.md` D-45 y decisiones aplazadas |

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
- **Cerrados en la V3:** EM-006 (configuración inyectable, T195–T197) y EM-019 (`vitest.config.ts` sin uso, T194). Sigue **aplazado** por la responsable EM-024 (procedimiento de migración y siembra en despliegue, ver apartado 5).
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
EM-006 (configuración inyectable) y EM-019 (`vitest.config.ts` sin uso) salieron
del inventario al cerrarse en la V3 el 2026-11-07 (T195–T197 y T194). BU-001
(desplegables y calendarios nativos) salió del inventario al cerrarse en la V4 el
2026-11-19 (T238, T239, T253, T254, T255, T257, T258, T260, T265, D-40, RF-199).

| ID | Tipo | Sev. | Hallazgo | Por qué no bloquea | Cuándo abordarlo |
|---|---|---|---|---|---|
| EM-024 | Doc | Media | No hay procedimiento para migrar y sembrar un entorno desplegado | La aplicación solo se ejecuta en local, donde el README cubre migración y siembra | **En la V6** (DP-124 de la V6) |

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
