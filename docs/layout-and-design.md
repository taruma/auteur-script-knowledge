# Website Layout & Visual Design Reference

This document is the single source of truth for the **Auteur Script Knowledge Base** website's visual design system, 3-column layout shell, width containers, study stylesheets, Quarto overrides, and upgrade/troubleshooting checks.

> **Scope note:** This is an internal maintainer guide (alongside `docs/auteur-card-guide.md`), outside `_quarto.yml`'s public site build. It applies to the **Quarto website track** (`v1.1.0+`), independent of the **Auteur Script specification** (`v0.4.0`).

---

## 1. File & Ownership Map

| Layer | File(s) | Ownership |
|---|---|---|
| **Brand & Fonts** | `_brand.yml` | Single source for brand mark/wordmark SVGs, semantic palette, and Google Fonts (`Newsreader`, `Inter`, `JetBrains Mono`). |
| **Theme Tokens** | `styles/theme-light.scss`, `styles/theme-dark.scss` | Warm Paper light (`cosmo`) and Cinema Charcoal dark (`darkly`) Bootstrap defaults + `--as-*` CSS custom properties. |
| **3-Column Shell & Widths** | `styles/layout.css` | Desktop grid tracks, `--as-*` layout dimensions, collapsible rail states, `.study-outset`, `.study-wide`, legacy `.eval-wide`, and right-rail `VIEW` control styling. |
| **Global Chrome & Tables** | `styles/base.css` | Typography scale, pinned bracketed navbar, breadcrumbs, ruled flat tables, left-aligned `.quarto-float-tbl` fix, callouts, MathJax overflow, scrollbars, search modal, and footer. |
| **Editorial Components** | `styles/components.css` | Homepage monograph cover (`.book-edition`), tabsets, reading-path index, pillar cards, and pipeline banner. |
| **Inline Media** | `styles/media.css` | `.auteur-card` / `footage` player wrappers and overlays. |
| **Rail Runtime Behavior** | `styles/sidebar-toggle.html` | `--as-header-h` `ResizeObserver`, `localStorage` collapse state (`as-sidebar-collapsed`, `as-toc-collapsed`), edge collapse/reopen tabs, and contextual `VIEW` controls. |
| **Shared Study Primitives** | `research/studies/assets/study.css` | Opt-in paper chrome for new studies/essays (`.study-meta-grid`, `.study-disclosure`, `.study-abstract`). Zero charts, KPIs, or JS. |
| **Legacy Evaluation Study** | `research/studies/assets/eval.css`, `eval-interactive.js` | Scoped strictly to `grocery-run-seedance-eval.qmd` (Okabe–Ito SVG charts, KPI cards, tooltips, moment inspector, lightbox). Keep isolated. |
| ***You, Everywhere* Study Components** | `research/studies/assets/you-everywhere.css`, `assets/ye/*.js`, `assets/ye-data/*.json` | Scoped strictly to `you-everywhere-part-1.qmd` and `you-everywhere-part-2.qmd` (borderless Run Card + `Inspect` modal, feature-flagged interactive arithmetic grid, evidence plates). See `docs/you-everywhere-components.md`. |

Do **not** add a `grid:` block back to `_quarto.yml` expecting it to control desktop widths, and do **not** duplicate pixel `max-width` values inside study or component CSS — always reference the CSS custom properties from `styles/layout.css`.

---

## 2. Color & Typography Tokens

### Fonts (declared in `_brand.yml`)

- **Headings / Monograph / Abstract (`--as-font-serif`):** `Newsreader` (optical sizing, `400`–`700`, normal/italic; default heading weight `500`).
- **UI & Body (`--as-font-sans`):** `Inter` (`300`–`700`; body `1rem` / `1.68` line height).
- **Syntax, Cues & Addresses (`--as-font-mono`):** `JetBrains Mono` (`400`–`600`, `0.86em`).

### Theme parity

| Token | Light (`Warm Paper`) | Dark (`Cinema Charcoal`) | Role |
|---|---|---|---|
| `--as-bg` | `#faf9f6` | `#161614` | Page background (with subtle radial wash + grain) |
| `--as-sidebar-bg` | `#f6f4ee` | `#1a1a17` | Left navigation rail tint |
| `--as-surface` | `#f4f1ea` | `#1e1e1b` | Subtle cards, metadata grid, code blocks |
| `--as-border` | `#e5e0d5` | `#2f2e29` | Hairline rules and dividers |
| `--as-border-strong` | `#d4cdc0` | `#43413b` | Stronger hairlines (table rules, abstract borders) |
| `--as-ink` | `#1f1f1c` | `#eae6de` | Primary text |
| `--as-muted` | `#5e5b54` | `#a8a399` | Captions, labels, metadata, inactive TOC |
| `--as-accent` | `#9e3a20` | `#e08265` | Links, active brackets, terracotta accents |

