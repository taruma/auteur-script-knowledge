# *You, Everywhere* Study Components & Deviations Reference

This internal maintainer document is the single source of truth for the bespoke components, configuration flags, layout conventions, and Quarto gotchas used in `research/studies/you-everywhere-part-1.qmd` and `research/studies/you-everywhere-part-2.qmd` (`assets/you-everywhere.css` + `assets/ye/*.js` + `assets/ye-data/*.json`).

> **Scope note:** This is an internal maintainer guide (alongside `docs/layout-and-design.md` and `docs/auteur-card-guide.md`), outside `_quarto.yml`'s public site build. **Part 1** is listed in `_quarto.yml`'s `Research → Studies & essays` sidebar and `research/overview.qmd` as an early release; **Part 2** (`you-everywhere-part-2.qmd`) carries `draft: true` and is excluded from `_quarto.yml` (`!research/studies/you-everywhere-part-2.qmd`) while kept editable on disk. Does not alter **Auteur Script `v0.4.0`** or **Website `v1.1.0`**. *(Do not track study revision numbers inside this guide; revision history lives strictly in the study itself.)*

---

## 1. How This Page Differs from Standard Studies & `.auteur-card`

| Dimension | `grocery-run-seedance-eval.qmd` (`eval.css`) | Script Pages (`.auteur-card`) | `you-everywhere-part-{1,2}.qmd` (`you-everywhere.css`) |
|---|---|---|---|
| **Data storage** | External JSON (`research/studies/data/*.json`) + build-time SVG charts (`tools/eval-charts.mjs`) | YAML frontmatter `footage:` + standalone `.txt` scripts | **External pure JSON files** (`research/studies/assets/ye-data/*.json`) fetched in parallel via `YE.preloadData()` (`data-ye-src="..."`, HTTP / `quarto preview`) — keeps Pandoc AST small and allows instant JSON-only refreshes |
| **Visual chrome** | Okabe–Ito charts, KPI cards, rubric badges | Minimal media player + syntax-highlighted script card | **Borderless editorial monograph plates** (hairline top/bottom rules, inline SVG icons, zero card borders) |
| **Evaluation style** | Numeric rubric pass/partial/fail scores | N/A | **Qualitative tags only** (`Realized`, `Drifted / Leaked`, `Omitted`, `Improvised (Helpful)`, `Ambiguous`) + human review |
| **Runtime JS** | `assets/eval-interactive.js` | `_extensions/auteur/controls.html` | **15 classic `defer` scripts under `assets/ye/`** sharing `window.YE` (zero bundler, zero deps, theme-aware via `--as-*` CSS tokens) |
| **Timeline / pacing** | Static generated contact sheets | Video playback only | **2 fps filmstrip playback scrubber** + **interactive two-track arithmetic grid** (feature-flagged per run) |

Do **not** mix `eval.css` / `eval-interactive.js` into this study, and do **not** load `you-everywhere.css` or `assets/ye/*` globally in `_quarto.yml`. Opt in strictly via the study's YAML `include-in-header`:

```yaml
include-in-header:
  - text: '<meta property="og:type" content="article">'
  - text: '<link rel="stylesheet" href="assets/study.css">'
  - text: '<link rel="stylesheet" href="assets/you-everywhere.css">'
  - text: '<script src="assets/ye/ye-core.js" defer></script>'
  - text: '<script src="assets/ye/ye-run-card.js" defer></script>'
  - text: '<script src="assets/ye/ye-run-pair.js" defer></script>'
  - text: '<script src="assets/ye/ye-grid.js" defer></script>'
  - text: '<script src="assets/ye/ye-grid-pair.js" defer></script>'
  - text: '<script src="assets/ye/ye-morph.js" defer></script>'
  - text: '<script src="assets/ye/ye-dissector.js" defer></script>'
  - text: '<script src="assets/ye/ye-audit-visuals.js" defer></script>'
  - text: '<script src="assets/ye/ye-r4-visuals.js" defer></script>'
  - text: '<script src="assets/ye/ye-r5-visuals.js" defer></script>'
  - text: '<script src="assets/ye/ye-r6-visuals.js" defer></script>'
  - text: '<script src="assets/ye/ye-r7-visuals.js" defer></script>'
  - text: '<script src="assets/ye/ye-r8-visuals.js" defer></script>'
  - text: '<script src="assets/ye/ye-r9-visuals.js" defer></script>'
  - text: '<script src="assets/ye/ye-init.js" defer></script>'
```

> **Fast local authoring profile (`_quarto-fast.yml` / `_quarto-full.yml`):** `_quarto.yml` defaults to `full` (light + dark themes + `post-render` scripts). Use `quarto render research/studies/you-everywhere-part-1.qmd --profile fast` or `quarto preview --profile fast` while editing to skip dark-theme SCSS and `post-render` scripts; always run a normal `quarto render` before final commits.

> **Quarto nested-include rule:** Per-run prose lives in `research/studies/_you-everywhere/_r1.qmd`–`_r9.qmd`, `_triad-a-recap.qmd`, `_triad-b-recap.qmd`, and `_triad-c-recap.qmd` (leading `_` prevents standalone HTML rendering). Inside those partials, JSON tags point to `data-ye-src="assets/ye-data/<name>.json"` and image paths stay `assets/you-everywhere/...` (relative to `research/studies/`).

### Decoupled File Map

