---
title: "Author review for the v0.4.0 alignment"
---

This checklist is for Taruma. The language version is v0.4.0. The site revision is unreleased. Neither revised foundation carries an approval marker.

## Third editorial pass

The original is knowledge commit [`90c97e4`](https://github.com/taruma/auteur-script-knowledge/tree/90c97e40530c8e036e361f7e8cfb9ea17e1bc88e). The first alignment was a working copy, preserved separately before this pass. The sources here are the revised draft. The language baseline remains ScriptFlow `2f65781`.

### Three passages to compare

| Page | Original emphasis | First v0.4.0 alignment | Current draft and question |
|---|---|---|---|
| [Blueprint](grammar/conceptual_model.qmd#sec-why-tags) | Tags help the director think like several crew members. | Tags make instructions easy to find and edit. | The line about tags as a cognitive tool is yours. The walk from lens to hands to unanswered call is new. Does the shift into the sound designer’s role sound like you? |
| [Opening](grammar/macroblocks/opening.md#sec-frame-study) | Six physical dimensions and a mandatory still-frame approach. | A short first-frame definition and the inherited view. | Six optional questions follow a single museum picture into movement. Would you keep all six, and in this order? |
| [Camera](grammar/substates/tag_cam.md#sec-camera-vocabulary) | A list of scales and operator moves. | Identity, persistence and recall. | Both are present. Can a reader explain how a pan would change the museum reveal? |

### New first-person writing to check

These are editorial proposals based on your stated intentions. The imagined edits are exercises. None is a report of a new experiment.

- [ ] [Origin](grammar/conceptual_model.qmd#sec-origin). The character-limit paradox and the willingness to spend characters on a reversible VFX edit.
- [ ] [Pillars](grammar/conceptual_model.qmd#sec-staging-scaffold) and [state equation](grammar/conceptual_model.qmd#sec-staging-equation). Taking Mark seriously and distinguishing Robert’s position from the audience’s knowledge.
- [ ] [Tags](grammar/conceptual_model.qmd#sec-why-tags), [boundaries](grammar/conceptual_model.qmd#sec-latent-priors) and [evaluation](grammar/conceptual_model.qmd#sec-diagnostic-ledger). The silence exercise, freedom in the camera route and the hypothetical change in Robert’s delivery.
- [ ] [Foundations](grammar/overview.qmd#sec-questions), [Opening](grammar/macroblocks/opening.md#sec-frame-study) and [Core Triad](grammar/substates/overview.qmd#sec-triad). The conversational asides and hands-on prompts. The home page now links directly to the personal account.
- [ ] [Performance](grammar/execution_director.md#sec-actor), [physical baggage](grammar/execution_director.md#sec-handoff-study) and [writing from different starting points](grammar/directorial_workflows.md#sec-ask). Review the language of personal preference.
- [ ] `FRAMEWORK_INTENT.md` now explains how separating the disciplines gives the director a chance to stop and reconsider.

### What was recovered and where

| Treatment | Source idea | Reader benefit |
|---|---|---|
| Preserved | The late-night conversation, R inspiration and mathematical aside. Restored the original explanation of thinking notation and closing invitation to experiment. | The [Blueprint](grammar/conceptual_model.qmd#sec-state-math) retains Taruma’s perspective on why he writes this way. |
| Adapted | Four considerations for Intent, constraints in Logic, open categories for Aesthetic, attention to posture and light in Opening, and detail by shot scale in Execution. | A reader can locate a decision and see where it reappears. [Begin with the bicycle](grammar/macroblocks/overview.qmd#sec-bicycle). |
| Relocated | Techniques for eyelines, withholding a cut, playing a feeling, checking a grip and timing a breath. | The [craft guide](grammar/execution_director.md) explains the alternatives. Reference pages keep the written forms and vocabulary close to their examples. |
| Reworked | Topology, continuity and the five lenses. | A [single passage](grammar/script_supervisor_audit.md#sec-worked-review) shows how an apparent omission can be a deliberate choice. |
| Extended | Tagless reading, selective omission, reference scope, lookbook changes, POV and continuation. | Follow a [word left in the camera cue](modules/editing.qmd#sec-left-behind), a [seat named twice](modules/token_mapping.md#sec-carriage) and a [movement recorded twice](modules/video_continuation.md#sec-overlap). |
| Retained in history | Retired syntax, numeric writing quotas, guaranteed generation outcomes and superseded examples. | The gallery stays faithful to the current catalog. The navigation and definitions stay on v0.4.0. |

### Two reads before approving

1. Read [Your first scene](start/first-scene.qmd) and try the [pause edit](start/edit.qmd#sec-two-edits) without the equations. Can you make the first change without opening a reference page?
2. Compare the [listener exercise](grammar/macroblocks/execution.md#sec-follow-listener) with the [effects exercise](modules/editing.qmd#sec-omit). For each, name a second defensible choice and a consequence elsewhere in the scene.

## Earlier alignment decisions still awaiting review

- [ ] [Origin](grammar/conceptual_model.qmd#sec-origin). Check the personal account of the character limit, the conversation and the change from Auteur Brief to a reusable script. The crew analogy now describes how you give direction.
- [ ] [Mapping the motion](grammar/conceptual_model.qmd#sec-state-math). The R pipe analogy and equation remain. The equation is thinking notation. A written line has an address and can admit different performances.
- [ ] [Museum reveal](grammar/conceptual_model.qmd#sec-timeline-decomposition). The older clip and demonstration give way to Museum Heist S4.3–S4.7. The distinction between cue order and overlap is an editorial interpretation. ScriptFlow's prose guidance uses both sequential and synchronized language.
- [ ] [Inheritance](grammar/conceptual_model.qmd#sec-state-inheritance). The physical baggage example follows Mark's hands. Confirm that repetition belongs to craft and that independent histories and montage can change inheritance.
- [ ] [Three activities](grammar/conceptual_model.qmd#sec-diagnostic-ledger). Editing is now explicit. A mismatch with a clip identifies a question to test, without proving its cause.
- [ ] [Glossary](grammar/glossary.qmd) and [definitions](grammar/glossary.yml). Review the updated 27 original keys and 13 additions. The Core Triad describes disciplines. Speech, Foley, score and on-screen text have distinct forms.
- [ ] [Selective omission](modules/editing.qmd). Compare the full, Tagless, omitted and extracted readings. Confirm the treatment of dependencies between the attack, its sounds and Dave's reaction.

## Coverage

The original 45 pages comprised two previously verified foundations and 43 other pages. The latter group includes the home page, six other grammar pages, six Macro-Block pages, nineteen Sub-State pages, five workflow pages and six gallery pages. Six old entry points now forward to current material. The others have been rewritten. The new reading path adds two starter pages, topology, timing, on-screen text, three workflow pages and ten gallery pages.

Only Taruma can restore the verification mark after reviewing each revised foundation. Earlier release notes describe their own editions.

## Alignment checks

- `node tools/check-scriptflow.mjs ../ScriptFlow` passed at `2f65781`. The ten gallery entries contain 15 complete originals including the multipart scripts. The checker compared 35 excerpts and derived views, the nine VFX addresses, and the 73 retained Sub-States by kind. Altered copies of a script, an excerpt and a filtered view failed as expected.
- All 15 originals round-tripped through ScriptFlow with the expected dimensions, topology and no diagnostics. A separate syntax pattern covered score and explicit boundaries. The gallery has no parallel cross-cutting example, so the topology guide describes that case without inventing a scene.
- Quarto rendered all 64 pages from an independent copy without ScriptFlow. The third pass expands 57 active pages, preserves six redirects and adds to the Unreleased section of the changelog. Local links, heading and cue anchors, all six redirects and backlinks for all 40 glossary terms passed inspection.
- Browser checks covered 1440 px and 390 px widths in both themes. They exercised Staging, the visual and plain views, copying, inline forms and glossary navigation. Displayed Staging text, timeline cues, addresses and source text matched every original.
- The site check covered 7,513 local links and anchors, 33 standalone reading blocks and the mobile width of all 57 active pages. The private three-passage comparison links to the matching sections of the local site.

## Reference footage

The [gallery](scripts/overview.qmd) embeds footage for nine of ten titles. *The Grand Continental* remains script-only, as confirmed by Taruma. The seven MP4s match Vector Film’s `extras/clips.yaml` at `0b9f1f6`. Each uses its first WebP cover from `extras/covers` as a poster. The seven original Studio links are still available.

The [Under the Glass](scripts/under-the-glass.qmd) players start at 00:00, 00:12 and 00:42. [Incompleteness](scripts/no-taste.qmd) uses 00:00, 00:13, 00:43 and 01:03. Each timestamp identifies a matching moment in the release transcript. Taruma confirmed *No Taste* was the working title for *Incompleteness*. The public title now appears throughout the guides, gallery and reader. The original URL, ScriptFlow identifiers and script text remain intact.

Browser checks verified nine gallery players and fourteen script players, including posters, controls, aspect ratios and start times, at both widths in both themes. All seven MP4s played in Chrome. The embedded films played at six of the seven part markers. [Part 3 of Incompleteness](scripts/no-taste.qmd#part-3) stalled in headless Chrome at 01:03. The transcript places Mark’s reply at that time.