Evaluation charts inside `eval.css` preserve the **Okabe–Ito** colorblind-safe palette (`--ev-t1`, `--ev-t2`, `--ev-t3`, `--ev-pass`, `--ev-partial`, `--ev-fail`) paired with redundant shapes/textures.

---

## 3. Desktop 3-Column Shell & Dimension Tokens

All dimension tokens live in `:root` inside `styles/layout.css`:

| Token | Desktop (`>= 1200px`) | Compact Desktop (`992px–1199.98px`) | Role |
|---|---|---|---|
| `--as-left-w` | `260px` | `225px` | Left navigation rail width (`0px` when collapsed) |
| `--as-right-w` | `240px` | `210px` | Right TOC / `VIEW` rail width (`0px` when collapsed) |
| `--as-body-w` | `760px` | `760px` | Default prose, compact tables, captions |
| `--as-media-w` | `1000px` | `1000px` | Medium tier (`.study-outset`, charts, landscape `.auteur-card` frame) |
| `--as-wide-w` | `1360px` | `1360px` | Extra-wide tier (`.study-wide`, legacy `.eval-wide`) |

### Grid & rail behavior

- `body.docked #quarto-content.page-columns` uses a 3-track grid:
  `var(--as-left-w) | minmax(0, 1fr) | var(--as-right-w)`.
- Prose elements (`--as-body-w` / `760px`) are centered cleanly through **5 nested `<section>` levels** (`##` through `######`) so deep run beats (`#####`) never expand to `1000px`.
- Both hairline vertical dividers and the left-rail tint are painted directly onto `#quarto-content.page-columns` as CSS `background-image` gradients for compositor-speed rendering with zero scroll lag.
- `navbar.pinned: true` keeps the top bar permanently fixed (never Headroom auto-hide).
- `styles/sidebar-toggle.html` measures header height with `ResizeObserver` (`--as-header-h`), manages independent collapse state in `localStorage` (`as-sidebar-collapsed`, `as-toc-collapsed`), mounts full-height flush outer-edge close tabs and labeled book-spine reopen rails inside `#quarto-content`, and renders contextual right-rail `VIEW` controls (`as-text-size`, plus bulk `Videos`, `Scripts`, `Format`, `Callouts`, and `as-hide-terms` `Terms` toggles only when matching elements exist on the page).

---

## 4. Wide Content Containers (Naming Standard)

