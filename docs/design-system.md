# Chronicle design system

The token layer, written down. Values live in `src/app/globals.css`; this file
explains what each one is *for*, so a new component picks the right token instead
of inventing a value. The sheets are generated — open
`design-system/index.html`, or regenerate with `npm run design:sheets`.

Rules that are executable live in `src/design.test.ts` (9 guardrails). If this
document and that test disagree, the test wins and this file is wrong.

---

## 0. Two layers, one door

```
primitives   raw values, named for what they are        (#0c0d12, 0.75rem)
semantics    named for their role, what components use   (canvas, ink-muted)
```

A component may only use **semantic** tokens. A rebrand edits the `@theme` block
and nothing else. The one exception is poster artwork, where a title-derived
gradient is an image placeholder rather than UI chrome.

There is no `docs/design-system.md` in the singular sense — this is it. The older
`docs/design-audit.md` remains the record of the 2026-11-06 measurement pass.

---

## 1. Color

### Substrates

| Token | Value | Role |
|---|---|---|
| `canvas` | `#0c0d12` | page substrate |
| `surface` | `#14151f` | cards, panels |
| `surface-raised` | `#1b1c2b` | popovers, menus, chips above a surface |
| `surface-sunken` | `#090a0e` | wells: composers, inputs inside a panel |
| `surface-strong` | `#2a2a33` | media placeholders, progress tracks |
| `surface-soft` | `white / 6%` | translucent fill on any substrate |
| `surface-soft-hover` | `white / 12%` | the same, hovered |

Elevation is a substrate step, not a shadow: a popover sits on `surface-raised`,
not on `surface` with a bigger drop shadow.

### Selected and scrim — the two states that are not surfaces

| Token | Value | Role |
|---|---|---|
| `selected` | `#f4f4f5` | the **only** near-white fill: a selected chip, tab or season |
| `on-selected` | `#0c0d12` | label on `selected` (17.7:1) |
| `scrim-soft` | `black / 22%` | dialog backdrops, the lightest wash |
| `scrim` | `black / 60%` | badges and icon buttons over a poster |
| `scrim-strong` | `black / 75%` | primary controls over artwork |

Two rules, and both were bugs before they were rules:

- **`selected` is a state, never a substrate.** `bg-white` was used as a card fill
  in four places; that is what the `surface` ramp is for.
- **A scrim is for pixels you do not control.** Over a poster the contrast of the
  thing underneath is arbitrary, so a badge takes a near-opaque plate. A fill on a
  *known* surface takes `surface-soft` and must never be a scrim — three of these
  were mis-mapped during the migration and had to be reverted.

### Hairlines

| Token | Value | Role |
|---|---|---|
| `line` | `white / 10%` | decorative separation: row dividers, card edges |
| `line-strong` | `white / 18%` | hover and emphasis |
| `line-control` | `#6b6b74` | **the only border a form control may use** |
| `accent-line` | `accent / 35%` | accent-tinted chip and callout boundaries |

`line` is exempt from WCAG 1.4.11 by role — it measures ~1.1:1 on purpose, because
it is decoration. `line-control` is the control boundary and clears the 3:1 floor
on all three substrates: **3.68:1 on canvas, 3.44 on surface, 3.19 on raised**.
The raised figure is the one that matters, because that is where popover and menu
controls actually sit.

### Ink

| Token | On canvas | Role |
|---|---|---|
| `ink` | 17.66:1 | headings, primary body |
| `ink-secondary` | 13.13:1 | body on panels |
| `ink-muted` | 7.57:1 | secondary copy, metadata |
| `ink-subtle` | 6.06:1 | timestamps, captions, placeholders |
| `ink-disabled` | 3.68:1 | disabled only — never body text |

`ink-subtle` is the lowest text ratio in the system (5.26:1 on `surface-raised`).
Anything below it is not allowed to carry a sentence.

### Accent