| File | Role |
|---|---|
| `research/studies/you-everywhere-part-1.qmd` | Part 1 early release (`R1`–`R9`, Triads A–C, Intro, Methodology, Takeaways, Appendix) calling `{{< include _you-everywhere/_*.qmd >}}` |
| `research/studies/you-everywhere-part-2.qmd` | Unpublished Part 2 draft (`draft: true`, excluded from `_quarto.yml` sidebar & render; lightweight JS subset) |
| `research/studies/_you-everywhere/_r1.qmd`..`_r9.qmd`, `_triad-a-recap.qmd`, `_triad-b-recap.qmd`, `_triad-c-recap.qmd` | Per-run prose, visual plates, Triad pause checkpoints, and empty `<script type="application/json" data-ye-*="..." data-ye-src="assets/ye-data/*.json">` tags |
| `research/studies/assets/ye-data/*.json` | Pure, lintable external JSON payloads fetched via `YE.preloadData()` (`r1`–`r9-audit`, `40` files total) |
| `assets/ye/ye-core.js` | Shared `window.YE` registry (`esc`, `ICON`, formatters, `runs`, `getData`, `preloadData`, `loadRuns`, `allVideos`, `pauseOthers`, `collapseMiniListeners`, `collapseTimelineVideos`, `playerApis`, `pairApis`, listeners, lightbox + Escape close) |
| `assets/ye/ye-run-card.js` | Single Run Card + Inspect modal (`mountSingleRunCard`, `closeModal`, `isModalOpen`) |
| `assets/ye/ye-run-pair.js` | Dual-Run Pair Card (`mountRunPair`, `separatePrompts`, `pauseAll`, `isAnyPlaying`) |
| `assets/ye/ye-grid.js` | Single 2-track timeline + Triad C simulator (`mountArithmeticGrid`; auto-collapses mini-video on any Media play) |
| `assets/ye/ye-grid-pair.js` | Shared-ruler dual timeline (`mountPairedGrid`, live Play/Pause sync; auto-collapses mini-video on any Media play via `collapseMini()`) |
| `assets/ye/ye-morph.js` | Stacked pacing comparison + SVG duration graph (`mountPacingMorph`) and 2-variant grouped bar mode (`mode: "paired-bars"`, sticky click-lock) |
| `assets/ye/ye-dissector.js` | Interactive Prompt Dissector + paired switcher (`mountPromptDissector`, `mountDissectorPair`, default-on Focus mode + right-side Browse glow) |
| `assets/ye/ye-audit-visuals.js` | Data-driven visual audit plates replacing wide tables (`mountPoolProof`, `mountIdentityCheck`, `mountEmotionStrip`, `mountAestheticBoard`) |
| `assets/ye/ye-r4-visuals.js` | Reusable `L₃` continuity, polarity, presence, color-ribbon & boundary-corridor plates (`mountWardrobeMatrix`, `mountPolarityDiff`, `mountPresenceBars`, `mountColorRibbon`, `mountBoundaryCorridor`) |
| `assets/ye/ye-r5-visuals.js` | `R5` bespoke token-lookup, standalone `[EMOTION]`, unequal-hold stillness & false-color chroma-mask plates (`mountHoldEnergy`, `mountCanaryProof`, `mountEmotionArc`, `mountChromaLeak`) |
| `assets/ye/ye-r6-visuals.js` | `R6` bespoke mixed-aspect `16:9` vs. `9:16` plates (`mountAspectStage`, `mountR6HoldMotion`, `mountOcclusionStrip`, `mountR6SeedMatrix`, `mountR6SeedDurations`) |
| `assets/ye/ye-r7-visuals.js` | `R7` bespoke duration-profile (with rhythm contour), audio-envelope (with emphasized frames), lip-sync, thumbnail-palette & wardrobe-intent ledger plates (`mountR7DurationProfile`, `mountR7AudioRuler`, `mountR7LipSync`, `mountR7Palette`, `mountR7WardrobeLedger`) |
| `assets/ye/ye-r8-visuals.js` | `R8` bespoke cross-cast trailer plates (`mountR8Tempo`, `mountR8CastStage`) — edit tempo curve against a `±1f` locked zone with 3-part time split (`Pre-#5 \| #5 \| Post-#5`), plus native `854×480` side-by-side cast comparator |
| `assets/ye/ye-r9-visuals.js` | `R9` bespoke 12-shot split-`O.S.` trailer plates (`mountR9Tempo` + Triad C density strip, `mountR9Bridge` dialogue splice bridge w/ $F_0$ pitch steps, `mountR9FoleyBoard` 3-cue spotting board, `mountR9CastStage`) |
| `assets/ye/ye-init.js` | Deterministic async boot entrypoint (`await YE.preloadData()` → mount all 36 selectors in order with nesting guards) |

---

## 2. Component Inventory

### A. Editorial Run Card & `Inspect` Modal (`.ye-run-card`)

Mounted via `<div class="ye-run-card" data-ye-run="R1"></div>` paired with an adjacent JSON payload `<script type="application/json" data-ye-data="R1">…</script>`.

To give a Run Card a numbered Quarto **`Media`** caption and cross-reference (`@med-r1-card` → `Media 1`), declare the custom `med` float in YAML frontmatter (`crossref: custom: [{ kind: float, key: med, reference-prefix: "Media", caption-prefix: "Media" }]`) and wrap **only** the mount `<div>` inside `::: {#med-r1-card}` (leaving the `<script type="application/json">` outside `::: {#med-r1-card}` inside `.study-outset.ye-run-figure`):

```markdown
::: {.study-outset .ye-run-figure}
::: {#med-r1-card}

<div class="ye-run-card" data-ye-run="R1"></div>

$R_1$ run plate — Coastal Brazil ($L_0$, Fiona, $10\,\text{s}$).
:::

<script type="application/json" data-ye-data="R1" data-ye-src="assets/ye-data/r1.json"></script>
:::
```

#### Inline JSON Schema (`data-ye-data="<id>"`)

