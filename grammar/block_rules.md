---
title: "Block Grammar & Orthogonality"
subtitle: "From prompt bloat to modular staging: organizing directorial intent across five cognitive containers."
filters:
  - auteur
---

## The "Wall of Text" Collapse {#sec-wall-of-text}

*Why cramming camera angles, lighting, wardrobe, and action into a single paragraph forces the AI to guess.*

When I first started directing generative video, my natural instinct was to describe everything at once in a single, dense paragraph. I would write the character's backstory, the rain-slicked pavement, the 35mm film grain, the camera pushing in, the dialogue line, and the actor’s subtle grimace all in one continuous block of text.

Sometimes the model produced something striking. But more often, the output collapsed into visual chaos:

- A camera movement mentioned at the end of the paragraph would trigger at second zero, ruining the opening composition.
- Wardrobe colors and lighting setups would morph mid-shot because the model treated static environmental descriptions as active prompts for temporal change.
- Props would magically vanish or switch hands between cuts because the AI lacked a clear persistent boundary between what stays constant and what moves.

I realized this wasn't just a machine failure; it was a **human cognitive failure**. When you try to hold camera optics, color palettes, lighting ratios, spatial physics, and emotional choreography in your mind all at once, your working memory overloads. And when you dump that overload into a prompt box, the generative model's [learned visual priors]{term="latent_priors"} get tangled trying to guess which instruction governs the static room and which governs the active moment.

To regain creative control, I needed a way to partition my thinking into distinct, isolated buckets. I needed **Macro-Blocks**.

---

## The Two-Phase Architecture: Staging vs. Action {#sec-two-phases}

*Before calling "Action!", you have to dress the set and light the room.*

In traditional physical filmmaking, a director never walks onto an empty, dark soundstage and immediately calls *"Action!"*. There is an entire disciplined sequence of pre-production and staging that must occur first:

1. You define the dramatic goal and stakes of the scene (Intent).
2. You establish the spatial rules, prop allocations, and physical boundaries of the set (Logic).
3. You dress the location, dial in the lighting ratios, and fit the actors into their wardrobe (Aesthetic).
4. You position the camera on its marks and freeze the subjects in their starting postures for the very first frame (Opening, $S_0$).

Only after every element of the stage is locked do you roll camera and direct motion across screen time (Execution, $S_1 \mapsto \dots \mapsto S_n$).

Auteur Script mirrors this exact workflow by dividing scene construction into [two distinct production phases]{term="production_phases"} across [three fundamental pillars]{term="core_pillars"}:

:::: {.workflow-pipeline}

::: {.pipeline-node}
[[Phase 1: STAGING ($S_0$)]{term="phase_staging"}]{.pipeline-node-title}  
[Pre-Production Context & Lookbook]{.pipeline-node-sub}
:::

[➔]{.pipeline-arrow}

::: {.pipeline-node}
[[Phase 2: EXECUTION ($S_1 \to \dots \to S_n$)]{term="phase_execution"}]{.pipeline-node-title}  
[Dynamic Rolling Camera Timeline]{.pipeline-node-sub}
:::

::::

By enforcing this strict boundary between **setting up the world** and **calling the action**, you clear your mental cache. You solve the static environment once in Staging, freeing yourself to focus 100% of your creative energy on timing, performance, and camera movement during Execution.

---

## The 5 Foundational Containers {#sec-five-containers}

*How five modular blocks turn mental staging into clear coordinate fences.*

Across hundreds of test generations and real-world production briefs, I found that virtually every cinematic scene can be cleanly structured using **five foundational Macro-Blocks**:

| Production Phase | Parent Pillar | Macro-Block | Directorial Question & Core Responsibility |
|---|---|---|---|
| **Phase 1: STAGING**<br>*(Setup before shooting)* | **1. INTENT** | **[[INTENT]]{term="block_intent"}** | *"Why does this shot exist?"*<br>The creative vision, genre tone, emotional stakes, and format constraints. |
| | | **[[LOGIC]]{term="block_logic"}** | *"What physical laws cannot break?"*<br>The invariant anchor: spatial continuity, 180° axis, and prop permanence. |
| | **2. AESTHETIC** | **[[AESTHETIC]]{term="block_aesthetic"}** | *"What does the world look & feel like?"*<br>The sensory lookbook: palette, lighting, location textures, wardrobe, and acoustics. |
| | | **[[OPENING]]{term="block_opening"}** | *"What is in frame at $t = 0$ ($S_0$)?"*<br>The composed starting still photograph freezing initial geometry and subject placement. |
| **Phase 2: EXECUTION**<br>*(Active camera rolling)* | **3. EXECUTION** | **[[EXECUTION]]{term="block_execution"}** | *"How does the scene unfold ($S_1 \dots S_n$)?"*<br>The active timeline engine directing beat-by-beat state transitions. |