| Token | Value | Role |
|---|---|---|
| `accent` | `#7c3aed` | filled controls — `on-accent` on top = 5.70:1 |
| `accent-bright` | `#8b5cf6` | hover state, gradient stops; never text |
| `accent-ink` | `#a78bfa` | accent text and icons on dark — 7.13:1 |
| `accent-strong` | `#a78bfa` | indicator fills: dots, bars, progress |
| `accent-tint` | `#ddd6fe` | text on an `accent-soft` fill |
| `accent-soft` | `accent / 14%` | tinted chip background |
| `on-accent` | `#ffffff` | the label on `accent` |

**`accent` is a fill; `accent-ink` is text.** They look interchangeable and are
not: `accent` as a glyph on the canvas is 1.1:1. `accent-strong` and `accent-ink`
share a hex today but carry different jobs, so a future palette change can move
one without silently repainting the other.

**The fill pairing is `text-on-accent`, not `text-ink`.** `text-ink` on `accent`
measures 5.18:1 — it passes, which is exactly why 19 sites had drifted to it
without anyone noticing. `on-accent` is 5.70:1 and is the documented pair.

**`accent-bright` shadows are gone.** A filled primary control casts
`shadow-glow`, one token, instead of the `shadow-lg shadow-accent/25` pair that
12 call sites retyped with three different alphas.

### Status

| Token | On canvas | Soft companion | Meaning |
|---|---|---|---|
| `success` | 10.10:1 | `success-soft` 12% | done, added, live |
| `warning` | 13.46:1 | `warning-soft` 12% | caution, pending, upcoming |
| `danger` | 7.21:1 | `danger-soft` 12% | destructive, failed, dropped |
| `info` | 6.51:1 | `info-soft` 12% | neutral information |
| `rating` | 11.63:1 | — | stars only |
| `focus` | 7.13:1 | — | the `:focus-visible` outline |

One recipe for every status chip: `border-{status}/30 bg-{status}-soft
text-{status}`, and always paired with a word or an icon. **Never colour alone.**

### Retired

`--color-primary`, `--color-primary-dark`, `--color-secondary`,
`--color-secondary-dark` are **removed**. They were migration aliases: `primary`
mapped to `accent`, but `secondary` was `#6366f1` — a live indigo that sat outside
the palette and supplied the second stop of every "violet & indigo" gradient. Six
components were painting an unowned hue. Indicator fills are `accent-strong`;
gradients mix `accent` with `accent-bright`.

---

## 2. Typography

One family, `Plus Jakarta Sans`, via `--font-sans` and `--font-display` (the same
face — the display alias exists so a future editorial direction is a one-line
change). `JetBrains Mono` is for episode codes, dates and counts only.

### Scale

| Step | Size | Line height | Tracking | Use |
|---|---|---|---|---|
| `text-micro` | 11px | 1.15 | +0.02em | chips, counters, uppercase labels |
| `text-xs` | 12px | 1.33 | — | metadata, dense UI text |
| `text-sm` | 14px | 1.43 | — | body in panels |
| `text-base` | 16px | 1.5 | — | body, form inputs (prevents iOS zoom) |
| `text-lg` | 18px | 1.56 | — | section lead |
| `text-xl` | 20px | 1.4 | — | card titles |
| `text-2xl` | 24px | 1.33 | −0.02em | sub-sections |
| `text-3xl` | 30px | 1.2 | −0.02em | profile and detail headings |
| `text-4xl` | 36px | 1.11 | −0.02em | display lines |
| `text-5xl` | 48px | 1 | −0.02em | the one hero on a Decide surface |

`text-micro` is the **only** custom *utility* size — 11px exists because
9/10/11/13px were in use across 97 sites. Every other step is stock Tailwind.

### Page rank

One token owns every page title, and it is consumed only through `PageShell`:

| Token | Size | At ≥640px | Use |
|---|---|---|---|
| `text-page` | 24px | 30px | every route's `h1` |

