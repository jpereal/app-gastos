# Prompts para Google Stitch

Material para generar el diseño visual de la aplicación de control de gastos.

---

## Cómo usar este documento

**No pegues todo de una vez.** Stitch da mejores resultados con prompts
centrados: un bloque de estilo que se reutiliza, y una pantalla cada vez.

1. Empieza por el **bloque de estilo** (apartado 1) junto con la **pantalla 4,
   el panel**. Es la pantalla más representativa y la que fija el tono.
2. Itera sobre ella hasta que te convenza. **No sigas hasta tenerla.** Todo lo
   demás hereda de ahí.
3. Para cada pantalla siguiente, pega el bloque de estilo + el prompt de esa
   pantalla.
4. Trabaja en modo móvil. El escritorio es adaptación, no diseño aparte.

**Los prompts están en inglés** porque Stitch es una herramienta de Google
optimizada para inglés y los resultados son notablemente mejores. **Los textos de
la interfaz van en castellano** y están especificados literalmente dentro de cada
prompt, porque la aplicación es en castellano.

---

## 1. Bloque de estilo

Pega esto al principio de cada prompt de pantalla.

```
STYLE GUIDE — reuse for every screen.

Product: a personal expense tracker. Mobile-first web app, also usable on
desktop. The user logs what they spend and sees how much they have spent this
month and this year.

Design language: warm, calm and human — not corporate fintech. Think of a
well-made Scandinavian consumer finance app: generous whitespace, soft rounded
shapes, warm off-white backgrounds instead of cold grey, and numbers treated as
the hero of the layout. Friendly but precise. Never playful or childish, never
dark-mode trading-terminal.

COLOURS
- Page background: warm off-white #FAF7F2
- Card / surface: #FFFFFF
- Primary text: #1C1B1A (warm near-black)
- Secondary text: #6B6865 (warm grey)
- Hairline borders: #EAE4DC
- Primary accent (buttons, active states): coral #E05A45
- Primary accent hover/pressed: #C94A36
- Soft accent background (chips, selected states): #FBEAE5
- Support colour (links, informational): deep teal #10564A
- Destructive: #B3261E
- Success: #2E7D5B

TYPOGRAPHY
- One sans-serif family throughout. Inter, or similar humanist sans.
- Large monetary figures: 36–44px, weight 600, TABULAR FIGURES so digits align.
- Section headings: 18–20px, weight 600.
- Body: 16px, weight 400.
- Secondary / metadata: 14px, weight 400, in secondary text colour.
- Never go below 13px.

SHAPE AND SPACING
- Border radius: 16px on cards, 12px on inputs and buttons, full pill on chips
  and tags.
- Spacing scale in multiples of 4px. Default gap between elements 16px, between
  sections 24px.
- Screen side padding: 20px on mobile.
- Depth comes from hairline borders and very soft shadows, not heavy drop
  shadows. Cards may sit on the warm background with just a 1px border.

COMPONENTS
- Primary button: filled coral, white text, 12px radius, 48px tall, full width
  on mobile.
- Secondary button: white fill, 1px border, primary text colour.
- Text buttons for low-emphasis actions.
- Inputs: white fill, 1px border, 12px radius, 48px tall, floating or top-aligned
  label, clear focus ring in the accent colour.
- Category icons: simple outline icons in a circular soft-tinted container,
  40px diameter.

RULES
- Mobile frame 390×844. Design mobile-first.
- All tap targets at least 44×44px.
- All interface text in SPANISH, exactly as given in each screen prompt.
- Amounts always formatted as "1.234,56 €" — Spanish convention, dot for
  thousands, comma for decimals, symbol after the number with a space.
- Use real plausible Spanish expense data in mockups: "Mercadona", "Cena con
  Ana", "Gasolina", "Factura luz", "Gimnasio".
- Do not use emoji as icons. Use proper outline icons.
- Do not add any feature that is not described in the screen prompt. No charts,
  no budgets, no bank cards, no notifications, no bottom tab bar unless stated.
- This is inspired by Scandinavian fintech design language in general. Do not
  reproduce any existing company's logo, brand name or exact brand colours.
```

---

## 2. Pantallas

### Pantalla 1 · Landing