### 1. `[INTENT]` — The Directorial North Star
Every shot needs an anchor. `[INTENT]` (or alias `[GOAL]`) establishes the overarching dramatic destination in **one single, flowing sentence**. It defines the format, tone, setting container, primary subjects, and emotional stakes. It never describes technical camera moves or beat-by-beat action—its sole job is to align the model's global understanding with your creative objective before any mechanics are calculated.

### 2. `[LOGIC]` — The Invariant Anchor
When execution beats are written punchy and brief, generative video models love to take lazy shortcuts: props evaporate between cuts, character eyelines flip wildly across the 180° line, and physical geometry warps. `[LOGIC]` acts as the scene's **invariant physical anchor**. Written as a single dense paragraph of affirmative physical guardrails (*"Maintain strict 180-degree axis...", "Track brass key continuously in right hand across cuts..."*), it primes the model's visual planning engine and learned physical priors with persistent spatial rules so execution lines don't have to redundantly fight for basic continuity.

### 3. `[AESTHETIC]` — The Sensory Lookbook
Rather than scattering visual descriptions across the timeline, `[AESTHETIC]` centralizes the sensory world into clean `Label: Value` pairs. Here you lock the medium, color palette, lighting ratios, location materials, wardrobe styling, and baseline acoustic atmosphere. Once defined here, these attributes remain active throughout the scene without ever needing to be restated.

### 4. `[OPENING]` — The Frozen Canvas ($S_0$)
`[OPENING]` is a photograph taken at the exact instant the shutter opens ($t = 0$). Composed from the perspective of a Director of Photography and Production Designer, it describes strictly what is visually inside the initial camera frame: optical shot size, camera height, horizontal subject placement (`frame-left`, `frame-right`), depth planes, and garment drape. It contains zero motion, zero narrative progression, and zero square-bracketed tags—it is the ground-truth physical anchor that gives the dynamic timeline a solid foundation.

### 5. `[EXECUTION]` — The Dynamic Timeline Engine
Once the stage is dressed and the first frame is frozen, `[EXECUTION]` calls *"Action!"*. Written as exactly one [Macro-State]{term="macro_state"} line per beat, it sequences camera optics, physical choreography, spoken dialogue, and diegetic sound across screen time ($S_1 \mapsto S_2 \mapsto \dots \mapsto S_n$) using chained [Sub-State tags]{term="sub_state_tag"} (`[CAM]`, `[ACT]`, `[AUDIO]`).

---

## Abstract Structural Skeleton {#sec-skeleton}

*The visual blueprint of a complete 5-block Auteur Script.*

Here is how the five containers assemble into a clean, human-readable script layout. Notice the clear separation of concerns: static world parameters live entirely in Staging, leaving Execution lean, readable, and focused purely on kinetic transitions:

```text
[INTENT]
Create a [Format/Genre] scene set in [Macro-Setting], featuring [Characters] [Core Stakes/Action].

[LOGIC]
Maintain [spatial/axis invariant]. Enforce [prop permanence and hand allocation]. Preserve [lighting/environmental consistency] across all cuts.

[AESTHETIC]
Medium: [Film stock, lens characteristics, visual texture]
Palette: [Dominant hues, shadow tones, contrast ratio]
Lighting: [Base illumination quality, key light angle, practical sources]
Location: [Primary physical surfaces, architectural materials, era]
Wardrobe: [Character garments, silhouettes, fabric textures]
Audio: [Persistent room tone, environmental drone, ambient sound bed]

[OPENING]
[Shot size, camera angle, and lens perspective] framing [Subject coordinates: frame-left/center/right, depth planes] in [initial frozen posture and prop grip], with [practical lighting assembly and immediate set dressing].

[EXECUTION]
[CAM] [Initial setup inheriting from S0] -> [ACT] [Physical action] -> [DIAL] Character: "Line." -> [AUDIO] [Contact sound]
[CAM] [Persisted or new angle] -> [ACT] [Choreography shift] -> [AUDIO] [Diegetic foley]
[CAM] [Coverage angle] -> [ACT] [Terminal action or reaction] -> [AUDIO] [Resolving sound]
```

### Syntax & Formatting Invariants
- **Block Header**: An uppercase label enclosed in square brackets on its own line (e.g., `[INTENT]`, `[LOGIC]`).
- **Block Content**: Begins immediately on the line following the header.
- **Separation**: Blocks must be separated by exactly one blank line.
- **Disambiguation (Blocks vs. Tags)**:
  - **Macro-Blocks** (`[INTENT]`, `[LOGIC]`, `[AESTHETIC]`, etc.) are standalone document-level containers that organize the stage.
  - **Sub-State Tags** (`[CAM]`, `[ACT]`, `[AUDIO]`, etc.) are inline category tokens chained with `->` inside `[EXECUTION]` lines to layer simultaneous dimensions.

---

## The Block Extension Principle (Orthogonality) {#sec-orthogonality}

*Why non-redundancy is both a token-saving rule and a cognitive discipline.*