| Key | Type | Notes |
|---|---|---|
| `id`, `level`, `levelLabel`, `title`, `variant` | `string` | Header identifiers (no `n = 1` in inline header or modal subtitle; `n = 1` lives strictly in `Meta`). |
| `aspect`, `duration`, `res`, `date`, `generatorMeta` | `string` / `number` | Technical specs live inside the `Inspect` → `Meta` tab (avoid duplicating `Mbps`, `SSIM`, `PSNR`, or `dB` in body prose). |
| `portrait` | `{ name, src, note }` | Watermarked display portrait (`vector-film-dashboard` copy); `note` clarifies clean unwatermarked file was sent to the generator. |
| `video`, `scrubber`, `strip` | `string` | Hosted `.mp4` URL, borderless `20×1` scrubber sprite, and labeled `5×4` `2 fps` contact strip. |
| `cutMethod`, `rhythm`, `audio` | `string` | Detection provenance (e.g., `PySceneDetect 0.7.1` + `2 fps` manual check) and human-verified audio summary. |
| `shots[]` | `{ n, pair, start, end, loc, size, motion, outfit, note, flag }` | `pair` indexes `--ye-p1..p6`; `flag` is `'warn' \| 'good' \| 'note' \| null`. |
| `timeline` | `object` *(optional)* | Data-driven non-uniform two-track timeline override for `.ye-grid-diagram` (omitted on `R1` to preserve the default uniform 5×2s / 10×1s layout). See **Optional `timeline` Override Schema** below. |
| `audit[]` | `{ tag, cue, text }` | Qualitative Pass 2 cue-tag list rendered inside `Inspect` → `Audit` with automatic tag counts. |
| `prompts[]` | `{ key, label, selected, text }` | **Archive only the selected verbatim prompt** per run (candidate variants stay in drafting notes, not published). |

#### Locked UI Contracts

- **Inline plate:** `Player` (`760px`) | `Rail` (`1000px`) underline switch, centered frosted Play overlay (`.ye-center-play`), corner `Ref` portrait (auto-collapses after `3s` of playback, restores on pause), single-active-video guard, separate **`Clip`** loop (default ON) & **`Shot`** loop, `1× / 0.5× / 0.25×` speed, borderless `2 fps` drag/click scrubber, 5-column CSS Grid right rail (`3px | 1.65rem | 3.7rem | minmax(0, 1fr) | 8px`), live active-shot detail readout, bottom-anchored `Flagged issues` jump links + **`Audit`** quick button, and collapsed-by-default `Prompt used` strip.
- **`Inspect` modal (`min(1180px, 95vw)` × `min(680px, 88dvh)`):** Left column mirrors synced video + transport + scrubber + bottom-anchored issues + keyboard hints; right column holds 5 tabs: **`Shots`**, **`Audit`** (with tag-count summary), **`Prompt`**, **`Contact strip`** (with `Enlarge` + `Input reference` zoom), and **`Meta`** (single-column ruled `<dl>` specimen sheet).
- **Completed / active extensions:**
  1. **Mixed-aspect `16:9` / `9:16` support (shipped for `R6`):** `.ye-video-wrap.is-vertical` & `.ye-gm-stage.is-vertical` pillarbox vertical clips inside balanced single Run Card / mini-monitor stages, while `.ye-cmp-videos.is-mixed-aspect` & `.ye-gm-dual.is-mixed-aspect` align `16:9` beside `9:16` at exact equal height (`1.778 : 0.5625`, zero crop, zero pillarbox).
  2. **Before `R10` (`L4` compiled runs `R10`–`R20`):** add optional `brief`, `controls`, and `pass1` JSON fields so `L4` cards display `Brief → Pass 1 audit → Compiled prompt → Clip` cleanly.

---

### B. Interactive Two-Track (`Visual` + `Audio`) Timeline (`.ye-grid-diagram`)

Mounted via `<div class="ye-grid-diagram" data-ye-grid="R1" …></div>` inside `::: {.study-outset}` → `::: {#fig-*}`. Pulls shot labels, pairs, and flags directly from `runs[id]` (the same inline JSON payload used by the Run Card) — zero duplicate HTML tables. **Do not stack a Timeline directly beneath its Media card with no text buffer** (let an introductory paragraph separate watching the clip from dissecting the schedule).

Each diagram renders **two grouped tracks**:
- **Visual:** `Place` layer (`5 × 2s` clickable blocks) + `Shots` layer (`10 × 1s` clickable cells with alternating **Wide → Tight** pair brackets).
- **Audio:** `Music` layer (acoustic instrumental bar, cut-boundary ticks, clickable `3s` same-palette dot) + `Foley / SFX` layer (unscripted ambience/footsteps strip).

Even with `data-ye-grid-sim="false"`, `R1` remains interactively inspectable within its own clip context: a synced **`Play` / `Pause`** button (state-guarded so `rAF` never replaces button DOM during clicks), a **`Video`** toggle opening a compact inline `16:9` mini monitor (**collapsed by default**; auto-opens on **`Play`** inside the timeline, and **auto-collapses whenever any Media card starts playing** via `YE.collapseMiniListeners`), a live vertical playhead sweeping across both tracks (aligned via `.ye-grid-playhead-rail`), **`All | Wide | Tight`** role filter pills, clickable layers, and a height-stabilized inline readout bar (`min-height: 3.15rem`) with **`↑ Media 1`** scroll jump.

#### Declarative Feature Flags (`data-ye-grid-*`)

