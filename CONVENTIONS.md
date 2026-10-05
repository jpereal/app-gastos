# Convenciones de código

Reglas de nomenclatura, estructura y estilo. Vinculantes para cualquier persona o
agente que escriba código en este repositorio.

**Lo que no esté aquí, se decide siguiendo el estilo del código que ya existe.**
Ante la duda, coherencia antes que preferencia personal.

---

## 1. Idioma

### La regla

> **Si la palabra viene del dominio, va en castellano. Si viene del framework o
> de la plataforma, va en inglés tal como el framework la nombra.**

El dominio de esta aplicación está pensado en castellano y así está escrito en la
base de datos y en el contrato de la API. Traducir a inglés dentro del código
obligaría a mapear castellano → inglés → castellano en cada frontera, que es
donde aparecen los errores.

### En la práctica

| Elemento | Idioma | Ejemplo |
|---|---|---|
| Entidades y conceptos del dominio | Castellano | `Gasto`, `Categoria`, `Usuario` |
| Métodos sobre el dominio | Castellano | `crearGasto()`, `obtenerResumen()` |
| Variables y propiedades | Castellano | `gastoActual`, `filtrosActivos` |
| Sufijos de patrón del framework | Inglés | `GastosService`, `GastosController` |
| API del framework | Inglés | `ngOnInit`, `findMany`, `canActivate` |
| Comentarios y documentación | Castellano | — |
| Mensajes de commit | Castellano | — |
| Mensajes al usuario | Castellano | — |

Los nombres compuestos mezclan sin problema, porque cada parte viene de donde
viene: `GastosRepository`, `CrearGastoDto`, `SesionGuard`.

### Lo que no se hace

```ts
// ❌ Traduce el dominio y obliga a mapear en cada frontera
async createExpense(dto: CreateExpenseDto): Promise<Expense>

// ❌ Mezcla sin criterio dentro del mismo concepto
async crearGasto(dto: CreateGastoDto): Promise<Expense>

// ✅ Dominio en castellano, patrón en inglés
async crearGasto(dto: CrearGastoDto): Promise<Gasto>
```

---

## 2. Mayúsculas y separadores

**Tres convenciones, una por capa.** No es incoherencia: cada capa sigue la norma
de su propio ecosistema, y la conversión ocurre en un único sitio.

| Capa | Convención | Ejemplo |
|---|---|---|
| Base de datos | `snake_case` minúscula | `dsc_gasto`, `cod_categoria` |
| JSON de la API y TypeScript | `camelCase` | `dscGasto`, `codCategoria` |
| Tipos, clases e interfaces | `PascalCase` | `Gasto`, `GastosService` |
| Constantes de módulo | `MAYUSCULA_CON_GUIONES` | `ICONO_POR_DEFECTO` |
| Ficheros y carpetas | `kebab-case` | `categoria-selector.component.ts` |

**PostgreSQL pliega a minúscula todo identificador sin comillas**, de modo que
`snake_case` en la base de datos no es una preferencia sino lo que ocurre de todas
formas.

### Dónde ocurre la conversión

**En `schema.prisma`, declarada una vez por columna con `@map`.** Los campos del
modelo van en `camelCase` y cada uno indica cómo se llama su columna:

```prisma
dscGasto  String  @map("dsc_gasto")
```

Con esto, el cliente de Prisma expone `gasto.dscGasto` y **el guion bajo no sale
nunca de la base de datos**. Omitir el `@map` por campo haría que `snake_case` se
filtrara a todo el código TypeScript, que es exactamente lo que se quiere evitar.

La única excepción son las consultas SQL escritas a mano, que devuelven las
columnas con su nombre real. Esas se mapean a mano **de inmediato** a los tipos de
`packages/shared`, en el mismo fichero de repositorio donde se ejecutan. Nunca se
devuelve hacia arriba un resultado crudo con `snake_case`.

> **Nota.** El apartado 7.1 de `plan.md` decía que la API usaba `snake_case`. Era
> un error de redacción: `contracts/openapi.yaml` siempre ha usado `camelCase` y
> el contrato es la autoridad. El plan está corregido.

---

## 3. Estructura de carpetas

### Backend · un módulo por dominio

```
apps/api/src/gastos/
├── gastos.module.ts
├── gastos.controller.ts        HTTP: valida DTO, extrae sujeto, delega
├── gastos.service.ts           Reglas de negocio y transacciones
├── gastos.repository.ts        Único punto que habla con la base de datos
├── dto/
│   ├── crear-gasto.dto.ts
│   └── filtros-gasto.dto.ts
└── gastos.service.spec.ts
```

**La regla de dependencia es unidireccional.** El controlador conoce el servicio,
el servicio conoce el repositorio, y nadie mira hacia arriba.

- **Controlador:** sin lógica de negocio. Traduce HTTP y delega.
- **Servicio:** sin conocimiento de HTTP. No ve peticiones ni respuestas.
- **Repositorio:** única capa con acceso a datos. Nadie más importa Prisma.

