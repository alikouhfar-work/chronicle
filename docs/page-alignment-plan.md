# Page alignment plan — making every page follow the design system

Written 2026-11-26. Input: a live measurement of all 12 routes at 1440, plus the
token layer from `docs/design-system.md`.

The complaint is accurate and the cause is specific: **there is no page shell.**
`src/shared/ui` ships `ActionButton`, `Avatar`, `BackButton`, `EmptyState`,
`ErrorState`, `MediaPosterImage`, `Skeleton` — every primitive except the one that
actually makes pages look related. So each of the 12 routes re-invents its own
title, its own vertical rhythm, its own width, and its own idea of whether a back
link belongs. The token layer is consistent; the *page layer* never got built.

This plan builds that missing layer, then moves the routes onto it in five phases.
Nothing here proposes a new visual direction — every value already exists in
`globals.css`.

---

## 1. What the measurement found

### 1.1 The page title has five different recipes

| Page | Element | Size | Weight |
|---|---|---|---|
| `/` (dashboard) | `h2` | 48px | 800 |
| `/library` | `h2` | 30px | 800 |
| `/search` | `h2` | 30px | 800 |
| `/person/[id]` | `h2` | 30px | 800 |
| `/user/[username]` | `h1` | 30px | 800 |
| `/settings/profile` | `h1` | 24px | 800 |
| `/notes` | `h1` | 24px | 800 |
| `/library/movie/550` | `h2` | 30px | 800 |
| `/login`, `/signup` | *no heading at all* | — | — |

Three sizes for one rank, and only four of the nine use an `h1`. A screen reader
user gets a different document outline on every page, and `/library` has **no `h1`
on it at all**.

### 1.2 `/settings/profile` has two `h1`s

`"Profile"` (the page title) and `"Guest"` (the identity header). Two top-level
headings in one document is an accessibility defect, not a style preference. The
second one is an identity block and should be a `p` or `h2`.

### 1.3 Vertical rhythm is per-page

```
/                       space-y-10   (40px between blocks)
/library, /search,      space-y-8    (32px)
/notes, /settings,
/user
episode page            space-y-6    (24px)
```

Three different page rhythms with no rule behind the choice.

### 1.4 Back links are ad-hoc, and lie

5 of 12 pages render a back link; the other 7 do not. All five say **"Back to
dashboard"** — including `/notes`, `/settings/profile`, `/user/demo` and the
episode page, where the dashboard is not where you came from.

### 1.5 Reading width is six different answers

`max-w-3xl` (episode), `max-w-2xl` (settings), `max-w-xl` (notes), and no
constraint at all on dashboard/library/search/person — which rely on the layout's
`max-w-7xl` and so run 1272px wide at 1440 with no measure limit on prose.

### 1.6 Auth pages live inside the app chrome with no identity

`/login` and `/signup` render inside the full `(main)` layout — header nav, ambient
glow, footer — with **no heading element at all**. They are the first screens a new
user sees and they are the least identified.

---

## 2. The contract this plan implements

`PageShell` becomes the only way a page enters the document. It renders:

```
[ back link ]            optional — and must name the real parent
[ eyebrow ]              optional — text-micro uppercase, one line
[ h1 title ]             REQUIRED — exactly one per page
[ description ]          optional — measured, max 68ch
[ actions slot ]         optional — right-aligned on desktop, stacked on mobile
─────────────────────────
children                 the page body, in one vertical stack
```

Rules, all enforceable:

1. **Exactly one `h1` per page**, and it comes from `PageShell`. A page may not
   render its own.
2. **Two title scales, not five.** `default` (24 → 30px responsive) and `hero`
   (36 → 48px), for the dashboard only. Any third size is a bug.
3. **One page rhythm**: `--spacing-gutter` (24px) between blocks on mobile, 32px
   from `md`. Pages no longer choose their own `space-y-*`.
4. **A back link names its destination.** `Back to the show`, `Back to Library`,
   `Back to dashboard`. Never a default. A page with no obvious parent has none.
5. **One reading width.** Body prose inside a shell caps at `68ch`; a page that is
   a grid (library, dashboard) passes `width="wide"`.
6. **No page renders `animate-fade-in` itself** — the shell owns the entry
   transition, so the timing cannot drift per page.
7. **Auth pages get their own shell** (`AuthShell` already exists) with an `h1`,
   and out of the app chrome.

---

## 3. Phases

Each phase is independently shippable and independently verifiable. A phase is not
done until `npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run build` are green
**and** the geometry audit prints the expected shape.

### Phase 0 — Build the missing primitive (size: M)

Nothing else can start until pages have something to align to.

| Work | File |
|---|---|
| `PageShell` component | `src/shared/ui/PageShell.tsx` |
| Its prop types | `src/shared/types/pageShell.ts` |
| Back-link label helper (parent-aware) | `src/shared/lib/pageBackLink.ts` |
| Title scale tokens | `src/app/globals.css` — `--text-page`, `--text-hero`, `--leading-page` |
| Colocated tests | `src/shared/ui/pageShell.test.tsx` |

Acceptance:

- `PageShell` renders one `h1`, and a test asserts a second `h1` is impossible
  (children are rendered in a slot that a test walks looking for `h1`)
- `variant="hero"` produces 48px at desktop, `default` produces 30px
- the back link renders nothing when no `back` prop is passed
- the entry animation is applied by the shell, not the page

Gate: `tsc`, `lint`, `test` green. No route changes yet, so nothing can regress.