Applied by `.page-title` in `globals.css`, because a static `@theme` token cannot
change at a breakpoint. Before it existed the app used **five** sizes for this one
rank (48 / 30 / 24 / none), and `/library` had no `h1` at all.

**The dashboard is the one exception, and it is an exception of composition rather
than rank.** `DashboardHero` renders its own display headline
(`text-4xl → text-5xl → text-6xl`, 36 → 48 → 60px) *inside* the hero panel, and the
route tells the shell so with `ownsHeading`. The shell then renders no title block
at all, and `pageContract.test.ts` asserts exactly one route declares the flag.
There is no `variant="hero"` any more: the second title rank existed only to give
the dashboard a bigger block of the same shape, and a hero that is a title block
with a card under it is still a title block.

### Named registers

| Token | Value | Use |
|---|---|---|
| `leading-heading` | 1.1 | display lines |
| `leading-body` | 1.7 | paragraphs that must be read |
| `tracking-display` | −0.02em | headings 24px and up |
| `tracking-compact` | −0.01em | compact labels and pills |
| `tracking-label` | +0.08em | uppercase micro labels |

`tracking-tight` stays **Tailwind's** −0.025em. Redefining it would have restyled
32 sites silently; the named step is `tracking-compact` instead.

### Rules

- `text-micro` is never a paragraph. Uppercase micro always takes tracking.
- Body copy is never condensed, never uppercase.
- One display-size line per screen. Two is a wall.

---

## 3. Spacing

The rhythm is Tailwind's 4px scale (`p-1` = 4px … `p-24` = 96px). Above it sit
three semantic gutters, so a page, a section and a card cannot drift to three
different paddings:

| Token | Value | Use |
|---|---|---|
| `spacing-gutter` | 24px | between sections on a page |
| `spacing-stack` | 12px | between items in a list or stack |
| `spacing-inset` | 20px | inside a card |

**Page width is declared once**, in `app/(main)/layout.tsx`
(`mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8`), and the header's inner row
repeats that gutter. A page inside it declares no `mx-auto`, `w-full` or
`max-w-*` of its own — adding one double-pads and desynchronises it from the
header.

### Control heights

| Token | Value | Use |
|---|---|---|
| `size-control-sm` | 32px | dense toolbars, icon-only buttons (mouse only) |
| `size-control` | 40px | desktop buttons and inputs |
| `size-control-lg` | 44px | **the touch floor** — used on mobile |

**These tokens are heights only through `@utility`.** Tailwind v4's `--size-*`
namespace feeds the `size-*` utility (width *and* height), not `h-*`, so
`h-control` emitted nothing until `globals.css` declared
`@utility h-control-sm|h-control|h-control-lg`. Write `h-control`, never
`h-[40px]`; `Input`'s `sm|md|lg` sizes are exactly these three.

44px is a floor, not a preference: an interactive element under 44px at a 390px
viewport is a touch-target failure. The one deliberate exception is `BackButton`
at 32px, because six unmigrated routes render it and restyling it would leak the
change into them.

---

## 4. Radius

Four steps, four jobs. A new radius is a token change, not a utility — four
`rounded-[20px]` had appeared before the pass folded them in.

| Token | Value | Use |
|---|---|---|
| `radius-xs` | 8px | inner tiles, inputs inside a card, small controls |
| `radius-control` | 12px | buttons, inputs, selects |
| `radius-card` | 16px | cards, panels, dialogs |
| `radius-pill` | 9999px | badges, pills, avatars, and anything fully round |

**Roundness is radius ÷ the smaller dimension.** A 12px radius on a 40px control
is 0.30 and reads soft; the same 12px on a 200px panel is 0.06 and reads square.
That is why one scale serves both.

**Round the chrome, not the data.** Progress rails, chart bars and tick marks stay
near-square — a pill on a 14px-wide bar erases the reading.

---

## 5. Borders

