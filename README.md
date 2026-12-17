# Auteur Script

**A plain-text language for expressing, preserving and editing cinematic intent.** The guide documents **Auteur Script v0.4.0**. The script holds the idea. Footage is one possible realization.

[Read the site](https://auteur-script.taruma.my.id) · [Your first scene](start/first-scene.qmd) · [Reference scripts](scripts/overview.qmd)

## Choose a path

- [Foundations](grammar/overview.qmd) and [the Blueprint](grammar/conceptual_model.qmd) explain how Taruma Sakti developed the language.
- [Document structure](grammar/block_rules.qmd), [Macro-Blocks](grammar/macroblocks/overview.qmd), [inline syntax](grammar/tag_taxonomy.md) and the [Glossary](grammar/glossary.qmd) describe the written forms.
- [Directorial craft](grammar/execution_director.md) and [review](grammar/script_supervisor_audit.md) explore choices and tradeoffs.
- [Creative workflows](modules/overview.qmd) cover references, alternative edits and multi-part scenes.

For a longer study, follow one scene through [the Blueprint](grammar/conceptual_model.qmd#sec-why-tags), [the opening photograph](grammar/macroblocks/opening.md#sec-frame-study) and [the choice of camera move](grammar/substates/tag_cam.md#sec-one-camera). Then try [reviewing a second scene](grammar/script_supervisor_audit.md#sec-worked-review) without playing a clip.

## Build independently

With Quarto installed, run `quarto preview` to read locally or `quarto render` for the complete site in `_site/`. The published scripts are self-contained text. Neither ScriptFlow nor Vector Film is required to build the site. Use the preview server and an internet connection to test embedded playback.

## Show one Macro-State

For a catalog excerpt, use a single line in a `.text` fence with `title`, `source-id` and `cue`. Use `cue="S4"` for the whole line or `cue="S4.3-7"` for a range, as in the [Blueprint](grammar/conceptual_model.qmd#sec-timeline-decomposition). If a projection drops cues, record the surviving positions in `cue-map`, for example `cue-map="2,7"` for the [VFX selection](modules/editing.qmd#sec-extract).

Use `.macro-state` with `title="Syntax pattern"` for a one-line placeholder pattern. Use `.auteur` for a full script or a timeline with its own `[EXECUTION]` header. The reader adds addresses only in the visual view.

## Check the source examples

The editorial baseline is [ScriptFlow at 2f65781](https://github.com/taruma/ScriptFlow/tree/2f65781aaa7788c987ec85817ea0eef47966dc4f). For a compatibility check only, use a local checkout with its dependencies installed and a Node version that can import TypeScript directly (tested with Node 25).

```powershell
node tools/check-scriptflow.mjs ../ScriptFlow
```

The checker reads the catalog and uses the checkout's core to compare text, addresses, selections, diagnostics and exports. It never updates the examples. If the revision changes, review the differences before replacing source text or expected results. See [the author review list](AUTHOR_REVIEW.md) and [release history](CHANGELOG.md).

## Maintain inline players

The [gallery](scripts/overview.qmd) and script pages share sources in [scripts/_metadata.yml](scripts/_metadata.yml). Use the same shortcode in both places, for example `{{< footage museum-heist >}}`. Mark entries without confirmed footage as *Script only*.

For an MP4, match the script ID to `scriptflow_id` in Vector Film’s `extras/clips.yaml`. Set `src` to `base_url` followed by a slash and the URL-encoded `file` value. Copy the matching still from `extras/covers` to `scripts/posters/<script-id>.webp`. Set `portrait: true` for vertical footage. Keep the catalog’s Studio link on the script page.

For a film, set `youtube` to the ID from the scene’s `video_url` and use its release title. For *Incompleteness*, the script ID and URL retain the working title *No Taste*. The gallery plays from the beginning. For each part, use the transcript to choose a start time in seconds, for example `{{< footage no-taste start=43 >}}`. Check playback and timestamps in a browser. The ScriptFlow checker covers the original Studio links.

Written by [Taruma Sakti](https://github.com/taruma).
