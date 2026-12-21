# Puntos de control de la V8

Lo lee la skill `revisar-control`: un apartado por tarea, con lo específico que
hay que verificar además de lo común. La lista de puntos de control está en
`version.controles` de `flujo-desarrollo/flujo.config.json`.

## T397 · Aislamiento y respuestas sin fugas

Cierra los enlaces y la recuperación (CE-004, CE-026, CE-028, RF-261, D-75,
D-78, D-80; Principios I y IV). Revisa T388 y T390 a T397. Verifica:

- **El orden en el código de la petición de recuperación**: valida el formato,
  aplica el límite de origen de red y **responde `202` antes de buscar la
  cuenta y de enviar**. Un `await` de la búsqueda o del envío antes de
  responder es bloqueante, aunque la prueba pase.
- Que la comparación de CE-026 cubre los cinco casos de RF-252 (estado, cuerpo
  salvo la correlación y cabeceras) y el inicio de sesión con contraseña
  incorrecta en una cuenta verificada, sin verificar e inexistente.
- Que `CORREO_SIN_VERIFICAR` solo sale tras comprobar la contraseña, y que ese
  intento no cuenta para RN-002.
- Que **gastar un enlace es una sola sentencia** y que la prueba de dos a la vez
  existe y es concurrente de verdad; que la comprobación de la recuperación no
  gasta; que la contraseña inválida no gasta; que un enlace que no vale no toca
  la sesión.
- Que el secreto solo se guarda como SHA-256, que **ningún registro lo
  contiene** (lee el código del transporte `brevo` y del registro de errores) y
  que la URL se construye con `URL_PUBLICA`, nunca con `Host`.
- Que `aislamiento.spec.ts` incluye las rutas nuevas: un enlace de la cuenta A
  no sirve para la B, y ninguna ruta acepta un identificador de persona.
- Que el borrado diario es una cuenta cada vez, con la condición repetida en el
  `DELETE`, y que la prueba con dos personas cubre los cinco casos de D-80.
- Que una cuenta de demostración nunca recibe un correo.

## T408 · Script de carga de la demostración

Borra datos (RF-259, RF-260, RF-261, D-77, D-82; Principios I, II, III y X).
Revisa T407 y T408. Verifica:

- Que todo va en **una transacción** y que, si uno de los correos es de una
  cuenta **que no es de demostración**, se detiene **sin cambiar nada** y sin
  mostrar el correo.
- Que solo borra cuentas con `es_demostracion = true` y esos correos, y que las
  crea verificadas, marcadas y con argon2id del servicio de la API.
- Que **ninguna contraseña** sale en la salida del script ni en un registro, y
  que `demostracion.local.json` y `demostracion.json` están en `.gitignore`;
  `demostracion.example.json`, con valores ficticios. **No abras el fichero
  real.**
- Que los importes se generan como céntimos enteros y se escriben como cadena,
  que las fechas no usan `Date` para la aritmética y que «hoy» sale de la base.
- Que no crea recurrentes.
- Que las pruebas cubren dos cargas seguidas con otra cuenta en la base y la
  parada ante una cuenta normal, contra la base local.

## T411 · Procedimiento de la V8 en el `README.md`

Lo que la persona seguirá para migrar, por primera vez, una base con datos
reales (CE-021, CE-027, DP-165, D-61, D-76, D-82, D-83). Revisa T410 y T411.
Lee el apartado 8 del `README.md` como lo leería quien lo va a seguir sin ayuda.
Verifica:

- Que **antes de migrar** están la baja de las cuentas de prueba con la
  aplicación, su comprobación en la consola de Neon y la copia de §8.7.
- Que Brevo y la autenticación del dominio están en orden, con la anonimización
  del seguimiento y DMARC en `p=none`.
- Que las variables nuevas están en el apartado de secretos, y que ninguna orden
  lleva valores reales (dominio sí; claves, contraseñas, IP y correos, nunca).
- Que la carga de demostración tiene su orden exacta y el fichero con permisos
  `600`.
- Que la comprobación de un envío dice qué mirar en las cabeceras y qué hacer si
  la redirección de Brevo pierde el fragmento.
- Que la vuelta atrás a la `v1.1.0` está, con su advertencia.
- Que ninguna orden propone `migrate reset`.
- De T410, que el ensayo fue contra el PostgreSQL local, con imágenes
  construidas después del último commit de código, y que las migraciones no
  cambiaron filas.

Señala cualquier orden ambigua, peligrosa o que dependa de algo que el
procedimiento no ha preparado antes.
