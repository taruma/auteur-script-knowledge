# Changelog

All notable changes to the **Auteur Script Knowledge Base & Open Specification** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.2] - 2026-08-30

### Added
- **Official Posit Brand YAML (`_brand.yml`) Integration**:
  - Established project-level `_brand.yml` defining metadata, cinematic color palette (Sapphire blue `#3b82f6`, Amber gold `#f59e0b`, Emerald, Slate), light/dark modes, and Google Fonts typography (`Inter`, `JetBrains Mono`).
  - Configured `brand: _brand.yml` in `_quarto.yml` with dual light (`cosmo` + `brand`) and dark (`darkly` + `brand`) theme layering.

---

## [1.0.1] - 2026-08-30

### Changed
- **Human-Centric Pre-Visualization & Platform-Agnostic Refinement**:
  - Formalized Auteur Script primarily as a **human-first writing, cognitive staging, and pre-visualization tool** for the director to mentally simulate and pace the scene before clicking generate.
  - Enforced strict **platform and model agnosticism** across `core/`, removing proprietary model enumerations from core definitions.
  - Articulated Macro-State lines ($S_n$) as **Human Pre-Visualization Units** for cognitive reading and pacing.
  - Reframed foundational directorial laws (*"Boundaries, Not Handcuffs"*, *"Literal Over Literary"*, *"Single-Dimension Law"*) as classical directorial craft principles.
  - Positioned the Script Supervisor Audit Engine as the director's mental pre-flight checklist.

---

## [1.0.0] - 2026-08-30

### Changed
- **Transition to Standalone Knowledge Base & Open Specification**:
  - Transformed the repository from an AI agent-specific "skill" into an authoritative, platform-agnostic **Modular Knowledge Base & Open Cinematic Specification (v1.0.0)**.
  - Replaced `SKILL.md` with **`README.md`** as the master overview, architecture index, and document router.
  - Refactored `core/05_interaction_behavior.md` into **`core/05_directorial_workflows.md`**, elevating chat-oriented modifier instructions into formal **Directorial Workflows, Script Density Profiles (Full/Concise/Tagless/Audit), and Pipeline Integration Standards**.
  - Updated `AGENTS.md` to establish persistent briefing and memory for AI assistants interacting with the Knowledge Base.

---

## [0.3.0] - 2026-08-30

### Added
- **The 3 Core Pillars (Meta-Ontology) (`core/01_conceptual_model.md`, `core/02_block_rules.md`)**:
  - Unified all blocks under **Intent** (The "Why" & Rules), **Aesthetic** (The World & Anchor), and **Execution** (The Kinetic Flow).
- **Two Production Phases Architecture (`core/01_conceptual_model.md`, `core/02_block_rules.md`)**:
  - **Phase 1: STAGING (Pre-Production Setup)**: *"Before shooting, we setup the stage first."* All setup blocks (`[INTENT]`, `[LOGIC]`, `[AESTHETIC]`, `[OPENING]`, `[CHARACTERS]`, `[STAGE]`) before motion begins.
  - **Phase 2: EXECUTION (Kinetic Production / Rolling Camera)**: Active timeline blocks (`[EXECUTION]`, `[CONTINUITY PROTOCOL]`) where state transitions unfold ($S_n = f(S_{n-1} \mid \text{STAGING})$).
- **The Open Block Principle ($B \in \mathcal{B}$)**:
  - Formalized that the 5-Block scaffold is a baseline default, allowing creators to declare any custom Macro-Block mapped to its parent Pillar.
- **Macro-Block vs. Sub-State Tag Disambiguation (`core/01_conceptual_model.md`, `core/02_block_rules.md`, `core/04_tag_taxonomy.md`, `core/substates/tag_block.md`)**:
  - Formalized clear distinction between **Macro-Blocks** (standalone section headers) and **Sub-State Tags** (inline beat markers), explicitly disambiguating the spatial staging tag `[BLOCK]` from Macro-Block containers.
- **5 New Tier 2 Directorial Sub-State Specifications (`core/substates/`)**:
  - **`tag_light.md` (`[LIGHT]`)**: Dynamic in-scene luminance shifts, sweeping headlights, strobes, candle flickers, and moving shadows without lookbook redundancy.
  - **`tag_focus.md` (`[FOCUS]`)**: Optical depth of field (DoF), focal plane transitions (rack focus), and selective sharpness decoupled from physical camera rig moves.
  - **`tag_speed.md` (`[SPEED]` / `[PACE]`)**: Temporal simulation rate, high-speed capture (120fps/240fps), speed ramps, freeze-frames, and time-lapse acceleration.
  - **`tag_prop.md` (`[PROP]` / `[OBJ]`)**: Autonomous object mechanics, spring-loaded latches, clockwork gears, and hardware state transitions isolated from character anatomy.
  - **`tag_crowd.md` (`[CROWD]` / `[BG]`)**: Secondary background extras choreography, traffic, and bystander reactions isolated from primary named characters in `[ACT]`.