```
Screen: public landing page, first thing a visitor sees. Not logged in.

Content, top to bottom:
- Small wordmark at top left: "Cuentas claras"
- Generous vertical space
- Headline, large: "Sabes en qué se te va el dinero"
- Subheadline, secondary colour: "Apunta cada gasto en segundos y mira cuánto
  llevas este mes. Sin bancos, sin permisos, sin complicaciones."
- A single calm illustrative element: a simplified card showing a monthly total.
  Abstract, no photography, no 3D render.
- Primary button, full width: "Crear cuenta"
- Secondary button, full width: "Iniciar sesión"
- Small footer line: "Tus datos solo tuyos."

Calm and spacious. This screen has one job: get to one of the two buttons.
```

### Pantalla 2 · Iniciar sesión

```
Screen: login.

Content:
- Back arrow top left
- Heading: "Hola de nuevo"
- Subheading, secondary: "Entra para seguir con tus cuentas"
- Input, label "Correo electrónico", type email
- Input, label "Contraseña", type password, with a show/hide eye toggle
- Primary button, full width: "Entrar"
- Text link centred below: "¿No tienes cuenta? Crear una"

Also produce a second variant of this screen showing the error state:
a non-intrusive error message above the button reading exactly
"El correo o la contraseña no son correctos". Do not show which field failed.
The inputs keep their normal border, not red.
```

### Pantalla 3 · Crear cuenta

```
Screen: registration form. It is longer than the login form, so it scrolls.

Content:
- Back arrow top left
- Heading: "Crea tu cuenta"
- Input, label "Correo electrónico"
- Input, label "Contraseña", with show/hide toggle, and a helper line below in
  secondary colour: "Mínimo 8 caracteres, con una letra, un número y un
  carácter especial"
- Input, label "Nombre"
- Input, label "Apellidos", with the word "opcional" as a small tag next to the
  label
- Select, label "País", showing "España" selected
- Select, label "Moneda", showing "Euro (€)" selected, with a small helper line:
  "No podrás cambiarla más adelante"
- Select, label "Sexo", with the word "opcional" tag, and an option visible in
  the list reading "Prefiero no indicarlo"
- Primary button, full width: "Crear cuenta"
- Text link centred: "¿Ya tienes cuenta? Entrar"

Optional fields must look clearly optional. Do not use asterisks for required
fields; mark the optional ones instead.
```

### Pantalla 4 · Panel principal ← **empieza por esta**

```
Screen: the home screen after logging in. The most important screen of the app.

Top bar:
- Greeting on the left: "Hola, Marta"
- Circular avatar button on the right with the user initial

Summary section, directly below:
- Two figures, side by side or stacked, with the month as the dominant one.
  - Label "Este mes" with the amount "412,80 €" — this is the hero number,
    large, tabular figures
  - Label "Este año" with the amount "5.231,45 €" — smaller, secondary weight
- Put these inside a single card, or let them sit on the warm background.
  Whichever looks calmer.

Expense list section:
- Row with the heading "Últimos gastos" on the left, and two small icon buttons
  on the right: a magnifying glass and a filter icon
- A list of 7 expense items. Each item is a row with:
  - a 40px circular soft-tinted container with a simple outline category icon
  - the description in primary text, 16px
  - the category name below it in secondary text, 14px
  - the amount on the right, 16px, weight 600, tabular figures
  - a small vertical three-dot menu button at the far right
- Use this real data:
  "Compra semanal" / Alimentación / 68,40 €
  "Gasolina" / Transporte / 55,00 €
  "Cena con Ana" / Alimentación / 42,50 €
  "Factura luz" / Hogar / 61,23 €
  "Cuota gimnasio" / Cuidado personal / 39,90 €
  "Billete de tren" / Transporte / 24,70 €
  "Farmacia" / Salud / 12,35 €
- Items separated by a 1px hairline, or as individual cards. Pick one and keep
  it consistent.
- At the end of the list, a full-width secondary button: "Ver más"

Floating action button, bottom right, above the list: a circular coral button
with a plus icon, for adding an expense. 56px diameter.

There is NO bottom tab bar. Navigation is the avatar menu and the floating
button. Do not invent extra tabs.
```

### Pantalla 5 · Panel sin gastos

```
Screen: the same home screen, but for a user who has just registered and has
no expenses at all.

Same layout as the home screen, with these differences:
- Both figures show "0,00 €"
- The magnifying glass and filter icons are visibly disabled — reduced opacity,
  not removed
- Where the list would be, an empty state block: a simple abstract illustration,
  a line in primary text "Aún no has apuntado nada", and a line in secondary
  text "Empieza por tu primer gasto y verás aquí el resumen"
- The floating add button is the only active element and should feel inviting

This empty state must look clearly different from a "no search results" state.
It is a welcome, not a failure.
```

