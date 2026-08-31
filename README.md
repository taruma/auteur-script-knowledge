# Auteur Script: Modular Knowledge Base & Open Cinematic Specification

> **Version**: [`0.1.0`](CHANGELOG.md)  
> **Status**: Active Open Specification & Knowledge Base  
> **Domain**: Human-Centric Cinematic Pre-Visualization & Platform-Agnostic State Grammar

---

## 1. Overview & Directorial Philosophy

The **Auteur Script** is a **human-centric cinematic writing framework, pre-visualization mental model, and platform-agnostic state-transition grammar**.

It is designed first and foremost as a **directorial writing and cognitive tool for humans**—giving directors and writers a clean, structured grammar to **mentally simulate, pace, and verify the physical progression of a scene in their head** before clicking generate ($S_0 \mapsto S_1 \dots \mapsto S_n$).

By structuring scenes into **3 Core Pillars** (Intent, Aesthetic, Execution) and bridging classical pre-production (**Staging**) with active production (**Execution**), the framework enforces 180-degree axis discipline, visual blocking, camera persistence, hand-specific prop permanence, and condition accumulation. It establishes deterministic, physical state constraints in a universal format that advanced video reasoning engines can reliably infer, parse, and execute.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                      THE AUTEUR SCRIPT PIPELINE                         │
├─────────────────────────────────────────────────────────────────────────┤
│ PHASE 1: STAGING (Pre-Production Setup — "Setup Before Shooting")       │
│   ├── [INTENT]    Objective Function (J) & 4 Core Semantic Vectors      │
│   ├── [LOGIC]     Invariant Constraint Matrix (C) & Diegetic Physics    │
│   ├── [AESTHETIC] Static World State Space (Ω) & Sensory Lookbook       │
│   └── [OPENING]   Initial State Vector (S_0) — Frozen First-Frame Canvas│
├─────────────────────────────────────────────────────────────────────────┤
│ PHASE 2: EXECUTION (Kinetic Production — "Calling Action!")             │
│   └── [EXECUTION] Dynamic State-Transition Timeline (S_1 ↦ ... ↦ S_n)  │
│                   Conditioned upon: S_n = f(S_{n-1} | STAGING)          │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 2. The 3 Core Pillars & Production Phases

Every scene fundamentally decomposes into three immutable pillars across two production phases:

| Production Phase | Parent Pillar | Directorial Scope | Representative Macro-Blocks ($B \in \mathcal{B}$) |
|---|---|---|---|
| **Phase 1: STAGING**<br>*(Pre-production setup before shooting)* | **1. INTENT** | Creative identity, narrative stakes, theme, and reasoning-layer physical guardrails. | `[INTENT]`, `[GOAL]`, `[LOGIC]`, `[CONTINUITY PROTOCOL]`, `[CHARACTERS]` |
| | **2. AESTHETIC** | Audio-visual world, sensory lookbook, and the initial first-frame canvas anchor ($S_0$). | `[AESTHETIC]`, `[OPENING]`, `[REFERENCE]`, `[STAGE]` |
| **Phase 2: EXECUTION**<br>*(Active camera rolling)* | **3. EXECUTION** | Beat-by-beat dynamic state progression under active camera recording ($S_1 \mapsto \dots \mapsto S_n$). | `[EXECUTION]`, `[TIMELINE]`, `[SHOTLIST]` |

### The Mathematical State Trajectory
$$S_0 \mapsto S_1 \mapsto S_2 \mapsto \dots \mapsto S_n$$

Where each dynamic state transformation is governed by an instruction step $f$ conditioned upon the upstream Staging configuration:
$$S_n = f(S_{n-1} \mid \text{STAGING})$$
$$\text{STAGING} = \langle \text{INTENT-blocks}, \text{AESTHETIC-blocks}, S_0 \rangle$$

---

## 3. Core Directorial Invariants (Foundational Laws)