- **Taxonomy Expansion (`core/04_tag_taxonomy.md`)**:
  - Promoted `[LIGHT]`, `[FOCUS]`, `[SPEED]`, `[PROP]`, and `[CROWD]` into **Tier 2: Specialized Directorial Coordinates**.
- **Script Supervisor Audit Enhancements (`core/06_script_supervisor_audit.md`)**:
  - Added optical depth separation checks under Lens 1.
  - Added temporal speed ramping plausibility under Lens 2.
  - Added autonomous hardware state isolation under Lens 3.
  - Added dynamic light and background crowd isolation checks under Lens 5.
- **Directorial Glossary & Terminology Index (`core/01_conceptual_model.md`)**:
  - Integrated a comprehensive quick-lookup reference table defining all 18 core proprietary terms (*Macro-State*, *Sub-State*, *State Inheritance*, *First-Frame Anchor*, *Boundaries Not Handcuffs*, *Single-Dimension Law*, *Camera Persistence*, *Repetition Mandate*, *Literal Over Literary*, etc.).

### Changed
- **Updated Master Routers (`SKILL.md`, `AGENTS.md`)**:
  - Bumped skill version to `0.3.0`.
  - Registered all 5 new Sub-State coordinates in master directory trees.
- **Refactored `core/substates/tag_custom_protocol.md`**:
  - Updated custom domain suites to maintain clean distinction with newly promoted Tier 2 tags.

---

## [0.2.0] - 2026-08-29

### Added
- **Dedicated Script Supervisor Audit Engine (`core/06_script_supervisor_audit.md`)**:
  - **4 Scene Topologies**: Context-aware continuity rules for *Continuous Real-Time*, *Parallel Cross-Cutting / Intercut*, *Discontinuous Montage / Trailer*, and *Spatial Journey / Portal*.
  - **5 Script Supervisor Audit Lenses**: Rigorous verification covering *Spatial & Axis*, *Temporal & State Progression*, *Prop & Inventory State Machine*, *Acoustic & Dialogue Architecture*, and *Block & Grammar Orthogonality*.
  - **Pre-Flight State Ledger**: Mental pre-visualization staging protocol for LLMs before line-by-line token generation.
  - **Automated Directorial Repair Recipes**: Deterministic self-correction formulas for axis violations, ghost props, lookbook bleeding, and AI morphing risks.
  - **Diagnostic Audit Report Format**: Standardized audit breakdown report when triggered by user commands.
- **`"Audit"` / `"Diagnostic"` Interaction Trigger**: Added support for explicit continuity reports in `core/05_interaction_behavior.md` and `SKILL.md`.

### Changed
- **Refactored `core/05_interaction_behavior.md`** (formerly `05_interaction_and_check.md`):
  - Decoupled user interaction, clarification gates, and modifier commands from audit logic.
- **Updated Master Routers (`SKILL.md`, `AGENTS.md`)**:
  - Bumped skill version to `0.2.0`.
  - Registered `core/06_script_supervisor_audit.md` in directory trees and master execution pipelines.

---

## [0.1.0] - 2026-08-29

### Added
- **Tri-Layer Architecture**:
  - [`core/`](core/01_conceptual_model.md): 100% pure theory with Macro-State transition grammar ($S_n = f(S_{n-1})$), [block rules](core/02_block_rules.md), [execution staging](core/03_execution_director.md), and [3-tier tag taxonomy](core/04_tag_taxonomy.md).
  - [`core/blocks/`](core/blocks/01_intent.md): 1-to-1 dedicated specifications for [`[INTENT]`](core/blocks/01_intent.md), [`[LOGIC]`](core/blocks/02_logic.md), [`[AESTHETIC]`](core/blocks/03_aesthetic.md), [`[OPENING]`](core/blocks/04_opening.md), and [`[EXECUTION]`](core/blocks/05_execution.md).
  - [`core/substates/`](core/substates/00_substate_grammar.md): Single-dimension coordinate tags ([`[CAM]`](core/substates/tag_cam.md), [`[ACT]`](core/substates/tag_act.md), [`[AUDIO]`](core/substates/tag_audio.md), [`[BLOCK]`](core/substates/tag_block.md), [`[AXIS]`](core/substates/tag_axis.md), [`[ENV]`](core/substates/tag_env.md), [`[VFX]`](core/substates/tag_vfx.md), [`[TRANS]`](core/substates/tag_trans.md), [`[STATE]`](core/substates/tag_state.md), [`[MUSIC]`](core/substates/tag_music.md), and [custom protocols](core/substates/tag_custom_protocol.md)).
  - [`extensions/`](extensions/ex_character_reference.md): Platform overrides ([Seedance 2.5 inline syntax](extensions/ex_seedance25_syntax.md), [Character Reference bindings](extensions/ex_character_reference.md), [Video Continuation](extensions/ex_video_continuation.md), and [Token Mapping](extensions/ex_token_mapping.md)).
  - [`examples/`](examples/00_rules_of_thumb_and_patterns.md): Passive reference gallery with verbatim production scripts and directorial theory breakdowns.
- **Master Entry Point (`README.md`) & Memory Briefing (`AGENTS.md`)**.