The core rule governing Macro-Blocks is **orthogonality**: each block extends the context established in preceding blocks without redundant duplication or silent contradiction:

:::: {.workflow-pipeline}

::: {.pipeline-node}
[[INTENT]]{.pipeline-node-title}  
[Global Why]{.pipeline-node-sub}
:::

[➔]{.pipeline-arrow}

::: {.pipeline-node}
[[LOGIC]]{.pipeline-node-title}  
[Physical Laws]{.pipeline-node-sub}
:::

[➔]{.pipeline-arrow}

::: {.pipeline-node}
[[AESTHETIC]]{.pipeline-node-title}  
[Sensory World]{.pipeline-node-sub}
:::

[➔]{.pipeline-arrow}

::: {.pipeline-node}
[[OPENING]]{.pipeline-node-title}  
[Canvas Anchor $S_0$]{.pipeline-node-sub}
:::

[➔]{.pipeline-arrow}

::: {.pipeline-node}
[[EXECUTION]]{.pipeline-node-title}  
[Timeline $S_1 \dots S_n$]{.pipeline-node-sub}
:::

::::

When writing each block, follow three strict operational guardrails:

1. **Forward Inheritance**: Information established in earlier blocks automatically flows forward into all subsequent blocks. If you define an amber-tinted desk lamp in `[AESTHETIC]`, that lamp's illumination is assumed active across the entire timeline.
2. **Non-Redundancy (Zero Restatement)**:
   - If lighting and wardrobe are locked in `[AESTHETIC]`, `[OPENING]` only references composition and subject blocking coordinates.
   - `[EXECUTION]` never wastes character budget repeating wardrobe colors, set architecture, or general mood. It commands only the state transformations ($S_{n-1} \mapsto S_n$).
3. **Non-Contradiction**: A downstream block never silently overrides an upstream block. If `[AESTHETIC]` declares a dark night exterior, `[OPENING]` cannot casually mention bright daylight unless `[LOGIC]` explicitly accounts for a surreal or supernatural transformation.

---

## The Open Block Principle ($B \in \mathcal{B}$) {#sec-open-block}

*A flexible foundation, not a rigid cage.*

The standard 5-block scaffold is the **default baseline** ($B \in \mathcal{B}_0$) for single-shot or self-contained scenes. But Auteur Script is an open framework, not a rigid straitjacket. When your production requires specialized mechanics, you can freely declare custom Macro-Blocks ($B \in \mathcal{B}$) that slot into either Staging or Execution:

- **Specialized Staging Blocks**: For complex production setups, you might insert custom blocks into Phase 1 before motion begins:
  - Multi-clip narrative continuations that inherit boundary conditions from prior renders (explored in the [Video Continuation Module](../modules/video_continuation.md)).
  - Large ensemble character reference sheets binding specific actors to multimodal asset IDs (explored in the [Character Reference Module](../modules/character_reference.md)).
  - Custom staging maps, floor plans, or environment blueprints (`[STAGE]`, `[REFERENCE]`).
- **Custom Execution Protocols**: For alternative directing pipelines, you might replace or augment `[EXECUTION]` with specialized timelines:
  - Traditional shot-listed pipelines with numbered coverage (`[SHOTLIST]`).
  - Narrative beat-sheets for early pre-visualization and animatics (`[BEATS]`, `[TIMELINE]`).

The invariant rule is simple: **any custom block must cleanly declare whether it belongs to Phase 1: STAGING (static world context) or Phase 2: EXECUTION (dynamic time progression).** As long as that separation holds, your scene maintains structural clarity.

---

## Dedicated Block Specifications Directory {#sec-spec-directory}

To explore the field structures, word budgets, common anti-patterns, and repair recipes for each baseline block, consult its dedicated specification in `macroblocks/`:

| Macro-Block | Parent Pillar & Phase | Directorial Purpose | Specification Link |
|---|---|---|---|
| **`[INTENT]`** | Intent / Staging | High-level creative goal, emotional tone, and narrative stakes. | [intent.md](macroblocks/intent.md) |
| **`[LOGIC]`** | Intent / Staging | Spatial permanence, physical boundaries, and invariant guardrails. | [logic.md](macroblocks/logic.md) |
| **`[AESTHETIC]`** | Aesthetic / Staging | Structured key-value lookbook (palette, lighting, sound, wardrobe). | [aesthetic.md](macroblocks/aesthetic.md) |
| **`[OPENING]`** | Aesthetic / Staging | Composed first-frame starting anchor ($S_0$) freezing spatial layout. | [opening.md](macroblocks/opening.md) |
| **`[EXECUTION]`** | Execution / Timeline | Dynamic state-transition pipeline chaining coordinate tags with `->`. | [execution.md](macroblocks/execution.md) |

To see how these Macro-Blocks direct beat-by-beat camera, action, and sound inside `[EXECUTION]`, proceed to the [Execution Engine](execution_director.md).