### Pantalla 6 · Nuevo gasto

```
Screen: form to register a new expense. Opened from the floating button.

Header: a close X on the left and the title "Nuevo gasto" centred.

Content:
- A large amount input at the top, visually dominant: the number appears large
  and centred with the "€" symbol, like entering an amount on a payment app.
  Show "0,00" as placeholder.
- Input, label "Descripción", placeholder "¿En qué has gastado?"
- Date field, label "Fecha", showing today's date, with a small calendar icon
- Three dependent category selects, stacked:
  - "Categoría" showing "Alimentación" selected
  - "Subcategoría" with the word "opcional" tag, showing "Supermercado"
  - "Detalle" with the word "opcional" tag, empty and showing placeholder
    "Sin especificar"
  The second is visibly disabled until the first has a value, and the third
  until the second does. Show them in the enabled state here.
- Primary button fixed at the bottom, full width: "Guardar gasto"

The amount is the hero of this screen. Everything else is supporting.
Do NOT include a currency selector — the currency is fixed per user.
```

### Pantalla 7 · Detalle de gasto

```
Screen: viewing an existing expense. Read-only by default.

Header: back arrow on the left, title "Detalle del gasto" centred.

Content:
- The amount displayed large at the top, as static text, not an input: "68,40 €"
- Below it, the category path as a row of small pill-shaped chips:
  "Alimentación" › "Supermercado" › "Compra grande"
- The remaining fields shown as read-only rows, each with a small label in
  secondary colour and the value in primary colour:
  - "Descripción" / "Compra semanal"
  - "Fecha" / "24 de septiembre de 2026"
- Two buttons at the bottom:
  - Primary, full width: "Editar"
  - Text button in the destructive colour, centred below: "Eliminar gasto"

Fields must look clearly non-editable: no input borders, no cursor affordance.

Also produce a second variant showing the EDIT state: the same screen with the
fields now as real editable inputs, the amount as a large editable number, and
the bottom button reading "Guardar cambios" with a "Cancelar" text button below.

Produce TWO variants of this screen:

VARIANT A — READ-ONLY detail. Title "Detalle del gasto". The amount is
static text, not an input. All fields are read-only rows: a small label in
secondary colour and the value in primary colour. No input borders, no
cursor affordance. Bottom: primary button "Editar" and a destructive text
button "Eliminar gasto" below it.

VARIANT B — EDIT mode. Same screen with the fields as real editable inputs
and the amount as a large editable number. Bottom button "Guardar cambios"
with a "Cancelar" text button below.

The third category level is a SELECT from a fixed catalogue, never a free
text field.
```

### Pantalla 8 · Filtros y búsqueda

```
Screen: a bottom sheet that slides up over the home screen, for filtering the
expense list. The home screen is visible and dimmed behind it.

Content of the sheet:
- A small drag handle at the top
- Title "Filtrar gastos" on the left, text button "Limpiar" on the right
- A date range section, label "Fechas", with two date fields side by side:
  "Desde" and "Hasta"
- Three dependent category selects, same cascade as the expense form:
  "Categoría", "Subcategoría", "Detalle" — the last two marked optional
- Primary button at the bottom, full width: "Aplicar filtros"

Also produce a separate screen showing the SEARCH state of the home screen:
the heading row replaced by an active search input containing the text "cafe",
with an X to clear it, and the list below showing two matching results.

And a third variant: the same search, but with NO results. Show a block with
a line in primary text "Ningún gasto coincide" and a line in secondary text
"Prueba con otra búsqueda o quita algún filtro", plus a text button
"Limpiar filtros". This must look clearly DIFFERENT from the empty state of a
new user — this one is a dead end, not a welcome.
```

### Pantalla 9 · Perfil

