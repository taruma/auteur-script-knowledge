# Auteur Quarto Extension — Developer Guide

`_extensions/auteur/` provides the visual Auteur Script canvas, inline footage player, and unified **Auteur Card** component for Quarto.

For authoring examples and the full selector reference, see [`docs/auteur-card-guide.md`](../../docs/auteur-card-guide.md).

## Extension layout

| File | Role |
|---|---|
| `_extension.yml` | Registers filters (`auteur.lua`, `auteur-card.lua`), shortcodes (`footage.lua`, `auteur-card-shortcode.lua`), and `auteur.css`. |
| `auteur.lua` | Unified script-only renderer for `.auteur` (auto-detecting full/standalone scripts, single-line catalog excerpts via `cue=`, and single-line syntax patterns, with optional `mode="excerpt"|"pattern"` and arbitrary starting address `start="S5"` / `start="S5.3"`), keeping legacy `.macro-state` and `.text` (`source-id` + `cue`) aliases working identically on one visual canvas (`── TITLE ──`, floating hover controls, dashed `.auteur-shot-card` monospace waterfall). |
| `footage.lua` | Renders standalone `{{< footage id >}}` players (used by the gallery, script pages, and legacy inline embeds). |
| `card-core.lua` | Shared Lua engine for the unified Auteur Card (`M.render(opts)`), including optional `size="compact"|"body"|"wide"` (default `"body"`). |
| `auteur-card.lua` | Thin Pandoc filter forwarding fenced ```` ```{.auteur-card ...} ```` blocks to `card-core.lua`. |
| `auteur-card-shortcode.lua` | Thin Quarto shortcode forwarding `{{< auteur-card id ... >}}` calls to `card-core.lua`. |
| `auteur.css` | Light/dark styles for the script reader, excerpts, `.auteur-card` components, and `.as-player` custom video player. |
| `controls.html` | Event-delegated JavaScript powering toggles, modals, clipboard copy, and the `.as-player` MP4 enhancer. |

## Data flow (`card-core.lua`)

1. **Metadata lookup:** Reads `scripts/_metadata.yml` once per render (`cached_meta`), loading both `footage:` (MP4 URLs, portrait flag, YouTube IDs, canonical `page`) and `scripts:` (canonical `file` under `scripts/src/*.txt`, `footage` link, `anchor`, `start`, and `source_id`).
2. **Source resolution:** Resolves script text in order: explicit `file="..."` → `scripts[id].file` → inline `opts.raw`. Line endings are normalized to `\n`.
3. **Inline header guardrail & observed cues:** For inline text only (`is_inline == true`), `has_macro_header()` checks for a standalone `[HEADER]` line. Missing headers fail via `error(...)` unless `opts.block` is explicitly supplied, in which case `[<BLOCK>]` is prepended before parsing. Optional shortcode `cues="S5@11-15, S8@22-28"` (supporting both point ticks `label@time` and multi-segment ranges `label@start-end` in seconds or `MM:SS`) drives scrubber bands, ticks, and the **Jump to …** control-bar button without modifying the script source; when omitted, `[00:02]` brackets inside the script are used as before.
4. **Parsing & highlighting:** `parse_script()` mirrors `auteur.lua` (`EXECUTION`, `TIMELINE`, `BEATS`, `SHOTLIST` open Execution; other standalone uppercase headers create Staging blocks). Aesthetic tokens and `@ref as Name` labels are extracted across Staging blocks for inline highlighting.
5. **Selection & omission tracking:** `apply_selector()` parses comma-separated tokens without splitting inside `[...]`:
   - `STAGING` or named Staging block headers select Staging pills (setting `staging_partial = true` when fewer than all blocks are chosen).
   - `EXECUTION[...]`, `EXECUTION`, or shorthand `S2.7-9` / `1-3` select Macro-States and Sub-State ranges.
   - Tracks `omitted_before`, `omitted_after`, line gaps, and intra-line cue gaps to insert `• • •` dividers automatically.
6. **Copy vs. Plain view:** `build_plain_text()` returns two strings:
   - `copy_text`: Exact selected source lines with no UI addresses and no ellipsis markers (stored in `<textarea class="auteur-raw-script">`).
   - `view_plain_text`: Same text with `…` markers indicating omitted sections for reading clarity.
7. **Relative paths:** `resolve_root(rel)` prefixes paths with `quarto.project.offset` so poster images (`scripts/posters/<id>.webp`) and badge links (`scripts/<page>.html`) work at any directory depth.
8. **Unique IDs:** A monotonic `card_counter` generates `auteur-card-1`, `auteur-card-2`, … and modal IDs `auteur-card-N-modal-M` so multiple cards on one page never collide.

## CSS tokens & theming

`auteur.css` defines scoped custom properties with light/dark overrides under `.quarto-dark`:

- `.auteur-card` — `--card-rule`, `--card-rule-soft`, `--card-subtle`, `--card-muted`, `--card-accent`, `--dlg-bg`, `--dlg-border`
- `.auteur-full-modal` — `--modal-rule`, `--modal-rule-soft`, `--modal-subtle`, `--modal-muted`, `--modal-accent`, `--modal-active-bg`, `--modal-active-fg`, `--dlg-bg`, `--dlg-border`

Portrait cards automatically receive `.is-portrait`, constraining `.auteur-card-player` to `min(17.5rem, 48vh)` with `aspect-ratio: 480 / 854`.

## JavaScript controls (`controls.html`)

One delegated `click` listener on `document` handles every `.auteur-card` on a page:

- `.auteur-card-script-toggle` → toggles `.script-collapsed`, updates `aria-expanded`, caret (`▸`/`▾`), and label.
- `.auteur-card-video-toggle` → toggles `.video-collapsed`, updates `aria-expanded` and label.
- `.auteur-card-view-toggle` → toggles `.plain-mode` on cards with `tools="true"`.
- `.auteur-card-copy-btn` → copies `textarea.auteur-raw-script` on cards with `tools="true"`.
- `.auteur-seg-btn` → switches the Full Script modal between **Formatted** and **Raw** (`plain-mode`), keeping `aria-pressed` and `.is-active` synced.
- `.auteur-stage-tab` / `.auteur-stage-close` / `.auteur-stage-all-btn` → toggle individual Staging panels (`INTENT | LOGIC | AESTHETIC | OPENING`) or expand/collapse all inside `.auteur-full-modal`.
- `.auteur-full-copy-btn` → copies the full verbatim script inside `.auteur-full-modal`.

Staging pill modals inside the inline card reuse Bootstrap 5's `data-bs-toggle="modal"`. Inside the **Full script** modal, **Staging** renders as a compact horizontal toggle strip (`INTENT | LOGIC | ...`) with individual collapsible panels (starting collapsed, with `[AESTHETIC]` formatted as a `dt`/`dd` definition grid) so **Execution** (`S1`, `S2`, …) appears immediately at the top of the modal.

Inline `[TAG]` tokens render as color-coded chips (`.auteur-tag-cam`, `.auteur-tag-act`, `.auteur-tag-fx`, `.auteur-tag-bound`), Foley/Score/On-screen text use subtle chips, and dialogue lines render with structured speaker (`.auteur-dlg-speaker`), verb/language (`.auteur-dlg-meta`), delivery chip (`.auteur-dlg-delivery`), and quoted line (`.auteur-dlg-line`). Plain and Copy buffers remain 100% verbatim source text.

## ScriptFlow checker compatibility

`tools/check-scriptflow.mjs` verifies all 15 `.auteur` scripts inside `scripts/*.qmd` and `.text` catalog excerpts. Fenced `.auteur-card` blocks without a `source-id` are intentionally skipped by the checker so custom inline teaching fragments do not trigger false failures.

When editing any file under `scripts/src/`, keep the corresponding `scripts/*.qmd` copy aligned (or migrate the checker once gallery pages switch directly to `scripts/src/*.txt`).

## Testing changes

1. Render representative pages across depths:
   ```powershell
   quarto render language/sub-states/vfx.qmd
   quarto render language/sub-states/camera.qmd
   quarto render craft/directing.qmd
   ```
2. Verify the inline header guardrail throws on a headerless `.auteur-card` fence without `block=`.
3. Run the ScriptFlow compatibility check:
   ```powershell
   node tools/check-scriptflow.mjs ../ScriptFlow
   ```
4. Check rendered poster paths (`scripts/posters/*.webp`), badge links/anchors, and both light and dark themes in a browser.
