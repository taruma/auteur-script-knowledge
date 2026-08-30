# AGENTS.md — Repository Context & Architectural Briefing

This document briefs any AI agent working in this repository on the background, architecture, design philosophy, and maintenance standards of the **Auteur Script Knowledge Base & Documentation Website**.

---

## 1. Project Background & Repository Objective

- **Author & Creator**: Created by **Taruma Sakti** ([@taruma](https://github.com/taruma)).
- **Primary Objective**: This repository is dedicated to creating and maintaining the **official documentation website and modular knowledge base** for the **Auteur Script** framework (built with **Quarto**, `_quarto.yml`, and `custom.css`).
- **Core Concept**: The **Auteur Script** is a platform-agnostic, cinematic prompt architecture and knowledge base for reasoning-based multishot video generation models. It structures prompts into the **3 Core Pillars** (Intent, Aesthetic, Execution), two production phases (**Staging** vs. **Execution**), and deterministic state-transition pipelines ($S_0 \mapsto S_1 \dots \mapsto S_n$).
- **The `_dropbox/` Directory**:
  - Contains Taruma's early writings, essays, foundational articles (`auteur_script_article.txt`, `my_article_auteur_prompting.txt`), base system prompts (`auteur_script_system.txt`), Seedance 2.5 documentation (`seedance_25_reference.md`), verified production scripts (`example_auteur_script_*.txt`), and conversation histories (`previous_chat.md`).
  - **Status & Historical Notice**: Read-only reference and inspiration archive. Materials in `_dropbox/` represent early exploratory drafts and **might be outdated** compared to the official `v1.0.0` Knowledge Base specification in `core/`. Do not edit, delete, or overwrite files inside `_dropbox/`.

---

## 2. Directory Layout & Architecture

The knowledge base follows a strict tri-layer architecture designed for modularity, single-responsibility auditing, and zero few-shot copycat bias:

```
auteur-script/
├── _quarto.yml                           # Quarto Documentation Website Configuration
├── index.qmd                             # Quarto Documentation Portal Landing Page
├── README.md                             # Master Overview, Architecture & Document Router
├── CHANGELOG.md                          # Version History & Release Notes
├── AGENTS.md                             # Persistent Workspace Briefing & Agent Memory
├── core/                                 # ◄◄ 100% PURE THEORY & GRAMMAR (Always Active)
│   ├── 01_conceptual_model.md            # S_n state vectors, s_i sub-states, inheritance S_n = f(S_{n-1} | STAGING)
│   ├── 02_block_rules.md                 # 3 Pillars, Staging/Execution phases, Open Block Principle (B ∈ B)
│   ├── 03_execution_director.md          # Visual blocking, 180° axis, continuity mandate, performance
│   ├── 04_tag_taxonomy.md                # 3-tier taxonomy overview & Block vs Tag disambiguation
│   ├── 05_directorial_workflows.md       # Directorial workflows, density profiles, pipeline integration
│   ├── 06_script_supervisor_audit.md     # 4 Scene topologies, 5 audit lenses, pre-flight state ledger, repair recipes
│   │
│   ├── blocks/                           # ◄◄ MACRO CONTAINERS (1-to-1 Dedicated Block Specs)
│   │   ├── 01_intent.md                  # Comprehensive specs for [INTENT] / [GOAL]
│   │   ├── 02_logic.md                   # Comprehensive specs for [LOGIC] guardrails
│   │   ├── 03_aesthetic.md               # Comprehensive specs for [AESTHETIC] lookbook
│   │   ├── 04_opening.md                 # Comprehensive specs for [OPENING] S_0 frame
│   │   └── 05_execution.md               # Comprehensive specs for [EXECUTION] timeline
│   │
│   └── substates/                        # ◄◄ MICRO COORDINATES (1-to-1 Dedicated Tag Specs)
│       ├── 00_substate_grammar.md        # Single-dimension law, chaining `->`, Core Triad & Open Tag Principle
│       ├── tag_cam.md                    # [CAM]: Optics, shot sizes, moves, persistence ([CAM 01])
│       ├── tag_act.md                    # [ACT]: Physical performance, micro-expressions, literal over literary
│       ├── tag_dialogue.md               # Spoken Dialogue: Speaker delivery, (O.S.)/(V.O.), [DIAL] optionality
│       ├── tag_audio.md                  # [AUDIO] & [SFX]: Tactile foley, physical sound effects, audio persistence
│       ├── tag_music.md                  # [MUSIC]: Score, musical cues, instrumental motifs
│       ├── tag_block.md                  # [BLOCK]: Staging, Frame-L/C/R, FG/MG/BG, character distances
│       ├── tag_axis.md                   # [AXIS]: 180° line of action, screen direction, crossing rules
│       ├── tag_focus.md                  # [FOCUS]: Optical depth of field, rack focus, selective sharpness
│       ├── tag_light.md                  # [LIGHT]: Dynamic in-scene lighting shifts, moving beams, strobes
│       ├── tag_speed.md                  # [SPEED]: Temporal dynamics, framerate (120fps), speed ramping
│       ├── tag_prop.md                   # [PROP]: Object mechanics, autonomous item physics & hardware states
│       ├── tag_crowd.md                  # [CROWD]: Background extras choreography, ambient bystanders, traffic
│       ├── tag_env.md                    # [ENV]: Dynamic weather, smoke, frost, light shifts
│       ├── tag_vfx.md                    # [VFX]: Particle physics, energy, glowing effects
│       ├── tag_trans.md                  # [TRANS]: Continuous in-camera transitions, whip pans
│       ├── tag_state.md                  # [STATE IN] & [STATE OUT]: Boundary condition locks
│       └── tag_custom_protocol.md        # Declaration standard for custom task tags ([MOTION], [TYPO])
├── extensions/                           # ◄◄ DELTAS & PLATFORM OVERRIDES (Explicit Activation Only)
│   ├── ex_seedance25_syntax.md           # Native inline overrides: {dialogue}, <sfx>, (music), 【subtitles】
│   ├── ex_character_reference.md         # Multimodal binding: @actor isolation in [INTENT]
│   ├── ex_video_continuation.md          # Multi-clip continuation: @video1, [CONTINUITY PROTOCOL]
│   └── ex_token_mapping.md               # Shorthand dictionaries: description -> TOKEN in [AESTHETIC]
└── examples/                             # ◄◄ PASSIVE REFERENCE GALLERY (Verbatim + Theory Analysis)
    ├── 00_rules_of_thumb_and_patterns.md # Do's & Don'ts: Tag syntax, Before/After writing, 5 line rhythms
    ├── 01_baseline_cinema_script.md      # Verbatim baseline script (Found-footage horror) + theory breakdown
    ├── 02_seedance25_dialogue_script.md  # Verbatim SD25 script ({dialogue}, <sfx>, (music)) + analysis
    ├── 03_video_continuation_script.md   # Verbatim 2-Part multi-clip extension (@video1 continuation) + analysis
    └── 04_token_mapping_script.md        # Verbatim script using LOC01, EV01 token lookups + analysis
```

---

## 3. Core Directorial Invariants (Must Never Be Broken)

1. **The 3 Core Pillars & Production Phases**: Every prompt maps to **Intent** (Why & Rules), **Aesthetic** (World & Anchor), and **Execution** (Kinetic Timeline). All pre-roll setup blocks belong to **Staging** (*"setup before shooting"*), while the dynamic timeline belongs to **Execution** (*"rolling camera"*).
2. **Open Block & Open Tag Extensibility**: The standard 5-Block scaffold and Core Triad tags are universal baselines. Creators may declare custom Macro-Blocks ($B \in \mathcal{B}$) or custom Sub-State Tags ($\tau \in \mathcal{T}$) to suit specialized production needs.
3. **Boundaries, Not Handcuffs**: Do not over-specify every second. Define the structural boundary conditions ($S_{n-1} \mapsto S_n$) and delegate spatial rendering to the model's visual reasoning layer.
4. **Macro-State = Human Pre-Visualization Unit**: A single line in `[EXECUTION]` is a cognitive reading unit for human mental simulation. Multiple lines frequently share the same camera setup (e.g., `[CAM 01]` repeating across 3 lines) to pace out micro-actions cleanly.
5. **Core Triad Baseline (`[CAM]`, `[ACT]`, `[AUDIO]`)**: Forms the universal default coordinates, while the Open Tag Principle allows declaring any task-specific tag (`[MOTION]`, `[LIGHT]`, `[PROP]`).
6. **Pure Theory in `core/`**: `core/` must never contain full narrative scene examples to prevent AI few-shot copycat behavior.
7. **Passive Reference Gallery (`examples/`)**: The examples in `examples/` are for human reference only. The AI must never copy character names, plotlines, or props from `examples/` during active prompt generation.
8. **Explicit Extension Commands**: Extensions in `extensions/` activate **strictly upon explicit user command**. When inactive, extension syntax (e.g. Seedance braces `{}`) must never appear.
9. **Character Reference Tag Isolation**: Multimodal tags (`@actor1`, `@image1`) must be declared **only in `[INTENT]`** (or an optional `[CHARACTERS]` block). Downstream blocks (`[LOGIC]`, `[AESTHETIC]`, `[OPENING]`, `[EXECUTION]`) must strictly use canonical character names.
10. **Literal Over Literary**: Translate abstract emotions into observable physical anatomy, micro-expressions, posture, and hand tracking.
11. **Clean Plain-Text Delivery**: Output generated scripts in pure plain text. Never embed Markdown formatting inside the generated script payload.

---

## 4. Workflows for Future AI Collaborators

### Workflow A: Adding or Expanding Examples (`examples/`)
When the user asks to add or refine examples:
1. **Source Materials**: Extract verified production scripts verbatim from `_dropbox/example_auteur_script_*.txt` (or craft new ones if requested).
2. **Standard Document Layout for Every Example**:
   - Header: Include the `> [!NOTE]` callout with `"ILLUSTRATIVE DIRECTORIAL REFERENCE ONLY"`.
   - **Section 1: Verbatim Production Script**: Deliver the script in clean code blocks without markdown modifications.
   - **Section 2: Directorial Analysis & Theory Connections**: Explain what the scene accomplishes, break down its key directorial techniques, and include relative Markdown links to the corresponding files in `../core/blocks/*`, `../core/substates/*`, or `../extensions/*`.
3. **Update Router Tables**: Add the new file to the directory tree in `README.md` and `AGENTS.md`.

### Workflow B: Adding Custom Tags or Blocks
1. **New Sub-State Tag**: Create a dedicated `tag_<name>.md` under `core/substates/` following the single-dimension standard, then link it in `core/04_tag_taxonomy.md` and register in `_quarto.yml`.
2. **New Block**: Create `0X_<name>.md` under `core/blocks/` obeying the Block Extension Principle, then link it in `core/02_block_rules.md` and register in `_quarto.yml`.

### Workflow C: Maintaining the Quarto Website & Design System
When modifying documentation or creating new modules:
1. **Update `_quarto.yml` Navigation**: Ensure newly added documents are registered with concise, human-readable labels under the appropriate sidebar section.
2. **Preserve Relative Markdown Links**: Links between documents must use relative Markdown paths (`../core/blocks/01_intent.md`). Quarto automatically transforms these into valid HTML URLs at compile time.
3. **Verify Build**: Always run `quarto render --to html` to verify that all math formulas ($S_n = f(S_{n-1} \mid \text{STAGING})$), callout alerts, and code blocks compile cleanly with zero errors.
4. **Design System Integrity**: Keep `custom.css` synchronized with modern typography (Inter, JetBrains Mono) and ensure light (`cosmo`) / dark (`darkly`) theme toggling remains seamless.

### General Maintenance Rules
- Maintain the 1-to-1 file separation under `core/blocks/` and `core/substates/`.
- All Markdown links across documentation must remain **relative** (e.g. `[tag_cam.md](core/substates/tag_cam.md)`).
- Never modify or overwrite files in `_dropbox/`.
- Always respect the creator's directorial stance: think simultaneously as an auteur, producer, cinematographer, editor, and script supervisor.