### Frontend · core, shared y features

```
apps/web/src/app/
├── core/          Con estado, instancia única, toda la app
├── shared/        Sin estado, reutilizable
└── features/      Una carpeta por área funcional, carga perezosa
```

**La frontera:** `core` tiene estado y es único; `shared` no tiene estado y se
repite. El servicio que sabe quién ha iniciado sesión va en `core`. Un botón o un
pipe van en `shared`. Lo que solo usa una feature vive dentro de ella.

El modal de confirmación ilustra el reparto: el **componente** visual en `shared`,
porque lo usan gastos y perfil; el **servicio** que lo abre y devuelve la
respuesta en `core`.

### Paquete compartido

```
packages/shared/src/
├── gasto.ts
├── usuario.ts
├── categoria.ts
└── api.ts        Envolturas de respuesta y error
```

**Solo tipos y constantes. Sin dependencias de runtime.** Si este paquete
necesita una dependencia, algo que no debería estar ahí se ha colado.

Todo tipo que cruce la frontera HTTP se define aquí **una sola vez** y se importa
desde ambos lados. Redeclararlo en el frontend está prohibido (Principio V).

---

## 4. Nombres de fichero

| Tipo | Patrón | Ejemplo |
|---|---|---|
| Módulo de Nest | `<dominio>.module.ts` | `gastos.module.ts` |
| Controlador | `<dominio>.controller.ts` | `gastos.controller.ts` |
| Servicio | `<dominio>.service.ts` | `gastos.service.ts` |
| Repositorio | `<dominio>.repository.ts` | `gastos.repository.ts` |
| DTO | `<verbo>-<dominio>.dto.ts` | `crear-gasto.dto.ts` |
| Componente Angular | `<nombre>.component.ts` | `lista-gastos.component.ts` |
| Guard | `<nombre>.guard.ts` | `sesion.guard.ts` |
| Interceptor | `<nombre>.interceptor.ts` | `refresco.interceptor.ts` |
| Pipe | `<nombre>.pipe.ts` | `importe.pipe.ts` |
| Prueba | `<fichero>.spec.ts` | `gastos.service.spec.ts` |

Las pruebas unitarias viven junto al fichero que prueban. Las de integración, en
`apps/api/test/`.

---

## 5. TypeScript

**`strict: true` en todo el repositorio.** No se desactiva por fichero.

**`any` está prohibido.** Si un tipo es desconocido, es `unknown` y se estrecha.
La única excepción es el resultado de una consulta SQL escrita a mano, que llega
sin tipar y **debe mapearse de inmediato** a un tipo de `packages/shared`.

**Nada de `@ts-ignore`.** Si hace falta, el problema es otro: dilo.

**Importaciones ordenadas** en tres bloques separados por línea en blanco:
externas, del paquete compartido, relativas del proyecto.

```ts
import { Injectable } from '@nestjs/common';

import type { Gasto } from '@gastos/shared';

import { GastosRepository } from './gastos.repository';
```

**`import type` para lo que solo se usa como tipo.** Evita dependencias de runtime
innecesarias.

**Nombres de booleanos con prefijo verbal:** `estaActivo`, `tieneGastos`,
`puedeEditar`. No `activo` a secas para un booleano que expresa estado.

**Nada de abreviaturas inventadas.** `categoria`, no `cat`. Las que vienen del
modelo de datos (`dsc`, `cod`) sí se mantienen, porque son las columnas.

---

## 6. NestJS

**DTO por operación**, validado con `class-validator`. El pipe global está
configurado con `forbidNonWhitelisted`: un campo no declarado produce `400` en
lugar de ignorarse.

```ts
export class CrearGastoDto {
  @IsString() @Length(1, 120)
  dscGasto!: string;

  @Matches(/^(0|[1-9][0-9]{0,9})(\.[0-9]{1,6})?$/)
  valueGasto!: string;      // Cadena, nunca number

  @IsDateString()
  fechaGasto!: string;

  @IsInt()
  codCategoria!: number;
}
```

**El sujeto autenticado entra por decorador, nunca por parámetro de ruta ni por
el cuerpo:**

```ts
@Get()
async listar(@Sujeto() idUser: string, @Query() filtros: FiltrosGastoDto) {
  return this.gastosService.listar(idUser, filtros);
}
```

**Los errores se lanzan como excepciones de Nest** con el código del contrato. El
filtro global las convierte en la envoltura `{codigo, mensaje, idCorrelacion}`.
Nunca se construye una respuesta de error a mano en un controlador.

**SQL siempre parametrizado**, incluso para números:

```ts
// ✅
await this.prisma.$queryRaw`SELECT ... WHERE id_user = ${idUser}`;

// ❌ Prohibido. $queryRawUnsafe con concatenación no se usa nunca
await this.prisma.$queryRawUnsafe(`SELECT ... WHERE id_user = '${idUser}'`);
```

---

## 7. Angular