1. **Human Pre-Visualization First**: Macro-State lines ($S_n$) serve as cognitive pacing units, allowing the human director to mentally visualize camera optics, character blocking, held props, and sound before dispatching to generation.
2. **Boundaries, Not Handcuffs**: Establish structural boundary conditions ($S_{n-1} \mapsto S_n$) rather than micro-managing timestamps; delegate fluid physical motion and natural acting arcs to the visual reasoning layer.
3. **State Inheritance**: Every new moment inherits the exact visible condition, posture, prop placement, and camera geometry of the preceding moment unless an explicit delta is commanded ($S_n = f(S_{n-1} \mid \text{STAGING})$).
4. **Block Extension Principle (Orthogonality)**: Each block extends the context of preceding blocks. A block adds new data or alters an earlier state explicitly, but never redundantly restates static information (e.g., wardrobe defined in `[AESTHETIC]` must not be restated in `[OPENING]`).
5. **Open Block & Open Tag Extensibility**: The standard 5-Block scaffold (`[INTENT]`, `[LOGIC]`, `[AESTHETIC]`, `[OPENING]`, `[EXECUTION]`) and Core Triad tags (`[CAM]`, `[ACT]`, `[AUDIO]`) form universal baselines. Creators may declare custom Macro-Blocks ($B \in \mathcal{B}$) or custom Sub-State Tags ($\tau \in \mathcal{T}$) to suit specialized workflows.
6. **Camera Persistence & Named Anchors (`[CAM 01]`)**: Camera angle and lens perspective carry over across lines by default. Using numbered identifiers (`[CAM 01]`, `[CAM 02]`) locks identical coverage setups across cuts without re-typing descriptions.
7. **The Single-Dimension Law**: Each Sub-State tag governs strictly one isolated dimension of the cinematic frame (e.g., `[CAM]` contains only optics/moves; `[ACT]` contains only character anatomy; `[LIGHT]` contains only luminance shifts).
8. **The Repetition Mandate for Continuity**: Video models lack unprompted long-term spatial memory. If a continuity-critical detail remains true (which hand holds an object, seated posture, wound location), it must be explicitly restated across beats until it changes.
9. **Literal Over Literary**: Direct visible human behavior rather than unfilmable poetic feelings—translate internal states (*"heartbroken"*, *"tense"*) into observable physical markers (wet eyes, jaw clench, shallow breath, rigid spine).
10. **Character Reference Tag Isolation**: Multimodal tags (`@actor1`, `@image1`) are declared **exclusively in `[INTENT]`** (or an optional `[CHARACTERS]` block). Downstream blocks must strictly use canonical character names.
11. **Platform-Agnostic Core**: The core baseline operates purely on visual logic, spatial geometry, and state transitions. Specialized syntax and operational tools are decoupled into modular production modules.

---

## 4. Master Knowledge Base Directory & Document Router

The knowledge base is structured into **Core Theory & Grammar**, **Macro-Block Specifications**, **Sub-State Coordinate Specifications**, **Production Modules**, and a **Passive Examples Gallery**:

```
auteur-script-knowledge/
├── README.md                                # Master Overview, Architecture & Document Router
├── CHANGELOG.md                             # Version History & Release Notes
├── AGENTS.md                                # Persistent Workspace Briefing & AI Agent Context
├── core/                                    # ◄◄ 100% PURE THEORY & GRAMMAR
│   ├── 01_conceptual_model.md               # S_n state vectors, s_i sub-states, inheritance S_n = f(S_{n-1} | STAGING)
│   ├── 02_block_rules.md                    # 3 Pillars, Staging/Execution phases, Open Block Principle (B ∈ B)
│   ├── 03_execution_director.md             # Visual blocking, 180° axis, continuity mandate, performance
│   ├── 04_tag_taxonomy.md                   # 3-Tier taxonomy overview & Block vs. Tag disambiguation
│   ├── 05_directorial_workflows.md          # Directorial workflows, density profiles, pipeline integration
│   ├── 06_script_supervisor_audit.md        # 4 Scene topologies, 5 audit lenses, pre-flight state ledger, repair recipes
│   │
│   ├── blocks/                              # ◄◄ MACRO CONTAINERS (1-to-1 Dedicated Block Specs)
│   │   ├── 01_intent.md                     # Comprehensive specs for [INTENT] / [GOAL]
│   │   ├── 02_logic.md                      # Comprehensive specs for [LOGIC] guardrails
│   │   ├── 03_aesthetic.md                  # Comprehensive specs for [AESTHETIC] lookbook
│   │   ├── 04_opening.md                    # Comprehensive specs for [OPENING] S_0 frame
│   │   └── 05_execution.md                  # Comprehensive specs for [EXECUTION] timeline
│   │
│   └── substates/                           # ◄◄ MICRO COORDINATES (1-to-1 Dedicated Tag Specs)
│       ├── 00_substate_grammar.md           # Single-dimension law, chaining `->`, Core Triad & Open Tag Principle
│       ├── tag_cam.md                       # [CAM]: Optics, shot sizes, moves, persistence ([CAM 01])
│       ├── tag_act.md                       # [ACT]: Physical performance, micro-expressions, literal over literary
│       ├── tag_dialogue.md                  # Spoken Dialogue: Speaker delivery, (O.S.)/(V.O.), [DIAL] optionality
│       ├── tag_audio.md                     # [AUDIO] & [SFX]: Tactile foley, physical sound effects, audio persistence
│       ├── tag_music.md                     # [MUSIC]: Score, musical cues, instrumental motifs
│       ├── tag_block.md                     # [BLOCK]: Staging, Frame-L/C/R, FG/MG/BG, character distances
│       ├── tag_axis.md                      # [AXIS]: 180° line of action, screen direction, crossing rules
│       ├── tag_focus.md                     # [FOCUS]: Optical depth of field, rack focus, selective sharpness
│       ├── tag_light.md                     # [LIGHT]: Dynamic in-scene lighting shifts, moving beams, strobes
│       ├── tag_speed.md                     # [SPEED]: Temporal dynamics, framerate (120fps), speed ramping
│       ├── tag_prop.md                      # [PROP]: Object mechanics, autonomous item physics & hardware states
│       ├── tag_crowd.md                     # [CROWD]: Background extras choreography, ambient bystanders, traffic
│       ├── tag_env.md                       # [ENV]: Dynamic weather, smoke, frost, light shifts
│       ├── tag_vfx.md                       # [VFX]: Particle physics, energy, glowing effects
│       ├── tag_trans.md                     # [TRANS]: Continuous in-camera transitions, whip pans
│       ├── tag_state.md                     # [STATE IN] & [STATE OUT]: Boundary condition locks
│       └── tag_custom_protocol.md           # Declaration standard for custom task tags ([MOTION], [TYPO])
├── extensions/                              # ◄◄ PRODUCTION MODULES (Asset Bindings, Dictionaries & Multi-Clip)
│   ├── ex_character_reference.md            # Multimodal binding: @actor isolation in [INTENT]
│   ├── ex_seedance25_syntax.md              # Native inline overrides: {dialogue}, <sfx>, (music), 【subtitles】
│   ├── ex_token_mapping.md                  # Shorthand dictionaries: description -> TOKEN in [AESTHETIC]
│   └── ex_video_continuation.md             # Multi-clip continuation: @video1, [CONTINUITY PROTOCOL]
└── examples/                                # ◄◄ PASSIVE REFERENCE GALLERY (Verbatim + Theory Analysis)
    ├── 00_rules_of_thumb_and_patterns.md    # Do's & Don'ts: Tag syntax, Before/After writing, 5 line rhythms
    ├── 01_baseline_cinema_script.md         # Verbatim baseline script (Found-footage horror) + theory breakdown
    ├── 02_seedance25_dialogue_script.md     # Verbatim SD25 script ({dialogue}, <sfx>, (music)) + analysis
    ├── 03_video_continuation_script.md      # Verbatim 2-Part multi-clip extension (@video1 continuation) + analysis
    └── 04_token_mapping_script.md           # Verbatim script using LOC01, EV01 token lookups + analysis
```