```
Screen: the user profile, reached from the avatar in the home screen.

Header: back arrow on the left, title "Mi perfil" centred.

Content:
- A large circular avatar with the user initial, centred, and the name
  "Marta" below it
- A card with read-only rows, each with a small label in secondary colour:
  - "Correo electrónico" / "marta@correo.com" — with a small lock icon and the
    tag "No editable"
  - "Nombre" / "Marta"
  - "Apellidos" / "García López"
  - "País" / "España"
  - "Moneda" / "Euro (€)" — also with the lock icon and "No editable" tag
  - "Miembro desde" / "septiembre de 2026"
- Below the card, a list of actions as rows with a chevron on the right:
  - "Editar mis datos"
  - "Cambiar contraseña"
  - "Cerrar sesión"
  - "Eliminar mi cuenta" — this one in the destructive colour, visually
    separated from the rest by extra space

The two non-editable fields must be obviously non-editable at a glance.
```

### Pantalla 10 · Diálogos

```
Screen: produce three modal dialogs, centred over a dimmed background. Same
visual treatment for all three: white card, 16px radius, 24px internal padding.

DIALOG 1 — delete an expense:
- Title: "¿Eliminar este gasto?"
- Body in secondary colour: "Se borrará «Compra semanal» de 68,40 €. No podrás
  recuperarlo."
- Two buttons: secondary "Cancelar" and destructive filled "Eliminar"

DIALOG 2 — change password:
- Title: "Cambiar contraseña"
- Input, label "Contraseña actual", with show/hide toggle
- Input, label "Contraseña nueva", with show/hide toggle, and a helper line:
  "Mínimo 8 caracteres, con una letra, un número y un carácter especial"
- A warning line in secondary colour: "Se cerrará tu sesión en todos los
  dispositivos."
- Two buttons: secondary "Cancelar" and primary "Guardar"

DIALOG 3 — delete account. This one must feel heavier than the others:
- Title: "Eliminar tu cuenta"
- Body: "Se borrarán tu cuenta y todos tus gastos. Esta acción no se puede
  deshacer."
- Input, label "Escribe tu contraseña para confirmar", type password
- Two buttons: secondary "Cancelar" and destructive filled "Eliminar mi cuenta"

The third dialog should carry more visual weight than the first — more space,
a stronger warning treatment — because it is irreversible.
```

---

## 3. Iconos de categoría

Once iconos, uno por categoría de primer nivel. Estilo de línea, trazo
uniforme, sin relleno, dentro de un círculo con fondo tintado suave.

| Código | Categoría | Icono sugerido |
|---|---|---|
| `10000` | Hogar | Casa |
| `20000` | Alimentación | Cesta de la compra |
| `30000` | Transporte | Autobús o coche de perfil |
| `40000` | Cuidado personal | Gota con destello, o tijeras |
| `50000` | Salud | Corazón con pulso |
| `60000` | Ocio y cultura | Entrada o máscara de teatro |
| `70000` | Viajes y vacaciones | Avión |
| `80000` | Compras y servicios digitales | Paquete o bolsa |
| `90000` | Educación y desarrollo | Birrete o libro abierto |
| `100000` | Finanzas y seguros | Edificio clásico con columnas |
| `110000` | Otros | Círculo con línea discontinua |

Más un **icono por defecto** —un recibo o un ticket— que se usa cuando una
categoría no tiene icono asignado. No es un adorno: evita que una categoría
nueva rompa la lista.

Prompt para pedírselos a Stitch:

```
Produce a set of 12 category icons for a personal expense tracker.
Outline style, uniform 1.5px stroke, no fill, rounded line caps, 24×24px grid,
all visually consistent as a single family.
Each icon sits inside a 40px circle with a soft tinted background.

The twelve: house, shopping basket, bus, personal care (scissors or a water
drop with a sparkle), heart with a pulse line, event ticket, aeroplane, parcel
box, graduation cap, classical bank building with columns, dashed circle for
"other", and a receipt as the fallback icon.

Calm and friendly, not technical. No emoji. No colour inside the icon itself —
the colour comes from the tinted circle behind it.
```

---

## 4. Después de Stitch

Cuando tengas los diseños aprobados, hay que destilarlos a un fichero
`DESIGN.md` en la raíz del repositorio, con los valores **reales** finalmente
elegidos: paleta exacta, familia tipográfica y escala, radios, escala de
espaciado y los componentes base.

Ese fichero es el que usará el agente de desarrollo. Sin él, por muy bien que
haya quedado el diseño, al implementar se inventará los valores. `AGENTS.md` ya
lo referencia.

Los componentes base que saldrán de aquí y que viven en `shared/`: botón
primario, secundario y de texto, campo de formulario, selector, chip, modal,
elemento de lista de gasto, tarjeta de indicador y bloque de estado vacío.
