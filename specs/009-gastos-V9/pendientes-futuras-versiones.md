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
`specs/003-gastos-V3/` a `specs/004-gastos-V4/`); 2026-11-09 (cierre de la V3, T225: salen del inventario con fecha y tarea los seis puntos cerrados por la V3: URL de la API fijada en el frontend, poda de la imagen, estructura ARIA de la lista, prueba del esquema, EM-006 y EM-019; la observación humana de CE-001 no sale y se actualiza tras la prueba en emulación de T223); 2026-11-11 (minigráficos y cinco grupos con más gasto del módulo de indicadores, aplazados a la V5 durante la exploración de diseño de la V4, apartado 1); 2026-11-11 (alcance de la V4 en `specs/004-gastos-V4/decisiones-previas.md`: entran los iconos de biblioteca libre y BU-001; la instalación como aplicación y el servicio `db` duplicado se consideran y se aplazan, apartados 1 y 2); 2026-11-16 (búsqueda de marcas del logotipo y del nombre, para la V5, apartado 2); 2026-11-18 (el fichero pasa de `specs/004-gastos-V4/` a `specs/005-gastos-V5/`); 2026-11-18 (alcance de la V5 en `specs/005-gastos-V5/decisiones-previas.md`: entran informes gráficos, minigráficos, ranking de grupos, recurrentes, limpieza de `refresh_token` y búsqueda de marcas; el despliegue pasa a la V6); 2026-11-18 (revisor de reserva para cuando el principal se queda sin uso, antes de la V5, apartado 2); 2026-11-19 (cierre de la V4, T269: salen del inventario con fecha y tarea BU-001 y «Copiar los iconos de una biblioteca libre»; se añade como deuda técnica el ranking estático RN-025, que impide publicar hasta la V5; la nota de alcance de la V4 queda actualizada); 2026-11-27 (sale el revisor de reserva, resuelto en el flujo 0.14.0, apartado 2); 2026-12-02 (cierre de la V5, T311: salen del inventario con fecha y tarea los seis puntos de la V5 —H-1 a H-6— y el ranking estático RN-025; el fichero pasa de `specs/005-gastos-V5/` a `specs/006-gastos-V6/`); 2026-12-03 (dos restos vistos al cerrar los menores de la V5: flechas en los grupos de opciones de los formularios y `number` en `resumen.repository.ts`, apartado 2); 2026-12-04 (alcance de la V6 en `specs/006-gastos-V6/decisiones-previas.md`: el despliegue pasa a la V7; entran la exportación, EM-024, las dos bases de Neon, la conservación de datos, el servicio `db`, las flechas y `number`; se añaden CORS, el dominio y el proceso programado en producción, apartado 2); 2026-12-07 (cierre de la V6, T337: salen del inventario con fecha y tarea los siete puntos cerrados por la V6 —exportación, EM-024, reset de Neon, conservación de datos, servicio `db`, flechas y `number` en el resumen—; el fichero pasa de `specs/006-gastos-V6/` a `specs/007-gastos-V7/`); 2026-12-08 (varias webs en el mismo VPS, apartado 2); 2026-12-15 (cierre de la V7, T364: salen del inventario con fecha y tarea los siete puntos cerrados por la V7 —estrategia de despliegue y sondas, instalación como aplicación, CE-001 en un teléfono físico, CORS, dominio y proceso programado en producción—; se añaden las decisiones aplazadas de `specs/007-gastos-V7/research.md`; el fichero pasa de `specs/007-gastos-V7/` a `specs/008-gastos-V8/`); 2026-12-15 (acceso por IPv6 pendiente de T354 e incidencias vistas en producción, en `bugs-produccion.md`, apartado 2); 2026-12-19 (cierre de la fase 46, 7.1.0, T378: salen del inventario con fecha y tarea el botón de instalación dentro de la aplicación con sesión iniciada y las siete incidencias de producción); 2026-12-21 (alcance de la V8 en `specs/008-gastos-V8/decisiones-previas.md`); 2026-12-28 (cierre de la V8, T423: sale del inventario con fecha y tarea la recuperación de contraseña por correo; el acceso por IPv6 vuelve al inventario tras T422; se añaden las decisiones aplazadas de `specs/008-gastos-V8/research.md`; el fichero pasa de `specs/008-gastos-V8/` a `specs/009-gastos-V9/`); 2026-12-29 (ampliación 8.1, T438: se añaden los clips de la vista de escritorio en «Descubre Punto Claro» y el mantenimiento de los clips cuando cambien sus pantallas, S-12)