| Attribute | Values | Default | Behavior |
|---|---|---|---|
| `data-ye-grid` | Run ID (e.g., `"R1"`) | *(required)* | Links grid labels, flags, and optional click-to-seek to `runs[id]`. |
| `data-ye-grid-sim` | `"false"` \| `"toggle"` \| `"true"` | `"false"` | `"false"` hides all simulator chrome (keeps only clip-scoped playback/filter/inspect); `"toggle"` adds a quiet `Simulate` / `Hide controls` link in the formula bar; `"true"` opens simulator controls on load. |
| `data-ye-grid-modes` | Comma list: `"divide"`, `"cutoff"` | All when sim enabled; none when `"false"` | Mode tabs: **Uniform divide** (re-computes even slots + hold budgets) and **Duration cutoff** (locks `R1`'s `1s` shots and drapes a hatched cutoff curtain). |
| `data-ye-grid-presets` | Comma list: `"r1"`, `"cut6"`, `"r7"`, `"r8"`, `"r9"` | `r1,cut6,r7,r9` when sim enabled | One-click preset links. |
| `data-ye-grid-controls` | Comma list: `"duration"`, `"locations"`, `"shots"`, `"hold"` | All 4 when sim enabled | Sliders (`4–20s`, `1–6` places, `2–14` shots) and `Hold: 2× 2s` toggle. DOM nodes stay mounted during `input` events so dragging never drops focus. |
| `data-ye-grid-mode` | `"divide"` \| `"cutoff"` | `"divide"` | Initial active mode. |
| `data-ye-grid-duration`, `-locations`, `-shots`, `-cutoff` | Number | `10`, `5`, `10`, `10` | Initial simulator parameters. |
| `data-ye-grid-hold` | `"true"` \| `"false"` | `"false"` | Initial `2× 2s` hold state (`tight < 0.90s`, `starved < 0.70s` budget indicators). |
| `data-ye-grid-seek` | `"true"` \| `"false"` | `"true"` | Enables bidirectional playhead sync, clickable layers, detail readout bar, and Run Card seeking (`playerApis.get(runId)` + `gridTimeListeners`). |
| `data-ye-grid-contrast` | `"true"` \| `"false"` | `"false"` | Opt-in dashed *Illustrative (not generated)* uneven-rhythm comparison row (off on `R1`). |

**Full Triad C (`R7`–`R9`) simulator example (reuse same code, just flip flags):**

```html
<div class="ye-grid-diagram"
     data-ye-grid="R1"
     data-ye-grid-sim="true"
     data-ye-grid-modes="divide,cutoff"
     data-ye-grid-presets="r1,cut6,r7,r9"
     data-ye-grid-controls="duration,locations,shots,hold"
     data-ye-grid-seek="true"
     data-ye-grid-contrast="true"
     role="region"
     aria-label="Interactive pacing budget and cutoff simulator"></div>
```

#### Optional `timeline` Override Schema (`data.timeline`)

For non-uniform runs (such as `R2a`, `R2b`, `R3a`, `R3b`), add an optional `timeline` object to the run's inline `<script type="application/json" data-ye-data="R#">` payload. When omitted (as on `R1`), `.ye-grid-diagram` keeps its default uniform behavior. All fields are optional and active whenever `data-ye-grid-sim="false"` (or while the simulator drawer is closed):

| Key | Type | Default / Behavior |
|---|---|---|
| `mediaLabel` | `string` | `"Media 1"` — labels the `↑ <mediaLabel>` scroll-jump buttons and tooltips in both the readout bar and inline mini monitor. |
| `formulaHTML` | `string` *(HTML)* | Summary formula strip shown beside `Play` / `Video`. Falls back to place & shot counts. |
| `places[]` | `{ name, start, end, color?, shotIndices?, note? }` | Proportional `Place` blocks (`flex: dur 1 0`). Clicking selects every index in `shotIndices` and seeks to the first shot. Falls back to grouping `shots[]` by `pair`. |
| `brackets[]` | `{ label, start, end, color? }` | Proportional grouping brackets beneath the `Shots` row (`label` supports inline HTML such as `<strong>`). |
| `roles[]` | `string[]` | Per-shot role labels indexed to `shots[]`. Values matching `/hold/i` apply `.is-hold`; values matching `/empty/i` apply `.is-empty`. |
| `audio` | `{ musicSub?, musicBar?, musicNote?, foleySub?, foleyBar?, foleyNote? }` | Configures the clickable `Music` and `Foley / SFX` tracks and their detail readout copy (`Foley / SFX` renders when any `foley*` field is present). |
| `cutMarkers[]` | `{ time, tag?, note? }` | Clickable hollow cut/cue dots plotted on the `Music` track (replaces matching shot-boundary ticks within `0.08s`, or adds mid-shot cues at `time`). |
| `legend[]` | `{ cls, label }` | Replaces the default dot legend items inside `[data-g-legend]` (e.g., `cls: "ye-flag-warn"`). |
| `foot` | `string` *(HTML)* | Replaces the footer summary note inside `[data-g-foot]`. |
| `showFilter` | `boolean` | `false` — hides the `Show All | Wide | Tight` filter strip on non-uniform timelines unless explicitly opted in. |

Sub-second shots (`dur < 0.9s`) automatically receive `.is-compact` for tighter padding and ellipsis-safe clipping so narrow segments never overflow the track. Multiple Run Cards and grids share the page-wide single-active-video guard (`allVideos` + `collapseMiniListeners`) while scoping playhead listeners (`gridTimeListeners`) and mini-monitor controls strictly by `runId`.

---

### C. Evidence Plates, Recap Grid & Side-by-Side Layouts

All placed inside `::: {.study-outset}` (`1000px`) — **never** built-in Quarto `.column-*` classes (see `docs/layout-and-design.md` Override Contract #5).

| Class | Pattern | Usage |
|---|---|---|
| `.ye-run-figure` | Quarto `#med-*` / `#fig-*` wrapper around `.ye-run-card` | Gives Run Cards auto-numbered **`Media`** captions capped at `--as-body-w` (`760px`). |
| `.ye-evidence-split` (`.is-media-left` / `.is-media-right`) | Responsive 2-column CSS Grid (stacks `<= 820px`) | Pairs narrative prose directly beside a `#fig-*` plate. |
| `.ye-pair-equal-h` | Flex ratio `0.75 : 1.779` (`.ye-pair-slot-portrait` + `.ye-pair-slot-frame`) + `.ye-pair-labels` | Aligns a `3:4` studio portrait and a `16:9` clip frame to identical height. |
| `.ye-pair-stack` + `.ye-stack-item` + `.ye-stack-tag` | Vertical 2-frame stack with translucent corner tags | Contrasts consecutive locations (e.g., `#5` glasshouse vs. `#7` overlook). |
| `.ye-evidence-trio` | Equal-height flex trio (`0.747 : 1.779 : 1.779`) | Portrait reference beside two `16:9` frames (e.g., `R2` collar-bleed plate). |
| `.ye-pair-grid` | Responsive `2×2` grid of `16:9` frames | Compact insert/closing-hold gallery (collapses to 1 col on mobile). |
| `.ye-recap-grid` + `.ye-recap-card` (`.is-l0` / `.is-l1` / `.is-l2`) | Responsive 3-column hairline editorial strip | Triad pause-and-pickup checkpoint cards (e.g., `_triad-a-recap.qmd`). |
| `.ye-strip-figure` | Styles Quarto `::: {#fig-* layout-ncol=3}` subfigures | Crisp 3-panel progression strips with left-aligned subcaptions and lightbox group navigation. |

---

### D. Reusable Dual-Run Pair Card & Merged Timeline

Designed for paired runs (`R2a`/`R2b`, `R3a`/`R3b`, `R4a`/`R4b`, `R5a`/`R5b`) and planned exact-prompt pairs (`R6` `16:9` vs. `9:16`, `R10`↔`R20`) so pairs keep **one** `Media` number and **one** shared time ruler:

- **Pair Run Plate:** `<div class="ye-run-pair" data-ye-pair="R2a,R2b" data-ye-pair-id="R2" data-ye-pair-title="..." data-ye-label-a="Seed A" data-ye-label-b="Seed B" data-ye-default-tab="compare"></div>`
  - **Tabs:** `Compare` (`2-up sync` side-by-side clips with shared scrubber and single-active-audio switch **`A | B | Mute`**, plus aligned `2 fps strips` stacked view) | `Seed A` / `Var B` (full Run Card) | `Seed B` / `Var C` (full Run Card).
  - Deduplicates the shared verbatim `Prompt used` strip at the bottom (`hidePrompt: true` on child Run Cards).
  - **Distinct-prompt pairs (e.g., `R3`):** add `data-ye-separate-prompts="true"` (and optional `data-ye-pair-sub="..."`). Hides the shared bottom prompt strip on `Compare` and mounts each child Run Card with its own verbatim `Prompt used` strip (`hidePrompt: false`). Audio dot `aria-label` reflects `data-ye-label-a` / `data-ye-label-b`.
- **Merged Shared-Ruler Timeline (2-way synced):** `<div class="ye-grid-diagram" data-ye-grid-pair="R2a,R2b" data-ye-label-a="Seed A" data-ye-label-b="Seed B" data-ye-media-label="Media 2"></div>`
  - Shares tab state 2-way with its paired `Media` card (`pairTabListeners`).
  - **Playback & auto-collapse:** `syncPlayhead` updates Play/Pause live (`updatePlayBtnUI`), `toggleMiniPlayback` pauses the active `Media` player (`pairApis.get(pairKey).pauseAll()`), and whenever **any** `Media` card plays (`YE.pauseOthers` → `collapseTimelineVideos()`), `collapseMini()` stops and collapses the inline **Video** mini preview and resets `[data-dg-vtoggle]`.
  - Optional per-pair overrides: `data-ye-shared-audio`, `data-ye-shared-audio-note`, and `data-ye-legend-warn`.
  - **`Compare` mode:** compact color-coded `Place` micro-strips (dot marker on `< 1.6s` segments, short text on wider segments) right above slim proportional `Shots` cut-timing bars, plus a default-closed compact **`2-up` mini video preview**.
  - **Single-variant mode:** expands only the active run's full 2-track timeline (`Place` + `Shots` + `Brackets` + `Music`/`Foley` + `cutMarkers`) with a single-stream mini preview and `↑ Media` jump link.

---

### E. Animated Pacing Morph, Paired Duration Bars & Interactive Prompt Dissector

Two reusable monograph plates that read directly from inline `data-ye-data` JSON (zero prompt duplication):

- **Stacked Pacing Comparison & Paired Duration Bars (`data-ye-morph` + `data-ye-morph-data`):**
  - **Default mode (`r2-morph.json`):** renders all states stacked vertically on one shared `0–10s` ruler plus an aligned inline SVG **shot-duration dynamics** line graph with hover tooltips, click-to-isolate rows/legend pills, **`Play sweep`**, and optional `chartTitle`, `summaryHTML`, `playAria`, `svgAria`, per-state `dashed` / `straight`, and `compareRunIds` delta strip.
  - **`"mode": "paired-bars"` (`r3-morph.json`, `r4-morph.json`):** focused 2-variant comparison (no prior-run baselines) with aligned 2-row cut-seam lanes above **shoulder-to-shoulder SVG grouped bars (`#1`–`#8`)**, optional horizontal dashed `refLines[]` (`{ value, label }`), cap/gap whiskers (`tie` marker on exact matches), hover preview, **sticky click-lock** (`Locked` badge + `.is-locked` ring + **`Unlock`** button), and `↑ Media` jumps inside a height-stabilized readout (`min-height: 3.4rem`).
- **Interactive Prompt Dissector (`data-ye-dissector` + `data-ye-dissector-data`):**
  - Explicitly overrides Quarto `<figure>` `text-align: center` inheritance (`text-align: left` across both columns).
  - Splits `runs[sourceRunId].prompts[0].text` into collapsible `[TAG]` Macro-Block sections (supports multi-word tags like `[LOCATION POOL]` and `[WARDROBE POOL]`), auto-renders `[AESTHETIC]` `Key: value` lines as 2-column rows, wraps `cues[].match` into clickable highlight buttons, and styles `emphasis[]` phrases with dotted underlines.
  - Optional labels (`compareLabel`, `bridgeTargetLabel`, `stillAbsentLabel`, `revealLabel`, `br.target`) generalize the inspector across levels.
  - **Paired switcher (`data-ye-dissector-pair="R3a,R3b"`):** mounts two distinct dissectors behind a compact tab header (`data-ye-label-a`, `data-ye-label-b`).
  - **Focus mode (default ON) & Browse glow:** Only the active Macro-Block stays expanded on load and while stepping through notes; **Focus mode: On / Off** and **Expand all / Collapse all** unlock every block. A pulsing glow highlights the top-right **Browse `← n / total →`** pill (stopped after first click and disabled under `prefers-reduced-motion: reduce`).
  - Sticky right inspector places the **`← n / total →`** pager inside a **fixed top bar** above **3 underline lenses**: **`Why written`**, **`Auteur bridge`** (compiled `.html` URLs in `docHref`), and spoiler-safe **`Guess → Result`** (plus optional `rangeDial`). Uses `<div>` (not `<h6>`) for the inspector title.

---

### F. Reusable Visual Audit Plates (`ye-audit-visuals.js`)

Replaces static Markdown comparison tables with theme-aware, data-driven visual plates powered by `script[type="application/json"][data-ye-audit-data="<key>"]`:

- **8-Column Pool-Indirection Matrix (`data-ye-pool-proof="<key>"`):** Always-visible 5-tier layout (no view toggle): `[LOCATION POOL]` chips → `8` location frames → center `[EXECUTION]` bar (`#1`–`#8`) → `8` wardrobe frames (dashed `No cast`/`Hand` slots) → `[WARDROBE POOL]` chips. Hover previews while unlocked; **clicking any shot column or pool chip locks its live SVG wires** (`Locked` badge + inset `.is-locked` outline + **`Unlock`** button; clicking a locked frame again opens the lightbox). Dashed amber arcs mark cross-pool borrows; dashed red chips mark omitted entries. Readout uses `min-height: 5.5rem`.
- **Identity & Written `[EMOTION]` Check (`data-ye-identity-check="<key>"`):** Locks the studio reference portrait on the left beside an interactive visible-shot switcher checking both likeness/exclusion and whether the written `[EMOTION]` beat appeared (`min-height: 224px`).
- **Face-Visibility Bar & Emotion Chain (`data-ye-emotion-strip="<key>"`):** Proportional `0–10s` shot bar color-coded across **Face visible**, **Rear / profile**, **Hand only**, and **Empty scenery** (click any segment for exact no-face timestamps and jump link; `min-height: 3.25rem` readout), stacked above an explicit **Planned vs. On-screen `[EMOTION]` order check** strip and 5-beat frame cards with per-card order tags (`In slot`, `Late`, `Early`, `Swapped`).
- **`[AESTHETIC]` Visual Key Viewer (`data-ye-aesthetic-board="<key>"`):** Interactive key-pill bar (default **Key viewer**) rendering side-by-side real shot frames (lightbox-zoomable) with prompt cues, status badges, and `↑ Media` jump links (`min-height: 122px` body). Quiet **All keys** toggle opens the compact 2-column summary grid.

### G. Reusable `L₃` Continuity, Polarity, Presence & Color-Ribbon Plates (`ye-r4-visuals.js`)

Driven by `script[type="application/json"][data-ye-audit-data="<key>"]` (first used on `R4` via `r4-audit.json`):

- **4-Wardrobe Continuity Arc Matrix (`data-ye-wardrobe-matrix="<key>"`):** Stacked 8-shot horizontal strips comparing interleaved cross-gap jump arcs (`from` → `to`) against linear adjacent pairs and transition `seams[]`, with cropped thumbnails, split status chips, hover preview, and click-to-lock/unlock (`min-height: 3.45rem` readout; no scroll-away Media jumps).
- **Negative vs. Positive Polarity Diff Board (`data-ye-polarity-diff="<key>"`):** Compact paired quote-to-proof rows contrasting negative prohibition wording against affirmative rephrasing alongside lightbox-zoomable frame proofs.
- **Subject-Presence Progression Bar (`data-ye-presence-bars="<key>"`):** Stacked `100%` horizontal bars across runs (`Empty scenery | Wide / rear / insert | Readable face`) with hover/click breakdown (`min-height: 2.9rem` readout).
- **Mirrored Lighting Adherence Ribbon (`data-ye-color-ribbon="<key>"`):** Symmetric stack aligning each clip's `20×1` `2 fps` filmstrip 1-to-1 with its `20`-swatch mean RGB strip and luminance polyline across a shared `0–10s` center ruler (`min-height: 2rem` readout; click locks comparison column).
- **Stacked Set-Boundary Triptych & Trajectory Corridor (`data-ye-boundary-corridor="<key>"`):** Two stacked 3-panel SVG rows inside `.study-outset` (`P₁ ∧ P₂`, `Ω \ B`, `(P₁ ∧ P₂) \ B` with interactive symbol-highlight chips `Ω`, `P₁`, `P₂`, `Sₜ`, `B`, above `Open`, `Boundaries`, `Handcuffs` on a subtle `0 → D/2 → D` grid) with hover/click readout (`min-height: 2.65rem`).

### H. `R5` Token Lookup, `[EMOTION]`, Hold-Stillness & Chroma-Mask Plates (`ye-r5-visuals.js`)

Driven by `script[type="application/json"][data-ye-audit-data="<key>"]` (first used on `R5` via `r5-audit.json`):

- **Unequal-Hold & Intra-Shot Motion Energy (`data-ye-hold-energy="<key>"`):** Dual SVG comparing shot durations against target lines (`1.5s`, `3.0s`, residual average) stacked above real frame-to-frame `mean |Δluma|` motion curves with cut spikes excluded (`min-height: 4.1rem` readout; hover/click locks any shot `#1`–`#6`).
- **Canary Lookup Microscope (`data-ye-canary-proof="<key>"`):** Tabbed 2-up comparison for omitted alias details with **Tight crop ↔ Full frame** toggle and click-to-lightbox zoom.
- **Standalone `[EMOTION]` 6-Beat Matrix (`data-ye-emotion-arc="<key>"`):** 6-column comparison pairing undirected baseline face/posture crops (`R5a`) directly above standalone `[EMOTION]` crops (`R5b`) with affect-delta pills and height-stabilized detail readout.
- **Monochrome Purity & False-Color Chroma Mask (`data-ye-chroma-leak="<key>"`):** Dual `0–10s` RGB-spread leak curve above shot tabs with interactive **Original ↔ Chroma mask** toggle (clicking either frame flips both views synchronously).

---

## 3. Study-Specific Authoring & Typography Rules

- **3-Tier Typography Standard for Long-Form Readability:**
  1. **LaTeX math (`$...$`):** Run identifiers (`$R_1$`–`$R_{20}$`, `$R_{2a}$`, `$R_{2b}$`), conceptual series (`$L_0$`–`$L_4$`, `$H_1$`–`$H_6$`, `$\text{RQ}_1$`–`$\text{RQ}_4$`), durations (`$10\,\text{s}$`, `$2.13\,\text{s}$`), aspect ratios (`$16\text{:}9$`, `$9\text{:}16$`), frame rates (`$2\,\text{fps}$`), sample sizes (`$n = 1$`), formulas (`$10\,\text{s} \div 5$`), and numeric counts in prose/tables/captions. *(Keep literal `R1`/`R2a`/`R2b` inside YAML, JSON, HTML attributes, filenames, and UI plate badges.)*
  2. **Inline `` `code` ``:** Strictly literal script/prompt syntax and technical tokens — Macro-Blocks (`[INTENT]`, `[CHARACTERS]`, `[AESTHETIC]`, `[EXECUTION]`, `[EMOTION]`), `->`, `@image1`, prompt fields/toggles (`Shot Count`, `Pacing`, `Optional V.O.`, `Hold On`, `Hold Off`, `V.O. Off`, `Auto V.O.`, `Custom V.O.`), filenames (`<run-id>.mp4`), versions (`v0.4.0`, `0.7.1`), CLI commands, and literal timecodes (`` `00:00` ``).
  3. **Plain / Bold text (no pill boxes):** Shot references (`#1`, `#7`), cast names in **normal case** (`Fiona`, `Robert`, `Rosa` — bold when emphasizing), variant labels (`Variant B`, `Variant C`), and UI/tab/track names (**Place**, **Shots**, **Music**, **Compare**, **Seed A**, **Seed B**, **Media 1**, **Media 2**).
- **Zero-number *at a glance* callouts:** Keep every `$R_n$ at a glance` callout a pure qualitative session recap with **zero digits** in the bullet text — all counts, timings, and percentages stay in body prose, figures, and visual plates.
- **Concise, unique titles & captions:** Keep `H4` run titles **location-focused** (`$R_n$ — <Place> ($L_k$)`, under ~40 chars), `H5` beat headings to 2–4 words, `Media` captions concise (`$R_n$ run plate — <Place> ($L_k$, <Cast>, $10\,\text{s}$).`), `Figure` captions as short noun phrases (~35–70 chars, moving click instructions and findings into prose or the widget itself), and inside-plate titles/subtitles trimmed to one crisp scannable line without losing meaning.
- **Collapsible technical notes:** Wrap cut-detection/frame-rounding technical footnotes inside `::: {.callout-note appearance="minimal" collapse="true"} ## Technical cut-detection note`.
- **Prefer interactive/visual plates over static Markdown tables** when presenting comparisons, pools, or per-key audits.
- **Platform-agnostic body:** `HappyWan`, `eachlabs.ai`, and `Gemini Helium` appear strictly in Metadata, Disclosure, Abstract, Introduction, and Revision history.
- **No `notes/` or unpublished internal paths:** Never link or cite `notes/` or `FRAMEWORK_INTENT.md` in the `.qmd`.
- **Observation prose vs. `Meta`:** Keep technical file metrics (`Mbps`, `SSIM`, `PSNR`, `dB`) out of narrative observations — store them strictly inside `Inspect` → `Meta`.
- **Introduce controls once (no repeat tutorials):** Walk readers through *how to use* a component only on its **first appearance** (`R1` for single Run Card & timeline; `R2` for Pacing Morph, Prompt Anatomy, dual-seed pair card, and shared-ruler timeline). Subsequent runs ($R_3$+) skip UI click-by-click instructions and go straight to findings, relying on self-evident UI labels and cues. *(Brand-new components receive at most one crisp sentence explaining what they show.)*
- **Verify `jumpTarget` anchors after replacing tables/figures:** Whenever a table becomes a figure (`#tbl-*` → `#fig-*`), update all `"jumpTarget"` entries inside `assets/ye-data/*-dissector.json` and `assets/ye-data/*-morph.json`.
- **Multimodal audit hygiene:** Never pass `["transcript"]` when auditing instrumental/non-dialogue clips (automated ASR hallucinates text on quiet music). Pass `["frames", "audio"]` only and verify audio with human listening.
- **Display vs. generator portraits:** Generator receives clean unwatermarked portraits; published web cards/plates display watermarked copies from `vector-film-dashboard`.

---

## 4. Quarto & CSS Gotchas Found on This Page

Keep these in mind when extending `you-everywhere.{css,js}` or reusing these plates in future studies:

1. **Nested `#####`/`######` prose width (`styles/layout.css`):** Quarto nests a `<section>` for every heading level. Originally `styles/layout.css` only centered prose up to depth 3 (`####`), causing `#####` beats inside `#### R1` to stretch across `1000px`. Extended to depths 4 and 5 in `styles/layout.css`.
2. **Raw `{=html}` blocks bypass Pandoc `$...$` math:** Inside `.study-meta-grid` and `.study-disclosure`, write `<span class="math inline">\(10\,\text{s}\)</span>` and `<span class="math inline">\(n = 1\)</span>` rather than `$...$`.
3. **Global `main pre` rule (`styles/base.css`):** `main pre:not(.sourceCode):not([class*="auteur-"])` overrides low-specificity `<pre>` styles. `Prompt used` requires `main .ye-card .ye-used-prompt pre.ye-prompt-pre` to stay borderless and flush.
4. **`.ye-tabs` scrollbar bug on Windows:** `margin-bottom: -1px` inside `overflow-x: auto` triggers a 1px vertical scrollbar. Keep `box-shadow: inset 0 -1px 0 var(--as-border)` + `overflow-y: hidden; scrollbar-width: none;`.
5. **Pandoc `<p>` wrapping inside fenced div image plates:** Markdown images inside `.ye-pair-slot`, `.ye-pair-labels`, and `.ye-stack-item` get wrapped in `<p>` tags by Pandoc; keep explicit `> p { margin: 0; height: 100%; line-height: 0; }` resets and transparent `code` rules inside `.ye-stack-tag` and `.ye-pair-labels`.
6. **Inline status dot collapse:** `.ye-flag-dot` requires `display: inline-block;` so empty spans don't collapse to `0×0`.
7. **Bootstrap `<aside>` grid override:** Never use bare `<aside>` inside custom CSS grids (use `<div role="region">`). See `docs/layout-and-design.md` Override Contract #6.
8. **Quarto lightbox `title=` & MathJax:** Quarto copies raw subfigure caption text into the anchor `title="..."` attribute (so `$2.13\,\text{s}$` appears literally as `2.13\,\text{s}` in the popup header), and adding `description="..."` displays a second line below it. Decide per study whether to accept that popup quirk or use plain `2.13 s` inside subfigure captions.
9. **Windows `quarto preview` rename race (`os error 2` / standalone HTML):** Running `quarto render <file>` while `quarto preview` watches the same `.qmd` can collide on `_site/` file rename or emit a stray standalone `.html` beside the `.qmd`. Remove any stray root `.html`/`_files/`, check `_site/` output mtime, and sync static CSS/JS edits via `Copy-Item` into `_site/`.
10. **Cosmo `p code:not(.sourceCode)` specificity leak inside `.ye-stack-tag`:** Quarto/Cosmo sets `background-color: #f1eee7` with specificity `(0,2,2)`, beating a bare `.ye-stack-tag code` rule `(0,1,1)` and turning corner tags into blank light boxes (light text on light background). Override explicitly with `.ye-stack-tag code:not(.sourceCode)` + `background-color: transparent !important; color: inherit !important;`.
11. **`overflow-x: auto` + edge transforms/shadows spawn horizontal scrollbars:** Scaling edge frames (`transform: scale(1.03)`), outer `box-shadow: 0 0 0 2px` rings, or the `8px` `.ye-grid-playhead::after` triangle at `left: 100%` overflow scroll containers by a few pixels, triggering full-width OS scrollbars with arrow buttons. Use **inset `outline`** (`outline-offset: -2px`) inside `.ye-pm-scroll` and add internal horizontal padding (`padding: 6px 6px 0.25rem;`) on `.ye-grid-scroll` (plus `overflow-y: hidden` + thin custom scrollbars).
12. **Height-jumping readouts & tab panels (vertical CLS):** Dynamic hover/click readouts and switched key cards push captions and prose up and down unless reserved upfront. Keep stable `min-height` values on `.ye-pm-readout` (`5.5rem`), `.ye-pbar-readout` (`3.4rem`), `.ye-grid-detail` (`3.15rem`), `.ye-morph-foot` (`3.25rem`), `.ye-vis-detail` (`3.25rem`), `.ye-id-card` (`224px`), and `.ye-aes-stage-body` (`122px`).

---

## 5. Companion Asset Generation Commands

Full reproducible commands (including `scenedetect`, `ffmpeg` `2 fps` labeled strip, and `20×1` scrubber sprite) live inline inside the study's Appendix (`#sec-appendix-repro`). Store generated `PySceneDetect` CSVs beside the watched source clip (always pass `-o $clipDir`), and pass `fontfile='C\:/Windows/Fonts/consola.ttf'` to `ffmpeg drawtext` on Windows to avoid Fontconfig errors.
