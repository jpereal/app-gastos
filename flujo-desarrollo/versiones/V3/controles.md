# Puntos de control de la V3

Lo lee la skill `revisar-control`: un apartado por tarea, con lo específico que
hay que verificar además de lo común. La lista de puntos de control está en
`version.controles` de `flujo-desarrollo/flujo.config.json`.

## T196 · Sesión con la configuración inyectada

Toca la parte más delicada del sistema (EM-006, D-33). Verifica que
`token.service.ts`, `refresh.service.ts` y `cookies.ts` ya no leen
`process.env`; que `validarEntorno()` se sigue llamando una sola vez y que lo que
se inyecta es ese mismo objeto validado; que las duraciones de los tokens se
convierten a milisegundos en un solo sitio; que las cookies siguen saliendo con
`HttpOnly`, `Secure`, `SameSite=Lax` y ruta `/`; que la retirada de las
comprobaciones duplicadas del secreto no deja ningún camino en que pueda
faltar; que las pruebas de env, cookies, token, refresco y sesión no han bajado
en número y pasan; y que no se ha añadido ninguna dependencia.

## T201 · Composición completa en local

Primera vez que la sesión pasa por un proxy (D-29, D-30). Verifica que la web
llama a la API por `/api` y nginx la reenvía al servicio `api`; que nginx añade
`X-Forwarded-For` y la API arranca con `TRUST_PROXY=1` **solo** en la
composición, sin que cambie el `.env` de desarrollo; que la base reutiliza el
servicio y el volumen de `docker-compose.yml`, que no ha cambiado, y que no hay
un segundo `.env`; que solo se publica el puerto de la web; y que ningún secreto
queda escrito en el fichero de composición. **Compruébalo levantando la
composición** si el entorno lo permite: inicio de sesión, refresco y cierre a
través del proxy.

## T204 · Ruta de edición

Una dirección nueva que muestra datos de un movimiento (RF-180, D-35). Verifica
que `/movimientos/:codPublico/editar` usa el mismo identificador público y la
misma llamada que el detalle; que un movimiento inexistente, ajeno o con
`codPublico` mal formado da **exactamente** el mismo resultado que en el
detalle, sin revelar cuál de los casos es; que recargar mantiene la edición del
mismo movimiento; que no se ha añadido ninguna ruta ni cambio en el API; y que
hay pruebas de los tres casos.

## T212 · Componente de madre en dos pasos

Decide en qué nivel queda una categoría, en el alta y al mover (RF-187, RF-156,
RN-019). Verifica que «Grupo padre» solo ofrece nivel 1 y «Categoría padre»
solo las de nivel 2 del grupo elegido, activas y del tipo elegido, del sistema
o propias de la persona; que **nunca** ofrece una categoría propia de otra
persona; que emite `null` sin nada elegido, el grupo con solo grupo y la de
nivel 2 con los dos; que cambiar o quitar el grupo vacía el segundo selector;
que no ofrece una madre que dejaría la rama por encima del nivel 3; que los
textos coinciden con `DESIGN.md` §13.6; y que hay pruebas de cada combinación.
