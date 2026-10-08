---
name: Nordic Warmth Personal Finance
version: 1.2.0
colors:
  surface: '#fdf8f6'
  surface-dim: '#ddd9d7'
  surface-bright: '#fdf8f6'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f7f3f0'
  surface-container: '#f2edeb'
  surface-container-high: '#ece7e5'
  surface-container-highest: '#e6e2df'
  on-surface: '#1c1b1a'
  on-surface-variant: '#58413d'
  inverse-surface: '#31302f'
  inverse-on-surface: '#f4f0ee'
  outline: '#8c716c'
  outline-variant: '#e0bfb9'
  surface-tint: '#ab3423'
  primary: '#a83221'
  on-primary: '#ffffff'
  primary-container: '#c94a36'
  on-primary-container: '#fffbff'
  inverse-primary: '#ffb4a7'
  secondary: '#29695c'
  on-secondary: '#ffffff'
  secondary-container: '#acecdc'
  on-secondary-container: '#2d6d60'
  tertiary: '#655956'
  on-tertiary: '#ffffff'
  tertiary-container: '#7f726e'
  on-tertiary-container: '#fffbff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdad4'
  primary-fixed-dim: '#ffb4a7'
  on-primary-fixed: '#400200'
  on-primary-fixed-variant: '#8a1c0e'
  secondary-fixed: '#afefdf'
  secondary-fixed-dim: '#93d3c3'
  on-secondary-fixed: '#00201a'
  on-secondary-fixed-variant: '#055045'
  tertiary-fixed: '#f0dfda'
  tertiary-fixed-dim: '#d3c3bf'
  on-tertiary-fixed: '#221a17'
  on-tertiary-fixed-variant: '#4f4441'
  background: '#fdf8f6'
  on-background: '#1c1b1a'
  surface-variant: '#e6e2df'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 34px
    fontWeight: '600'
    lineHeight: 42px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 26px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 26px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Inter
    fontSize: 17px
    fontWeight: '600'
    lineHeight: 22px
    letterSpacing: -0.005em
  body-lg:
    fontFamily: Inter
    fontSize: 17px
    fontWeight: '400'
    lineHeight: 24px
    letterSpacing: 0em
  body-md:
    fontFamily: Inter
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 22px
    letterSpacing: 0em
  body-sm:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
    letterSpacing: 0.01em
  numeric-hero:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 38px
    letterSpacing: -0.02em
  numeric-lg:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 26px
    letterSpacing: -0.01em
  numeric-md:
    fontFamily: Inter
    fontSize: 15px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0em
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 18px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.02em
  caption:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
    letterSpacing: 0.03em
rounded:
  DEFAULT: 0.25rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 1rem
  margin: 1.25rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

# 1. What this product is

A **personal expense tracker**. Mobile-first web app, also usable on desktop.
A single person logs what they spend, classifies it, and sees how much they have
spent this month and this year. That is the whole product.

## What it is NOT — never design any of this

This list exists because these features are common in finance apps and keep
getting invented. **None of them exist here. Do not design or include them under
any circumstance:**

- ❌ **Budgets.** No budget bars, no spending limits, no progress indicators, no
  "remaining this month", no budget status chips like "on track".
- ❌ **Savings, investments, net worth, financial goals.**
- ❌ **Income.** Every amount is an expense and is positive. Never show a green
  "money in" colour, never a `+` prefix, never a `-` minus sign.
- ❌ **Segmented period selectors** (Day / Week / Month / Year).
- ❌ **Recurring expenses, subscriptions, charge alerts.**
- ❌ **Charts or graphs of any kind.**
- ❌ **Bank cards, balances, bank connections.**
- ❌ **Notifications** and notification icons.
- ❌ **Bottom tab bar.** Navigation is the profile avatar and the floating button.
- ❌ **Dark mode.**
- ❌ **Trend indicators, merchant tags, frequent-search suggestions.**

If a screen seems to need something from this list, the screen is wrong.

---

# 2. Brand and tone

Contemporary Scandinavian minimalism applied to everyday personal finance.
Neither a clinical spreadsheet nor an aggressive trading terminal: the visual
language conveys calm, clarity and restraint.

- **Calm clarity.** Financial anxiety is reduced through generous whitespace and
  a disciplined reading order.
- **Warm tactility.** Warm linen neutrals. Never cold greys, never bluish whites.
- **Human pragmatism.** Direct, restrained communication. No gamification, no
  emoji, no exclamation marks.

Content is the hero. Figures read as easily as a well-printed receipt.

---

# 3. Colours and their intent

Token names follow Material 3. **What matters is not the name but the role.**
Use this table to decide which colour to apply:

| Role | Token | Value |
|---|---|---|
| App canvas | `surface` | `#fdf8f6` |
| Card surface | `surface-container-lowest` | `#ffffff` |
| Primary text | `on-surface` | `#1c1b1a` |
| **Secondary text and metadata** | `tertiary` | `#655956` |
| Primary action, focus, floating button | `primary` | `#a83221` |
| Primary action pressed state | `primary-container` | `#c94a36` |
| Tinted emphasis background, active chip | `primary-fixed` | `#ffdad4` |
| **Form field border** | `outline` | `#8c716c` |
| Dividers and separators | `surface-container` | `#f2edeb` |
| Category icon background | `surface-container` | `#f2edeb` |
| Category icon | `tertiary` | `#655956` |
| **Destructive: delete expense, delete account** | `error` | `#ba1a1a` |
| Destructive warning background | `error-container` | `#ffdad6` |
| Text on destructive warning | `on-error-container` | `#93000a` |
| Informational support | `secondary` | `#29695c` |

## Colour rules

**`tertiary` is the secondary text colour.** Not `on-surface-variant`, which is
unused in this product.

**`error` is strictly destructive.** Use it on the delete-expense button, the
delete-account button, and the warnings inside those dialogs. Never for form
validation errors, which are communicated with text and the focus border.

**There is no success colour for amounts.** All amounts are expenses and use
`on-surface`. A green "money in" colour has no meaning here.

**Never use `#E05A45` or any lighter coral.** The primary accent is `#a83221`.
A lighter coral fails contrast with white text on it.

**Do not highlight the first item in a list.** Every list row gets identical
treatment. Highlighting the most recent one suggests a selected state that does
not exist.

---

# 4. Typography

Inter throughout. Full scale is in the token block above.

## Numeric rules

- **Every numeric token uses `font-variant-numeric: tabular-nums`.** Without it
  the amounts in a list do not align and the figures jitter while scrolling.
- **Spanish currency format:** `1.234,56 €`. Dot for thousands, comma for
  decimals, non-breaking space before the symbol.
- Amounts are always positive. No `+`, no `-`.

## Numeric hierarchy

| Use | Token |
|---|---|
| Month figure on the dashboard | `display-lg` |
| Amount on expense detail and amount entry field | `numeric-hero` |
| Amount in a list row | `numeric-md` |
| Year figure, secondary | `numeric-md` in `tertiary` |

## Copy

- **All interface text is in SPANISH.** This is a Spanish-language product. Use
  natural, correct Spanish: "Añadir gasto", "Últimos gastos", "Guardar",
  "Cancelar", "Este mes", "Este año".
- **No ALL-CAPS labels.** Small labels use sentence case, not uppercase with
  letter-spacing.
- No exclamation marks.
- **No filler copy.** A subtitle that carries no information is noise. Do not
  invent taglines under headings.

---

# 5. Layout and spacing

Mobile-first architecture on a 4px baseline grid. Design at 390×844.

- **Screen margin:** 20px (`margin`) on both sides.
- **Section rhythm:** 32px (`space-xl`) between sections.
- **Card padding:** 24px (`space-lg`) for metric cards, 16px (`space-md`) for
  list rows.
- **Minimum list row height:** 56px.
- **Minimum touch target: 44×44px, no exceptions.** This includes the row action
  menu and any disabled control.
- Respect `env(safe-area-inset-*)` at top and bottom.

Mobile-first literally: unprefixed utilities apply to mobile, `sm:`, `md:` and
`lg:` add what changes on larger screens. Never the other way round.

---

# 6. Elevation

Depth comes from **tonal separation and very soft shadows**. No heavy shadows,
no bevels.

| Layer | Treatment |
|---|---|
| Canvas | `surface` `#fdf8f6` |
| Elevated card | `#ffffff` + `0 2px 8px -2px rgba(28,27,26,.03), 0 1px 2px rgba(28,27,26,.02)` |
| Floating and modal | `#ffffff` + `0 8px 24px -4px rgba(28,27,26,.06), 0 2px 6px -1px rgba(28,27,26,.03)` |
| Modal backdrop | `rgba(28,27,26,.35)` with 4px blur |

**Cards carry no border.** The shadow does the separating.

**This does not apply to form fields**, which need a visible boundary — see §8.

---

# 7. Shapes

| Element | Radius | Token |
|---|---|---|
| Cards, bottom sheets, dialogs | 12px | `rounded-xl` |
| Buttons, inputs, selects | 12px | `rounded-xl` |
| Chips, pills, avatars | full circle | `rounded-full` |
| Checkboxes | 4px | `rounded` |

Divider stroke: uniform 1px.

---

# 8. Components

## Buttons

| Variant | Background | Text | Notes |
|---|---|---|---|
| Primary | `primary` | `on-primary` | 48px tall, 12px radius. Pressed: `primary-container` |
| Secondary | `surface-container-lowest` | `on-surface` | Soft shadow, no border |
| Text | transparent | `tertiary` | Active: `on-surface` |
| Destructive | `error` | `on-error` | Delete expense and delete account only |

Full width on mobile.

## Floating action button

56px circle, `primary`, white plus icon. Fixed bottom right, 20px from the edge.
**It exists only on the dashboard** and its only purpose is adding an expense.

## Form fields and selects

- 48px tall, `surface-container-lowest` fill, 12px radius, 16px horizontal
  padding.
- **Border: `1px solid outline` (`#8c716c`).** A field whose only boundary were a
  very light line, or no line at all, is invisible against a white card and fails
  the non-text contrast requirement. This is the one place that departs from the
  borderless treatment, and it is deliberate.