---

## 5. Production Modules Registry

Production modules extend the platform-agnostic core baseline for multimodal inputs, multi-clip pipelines, shorthand dictionaries, and native platform syntax:

| Production Module | Scope & Purpose | Syntax / Architectural Override | File Reference |
|---|---|---|---|
| **Character Reference** | Multimodal character & voice asset binding. | Binds `@actor1 as NAME`, `@image1`, and `(voice: @audio1)` exclusively in `[INTENT]` or `[CHARACTERS]`. Downstream blocks use canonical character names. | [ex_character_reference.md](extensions/ex_character_reference.md) |
| **Seedance 2.5 Syntax** | Native inline delimiter overrides. | Replaces square-bracket audio tags with `{dialogue}`, `<sfx>`, `(music)`, and `【subtitles】`. | [ex_seedance25_syntax.md](extensions/ex_seedance25_syntax.md) |
| **Token Mapping** | Shorthand alphanumeric dictionaries for multi-location/ensemble scenes. | Declares `description -> TOKEN` (e.g., `LOC01`, `EV01`) in `[AESTHETIC]`. Downstream lines reference compact tokens. | [ex_token_mapping.md](extensions/ex_token_mapping.md) |
| **Video Continuation** | Seamless multi-clip sequence chaining. | Adapts scaffold to `[INTENT] -> [CONTINUITY PROTOCOL] -> [AESTHETIC] -> [OPENING] -> [EXECUTION]`, inheriting `@video1` terminal frames. | [ex_video_continuation.md](extensions/ex_video_continuation.md) |

---

## 6. Directorial Workflows & Script Density Profiles

As specified in [05_directorial_workflows.md](core/05_directorial_workflows.md), the framework supports distinct script density profiles depending on production requirements:

- **Full Expanded Profile**: Uses explicit `[BLOCK]`, `[AXIS]`, and `[STATE IN/OUT]` tracking on all key beats for high-stakes continuity, complex spatial staging, or multi-character dialogue scenes.
- **Concise Profile**: Condensed `[AESTHETIC]` descriptors and streamlined Macro-States for rapid prototyping.
- **Tagless Profile**: Strips square brackets while preserving the exact `->` chronological pipeline flow.
- **Diagnostic Audit Mode**: Delivers the script alongside an explicit **Script Supervisor Audit Report** evaluating the 4 scene topologies and 5 audit lenses defined in [06_script_supervisor_audit.md](core/06_script_supervisor_audit.md).

---

## 7. Interactive Documentation Website (Quarto)

This repository is configured as a standalone **Quarto Documentation Website (`type: website`)**. To preview or build the interactive documentation site locally:

```bash
# Preview the documentation site with live reload
quarto preview

# Render the production static site into _site/
quarto render
```

---

## 8. License & Credits

- **Creator & Author**: Created by **Taruma Sakti** ([@taruma](https://github.com/taruma)).
- **Status**: Open Cinematic Prompt Specification & Knowledge Base (`v0.1.0`).
