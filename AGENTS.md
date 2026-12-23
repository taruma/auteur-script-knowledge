# Auteur Script knowledge base

Work with Taruma Sakti as a technical editor and structural critic. This repository teaches a language for preserving cinematic intent. Read `FRAMEWORK_INTENT.md` and the active Blueprint, Glossary (including its YAML), block rules, Execution, taxonomy, workflows and audit pages under `start/`, `language/`, `craft/` (including `craft/workflows/`), `research/` (`specs/` and `studies/`), and `glossary/` before discussing theory or editing. Check the relevant reference, craft and example pages against one another.

## 1. Editorial contract

The documented language is **Auteur Script v0.4.0** (specification version). The published knowledge base site is **website v1.1.0** (site version) — keep these two version tracks explicitly distinct. Compatibility baseline is ScriptFlow `813083c`. Consult its Glossary, Grammar Contract, parser, exporter, example catalog and Script Supervisor checklist for observable behavior. Keep ScriptFlow read-only. Resolve discrepancies explicitly. In particular, cues have an order, and overlap is possible. The text parser does not schedule a performance.

- **Principles.** Preserve the author's grounded first-person reflections. Describe what readers can visualize, change and compare. Keep state mathematics as thinking notation. Avoid inventing experience, model capabilities or experimental evidence.
- **Language.** Keep a dedicated reference for each Macro-Block and each documented Sub-State form. A Macro-State is one nonempty Execution line. A Sub-State is an arrow-separated unit. Distinguish syntax, accepted extensions and plain fallback. Separate a narrative beat and a shot from a line. Keep theory abstract and link to actual scenes for demonstrations.
- **Craft.** Explain the creative problem, a choice and a reason to make a different choice. Group all recommendations and diagnostic guidance in the craft path. Keep language pages descriptive.
- **Workflows.** Show what happens to the original, what a derived copy retains, and what a reader must reconsider. Keep software interfaces and vendor dialects out of public language guides.
- **Examples.** Use only current bundled ScriptFlow scripts for narrative examples. Preserve exact text and associated Studio links. Label patterns and projections. Retain the source IDs and addresses on checked fences. Keep originals available in the gallery. Run `node tools/check-scriptflow.mjs ../ScriptFlow` for relevant changes. The Quarto site must still build on its own.
- **Footage.** Follow the inline player instructions in `README.md`. Check the gallery and corresponding script page against Vector Film. Keep the script available on its own when no matching footage is confirmed.
- **History.** Never modify `_dropbox/`. Keep `notes/` private, outside Git and Quarto. Do not publish experimental materials or old script and footage pairs. Keep prior releases intact.
- **URL compatibility.** Update `tools/legacy-links.json` when moving a published page or heading. Link to canonical sources in current guides. Test the legacy paths and fragments after a full render.
- **Coverage.** Update the relevant page, overview, glossary, cross-links, reader navigation and example checks together when a concept changes. Preserve useful URLs and term keys. Keep the root README a concise router. Keep private editorial documents out of the site.
- **Voice.** Write in plain English. Use short descriptive headings, a lead-in that explains the purpose of each example, and a takeaway that helps readers make a decision. Preserve selectable definitions, persistent anchors, light and dark themes and copyable source text. Never add an author approval marker yourself. Return changed verified material to review.

### Editing for depth

Use the author’s own passages as evidence for first-person experience. Keep personal doubts, humor and useful analogies when they explain a decision. Mark newly drafted first-person interpretations in `AUTHOR_REVIEW.md`. Never turn a teaching exercise into a claim that Taruma conducted an experiment.

Give a reference page a short answer people can find quickly. Follow it with the part worth studying, such as the difference between two views, a prop’s journey, or the reason a detail becomes audible. Explain filmmaking vocabulary in place. Put recommendations and exceptions in the linked craft section. A short page can stay short when the question has been answered.

Preserve the original addresses when quoting a catalog line. Use the Macro-State reader documented in `README.md`. Check that a changed excerpt still belongs to its source and that an imagined alternative is clearly presented as an exercise. Keep first-time readers on the short path unless they choose to go deeper.

## 2. Quarto Website Engineering & Build Verification

When editing or creating documentation files:
1. **Consult Workspace Skills**: Consult `.agents/skills/quarto-authoring` for Quarto markup, callout boxes (`> [!NOTE]`, `> [!TIP]`, `> [!IMPORTANT]`), cross-references, Mermaid diagrams, and LaTeX math formatting.
2. **Preserve Relative Markdown Links**: Intra-document links must strictly use relative markdown paths (e.g., `[Camera](language/sub-states/camera.qmd)` or `[Intent](language/macro-blocks/intent.qmd)`). Quarto automatically resolves these to valid HTML paths during compilation.
   - **Layer 0 Hyperlink Prohibition**: Layer 0 files (`AGENTS.md`, `FRAMEWORK_INTENT.md`) are explicitly excluded from Quarto HTML compilation (outside the render list in `_quarto.yml`). Consequently, **never author clickable markdown links to Layer 0 files** in published documents (such as `CHANGELOG.md`, `language/*`, `craft/*`, or `scripts/*`). Reference them strictly as unlinked inline code (e.g., `AGENTS.md`) to prevent broken 404 links on the compiled website.
