# 01 — Conceptual Model, State Grammar & Terminology

The Auteur Script framework is, first and foremost, a **writing, pre-visualization, and cognitive staging architecture for the human director**. It formalizes a film scene into a deterministic, state-driven progression that empowers creators to mentally simulate and "play" the unfolding scene in their mind with crystal clarity before clicking generate.

| Production Phase | Parent Pillar | Directorial Scope | Representative Blocks ($B \in \mathcal{B}$) |
|---|---|---|---|
| **Phase 1: STAGING**<br>*(Pre-production setup before shooting)* | **1. INTENT** | Creative vision, stakes, theme, and reasoning-layer physical guardrails | `[INTENT]`, `[GOAL]`, `[LOGIC]`, `[CONTINUITY PROTOCOL]`, `[CHARACTERS]` |
| | **2. AESTHETIC** | Audio-visual world, lookbook, and the initial frame anchor ($S_0$) | `[AESTHETIC]`, `[OPENING]`, `[REFERENCE]`, `[STAGE]` |
| **Phase 2: EXECUTION**<br>*(Active camera rolling)* | **3. EXECUTION** | Beat-by-beat dynamic state progression ($S_1 \mapsto \dots \mapsto S_n$) | `[EXECUTION]`, `[TIMELINE]`, `[SHOTLIST]` |

$$\begin{aligned}
S_0 \mapsto S_1 \mapsto S_2 \mapsto \dots \mapsto S_n
\end{aligned}$$

Where each dynamic state transformation is governed by an instruction step $f$ conditioned upon the upstream Staging configuration:

$$S_n = f(S_{n-1} \mid \text{STAGING})$$

$$\text{STAGING} = \langle \text{INTENT-blocks}, \text{AESTHETIC-blocks}, S_0 \rangle$$

---

## 0. Architectural Foundations

