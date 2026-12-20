# Auteur Script

**A plain-text language for expressing, preserving and editing cinematic intent.** This knowledge base (**website v1.0.0**) documents **Auteur Script v0.4.0** (versioned separately). The script holds the idea. Footage is one possible realization.

[Read the site](https://auteur-script.taruma.my.id) · [Your first scene](start/first-scene.qmd) · [Reference scripts](scripts/overview.qmd)

## Choose a path

- [Foundations](foundations/overview.qmd) and [the Blueprint](foundations/blueprint.qmd) explain how Taruma Sakti developed the language.
- [Document structure](language/document-structure.qmd), [Macro-Blocks](language/macro-blocks/overview.qmd), [inline syntax](language/inline-syntax.qmd) and the [Glossary](glossary/index.qmd) describe the written forms.
- [Directorial craft](craft/directing.qmd) and [review](craft/script-supervisor.qmd) explore choices and tradeoffs.
- [Creative workflows](workflows/overview.qmd) cover references, alternative edits and multi-part scenes.
- [Research](research/overview.qmd) hosts the **Active Baseline SSOT** [Auteur Script RFC (v0.4.0)](research/auteur-script-rfc.qmd), exploratory proposals such as the Rehearsal RFC and SPEC (SSOT here; implementation lives on ScriptFlow's isolated `auteur-rehearsal` branch while `r2` is evaluated, not merged into `main`), and empirical studies & essays under `research/studies/` (starting with [Grocery Run Evaluation](research/studies/grocery-run-seedance-eval.qmd)).
- [Resources](resources/overview.qmd) gathers companion materials meant to be read alongside the site, including webinar slide decks and external tool links.

For a longer study, follow one scene through [the Blueprint](foundations/blueprint.qmd#sec-why-tags), [the opening photograph](language/macro-blocks/opening.qmd#sec-frame-study) and [the choice of camera move](language/sub-states/camera.qmd#sec-one-camera). Then try [reviewing a second scene](craft/script-supervisor.qmd#sec-worked-review) without playing a clip.

## Build independently

With Quarto installed, run `quarto preview` to read locally or `quarto render` for the complete site in `_site/`. The published scripts are self-contained text. Neither ScriptFlow nor Vector Film is required to build the site. Use the preview server and an internet connection to test embedded playback.

## Show one Macro-State

For a catalog excerpt, use a single line in a `.text` fence with `title`, `source-id` and `cue`. Use `cue="S4"` for the whole line or `cue="S4.3-7"` for a range, as in the [Blueprint](foundations/blueprint.qmd#sec-timeline-decomposition). If a projection drops cues, record the surviving positions in `cue-map`, for example `cue-map="2,7"` for the [VFX selection](workflows/editing.qmd#sec-extract).

Use `.macro-state` with `title="Syntax pattern"` for a one-line placeholder pattern. Use `.auteur` for a full script or a timeline with its own `[EXECUTION]` header. The reader adds addresses only in the visual view.

## Check the source examples

The editorial baseline is [ScriptFlow at 813083c](https://github.com/taruma/ScriptFlow/tree/813083c35901288f1ecb1be58c01068ddac90115). For a compatibility check only, use a local checkout with its dependencies installed and a Node version that can import TypeScript directly (tested with Node 25).

```powershell
node tools/check-scriptflow.mjs ../ScriptFlow
```

The checker reads the catalog and uses the checkout's core to compare text, addresses, selections, diagnostics and exports. It never updates the examples. If the revision changes, review the differences before replacing source text or expected results. See [the author review list](AUTHOR_REVIEW.md), [release notes](docs/release/README.md), and [changelog](CHANGELOG.md).

## Maintain inline players

The [gallery](scripts/overview.qmd) and script pages share sources in [scripts/_metadata.yml](scripts/_metadata.yml). Use the same shortcode in both places, for example `{{< footage museum-heist >}}`. Mark entries without confirmed footage as *Script only*.

On guide pages, use `{{< auteur-card ... >}}` (backed by `scripts/src/*.txt`) to embed the clip alongside selectable script slices, Staging toggles, and a **Full script** popup modal. Reference scripts and the gallery intentionally keep `{{< footage ... >}}` separate from the full `.auteur` script block. See the [author guide](docs/auteur-card-guide.md) for selector syntax and hide/collapse options, and the [extension developer guide](_extensions/auteur/README.md) for architecture and maintenance.

For an MP4, match the script ID to `scriptflow_id` in Vector Film’s `extras/clips.yaml`. Set `src` to `base_url` followed by a slash and the URL-encoded `file` value. Copy the matching still from `extras/covers` to `scripts/posters/<script-id>.webp`. Set `portrait: true` for vertical footage. Keep the catalog’s Studio link on the script page.

For a film, set `youtube` to the ID from the scene’s `video_url` and use its release title. For *Incompleteness*, the footage ID retains the working title *No Taste*. The canonical page is `scripts/incompleteness.html`. The gallery plays from the beginning. For each part, use the transcript to choose a start time in seconds, for example `{{< footage no-taste start=43 >}}`. Check playback and timestamps in a browser. The ScriptFlow checker covers the original Studio links.

## Preserve published links

The source folders follow the reading paths in the navigation. The manifest in [tools/legacy-links.json](tools/legacy-links.json) records old routes and section destinations. Quarto generates redirects after rendering. Keep internal links pointed at the current source pages. When a section has been retired, map its old fragment to the closest current section or guide.

After a full render, run the compatibility check with Quarto’s bundled runtime.

```powershell
quarto run tools/legacy-links.ts --check _site
```

## License

- **Knowledge, documentation & data charts**: [CC BY 4.0](LICENSE) — all written content (guides, specs, glossary, essays, studies, slide text) and original data charts are free to share and adapt with credit to Taruma Sakti and a note of any changes.
- **Code, extensions, styling & reference scripts**: [MIT](LICENSE-CODE) — all source code, Quarto extensions, tooling, stylesheets, and plain-text reference scripts match [ScriptFlow](https://github.com/taruma/ScriptFlow/blob/main/LICENSE).
- **Brand assets & visual media**: **All Rights Reserved** (`© 2026 Taruma Sakti`, or their respective owners) — unless noted otherwise, logos, marks, posters, photos, stills, and generated imagery may not be copied, redistributed, or reused without permission. Externally embedded videos remain governed by their own rights.

Anyone is free to write their own scripts in Auteur Script and build compatible tools.

Written by [Taruma Sakti](https://studio.taruma.my.id).