| Width | Use |
|---|---|
| `border` (1px) | separates surfaces — the default |
| `border-b` (1px) | section divider, tab rail |
| `border-b-2` / `border-l-2` | marks a **selected** edge — the underline under an active tab is the only place width carries meaning |

A taller hairline is not a stronger border. If a surface needs more separation,
change its substrate (`surface` → `surface-raised`), not the border width.

---

## 6. Elevation

| Token | Use |
|---|---|
| `shadow-card` | cards and panels |
| `shadow-panel` | large shells, sticky header, modals |
| `shadow-popover` | menus, popovers, the notification panel |
| `shadow-glow` | a filled primary control — a violet cast, not a drop |

`.glass-card` and `.glass-panel` **include** `card` / `panel`. Putting a
`shadow-*` utility beside them is dead weight: the unlayered class wins the
cascade, which was measured (a `glass-card shadow-2xl` resolves to `shadow-card`)
and was true at 23 of the 61 shadow sites before this pass.

Elevation is optional. Most surfaces separate with a hairline and no shadow at all.

---

## 7. Motion

| Token | Value |
|---|---|
| `ease-out-expo` | `cubic-bezier(0.16, 1, 0.3, 1)` |
| `duration-fast` | 150ms |
| `duration-base` | 250ms |

Transition **colour and transform**, never `all` — `transition-all` was 39 sites
and it silently animated layout properties nobody asked to move, which is also a
measurement hazard (a transition returns its starting colour to `getComputedStyle`).

Every non-trivial animation is disabled under `prefers-reduced-motion`. The global
block handles duration, iteration and scroll behaviour; `.glass-card-interactive`
and `.apple-pill-btn` additionally drop their transforms.

---

## 8. Elevation of state, not decoration

Every interactive element has four states and all four are required:

| State | Treatment |
|---|---|
| rest | the component's own fill and boundary |
| hover | `surface-soft-hover` fill, or `line-strong` / `line-control` boundary |
| focus-visible | 2px `focus` outline, 2px offset — global, never removed |
| disabled | `opacity-50`, `cursor-not-allowed`, and no hover response |

`focus:outline-none` without a `focus-visible:` replacement fails the build.

---

## 9. Pages

Every route renders through `PageShell` (signed-in) or `AuthShell` (signed-out).
That is the layer that was missing until 2026-11-26 — `src/shared/ui` had every
primitive except the one that made pages look related, so twelve routes chose
their own title element, size, rhythm, width and back-link rule.

`PageShell` owns:

| Concern | Rule |
|---|---|
| Heading | the page's **only** `h1`; a body containing one throws |
| Title rank | one rank, 24→30px |
| Rhythm | one stack: 24px mobile, 32px from `md` |
| Entry motion | `animate-fade-in` lives here, so timing cannot drift |
| Back link | optional, and must name the real parent (`pageBackLink`) |
| Eyebrow / description / actions | optional slots, one line each |
| `ownsHeading` | one route only: the shell steps aside and the body renders the `h1` |

`ownsHeading` is the escape hatch for a **composed** opening rather than a title
block. The dashboard's hero owns artwork, headline and figures on one surface, so
its `h1` cannot sit above that surface. The flag is not a licence: exactly one
route may declare it, and `pageContract.test.ts` resolves rendered components
transitively to prove that route actually renders a heading.

It deliberately does **not** own horizontal padding or the max width — that is
`(main)/layout.tsx`, declared once. A page adding its own `mx-auto`/`max-w-*`
double-pads and desynchronises from the header.

Enforced by `src/pageContract.test.ts` (7 static rules) and
`npm run design:audit` (the live DOM: `h1` count, computed title size, first-gap
px at 1440 and 390, back-link target, overflow).

## 10. Components

The sheet (`design-system/index.html`, section 07) renders every specimen from
real markup. The recipes:

| Component | Recipe |
|---|---|
| Primary action | `rounded-control min-h-11 bg-accent px-5 text-xs font-bold text-on-accent shadow-glow hover:bg-accent-bright` |
| Secondary | `rounded-control min-h-11 border border-line-control text-ink-secondary hover:border-line-strong hover:bg-surface-soft` |
| Destructive | `border-danger/40 text-danger hover:bg-danger-soft` — never a solid red fill, **except** the confirm dialog's confirm button (`bg-danger text-canvas`), where the dialog is already the decision |
| Text field | `shared/ui/Input` — `radius-control`, `line-control` boundary, `variant` / `size` / `prefix` / `suffix` / `invalid` |
| Multi-line field | `shared/ui/Textarea` — the same `.input-box` family; height follows `rows`, only padding comes from `size` |
| Status label | `shared/ui/StatusBadge` — `rounded-xs border px-2 py-0.5 text-micro` + soft fill + dot + a word |
| Status change | `shared/ui/StatusChange` — a hairline frame at `rounded-control` around 32px rectangular segments; the active one takes the selected fill; derived states stay visible, disabled |
| Tabs | `shared/ui/Tabs` — a label on a hairline, `border-b-2 border-accent-strong` when active, never a pill row; `TabNav` is the same strip for links |
| Menu | `shared/ui/Dropdown` — a trigger plus a `surface-raised` panel at `rounded-card`, one `rounded-xs` row per action, `shadow-popover`, danger tone for the destructive row |
| Watch question | an episode's scope dialog — glass panel, two option rows (the accent row is the wider scope), a quiet Cancel; it asks, it does not confirm a destructive act |
| Back control | `shared/ui/BackButton` — `glass-card` + `border-line` (the episode-card surface) at `rounded-control`, chevron in accent ink, the destination named |
| Selected control | `bg-selected text-on-selected font-bold shadow-card` |
| Card | `.glass-card rounded-card border border-line` — no extra `shadow-*` |
| Poster tile | `aspect-2/3 rounded-card border border-line`, caption **below** the art, badges on `scrim` |

### `StatusBadge` and `Tabs`: the two shapes that were pills

Both were being redrawn per surface — four status chips and two tab strips, each
with its own radius and fill. They are now shared primitives, and the rule is the
same for both: **a status is a label, not a button, and a tab is a label on a
panel, not a pill.**

- `StatusBadge` is `rounded-xs`, carries a dot by default (status is never colour
  alone), and takes one of six tones from `STATUS_TONE_STYLES`. `dot={false}` is
  for the rare case where the word already carries the state.
- `Tabs` owns the WAI-ARIA tabs behaviour as well as the look: roving tabindex,
  arrows wrap, Home/End jump, selection follows focus. A caller passes items and
  an `onChange`; it cannot accidentally ship a keyboard-inert tab strip.
- `StatusChange` is the set of states *one item* can be in (Watching, Plan to
  Watch, Completed, Dropped): one hairline frame, 32px rectangular segments, the
  current state on the selected fill. States derived from watching stay in the set
  but are disabled, because the set is the truth even where it is not editable. The
  control is sized by its words, so it stays light in a header and lets five
  library filters sit on one toolbar line.
- `Dropdown` is every menu: a trigger the caller draws (a 32px icon button in a page
  header, a labelled control in a toolbar) over a `surface-raised` panel with one
  `rounded-xs` row per action. It owns the behaviour a per-surface menu kept
  forgetting — first row focused on open, arrows/Home/End, Escape back to the
  trigger, Tab and outside-click closing, `aria-haspopup`/`aria-expanded`/`role="menu"`
  — and the `danger` tone is the only place a red row appears.


### `Input`: the field, and why its defaults are not utilities

`src/shared/ui/Input.tsx` is the one text field. Two behaviours there are load
bearing and were both measured rather than reasoned about:

- **`className` must be able to override the box.** It could not while the box's
  fill and boundary were utilities: Tailwind resolves two conflicting utilities by
  its own internal sort order, never by the order they appear in the attribute, so
  `bg-accent-soft` appended to a box already carrying `bg-surface-sunken` measured
  **sunken** — with the class present and no warning. The box's defaults therefore
  live in `@layer components` (`.input-box`, `.input-box--default|raised|soft`,
  `.input-box--sm|md|lg`, `.input-box--invalid`); a utilities-layer class always
  outranks a components-layer rule, so a caller's override wins by construction.
- **The control-height tokens need `@utility`.** `--size-control*` are `@theme`
  tokens, and v4's `--size-*` namespace feeds the `size-*` utility (width *and*
  height) — not `h-*`. `h-control` emitted nothing at all. Three `@utility` rules
  in `globals.css` are what make `h-control-sm|h-control|h-control-lg` real, and
  they support variants (`sm:h-control`).

The field has no pill shape: `radius-control` on a 40px box is 0.30 roundness,
which is the soft end of the scale. A pill is a badge/avatar shape.

### The gallery is a route, not a document

`/design-system` (`src/app/(main)/design-system/`) is the living guide: it mounts
the real primitives with every variant they declare, so a component that no longer
compiles cannot leave a gallery showing an old shape. It complements rather than
duplicates the other two artefacts:

| Artefact | Owns |
|---|---|
| `design-system/index.html` | the **token** sheet: palette, measured contrast, type, spacing (generated, staleness-tested) |
| `docs/design-system.md` | the written contract: what each token is for |
| `/design-system` | the **components**, mounted and interactive, with every variant |

Its specimen copy and variant lists sit in `constants.ts` and `types.ts` there;
each page section is its own one-component file. `showcase.test.tsx` fails when a
component's variant axis grows a value the gallery does not mount. A specimen with
an `onClick` must be a client leaf (`ShowcaseToast`): the route is a Server
Component, and a function cannot cross that boundary — the first version fell to
the error boundary in the browser while every unit test passed.

The reusable pieces are React components in `src/shared/ui` — `ActionButton`,
`Input`, `EmptyState`, `ErrorState`, `Skeleton`, `Avatar`, `BackButton`, `AppToast`,
`MediaPosterImage`. Compose those rather than inventing a `.btn` class: Tailwind
v4 emits nothing for a class it cannot resolve, so a typo'd `bg-surface-soft`
renders unstyled with no error at all.

`ErrorState` takes `headingLevel` (`'h1'` default, `'h2'` when embedded). Its home
is `error.tsx`, where it replaces the body and its title *is* the page heading;
embedded in a page that already has one, an `h1` ships two headings.

---

## 11. What is enforced

`src/design.test.ts` fails the build on:

1. an arbitrary type size (`text-[11px]`)
2. a raw palette family (`bg-zinc-800`, `text-violet-400`)
3. a raw hex in a component
4. a radius outside `xs | control | card | pill`
5. `focus:outline-none` with no `focus-visible:` / `focus-within:` replacement
6. a raw `black`/`white` fill (`bg-white`, `bg-black/60`)
7. a Tailwind shadow step (`shadow-2xl`, `shadow-inner`)
8. the removed `primary` / `secondary` aliases
9. a form control bounded by `border-line` instead of `border-line-control`

Each rule carries a **negative control** in its history: the bug was reintroduced
and the suite was confirmed to fail. A guardrail that cannot fail certifies the
bug as covered — two of these nine were vacuous on their first draft.

---

## 12. Open decisions

- **Light theme.** `color-scheme: dark` only. A light theme needs a second token
  block and an override of every substrate; not attempted.
- **`.glass-*` classes.** Frosted fill plus blur is the shipped identity and is
  used across dashboard, library and search. Whether it survives is a product
  decision, not a token one — the tokens already separate "surface" from
  "frosted surface", so removing glass is a class change, not a repaint.
- **`--font-display` repeats `--font-sans`.** Kept as a separate token so an
  editorial direction is one line, but today they are the same face.