### 0.1 The 3 Core Pillars
Every scene fundamentally decomposes into three immutable pillars of directorial intent:
1. **INTENT (The "Why" & Invariant Rules)**: The overarching theme, tone, narrative stakes, and physical guardrails governing the reasoning layer. Includes `[INTENT]` (directorial vision) and `[LOGIC]` (the reasoning bridge: physical invariance, spatial permanence, and gap-filling logic that guides the model's visual planning and primes upstream token prediction for brief execution beats).
2. **AESTHETIC (The Audio-Visual World & Initial Spatial Geometry)**: The static sensory universe (palette, lighting, acoustics, wardrobe, props) and the frozen first-frame spatial anchor ($S_0$ in `[OPENING]`).
3. **EXECUTION (The Play-by-Play Kinetic Flow)**: The dynamic timeline describing how the scene unfolds beat by beat and frame by frame under active camera recording ($S_1 \mapsto \dots \mapsto S_n$).

### 0.2 The Two Production Phases (Staging vs. Execution)
Filmmaking divides naturally into pre-production setup and active shooting. The Auteur Script mirrors this division to structure the director's cognitive workflow:
- **Phase 1: STAGING (Pre-Production Setup)**: *"Before shooting, we setup the stage first."* All static context, invariant physics, lookbooks, and initial character placement ($S_0$) are established before motion begins. Composed of blocks belonging to the INTENT and AESTHETIC pillars.
- **Phase 2: EXECUTION (Kinetic Production / Rolling Camera)**: *"Calling Action!"* The active temporal state-transition pipeline where camera, actors, props, and audio mutate dynamically across time ($S_1 \mapsto \dots \mapsto S_n$).

### 0.3 Platform & Model-Agnostic Core Theory
The core grammar of Auteur Script is **100% universal and decoupled from any specific generative platform or AI model**. It is grounded in classical cinematography, physical mechanics, and state logic. Advanced video reasoning engines are capable of inferring and parsing this grammar precisely because it mirrors real-world physical and cinematic staging. Platform-specific syntax overrides (such as inline delimiters) are cleanly isolated into modular extensions.

### 0.4 The Open Block Principle ($B \in \mathcal{B}$) & The Reasoning Bridge
The standard 5-Block scaffold (`[INTENT]`, `[LOGIC]`, `[AESTHETIC]`, `[OPENING]`, `[EXECUTION]`) defined in [Block Grammar](block_rules.md) is the **default baseline**, not a rigid constraint. The Block architecture is fully extensible:
- **The Reasoning Bridge (`[LOGIC]`)**: Because `[EXECUTION]` is intentionally written brief and punchy without micro-managing every pixel, `[LOGIC]` acts as a reasoning-layer guardrail that helps the model fill visual planning gaps without taking lazy shortcuts or morphing geometry. When generating scripts with an LLM, `[LOGIC]` primes the token prediction chain for downstream blocks. In simpler scenes, `[LOGIC]` degrades gracefully and can be omitted without breaking state continuity.
- **Custom Macro-Blocks**: Any creator can declare specialized **Macro-Blocks** ($B \in \mathcal{B}$) tailored to their production needs (e.g., `[CONTINUITY PROTOCOL]`, `[REFERENCE]`, `[CHARACTERS]`, `[STAGE]`).
- **Orthogonality**: Every declared block must map cleanly to one of the 3 Pillars and obey the **Block Extension Principle** ([block_rules.md](block_rules.md#4-the-block-extension-principle-orthogonality): each block extends preceding context without silent contradiction or redundant restatement).

---

## 1. The Structural Units & Taxonomy

### 1.0 Disambiguation: Macro-Blocks vs. Sub-State Tags
To eliminate ambiguity across the architecture:

| Structural Level | Syntactic Format | Operational Role | Reference |
|---|---|---|---|
| **Macro-Block ($B_k$)** | Bracketed uppercase header on its own line (e.g., `[AESTHETIC]`, `[OPENING]`, `[EXECUTION]`) | Full document container section that groups either static staging parameters or active timeline beats. | [block_rules.md](block_rules.md) |
| **Macro-State ($S_n$)** | Single complete line inside `[EXECUTION]` | The human pre-visualization unit representing one unbroken beat of cinematic screen time. | [execution_director.md](execution_director.md) |
| **Sub-State Tag ($\tau_i$)** | Inline bracketed category marker chained with `->` (e.g., `[CAM]`, `[ACT]`, `[BLOCK]`, `[AUDIO]`) | Micro-coordinate indicator declaring which single physical or optical dimension mutates during that step. | [tag_taxonomy.md](tag_taxonomy.md) |

### 1.1 The First-Frame Anchor ($S_0$)
The initial composed still image locked in the [`[OPENING]`](macroblocks/opening.md) block (under the AESTHETIC pillar). It establishes the visual starting geometry (camera angle, actor coordinates, prop grips, background anchors) before kinetic motion begins. Line 1 of `[EXECUTION]` inherits $S_0$ as its baseline ($S_1 = f(S_0 \mid \text{STAGING})$).

### 1.2 The Macro-State ($S_n$) — The Human Pre-Visualization Unit
A **Macro-State** is represented by a **single, complete line** inside the `[EXECUTION]` block.

- **Structure**: One line of script text = One Macro-State ($S_n$).
- **The Human Pre-Visualization Role**: The primary purpose of dividing a scene into Macro-State lines is **cognitive pacing and human mental simulation**. As the director reads each line, the mind naturally "plays" that beat:
  - *Where is the camera placed and how is it moving?* (`[CAM]`)
  - *Where are the characters positioned, and what physical action or micro-expression occurs?* (`[ACT]`)
  - *What tactile sound effects or acoustic textures are present?* (`[AUDIO]`)
  Breaking actions across lines prevents dense walls of text and allows the human eye to easily scan, evaluate, and verify the scene's physical logic before generation.
- **State Vector Formulation**:
  
  $$S_n = \langle s_{\text{camera}}, s_{\text{action}}, s_{\text{audio}}, s_{\text{blocking}}, \dots \rangle$$
  
  Each line coordinates the active visual, physical, and auditory dimensions of that beat.
- **Multi-Line Camera Continuity**: A new line does **not** imply a cut. Multiple consecutive Macro-State lines frequently share the exact same camera setup (e.g., repeating `[CAM 01]` across three lines) to pace out micro-actions, subtle eye shifts, or dialogue exchanges cleanly.

### 1.3 The Sub-State ($s_i$)
A **Sub-State** is an atomic coordinate within a Macro-State's `->` execution chain.

- **Structure**: Each Sub-State modifies **strictly one dimension** of the scene and begins with a bracketed category tag (e.g., `[CAM]`, `[ACT]`, `[AUDIO]`, `[BLOCK]`, `[FOCUS]`, `[LIGHT]`).
- **Chain Formulation**:
  
  $$S_n = \langle \text{[TAG}_1\text{] } s_1 \mapsto \text{[TAG}_2\text{] } s_2 \mapsto \dots \mapsto \text{[TAG}_k\text{] } s_k \rangle$$
  
- **Purpose**: Sub-States sequence the micro-dynamics within a beat, establishing the chronological order of optics, physical performance, prop physics, and acoustic cues.

### 1.4 The Chaining Operator (`->`)
The sequential pipeline operator connecting Sub-States within a single Macro-State line. It commands the temporal and causal order in which visual and auditory variables mutate during that unbroken moment.

---

## 2. Foundational Directorial Laws

### 2.1 Boundaries, Not Handcuffs
> *"Do not strangle the scene with second-by-second micro-management; establish structural boundary conditions and delegate rendering to the visual reasoning layer."*

The Auteur Script does not dictate rigid timestamps (`at 00:02... at 00:04...`). Instead, it defines the starting state ($S_{n-1}$), the variable to mutate ($\tau \in \mathcal{T}$), and the destination state ($S_n$). This classical directorial principle defines clear dramatic and spatial boundaries while allowing natural physical momentum, weight, and acting arcs to unfold organically.

### 2.2 State Inheritance & Physical Baggage
The foundational law of Auteur Script continuity is **forward state carryover**:

- **Inheritance Rule**: The terminal Sub-State coordinates of Macro-State $S_{n-1}$ automatically form the starting physical condition for Macro-State $S_n$.
- **Physical Baggage**: Characters retain their body positions, held props, hand grips, eye-lines, emotional tension, and physical conditions (e.g., blood, ash, tears, sweat) across line breaks.
- **Explicit Delta Requirement**: A state variable remains unchanged unless a subsequent Sub-State explicitly commands a transformation. Nothing resets between lines.

### 2.3 Camera Persistence & Named Anchors (`[CAM 01]`)
Camera configurations carry over seamlessly across Macro-State lines:

- **Default Persistence**: Unless a new `[CAM]` instruction appears, the camera maintains the angle, distance, lens perspective, and spatial orientation from the end of the previous line.
- **Named Camera Anchors (`[CAM 01]`, `[CAM 02]`)**: To hold and recall specific camera setups across lines without retyping full descriptions, use numbered identifiers:
  - Initial declaration: `[CAM 01] MS, eye-level, fixed profile`
  - Subsequent lines: `[CAM 01] -> [ACT] ...`
  - This locks identical lens coverage across sequential lines and eliminates angle drifting.

### 2.4 The Single-Dimension Law
Every Sub-State tag governs **strictly one isolated dimension** of the cinematic frame (e.g., `[CAM]` contains only optics and rig movements; `[ACT]` contains only character anatomy and physical action; `[LIGHT]` contains only luminance and shadow shifts). Maintaining orthogonal channels gives the director clear cognitive separation across camera, performance, and sound, preventing muddy blocking.

### 2.5 The Repetition Mandate
Generative video engines do not possess unprompted long-term spatial memory. If a continuity-critical detail remains true across beats (such as which hand holds an object, a persistent wound, or a character's seated posture), the director must **actively carry forward and restate that detail across Macro-States** until an explicit change occurs.

---

## 3. Auteur Script Directorial Glossary

A quick-lookup reference for all core terminology specific to the Auteur Script framework:

| Term | Definition & Directorial Scope |
|---|---|
| **The 3 Core Pillars** | The invariant top-level ontology of any Auteur Script: **Intent** (Why & Rules), **Aesthetic** (World & Anchor), and **Execution** (Kinetic Timeline). |
| **Block Extension Principle** | The law of orthogonality stating that each block extends previous blocks without redundant duplication or silent contradiction. |
| **Boundaries, Not Handcuffs** | The core philosophy of setting structural transition fences ($S_{n-1} \mapsto S_n$) while delegating spatial physics and motion rendering to the AI. |
| **Camera Persistence** | The automatic carryover of camera position, lens angle, and framing across lines unless explicitly overridden. |
| **Chaining Operator (`->`)** | The pipeline symbol used to sequence Sub-States chronologically within a single Macro-State line. |
| **Core Triad** | The universal baseline coordinates (`[CAM]`, `[ACT]`, `[AUDIO]`) that form the foundation of standard cinematic beats. |
| **Execution Phase** | Phase 2 of production: The dynamic timeline (`[EXECUTION]`) where state transitions unfold under active camera recording. |
| **First-Frame Anchor ($S_0$)** | The composed still frame defined in `[OPENING]` that acts as the ground truth starting state for the entire scene. |
| **Literal Over Literary** | The rule requiring abstract internal emotions (e.g., *"heartbroken"*) to be translated into observable physical anatomy, micro-expressions, and posture. |
| **Macro-Block ($B_k$)** | A top-level document section container (e.g., `[INTENT]`, `[LOGIC]`, `[AESTHETIC]`, `[OPENING]`, `[EXECUTION]`). |
| **Macro-State ($S_n$)** | A single line in `[EXECUTION]` representing one continuous stretch of screen time and acting as the human pre-visualization unit. |
| **Named Camera Anchor** | A labeled camera setup (e.g., `[CAM 01]`) that locks and recalls specific optics across multiple Macro-State lines. |
| **Open Block Principle ($B \in \mathcal{B}$)** | The architectural standard allowing creators to declare any custom Macro-Block container (`[CONTINUITY PROTOCOL]`, `[REFERENCE]`, `[CHARACTERS]`) under the 3 Pillars. |
| **Open Tag Principle ($\tau \in \mathcal{T}$)** | The architectural standard allowing creators to define any custom domain tag (`[MOTION]`, `[TYPO]`, `[ASSEMBLY]`) using the single-dimension law. |
| **Physical Baggage** | The accumulated physical state (held props, sweat, blood, hand grips, eye directions) that carries over from $S_{n-1}$ to $S_n$. |
| **Pre-Flight State Ledger** | The mental simulation ledger constructed by the director before writing to track topology, 180° axis, props, and physical wear. |
| **Pre-Visualization Unit** | The conceptual role of a Macro-State line, allowing the human director to mentally simulate the pacing and visual flow of the scene before generation. |
| **Repetition Mandate** | The requirement to explicitly restate continuity-critical details (e.g., hand allocation, posture) until they change. |
| **Single-Dimension Law** | The grammatical rule requiring each Sub-State tag to modify exactly one coordinate of the frame. |
| **Staging Phase** | Phase 1 of production: The static pre-production setup ("before shooting, we setup first") encompassing all blocks under the Intent and Aesthetic pillars. |
| **State Inheritance ($S_n = f(S_{n-1})$)** | The mathematical principle that every moment builds directly upon the visible condition of the moment immediately preceding it. |
| **State Vector ($S_n$)** | The multi-dimensional mathematical representation of a frame coordinate $\langle s_{\text{camera}}, s_{\text{action}}, s_{\text{audio}}, \dots \rangle$. |
| **Sub-State ($s_i$)** | An atomic, bracket-tagged segment within a Macro-State line modifying a single dimension of the scene. |
| **Sub-State Tag ($\tau_i$)** | An inline bracketed category label inside `[EXECUTION]` (e.g., `[CAM]`, `[ACT]`, `[BLOCK]`) indicating the specific dimension mutating in that sub-state. |
