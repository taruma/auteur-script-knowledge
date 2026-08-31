# Auteur Script: Modular Knowledge Base & Open Specification

> **Version**: [`0.1.0 (Unreleased)`](CHANGELOG.md)  
> **Status**: Active Open Specification & Knowledge Base  
> **Documentation Website**: [https://taruma.github.io/auteur-script-knowledge](https://taruma.github.io/auteur-script-knowledge)

---

## 1. Directorial Philosophy

The **Auteur Script** is a human-centric cinematic prompt specification, pre-visualization mental model, and platform-agnostic state grammar for generative AI filmmaking.

As video models gained reasoning layers, prompting shifted from fighting for pixel-level control to directing through structural intent. Auteur Script gives creators a practical way to **mentally simulate, stage, and pace a scene in their head before clicking generate**—translating creative intuition into deterministic physical constraints that video reasoning engines can reliably interpret.

---

## 2. The Two-Phase Directorial Workflow

Auteur Script structures every scene by separating classical pre-production setup from active shooting:

- **Phase 1: STAGING (Pre-Production Setup)**: Establishes the static world context, invariant physical guardrails, sensory lookbook, and the initial first-frame anchor ($S_0$) before motion begins. Staging parameters are locked once and carry over automatically across the entire scene.
- **Phase 2: EXECUTION (Rolling Camera Timeline)**: Directs the dynamic timeline beat by beat ($S_1 \mapsto \dots \mapsto S_n$). Action unfolds as causal narrative beats rather than rigid artificial timestamps, chaining atomic single-dimension coordinates (camera optics, physical actor anatomy, sound) that inherit upstream staging.

---

## 3. Master Knowledge Base Router

The official documentation is organized into five modular layers, hosted interactively on the [Auteur Script Documentation Website](https://taruma.github.io/auteur-script-knowledge):

### 1. Core Theory & State Grammar ([Overview](grammar/overview.qmd))
- [01. Conceptual Model & State Math](grammar/conceptual_model.md) — Foundational state machine equations ($S_n = f(S_{n-1} \mid \text{STAGING})$), vector inheritance, and delta updates.
- [02. Block Grammar & Orthogonality](grammar/block_rules.md) — The 3 Core Pillars, Staging vs. Execution phase separation, and the Block Extension Principle.
- [03. Execution Engine & Directing](grammar/execution_director.md) — Cinematography standards, visual blocking zones, 180° line of action, and the repetition mandate.
- [04. Tag Taxonomy Overview](grammar/tag_taxonomy.md) — 3-Tier classification system and Block vs. Tag disambiguation.
- [05. Directorial Workflows](grammar/directorial_workflows.md) — Script density profiles (Full, Concise, Tagless) and token budget allocation.
- [06. Script Supervisor Audit Engine](grammar/script_supervisor_audit.md) — 4 scene topologies, 5 diagnostic audit lenses, and pre-flight state ledgers.

### 2. Macro-Block Specifications ([Overview](grammar/macroblocks/overview.qmd))
- [`[INTENT]` Global Objective](grammar/macroblocks/intent.md) — Dramatic objective, thematic stakes, and multimodal character bindings.
- [`[LOGIC]` Physical Guardrails](grammar/macroblocks/logic.md) — Invariant physical laws, camera permanence, and spatial continuity rules.
- [`[AESTHETIC]` Sensory Lookbook](grammar/macroblocks/aesthetic.md) — Film stock, lighting ratios, color palettes, wardrobe, and acoustic profiles.
- [`[OPENING]` First-Frame Canvas](grammar/macroblocks/opening.md) — Frozen $t = 0$ ($S_0$) visual anchor establishing camera framing and subject coordinates.
- [`[EXECUTION]` Timeline Engine](grammar/macroblocks/execution.md) — Beat-by-beat dynamic timeline engine driving kinetic state transitions ($S_1 \dots S_n$).

### 3. Sub-State Coordinate System ([Overview](grammar/substates/overview.qmd))
- [Sub-State Grammar](grammar/substates/substate_grammar.md) — The Single-Dimension Law, `->` state chaining syntax, and Core Triad baseline.
- **Core Triad**: Optics & moves in [`[CAM]`](grammar/substates/tag_cam.md), physical performance in [`[ACT]`](grammar/substates/tag_act.md), and tactile foley in [`[AUDIO]`](grammar/substates/tag_audio.md).
- **Spoken & Musical Audio**: Character speech delivery in [`[DIAL]`](grammar/substates/tag_dialogue.md) and instrumental score in [`[MUSIC]`](grammar/substates/tag_music.md).
- **Spatial & Optical Coordinates**: Set staging in [`[BLOCK]`](grammar/substates/tag_block.md), 180° axis in [`[AXIS]`](grammar/substates/tag_axis.md), depth of field in [`[FOCUS]`](grammar/substates/tag_focus.md), luminance in [`[LIGHT]`](grammar/substates/tag_light.md), framerate/speed ramping in [`[SPEED]`](grammar/substates/tag_speed.md), and interactive props in [`[PROP]`](grammar/substates/tag_prop.md).
- **Atmosphere, VFX & Boundary Locks**: Extras in [`[CROWD]`](grammar/substates/tag_crowd.md), weather in [`[ENV]`](grammar/substates/tag_env.md), particles in [`[VFX]`](grammar/substates/tag_vfx.md), continuous cuts in [`[TRANS]`](grammar/substates/tag_trans.md), boundary locks in [`[STATE IN/OUT]`](grammar/substates/tag_state.md), and the [Custom Tag Declaration Protocol](grammar/substates/tag_custom_protocol.md).

### 4. Production Modules ([Overview](modules/overview.qmd))
- [Character Reference Binding (`@actor`)](modules/character_reference.md) — Multimodal character and voice asset binding isolated in `[INTENT]`.
- [Seedance 2.5 Syntax (`{dialogue}`, `<sfx>`)](modules/seedance25_syntax.md) — Native platform inline overrides for spoken audio, foley, and subtitles.
- [Aesthetic Token Mapping (`LOC01`)](modules/token_mapping.md) — Alphanumeric dictionary declarations for multi-location and ensemble scripts.
- [Multi-Clip Video Continuation (`@video1`)](modules/video_continuation.md) — Chaining multi-clip sequences across terminal state boundaries.

### 5. Reference Examples Gallery ([Overview](scripts/overview.qmd))
- [Rules of Thumb & Line Patterns](scripts/rules_of_thumb.md) — Practical Do's & Don'ts, 5 line writing rhythms, and Before/After tag refactoring.
- [Exhibit 1: Baseline Cinema (Horror POV)](scripts/baseline_cinema_script.md) — Verbatim horror POV blueprint with line-by-line directorial breakdown.
- [Exhibit 2: Seedance 2.5 Dialogue (Laundromat)](scripts/seedance25_dialogue_script.md) — Multi-character dialogue sequence using native inline audio syntax.
- [Exhibit 3: Video Continuation (Auditorium)](scripts/video_continuation_script.md) — Multi-part continuous scene extension demonstrating `@video1` terminal inheritance.
- [Exhibit 4: Token Mapping (Symmetrical Comedy)](scripts/token_mapping_script.md) — Multi-character comedy leveraging shorthand token lookups.

---

## 4. Local Documentation Site (Quarto)

This repository is built as a standalone documentation website powered by [Quarto](https://quarto.org).

```bash
# Preview the documentation website locally with live reload
quarto preview

# Render the production static site into _site/
quarto render
```

---

## 5. Repository Governance & Architectural Intent

For contributors, framework co-architects, and AI agents collaborating on the specification:

- [`FRAMEWORK_INTENT.md`](FRAMEWORK_INTENT.md) — Internal North Star: The 6-point concept litmus test, framework vs. user boundary matrix, and cognitive pre-visualization thesis.
- [`AGENTS.md`](AGENTS.md) — Knowledge base co-architect protocol, layer responsibility matrix, anti-slop rules, and website build governance.
- [`CHANGELOG.md`](CHANGELOG.md) — Version release notes and unreleased specification changes.

---

## 6. License & Credits

- **Creator & Author**: **Taruma Sakti** ([@taruma](https://github.com/taruma))
- **Connect & Feedback**: [X (@tarumainfo)](https://x.com/tarumainfo)
- **Specification Status**: Open Cinematic Specification (`v0.1.0`)