3. **CLI & Build Verification Policy**:
   - **Do NOT run full site render automatically**: Never run `quarto render` or `quarto render --to html` across the whole site on routine file edits.
   - **Targeted Single-File Check (If needed)**: If validating LaTeX math, complex callouts, or layout for an edited document, compile only that specific file (e.g., `quarto render path/to/file.md`).
   - **Full Site Render (On-Demand / Structural Only)**: Run full `quarto render` only when explicitly requested by Taruma, or when altering navigation/global config in `_quarto.yml`, `_brand.yml`, or `styles/*.css`.
   - **Live Preview**: Use `quarto preview` when running an interactive local dev server.
4. **Design System Integrity**: Keep global stylesheets decoupled under `styles/` (`theme-light.scss` and `theme-dark.scss` for palette/font tokens including `--as-sidebar-bg`, `layout.css` for the desktop 3-column shell, sidebars, edge rails, and `VIEW` controls, `base.css` for typography, navbar, and global chrome, `components.css`, `media.css`) and study-only styles scoped under `research/studies/assets/eval.css`. Rely on `_brand.yml` as the single source for Google Fonts (`Newsreader`, `Inter`, `JetBrains Mono`) and preserve warm-paper light (`cosmo` + `theme-light.scss`) / cinema-charcoal dark (`darkly` + `theme-dark.scss`) theme parity (keeping Okabe–Ito evaluation chart colors intact).
   - **Layout SSOT (`styles/layout.css`)**: Desktop 3-column widths (`--as-left-w`, `--as-right-w`, `--as-body-w`, `--as-media-w`, `--as-wide-w`) and the documented Quarto/browser override contract live in `styles/layout.css` (with compact `992px–1199.98px` rail overrides). Do **not** add a `grid:` block back to `_quarto.yml` expecting it to control desktop widths, and do **not** duplicate pixel `max-width` values inside study/component CSS — reference `var(--as-body-w)`, `var(--as-media-w)`, or `var(--as-wide-w)`.
   - **Collapsible Rails, View Controls & Pinned Header (`styles/sidebar-toggle.html`)**: `navbar.pinned: true` keeps the header fixed (never Headroom auto-hide); `styles/sidebar-toggle.html` syncs `--as-header-h` via `ResizeObserver`, manages independent `as-sidebar-collapsed` / `as-toc-collapsed` `localStorage` state with full-height flush outer-edge close tabs and labeled book-spine reopen rails mounted inside `#quarto-content` (styled in `styles/layout.css` to respect its Quarto/browser override contract), and mounts contextual right-rail `VIEW` controls (`as-text-size`, plus bulk `Videos`, `Scripts`, `Format`, `Callouts`, and `as-hide-terms` `Terms` toggles only when matching elements exist on the page).
   - **Wide Content Blocks**: Use `.study-outset` (up to `var(--as-media-w)` / `1000px` for multi-column tables and diagrams) or `.eval-wide` (up to `var(--as-wide-w)` / `1360px` for extra-wide study strips and plates) — **never** built-in Quarto `.column-*` classes (`.column-body-outset`, `.column-page`, `.column-page-right`, etc.), which stamp nested `.page-columns.page-full` CSS grids onto `<main>`/`<section>`, offset tables asymmetrically, inject `#faf9f6` table backgrounds, and trigger `quarto.js` auto-collapse (see Override Contract #5 in `styles/layout.css`). Captions stay at `var(--as-body-w)`. On landscape `.auteur-card` blocks only, `.as-player-stage` (the video frame alone) breaks out up to `var(--as-media-w)` while header, playback bar, caption, and controls stay at `var(--as-body-w)`.
5. **Editorial Standards & Versioning Governance**:
   - Maintain 1-to-1 file separation across `language/macro-blocks/` and `language/sub-states/`.
   - Never alter or overwrite legacy archives in `_dropbox/`.
   - Approach every document with technical precision, maintaining the stance of a system architect, cinematographer, and technical writer.
   - **Version Bump Rule**: Only bump version numbers when explicitly requested by Taruma. Without explicit user instructions or release details, always assume every change is unreleased and document it under `[Unreleased]`.
6. **Dynamic Sidebar Title Resolution in `_quarto.yml`**:
   - **Landing Pages**: Explicitly define `text: "Overview"` for all section index pages (`overview.qmd`).
   - **Article Pages**: Omit hardcoded `text:` attributes in `_quarto.yml` sidebar lists so article links dynamically inherit the document's YAML frontmatter `title:`.
   - **YAML Frontmatter Mandate**: Every `.md` and `.qmd` document must define a clean, descriptive `title: "..."` in its frontmatter.
7. **Changelog Governance & Autonomous Documentation Cascade**:
   - **Active `[Unreleased]` Anchor**: The top of `CHANGELOG.md` must always maintain an active `## [Unreleased]` section. All ongoing manual reviews, concept adjustments, and refinements must be recorded under `[Unreleased]` until Taruma explicitly requests a version release.
   - **Autonomous Cascade Mandate**: Unless explicitly instructed otherwise (*e.g., "scratch draft only"* or *"ignore docs"*), the AI agent MUST proactively update all relevant documentation—including `CHANGELOG.md` under `## [Unreleased]`, `AGENTS.md` (if governance, workflows, or rules evolved), and manifest router files when routes change—as part of the primary implementation cycle. Taruma should never have to ask the agent to document its work.
   - **Domain-First Structure**: Group changes under two primary isolated domains:
     - `### I. Framework & Theory (Auteur Script Specification)`: Core state math, macro-blocks, coordinate tags, audit engine, production modules, and reference scripts.
     - `### II. Documentation Website (Quarto Platform & Extension)`: Quarto Lua filters, visual renderers, design tokens, responsive layouts, and website components.
   - **Initial Release Purity (No `Changed`/`Fixed` in Baseline)**: In an initial baseline release (`v0.1.0`), all items must be categorized strictly under `Added`. Reserve `Changed`, `Fixed`, `Deprecated`, and `Removed` exclusively for subsequent releases (`v0.1.1`, `v0.2.0+`).
   - **Capabilities Over File-Tree Dumps**: A changelog documents *semantic capabilities and directorial features*, not file-system paths. Never dump raw directory listings or cram dozens of tag links into run-on sentences. Link to canonical section landing hubs (`overview.qmd`).
   - **Private Scaffolding Isolation & Zero Layer 0 Links**: Never leak internal developer mechanics into public release notes (e.g., internal branch file renames, single image assets, CSS margin tweaks during WIP, or internal AI prompt rules from `AGENTS.md`). While referencing governance milestones or protocol updates in `CHANGELOG.md` is permitted, always write them as unlinked inline code (`AGENTS.md`), never as clickable markdown links.
8. **Git Operations Invariant & Proactive Commit Message Proposals**:
   - **Strict Human-in-the-Loop Rule (Never Commit Autonomously)**: The AI agent must NEVER run `git commit` or `git push` on Taruma's behalf. Committing and pushing are strictly human-in-the-loop actions reserved for Taruma.
   - **Proactive Semantic Commit Message**: Upon concluding every verified task or milestone, the AI agent MUST proactively provide a ready-to-copy commit message string (message text only, omitting shell command boilerplate):
     ```text
     <type>(<scope>): <concise intent>

     [Optional bulleted body details if necessary to explain rationale or scope]
     ```
     This allows Taruma to easily copy-paste the message directly into a Git GUI or CLI, eliminating the friction of writing messages or relying on external generators.
   - **Conventional Commits Standard**: Format commit suggestions using semantic prefixes (`feat:`, `fix:`, `docs:`, `refactor:`, `chore:`) aligned with the modified layer. Keep the subject line punchy; append concise bullet points only when essential context or architectural rationale cannot fit in the subject.
   - **Ground-Truth Derivation from Full `git diff HEAD`**: The proposed commit message must be derived strictly from the **complete pending diff across the working tree against `HEAD`** (`git diff HEAD` or staged + unstaged changes), never from conversational recency, single-file isolation, discarded drafts, or unexecuted plans. The agent must actively run a diff command before formulating the message to ensure 100% factual alignment with everything currently being committed.
9. **Version Tracks (Website vs. Specification) & Announcement Synchronization**:
   - **Independent Version Tracks**: Keep the **website/knowledge base version** (currently `v1.1.0`, tracked in `CHANGELOG.md`, `index.qmd`, `README.md`, and `_quarto.yml` `page-footer`) explicitly distinct from the **Auteur Script specification version** (currently `v0.4.0`). Never bump the language specification version when releasing website UX, extension, navigation, or editorial changes — and vice versa.
   - **Website Release Scope**: Patch/minor/major bumps to the website track cover the Quarto site, extensions, layout, interactive reader, and published guide releases (tag `v*` on release if requested by Taruma).
   - **Specification Release Scope**: Changes to core framework theory, state math, macro-blocks, or sub-state syntax belong to the Auteur Script specification version.
   - **Announcement Dismissal Synchronization**: Quarto's `announcement` feature strictly computes dismissal IDs from MD5 hashing of `content` (it does not support a separate `id:` config parameter). To reset dismissal banners upon release milestones, embed the website release version directly in the `content` string (e.g. `**Website v1.1.0**:`).
10. **Author-Verified Document Designation (`✅`)**:
   - Only documents personally audited and verified by Taruma may include the `✅ ` prefix in their frontmatter `title:` (e.g. `title: "✅ The Auteur Script Blueprint"`).
   - Prefixing the YAML `title:` automatically propagates the indicator across the page `<h1>`, sidebar navigation menu, breadcrumbs, search index, and browser tab with zero template overhead.
   - The root homepage (`index.qmd`) title remains clean (`title: "Auteur Script"`).

---