> **Ubicación.** Hasta el 2026-11-05 este inventario estuvo en
> `specs/003-gastos-V3/`, y los documentos de la V1 y la V2 lo citan con esa
> ruta; del 2026-11-05 al 2026-11-18, en `specs/004-gastos-V4/`, y los de la V3
> lo citan con esa ruta; del 2026-11-18 al 2026-12-02, en
> `specs/005-gastos-V5/`, y los de la V4 y la V5 lo citan con esa ruta; del
> 2026-12-02 al 2026-12-07, en `specs/006-gastos-V6/`, y los de la V6 lo citan
> con esa ruta; del 2026-12-07 al 2026-12-15, en `specs/007-gastos-V7/`, y los
> de la V7 lo citan con esa ruta; del 2026-12-15 al 2026-12-28, en
> `specs/008-gastos-V8/`, y los de la V8 lo citan con esa ruta. Vive en la
> carpeta de la versión siguiente a la que se construye.

> **Ampliación 8.1 (2026-12-29, T438).** Se añaden al inventario, con fecha y
> tarea, los dos pendientes derivados de «Descubre Punto Claro» (`spec.md` 8.1.0):
> - **Clips de la vista de escritorio en «Descubre Punto Claro»** (apartado 1;
>   añadido el 2026-12-29, T438, DP-176): la 8.1 enseña solo la vista móvil.
> - **Regrabación de los clips cuando cambien sus pantallas** (apartado 2;
>   añadido el 2026-12-29, T438, S-12, RF-266): los clips de
>   `apps/web/public/videos/` se graban de nuevo con `scripts/demo-video/` en la
>   versión que cambie las pantallas que muestran.

> **Cierre de la V8 (2026-12-28, T423).** Sale del inventario, con fecha y tarea,
> el punto funcional cerrado por la V8 (junto con la verificación de correo, las
> cuentas de demostración y el foco en una sola línea):
> - **Recuperación de contraseña por correo:** cerrada el 2026-12-28 (T382–T421, D-73 a D-81, RF-252 a RF-257, HU-11, CE-026, CE-027; proveedor Brevo por API REST).
>
> El **acceso por IPv6 (registros `AAAA`)** no pudo completarse en T422 (2026-12-28) por falta de una red con IPv6 disponible para comprobarlo y **vuelve al inventario** (apartado 2).
>
> Se añaden desde `specs/008-gastos-V8/research.md` («Decisiones aplazadas»):
> cola de envíos con reintentos, avisos de Brevo sobre rebotes y quejas (webhooks),
> DMARC con `p=quarantine` o `p=reject`, quitar el seguimiento de clics de Brevo
> y el límite por origen de red en memoria (`plan.md` §7, D-79). Angular 22 y
> `ngx-echarts` 22 siguen pendientes para **antes de junio de 2027** (DP-119).

> **Alcance de la V8 (2026-12-21).** La V8 prepara la aplicación para abrirla
> a personas usuarias. Del inventario entran la recuperación de contraseña por
> correo (apartado 1), con Brevo como proveedor, y el acceso por IPv6
> (apartado 2). Hay tres puntos nuevos: la verificación del correo antes de
> entrar, cuatro usuarios de demostración y el foco de los campos en una sola
> línea. Saldrán al cerrar la V8. **La modificación del correo sigue
> aplazada**, sin versión (DP-160). Se consideraron y **se aplazan** la baja
> lógica, las copias periódicas automáticas, los avisos de indisponibilidad, la
> pulsación larga, los presupuestos, los adjuntos, las varias monedas y el
> funcionamiento sin conexión. Angular 22 y `ngx-echarts` 22 tienen que estar
> antes de junio de 2027 (DP-119). Detalle en
> `specs/008-gastos-V8/decisiones-previas.md` (DP-153 a DP-173, aprobadas
> el 2026-12-21).

> **Cierre de la 7.1.0 (2026-12-19, T378).** Salen del inventario, con fecha y
> tarea, los dos puntos cerrados en la fase 46 (pendientes de publicación y
> comprobación en teléfonos físicos en la fase 47, T379–T381):
> - **Botón de instalación dentro de la aplicación, con la sesión iniciada:** cerrada el 2026-12-19 (T374, D-72, RF-246, HU-10 escenario 5).
> - **Incidencias vistas en producción (`bugs-produccion.md`):** cerradas el 2026-12-19 (T367–T375, DP-143 a DP-150, RF-234 a RF-236, RF-242 a RF-246).

