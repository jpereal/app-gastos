# Puntos de control de la V6

Lo lee la skill `revisar-control`: un apartado por tarea, con lo específico que
hay que verificar además de lo común. La lista de puntos de control está en
`version.controles` de `flujo-desarrollo/flujo.config.json`.

## T313 · Escritor de celdas

La única excepción al Principio III en la API (constitución 1.4.0, D-49, D-50).
Revisa T312 y T313. Verifica que `write-excel-file` 4.1.4 está exacta y solo
en `apps/api`; que `celdaImporte` recibe la cadena decimal y es **la única
conversión de un importe a número en la API**, y que el número no se usa para
nada más que escribir la celda; que `celdaFecha` calcula el número de serie de
Excel con año, mes y día enteros, **sin `Date`**; que las pruebas de las fechas
cubren días sueltos, fin de mes, 29 de febrero, el 1 de marzo de un año no
bisiesto y el cambio de año, con **los casos esperados escritos a mano**; que
un importe de 15 cifras significativas y uno negativo se leen del fichero igual
que la cadena; que un texto que empieza por `=` se escribe como texto; y que
`leer-xlsx.ts` usa `node:zlib` y ninguna biblioteca.

## T316 · Desglose

Tiene que cuadrar al céntimo con «Análisis por grupo» (RF-223, RF-224, RN-032,
CE-016, D-51). Revisa T314 a T316. Verifica que el SQL es parametrizado, usa
`GROUPING SETS` sobre los niveles de `v_categoria_plana` y filtra las
categorías por la persona del token; que cuentan las propias y las
desactivadas y no las ajenas; que importes, lo directo, porcentajes y orden
salen de SQL y **el servicio solo anida**; que `directo` solo aparece en líneas
con hijos; que la forma coincide con el contrato de la V6; y que CE-016 compara
sin `number` en las tres temporalidades por defecto y en un periodo elegido.

## T320 · Ventanas con periodo elegido

De aquí salen todas las fechas de «Análisis» (RN-026, RN-031, RF-221, RF-222,
RF-225, D-52). Revisa T320. Verifica que las funciones son puras, usan el día
del dispositivo y la conversión local de `shared/fechas.ts`, **sin
`toISOString()` ni UTC**; que el periodo en curso llega hasta hoy; que RN-031 se
aplica con sus bordes probados (12 meses justos y 13, 31 días justos y 32, nada
futuro, nada antes del periodo del movimiento más antiguo o del primero por
defecto); que los textos coinciden con `DESIGN.md` §11.4 en el mismo año, en
años distintos y con un solo periodo; y que los parámetros del tablón no
válidos se sustituyen por los de por defecto sin error.

## T329 · Migrador

Lo que la V7 usará para publicar y lo que prepara las bases de Neon (CE-018,
D-31, D-53, Principio X). Revisa T328 y T329. Verifica que la etapa final de la
API no ha cambiado y sigue sin la CLI de Prisma; que la etapa `migrador` sale
de `builder`, ejecuta `prisma migrate deploy` y después `prisma db seed`, nunca
`reset`, y termina con un código distinto de 0 si algo falla; que el
`README.md` se puede seguir sin leer el código, usa la conexión directa e
incluye la copia previa y su restauración para una base con datos reales; que
CE-018 se comprobó sobre una base **vacía, local y nueva**; y que
`docker-compose.db.yml` no publica el puerto y la base de desarrollo conserva
sus datos. Si puedes, repite CE-018 con una base local nueva y anota cómo.
