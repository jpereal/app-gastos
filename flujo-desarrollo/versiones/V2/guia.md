# Guía de la persona responsable · V2

Lo que el apartado 10 de `flujo-desarrollo/README.md` deja a cada versión. La
V2 quedó cerrada el 2026-11-03; se conserva como modelo para la siguiente.

## Orden de las sesiones

`/construir-sesion <N>`, una sesión cada vez y con contexto limpio, en este
orden. El detalle de cada una está en `sesiones.md`.

| Sesión | Tareas | Fase | Puntos de control | Cierra fase |
|---|---|---|---|---|
| 1 | T110–T122 | 8 | T115 | No |
| 2 | T123–T132 | 8 | T126 | Sí |
| 3 | T133–T138 | 9 | — | No |
| 4 | T139–T144 | 9 | — | Sí |
| 5 | T145–T151 | 10 | T146 | Sí |
| 6 | T152–T157 | 11 | T154 | No |
| 7 | T158–T163 | 11 | T161, T163 | Sí |
| 8 | T164–T169 | 12 | — | No |
| 9 | T170–T174 | 12 | — | Sí |
| 10 | T175–T181 | 13 | — | Sí |
| 11 | T182–T191 | 14 | T182 | Sí |
| 12 | Registro de menores, en tres bloques | — | — | Cierra la V2 |

## Al terminar cada sesión, comprueba tú

Además de lo común del README (10.3):

- **Sesión 1:**
  - que la rama `dev` de Neon sigue intacta y el `.env` apunta a la base local;
  - que `prisma studio` muestra `f_movimiento`, `d_icono` con 34 filas y
    `d_categoria` con 222, y que ya no existe `d_sexo`;
  - que insertar un gasto con una categoría de ingreso falla;
  - que `git diff` de las doce migraciones de la V1 sale vacío.
- **Sesión 2:**
  - que puedes registrarte, entrar, dar de alta un gasto, verlo, abrirlo,
    editarlo y borrarlo como en la V1;
  - que la dirección del detalle lleva un UUID;
  - que el registro y el perfil ya no piden el sexo.
- **Sesión 4:**
  - que puedes registrar un ingreso y el balance cambia;
  - que, con más gastos que ingresos, el balance sale con `−` y sin rojo;
  - que una cuenta nueva ve «Sin movimientos», y una con movimientos antiguos
    pero ninguno este mes, no.
- **Sesión 5:**
  - que la lista carga sola al bajar, sin botón;
  - que un día repartido en dos bloques sale en una sola tarjeta.
- **Sesión 9:**
  - que puedes crear una categoría con subcategorías en un solo formulario y
    usarla;
  - que eliminar una con movimientos ofrece pasarlos a otra o desactivarla;
  - que una desactivada sigue saliendo en sus movimientos.

## Lo que no delegues, propio de la V2

- **El reset de T110**: que va contra la base local, una sola vez y después de
  tu sí.
- **Los criterios de terminación de las siete tareas de control.**
- **Las pantallas a 360 px y 1280 px**, sobre todo las nuevas.
