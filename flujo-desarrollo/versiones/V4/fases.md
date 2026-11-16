# Fases de la V4 · Añadidos de la revisión

Lo lee la skill `revisar-fase` además de su lista común. Los rangos de tareas
de cada fase están en `version.fases` de `flujo-desarrollo/flujo.config.json`.

**En todas las fases de la V4:** comprueba que no hay cambios en `apps/api/`,
`packages/shared/`, las migraciones ni el contrato desde el inicio de la V4; que
no hay dependencias fuera de `plan.md` §1 y que las que hay tienen versión
exacta. Ejecuta el script de tokens heredados (T228) y compara el total con la
revisión anterior: solo puede bajar. Los documentos de la V4 son de cambios
(salvo `DESIGN.md`): antes de reportar algo como «sin requisito», búscalo
también en los `spec.md` de la V3 y la V2. Si el código sigue a `DESIGN.md` y
la maqueta dice otra cosa, no es un hallazgo.

**En las fases 21 a 25**, además, pasa la auditoría de web-design-guidelines
sobre lo que ha tocado la fase, en la aplicación real, con las reglas vigentes
de
`https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md`
y descartando las de `DESIGN.md` §10.5. Comprueba a 360, 1024 y 1280 px y anota
cómo has hecho las capturas (con playwright-cli, como dice el apartado
«Navegador y capturas» del entorno del proyecto).

## Fase 20

Comprueba que el diff de T226 no toca ninguna clase ni plantilla y que el
número de pruebas de la web no ha cambiado. Comprueba que los tokens de `@theme`
coinciden con la cabecera de `DESIGN.md`, que no queda ninguna petición a Google
Fonts, que los `codIcono` no han cambiado y que `index.html` no enlaza ningún
manifiesto.

## Fase 21

Comprueba en `CampoFecha` que ninguna conversión pasa por UTC y que hay pruebas
en límites de mes y de año. Comprueba en `Ventana` que el velo no cierra, que el
foco queda atrapado y vuelve al cerrar, y que lo de detrás queda `inert`. Busca
cualquier uso de la capa de estilos de Spartan.

## Fase 22

Compara las direcciones con el árbol de `plan.md` §2.3. Comprueba que hay una
prueba de que la pantalla principal no se destruye, que existe una prueba por
cada vía de salida en cada ventana con formulario (CE-012) y que ninguna
pantalla escucha Escape ni pregunta por su cuenta.

## Fase 23

Comprueba que el ranking no lanza ninguna petición ni calcula nada, y que no
aparece por debajo de 1024 px. Comprueba que los importes van en `tinta` y que
los filtros no tienen controles nativos. Comprueba en navegador real que en
escritorio la página no se desplaza y la lista sí.

## Fase 24

Comprueba que en el alta de un movimiento el tipo no se puede cambiar (RF-081),
que los textos coinciden con `DESIGN.md` §11.1 y que los diálogos de contraseña
y baja no piden confirmación de descartar.

## Fase 25

Ejecuta el script de tokens en modo estricto: tiene que pasar. Comprueba que
`tailwind.config.js` y `@config` ya no existen y que no quedan «Cuentas claras»
ni controles nativos en `apps/web/src`. Comprueba que la imagen de la web se
construye.

## Fase 26

Comprueba que T264 y T265 se midieron en navegador real, que la composición
completa se probó con imágenes reconstruidas, que `plan.md` §8 se apoya en
evidencias reales y que el inventario solo ha retirado BU-001 y los iconos y ha
añadido el ranking estático como deuda.