**Why first:** every later phase is a mechanical swap. Without it, phases 1–4 are
twelve independent redesigns and the drift comes straight back.

---

### Phase 1 — The five list pages (size: S)

Lowest risk, highest visible payoff. These pages are already structurally simple.

| Page | Change |
|---|---|
| `(main)/(dashboard)/page.tsx` | wrap in shell, `variant="hero"`, drop `space-y-10` |
| `(main)/library/page.tsx` | wrap, drop `space-y-8`; the `h2` inside `LibraryHeader` becomes the shell title |
| `(main)/search/page.tsx` | wrap; `SearchHeader`'s `h2` becomes the shell title |
| `(main)/notes/page.tsx` | wrap; its own `h1` moves into the shell |
| `(main)/person/[id]/page.tsx` | wrap; `PersonDetailsHero`'s `h2` becomes the shell title |

Acceptance:

- all five render exactly one `h1`, at the same computed size
- the gap between the first two blocks measures 32px on all five at 1440, 24px at 390
- the dashboard keeps its 48px hero and nothing else gains one

Gate: full suite + geometry audit across the five.

---

### Phase 2 — The three detail pages (size: M)

These have real internal structure, so the shell is additive rather than a
replacement.

| Page | Change |
|---|---|
| `(main)/library/[...slug]/page.tsx` | shell with title from TMDB; `back` → Library |
| `(main)/search/[mediaType]/[id]/page.tsx` | shell; `back` → Search |
| `(main)/library/tv/[id]/episode/[episodeId]/page.tsx` | shell; `back` → the show, not the dashboard |

Acceptance:

- each has one `h1`
- the episode page's back link reads `Back to {show name}` and points at the show
- prose caps at 68ch; the art stays full width via `width="wide"`

Gate: full suite + audit. Specifically check the episode page at 390 — it is the
densest layout in the app.

---

### Phase 3 — Settings and profile (size: M)

The phase that fixes the real accessibility defect.

| Page | Change |
|---|---|
| `(main)/settings/profile/page.tsx` | shell renders the `h1`; `ProfileSettingsHeader`'s `"Guest"` demotes to a `p` |
| `(main)/user/[username]/page.tsx` | shell; identity block's name demotes from `h1` to `h2` styling |

Acceptance:

- `/settings/profile` and `/user/demo` each contain **exactly one `h1`** (currently 2 and 1)
- section headings run `h2` → `h3` with no skipped level
- the section list (`Public handle`, `Who can see your library`, …) is unchanged visually

Gate: full suite + an outline assertion (`h1` → `h2` → `h3`, no skips) on both routes.

---

### Phase 4 — Auth pages (size: S)

| Page | Change |
|---|---|
| `login/page.tsx` | move to `AuthShell`, add an `h1`, drop the app footer |
| `signup/page.tsx` | same |

Acceptance:

- both render one `h1`
- neither renders the main header nav
- both keep the existing `AuthShell` visual treatment — only identity and chrome change

Gate: full suite + a signed-out screenshot check at 390 and 1440.

---

### Phase 5 — Lock it down (size: S)

Without this, the drift returns within a month — it always has.

| Work | File |
|---|---|
| Page-contract guardrails | `src/pageContract.test.ts` |
| Geometry audit script | `scripts/auditPages.mjs` (`npm run design:audit`) |
| Components sheet gains the page shell recipe | `scripts/buildDesignSheets.mjs` |
| Docs | `docs/design-system.md` §9, `SKILL.md` |

Guardrails:

1. every `page.tsx` under `src/app` imports `PageShell` or `AuthShell`
2. no `page.tsx` contains `animate-fade-in` or `space-y-` on its root element
3. no `page.tsx` contains `<h1` — the shell owns it
4. exactly one `h1` per rendered route (the audit checks the live DOM)

`npm run design:audit` prints a table of every route: `h1` count, title size,
first-gap px at 1440/390, back-link target. It is the thing that proves "all pages
fit" instead of asserting it.

---

## 4. Definition of aligned

A route is aligned when the audit shows:

```
route                  h1  title  gap1440  gap390  back
/                       1   48px     32       24     —
/library                1   30px     32       24     —
/search                 1   30px     32       24     —
/notes                  1   30px     32       24     dashboard
/person/[id]            1   30px     32       24     —
/settings/profile       1   30px     32       24     dashboard
/user/[username]        1   30px     32       24     dashboard
/library/[type]/[id]    1   30px     32       24     Library
/search/[type]/[id]     1   30px     32       24     Search
/…/episode/[id]         1   30px     32       24     {show}
/login                  1   30px     32       24     —
/signup                 1   30px     32       24     —
```

Every column identical except the two that are *allowed* to differ: the dashboard's
hero size and each page's real parent.

---

## 5. Sequencing and risk

| Phase | Risk | Why |
|---|---|---|
| 0 | none | additive, no route touched |
| 1 | low | five simple pages, easily diffed |
| 2 | medium | detail pages have TMDB-dependent layout; verify with a real poster and a missing poster |
| 3 | medium | touches the profile surfaces just redesigned; the `h1` demotion changes styling |
| 4 | low | two pages, no data |
| 5 | none | tests and docs only |

Phase 0 is the whole plan. Everything after it is mechanical, and if the sequence
has to stop early, stopping after Phase 1 still leaves five pages consistent.

**Not in scope:** any change to colour, glass, elevation, radius or the type scale
itself. This plan uses only tokens that already exist, plus three type steps that
are currently unowned (the three competing page-title sizes).