**Componentes independientes.** No se usan `NgModule`.

**`inject()` en lugar de inyección por constructor:**

```ts
export class GastosStore {
  private readonly http = inject(HttpClient);
  private readonly notificacion = inject(NotificacionService);
}
```

**Signals para el estado, `computed` para lo derivado.** Nada de
`BehaviorSubject` para estado de componente.

**Nuevo control de flujo:** `@if`, `@for`, `@switch`. No `*ngIf` ni `*ngFor`.
Todo `@for` necesita su `track`.

**Formularios reactivos.** No se usan Signal Forms: en Angular 21 siguen siendo
experimentales y la validación de toda la aplicación no es el sitio para asumir
ese riesgo.

**`readonly` en las propiedades inyectadas y en los signals públicos.** Lo que se
expone fuera del servicio es de solo lectura; la escritura queda dentro.

**Ficheros separados** para plantilla y estilos cuando la plantilla pasa de unas
15 líneas. Por debajo, en línea.

---

## 8. Tailwind

**Mobile-first sin excepciones.** Las utilidades sin prefijo aplican al móvil;
`sm:`, `md:` y `lg:` añaden lo que cambia en pantallas mayores. Nunca al revés.

```html
<!-- ✅ -->
<div class="flex flex-col gap-3 md:flex-row md:gap-6">

<!-- ❌ Parte del escritorio y corrige hacia abajo -->
<div class="flex flex-row gap-6 sm:flex-col sm:gap-3">
```

**Los valores vienen de la dirección de diseño**, no se inventan. Nada de
`text-[13.5px]` ni `bg-[#3a7bd5]` salvo justificación explícita.

**Lo que se repite se convierte en componente de `shared/`**, no en una clase CSS
compartida. Si tres pantallas usan el mismo botón, es un componente.

**Orden de las utilidades:** disposición, espaciado, tamaño, tipografía, color,
estado. El formateador lo mantiene.

---

## 9. Importes, fechas y moneda

Tres reglas que se repiten en todo el código y que se incumplen por inercia.

**Importes: cadena de principio a fin.**

```ts
// ✅ Llega como cadena, se muestra como cadena
<span>{{ gasto.valueGasto | importe: gasto.codMoneda }}</span>

// ❌ Rompe el Principio III. No se detecta hasta que un total no cuadra
const total = gastos.reduce((a, g) => a + Number(g.valueGasto), 0);
```

Para operar con importes se usa aritmética decimal, nunca `number`.

**Fechas: ISO 8601 en la frontera.** `fechaGasto` viaja como `"2026-09-24"`. Las
marcas de auditoría, con instante y zona. No se construyen fechas con `new Date()`
a partir de cadenas parciales.

**`created_at` es inmutable.** Una edición actualiza `updated_at`. Si algún día
`created_at` cambiara, los gastos saltarían de posición en la lista y la
paginación dejaría de ser estable.

---

## 10. Comentarios

**Se comenta el porqué, no el qué.** El código ya dice qué hace.

```ts
// ❌ Redundante
// Filtra los gastos por usuario
const gastos = await this.repo.listar(idUser);

// ✅ Explica una decisión que no se deduce del código
// Filtramos contra las columnas de nivel de la vista, no contra
// cod_categoria: así un gasto de "Fruta y verdura" aparece al
// filtrar por "Alimentación" (RN-013).
```

**Referencia el requisito cuando el código implementa una regla concreta.** Un
`// RF-077` junto a una validación aparentemente arbitraria ahorra que alguien la
borre por parecerle innecesaria.

**No se dejan comentarios de tarea sin dueño.** Un `TODO` sin tarea asociada en
`tasks.md` es trabajo que nadie ha acordado y que nadie va a hacer.

---

## 11. Pruebas

**Nombres descriptivos en castellano**, enunciando el comportamiento esperado:

```ts
describe('GastosService.crear', () => {
  it('rechaza un importe de cero', async () => { ... });
  it('asigna la moneda del perfil sin pedirla', async () => { ... });
  it('redondea a dos decimales un importe con más decimales', async () => { ... });
});
```

**Una prueba, un comportamiento.** Si el nombre necesita un "y", probablemente son
dos pruebas.

**Las cuatro pruebas obligatorias** (aislamiento por usuario, exactitud de
importes, ciclo de tokens y borrado en cascada) verifican principios de la
constitución, no funcionalidades. No se desactivan ni se marcan como pendientes.

---

## 12. Git

**Un commit por tarea**, con el identificador delante:

```
T042: endpoint de alta de gasto
T084: filtro de categorías contra la vista plana
```

**Nada de commits que mezclen tareas.** Si al hacer T042 has tenido que corregir
algo de T038, son dos commits.

**Nunca se comete `.env`**, ni ningún fichero con secretos. `.env.example` sí,
con valores ficticios.

**Las migraciones no se editan una vez aplicadas** en un entorno compartido. Si
hay que corregir algo, es una migración nueva.