Always use our custom container classes inside `body.docked` pages — **never** built-in Quarto `.column-*` classes (see [Section 7](#7-quarto--browser-override-contract)):

| Container | Max width | When to use | Status |
|---|---|---|---|
| *(default — no wrapper)* | `760px` (`--as-body-w`) | Running prose, callouts, short 2–3 column tables (e.g., outlines, revision logs). | Default |
| `::: {.study-outset}` | `1000px` (`--as-media-w`) | Multi-column study tables (4–5 text columns) and Mermaid diagrams. | **Standard (new studies)** |
| `::: {.study-wide}` | `1360px` (`--as-wide-w`) | Extra-wide contact strips, multi-image plates, or very dense comparison matrices. | **Standard (new studies)** |
| `::: {.eval-wide}` | `1360px` (`--as-wide-w`) | Legacy alias of `.study-wide` used in `grocery-run-seedance-eval.qmd`. | Legacy (keep working) |
| `.auteur-card.is-size-wide` | `1000px` (`--as-media-w`) | Landscape video frames only: `.as-player-stage` breaks out symmetrically while header, bar, caption, and controls stay at `760px`. | Media-specific |

Inside `.study-outset`, `.study-wide`, and `.eval-wide`:
- `.cell-output-display` and `.mermaid` expand to `width: 100%`.
- `figcaption` and `.quarto-float-caption` remain capped at `var(--as-body-w)` (`760px`) for comfortable reading measure.
- Both sidebars remain open and unobstructed.

---

## 5. Tables, Figures & Cross-References

- **Visual style (`styles/base.css`):** Flat textbook-style ruled tables (`1.5px` top rule in `--as-ink`, `1px` header divider in `--as-border-strong`, `1px` row hairlines in `--as-border`, zero box shadow, zero rounded border box).
- **Left-alignment rule:** Quarto wraps `#tbl-*` floats in `<div class="quarto-figure-center">`, which inherits `text-align: center` into cells. `styles/base.css` explicitly resets `.quarto-float-tbl table { text-align: left; }`. Explicit Markdown alignment (`:---:`, `---:`) still overrides via Pandoc inline styles.
- **Numbered captions & cross-refs:**
  - Tables: put `: Caption sentence. {#tbl-id tbl-colwidths="[...]"}` below the table and reference it in prose with `@tbl-id`.
  - Mermaid diagrams: set `%%| label: fig-id` and `%%| fig-cap: "Caption sentence."` inside the chunk and reference it in prose with `@fig-id`.
  - Every table and figure should be referenced in the surrounding paragraph before or right after it.

---

## 6. Decoupled Study Layout Architecture

Studies under `research/studies/` use a 3-layer split so essays and evaluations never inherit unrelated assets:

1. **Global site shell** (`styles/layout.css`, `styles/base.css`): Provides typography, tables, and `.study-outset` / `.study-wide` containers automatically.
2. **Shared study chrome** (`research/studies/assets/study.css`, opt-in via YAML `include-in-header`): Provides only `.study-meta-grid` (`.study-meta-label`, `.study-meta-val`), `.study-disclosure`, and `.study-abstract` (`.study-abstract-label`).
3. **Per-study bespoke assets** (opt-in per `.qmd`): Add `assets/<study>.css` (and JS only when needed) strictly for visuals unique to that study. Leave `assets/eval.css` and `assets/eval-interactive.js` isolated for `grocery-run-seedance-eval.qmd`. For the *You, Everywhere* Run Card, `Inspect` modal, declarative arithmetic grid flags, and evidence plate conventions, see `docs/you-everywhere-components.md`.

See `research/studies/README.md` for copy-paste YAML snippets and chart generation steps.

---

## 7. Quarto & Browser Override Contract

These six rules in `styles/layout.css` (plus the table alignment reset in `styles/base.css`) deliberately neutralize stock Quarto and browser behavior. Do not remove them without testing desktop + compact + collapsed + dark mode:

1. **Sticky sidebar height reset (`#quarto-sidebar`):** Quarto sets `min-height: 100%`, a solid rail background, and `padding-bottom: 5em`, which stretches sticky sidebars behind the navbar when the footer enters view. Neutralized in `styles/layout.css`.
2. **Outer `.page-columns > *` track override (`.as-edge-*`):** Quarto forces `.page-columns > *` onto `grid-column: body-content-start / body-content-end`. Overridden to `screen-start / screen-end` on `.as-edge-close` / `.as-edge-reopen` so absolute offsets resolve against the full viewport width.
3. **Top padding reset (`#quarto-content > *`):** Quarto applies `padding-top: 14px` with ID specificity. Reset to `padding: 0` on `.as-edge-*` controls so tabs sit flush under the pinned navbar.
4. **Native `<button>` vertical centering:** Browsers vertically center children inside `<button>` even with `display: block`. Visible `.as-edge-*` buttons use `display: flex; flex-direction: column; justify-content: flex-start` so sticky inner labels start at `scrollY = 0`.
5. **No built-in `.column-*` classes inside `body.docked` pages:** Classes such as `.column-body-outset`, `.column-page`, and `.column-page-right` cause Quarto's layout filter to stamp nested `.page-columns.page-full` CSS grids onto `<main>` and `<section>` elements. Bootstrap's compiled CSS then applies asymmetric `grid-column` tracks (e.g., `body-start-outset / body-end-outset` with `z-index: 998`, pushing tables left), injects hardcoded light-mode `background: #faf9f6` onto tables, and triggers `quarto.js` sidebar/TOC auto-collapse. Always use `.study-outset` (`1000px`), `.study-wide` (`1360px`), or legacy `.eval-wide` (`1360px`).
6. **Avoid bare `<aside>` inside custom CSS grids:** Quarto's compiled Bootstrap applies `aside:not(.footnotes):not(.sidebar) { grid-column: body-end / page-end !important; z-index: 998 }`, which hijacks any bare `<aside>` inside a component grid and forces an empty dead track between columns. Use `<div role="region" aria-label="...">` instead.

---

## 8. Troubleshooting & Quarto Upgrade Checklist

Run this check whenever upgrading Quarto or diagnosing an off-center/broken layout:

1. **Check for accidental nested grids:** Inspect rendered `<main>` and `<section>` tags in `_site/`. Neither should carry `page-columns` or `page-full`. If present, search the source `.qmd` for `.column-*` classes and replace them with `.study-outset` or `.study-wide`.
2. **Check table alignment & dark mode background:** Inside `.quarto-float-tbl`, headers and cells should be left-aligned (unless explicitly overridden in Markdown) and inherit transparent theme backgrounds (not hardcoded `#faf9f6`).
3. **Check Bootstrap/Quarto selector changes:** Diff compiled `_site/site_libs/bootstrap/*.css` if any of these selectors stop matching: `#quarto-content.page-columns`, `#quarto-sidebar.sidebar.sidebar-navigation`, `#quarto-margin-sidebar`, `.quarto-figure-center`, `#quarto-back-to-top`.
4. **Check 4 viewport states:** Desktop (`>= 1200px`), compact desktop (`992px–1199px`), mobile (`<= 991px`), and both sidebars collapsed — verifying flush tabs below the pinned navbar, no horizontal overflow, and captions staying at `760px`.
5. **Check Light & Dark parity:** Verify contrast on `.study-meta-grid`, `.study-abstract`, ruled tables, Mermaid diagrams, and right-rail `VIEW` controls.
6. **Build rule:** Changing `styles/*.css` or `_brand.yml` warrants a full `quarto render` verification before release (routine `.qmd` edits only need targeted single-file checks).