- **Focus:** `1.5px solid primary` border, no glow.
- **Validation error:** `1.5px solid error` border plus a message in `body-sm`
  below the field, in `on-error-container`.
- **Disabled:** opacity 0.45 and not-allowed cursor. **The element stays visible,
  never hidden.** Do not go below 0.45 — at 0.3 it reads as broken, not disabled.
- **Amount entry:** `numeric-hero` typography, tabular figures, `€` as an
  integrated suffix. **No currency selector anywhere** — the currency comes from
  the user profile.

## Cascading category selects

Three stacked selects. The second is disabled until the first has a value, and
the third until the second does. Changing one level clears the levels below.
Levels 2 and 3 are labelled `opcional`.

**Use only the real categories listed in §10.**

## Metric card

`surface-container-lowest` fill, 12px radius, 24px padding, card shadow.
Contains the month total in `display-lg` and the year total in a secondary row
separated by a 1px divider.

## Expense list row

- Minimum 56px tall, 14px vertical and 16px horizontal padding.
- **Left:** 40px circle, `surface-container` background, icon in `tertiary`.
- **Middle:** description in `body-md` on `on-surface`, category below in
  `body-sm` on `tertiary`.
- **Right:** amount in `numeric-md`, right-aligned, in `on-surface`.
- **Far right:** a ⋮ action menu button, **44×44px**, opening the delete option.
  It must work with both cursor and finger.
- Rows separated by 1px `surface-container` dividers, inside a white rounded card.

## Chips and filter pills

Full pill, 8px 16px padding, 36px tall.

- **Default:** `surface-container-lowest` fill, `tertiary` text, `label-sm`.
- **Selected:** `primary-fixed` fill, `on-primary-fixed-variant` (`#8a1c0e`)
  text, weight 600. Do not use `primary` as the text colour here — it fails
  contrast against the tinted background.

## Modal dialog

Centred white card, 12px radius, 24px padding, modal shadow, dimmed blurred
backdrop.

- Title in `headline-sm`, body in `body-md` on `tertiary`.
- **Two buttons, always in the same order: secondary first (left or top), action
  second (right or bottom).** This is not an aesthetic preference: in a
  destructive dialog the irreversible action must **never** occupy the default
  position. The same order applies to all three dialogs, without exception.
- **The delete-account dialog carries more visual weight than the others:** more
  space, a warning block in `error-container` with text in `on-error-container`,
  and a mandatory password field. It is irreversible and that must be felt.

## Bottom sheet

For filters. 12px radius on the top corners only, centred drag handle, modal
shadow, dimmed backdrop.

## Empty state blocks

**Two distinct states that must not look alike:**

| State | When | Tone |
|---|---|---|
| **No expenses** | The person has just registered | A welcome. Illustration, warm message, prominent add button |
| **No matches** | Expenses exist but the filter or search returns none | A dead end. No illustration, short message, "Limpiar filtros" text button |

In the **no expenses** state, search and filters are shown **disabled, not
hidden**: reduced opacity (0.45) and no response to touch.

## Header

**One avatar only.** 44px, circular, `primary-fixed` background, initial in
`primary`. It opens the profile menu. Do not place a second avatar in a fixed
top bar.

---

# 9. Accessibility

- Normal text: 4.5:1. Large text and non-text elements: 3:1.
- Touch target: 44×44px.
- Every icon-only control carries an `aria-label`.
- Every actionable element is a real `<button>`, never a `<div>` with a click
  handler. This includes the profile avatar.
- **Focus must stay visible** when navigating by keyboard, not only on touch.

---

# 10. Iconography and categories

## Icons

**One system only: inline SVG, outline style.** Uniform 1.75px stroke, no fill,
rounded caps, 24×24 grid. **Do not load the Material Symbols icon font** — two
icon families in one product are visible, and an external font is an avoidable
network request.

Each category icon sits inside a 40px circle with a `surface-container`
background and the icon in `tertiary`.

## The eleven categories — use ONLY these

These are the real top-level categories of this product. **Never invent
categories, never rename them, never use any other.**

| Category (Spanish, exact) | Icon |
|---|---|
| Hogar | House |
| Alimentación | Shopping basket |
| Transporte | Bus |
| Cuidado personal | Scissors |
| Salud | Heart with pulse line |
| Ocio y cultura | Event ticket |
| Viajes y vacaciones | Aeroplane |
| Compras y servicios digitales | Parcel box |
| Educación y desarrollo | Graduation cap |
| Finanzas y seguros | Classical building with columns |
| Otros | Dashed circle |
| **Fallback icon** | **Receipt** |

Real second-level examples, for mockups only: Hogar → Vivienda, Suministros;
Alimentación → Supermercado, Restaurantes; Transporte → Transporte público,
Vehículo; Cuidado personal → Gimnasio y deporte.

**Do not use:** "Vivienda y suministros", "Movilidad y transporte", "Ocio y
bienestar", "Mercado local", "Productos ecológicos", "Comercio habitual", or any
tag/merchant filter. None of these exist.

The fallback icon is not decorative: it covers a category with no icon mapped,
so the list never breaks.