> **Cierre de la V7 (2026-12-15, T364).** Salen del inventario, con fecha y
> tarea, los siete puntos cerrados por la V7:
> - **Instalación como aplicación en el dispositivo (portada y manifiesto):** cerrada el 2026-12-14 (T339–T341, T344, T345, T359, T360, D-66, RF-233 a RF-236, HU-10, CE-023; el botón con sesión iniciada queda como pendiente en el apartado 1).
> - **Sonda de salud y recuperación automática:** cerrada el 2026-12-10 (T348, T349, T353, T354, D-58, D-67, RF-239).
> - **Observación humana de CE-001 en teléfono físico:** cerrada el 2026-12-11 (T357, DP-141, CE-001: `1:37` en teléfono físico con persona sin conocimiento previo).
> - **Estrategia de despliegue:** cerrada el 2026-12-10 (T347, T349, T350–T355, DP-134, D-56, D-57, D-59, RF-238, RF-240, CE-020; Docker Compose con Caddy en VPS de Contabo, descartando Kubernetes).
> - **CORS en la API:** cerrada el 2026-12-10 (T352, T353, D-60: mantenido con `CORS_ORIGIN=https://puntoclaro.es`).
> - **Dominio de la aplicación:** cerrada el 2026-12-09 (T352, T353, DP-132: `puntoclaro.es`).
> - **Proceso programado en producción:** cerrada el 2026-12-15 (T353, T358, D-67, RF-241, CE-022: `@nestjs/schedule` en una sola réplica, verificado al día siguiente en producción).
>
> Se añaden desde `specs/007-gastos-V7/research.md` («Decisiones aplazadas»):
> publicación automática por CI, copias periódicas automáticas de producción,
> avisos cuando la aplicación deja de estar disponible y `navigator.install()`.
> Angular 22 y `ngx-echarts` 22 siguen pendientes para después de la V7, antes
> de junio de 2027 (DP-119).

> **Alcance de la V7 (2026-12-08).** La V7 publica la aplicación en
> `puntoclaro.es`, con Docker Compose en un VPS de Contabo. Entran todos los
> puntos previstos para ella: la estrategia de despliegue (sin Kubernetes) y
> las sondas, la instalación como aplicación (manifiesto y botón en la
> Portada), la observación de CE-001 en un teléfono físico, CORS, el dominio y
> el proceso programado en producción. Se añade un punto nuevo: un pie de página con la autoría en las pantallas públicas (DP-142). Saldrán al cerrar la V7. **Se añade al
> apartado 1, sin versión, el botón de instalación dentro de la aplicación con
> la sesión iniciada.** Angular 22 sigue para después de publicar (DP-119).
> Detalle en `specs/007-gastos-V7/decisiones-previas.md`.

