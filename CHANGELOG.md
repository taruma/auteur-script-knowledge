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

### II. Documentation Website (Quarto Platform & Extension)

#### Fixed

- Ruled Quarto float tables now default to left-aligned headers and cells rather than inheriting center alignment from `.quarto-figure-center` (explicit Markdown column alignment still overrides).
- The glossary filter and shortcodes now resolve the project root safely when `quarto.project.directory` is unavailable, preventing crashes during standalone or emulated-filter renders.
- The [Grocery Run Evaluation](research/studies/grocery-run-seedance-eval.qmd) chart and tooltip now show a 27.5% probability of “No major failure” for Test 02, matching the original evaluation and study text.

#### Added

- Added **You, Everywhere (Part 1)** ([Manual Trials](research/studies/you-everywhere-part-1.qmd), `Rev 1.0`, $R_1$–$R_9$, `18` clips across `12` distinct worlds, Triads A–C, plus `34` linked **Rules of thumb**) to the **Research → Studies & essays** sidebar and [Research overview](research/overview.qmd), with externalized JSON payloads (`assets/ye-data/`) and a fast local authoring profile (`_quarto-fast.yml`). Part 2 (`you-everywhere-part-2.qmd`) remains hidden as an unpublished draft.
- Added a lightweight shared study stylesheet (`research/studies/assets/study.css`) with theme-aligned metadata grid, disclosure note, and serif abstract primitives so new studies stay decoupled from `Grocery Run Evaluation` chart and interactive assets.
- Added custom `.study-outset` (`--as-media-w` / `1000px`) and `.study-wide` (`--as-wide-w` / `1360px`, alongside legacy `.eval-wide`) containers inside the desktop 3-column shell — avoiding Quarto's built-in `.column-*` nested-grid collisions and sidebar auto-collapse — while keeping captions at body reading measure (`760px`).
- The [Grocery Run Evaluation](research/studies/grocery-run-seedance-eval.qmd) now uses an optimized `1200×630` social cover and matching preview description for Open Graph and Twitter/X cards. Readers can expand the cover below the abstract.

---

## [1.1.0] - 2026-12-21

*Website release `v1.1.0` · Documents **Auteur Script `v0.4.0`**.*

### I. Framework & Theory (Auteur Script Specification)

#### Added

- Consolidated the **Active Baseline SSOT** in the [Auteur Script RFC (v0.4.0)](research/specs/auteur-script-rfc.qmd), covering the two-phase Macro-Block grammar, 3-family Core Triad (8 dedicated kinds plus 4 outside-Triad categories), ordered-overlap arrow semantics, camera persistence and topologies, structural operations, catalog examples, drift registry (`ScriptFlow 813083c`), open questions, and revision history.
- Added the [Design decisions](research/specs/decisions.qmd) ADR log (`DEC-001`–`DEC-010`) recording accepted, deferred, and open design rationale separately from the timeless RFC.

#### Changed

- Aligned the language reference, [Blueprint](start/blueprint.qmd), and [Glossary](glossary/index.qmd) with the Active Baseline SSOT: reserved `$S_0$` for `[OPENING]` (using `STAGING` for `MB0..MBp`), added zero-indexed lookbook addressing, standardized ASCII `->` as canonical (Unicode `→` as an accepted input alias), clarified uppercase camera slots, visible `【text】` parsing, timestamp variants, reference forms, and **Core Triad** terminology (`ScriptFlow 813083c` compatibility baseline).
- Tightened [Glossary](glossary/index.qmd) definitions for `v0.4.0` precision across **The Core Triad**, **Tagless export**, **Vocal performance**, **Score**, **Token mapping**, and **Reference binding**, organized under four category sections.

### II. Documentation Website (Quarto Platform & Extension)

#### Added

