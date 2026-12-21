---
title: "Changelog"
toc-depth: 2
---

All notable changes to the **Auteur Script Knowledge Base** website are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

> **Version tracks:** **Website releases** (this changelog, currently **v1.1.0**) track the published knowledge base, guides, interactive reader, extensions, and site structure. The **Auteur Script specification** (currently **v0.4.0**) tracks the language syntax and semantics independently. Earlier entries (`0.1.0`–`0.3.0`) remain intact as historical releases.

---

[]{#added-6}

[]{#removed}

## [Unreleased]

---

## [1.1.0] - 2026-12-21

*Website release `v1.1.0` · Documents **Auteur Script `v0.4.0`**.*

### I. Framework & Theory (Auteur Script Specification)

#### Added

- Consolidated the **Active Baseline SSOT** technical reference in the [Auteur Script RFC (v0.4.0)](research/specs/auteur-script-rfc.qmd), documenting the two-phase Macro-Block grammar, 3-family Core Triad mapped onto 12 parser `SubStateIR` kinds (8 dedicated Core Triad kinds plus 4 outside-Triad categories: `onscreen_text`, `tier2`, `timestamp`, and `plain`), canonical ordered-overlap arrow semantics, camera persistence and scene topologies, structural operations, verbatim catalog excerpts with constructed syntax probes, public design evolution notes, known cross-repository discrepancies (compatibility baseline `ScriptFlow 813083c`), open questions for `v0.5+`, and revision history.
- Added the [Design decisions](research/specs/decisions.qmd) ADR-style log (`DEC-001`–`DEC-010`) under [Research](research/overview.qmd) to record accepted, deferred, and open design rationale (including rejected alternatives and full local conversation ID references) separately from the timeless RFC.

#### Changed

- Aligned the knowledge base reference pages with the Active Baseline SSOT ([RFC §9.3](research/specs/auteur-script-rfc.qmd#93-known-discrepancies-and-drift-registry-baseline-813083c)): standardized `STAGING` (`MB0..MBp`) for Phase 1 and reserved `$S_0$` for `[OPENING]` / the initial state across the [Blueprint](start/blueprint.qmd), [Document structure](language/document-structure.qmd), and [Glossary](glossary/index.qmd); added zero-indexed `MBi.0` lookbook entry addressing; standardized ASCII `->` as the canonical chaining operator with Unicode `→` documented as an accepted input alias across the RFC, [Execution](language/macro-blocks/execution.qmd), [Macro-States and Sub-States](language/sub-states/structure.qmd), and [Glossary](glossary/index.qmd); specified uppercase camera slot syntax in [Camera identity and continuity](language/sub-states/camera.qmd); noted accepted timestamp separator/casing variants and lack of clock-bounds validation in [Timing and timestamps](language/timing.qmd); and documented `@video1`, `(reference: @TOKEN)`, and `[AESTHETIC]` `@image` reference forms in [Reference assets](craft/workflows/reference-assets.qmd).
- Refined the [Auteur Script RFC (v0.4.0)](research/specs/auteur-script-rfc.qmd) for a timeless normative tone (moved revision notes to Appendix A, reduced repetitive commit hashes in normative sections §0–§6, tightened §2.3, clarified dialogue delivery modifiers vs. base verbs, and added `v0.5+` open questions for arrow escaping, open dialogue verbs, and Tier 1 / Tier 2 tag unification), fixed the §4.1 arrow-splitting math expression, balanced the §4.2 delimiter-precedence table column proportions inside the body column, documented standalone-vs-inline `【text】` parsing in §4.2 and [On-screen text](language/sub-states/text.qmd), reorganized §4.3 around the 3-family **Core Triad** (`Camera`, `Action`, `Audio`) with `onscreen_text` placed outside the Triad as visible/rendered text (matching updates in [Research overview](research/overview.qmd) and [Glossary](glossary/index.qmd), using *specialized forms* rather than *extended tags*), and synced [Research overview](research/overview.qmd) to baseline `813083c`.
- Bumped the `ScriptFlow` compatibility baseline from `2f65781` to `813083c` across the [Auteur Script RFC](research/specs/auteur-script-rfc.qmd) and parity checks after `ScriptFlow` resolved core topology inference, `onscreen_text` whitespace trimming, patch timestamp rendering/cloning, and spec-doc drift (keeping the `r2` Rehearsal snapshots pinned to `2f65781` as read-only historical references, and preserving the legacy `2f65781` drift-registry anchor).
- Tightened five [Glossary](glossary/index.qmd) definitions for `v0.4.0` precision: clarified that open editing/transition tags such as `[TRANS]` sit outside **The Core Triad** (removing raw `tier2` jargon), noted timestamp preservation and dangling `->` removal in **Tagless export**, clarified curly-brace-only and lowercase verb rules in **Vocal performance**, replaced literal `(score)` phrasing with `(music description)` in **Score**, added syntax cues for **Token mapping** and **Reference binding**, and organized entries cleanly under four matching YAML category sections.

### II. Documentation Website (Quarto Platform & Extension)

#### Added

- Added per-card `size="compact" | "body" | "wide"` support to `auteur-card` (defaulting to **`body` / `720px`** site-wide, with **`wide` / `1000px`** applied only to the three run cards in [Grocery Run Evaluation](research/studies/grocery-run-seedance-eval.qmd), keeping header, rules, playback bar, caption, and controls inside the reading column), strengthened the no-box editorial framing on `.auteur-card` (`1.5px` top/bottom rules plus a subtle header separator hairline), and added a contextual **`Frame`** (`S` / `M` / `L`) override under right-rail **`VIEW`** (persisted in `localStorage`, click the active button or **`↺`** to revert to authored card sizes).
- Added repository licensing (`LICENSE` and `LICENSE-CODE`) by material type: **CC BY 4.0** for written knowledge, specifications, studies, slide text, and original data charts; **MIT** for source code, Quarto extensions, tooling, stylesheets, and plain-text reference scripts (aligned with ScriptFlow); and **All Rights Reserved** for brand assets and visual media (logos, posters, photos, stills, and generated imagery), with matching notes in the README and site footer.
- Added the **Auteur Script** brand identity suite (adaptive light/dark Cue Bracket `[→]` mark, outlined **Newsreader** dual-weight `AUTEURSCRIPT` horizontal wordmark, monochrome variants, adaptive SVG/ICO/PNG favicons, Apple touch icon, and social avatar exports) wired into `_brand.yml` and the pinned navbar/favicon configuration.
- Enabled Open Graph and Twitter (`summary_large_image`) social link previews with a warm-paper `og-default.png` card (`1200×630`), per-page landscape poster images on matching reference scripts, a quiet GitHub link in the navbar tools, `repo-actions: [issue]`, a tightened 3-column footer with copyright (`© 2026 Taruma Sakti`), version colophon, and destination links (**ScriptFlow**, **Studio**, **GitHub**, **X**, and **Instagram**), and clamped the floating `Back to top` pill cleanly above the footer border with extra pagination clearance.
- Added optional `cues=` support to `auteur-card` (comma-separated observed point ticks like `S8@22` and multi-segment ranges like `S5@11-15, S8@22-28` in seconds or `MM:SS`) so the `.as-player` renders subtle clickable terracotta section bands on the progress bar and a contextual **`Jump to S8` / `● S8`** button in the control bar to jump between segments—leaving the Auteur Script `.txt` source completely untouched.
- Audited all 7 self-hosted video clips against their verbatim scripts and applied observed `cues=` ranges and landmark ticks across 24 documentation `auteur-card` embeds (covering *Start here*, *Foundations*, *Language Reference*, *Directorial Craft*, and *Creative Workflows*; excluding YouTube embeds, reference script pages, and research studies).
- Added contextual page **`VIEW`** controls at the bottom of the right rail (below `On this page`): site-wide reading text size (`A−` / `A` / `A+`, persisted in `localStorage`), plus page-scoped bulk toggles shown only when matching elements exist — `Videos` (`Show` / `Hide`), `Scripts` (`Show` / `Hide`), `Format` (`Visual` / `Plain`), collapsible `Callouts` (`Open` / `Close`), and inline glossary `Terms` (`Show` / `Hide` on studies/essays, persisted in `localStorage`) — staying automatically synced when individual cards or callouts change.
- Added a custom progressive-enhancement MP4 video player (`.as-player`) for both standalone `footage` embeds and `auteur-card` blocks, featuring a clean poster frame with a centered play button, a docked external full control bar (toggleable down to a hairline progress track), `1× / 0.75× / 0.5×` speed, loop, mute, wrapper fullscreen, keyboard shortcuts, and automatic duration/timestamp cue ticks parsed only when a script contains explicit timestamps (such as *Museum Heist* at `00:02` and `00:07`).
- Added a [Research](research/overview.qmd) section separating the **Active Baseline** ([Auteur Script RFC (v0.4.0)](research/specs/auteur-script-rfc.qmd)) from **Exploratory Proposals (Not in `main`)**, publishing read-only web snapshots of the [Rehearsal RFC](research/specs/rehearsal-rfc.qmd) and [Rehearsal v1 SPEC](research/specs/rehearsal-spec.qmd) (sourced from ScriptFlow's isolated `auteur-rehearsal` branch at `6cf52d8`, held off `main` while `r2` is evaluated) with rendered math, verified internal section links, and provenance banners.
- Added a `Studies & essays` group inside [Research](research/overview.qmd) (`research/studies/`) with a reusable study standard (`research/studies/README.md`, sanitized `research/studies/data/`, zero-dep `tools/eval-charts.mjs`, and scoped `research/studies/assets/eval-interactive.js`), launching with [Grocery Run Evaluation](research/studies/grocery-run-seedance-eval.qmd) (`test-01` → `test-02` → `test-03`) as a linear technical paper (`toc-depth: 3`, per-page `toc-expand: 1`): balanced `4×2` metadata header with OpenArt Creative Partner Program and Gemini AI Pro disclosure, top side-by-side `.as-player` video comparison strip, explicit framing/intent, native Quarto cross-references (`@fig-*`, `@tbl-*`, `@eq-*`, `@sec-*`), glossary popover integration, canonical cast input portraits (`@image1`/`@image2`; voice clips withheld), interactive run-spotlight filtering, hover tooltips, clickable moment-heatmap cue inspector, lightbox zoom on plates/contact sheets, compact Okabe–Ito colorblind-safe SVGs, `auteur-card` CDN MP4 players, blind **Gemini Helium (high) via Antigravity** audits reconciled with **Gemini Decision 2** (`cinema_v1`) reports, a proposed four-layer Hybrid Evaluation Framework with non-scoring director commentary (Layer 4), `test-03` `@audio1/2` errata, and sanitized provenance ledger.
- Added a general-purpose [Resources](resources/overview.qmd) section for companion materials kept separate from the language reference, starting with an embedded and full-screen Reveal.js viewer for the *Draft the World, Direct Every Beat* ScriptFlow webinar deck (Bahasa Indonesia, served as static resources).

#### Fixed

- Fixed the blank vertical gap below the footer and right-rail TOC auto-collapse on study pages (such as [Grocery Run Evaluation](research/studies/grocery-run-seedance-eval.qmd)): anchored the hidden `#glossary-popover` element at `top: 0; left: 0; visibility: hidden;` in `_extensions/auteur-glossary/glossary.css` so appending it to `<body>` no longer stretches the document below `<footer>`, and changed its tag from `<aside>` to `<div role="tooltip">` in `_extensions/auteur-glossary/glossary.html` so Quarto's overlap observer never mistakes it for a margin note and collapses `On this page`.
- Set `toc-depth: 2` (top-level `H2` sections only) for all [Specifications](research/overview.qmd) via `research/specs/_metadata.yml` and for the [Changelog](CHANGELOG.md) so long documents keep a compact, scannable `On this page` rail.
- Removed the duplicate empty search container in the left sidebar (`sidebar.search: false`), surfaced the `/` shortcut hint on the navbar Search button, added editorial Warm Paper / Cinema Charcoal styling (including a quiet arrowless panel scrollbar), placeholder copy, keyboard hint footer, and section context (`show-item-context: root`) for the Search overlay modal, and added a post-render search index optimizer (`tools/optimize-search.ts`) that deduplicates hidden modal/plain script copies and UI button labels, strips Quarto's bogus leading `"Start here"` crumb on non-Start-here pages, and indexes individual [Glossary](glossary/index.qmd) terms directly.
- Fixed bottom-of-page sidebar push-up and collapsed edge-rail overlap using pure CSS: painted the left rail tint and both vertical divider hairlines on `#quarto-content.page-columns`, switched `#quarto-sidebar` to `align-self: start; min-height: 0; height: auto;` (removing JS `--as-visible-footer` lag), mounted `.as-edge-reopen` / `.as-edge-close` inside `#quarto-content` (`grid-column: screen-start / screen-end; padding: 0; display: flex; flex-direction: column; justify-content: flex-start;`) so sticky inner labels/grips are visible immediately at `scrollY = 0` and stop cleanly above the footer hairline, and styled the close grips as flush tabs protruding slightly from each sidebar/TOC outer border.
- Styled document and side-rail scrollbars as thin, arrowless translucent pills matching both Light and Dark themes (`@supports`-guarded so Chromium renders full WebKit styling and Firefox uses `scrollbar-width: thin`), and shifted the floating **`Back to top`** button clear of the open right TOC rail and `VIEW` controls on desktop.
- Equalized the width and internal button spacing of all right-rail **`VIEW`** segmented controls (`Text`, `Videos`, `Scripts`, `Format`, `Callouts`, `Terms`) in `styles/layout.css` so every control shares a crisp vertical left edge regardless of label length.
- Wrapped the `.as-player` **`Jump to …`** cue chip onto a dedicated second row with ellipsis overflow safety on portrait `auteur-card` / `.reference-player.portrait` embeds and narrow mobile screens (`<= 480px`), keeping playback controls unobstructed outside fullscreen.
- Updated the custom MP4 player (`.as-player`) fullscreen rule so videos scale to fill the screen while preserving aspect ratio, instead of staying capped at their native pixel resolution.
- Styled plain-text and untyped fenced code blocks with a matching rounded container (subtle background, border, shadow, and padding) in both light and dark themes so they visually separate from surrounding prose like syntax-highlighted blocks.

#### Changed

- Reorganized the site navigation and folder hierarchy so every section mirrors the sidebar: moved the Blueprint into **Start here** (retiring the single-doc Foundations hub with redirects), moved `Sub-State structure` into the **Sub-States** group, combined **Directorial craft** and **Workflows** under **Craft & workflows**, split **Research** into **Specifications** (`research/specs/`) and **Studies & essays** (`research/studies/`), tightened the top navbar to 6 items (`Start here`, `Language`, `Craft`, `Scripts`, `Research`, `Glossary`), removed the redundant GitHub icon from the navbar (still linked in the footer and issue actions), synced the homepage book index, and preserved all prior URLs and heading anchors in `tools/legacy-links.json`.
- Added a subtle chapter-opening ambient warm wash and fine monochrome paper/film grain background texture across both Warm Paper light and Cinema Charcoal dark themes (pure CSS + inline SVG data URI with print-mode suppression, zero network overhead).
- Extracted the desktop 3-column grid, sidebars, collapsible edge rails/tabs, and right-rail `VIEW` controls out of `styles/base.css` into a dedicated `styles/layout.css` with an explicit Quarto/browser override contract, and moved `--as-sidebar-bg` into `styles/theme-light.scss` / `styles/theme-dark.scss` as the single theme-token source of truth.
- Refined the homepage [Auteur Script](index.qmd) edition strip (`By Taruma Sakti · Language v0.4.0 · Website v1.0.0`): fixed prose link/color specificity so labels stay muted gray and links use calm ink with subtle underlines (shifting to terracotta on hover), kept version prefixes lowercase (`v0.4.0`, `v1.0.0`), raised separator dot contrast, and removed the redundant *Plain-text format* item.
- Switched the top-left **Auteur Script** navbar brand mark from **Petit Formal Script** to **Newsreader** (`--as-font-serif`, optical sizing, `-0.02em` tracking, weight `700`) so it matches the page title typography with a bolder editorial presence, and removed the unused **Petit Formal Script** font load from `_brand.yml`.
- Unified all three script-only Auteur Script reader forms onto one visual canvas design **and** one `.auteur` class: `.auteur` now handles full/standalone scripts, single-line catalog excerpts (`cue="S8"` / `S8.4-6`, preserving original addressing, `cue-map`, and filtered `view` labels), and single-line headerless syntax patterns (with optional `mode="excerpt"|"pattern"` and `start="S5"` / `start="S5.3"` for arbitrary starting addresses on non-catalog examples), while keeping legacy `.text` (`source-id` + `cue`) and `.macro-state` aliases working identically (`── TITLE ──` / `── TITLE · CUE ──` header rule, floating top-right `</>` and copy controls, dashed-border monospace shot cards, and shared cue highlighting).
- Disabled the dismissable active-development announcement banner above the navbar.
- Refined the homepage ([Auteur Script](index.qmd)) as a monograph title page: hid the inner-page breadcrumb on the cover only, scaled up the serif title and colophon spacing, paired a non-duplicative subtitle (*Notes, grammar, and studies for directing in plain text*) with the canonical definition in the lead (*structurally parseable plain-text ... editing cinematic intent*, synced with the [Glossary](glossary/index.qmd) and `FRAMEWORK_INTENT.md`), styled the opening epigraph with a terracotta hairline accent and subtle quotation mark, removed the redundant glossary marker from the hero lead, fixed the action-link spacing bug with a terracotta-filled primary CTA (keeping high contrast in both light and dark themes), and expanded the opening *Halfway Up* (`S8`) demonstration into a concise three-step **sparse screenplay page → Auteur Script excerpt (`S8.1`–`S8.7`) → playable realization** progression.
- Updated the **Taruma Sakti** author link on the homepage and README to point to `https://studio.taruma.my.id`.
- Scoped interactive inline glossary popovers strictly to standalone studies and essays (`glossary-popovers: true` via `research/studies/_metadata.yml`), while learning/book pages mark defined terms as calm non-clickable indicators (`°` + muted dotted underline with native hover hint, toggleable via **View → Terms**), and strengthened regular inline prose links (explicit terracotta text + clearer solid underline) so clickable links stand apart immediately; replaced chunky tinted pills and right-rail overlapping margin cards with whisper-thin dotted underlines and compact anchored editorial popovers (showing `brief` + `detail`, Newsreader headings, and offset-aware links); redesigned the [Glossary](glossary/index.qmd) page as a compact single-column hairline lexicon with `referenced` vs. `unreferenced` visual indicators, hover-only `#` permalinks, compact horizontal wrapping document trackbacks (full section titles on hover tooltips), and disabled monospace ligatures so ASCII `->` stays distinct from Unicode `→`; removed the unused duplicate runtime script and legacy blue fallbacks; and fixed an empty-span fallback bug in the glossary filter.
- Compacted and aligned the top masthead to the desktop 3-column grid (`[260px] | [1fr] | [240px]`, staying steady when sidebars collapse), set the **Auteur Script** brand mark in spaced **Petit Formal Script** editorial handwriting, framed navigation items in monospace square brackets (`[…]`) that stay dimmed when inactive and focus in terracotta accent on the active section (fixing Quarto's fallback that left **Start here** active on other sections), replaced the theme switch pill with optically aligned **Sun / Moon** icons beside search, and kept dark-mode title breadcrumbs transparent.
- Set the site page title suffix to **Auteur Script by Taruma Sakti** (keeping the compact navbar title and homepage `<h1>` unchanged).
- Clarified the [Grocery Run Evaluation](research/studies/grocery-run-seedance-eval.qmd) status (`Published · Rev 1.2`), **Abstract**, and **§9 Conclusions**: added a *What this study does not prove* disclaimer, highlighted the practical `CAM 07` standalone insert takeaway, added an evaluator-selection table (**Gemini Decision 2 + human eyes** for daily takes vs. blind **Gemini Helium (high)** for ambiguous scores or rubric audits), added collapsible replication blocks under **§2.1** (pre-extraction commands, verbatim blind **Gemini Helium (high)** prompt template with placeholders, and per-run forensic-check audit table), and appended a page **Revision history**.
- Restored the dismissable experimental disclaimer banner above the navbar for **Website v1.0.0** (documenting **Auteur Script v0.4.0**), noting that pages marked with `✅` are author-verified and all others await review.
- Added internal per-render caching to the glossary and Auteur Card/footage Lua extensions (memoizing rendered glossary entry HTML by term key, caching script file reads/parses and `_metadata.yml`, and reusing a single script parse across card previews, cue ticks, and the Full Script modal) with no changes to generated HTML.
- Configured external links across the site to open in a new browser tab via Quarto's `link-external-newwindow` option.
- Promoted the [Rehearsal RFC](research/specs/rehearsal-rfc.qmd) and [Rehearsal v1 SPEC](research/specs/rehearsal-spec.qmd) from read-only snapshots to the **SSOT** (originally migrated from `ScriptFlow`'s `auteur-rehearsal` branch at `6cf52d8`; `ScriptFlow` now links here instead of maintaining duplicate copies).
- Decoupled the global stylesheet into focused modules (base tokens/chrome, landing/structural components, and inline media wrappers), scoped empirical study chart and lightbox CSS directly to study pages (removing it from non-study pages), dropped the duplicate Google Fonts `@import` already compiled from `_brand.yml`, and updated the Auteur extension README's CSS token reference — with zero rule, cascade, or visual changes.
- Redesigned the site with a **modern digital textbook / film journal** aesthetic: paired **Newsreader** serif headings with **Inter** reading prose and **JetBrains Mono** syntax, introduced warm-paper light (`#faf9f6`) and cinema-charcoal dark (`#161614`) SCSS theme layers with a muted terracotta accent (`#9e3a20` / `#e08265`), flattened chrome to hairline rules and ruled tables, aligned glossary/reader/study neutral tokens (keeping Okabe–Ito chart colors intact), adopted a symmetrical 3-column layout driven by centralized CSS layout tokens (independently collapsible left sidebar and sticky right `On this page` TOC rail, each with a full-height vertical close seam on its inner border and a labeled book-spine rail to reopen when hidden, framing a centered `760px` reading column, landscape `auteur-card` video frames breaking out up to `1000px` while keeping header, playback bar, caption, and controls at body width, and wide `.eval-wide` study blocks expanding up to `1360px` inside the middle pane with captions kept at body measure), pinned the top navbar (`pinned: true`) so scrolling up never obscures text, anchored glossary popovers inside the right margin, moved `Back to top` to the bottom-right corner, softened the experimental notice bar, and refreshed the homepage as a book-cover opening with a ruled table of contents (preserving all legacy anchors).

---

## [1.0.0] - 2026-12-19

*Website release `v1.0.0` · Documents **Auteur Script `v0.4.0`**.*

### I. Framework & Theory (Auteur Script Specification)

#### Changed

- Aligned the [language reference](language/document-structure.qmd) with Auteur Script v0.4.0. A sketch can start with one gesture. The expanded form separates Staging from Execution and gives speech, Foley, music and visible text independent forms.
- Revised the [Blueprint](start/blueprint.qmd) and [Glossary](glossary/index.qmd) to cover creative editing, camera identity, ordered cues and the different kinds of continuity. Both revisions await author review.
- Separated [directing choices](craft/directing.qmd) from the grammar. New [workflows](craft/workflows/overview.qmd) show how to keep the source while comparing cuts and continuing scenes.
- Restored the practitioner’s account of [thinking through tags](start/blueprint.qmd#sec-why-tags). The [first-frame study](language/macro-blocks/opening.qmd#sec-frame-study) and [camera vocabulary](language/sub-states/camera.qmd#sec-camera-vocabulary) follow one reveal from a still image into motion.
- Added exercises in staging, performance, sound and continuity. [Follow one interrupted drink through five review lenses](craft/script-supervisor.qmd#sec-worked-review), [trace the effects left in a camera instruction](craft/workflows/editing.qmd#sec-left-behind), or [compare two descriptions of the same movement](craft/workflows/continuation.qmd#sec-overlap).

### II. Documentation Website (Quarto Platform & Extension)

#### Changed

- Organized source files by reading path and standardized guide names. Historical URLs and section links reach their current guides, including the former *No Taste* URL for *Incompleteness*.
- Embedded seven clips and two films in the [gallery](scripts/overview.qmd) and on their script pages. Each part of [Under the Glass](scripts/under-the-glass.qmd) and [Incompleteness](scripts/incompleteness.qmd) starts at a matching moment in the film. *The Grand Continental* remains a script-only study.
- Reorganized navigation around [a first scene](start/first-scene.qmd), the reference, craft and practice. The [gallery](scripts/overview.qmd) now includes fifteen original scripts across ten selections, with footage alongside the scripts when available.
- Added addresses and inline highlighting to the visual reader, expanded glossary backlinks across sections, and redirected retired guides. The history below describes earlier editions.
- Gave [Macro-State excerpts](start/blueprint.qmd#sec-timeline-decomposition) their own reader. Each Sub-State keeps its source address, including in [filtered copies](craft/workflows/editing.qmd). Switch to the original line or copy it without labels added by the reader.
- Enabled inline captioned footage across starter, foundation, language reference, craft and workflow guides using the shared `footage` shortcode. Posters and script links now resolve from any folder depth, with example-specific captions and direct cue links back to the full script.
- Added the unified **Auteur Card** component (`auteur-card` shortcode and fenced `.auteur-card` blocks) backed by 15 verbatim script sources in `scripts/src/*.txt`. Supports centered video + caption + collapsible/hideable video and script controls, optional header metadata (`title`, `subtitle`, `caption`, `badge`), color-coded `[TAG]` and audio/text chips, structured dialogue formatting, omission markers (`• • •`), selector syntax (`EXECUTION[1,3,5]`, `EXECUTION[4.3-7]`, `STAGING,EXECUTION[...]`), an inline Macro-Block header guardrail, and a **Full script** modal with a **Formatted | Raw** toggle and compact toggleable Staging tabs (`INTENT | LOGIC | ...`). Migrated all 26 guide pages (29 embeds outside the reference scripts gallery, where footage and full scripts intentionally remain separate).

---

## [0.3.0] - 2026-09-03

### I. Framework & Theory (Auteur Script Specification)

#### Added
- **[Theory / Glossary Grounding] Grounded Framework Dictionary (`grammar/glossary.yml`)**:
  - Rewrote the centralized dictionary to strictly feature 27 verified terms grounded in active documentation ([`The Auteur Script Blueprint`](start/blueprint.qmd)), eliminating speculative terminology and academic jargon.
  - Implemented a streamlined 5-field schema (`term`, `symbol`, `category`, `brief`, `detail`), separating definitions into a 1-sentence quick-glance meaning (`brief`) and practical operational context (`detail`).
  - Categorized terms across three primary domains: *Staging Architecture* (`staging`), *State Mathematics & Timeline* (`math`), and *Directorial Craft & Continuity* (`craft`).
- **[Theory / Interactive Annotations] Article-Level Term Grounding ([`grammar/conceptual_model.qmd`](start/blueprint.qmd))**:
  - Grounded all 27 dictionary terms across their primary introductions in *The Auteur Script Blueprint* using native bracketed spans (`[phrase]{term="key"}`).
  - Enabled responsive margin card popovers and mobile expansion folds for seamless reading flow.

#### Changed
- **[Theory / Glossary Presentation] Quick-Glance Master Glossary ([`grammar/glossary.qmd`](glossary/index.qmd))**:
  - Designated the document as author-verified (`✅ Glossary`) following comprehensive structural and terminological audit.
  - Restructured the master glossary presentation into three dedicated sections mirroring *The Auteur Script Blueprint*, utilizing dynamic category rendering via `{{{< glossary-entries category="..." >}}}` (or `{{{< glossary-table >}}}`).
  - Added introductory guidance framing the glossary as quick-glance cognitive handles and explaining interactive margin cards.

### II. Documentation Website (Quarto Platform & Extension)

#### Added
- **[Extension / Trackbacks] Automated Trackback Discovery Engine (`_extensions/glossary/glossary-shortcodes.lua`)**:
  - Implemented an automated Lua trackback scanner that traverses workspace `.qmd` and `.md` articles during Pandoc compilation to locate term citations (`term="key"` and `{{{< term key >}}}`).
  - Automatically derives document titles and heading anchors (`#sec-...`), generating bidirectional links back to the exact sections where terms are introduced without manual YAML anchor maintenance.
- **[Extension / Quarto] Standalone Quarto Glossary Extension (`_extensions/glossary/`)**:
  - Authored a fully decoupled Quarto extension providing dual authoring interfaces: native Pandoc bracketed spans (`[phrase]{term="key"}` / `[Term]{.term}`) and shortcodes (`{{{< term key >}}}`, `{{{< glossary-table category="..." >}}}`).
  - Implemented editorial right-margin sidenotes on desktop (>= 992px) with hover preview, click-to-pin interaction, and responsive inline fold expansion on mobile (< 992px).
  - Designed card typography with distinct styling for concise definitions and detailed explanations, complete with MathJax LaTeX math rendering and master glossary jump links.

#### Changed
- **[Website / Information Architecture] Flat Utility Sidebar & Uninterrupted Tutorial Flow (`_quarto.yml`, [`grammar/overview.qmd`](start/blueprint.qmd))**:
  - Decoupled the Master Glossary from the sequential `Theory & Grammar` chapter progression, repositioning `Glossary` alongside `Changelog` as flat, unnested utility links at the bottom of the sidebar.
  - Eliminated the single-document `Release Notes` collapsible dropdown in favor of clean, direct sidebar navigation.
  - Streamlined the sequential pagination flow so completing *The Auteur Script Blueprint* ([`grammar/conceptual_model.qmd`](start/blueprint.qmd)) directly advances the reader to *Block Grammar & Orthogonality* ([`grammar/block_rules.qmd`](language/document-structure.qmd)).
  - Updated the *Core Theory Reading Roadmap* in [`grammar/overview.qmd`](start/blueprint.qmd) to a cohesive 6-chapter sequence with a dedicated callout linking to the Glossary for instant terminology reference.
- **[Extension / Interaction UX] Streamlined Glanceable Term Popovers (`_extensions/glossary/`)**:
  - Decoupled in-context reading popovers from the comprehensive Master Glossary presentation by restricting margin sidenotes and mobile folds strictly to the single-sentence `brief` definition.
  - Omitted the extensive `detail` elaboration paragraph from inline popovers to preserve the reader's narrative flow and prevent cognitive competition with surrounding article prose.
  - Refined `.glossary-card-def` typography to clean, unbolded body styling (`font-weight: 400`, `font-size: 0.84rem`, `line-height: 1.45`), reducing card height by ~55% and reserving in-depth breakdowns exclusively for the Master Glossary reference page.
- **[Extension / Visual Layout] 2-Column Responsive Card Grid (`_extensions/glossary/`)**:
  - Replaced the full-width list with an ergonomic 2-column responsive card grid, reducing reading eye strain and balancing vertical line lengths.
  - Simplified symbols to clean, unboxed notation (`($S_0$)`, `($S_n = \dots$)`) baseline-aligned immediately adjacent to the term title.
  - Unified the persistent `#` mark and term title into a single clickable anchor link (`.glossary-title-link`), dramatically expanding the click target for term selection while keeping all body definitions selectable.
  - Embraced pure typography by removing decorative item icons, letting bold definition leads and nuanced directorial details flow naturally.
  - Anchored chapter trackbacks to the bottom of each card with multi-article hover tooltips.
  - Added CSS rules in `glossary.css` for light/dark theme contrast, card hover states, target anchor highlighting (`:target`), and responsive layout across mobile and desktop.
  - Added `{{{< glossary-entries >}}}` and `{{{< glossary-dictionary >}}}` shortcode aliases alongside `{{{< glossary-table >}}}` for backward compatibility.
- **[Documentation / Editorial] Streamlined Glossary Intro & Metadata ([`grammar/glossary.qmd`](glossary/index.qmd))**:
  - Simplified document title to "Glossary" and subtitle to "A quick guide to framework terminology."
  - Revamped introductory prose into a concise, anti-slop orientation paragraph describing terms as practical mental handles.
  - Removed outdated labels and restrictive source claims, relying on automated trackbacks and native Quarto sidebar navigation.
- **[Governance / Protocols] Protocol Updates on Git Diff Verification, Schema Grounding & Card UX (`AGENTS.md`)**:
  - Mandated full working-tree diff verification via `git diff HEAD` before formulating ready-to-copy commit messages.
  - Established strict schema field grounding rule (Section 6.7) prohibiting invented compound terminology.
  - Codified card and anchor UX invariants: unified heading links, selectable body prose, persistent left anchors, and pure typography.
  - Formulated Layer 0 hyperlink prohibition (Sections 5.2 and 5.7) preventing dead 404 links to unrendered governance documents in published HTML pages.

---

## [0.2.0] - 2026-09-03

### I. Framework & Theory (Auteur Script Specification)

#### Changed
- **[Theory / Framing] Grounding State Math as Thinking Notation & Latent Prior Fences ([`grammar/conceptual_model.qmd`](start/blueprint.qmd), [`index.qmd`](index.qmd))**:
  - Re-anchored mathematical state formulation ($S_n = f(S_{n-1} \mid \text{STAGING})$) explicitly as the creator's personal "thinking notation" and visual shorthand, rather than formal claims about AI neural network internals.
  - Reframed the model interaction model: generative video engines draw upon deeply learned physical and temporal priors from video datasets, where structured staging and coordinate fences collapse latent ambiguity rather than executing deterministic code.
  - Clarified the dual role of the chaining operator (`->`): sequential temporal progression across Macro-State lines vs. hierarchical multi-modal layering (camera $\to$ action $\to$ dialogue $\to$ audio) resolving into synchronized beat intervals ($\Delta t$) within an execution line.
  - Re-anchored the diagnostic post-mortem as an empirical learning and evaluation feedback loop for building human directorial intuition and distinguishing prompt omission from latent variance.
  - Updated homepage status badge to "Open Research Notes & Practitioner Framework".
- **[Layer 0 / Governance] Synchronizing North Star Intent & 7-Point Litmus Test (`FRAMEWORK_INTENT.md`, `AGENTS.md`)**:
  - Replaced legacy "reasoning layers" claims with learned visual, physical, and temporal priors absorbed from video training datasets.
  - Re-anchored `[LOGIC]` block definition from "The Reasoning Bridge" to "The Invariant Anchor" (anchoring persistent spatial invariants so learned priors maintain consistency).
  - Formalized the diagnostic post-mortem as an empirical learning and evaluation feedback loop for human creators.
  - Added Criterion 7 ("The Thinking Notation vs. Machine Reality Test") to the concept litmus test and co-architect evaluation toolkit.
  - Enshrined the empirical diagnostic ledger in the author persona guidelines (§6.1).

### II. Documentation Website (Quarto Platform & Extension)

#### Added
- **[Deployment / Domain] Persistent Custom Domain Configuration (`CNAME`, [`_quarto.yml`](_quarto.yml))**:
  - Bound custom domain `auteur-script.taruma.my.id` via root `CNAME` file.
  - Registered `CNAME` in Quarto project `resources` so it persists into `_site` across automated GitHub Actions deployments.
  - Updated `website.site-url` to `https://auteur-script.taruma.my.id` for canonical SEO and metadata consistency.

#### Changed
- **[CI/CD / Deployment] Modern Artifact-Based GitHub Pages Deployment ([`.github/workflows/publish.yml`](https://github.com/taruma/auteur-script-knowledge/blob/90c97e40530c8e036e361f7e8cfb9ea17e1bc88e/.github/workflows/publish.yml))**:
  - Migrated publishing pipeline from legacy `gh-pages` Git branch commits (`quarto-actions/publish@v2`) to modern direct Pages deployment using `actions/upload-pages-artifact@v3` and `actions/deploy-pages@v4`.
  - Tightened workflow permissions to least-privilege `contents: read` (removing `contents: write`), eliminating race conditions, worktree locks, and non-fast-forward push rejections.

---

## [0.1.1] - 2026-09-03

### I. Framework & Theory (Auteur Script Specification)

#### Changed
- **[Theory / State Math] Author-Verified Status Designation ([`grammar/conceptual_model.qmd`](start/blueprint.qmd))**:
  - Designated The Auteur Script Blueprint as an author-verified document with the `✅` title indicator.

### II. Documentation Website (Quarto Platform & Extension)

#### Added
- **[Website / UX] Global Site-Wide Announcement Banner ([`_quarto.yml`](_quarto.yml))**:
  - Implemented an `above-navbar` dismissable warning banner informing visitors of early experimental development and directing attention to author-verified documents marked with `✅`.
  - Bound announcement dismissal ID to repository release versions (`v0.1.1`), ensuring banner resets automatically upon new release milestones.

---

## [0.1.0] - 2026-09-03

### I. Framework & Theory (Auteur Script Specification)

#### Added
- **[Theory / Philosophy] Human-Centric Pre-Visualization Thesis & North Star Anchor ([`grammar/conceptual_model.qmd`](start/blueprint.qmd))**:
  - Established Auteur Script as a cognitive pre-visualization scaffold for the human director to mentally simulate and direct the scene before clicking generate, meeting the generative model halfway rather than fighting for illusory pixel-level control.
  - Introduced the **Film Crew Metaphor**: the human creator establishes coordinates and physical boundaries in Staging and Execution, while the model's visual planning layer calculates natural momentum and physical gap-filling.
  - Codified the **Causal Beats vs. Artificial Timestamps** principle: pacing transitions through causal state transformations ($S_0 \mapsto S_1 \dots$) matching human cognitive sequencing.
  - Defined the **Dual Function**: pre-generation mental staging scaffold and post-generation root-cause diagnostics (evaluating script ambiguity vs. stochastic AI variance).
- **[Theory / State Math] Mathematical State Equation ($S_n = f(S_{n-1} \mid \text{STAGING})$) ([`grammar/conceptual_model.qmd`](start/blueprint.qmd))**:
  - Formalized the core state equation defining $S_n$ as a beat-state trajectory across duration $\Delta t$, with $\text{STAGING}$ operating as the global invariant conditioning baseline.
  - Articulated the intra-line Sub-State chaining operator (`->`) establishing multi-modal synchronization and causal priority (framing $\to$ action $\to$ dialogue $\to$ audio) for model visual planning.
- **[Theory / Pillars] The 3 Core Pillars (Meta-Ontology) ([`grammar/conceptual_model.qmd`](start/blueprint.qmd), [`grammar/block_rules.qmd`](language/document-structure.qmd))**:
  - Organized all scene instructions across three cognitive layers: **Intent** (The "Why" & Directorial Rules), **Aesthetic** (The Physical World & Visual Anchor), and **Execution** (The Kinetic Flow & Timeline Progression).
- **[Theory / Phases] Two Production Phases Architecture ([`grammar/conceptual_model.qmd`](start/blueprint.qmd), [`grammar/block_rules.qmd`](language/document-structure.qmd))**:
  - Formalized **Phase 1: STAGING (Pre-Production Setup)**: *"Before shooting, we setup the stage first."* All invariant setup blocks (`[INTENT]`, `[LOGIC]`, `[AESTHETIC]`, `[OPENING]`) establish the initial frame canvas ($S_0$) with zero kinetic progression.
  - Formalized **Phase 2: EXECUTION (Kinetic Production / Rolling Camera)**: Active timeline blocks (`[EXECUTION]`) where sequential state transitions unfold ($S_n = f(S_{n-1} \mid \text{STAGING})$).
- **[Theory / Macroblocks] 5 Core Macro-Block Specifications ([`grammar/macroblocks/`](language/macro-blocks/overview.qmd))**:
  - Authored dedicated 1-to-1 specifications for the foundational containers:
    - [`[INTENT]`](language/macro-blocks/intent.qmd): High-level creative north star, subtext, and anti-bloat focus.
    - [`[LOGIC]`](language/macro-blocks/logic.qmd): Reasoning bridge guiding model visual planning and priming upstream LLM token prediction.
    - [`[AESTHETIC]`](language/macro-blocks/aesthetic.qmd): Visual lookbook, wardrobe, lighting ratio, and invariant cinematic texture.
    - [`[OPENING]`](language/macro-blocks/opening.qmd): Static first-frame visual anchor ($S_0$) with zero kinetic movement.
    - [`[EXECUTION]`](language/macro-blocks/execution.qmd): Sequential, line-by-line kinetic state transitions ($1\text{ line} = 1\text{ macro-state}$).
  - Codified the **Open Block Principle ($B \in \mathcal{B}$)**, allowing creators to declare custom macro containers for specialized pipelines.
  - Explicitly disambiguated Macro-Blocks (standalone container headers) from the spatial staging tag `[BLOCK]`.
- **[Theory / Substates] 16 Single-Dimension Coordinate Tags ([`grammar/substates/`](language/sub-states/overview.qmd))**:
  - Formalized the **Single-Dimension Law**: each sub-state tag governs strictly one isolated physical or optical dimension.
  - Authored dedicated coordinate specifications:
    - **Core Triad**: Camera Optics & Movement ([`[CAM]`](language/sub-states/camera.qmd)), Physical Performance & Micro-Anatomy ([`[ACT]`](language/sub-states/action.qmd)), Foley & Diegetic Sound ([`[AUDIO]`](language/sub-states/foley.qmd)).
    - **Spatial & Motion Coordinates**: Spatial Staging ([`[BLOCK]`](language/sub-states/blocking.qmd)), 180-Degree Line & Eyelines ([`[AXIS]`](language/sub-states/axis.qmd)), Optical Focus & DoF ([`[FOCUS]`](language/sub-states/focus.qmd)), Dynamic Lighting ([`[LIGHT]`](language/sub-states/lighting.qmd)), Motion Speed ([`[SPEED]`](language/sub-states/speed.qmd)).
    - **Production & Narrative Elements**: Spoken Dialogue ([`[DIAL]`](language/sub-states/dialogue.qmd)), Musical Score ([`[MUSIC]`](language/sub-states/score.qmd)), Prop State Machine ([`[PROP]`](language/sub-states/props.qmd)), Crowd Density ([`[CROWD]`](language/sub-states/crowd.qmd)), Environmental Physics ([`[ENV]`](language/sub-states/environment.qmd)), Visual FX ([`[VFX]`](language/sub-states/vfx.qmd)), State Mutation ([`[STATE]`](language/sub-states/state-boundaries.qmd)), Transitions ([`[TRANS]`](language/sub-states/transitions.qmd)), and Custom Protocols ([`[CUSTOM]`](language/sub-states/custom-tags.qmd)).
- **[Theory / Audit Engine] Dedicated Script Supervisor Audit Engine ([`grammar/script_supervisor_audit.md`](craft/script-supervisor.qmd))**:
  - **4 Scene Topologies**: Context-aware continuity rules for *Continuous Real-Time*, *Parallel Cross-Cutting / Intercut*, *Discontinuous Montage / Trailer*, and *Spatial Journey / Portal*.
  - **5 Script Supervisor Audit Lenses**: Rigorous verification covering *Spatial & Axis*, *Temporal & State Progression*, *Prop & Inventory State Machine*, *Acoustic & Dialogue Architecture*, and *Block & Grammar Orthogonality*.
  - **Pre-Flight State Ledger**: Mental pre-visualization staging protocol for LLMs before line-by-line token generation.
  - **Automated Directorial Repair Recipes**: Deterministic self-correction formulas for axis violations, ghost props, lookbook bleeding, and AI morphing risks.
- **[Theory / Modules] Production Modules Architecture ([`modules/`](craft/workflows/overview.qmd))**:
  - Established decoupled operational extensions for real-world production setups:
    - **Multimodal Character Reference** ([`modules/character_reference.md`](craft/workflows/reference-assets.qmd)): Direct `@actor as <label>` binding syntax.
    - **Token Mapping Dictionaries** ([`modules/token_mapping.md`](craft/workflows/token-mapping.qmd)): Reusable shorthand placeholders (`LOC01`, `WARD01`) to optimize prompt token limits.
    - **Multi-Clip Video Continuation** ([`modules/video_continuation.md`](craft/workflows/continuation.qmd)): Multi-clip state carryover protocol (`@video1`).
    - **Platform Syntax Adapters** ([`modules/seedance25_syntax.md`](language/inline-syntax.qmd)): Native syntax mapping for platform-specific pipelines.
- **[Theory / Glossary] Master Framework Glossary Hub ([`grammar/glossary.qmd`](glossary/index.qmd))**:
  - Authored a standalone glossary organizing 25+ framework terms into 4 functional domains (*Foundations & Pillars*, *Structural Units*, *Directorial Laws*, *Extensibility & Protocols*) with cross-references to theoretical definitions.
- **[Theory / Reference Gallery] Directorial Reference Gallery ([`scripts/`](scripts/overview.qmd))**:
  - Established verified production script exhibits with full directorial analysis:
    - `Baseline Cinema (Horror POV)` ([`scripts/baseline_cinema_script.md`](scripts/edges-in-the-wind.qmd))
    - `Seedance Dialogue (Laundromat)` ([`scripts/seedance25_dialogue_script.md`](scripts/halfway-up.qmd))
    - `Video Continuation (Auditorium)` ([`scripts/video_continuation_script.md`](scripts/under-the-glass.qmd))
    - `Token Mapping (Comedy)` ([`scripts/token_mapping_script.md`](scripts/the-grand-continental.qmd))
    - `Rules of Thumb & Directorial Cheatsheet` ([`scripts/rules_of_thumb.md`](craft/directing.qmd))
- **[Theory / Workflows] Directorial Workflows & Script Density Profiles ([`grammar/directorial_workflows.md`](craft/workflows/writing.qmd))**:
  - Codified formal directorial workflows, script density profiles (Full, Concise, Tagless, Audit), and pipeline integration standards.

---

### II. Documentation Website (Quarto Platform & Extension)

#### Added
- **[Extension / Lua] Auteur Script Visual Renderer (`_extensions/auteur/`)**:
  - **Pandoc / Quarto Lua Filter (`_extensions/auteur/auteur.lua`)**: Converts raw ```` ```{.auteur} ```` code blocks into visual shooting boards with interactive Bootstrap 5 Staging modals (`[INTENT]`, `[LOGIC]`, `[AESTHETIC]`, `[OPENING]`), optional centered scene titles with rules, and dashed waterfall Execution shot cards ($1\text{ line} = 1\text{ macro-state card}$).
  - **Interactive Plain / Visual Script Toggle**: Built-in floating action button (`<i class="bi bi-code-slash"></i>`) allowing instant client-side switching between the interactive Visual Canvas and the raw Plain Script across all ```` ```auteur ```` blocks.
  - **Visual Design Tokens (`_extensions/auteur/auteur.css`)**: Capsule badge pills, dashed shot cards, bold `[TAG]` coordinate formatting, blue character entity highlight (`.auteur-char`) scoped to explicit `@ref as <label>` staging declarations, and copy-script toolbar with light/dark theme parity.
- **[Site / Portal] Comprehensive Documentation Portal (Quarto)**:
  - **5 Structured Section Landing Hubs**: Authored uniform Quarto overview documents across all 5 sections ([`grammar/overview.qmd`](start/blueprint.qmd), [`grammar/macroblocks/overview.qmd`](language/macro-blocks/overview.qmd), [`grammar/substates/overview.qmd`](language/sub-states/overview.qmd), [`modules/overview.qmd`](craft/workflows/overview.qmd), and [`scripts/overview.qmd`](scripts/overview.qmd)) with architecture maps and chapter roadmaps.
  - **Posit Brand System Integration (`_brand.yml`, `custom.css`)**: Established cinematic color palette (Sapphire blue `#3b82f6`, Amber gold `#f59e0b`, Emerald, Slate), Google Fonts typography (`Inter`, `JetBrains Mono`), and dual light (`cosmo` + `brand`) and dark (`darkly` + `brand`) theme layering.
  - **Mobile-Responsive Architecture**: Optimized viewport layouts with touch-scrolling (`overflow-x: auto`) for MathJax/KaTeX display containers and normalized grid vertical rhythm.
- **[Site / Showcase] Homepage Production Exhibit Showcase ([`index.qmd`](index.qmd))**:
  - Interactive specification homepage featuring a curated narrative roadmap, responsive `.workflow-pipeline` visual banners, and live production exhibits with native Quarto video playback, floating model indicator badges (`Seedance 2.0` / `Seedance 2.5`), and Dreamina platform links.