> **Cierre de la V6 (2026-12-07, T337).** Salen del inventario, con fecha y
> tarea, los siete puntos cerrados por la V6:
> - **Exportación a Excel (lista y tablón):** cerrada el 2026-12-07 (T312, T313, T315, T317, T318, T326, T327, T333, D-49, D-50, RF-226 a RF-230, RF-232, CE-017).
> - **EM-024 · Procedimiento para migrar y sembrar un entorno desplegado:** cerrada el 2026-12-07 (T329, D-53, CE-018; etapa `migrador` en `apps/api/Dockerfile` y procedimiento en `README.md`).
> - **Reset y preparación de las bases de Neon (desarrollo y producción):** cerrada el 2026-12-07 (T330, T331, D-54, CE-019).
> - **Principio de conservación de datos en las migraciones:** cerrada el 2026-12-07 (`specs/constitution.md` 1.4.0, Principio X, DP-127).
> - **Servicio `db` duplicado en la composición completa:** cerrada el 2026-12-07 (T328, T335, D-55, DP-128; heredado desde `docker-compose.db.yml` con `extends`).
> - **Flechas en los grupos de opciones de los formularios:** cerrada el 2026-12-07 (T323, T333, DP-129, RF-231; migrados a `app-chip`).
> - **`number` en los importes de `resumen.repository.ts`:** cerrada el 2026-12-07 (T314, DP-130; `formatearImporte` única en `apps/api/src/common/importes.ts`).
>
> La **V6 no se despliega**: el primer despliegue pasa a la **V7** (DP-117), que
> mantiene abiertos en este inventario la estrategia de despliegue y las sondas,
> la instalación como aplicación, la observación de CE-001 en un teléfono físico,
> CORS, el dominio y el proceso programado en producción. Angular 22 sigue
> previsto para después de publicar (DP-119).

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
| Baja lógica de la cuenta con periodo de conservación | V2 | Simplificación de la V1 a baja definitiva | La columna `f_usuario.fecha_baja` existe y está inactiva (RN-011). Quedan tres decisiones de producto: plazo de conservación, proceso programado que borre al vencer, y qué ocurre si la persona vuelve a entrar o a registrarse con el mismo correo | `spec.md` RN-011, `research.md` D-15, `data-model.md` §5.1 |
| Modificación del correo electrónico | V2 | Se valorará si hace falta (DP-160) | Ya existe proveedor de correo (Brevo) y flujo de enlaces en la V8 | `spec.md` §9, RN-006; `specs/008-gastos-V8/spec.md` §8 (DP-160) |
| Varias monedas por persona y conversión de divisa | V2+ | Requiere servicio externo de tipos de cambio y definir cómo se suman los acumulados | Cada gasto guarda `cod_moneda` como fotografía histórica: no hay que tocar el esquema (D-08, RN-008). Los catálogos usan ISO 4217, que es lo que hablan los servicios externos (D-16). Servicio de tipos de cambio sin elegir | `spec.md` §9, RN-007, RN-008, `research.md` D-08 y D-16 |
| `navigator.install()` | Cuando esté disponible en más navegadores | Experimental y en un solo motor | En la V7 se usa `beforeinstallprompt` con respaldo de pasos | `specs/007-gastos-V7/research.md` D-66 |
| Avisos cuando la aplicación deja de estar disponible | Por definir | No se ha pedido | — | `specs/007-gastos-V7/spec.md` §8, `research.md` |
| Quitar el seguimiento de clics de Brevo | Por definir | Exige un plan de pago; se acepta mientras tanto | La anonimización del seguimiento está activa y la redirección conserva el fragmento (T412, T415) | `specs/008-gastos-V8/spec.md` §8, `research.md` D-76 |
| Clips de la vista de escritorio en «Descubre Punto Claro» | Por definir | Se enseña la vista móvil, la de uso principal (DP-176); añadido el 2026-12-29 (T438) | La vista `/descubre` y `scripts/demo-video/` ya soportan la estructura de pestañas con clips MP4 sin sonido (D-84, D-85) | `specs/008-gastos-V8/spec.md` §8, DP-176, T438 |
| Pulsación larga como atajo en la lista | V2/V3 | Comodidad; el menú de acciones ya lo cubre | — | `spec.md` §9, diagrama de flujo V1 |
| Funcionamiento sin conexión y sincronización | V3+ | Requiere resolución de conflictos y colas de sincronización | — | `spec.md` §9 |
| Presupuestos | Por definir | Fuera del núcleo funcional | — | `spec.md` §9 |
| Adjuntos | Por definir | Fuera del núcleo funcional | — | `spec.md` §9 |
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
| Angular 21 fuera de soporte activo | Solo parches de seguridad desde junio de 2026, hasta junio de 2027. La migración a la 22 (y `ngx-echarts` 22) es `ng update`, sin cambio de arquitectura, y trae Signal Forms y Angular ARIA estables. `AGENTS.md` prohíbe hoy la actualización. La revisión prevista «antes de abrir la V2» se hizo el 2026-10-31: se mantiene la 21 durante la V2, que no se publica (DP-33) | **Después de publicar (V7) y antes de junio de 2027** (DP-119 de la V6, 2026-12-04; `specs/007-gastos-V7/research.md`) | `specs/002-gastos-V2/research.md` D-11 (Revisión V2), `specs/002-gastos-V2/decisiones-previas.md` DP-33, `specs/002-gastos-V2/plan.md` §13 |
| Separar lo genérico de lo específico en el flujo de agentes | El flujo constructor-revisor (`flujo-desarrollo/README.md`) lleva escritas dentro del script `revisar.mjs` y de las skills de `.agents/skills/` y `.claude/skills/` las fases, los rangos de tareas, los puntos de control y las rutas de la V2. Para reutilizarlo en otra versión o en otro proyecto hay que cambiarlos en varios sitios a la vez. Decidido el 2026-11-01: la V2 se desarrolla entera con el flujo tal como está y, si funciona, se extrae lo específico a un fichero de configuración que lean el script y las skills, para que lo genérico se reutilice sin tocarlo. Se hace después de probarlo, cuando se sepa qué cambia de verdad entre usos. Junto con esto, decidir si el utillaje del flujo pasa a versionarse en git, que hoy está ignorado. **Hecho el 2026-11-03:** el utillaje se versiona (`2bb7d78`), salvo los informes del revisor, que se quedan en local (el registro de menores sí se versiona), y se separa en tres capas, genérica, del proyecto y de la versión, con `flujo-desarrollo/flujo.config.json` y `flujo-desarrollo/versiones/V2/` (README del flujo 0.8.0). Para la V3 basta con crear `versiones/V3/` y cambiar la versión activa | **Hecho** antes de empezar la V3 | `flujo-desarrollo/README.md` §1, §12 y §14 |
| Varias webs en el mismo VPS | Es posible: Caddy reparte el tráfico por dominio, cada aplicación con su certificado, y el VPS va sobrado de recursos. Habría que sacar Caddy de la composición de Punto Claro a una composición propia y compartida, a la que se conecten todas las aplicaciones. A tener en cuenta: las webs compartirían destino (si el servidor cae o se compromete, caen todas) y recursos, y habría más mantenimiento. De momento, un solo proyecto por servidor. Añadido el 2026-12-08 a petición de la responsable | Por definir | `specs/007-gastos-V7/decisiones-previas.md` DP-134, `research.md` D-56 y D-57 |
| Publicar automáticamente al etiquetar (CI) | Se publica a mano en el VPS siguiendo el procedimiento del `README.md` | Por definir | `specs/007-gastos-V7/research.md` D-59 |
| Copias periódicas automáticas de producción | El Principio X solo exige la copia antes de migrar | Por definir | `specs/007-gastos-V7/research.md` D-61 |
| Acceso por IPv6 (registros `AAAA`) | El servidor está listo: tiene dirección IPv6 global, `ufw` la cubre y Caddy escucha en `[::]:80` y `[::]:443`. No se crearon los `AAAA` de `puntoclaro.es` y `www` porque ninguna red de la responsable tenía salida IPv6 para comprobarlo (T354, 2026-12-10; vuelto a comprobar en T422, 2026-12-28). Cuando haya una red con IPv6: comprobar que se llega al servidor, crear los dos `AAAA` en DonDominio y comprobar de nuevo la web con candado por IPv6; si algo falla, no se crean | Cuando haya una red con IPv6 para probarlo | `specs/007-gastos-V7/tasks.md` T354, `specs/008-gastos-V8/tasks.md` T422, `README.md` §8.9 |
| Cola de envíos de correo con reintentos | Con el envío diferido y el reenvío por la persona basta (D-78) | Si se pierden correos en la práctica | `specs/008-gastos-V8/research.md` D-78 |
| Avisos de Brevo sobre rebotes y quejas (webhooks) | No hacen falta para dos tipos de correo con poco volumen | Por definir | `specs/008-gastos-V8/research.md` |
| DMARC con `p=quarantine` o `p=reject` | Hoy está en `p=none` para observar primero que todo pasa la autenticación (D-83) | Tras unas semanas de envíos | `specs/008-gastos-V8/research.md` D-83 |
| Límite de envíos por origen de red en memoria | Se pierde al reiniciar la API (D-79); aceptable mientras haya una sola réplica | Si escala a varias réplicas o hace falta persistencia | `specs/008-gastos-V8/research.md` D-79, `plan.md` §7 |
| Regrabación de los clips de «Descubre Punto Claro» cuando cambien sus pantallas (S-12) | Los cuatro clips de `apps/web/public/videos/` quedan desactualizados si cambian las pantallas que muestran; añadido el 2026-12-29 (T438). Existe procedimiento repetible en `scripts/demo-video/README.md` (D-85) | En cada versión que cambie las pantallas grabadas | `specs/008-gastos-V8/spec.md` S-12, RF-266, `research.md` D-85, T438 |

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
- **Cerrados en la V3:** EM-006 (configuración inyectable, T195–T197) y EM-019 (`vitest.config.ts` sin uso, T194).
- **Cerrado en la V6:** EM-024 (procedimiento de migración y siembra en despliegue, T329, D-53, CE-018). No queda deuda pendiente del apartado 5.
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
EM-024 (procedimiento para migrar y sembrar un entorno desplegado) salió del
inventario al cerrarse en la V6 el 2026-12-07 (T329, D-53, CE-018). **No quedan
puntos abiertos en este apartado.**