- Added the **Auteur Script** brand identity suite (adaptive light/dark `[→]` mark, **Newsreader** wordmark, favicons, and Open Graph / Twitter social preview cards), repository licensing (**CC BY 4.0** for written guides and charts, **MIT** for code and reference scripts, **All Rights Reserved** for brand/media assets), and a 3-column footer with copyright, version colophon, and destination links.
- Added a custom progressive-enhancement MP4 player (`.as-player`) for `footage` and `auteur-card` embeds with docked controls, hairline toggle, playback speed, loop, mute, fullscreen scaling, keyboard shortcuts, and optional `cues=` segments (`Jump to …` button and clickable terracotta scrubber bands across 24 documentation embeds without altering `.txt` sources).
- Added per-card `size="compact" | "body" | "wide"` support to `auteur-card` (defaulting to **body / `720px`** site-wide, with **wide / `1000px`** on the three *Grocery Run Evaluation* run cards where only the video frame breaks out).
- Added contextual right-rail **`VIEW`** controls: site-wide text size (`A−` / `A` / `A+`), **`Frame`** (`S` / `M` / `L` override with reset), and page-scoped bulk toggles for `Videos`, `Scripts`, `Format`, collapsible `Callouts`, and inline glossary `Terms`.
- Added the [Research](research/overview.qmd) section separating **Specifications** ([Auteur Script RFC](research/specs/auteur-script-rfc.qmd), [Design decisions](research/specs/decisions.qmd), and SSOT [Rehearsal RFC](research/specs/rehearsal-rfc.qmd) / [Rehearsal v1 SPEC](research/specs/rehearsal-spec.qmd)) from **Studies & essays**, launching with [Grocery Run Evaluation](research/studies/grocery-run-seedance-eval.qmd) (`test-01` → `test-02` → `test-03`, Rev 1.2) featuring interactive charts, lightbox zoom, blind-audit replication notes, and director commentary.
- Added the [Resources](resources/overview.qmd) section for companion materials, opening with an embedded and full-screen Reveal.js viewer for the *Draft the World, Direct Every Beat* ScriptFlow webinar deck.
- Added a post-render search optimizer (`tools/optimize-search.ts`) that trims duplicate hidden script copies and UI button chrome (**2.1 MB → 755 KB**, **-64%**) and indexes all **40 Glossary terms** individually.

#### Changed

- Redesigned the site with a **modern digital textbook / film journal** aesthetic: **Newsreader** serif headings, **Inter** reading prose, **JetBrains Mono** syntax, **Warm Paper** light and **Cinema Charcoal** dark themes with terracotta accents, subtle ambient wash and grain, flat hairline tables and cards, pinned masthead with bracketed `[…]` navigation items, optically aligned Sun/Moon theme toggle, quiet arrowless scrollbars, and a centered **monograph title page** opening with the *Halfway Up* (`S8`) screenplay → Auteur Script → video progression.
- Reorganized site folders and navigation 1:1 with the sidebar (**Start here**, **Language reference**, **Craft & workflows**, **Reference scripts**, **Research**, **Resources**, **Glossary**, **Changelog**), keeping the top navbar to 6 items and preserving all historical paths and anchors (**81 redirects and 827 verified anchors**).
- Unified all three script-only reader forms (full/standalone scripts, catalog excerpts with original addresses, and headerless syntax patterns with `start=`) onto one `.auteur` canvas with floating top-right controls and dashed monospace shot cards.
- Refined `.auteur-card` editorial framing with `1.5px` top/bottom rules and a subtle bottom hairline beneath the header (no outer box).
- Redesigned the [Glossary](glossary/index.qmd) as a compact single-column hairline lexicon with `referenced` vs. `unreferenced` indicators, hover-only `#` permalinks, and horizontal wrapping trackbacks; scoped interactive inline popovers strictly to studies/essays while book/guide pages use calm non-clickable `°` markers clearly distinct from terracotta links.
- Set `toc-depth: 2` (top-level `H2` sections only) for all **Specifications** and the [Changelog](CHANGELOG.md), disabled the active-development announcement banner, opened external links in new tabs, updated the site title suffix to *Auteur Script by Taruma Sakti* and author link to `https://studio.taruma.my.id`, and added per-render Lua caching plus decoupled CSS modules.

#### Fixed

- Removed the duplicate empty sidebar search container, styled the detached Search overlay modal to match Light and Dark themes with a keyboard hint footer and `/` tooltip, and stripped Quarto's bogus leading `"Start here"` crumb so results display their real section.
- Fixed bottom-of-page sidebar push-up, collapsed edge-rail overlap, and flush outer-edge close tab positioning using pure CSS, and clamped the floating **`Back to top`** pill cleanly above the footer hairline and clear of the right rail.
- Fixed the blank vertical gap below the footer and right-rail `On this page` auto-collapse on study pages by anchoring the hidden glossary popover at `top: 0; left: 0; visibility: hidden;` and rendering it as `<div role="tooltip">` instead of `<aside>`.
- Wrapped the `.as-player` **`Jump to …`** cue chip cleanly onto a second row on portrait embeds and narrow mobile screens, fixed fullscreen MP4 scaling to fill the viewport, and boxed plain-text/untyped fenced code blocks consistently in both themes.

#### Removed

- Removed unused legacy glossary runtime assets and redundant navbar/announcement chrome.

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
